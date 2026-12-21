import { expect, test, type Page } from "@playwright/test"

import { capture, openComponent, pixelAt, reduceMotion } from "./helpers.ts"

const pressChart = (page: Page) =>
  page.getByRole("figure", { name: "Sheets printed a month, by press" }).first()

test("paints a line per series in the chart colours, and a tooltip under the pointer", async ({
  page,
}) => {
  await openComponent(page, "chart")
  const chart = pressChart(page)
  const lines = chart.locator(".recharts-line path.recharts-line-curve")
  await expect(lines).toHaveCount(3)
  for (const line of await lines.all()) {
    expect(((await line.getAttribute("d")) ?? "").length).toBeGreaterThan(20)
  }
  const colours = await lines.evaluateAll((paths) =>
    paths.map((path) => getComputedStyle(path).stroke),
  )
  expect(new Set(colours).size).toBe(3)

  const surface = chart.locator(".recharts-surface")
  await surface.scrollIntoViewIfNeeded()
  const box = (await surface.boundingBox())!
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.5)
  const tooltip = chart.locator("[data-slot=chart-tooltip]")
  await expect(tooltip).toBeVisible()
  await expect(tooltip).toContainText("Offset")
  await expect(tooltip).toContainText(/\d+k/)
})

/** Notes, from before the page loads, whether any series line is ever drawn as a growing dash. */
async function watchDrawIn(page: Page) {
  await page.addInitScript(() => {
    const dashed = "path.recharts-line-curve[stroke-dasharray]"
    new MutationObserver((records) => {
      const seen = records.some((record) =>
        record.type === "attributes"
          ? (record.target as Element).matches(dashed)
          : [...record.addedNodes].some(
              (node) =>
                node instanceof Element && (node.matches(dashed) || node.querySelector(dashed)),
            ),
      )
      if (seen) document.documentElement.dataset.drewIn = ""
    }).observe(document, {
      attributes: true,
      attributeFilter: ["stroke-dasharray"],
      childList: true,
      subtree: true,
    })
  })
}

test("draws its series in over time, and at once under reduced motion", async ({ page }) => {
  await watchDrawIn(page)
  await openComponent(page, "chart")
  // While it draws in, the line is a dash that grows to its full length.
  await expect(page.locator("html")).toHaveAttribute("data-drew-in")

  await reduceMotion(page)
  await openComponent(page, "chart")
  await expect(pressChart(page).locator(".recharts-line-curve")).toHaveCount(3)
  await expect(page.locator("html")).not.toHaveAttribute("data-drew-in")
})

test("walks the tooltip along the axis with the arrow keys once the plot has focus", async ({
  page,
}) => {
  await openComponent(page, "chart")
  const surface = pressChart(page).locator(".recharts-surface")
  await surface.focus()
  await expect(surface).toHaveCSS("outline-style", "solid")
  // Focus opens the tooltip on the first month; the arrows walk on from there.
  const tooltip = pressChart(page).locator("[data-slot=chart-tooltip]")
  await expect(tooltip).toContainText("Jan")
  await page.keyboard.press("ArrowRight")
  await expect(tooltip).toContainText("Feb")
})

test("puts the values on the right in a right-to-left layout, clear of the plot", async ({
  page,
}) => {
  await openComponent(page, "chart")
  const chart = page.locator("[dir=rtl] [data-slot=chart]")
  const curve = chart.locator(".recharts-area-curve").first()
  const labels = chart.locator(".recharts-yAxis-tick-labels text")
  // Recharts draws, and may redraw, after it has measured its container: retry until it has.
  await expect(async () => {
    const area = await curve.boundingBox()
    expect(area).not.toBeNull()
    const all = await labels.all()
    expect(all.length).toBeGreaterThan(0)
    for (const label of all) {
      const box = await label.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.x).toBeGreaterThanOrEqual(area!.x + area!.width)
    }
  }).toPass({ timeout: 10_000 })
})

test("casts the preset's bar elevation under the bars in Ledger, and none in Sumi", async ({
  page,
}) => {
  await reduceMotion(page)
  const jams = page.getByRole("figure", { name: "Paper jams logged a day in November" }).first()
  const layer = jams.locator("g:has(> .recharts-bar)")
  // The tallest bar, and the plot to its right and below it, where the shadow lands.
  const castBeside = async () => {
    const bars = await jams.locator(".recharts-bar-rectangle path").all()
    const boxes = await Promise.all(bars.map(async (bar) => (await bar.boundingBox())!))
    const tallest = boxes.reduce((best, box) => (box.height > best.height ? box : best))
    const plot = (await jams.locator(".recharts-surface").boundingBox())!
    const image = await capture(jams.locator(".recharts-surface"))
    const x = Math.round(tallest.x + tallest.width - plot.x + 1)
    const y = Math.round(tallest.y + tallest.height / 2 - plot.y)
    const scale = image.width / plot.width
    return pixelAt(image, Math.floor(x * scale), Math.floor(y * scale))
  }

  await openComponent(page, "chart", { preset: "ledger" })
  await jams.scrollIntoViewIfNeeded()
  await expect(layer).toHaveCSS("filter", /^url\("#.+"\)$/)
  const offset = jams.locator("filter feOffset")
  await expect(offset).toHaveAttribute("dx", "2")
  await expect(offset).toHaveAttribute("dy", "2")
  // Ledger's ink: the hard shadow sits right against the bar.
  expect(Math.max(...(await castBeside()))).toBeLessThan(60)

  await openComponent(page, "chart", { preset: "sumi" })
  await jams.scrollIntoViewIfNeeded()
  await expect(jams.locator(".recharts-bar-rectangle").first()).toBeVisible()
  await expect(layer).toHaveCSS("filter", "none")
  await expect(jams.locator("filter")).toHaveCount(0)
  // Sumi's page shows beside the bar.
  expect(Math.min(...(await castBeside()))).toBeGreaterThan(200)
})

test("paints a pie's slices in the chart colours, and names the slice under the pointer", async ({
  page,
}) => {
  await reduceMotion(page)
  await openComponent(page, "chart")
  const pie = page.getByRole("figure", { name: "Jobs this week by status" }).first()
  await pie.scrollIntoViewIfNeeded()
  const slices = pie.locator(".recharts-pie-sector path")
  await expect(slices).toHaveCount(5)
  const colours = await slices.evaluateAll((paths) =>
    paths.map((path) => getComputedStyle(path).fill),
  )
  expect(new Set(colours).size).toBe(5)
  // The slices part by the surface the chart sits on.
  const surface = await pie.evaluate((figure) => {
    const probe = document.createElement("div")
    probe.style.background = figure.closest("[data-slot=card]")
      ? "var(--card)"
      : "var(--background)"
    figure.append(probe)
    const colour = getComputedStyle(probe).backgroundColor
    probe.remove()
    return colour
  })
  const parting = await slices.first().evaluate((path) => getComputedStyle(path).stroke)
  expect(parting).toBe(surface)
  await expect(pie.locator("[data-slot=chart-legend] li").first()).toHaveText(/Printed\s*51%/)

  // The first slice runs clockwise from twelve o'clock: right of centre is inside it.
  const box = (await pie.locator(".recharts-surface").boundingBox())!
  await page.mouse.move(box.x + box.width / 2 + box.height * 0.2, box.y + box.height / 2)
  const tooltip = pie.locator("[data-slot=chart-tooltip]")
  await expect(tooltip).toBeVisible()
  await expect(tooltip).toContainText("Printed")
  await expect(tooltip).toContainText("46")
  await expect(tooltip).toContainText("51%")
})

test("walks a pie's slices with the arrow keys once the plot has focus", async ({ page }) => {
  await openComponent(page, "chart")
  const pie = page.getByRole("figure", { name: "Jobs this week by status" }).first()
  const surface = pie.locator(".recharts-surface")
  await surface.focus()
  await expect(surface).toHaveCSS("outline-style", "solid")
  const tooltip = pie.locator("[data-slot=chart-tooltip]")
  await expect(tooltip).toContainText("Printed")
  await page.keyboard.press("ArrowRight")
  await expect(tooltip).toContainText("On press")
})
