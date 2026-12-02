import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Menu, MenuContent, MenuItem } from "@/components/ui/menu"
import { Menubar, MenubarTrigger } from "@/components/ui/menubar"

describe("Menubar", () => {
  it("opens a menu from its trigger, built from Menu's items", async () => {
    const user = userEvent.setup()
    render(
      <Menubar>
        <Menu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenuContent>
            <MenuItem>New run</MenuItem>
          </MenuContent>
        </Menu>
        <Menu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenuContent>
            <MenuItem>Undo</MenuItem>
          </MenuContent>
        </Menu>
      </Menubar>,
    )
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    await user.click(screen.getByText("File"))
    expect(await screen.findByRole("menuitem", { name: "New run" })).toBeVisible()
  })
})
