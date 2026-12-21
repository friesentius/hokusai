import { expect, test } from "@playwright/test"

import { openComponent } from "./helpers.ts"

test.describe("Button", () => {
  test("loading keeps the button's size, hides its label under a turning spinner, and ends", async ({
    page,
  }) => {
    await openComponent(page, "button")
    const button = page.getByRole("button", { name: "Save changes" })
    const before = await button.boundingBox()
    await button.click()

    await expect(button).toHaveAttribute("aria-busy", "true")
    const spinner = button.locator('[data-slot="spinner"] svg')
    await expect(spinner).toBeVisible()
    const during = await button.boundingBox()
    expect(during?.width).toBe(before?.width)
    expect(during?.height).toBe(before?.height)

    // The label stays in the layout, so the width holds, but paints nothing.
    const fill = await button.evaluate((element) =>
      getComputedStyle(element).getPropertyValue("-webkit-text-fill-color"),
    )
    expect(fill).toMatch(/rgba\(0, 0, 0, 0\)|transparent/)
    // The spinner paints in the button's own foreground, centred on it.
    const [stroke, colour] = await spinner.evaluate((element) => [
      getComputedStyle(element).stroke,
      getComputedStyle(element.closest("button")!).color,
    ])
    expect(stroke).toBe(colour)
    const ring = await spinner.boundingBox()
    expect(Math.abs(ring!.x + ring!.width / 2 - (during!.x + during!.width / 2))).toBeLessThan(1)

    await expect(button).not.toHaveAttribute("aria-busy", { timeout: 3000 })
    await expect(button.locator('[data-slot="spinner"]')).toHaveCount(0)
    expect((await button.boundingBox())?.width).toBe(before?.width)
  })

  test("a button with an icon keeps its icon padding while loading", async ({ page }) => {
    await openComponent(page, "button")
    const exports = page.locator("#component-button").getByRole("button", { name: "Export" })
    await expect(exports).toHaveCount(2)
    // The same icon and label at the same size: one idle, one loading.
    const idle = await exports.and(page.locator(":not([data-loading])")).boundingBox()
    const loading = await exports.and(page.locator("[data-loading]")).boundingBox()
    expect(loading?.width).toBe(idle?.width)
    expect(loading?.height).toBe(idle?.height)
  })
})
