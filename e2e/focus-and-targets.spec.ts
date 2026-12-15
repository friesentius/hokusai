import { expect, test } from "@playwright/test"

import { openComponent } from "./helpers.ts"

// Source: Hokusai gap list from HOKU-3 (WCAG 2.4.7 Focus Visible, 2.5.8 Target Size).
for (const [slug, slot] of [
  ["menubar", "menubar-trigger"],
  ["navigation-menu", "navigation-menu-trigger"],
] as const) {
  test(`${slug}: a keyboard-focused top-level item shows a focus outline`, async ({ page }) => {
    const first = await openComponent(page, slug, { slot })
    // A key press first, so the browser treats the focus that follows as keyboard focus.
    await page.keyboard.press("Tab")
    await first.focus()
    await expect(first).toBeFocused()
    const outline = await first.evaluate((el) => {
      const style = getComputedStyle(el)
      return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) }
    })
    expect(outline.style).toBe("solid")
    expect(outline.width).toBeGreaterThan(0)
  })
}

test("a link button is at least 24px tall", async ({ page }) => {
  await openComponent(page, "button", { slot: "button" })
  const link = page.locator('[data-slot="button"][data-variant="link"]').first()
  await expect(link).toBeVisible()
  const box = await link.boundingBox()
  expect(box?.height).toBeGreaterThanOrEqual(24)
})
