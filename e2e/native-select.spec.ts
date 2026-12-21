import { expect, test } from "@playwright/test"

import { openComponent } from "./helpers.ts"

const sizes = ["sm", "default", "lg"] as const

test("stands at the Input's height beside it in each size", async ({ page }) => {
  await openComponent(page, "native-select")
  for (const size of sizes) {
    const select = page.getByRole("combobox", { name: `Sort proofs by, ${size}` })
    const box = (await select.locator("..").boundingBox())!
    const input = (await page.getByRole("textbox", { name: `Job name, ${size}` }).boundingBox())!
    expect(box.height, size).toBeCloseTo(input.height, 0)
    const inner = (await select.boundingBox())!
    expect(inner.height, `${size}: the select fills its box`).toBeGreaterThan(box.height - 3)
  }
})

test("keeps the chevron inside the box at the inline end, in either direction", async ({
  page,
}) => {
  await openComponent(page, "native-select")
  const select = page.getByRole("combobox", { name: "Trim size" })
  const chevron = select.locator("..").locator("[data-slot=native-select-icon]")
  const place = async () => {
    const box = (await select.locator("..").boundingBox())!
    const icon = (await chevron.boundingBox())!
    expect(icon.x).toBeGreaterThan(box.x)
    expect(icon.x + icon.width).toBeLessThan(box.x + box.width)
    expect(icon.y + icon.height / 2).toBeCloseTo(box.y + box.height / 2, 0)
    return { start: icon.x - box.x, end: box.x + box.width - (icon.x + icon.width) }
  }
  const ltr = await place()
  expect(ltr.end).toBeLessThan(ltr.start)
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"))
  const rtl = await place()
  expect(rtl.start).toBeLessThan(rtl.end)
})

test("rings the box on keyboard focus and jumps to an option by its first letter", async ({
  page,
}) => {
  await openComponent(page, "native-select")
  const select = page.getByRole("combobox", { name: "Sort proofs by, default" })
  await page.getByRole("textbox", { name: "Job name, sm" }).focus()
  await page.keyboard.press("Tab")
  await expect(select).toBeFocused()
  const outline = await select.locator("..").evaluate((box) => getComputedStyle(box).outlineStyle)
  expect(outline).toBe("solid")
  await expect(select).toHaveValue("newest")
  await page.keyboard.press("a")
  await expect(select).toHaveValue("approver")
})

test("draws its invalid box in the destructive colour and its disabled box muted", async ({
  page,
}) => {
  await openComponent(page, "native-select")
  const colours = async (name: string) =>
    page
      .getByRole("combobox", { name })
      .locator("..")
      .evaluate((box) => {
        const probe = document.createElement("div")
        probe.style.color = "var(--destructive)"
        box.append(probe)
        const destructive = getComputedStyle(probe).color
        probe.remove()
        const style = getComputedStyle(box)
        return { border: style.borderTopColor, destructive, opacity: style.opacity }
      })
  const invalid = await colours("Binding")
  expect(invalid.border).toBe(invalid.destructive)
  const disabled = await colours("Print shop")
  expect(Number(disabled.opacity)).toBeLessThan(1)
})

test("colours its options from the popover tokens in dark mode, so the open list reads", async ({
  page,
}) => {
  await openComponent(page, "native-select", { mode: "dark" })
  const option = page.getByRole("combobox", { name: "Trim size" }).locator("option").first()
  const { color, background } = await option.evaluate((element) => {
    const style = getComputedStyle(element)
    return { color: style.color, background: style.backgroundColor }
  })
  expect(color).not.toBe(background)
  expect(background).not.toBe("rgba(0, 0, 0, 0)")
})
