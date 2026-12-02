import { expect, test } from "@playwright/test"

import { openComponent } from "./helpers.ts"

test("right-clicking the Context menu card opens its menu and leaves the page intact", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  const trigger = await openComponent(page, "context-menu", { slot: "context-menu-trigger" })
  await trigger.click({ button: "right" })
  const menu = page.getByRole("menu")
  await expect(menu).toBeVisible()
  await expect(menu.getByRole("group", { name: "Proof 4" })).toBeVisible()
  await expect(menu.getByRole("menuitem", { name: /Download PDF/ })).toBeVisible()
  await expect(page.getByText("Right-click the card", { exact: true })).toBeVisible()
  await expect(trigger).toBeVisible()
  expect(errors).toEqual([])
})
