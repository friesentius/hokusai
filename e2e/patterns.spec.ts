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
