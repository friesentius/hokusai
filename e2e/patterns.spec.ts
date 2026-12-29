import { expect, test } from "@playwright/test"

import { devices, frameHref } from "../apps/showcase/src/patterns/frame-protocol.ts"
import { patternStates } from "../apps/showcase/src/patterns/states.ts"
import { blockItems } from "../registry/blocks.ts"

/** Every pattern block, by name: the ones with a category. */
const patterns = blockItems.filter((item) => item.categories).map((item) => item.name)

/**
 * Every pattern in every state, on its own page at each device's real viewport: the breakpoints
 * a pattern changes shape at are media queries, which only a browser at that width runs. Nothing
 * may push the page sideways, and nothing may log an error.
 */
for (const [deviceId, device] of Object.entries(devices)) {
  test.describe(`at ${deviceId} width`, () => {
    test.use({ viewport: { width: device.width, height: device.height } })

    for (const id of patterns) {
      for (const state of patternStates[id] ?? [{ id: undefined, label: "default" }]) {
        test(`${id}, ${state.label}: fits the screen without errors`, async ({ page }) => {
          const errors: string[] = []
          page.on("pageerror", (error) => errors.push(error.message))
          page.on("console", (message) => {
            if (message.type() === "error") errors.push(message.text())
          })
          await page.goto(frameHref({ id, state: state.id }).replace(/^\.\//, "/"))
          await expect(page.locator("#root > *").first()).toBeVisible()
          const { scrollWidth, clientWidth } = await page.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth,
          }))
          expect(scrollWidth, "the page scrolls sideways").toBeLessThanOrEqual(clientWidth)
          expect(errors).toEqual([])
        })
      }
    }
  })
}

test("the Patterns page frames a pattern at the chosen width, in the preset being edited", async ({
  page,
}) => {
  await page.goto("/?preset=ember&mode=dark#/patterns/sign-in")
  const frame = page.frameLocator('iframe[title="Sign in at desktop width"]')
  await expect(frame.getByRole("heading", { name: "Sign in to Tidewater" })).toBeVisible()
  await expect(frame.locator("html")).toHaveClass(/dark/)
  await page.getByRole("group", { name: "Width" }).getByText("Phone").click()
  const phone = page.frameLocator('iframe[title="Sign in at phone width"]')
  await expect(phone.getByRole("heading", { name: "Sign in to Tidewater" })).toBeVisible()
  expect(
    await page
      .locator('iframe[title="Sign in at phone width"]')
      .evaluate((node) => node.clientWidth),
  ).toBe(390)
})

/**
 * A toast that lands while the save bar is still open, after an edit made during the save, must
 * not cover the bar: the bar is where the edit still waits to be saved. Checked by the rendered
 * boxes at each width, since the toast's corner and the bar's buttons meet at different places.
 */
for (const [deviceId, device] of Object.entries(devices)) {
  test(`sectioned-form at ${deviceId} width: a toast never covers the open save bar`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: device.width, height: device.height })
    await page.goto(frameHref({ id: "sectioned-form" }).replace(/^\.\//, "/"))
    await page.getByRole("button", { name: "Save run" }).click()
    await page.getByRole("spinbutton", { name: "Copies" }).fill("2500")
    const toast = page.getByText("Run saved")
    await expect(toast).toBeVisible()
    const bar = page.getByText("You have unsaved changes").locator("..")
    await expect(bar).toBeVisible()
    // Polled, as the stack rises into place over a transition.
    await expect
      .poll(async () => {
        const toastBox = (await page.locator('[data-slot="toast"]').boundingBox())!
        const barBox = (await bar.boundingBox())!
        return barBox.y - (toastBox.y + toastBox.height)
      }, "room between the toast's foot and the bar's top")
      .toBeGreaterThanOrEqual(0)
    await page.screenshot({ path: test.info().outputPath("toast-above-bar.png") })
    await page.getByRole("button", { name: "Save run" }).click()
    // The Save the toast left uncovered still works: the bar closes.
    await expect(bar.locator("..")).not.toHaveAttribute("data-open")
  })
}

/** The blocks whose button does work when pressed: it keeps its size and name while it loads. */
for (const [id, name] of [
  ["sectioned-form", "Save run"],
  ["error-states", "Try again"],
] as const) {
  test(`${id}: "${name}" keeps its size while loading`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto(frameHref({ id }).replace(/^\.\//, "/"))
    const button = page.getByRole("button", { name, exact: true })
    await expect(button).toBeVisible()
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const before = await button.boundingBox()
    await button.click()
    await expect(button).toHaveAttribute("aria-busy", "true")
    const during = await button.boundingBox()
    expect(during?.width).toBe(before?.width)
    expect(during?.height).toBe(before?.height)
  })
}
