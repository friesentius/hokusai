import { expect, test, type Locator, type Page } from "@playwright/test"

import { openComponent, recordWhile, reduceMotion } from "./helpers.ts"

/** The inline offset of each calendar's days, read every frame while `act` runs. */
function offsetsWhile(page: Page, act: () => Promise<void>, durationMs = 900) {
  return recordWhile(
    page,
    () =>
      Array.from(document.querySelectorAll('[data-slot="calendar"] tbody'), (body) => {
        const { translate } = getComputedStyle(body)
        return translate === "none" ? 0 : Number.parseFloat(translate)
      }),
    act,
    durationMs,
  )
}

/** One calendar's offsets across the recorded frames. */
const column = (frames: number[][], index: number) => frames.map((frame) => frame[index] ?? 0)

/** The calendars on the Calendar page: following the panel, animated, and animated right to left. */
async function calendars(page: Page, options: Parameters<typeof openComponent>[2] = {}) {
  await openComponent(page, "calendar", options)
  const all = page.locator('[data-slot="calendar"]')
  await expect(all).toHaveCount(3)
  return { following: all.nth(0), animated: all.nth(1), rightToLeft: all.nth(2) }
}

const nextMonth = (calendar: Locator) => calendar.getByRole("button", { name: "Next month" })
const previousMonth = (calendar: Locator) =>
  calendar.getByRole("button", { name: "Previous month" })

test.describe("Calendar month change", () => {
  for (const preset of ["sumi", "ember", "ledger"] as const) {
    for (const mode of ["light", "dark"] as const) {
      test(`slides from the inline end on Next and the start on Previous, ${preset} ${mode}`, async ({
        page,
      }) => {
        const { animated, rightToLeft } = await calendars(page, { preset, mode })
        const forward = await offsetsWhile(page, () => nextMonth(animated).click())
        expect(Math.max(...column(forward, 1))).toBeGreaterThan(4)
        expect(Math.min(...column(forward, 1))).toBeGreaterThanOrEqual(0)
        expect(column(forward, 1).at(-1)).toBe(0)
        await expect(animated.getByRole("grid", { name: "April 2026" })).toBeVisible()

        const back = await offsetsWhile(page, () => previousMonth(animated).click())
        expect(Math.min(...column(back, 1))).toBeLessThan(-4)
        expect(Math.max(...column(back, 1))).toBeLessThanOrEqual(0)
        expect(column(back, 1).at(-1)).toBe(0)

        // Right to left, Next comes in from the left: the inline end.
        const mirrored = await offsetsWhile(page, () => nextMonth(rightToLeft).click())
        expect(Math.min(...column(mirrored, 2))).toBeLessThan(-4)
        expect(Math.max(...column(mirrored, 2))).toBeLessThanOrEqual(0)
      })
    }
  }

  test("carries on from where the days are on rapid clicks, without jumping back", async ({
    page,
  }) => {
    const { animated } = await calendars(page)
    const button = nextMonth(animated)
    const frames = await offsetsWhile(page, async () => {
      await button.click()
      await button.click()
      await button.click()
    })
    const offsets = column(frames, 1).filter((offset) => offset > 0)
    expect(offsets.length).toBeGreaterThan(0)
    for (let index = 1; index < offsets.length; index++) {
      expect(offsets[index]!).toBeLessThanOrEqual(offsets[index - 1]! + 0.5)
    }
    expect(column(frames, 1).at(-1)).toBe(0)
    await expect(animated.getByRole("grid", { name: "June 2026" })).toBeVisible()
  })

  test("carries on into place, without snapping, when Previous follows Next mid-slide", async ({
    page,
  }) => {
    const { animated } = await calendars(page)
    const frames = await offsetsWhile(page, async () => {
      await nextMonth(animated).click()
      await previousMonth(animated).click()
    })
    const offsets = column(frames, 1)
    const firstMoving = offsets.findIndex((offset) => offset !== 0)
    expect(firstMoving).toBeGreaterThanOrEqual(0)
    const settling = offsets.slice(firstMoving)
    for (let index = 1; index < settling.length; index++) {
      expect(Math.abs(settling[index]!)).toBeLessThanOrEqual(Math.abs(settling[index - 1]!) + 0.5)
    }
    expect(offsets.at(-1)).toBe(0)
    await expect(animated.getByRole("grid", { name: "March 2026" })).toBeVisible()
  })

  test("slides when the keyboard crosses a month, keeping focus on the day", async ({ page }) => {
    const { animated } = await calendars(page)
    await animated.getByRole("button", { name: /March 12, 2026$/ }).focus()
    const frames = await offsetsWhile(page, () => page.keyboard.press("PageDown"))
    expect(Math.max(...column(frames, 1))).toBeGreaterThan(4)
    await expect(animated.getByRole("button", { name: /April 12, 2026$/ })).toBeFocused()
  })

  test("swaps at once while the panel's Month change is Instant, and slides once it is Animated", async ({
    page,
  }) => {
    const { following } = await calendars(page)
    const still = await offsetsWhile(page, () => nextMonth(following).click())
    expect(column(still, 0).every((offset) => offset === 0)).toBe(true)

    const control = page.getByRole("radiogroup", { name: "Calendar month change" })
    if (!(await control.isVisible()))
      await page.getByRole("button", { name: /^Components/ }).click()
    await control.getByRole("radio", { name: "Animated" }).click()
    const sliding = await offsetsWhile(page, () => nextMonth(following).click())
    expect(Math.max(...column(sliding, 0))).toBeGreaterThan(4)
  })

  test("swaps at once under reduced motion", async ({ page }) => {
    await reduceMotion(page)
    const { animated } = await calendars(page)
    const frames = await offsetsWhile(page, () => nextMonth(animated).click())
    expect(column(frames, 1).every((offset) => offset === 0)).toBe(true)
    await expect(animated.getByRole("grid", { name: "April 2026" })).toBeVisible()
  })
})

test("the Date picker opens its popover and slides its month change", async ({ page }) => {
  await page.goto("/#/components/date-picker")
  await page.getByRole("button", { name: "Proof due March 12, 2026" }).click()
  const popover = page.getByRole("dialog")
  await expect(popover).toBeVisible()
  const frames = await offsetsWhile(page, () =>
    popover.getByRole("button", { name: "Next month" }).click(),
  )
  expect(Math.max(...column(frames, 0))).toBeGreaterThan(4)
  await expect(popover.getByRole("grid", { name: "April 2026" })).toBeVisible()
})
