import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

/**
 * The floating surfaces: popover, tooltip, menu and toast. Base UI supplies
 * the behaviour; these tests check that Hokusai's parts keep it (focus,
 * keyboard, dismissal, portalling) and wear the shared popover tokens.
 */

function SharePopover({
  container,
  disabled = false,
}: {
  container?: HTMLElement
  disabled?: boolean
}) {
  return (
    <Popover>
      <PopoverTrigger disabled={disabled} render={<Button variant="outline" />}>
        Share
      </PopoverTrigger>
      <PopoverContent container={container}>
        <PopoverHeader>
          <PopoverTitle>Share proof 3</PopoverTitle>
          <PopoverDescription>Anyone with the link can comment.</PopoverDescription>
        </PopoverHeader>
        <Input aria-label="Proof link" defaultValue="tidewater.press/p/autumn-3" />
        <PopoverClose render={<Button variant="outline" />}>Done</PopoverClose>
      </PopoverContent>
    </Popover>
  )
}

describe("Popover", () => {
  it("opens a labelled, described surface from its trigger and moves focus in", async () => {
    render(<SharePopover />)
    const trigger = screen.getByRole("button", { name: "Share" })
    await userEvent.click(trigger)
    const popover = await screen.findByRole("dialog", { name: "Share proof 3" })
    expect(popover).toHaveAccessibleDescription("Anyone with the link can comment.")
    expect(popover).toHaveAttribute("data-slot", "popover-content")
    expect(popover).toHaveClass("motion-pop", "rounded-popover", "shadow-popover", "bg-popover")
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Proof link" })).toHaveFocus())
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    // A ghost or outline trigger stays highlighted while its popup is open.
    expect(trigger).toHaveAttribute("data-popup-open")
    expect(trigger).toHaveClass("data-popup-open:bg-accent")
  })

  it("opens from the keyboard, closes on Escape and returns focus to the trigger", async () => {
    render(<SharePopover />)
    const trigger = screen.getByRole("button", { name: "Share" })
    await userEvent.tab()
    expect(trigger).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await screen.findByRole("dialog")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it("closes on an outside click and from a PopoverClose", async () => {
    render(
      <>
        <SharePopover />
        <p>Autumn catalogue</p>
      </>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Share" }))
    await screen.findByRole("dialog")
    await userEvent.click(screen.getByText("Autumn catalogue"))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())

    await userEvent.click(screen.getByRole("button", { name: "Share" }))
    await userEvent.click(await screen.findByRole("button", { name: "Done" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("does not open from a disabled trigger", async () => {
    render(<SharePopover disabled />)
    const trigger = screen.getByRole("button", { name: "Share" })
    expect(trigger).toHaveAttribute("data-disabled")
    await userEvent.click(trigger)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("portals into a given container, so a themed subtree reaches the popover", async () => {
    const container = document.createElement("div")
    document.body.append(container)
    render(<SharePopover container={container} />)
    await userEvent.click(screen.getByRole("button", { name: "Share" }))
    expect(container.contains(await screen.findByRole("dialog"))).toBe(true)
    container.remove()
  })

  it("lets a className override the token default", async () => {
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Notes</PopoverTrigger>
        <PopoverContent aria-label="Notes" className="w-96 rounded-none">
          Printer notes
        </PopoverContent>
      </Popover>,
    )
    const popover = await screen.findByRole("dialog", { name: "Notes" })
    expect(popover).toHaveClass("w-96", "rounded-none")
    expect(popover).not.toHaveClass("w-72", "rounded-popover")
  })
})
