import { expect, test, type Locator } from "@playwright/test"

import { openComponent } from "./helpers.ts"

const previous = (carousel: Locator) => carousel.getByRole("button", { name: "Previous slide" })
const next = (carousel: Locator) => carousel.getByRole("button", { name: "Next slide" })

/** The label of the slide whose inline start sits at the track's, which is where the steps go. */
function slideAtStart(carousel: Locator) {
  return carousel.evaluate((root) => {
    const track = root.querySelector('[data-slot="carousel-content"]')!
    const start = track.getBoundingClientRect().left
    const slide = [...track.children].find(
      (child) => Math.abs(child.getBoundingClientRect().left - start) < 2,
    )
    return slide?.getAttribute("aria-label")
  })
}

for (const [which, index] of [
  ["one at a time", 0],
  ["two at a time", 1],
] as const) {
  test(`steps forward and back a slide at a time, ${which}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(index)
    await expect(previous(carousel)).toHaveAttribute("aria-disabled", "true")

    await next(carousel).click()
    await expect.poll(() => slideAtStart(carousel)).toBe("2 of 4")
    await expect(previous(carousel)).toHaveAttribute("aria-disabled", "false")

    await previous(carousel).click()
    await expect.poll(() => slideAtStart(carousel)).toBe("1 of 4")
    await expect(previous(carousel)).toHaveAttribute("aria-disabled", "true")

    // Forward until the track can scroll no further, where Next turns off.
    for (let step = 0; step < 4; step++) {
      if ((await next(carousel).getAttribute("aria-disabled")) === "true") break
      await next(carousel).click()
      await page.waitForTimeout(100)
    }
    await expect(next(carousel)).toHaveAttribute("aria-disabled", "true")
    const last = which === "one at a time" ? "4 of 4" : "3 of 4"
    await expect.poll(() => slideAtStart(carousel)).toBe(last)

    // And one step back from the end moves back, rather than staying put.
    await previous(carousel).click()
    await expect
      .poll(() => slideAtStart(carousel))
      .toBe(which === "one at a time" ? "3 of 4" : "2 of 4")
    await expect(next(carousel)).toHaveAttribute("aria-disabled", "false")
  })
}
