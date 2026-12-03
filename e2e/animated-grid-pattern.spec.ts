import { expect, test, type Locator } from "@playwright/test"

import { expectPainted, openComponent, pixelsChangedOver, reduceMotion } from "./helpers.ts"

/** The opacity of every square in the pattern, as the browser renders it now. */
function squareOpacities(pattern: Locator) {
  return pattern.evaluate((svg) =>
    Array.from(svg.querySelectorAll('[data-slot="animated-grid-pattern-square"]'), (square) =>
      Number(getComputedStyle(square).opacity),
    ),
  )
}

test.describe("Animated grid pattern", () => {
  test("renders a grid whose squares fade in and out over time", async ({ page }) => {
    const pattern = await openComponent(page, "animated-grid-pattern")
    const host = pattern.locator("..")
    await expectPainted(host)
    await page.waitForTimeout(1500)
    const before = await squareOpacities(pattern)
    await page.waitForTimeout(800)
    const after = await squareOpacities(pattern)
    expect(before.length).toBeGreaterThan(0)
    expect(after.some((opacity, index) => Math.abs(opacity - before[index]!) > 0.005)).toBe(true)
    expect(await pixelsChangedOver(host, { windowMs: 3000 })).toBeGreaterThan(20)
  })

  test("fades each square as Magic UI's demo does: 3s in, 1s held, 3s out, up to 10%", async ({
    page,
  }) => {
    const pattern = await openComponent(page, "animated-grid-pattern")
    await page.waitForTimeout(500)
    const timing = await pattern.evaluate((svg) => {
      const square = svg.querySelector('[data-slot="animated-grid-pattern-square"]')!
      const [animation] = square.getAnimations()
      return animation?.effect?.getComputedTiming().duration
    })
    expect(timing).toBe(7000)
    let brightest = 0
    for (let sample = 0; sample < 10; sample++) {
      brightest = Math.max(brightest, ...(await squareOpacities(pattern)))
      await page.waitForTimeout(300)
    }
    expect(brightest).toBeGreaterThan(0.05)
    expect(brightest).toBeLessThanOrEqual(0.1001)
  })

  test("is skewed by 12 degrees by default, and flat with skew={0}", async ({ page }) => {
    await openComponent(page, "animated-grid-pattern")
    const patterns = page.locator('[data-slot="animated-grid-pattern"]')
    const skews = await patterns.evaluateAll((svgs) =>
      svgs.map((svg) => {
        const { b } = new DOMMatrix(getComputedStyle(svg).transform)
        return (Math.atan(b) * 180) / Math.PI
      }),
    )
    expect(skews[0]).toBeCloseTo(12, 3)
    expect(skews[1]).toBeCloseTo(0, 3)
    // Skewed, the pattern is oversized so the host has no empty corner.
    const host = await patterns.first().locator("..").boundingBox()
    const grid = await patterns.first().boundingBox()
    expect(grid!.y).toBeLessThanOrEqual(host!.y)
    expect(grid!.y + grid!.height).toBeGreaterThanOrEqual(host!.y + host!.height)
  })

  test("lights no squares and holds still under reduced motion", async ({ page }) => {
    await reduceMotion(page)
    const pattern = await openComponent(page, "animated-grid-pattern")
    const host = pattern.locator("..")
    await expectPainted(host)
    const visible = await pattern.evaluate(
      (svg) =>
        Array.from(svg.querySelectorAll('[data-slot="animated-grid-pattern-square"]')).filter(
          (square) => getComputedStyle(square).display !== "none",
        ).length,
    )
    expect(visible).toBe(0)
    expect(await pixelsChangedOver(host, { windowMs: 2000 })).toBe(0)
  })
})
