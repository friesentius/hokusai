import { expect, test } from "@playwright/test"

for (const modifier of ["Meta", "Control"] as const) {
  test(`opens the Command palette demo on ${modifier}+K, as its button's hint says`, async ({
    page,
  }) => {
    await page.goto("/#/components/command-palette")
    await expect(page.getByRole("button", { name: /Search commands/ })).toBeVisible()
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await page.keyboard.press(`${modifier}+k`)
    await expect(page.getByRole("dialog")).toBeVisible()
    await expect(page.getByPlaceholder("Type a command or search…")).toBeFocused()
  })
}
