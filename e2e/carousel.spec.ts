import { expect, test, type Locator } from "@playwright/test"

import { openComponent, reduceMotion } from "./helpers.ts"

const previous = (carousel: Locator) => carousel.getByRole("button", { name: "Previous slide" })
const next = (carousel: Locator) => carousel.getByRole("button", { name: "Next slide" })

/** The label of the slide whose inline start sits at the track's, which is where the steps go, in either direction. */
function slideAtStart(carousel: Locator) {
  return carousel.evaluate((root) => {
    const track = root.querySelector('[data-slot="carousel-content"]')!
    const side = getComputedStyle(track).direction === "rtl" ? "right" : "left"
    const start = track.getBoundingClientRect()[side]
    const slide = [...track.children].find(
      (child) => Math.abs(child.getBoundingClientRect()[side] - start) < 2,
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

  test("Next three times in a row (one past the real end) then Previous, two at a time", async ({
    page,
  }) => {
    // With two slides in view, the real end sits at index 2 ("3 of 4"), one short of
    // the four-child count a naive clamp would target: a third rapid click, issued
    // before the second's scroll has settled, asks for an index the track can never
    // reach. Previous should still step back from the real end, not from that
    // unreachable, overshot target.
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(1)
    const nextButton = next(carousel)
    await nextButton.click()
    await nextButton.click()
    await nextButton.click()
    await previous(carousel).click()
    await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("2 of 4")
  })

  test("Next four times in a row (one past the real end) then Previous, one at a time", async ({
    page,
  }) => {
    // One at a time has no basis overshoot (every child's own start is reachable), so the
    // fourth click is a genuine repeat of the third's already-settled target, the real last
    // slide. A real browser's current can still be this stale a click behind, the same way
    // it is in the two-at-a-time case above and in tests/carousel.test.tsx's jsdom proof.
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(0)
    const nextButton = next(carousel)
    await nextButton.click()
    await nextButton.click()
    await nextButton.click()
    await nextButton.click()
    await previous(carousel).click()
    await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("3 of 4")
  })

  test("Next three times in a row (one past the real end) then Previous, two at a time, right to left", async ({
    page,
  }) => {
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(1)
    await carousel.evaluate((element) => element.setAttribute("dir", "rtl"))
    const nextButton = next(carousel)
    await nextButton.click()
    await nextButton.click()
    await nextButton.click()
    await previous(carousel).click()
    await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("2 of 4")
  })

  test("Previous twice from the second slide then Next, one at a time", async ({ page }) => {
    // The floor (index 0) is reachable by every demo, so a second rapid Previous
    // click, clamped to the same floor the first is already headed toward, should
    // leave that first click's own in-flight target in place rather than clearing
    // it early: otherwise a Next right behind it computes from a `current` that
    // has not caught up yet, and overshoots past the slide it should land back on.
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(0)
    const nextButton = next(carousel)
    const prevButton = previous(carousel)
    await nextButton.click()
    await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("2 of 4")

    await prevButton.click()
    await prevButton.click()
    await nextButton.click()
    await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("2 of 4")
  })
})

/**
 * A real, held click at a point on the button: the pointer goes down, stays down for a
 * moment as a person's does, and comes back up at the same spot. A click only fires if the
 * button is still under the pointer when it comes up, so anything that moves the button
 * from under a still pointer while it is held loses the click.
 */
async function heldClick(button: Locator, x: number, y: number) {
  const page = button.page()
  const box = (await button.boundingBox())!
  await page.mouse.move(box.x + box.width * x, box.y + box.height * y)
  await page.mouse.down()
  await page.waitForTimeout(160)
  await page.mouse.up()
  await page.mouse.move(0, 0)
}

test.describe("held clicks", () => {
  for (const preset of ["sumi", "ember", "ledger"] as const) {
    for (const [where, x, y] of [
      ["near the top", 0.5, 0.12],
      ["near the bottom", 0.5, 0.88],
      ["near the inline start", 0.12, 0.5],
      ["near the inline end", 0.88, 0.5],
    ] as const) {
      test(`a held click ${where} of the button steps the carousel, in ${preset}`, async ({
        page,
      }) => {
        await openComponent(page, "carousel", { preset })
        const carousel = page.locator('[data-slot="carousel"]').nth(0)
        await heldClick(next(carousel), x, y)
        await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("2 of 4")
        await heldClick(previous(carousel), x, y)
        await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("1 of 4")
      })
    }
  }

  test("a held button stays where it is, so the pointer never slips off it", async ({ page }) => {
    await openComponent(page, "carousel")
    const button = next(page.locator('[data-slot="carousel"]').nth(0))
    const before = (await button.boundingBox())!
    await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2)
    await page.mouse.down()
    await page.waitForTimeout(300)
    const held = (await button.boundingBox())!
    await page.mouse.up()
    // Sumi's own press squashes to 0.98 about the centre, so the centre stays put.
    expect(held.y + held.height / 2).toBeCloseTo(before.y + before.height / 2, 0)
    expect(held.x + held.width / 2).toBeCloseTo(before.x + before.width / 2, 0)
  })
})

test("CarouselNext and CarouselPrevious transition Button's own properties, plus their hover transform", async ({
  page,
}) => {
  await openComponent(page, "button")
  const plainButton = page.locator('[data-slot="button"]').first()
  const plainProperty = await plainButton.evaluate(
    (element) => getComputedStyle(element).transitionProperty,
  )

  await openComponent(page, "carousel")
  const carousel = page.locator('[data-slot="carousel"]').first()
  for (const slot of ["carousel-previous", "carousel-next"]) {
    const button = carousel.locator(`[data-slot="${slot}"]`)
    const property = await button.evaluate(
      (element) => getComputedStyle(element).transitionProperty,
    )
    expect(property).toBe(`${plainProperty}, transform`)
  }
})

/** Where the button is drawn, centre and size, as the reader sees it. */
const drawn = (button: Locator) =>
  button.evaluate((element) => {
    const box = element.getBoundingClientRect()
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width }
  })

/** Gives a demo's buttons a hover and press motion, as a preset's motion tokens would. */
async function setMotion(carousel: Locator, hover: string, press: string) {
  await carousel.evaluate(
    (root, motion) => {
      root.style.setProperty("--carousel-nav-hover-motion", motion.hover)
      root.style.setProperty("--carousel-nav-press-motion", motion.press)
    },
    { hover, press },
  )
}

const pressMotions = ["none", "preset", "squash", "push", "sink", "spring", "kick", "pulse"]

test.describe("nav button motion", () => {
  test("by default changes colour on hover and only takes the preset's own press", async ({
    page,
  }) => {
    await openComponent(page, "carousel", { preset: "ledger" })
    const button = next(page.locator('[data-slot="carousel"]').nth(0))
    const rest = await drawn(button)
    await button.hover()
    await page.waitForTimeout(300)
    expect(await drawn(button)).toEqual(rest)
    await page.mouse.down()
    // Ledger's own press sinks 2px down and along.
    await expect.poll(async () => (await drawn(button)).y).toBeCloseTo(rest.y + 2, 0)
    await page.mouse.up()
  })

  test("Next nudges toward the end on hover and pushes on press, Previous toward the start", async ({
    page,
  }) => {
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(2)
    const nextButton = next(carousel)
    const rest = await drawn(nextButton)
    await nextButton.hover()
    await expect.poll(async () => (await drawn(nextButton)).x).toBeGreaterThan(rest.x + 3)
    await page.mouse.down()
    await expect.poll(async () => (await drawn(nextButton)).x).toBeGreaterThan(rest.x + 8)
    await page.mouse.up()
    await page.mouse.move(0, 0)

    const previousButton = previous(carousel)
    const before = await drawn(previousButton)
    await previousButton.hover()
    await expect.poll(async () => (await drawn(previousButton)).x).toBeLessThan(before.x - 3)
  })

  test("mirrors its directional motion under rtl", async ({ page }) => {
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(2)
    await carousel.evaluate((element) => element.setAttribute("dir", "rtl"))
    const button = next(carousel)
    const rest = await drawn(button)
    await button.hover()
    await expect.poll(async () => (await drawn(button)).x).toBeLessThan(rest.x - 3)
  })

  test("moves the arrow toward the inline end under rtl, on an arrow hover and a kick press", async ({
    page,
  }) => {
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(0)
    await carousel.evaluate((element) => element.setAttribute("dir", "rtl"))
    await setMotion(carousel, "arrow", "kick")
    const arrow = next(carousel).locator("svg")
    const rest = (await arrow.boundingBox())!
    await next(carousel).hover()
    await expect.poll(async () => (await arrow.boundingBox())!.x).toBeLessThan(rest.x - 3)
    const hovered = (await arrow.boundingBox())!
    await page.mouse.down()
    await expect.poll(async () => (await arrow.boundingBox())!.x).toBeLessThan(hovered.x - 3)
    await page.mouse.up()
  })

  test("follows --carousel-nav-hover-motion and --carousel-nav-press-motion when its props are unset", async ({
    page,
  }) => {
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(0)
    await carousel.evaluate((element) => {
      element.style.setProperty("--carousel-nav-hover-motion", "grow")
      element.style.setProperty("--carousel-nav-press-motion", "squash")
    })
    const button = next(carousel)
    const rest = await drawn(button)
    await button.hover()
    await expect(button).toHaveAttribute("data-hover-motion", "grow")
    await expect.poll(async () => (await drawn(button)).width).toBeGreaterThan(rest.width + 1)
    await page.mouse.down()
    await expect(button).toHaveAttribute("data-press-motion", "squash")
    await expect.poll(async () => (await drawn(button)).width).toBeLessThan(rest.width - 1)
    await page.mouse.up()
  })

  for (const press of pressMotions) {
    test(`a held click at the trailing edge lands with a nudge hover and a ${press} press`, async ({
      page,
    }) => {
      await openComponent(page, "carousel")
      const carousel = page.locator('[data-slot="carousel"]').nth(0)
      await setMotion(carousel, "nudge", press)
      // Next leans toward the end, away from a pointer at its inline start edge.
      await heldClick(next(carousel), 0.05, 0.5)
      await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("2 of 4")
      await heldClick(previous(carousel), 0.95, 0.5)
      await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("1 of 4")
    })
  }

  test("three quick clicks land three slides on with every press motion", async ({ page }) => {
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(0)
    const button = next(carousel)
    for (const press of pressMotions) {
      await carousel.evaluate((root) =>
        root
          .querySelector('[data-slot="carousel-content"]')!
          .scrollTo({ left: 0, behavior: "instant" }),
      )
      await expect.poll(() => slideAtStart(carousel)).toBe("1 of 4")
      await setMotion(carousel, "lift", press)
      await button.click()
      await button.click()
      await button.click()
      await expect.poll(() => slideAtStart(carousel), { timeout: 5000 }).toBe("4 of 4")
    }
  })

  test("drops every distance and scale under reduced motion", async ({ page }) => {
    await reduceMotion(page)
    await openComponent(page, "carousel")
    const carousel = page.locator('[data-slot="carousel"]').nth(0)
    const button = next(carousel)
    for (const [hover, press] of [
      ["nudge", "push"],
      ["lift", "sink"],
      ["grow", "squash"],
      ["fill", "spring"],
    ] as const) {
      // Each press below is a click too, so start each pair back at the first slide.
      await carousel.evaluate((root) =>
        root.querySelector('[data-slot="carousel-content"]')!.scrollTo({ left: 0 }),
      )
      await expect.poll(() => slideAtStart(carousel)).toBe("1 of 4")
      await setMotion(carousel, hover, press)
      const rest = await drawn(button)
      await button.hover()
      await page.mouse.down()
      await page.waitForTimeout(200)
      expect(await drawn(button)).toEqual(rest)
      await page.mouse.up()
      await page.mouse.move(0, 0)
    }
  })
})
