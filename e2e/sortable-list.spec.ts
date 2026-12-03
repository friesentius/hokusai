import { expect, test, type Page } from "@playwright/test"

import { openComponent, reduceMotion } from "./helpers.ts"

const queue = (page: Page) => page.getByRole("list", { name: "Print queue" })

const order = (page: Page) =>
  queue(page)
    .locator(":scope > li")
    .evaluateAll((items) => items.map((item) => (item as HTMLElement).dataset.value))

/** Drags a handle by the pointer to the middle of another item, in small steps as a hand would. */
async function dragTo(page: Page, from: string, to: string) {
  const handle = page.getByRole("button", { name: `Move ${from}` })
  const target = queue(page).locator(":scope > li", { hasText: to })
  const start = (await handle.boundingBox())!
  const end = (await target.boundingBox())!
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2)
  await page.mouse.down()
  await page.mouse.move(start.x + start.width / 2, end.y + end.height * 0.8, { steps: 12 })
}

test("drags an item past its neighbours, which glide aside, and drops it where it is let go", async ({
  page,
}) => {
  await openComponent(page, "sortable-list", { slot: "sortable-list" })
  expect(await order(page)).toEqual(["autumn", "lookbook", "menus", "posters", "cards"])

  // Note each glide as it starts: a short one can finish before the drag does.
  const passed = queue(page).locator('[data-value="menus"]')
  await passed.evaluate((item) => {
    item.addEventListener("transitionrun", (event) => {
      if ((event as TransitionEvent).propertyName === "translate") item.dataset.glided = ""
    })
  })
  await dragTo(page, "Autumn catalogue", "Kamakura Bistro menus")
  const dragged = queue(page).locator('[data-value="autumn"]')
  await expect(dragged).toHaveAttribute("data-dragging", "pointer")
  // While held it follows the pointer, so it carries a translate of its own.
  expect(await dragged.evaluate((item) => (item as HTMLElement).style.translate)).not.toBe("")
  // The neighbour it passed last glided to its new place rather than jumping.
  await expect(passed).toHaveAttribute("data-glided")

  await page.mouse.up()
  await expect(dragged).not.toHaveAttribute("data-dragging")
  expect(await order(page)).toEqual(["lookbook", "menus", "autumn", "posters", "cards"])
  // Each list on the page has its own live region; the queue's says where the item went.
  await expect(page.locator("[aria-live=assertive]", { hasText: "Autumn catalogue" })).toHaveText(
    "Dropped Autumn catalogue at position 3 of 5.",
  )
  // Let go, it glides into its slot and ends with no translate of its own.
  await expect
    .poll(() => dragged.evaluate((item) => getComputedStyle(item).translate))
    .toMatch(/^(none|0px)$/)
})

test("moves the others at once under reduced motion, while the held item still follows the pointer", async ({
  page,
}) => {
  await reduceMotion(page)
  await openComponent(page, "sortable-list", { slot: "sortable-list" })
  const passed = queue(page).locator('[data-value="lookbook"]')
  await passed.evaluate((item) => {
    item.addEventListener("transitionrun", (event) => {
      if ((event as TransitionEvent).propertyName === "translate") item.dataset.glided = ""
    })
  })
  await dragTo(page, "Autumn catalogue", "Kamakura Bistro menus")
  await expect(queue(page).locator('[data-value="autumn"]')).toHaveAttribute(
    "data-dragging",
    "pointer",
  )
  await expect(passed).not.toHaveAttribute("data-glided")
  const dragged = queue(page).locator('[data-value="autumn"]')
  expect(await dragged.evaluate((item) => (item as HTMLElement).style.translate)).not.toBe("")
  await page.mouse.up()
  expect(await order(page)).toEqual(["lookbook", "menus", "autumn", "posters", "cards"])
  expect(await dragged.evaluate((item) => (item as HTMLElement).style.translate)).toBe("")
})

test("reorders by keyboard: Space picks up, arrows move, Space drops", async ({ page }) => {
  await openComponent(page, "sortable-list", { slot: "sortable-list" })
  await page.getByRole("button", { name: "Move Spring lookbook" }).focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("button", { name: "Move Spring lookbook" })).toBeFocused()
  await page.keyboard.press("Space")
  expect(await order(page)).toEqual(["autumn", "menus", "posters", "lookbook", "cards"])
})

test("keeps a fast-dragged item inside the list and under control, and drops it where it is let go", async ({
  page,
}) => {
  await openComponent(page, "sortable-list", { slot: "sortable-list" })
  const list = queue(page)
  await list.scrollIntoViewIfNeeded()
  const bounds = (await list.boundingBox())!
  const handle = (await page.getByRole("button", { name: "Move Autumn catalogue" }).boundingBox())!
  const dragged = list.locator('[data-value="autumn"]')
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2)
  await page.mouse.down()
  // A flick far past the end of the list in one step outruns the handle at once.
  await page.mouse.move(handle.x, bounds.y + bounds.height + 200, { steps: 1 })
  const below = (await dragged.boundingBox())!
  expect(below.y + below.height).toBeLessThanOrEqual(bounds.y + bounds.height + 1)
  expect(await order(page)).toEqual(["lookbook", "menus", "posters", "cards", "autumn"])
  // And straight back past the start: it still follows, and stays inside.
  await page.mouse.move(handle.x, bounds.y - 200, { steps: 1 })
  const above = (await dragged.boundingBox())!
  expect(above.y).toBeGreaterThanOrEqual(bounds.y - 1)
  expect(await order(page)).toEqual(["autumn", "lookbook", "menus", "posters", "cards"])
  // Shaken fast between the ends, it ends where the pointer does.
  for (let shake = 0; shake < 4; shake += 1) {
    await page.mouse.move(handle.x, bounds.y + bounds.height - 5, { steps: 1 })
    await page.mouse.move(handle.x, bounds.y + 5, { steps: 1 })
  }
  await page.mouse.move(handle.x, bounds.y + bounds.height * 0.5, { steps: 1 })
  await page.mouse.up()
  await expect(dragged).not.toHaveAttribute("data-dragging")
  expect(await order(page)).toEqual(["lookbook", "menus", "autumn", "posters", "cards"])
  await expect
    .poll(() => dragged.evaluate((item) => getComputedStyle(item).translate))
    .toMatch(/^(none|0px)$/)
})
