import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "@/components/ui/context-menu"
import { MenuItem, MenuSeparator } from "@/components/ui/menu"

describe("ContextMenu", () => {
  it("opens its menu on a right click, built from Menu's items", async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger data-testid="surface">Proof 4</ContextMenuTrigger>
        <ContextMenuContent>
          <MenuItem>Download PDF</MenuItem>
          <MenuSeparator />
          <MenuItem variant="destructive">Delete</MenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    fireEvent.contextMenu(screen.getByTestId("surface"))
    await waitFor(() => expect(screen.getByRole("menu")).toBeInTheDocument())
    expect(screen.getByRole("menuitem", { name: "Download PDF" })).toBeVisible()
    expect(screen.getByRole("menuitem", { name: "Delete" })).toBeVisible()
  })
})
