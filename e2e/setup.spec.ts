import { readFileSync } from "node:fs"

import { expect, test, type Page } from "@playwright/test"

import { recommendedDefaults, validateConfig } from "../packages/cli/lib/config.js"
import { buildCatalogue } from "../registry/catalogue.ts"
import { defaultPreset } from "../tokens/presets/index.ts"

/**
 * The guided setup's Components step, at a desktop width where the preview sits beside the
 * panel: every component has somewhere to show in the preview, opening a row goes there, and
 * the find field narrows the rows.
 */

async function openComponents(page: Page, query = "") {
  await page.goto(`/?setup=components${query}`)
  await expect(page.getByRole("heading", { level: 1, name: "Components" })).toBeVisible()
}

/** The slugs of the step's component rows, each a section of the panel named by its slug. */
async function componentIds(page: Page): Promise<string[]> {
  return page
    .locator('section[aria-labelledby^="group-"] [data-section]:not([data-section="tokens"])')
    .evaluateAll((rows) => rows.map((row) => row.getAttribute("data-section") ?? ""))
}

/** Whether an element's box overlaps the viewport below the sticky header. */
async function inView(page: Page, selector: string): Promise<boolean> {
  return page
    .locator(selector)
    .first()
    .evaluate((element) => {
      const box = element.getBoundingClientRect()
      return box.bottom > 56 && box.top < window.innerHeight
    })
}

test("every component with a setting shows somewhere in the preview", async ({ page }) => {
  await openComponents(page)
  const ids = await componentIds(page)
  expect(ids.length).toBeGreaterThan(30)
  for (const id of ids) {
    await expect(page.locator(`#setup-preview [data-preview~="${id}"]`).first(), id).toBeVisible()
  }
})

test("opening a component's row brings it into view in the preview", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openComponents(page)
  const sheet = '#setup-preview [data-preview~="sheet"]'
  expect(await inView(page, sheet)).toBe(false)
  await page.getByRole("button", { name: "Sheet", exact: true }).click()
  await expect.poll(() => inView(page, sheet)).toBe(true)
  // The row stays focused, so the keyboard carries on in the panel.
  await expect(page.getByRole("button", { name: "Sheet", exact: true })).toBeFocused()
})

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test("the preview stays put, and the Preview link goes to the open row's component", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await openComponents(page)
    await page.getByRole("button", { name: "Sheet", exact: true }).click()
    const sheet = '#setup-preview [data-preview~="sheet"]'
    expect(await inView(page, sheet)).toBe(false)
    await page.getByRole("button", { name: "Show the preview" }).click()
    await expect.poll(() => inView(page, sheet)).toBe(true)
  })
})

test("a link to a component opens its row and goes to it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openComponents(page, "&component=chart")
  await expect(page.getByRole("button", { name: "Chart", exact: true })).toHaveAttribute(
    "aria-expanded",
    "true",
  )
  await expect.poll(() => inView(page, '#setup-preview [data-preview~="chart"]')).toBe(true)
})

test("find narrows the rows to a component, a setting or a token", async ({ page }) => {
  await openComponents(page)
  const all = (await componentIds(page)).length
  const find = page.getByRole("searchbox", { name: "Find a component or setting" })
  const panel = page.getByRole("complementary", { name: "Components settings" })
  // The component rows, not the Token values inside an open one.
  const rows = panel.locator('[data-slot="accordion-trigger"]', { hasNotText: "Token values" })

  await find.fill("delay")
  await expect(rows).toHaveText(["Tooltip"])
  await expect(panel.getByRole("button", { name: "Tooltip" })).toHaveAttribute(
    "aria-expanded",
    "true",
  )

  await find.fill("--dialog-width")
  await expect(rows.first()).toHaveText("Dialog")

  await find.fill("corners")
  expect(await rows.count()).toBeGreaterThan(20)

  await find.fill("no such setting")
  await expect(rows).toHaveCount(0)
  await expect(panel.getByText("Nothing matches.")).toBeVisible()

  await find.fill("")
  await expect(rows).toHaveCount(all)
})

test("the old Defaults step link opens Components", async ({ page }) => {
  await page.goto("/?setup=defaults")
  await expect(page.getByRole("heading", { level: 1, name: "Components" })).toBeVisible()
})

/** The height of the first element matching a selector, in CSS pixels. */
async function heightOf(page: Page, selector: string): Promise<number> {
  return page
    .locator(selector)
    .first()
    .evaluate((element) => element.getBoundingClientRect().height)
}

test("a default chosen in its row reaches the preview, and the row stays open", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openComponents(page)
  // The row's name gains how many of its settings are edited, so match its start.
  const row = page.getByRole("button", { name: /^Button( |$)/ })
  await row.click()
  // The preview's buttons leave their size out, so they read the defaults module.
  const button = '#setup-preview [data-preview~="button"] button'
  expect(await heightOf(page, button)).toBe(36)
  await page
    .getByRole("complementary", { name: "Components settings" })
    .getByLabel("Default size")
    .first()
    .selectOption({ label: "Large" })
  await expect.poll(() => heightOf(page, button)).toBe(40)
  await expect(row).toHaveAttribute("aria-expanded", "true")
})

test("the review downloads the hokusai.json it shows, and a file opens back into the setup", async ({
  page,
}) => {
  await page.goto("/?setup=review&preset=ember")
  const shown = await page.locator("pre", { hasText: '"preset": "ember"' }).textContent()
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download", exact: true }).click(),
  ])
  expect(download.suggestedFilename()).toBe("hokusai.json")
  const file = await download.path()
  const text = readFileSync(file, "utf8")
  expect(text).toBe(shown)

  // A hokusai.json with its own choices opens back into every step.
  const config = JSON.parse(text)
  config.preset = "ledger"
  config.defaults.button.size = "sm"
  await page.goto("/?setup=review")
  await page.locator('input[type="file"]').setInputFiles({
    name: "hokusai.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(config)),
  })
  await expect(page.locator("pre", { hasText: '"preset": "ledger"' })).toBeVisible()
  await expect(page.locator("pre", { hasText: '"size": "sm"' }).first()).toBeVisible()
})

test("a hokusai.json opened in the setup is the person's choices over its preset's recommendation", async ({
  page,
}) => {
  await page.goto("/?setup=review")
  // Ember recommends the stock medium buttons, so small is a choice.
  await page.locator('input[type="file"]').setInputFiles({
    name: "hokusai.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ preset: "ember", defaults: { button: { size: "sm" } } })),
  })
  await expect(page.locator("pre", { hasText: '"preset": "ember"' })).toBeVisible()
  const choices = page.getByRole("region", { name: "Your choices" })
  await expect(
    choices.getByRole("listitem").filter({ hasText: "defaults.button.size" }),
  ).toContainText("Small")
  await expect(page.getByText("1 changed", { exact: true })).toBeVisible()

  await page.getByRole("button", { name: /component defaults$/ }).click()
  const size = page
    .locator('[data-section="defaults"] li')
    .filter({ hasText: "Button" })
    .filter({ hasText: "Default size" })
  await expect(size).toContainText("Small")
  await expect(size).toContainText("Your choice")
  await expect(size).not.toContainText("Recommended")

  // Every step resets to Ember's recommendation, which the rows mark.
  await page
    .getByRole("navigation", { name: "Setup steps" })
    .getByRole("button", { name: /^Components/ })
    .click()
  await expect(page.getByRole("button", { name: "Reset to recommended" })).toBeVisible()
  await page.getByRole("button", { name: "Button 1 edited", exact: true }).click()
  const select = page
    .getByRole("complementary", { name: "Components settings" })
    .getByLabel("Default size")
    .first()
  await expect(select.locator("option:checked")).toHaveText("Small")
  await expect(select.locator("option", { hasText: "(recommended)" })).toHaveText(
    "Default (recommended)",
  )
})

test("a file that is not a hokusai.json says why, and changes nothing", async ({ page }) => {
  await page.goto("/?refresh")
  await page.locator('input[type="file"]').setInputFiles({
    name: "hokusai.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ preset: "sepia" })),
  })
  await expect(page.getByRole("alert")).toContainText('"preset" must be one of')
  await expect(page.getByRole("heading", { name: "Change your design system" })).toBeVisible()
})

test("a refresh lists each change beside the components as they are now", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/?refresh&preset=ember")
  // The project has small buttons on Ember.
  const config = {
    preset: "ember",
    defaults: { button: { size: "sm" } },
  }
  await page.locator('input[type="file"]').setInputFiles({
    name: "hokusai.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(config)),
  })
  await page.getByRole("button", { name: "Components", exact: true }).click()
  await page.getByRole("button", { name: "Button", exact: true }).click()
  const size = page
    .getByRole("complementary", { name: "Components settings" })
    .getByLabel("Default size")
    .first()
  // The project's own value is the one marked, not the preset's recommendation.
  await expect(size.locator("option:checked")).toHaveText("Small (current)")
  await size.selectOption({ label: "Large" })
  await page
    .getByRole("navigation", { name: "Setup steps" })
    .getByRole("button", { name: "Changes" })
    .click()

  await expect(page.getByRole("heading", { level: 1, name: "Review the changes" })).toBeVisible()
  const changes = page.getByRole("list").filter({ hasText: "defaults.button.size" })
  await expect(changes).toContainText("Small")
  await expect(changes).toContainText("Large")
  // Now keeps the project's small buttons; the proposal's read the defaults module.
  const now = '[data-compare="before"] [data-slot="card-footer"] button'
  const proposed = '[data-compare="after"] [data-slot="card-footer"] button'
  await expect(page.locator(now).first()).toHaveAttribute("data-size", "sm")
  await expect(page.locator(proposed).first()).toHaveAttribute("data-size", "lg")
  expect(await heightOf(page, now)).toBeLessThan(await heightOf(page, proposed))

  // Keeping the change takes it out of the proposal, and the preview goes back with it.
  await page.getByRole("button", { name: "Keep Button: default size as it is" }).click()
  await expect(page.getByText("The proposal is what your hokusai.json already says.")).toBeVisible()
  await expect(page.locator(proposed).first()).toHaveAttribute("data-size", "sm")
})

test("the builder exports a hokusai.json that sets a new project up and opens into a refresh", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Export preset" }).click()
  const dialog = page.getByRole("dialog")
  await expect(dialog).toContainText("init --config ./hokusai.json")
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    dialog.getByRole("button", { name: "Download hokusai.json" }).click(),
  ])
  expect(download.suggestedFilename()).toBe("hokusai.json")
  const text = readFileSync(await download.path(), "utf8")
  // The CLI accepts it, and it is what `init --yes` writes for the default preset: no token
  // changed and that preset's recommended defaults.
  const catalogue = buildCatalogue()
  const config = JSON.parse(text)
  expect(validateConfig(config, catalogue)).toEqual([])
  expect(config.preset).toBe(defaultPreset.name)
  expect(config.tokens).toEqual({ light: {}, dark: {}, shared: {}, components: {} })
  expect(config.defaults).toEqual(recommendedDefaults(catalogue, defaultPreset.name))

  await page.goto("/?refresh")
  await page.locator('input[type="file"]').setInputFiles({
    name: "hokusai.json",
    mimeType: "application/json",
    buffer: Buffer.from(text),
  })
  await page
    .getByRole("navigation", { name: "Setup steps" })
    .getByRole("button", { name: "Changes" })
    .click()
  await expect(page.getByText("The proposal is what your hokusai.json already says.")).toBeVisible()
})

test("on a phone the setup opens at the top, and the preview's open select waits to be seen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/?setup=preset")
  await expect(page.getByRole("heading", { level: 1, name: "Preset" })).toBeVisible()
  const items = page.locator('[data-preview="select"] [data-slot="select-item"]')
  // An open select scrolls its list into view as it opens: off screen, it would take the page
  // with it. So it stays shut until its stage is in view.
  await page.waitForTimeout(1000)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await expect(items).toHaveCount(0)
  await page.locator('[data-preview="select"]').first().scrollIntoViewIfNeeded()
  await expect(items.first()).toBeVisible()
})

test("a refresh groups token changes by the step that sets them, and Keep takes each back out", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/?refresh")
  await page.locator('input[type="file"]').setInputFiles({
    name: "hokusai.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ preset: "ember" })),
  })
  const rail = page.getByRole("navigation", { name: "Setup steps" })
  // Another preset, then rounder corners than it has.
  await page.getByRole("radio", { name: /Ledger/ }).click()
  await rail.getByRole("button", { name: /^Shape/ }).click()
  const radius = page.getByRole("slider", { name: "Corner radius" })
  await radius.focus()
  await radius.press("ArrowRight")
  await radius.press("ArrowRight")
  await rail.getByRole("button", { name: /^Changes/ }).click()

  const list = page.getByRole("region", { name: "Every change" })
  const counted = async () =>
    Number(
      /^(\d+) changes?/.exec(
        (await page.getByText(/to your hokusai\.json\./).textContent()) ?? "",
      )?.[1],
    )
  // The tokens that only move to Ledger's values fold away; the radius, set apart, stays.
  const total = await counted()
  expect(total).toBeGreaterThan(2)
  await expect(list.getByText("--radius", { exact: true })).toBeVisible()
  expect(await list.getByRole("listitem").count()).toBeLessThan(total)
  // Every change the count names is a row under some step: none falls between the groups.
  const folds = list.getByRole("button", { name: /^Show \d+ that follow Ledger$/ })
  while ((await folds.count()) > 0) await folds.first().click()
  await expect(list.getByRole("listitem")).toHaveCount(total)
  await expect(list.getByRole("heading", { level: 3, name: /^Preset 1$/ })).toBeVisible()

  // A token's group is the step that sets it, and Edit goes there.
  const shape = list.getByRole("heading", { level: 3, name: /^Shape \d+$/ })
  await expect(shape.locator("xpath=../..").getByText("--radius", { exact: true })).toBeVisible()
  await shape.locator("xpath=..").getByRole("button", { name: "Edit" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Shape" })).toBeVisible()
  await rail.getByRole("button", { name: /^Changes/ }).click()

  // Keeping the preset takes back only the tokens that followed Ledger: the radius set by hand
  // stays, now over Ember. Keeping the radius then leaves nothing to change.
  await page.getByRole("button", { name: "Keep Preset as it is" }).click()
  await expect(list.getByRole("heading", { level: 3, name: /^Preset/ })).toHaveCount(0)
  await expect(list.getByText("--radius", { exact: true })).toBeVisible()
  await expect(list.getByRole("listitem")).toHaveCount(1)
  expect(await counted()).toBe(1)
  await page.getByRole("button", { name: "Keep --radius as it is" }).click()
  await expect(page.getByText("The proposal is what your hokusai.json already says.")).toBeVisible()
})

test("keeping the preset keeps a brand colour picked after it, and the picker shows the colours as set", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/?refresh")
  await page.locator('input[type="file"]').setInputFiles({
    name: "hokusai.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ preset: "ember" })),
  })
  const rail = page.getByRole("navigation", { name: "Setup steps" })
  await page.getByRole("radio", { name: /Ledger/ }).click()
  await rail.getByRole("button", { name: /^Colour/ }).click()
  await page.getByRole("radio", { name: "Blue", exact: true }).click()
  await rail.getByRole("button", { name: /^Changes/ }).click()

  const list = page.getByRole("region", { name: "Every change" })
  const primary = list.getByRole("listitem").filter({ hasText: /^--primary\s*Light mode/ })
  await expect(primary).toHaveCount(1)
  const blue = (await primary.textContent()) ?? ""

  await page.getByRole("button", { name: "Keep Preset as it is" }).click()
  await expect(list.getByRole("heading", { level: 3, name: /^Preset/ })).toHaveCount(0)
  await expect(primary).toHaveCount(1)
  expect(await primary.textContent()).toBe(blue)

  // The blue is kept as colours set by hand over Ember, not as a theme of Ember.
  await rail.getByRole("button", { name: /^Colour/ }).click()
  await expect(page.getByRole("radio", { name: "Preset colours" })).toBeChecked()
  await expect(page.getByRole("radio", { name: "Blue", exact: true })).not.toBeChecked()
})
