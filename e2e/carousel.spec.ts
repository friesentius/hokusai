import { expect, test, type Locator } from "@playwright/test"

import { openComponent, reduceMotion } from "./helpers.ts"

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

test.describe("rapid clicks, under normal motion", () => {
  test("Next three times in a row still reaches the last slide", async ({ page }) => {
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(0)
    const button = next(carousel)
    await button.click()
    await button.click()
    await button.click()
    await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("4 of 4")
    await expect(button).toHaveAttribute("aria-disabled", "true")
  })

  test("Previous after reaching the end still steps back, two at a time", async ({ page }) => {
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(1)
    const nextButton = next(carousel)
    await nextButton.click()
    await nextButton.click()
    await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("3 of 4")
    await expect(nextButton).toHaveAttribute("aria-disabled", "true")

    await previous(carousel).click()
    await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("2 of 4")
  })
})

test.describe("nav button motion", () => {
  test("Next nudges toward the end only when navMotion is nudge, not the plain demo", async ({
    page,
  }) => {
    await openComponent(page, "carousel")
    const plain = next(page.locator('[data-slot="carousel"]').nth(0))
    const nudging = next(page.locator('[data-slot="carousel"]').nth(2))

    const plainBefore = await plain.evaluate((el) => el.getBoundingClientRect().left)
    await plain.hover()
    const plainAfter = await plain.evaluate((el) => el.getBoundingClientRect().left)
    expect(plainAfter).toBeCloseTo(plainBefore, 0)

    const nudgeBefore = await nudging.evaluate((el) => el.getBoundingClientRect().left)
    await nudging.hover()
    await expect
      .poll(() => nudging.evaluate((el) => el.getBoundingClientRect().left))
      .toBeGreaterThan(nudgeBefore + 1)
  })

  test("Previous nudges toward the start when navMotion is nudge", async ({ page }) => {
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(2)
    // Previous starts disabled at the first slide, so move on first to enable it.
    await next(carousel).click()
    const button = previous(carousel)
    const before = await button.evaluate((el) => el.getBoundingClientRect().left)
    await button.hover()
    await expect
      .poll(() => button.evaluate((el) => el.getBoundingClientRect().left))
      .toBeLessThan(before - 1)
  })

  test("drops the nudge under reduced motion", async ({ page }) => {
    await reduceMotion(page)
    await openComponent(page, "carousel")
    const button = next(page.locator('[data-slot="carousel"]').nth(2))
    const before = await button.evaluate((el) => el.getBoundingClientRect().left)
    await button.hover()
    const after = await button.evaluate((el) => el.getBoundingClientRect().left)
    expect(after).toBeCloseTo(before, 0)
  })
})
