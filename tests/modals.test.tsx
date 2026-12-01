import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { TriangleAlertIcon } from "lucide-react"
import { describe, expect, it } from "vitest"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

import { styleFor } from "./support/applied.ts"

/**
 * The modal surfaces added in batch 4: the alert dialog and the sheet. Base UI
 * supplies the behaviour; these tests check that Hokusai's parts keep it
 * (focus, keyboard, dismissal, portalling) and wear the Dialog's tokens.
 */

function CancelRun({
  container,
  onCancelRun = () => {},
}: {
  container?: HTMLElement
  onCancelRun?: () => void
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>Cancel run</AlertDialogTrigger>
      <AlertDialogContent container={container}>
        <AlertDialogHeader>
          <AlertDialogMedia variant="destructive">
            <TriangleAlertIcon />
          </AlertDialogMedia>
          <AlertDialogTitle>Cancel the Autumn catalogue run?</AlertDialogTitle>
          <AlertDialogDescription>The press slot on December 2 is released.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep run</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onCancelRun}>
            Cancel the run
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

describe("AlertDialog", () => {
  it("asks a labelled, described question with the focus on the cancel button", async () => {
    render(<CancelRun />)
    await userEvent.click(screen.getByRole("button", { name: "Cancel run" }))
    const dialog = await screen.findByRole("alertdialog", {
      name: "Cancel the Autumn catalogue run?",
    })
    expect(dialog).toHaveAccessibleDescription("The press slot on December 2 is released.")
    expect(dialog).toHaveAttribute("data-slot", "alert-dialog-content")
    expect(dialog).toHaveClass("motion-pop", "rounded-dialog", "shadow-dialog", "max-w-dialog")
    await waitFor(() => expect(screen.getByRole("button", { name: "Keep run" })).toHaveFocus())
    // No corner close button: the footer answers.
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument()
  })

  it("ignores a click outside and answers no on Escape, returning focus", async () => {
    render(<CancelRun />)
    const trigger = screen.getByRole("button", { name: "Cancel run" })
    await userEvent.click(trigger)
    await screen.findByRole("alertdialog")
    await userEvent.click(document.body)
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it("runs the action and closes, and closes from cancel without running it", async () => {
    const cancelled: string[] = []
    render(<CancelRun onCancelRun={() => cancelled.push("autumn")} />)
    await userEvent.click(screen.getByRole("button", { name: "Cancel run" }))
    await userEvent.click(await screen.findByRole("button", { name: "Keep run" }))
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument())
    expect(cancelled).toEqual([])

    await userEvent.click(screen.getByRole("button", { name: "Cancel run" }))
    const action = await screen.findByRole("button", { name: "Cancel the run" })
    expect(action).toHaveAttribute("data-slot", "alert-dialog-action")
    expect(action).toHaveAttribute("data-variant", "destructive")
    await userEvent.click(action)
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument())
    expect(cancelled).toEqual(["autumn"])
  })

  it("answers from the keyboard: Tab moves to the action and Enter confirms", async () => {
    const cancelled: string[] = []
    render(<CancelRun onCancelRun={() => cancelled.push("autumn")} />)
    await userEvent.click(screen.getByRole("button", { name: "Cancel run" }))
    await waitFor(() => expect(screen.getByRole("button", { name: "Keep run" })).toHaveFocus())
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "Cancel the run" })).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument())
    expect(cancelled).toEqual(["autumn"])
  })

  it("wears the Dialog's tokens, with its icon tile beside the title", async () => {
    const style = await styleFor(["registry/hokusai/ui/alert-dialog.tsx"])
    render(<CancelRun />)
    await userEvent.click(screen.getByRole("button", { name: "Cancel run" }))
    const dialog = await screen.findByRole("alertdialog")
    const surface = style(dialog)
    expect(surface["border-radius"]).toBe("var(--dialog-radius, calc(var(--radius) * 1.4))")
    expect(surface["--tw-shadow"]).toBe("var(--dialog-shadow, var(--elevation-modal))")
    expect(surface["max-width"]).toBe("var(--dialog-width, 28rem)")
    expect(surface["background-color"]).toBe("var(--popover)")

    const media = dialog.querySelector("[data-slot=alert-dialog-media]")
    expect(media).toHaveAttribute("aria-hidden", "true")
    expect(style(media!)["border-radius"]).toBe(
      "calc(var(--dialog-radius, calc(var(--radius) * 1.4)) * 9999)",
    )
    expect(style(media!).color).toBe("var(--destructive)")
    const header = dialog.querySelector("[data-slot=alert-dialog-header]")
    expect(style(header!)["grid-template-columns"]).toBe("auto minmax(0, 1fr)")
    expect(style(screen.getByText("Cancel the Autumn catalogue run?"))["grid-column-start"]).toBe(
      "2",
    )
  })

  it("keeps a header without an icon in one column", async () => {
    const style = await styleFor(["registry/hokusai/ui/alert-dialog.tsx"])
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve proof 4?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Not yet</AlertDialogCancel>
            <AlertDialogAction>Approve proof</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    )
    const dialog = await screen.findByRole("alertdialog", { name: "Approve proof 4?" })
    const header = dialog.querySelector("[data-slot=alert-dialog-header]")
    expect(style(header!)["grid-template-columns"]).toBe("repeat(1, minmax(0, 1fr))")
    expect(screen.getByRole("button", { name: "Not yet" })).toHaveAttribute(
      "data-variant",
      "outline",
    )
    expect(screen.getByRole("button", { name: "Approve proof" })).toHaveAttribute(
      "data-variant",
      "default",
    )
  })

  it("portals into a given container, so a themed subtree reaches the dialog", async () => {
    const container = document.createElement("div")
    document.body.append(container)
    render(<CancelRun container={container} />)
    await userEvent.click(screen.getByRole("button", { name: "Cancel run" }))
    expect(container.contains(await screen.findByRole("alertdialog"))).toBe(true)
    container.remove()
  })

  it("lets a className override the token default", async () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent className="max-w-sm rounded-none">
          <AlertDialogTitle>Discard the draft?</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>,
    )
    const dialog = await screen.findByRole("alertdialog", { name: "Discard the draft?" })
    expect(dialog).toHaveClass("max-w-sm", "rounded-none")
    expect(dialog).not.toHaveClass("max-w-dialog", "rounded-dialog")
  })
})
