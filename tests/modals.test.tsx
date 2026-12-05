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
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetSide,
} from "@/components/ui/sheet"

import { styleFor } from "./support/applied.ts"
import { compileFor, contextOf, parseCss, utilityDeclarations } from "./support/tailwind.ts"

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

function JobTicket({ side, container }: { side?: SheetSide; container?: HTMLElement }) {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Job ticket</SheetTrigger>
      <SheetContent side={side} container={container}>
        <SheetHeader>
          <SheetTitle>Job ticket, Autumn catalogue</SheetTitle>
          <SheetDescription>Hokuto Offset prints from this ticket.</SheetDescription>
        </SheetHeader>
        <SheetBody render={<form aria-label="Ticket" />}>
          <Input aria-label="Copies" defaultValue="2,400" />
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
          <SheetClose render={<Button />}>Save ticket</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

const sheetSources = ["registry/hokusai/ui/sheet.tsx", "registry/hokusai/ui/sheet-variants.ts"]

describe("Sheet", () => {
  it("opens a labelled, described panel at the inline end and moves focus in", async () => {
    render(<JobTicket />)
    await userEvent.click(screen.getByRole("button", { name: "Job ticket" }))
    const sheet = await screen.findByRole("dialog", { name: "Job ticket, Autumn catalogue" })
    expect(sheet).toHaveAccessibleDescription("Hokuto Offset prints from this ticket.")
    expect(sheet).toHaveAttribute("data-slot", "sheet-content")
    expect(sheet).toHaveAttribute("data-side", "inline-end")
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Copies" })).toHaveFocus())
    const body = screen.getByRole("form", { name: "Ticket" })
    expect(body).toHaveAttribute("data-slot", "sheet-body")
    expect(screen.getByRole("button", { name: "Save ticket" }).parentElement).toHaveAttribute(
      "data-slot",
      "sheet-footer",
    )
  })

  it("closes on Escape, from its close button and from a SheetClose, returning focus", async () => {
    render(<JobTicket />)
    const trigger = screen.getByRole("button", { name: "Job ticket" })
    await userEvent.click(trigger)
    await screen.findByRole("dialog")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()

    await userEvent.click(trigger)
    await userEvent.click(await screen.findByRole("button", { name: "Close" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())

    await userEvent.click(trigger)
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("closes on a click on the backdrop", async () => {
    render(<JobTicket />)
    await userEvent.click(screen.getByRole("button", { name: "Job ticket" }))
    await screen.findByRole("dialog")
    const backdrop = document.querySelector<HTMLElement>("[data-slot=sheet-backdrop]")
    expect(backdrop).toHaveClass("bg-overlay", "motion-fade")
    await userEvent.click(backdrop!)
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it.each<[SheetSide, Record<string, string>]>([
    [
      "inline-end",
      {
        "inset-inline-end": "var(--sheet-inset, 0px)",
        "border-start-start-radius":
          "var(--sheet-radius, var(--dialog-radius, calc(var(--radius) * 1.4)))",
        "border-start-end-radius":
          "min(var(--sheet-radius, var(--dialog-radius, calc(var(--radius) * 1.4))), calc(var(--sheet-inset, 0px) * 9999))",
        "--sheet-from": "var(--sheet-travel)",
        "max-width": "var(--sheet-width, 24rem)",
      },
    ],
    [
      "inline-start",
      {
        "inset-inline-start": "var(--sheet-inset, 0px)",
        "border-start-end-radius":
          "var(--sheet-radius, var(--dialog-radius, calc(var(--radius) * 1.4)))",
        "--sheet-from": "calc(var(--sheet-travel) * -1)",
        "max-width": "var(--sheet-width, 24rem)",
      },
    ],
    [
      "top",
      {
        top: "var(--sheet-inset, 0px)",
        "border-bottom-left-radius":
          "var(--sheet-radius, var(--dialog-radius, calc(var(--radius) * 1.4)))",
        "--tw-translate-y": "calc(var(--sheet-travel) * -1)",
      },
    ],
    [
      "bottom",
      {
        bottom: "var(--sheet-inset, 0px)",
        "border-top-left-radius":
          "var(--sheet-radius, var(--dialog-radius, calc(var(--radius) * 1.4)))",
        "--tw-translate-y": "var(--sheet-travel)",
      },
    ],
  ])("sits flush at the %s edge and travels in from it", async (side, expected) => {
    const style = await styleFor(sheetSources)
    render(<JobTicket side={side} />)
    await userEvent.click(screen.getByRole("button", { name: "Job ticket" }))
    const sheet = await screen.findByRole("dialog")
    expect(sheet).toHaveAttribute("data-side", side)
    // As it enters or leaves, Base UI marks it; read the styles of that state.
    sheet.setAttribute("data-starting-style", "")
    const entering = style(sheet)
    for (const [property, value] of Object.entries(expected)) {
      expect(entering[property], property).toBe(value)
    }
    expect(entering["background-color"]).toBe("var(--popover)")
    expect(entering["--tw-shadow"]).toBe("var(--dialog-shadow, var(--elevation-modal))")
  })

  it("enters at duration-slow on the enter curve and leaves one step faster", async () => {
    const style = await styleFor(sheetSources)
    render(<JobTicket />)
    await userEvent.click(screen.getByRole("button", { name: "Job ticket" }))
    const sheet = await screen.findByRole("dialog")
    expect(style(sheet)["transition-duration"]).toBe("var(--motion-slow)")
    expect(style(sheet)["transition-timing-function"]).toBe("var(--motion-ease-enter)")
    sheet.setAttribute("data-ending-style", "")
    expect(style(sheet)["transition-duration"]).toBe("var(--motion-base)")
    expect(style(sheet)["transition-timing-function"]).toBe("var(--motion-ease-exit)")
  })

  it("mirrors its inline sides under dir=rtl", async () => {
    const css = parseCss(await compileFor(sheetSources))
    const from = utilityDeclarations(css)
      .filter((decl) => decl.prop === "--sheet-from")
      .map((decl) => [contextOf(decl).some((entry) => entry.includes("rtl")), decl.value])
    expect(from).toEqual(
      expect.arrayContaining([
        [false, "var(--sheet-travel)"],
        [true, "calc(var(--sheet-travel) * -1)"],
        [false, "calc(var(--sheet-travel) * -1)"],
        [true, "var(--sheet-travel)"],
      ]),
    )
  })

  it("fades instead of travelling under reduced motion, from the system or data-motion", async () => {
    const css = parseCss(await compileFor(sheetSources))
    const contexts = (prop: string, value: string) =>
      utilityDeclarations(css)
        .filter((decl) => decl.prop === prop && decl.value === value)
        .map((decl) => contextOf(decl).join(" "))
    for (const [prop, value] of [
      ["--sheet-travel", "0%"],
      ["opacity", "0%"],
    ] as const) {
      const found = contexts(prop, value)
      expect(found.some((context) => context.includes("prefers-reduced-motion: reduce"))).toBe(true)
      expect(found.some((context) => context.includes('data-motion="reduced"'))).toBe(true)
    }
    expect(contexts("--sheet-travel", "100%")).toHaveLength(1)
  })

  it("portals into a given container, so a themed subtree reaches the sheet", async () => {
    const container = document.createElement("div")
    document.body.append(container)
    render(<JobTicket container={container} />)
    await userEvent.click(screen.getByRole("button", { name: "Job ticket" }))
    expect(container.contains(await screen.findByRole("dialog"))).toBe(true)
    container.remove()
  })

  it("lets a className override the token default", async () => {
    render(
      <Sheet defaultOpen>
        <SheetContent className="max-w-md rounded-none" showCloseButton={false}>
          <SheetTitle>Filters</SheetTitle>
        </SheetContent>
      </Sheet>,
    )
    const sheet = await screen.findByRole("dialog", { name: "Filters" })
    expect(sheet).toHaveClass("max-w-md", "rounded-none")
    expect(sheet).not.toHaveClass("max-w-sheet", "rounded-s-sheet")
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument()
  })
})
