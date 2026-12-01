import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

describe("Button", () => {
  it("renders a native button with its slot, variant and size", () => {
    render(
      <Button variant="outline" size="sm">
        Save
      </Button>,
    )
    const button = screen.getByRole("button", { name: "Save" })
    expect(button.tagName).toBe("BUTTON")
    expect(button).toHaveAttribute("data-slot", "button")
    expect(button).toHaveAttribute("data-variant", "outline")
    expect(button).toHaveAttribute("data-size", "sm")
    expect(button).toHaveClass("rounded-button", "focus-ring", "motion-press", "border-input")
  })

  it("lets a className override the token default", () => {
    render(<Button className="rounded-none shadow-none">Save</Button>)
    const button = screen.getByRole("button", { name: "Save" })
    expect(button).toHaveClass("rounded-none", "shadow-none")
    expect(button).not.toHaveClass("rounded-button")
    expect(button).not.toHaveClass("shadow-button")
  })

  it("does not fire when disabled", async () => {
    let clicks = 0
    render(
      <Button disabled onClick={() => clicks++}>
        Save
      </Button>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Save" }))
    expect(clicks).toBe(0)
  })

  it("renders as a link while keeping button styling", () => {
    render(
      // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- Button supplies the text.
      <Button nativeButton={false} render={<a href="/docs" />} variant="link">
        Docs
      </Button>,
    )
    const link = screen.getByRole("button", { name: "Docs" })
    expect(link.tagName).toBe("A")
    expect(link).toHaveAttribute("data-variant", "link")
  })
})

describe("Input", () => {
  it("renders a text field with its slot and token classes", () => {
    render(<Input aria-label="Name" />)
    const input = screen.getByRole("textbox", { name: "Name" })
    expect(input).toHaveAttribute("data-slot", "input")
    expect(input).toHaveAttribute("type", "text")
    expect(input).toHaveClass("rounded-input", "bg-input-background", "focus-ring")
  })

  it("re-points the focus ring to destructive when invalid", () => {
    render(<Input aria-label="Copies" aria-invalid />)
    expect(screen.getByRole("textbox", { name: "Copies" })).toHaveClass(
      "aria-invalid:[--ring:var(--destructive)]",
    )
  })

  it("lets a className override the token default", () => {
    render(<Input aria-label="Name" className="rounded-full" />)
    const input = screen.getByRole("textbox", { name: "Name" })
    expect(input).toHaveClass("rounded-full")
    expect(input).not.toHaveClass("rounded-input")
  })
})

function InviteDialog({ container }: { container?: HTMLElement }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Invite</DialogTrigger>
      <DialogContent container={container}>
        <DialogHeader>
          <DialogTitle>Invite a teammate</DialogTitle>
          <DialogDescription>They get an email with a link.</DialogDescription>
        </DialogHeader>
        <Input aria-label="Email" />
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
      </DialogContent>
    </Dialog>
  )
}

describe("Dialog", () => {
  it("opens a labelled, described modal from its trigger", async () => {
    render(<InviteDialog />)
    await userEvent.click(screen.getByRole("button", { name: "Invite" }))
    const dialog = await screen.findByRole("dialog", { name: "Invite a teammate" })
    expect(dialog).toHaveAccessibleDescription("They get an email with a link.")
    expect(dialog).toHaveAttribute("data-slot", "dialog-content")
    expect(dialog).toHaveClass("motion-pop", "rounded-dialog", "shadow-dialog", "max-w-dialog")
  })

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<InviteDialog />)
    const trigger = screen.getByRole("button", { name: "Invite" })
    await userEvent.click(trigger)
    await screen.findByRole("dialog")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it("closes from the corner button and from a DialogClose", async () => {
    render(<InviteDialog />)
    await userEvent.click(screen.getByRole("button", { name: "Invite" }))
    await userEvent.click(await screen.findByRole("button", { name: "Close" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())

    await userEvent.click(screen.getByRole("button", { name: "Invite" }))
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("portals into a given container, so a themed subtree reaches the dialog", async () => {
    const container = document.createElement("div")
    container.dataset.theme = "scoped"
    document.body.append(container)
    render(<InviteDialog container={container} />)
    await userEvent.click(screen.getByRole("button", { name: "Invite" }))
    const dialog = await screen.findByRole("dialog")
    expect(container.contains(dialog)).toBe(true)
    container.remove()
  })
})
