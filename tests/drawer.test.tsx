import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

function ShipmentDrawer() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Track shipment</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Shipment HK-2291</DrawerTitle>
          <DrawerDescription>Kamakura to Portland.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

describe("Drawer", () => {
  it("opens a labelled, described panel and shows the grip handle", async () => {
    render(<ShipmentDrawer />)
    await userEvent.click(screen.getByRole("button", { name: "Track shipment" }))
    const panel = await screen.findByRole("dialog", { name: "Shipment HK-2291" })
    expect(panel).toHaveAccessibleDescription("Kamakura to Portland.")
    expect(panel).toHaveAttribute("data-slot", "drawer-content")
    expect(document.querySelector("[data-slot=drawer-handle]")).toBeInTheDocument()
  })

  it("closes on Escape and from a DrawerClose, returning focus", async () => {
    render(<ShipmentDrawer />)
    const trigger = screen.getByRole("button", { name: "Track shipment" })
    await userEvent.click(trigger)
    await screen.findByRole("dialog")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()

    await userEvent.click(trigger)
    await userEvent.click(await screen.findByRole("button", { name: "Done" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("closes on a click on the backdrop", async () => {
    render(<ShipmentDrawer />)
    await userEvent.click(screen.getByRole("button", { name: "Track shipment" }))
    await screen.findByRole("dialog")
    const backdrop = document.querySelector<HTMLElement>("[data-slot=drawer-backdrop]")
    expect(backdrop).toHaveClass("bg-overlay", "motion-fade")
    await userEvent.click(backdrop!)
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })
})
