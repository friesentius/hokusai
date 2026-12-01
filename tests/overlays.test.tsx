import { useState } from "react"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Toaster, useToast } from "@/components/ui/toast"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

import { compileFor, contextOf, parseCss, utilityDeclarations } from "./support/tailwind.ts"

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

function ProofToolbar({
  container,
  disabled = false,
}: {
  container?: HTMLElement
  disabled?: boolean
}) {
  return (
    <TooltipProvider delay={0}>
      {["Zoom in", "Download proof"].map((label) => (
        <Tooltip key={label} disabled={disabled}>
          <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label={label} />}>
            {label[0]}
          </TooltipTrigger>
          <TooltipContent container={container}>{label}</TooltipContent>
        </Tooltip>
      ))}
    </TooltipProvider>
  )
}

/** The open tooltip, if any. Tooltips are visual labels, so they have no role to query by. */
function tooltip() {
  return document.querySelector<HTMLElement>("[data-slot=tooltip-content]")
}

describe("Tooltip", () => {
  it("labels a control on hover with the shared floating surface", async () => {
    render(<ProofToolbar />)
    await userEvent.hover(screen.getByRole("button", { name: "Zoom in" }))
    await waitFor(() => expect(tooltip()).toHaveTextContent("Zoom in"))
    expect(tooltip()).toHaveClass("motion-pop", "rounded-tooltip", "shadow-popover", "bg-popover")

    await userEvent.unhover(screen.getByRole("button", { name: "Zoom in" }))
    await waitFor(() => expect(tooltip()).toBeNull())
  })

  it("shows on keyboard focus and moves along with focus", async () => {
    render(<ProofToolbar />)
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "Zoom in" })).toHaveFocus()
    await waitFor(() => expect(tooltip()).toHaveTextContent("Zoom in"))
    await userEvent.tab()
    await waitFor(() => expect(tooltip()).toHaveTextContent("Download proof"))
  })

  it("closes on Escape and keeps the trigger's own name", async () => {
    render(<ProofToolbar />)
    await userEvent.tab()
    await waitFor(() => expect(tooltip()).toHaveTextContent("Zoom in"))
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(tooltip()).toBeNull())
    expect(screen.getByRole("button", { name: "Zoom in" })).toHaveFocus()
  })

  it("does not open when disabled", async () => {
    render(<ProofToolbar disabled />)
    await userEvent.hover(screen.getByRole("button", { name: "Zoom in" }))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(tooltip()).toBeNull()
  })

  it("portals into a given container, so a themed subtree reaches the label", async () => {
    const container = document.createElement("div")
    document.body.append(container)
    render(<ProofToolbar container={container} />)
    await userEvent.hover(screen.getByRole("button", { name: "Zoom in" }))
    await waitFor(() =>
      expect(container.querySelector("[data-slot=tooltip-content]")).toHaveTextContent("Zoom in"),
    )
    container.remove()
  })

  it("lets a className override the token default", async () => {
    render(
      <Tooltip defaultOpen>
        <TooltipTrigger>Rotate</TooltipTrigger>
        <TooltipContent className="max-w-96 rounded-none">Rotate page</TooltipContent>
      </Tooltip>,
    )
    await waitFor(() => expect(tooltip()).toHaveTextContent("Rotate page"))
    expect(tooltip()).toHaveClass("max-w-96", "rounded-none")
    expect(tooltip()).not.toHaveClass("max-w-64", "rounded-tooltip")
  })
})

function ProofMenu({
  container,
  onAction = () => {},
}: {
  container?: HTMLElement
  onAction?: (action: string) => void
}) {
  const [marks, setMarks] = useState(true)
  const [pages, setPages] = useState("spreads")
  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" />}>Proof 3</MenuTrigger>
      <MenuContent container={container}>
        <MenuGroup>
          <MenuGroupLabel>Proof 3</MenuGroupLabel>
          <MenuItem onClick={() => onAction("open")}>
            Open proof
            <MenuShortcut>⌘O</MenuShortcut>
          </MenuItem>
          <MenuItem disabled onClick={() => onAction("archive")}>
            Archive
          </MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuCheckboxItem checked={marks} onCheckedChange={setMarks}>
          Crop marks
        </MenuCheckboxItem>
        <MenuRadioGroup value={pages} onValueChange={(value) => setPages(value as string)}>
          <MenuRadioItem value="single">Single pages</MenuRadioItem>
          <MenuRadioItem value="spreads">Spreads</MenuRadioItem>
        </MenuRadioGroup>
        <MenuSub>
          <MenuSubTrigger>Send for approval</MenuSubTrigger>
          <MenuSubContent container={container}>
            <MenuItem onClick={() => onAction("send to Ren")}>Ren Okada</MenuItem>
          </MenuSubContent>
        </MenuSub>
        <MenuItem variant="destructive" onClick={() => onAction("delete")}>
          Delete proof
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}

describe("Menu", () => {
  it("opens a token-styled menu, runs an item on click, closes and returns focus", async () => {
    const actions: string[] = []
    render(<ProofMenu onAction={(action) => actions.push(action)} />)
    const trigger = screen.getByRole("button", { name: "Proof 3" })
    await userEvent.click(trigger)
    const menu = await screen.findByRole("menu")
    expect(menu).toHaveAttribute("data-slot", "menu-content")
    expect(menu).toHaveClass("motion-pop", "rounded-popover", "shadow-popover", "bg-popover")
    expect(screen.getByRole("menuitem", { name: /Open proof/ })).toHaveClass("rounded-popover-item")
    expect(screen.getByRole("group", { name: "Proof 3" })).toBeInTheDocument()

    await userEvent.click(screen.getByRole("menuitem", { name: /Open proof/ }))
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument())
    expect(actions).toEqual(["open"])
    expect(trigger).toHaveFocus()
  })

  it("works from the keyboard and ignores a disabled item", async () => {
    const actions: string[] = []
    render(<ProofMenu onAction={(action) => actions.push(action)} />)
    await userEvent.tab()
    await userEvent.keyboard("{ArrowDown}")
    await screen.findByRole("menu")
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: /Open proof/ })).toHaveAttribute(
        "data-highlighted",
      ),
    )
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument())
    expect(actions).toEqual(["open"])

    await userEvent.keyboard("{ArrowDown}")
    const archive = await screen.findByRole("menuitem", { name: "Archive" })
    expect(archive).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(archive)
    expect(actions).toEqual(["open"])
    expect(screen.getByRole("menu")).toBeInTheDocument()
  })

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<ProofMenu />)
    const trigger = screen.getByRole("button", { name: "Proof 3" })
    await userEvent.click(trigger)
    await screen.findByRole("menu")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it("toggles checkbox items and chooses radio items while staying open", async () => {
    render(<ProofMenu />)
    await userEvent.click(screen.getByRole("button", { name: "Proof 3" }))
    const marks = await screen.findByRole("menuitemcheckbox", { name: "Crop marks" })
    expect(marks).toHaveAttribute("aria-checked", "true")
    await userEvent.click(marks)
    expect(marks).toHaveAttribute("aria-checked", "false")

    const single = screen.getByRole("menuitemradio", { name: "Single pages" })
    expect(screen.getByRole("menuitemradio", { name: "Spreads" })).toHaveAttribute(
      "aria-checked",
      "true",
    )
    await userEvent.click(single)
    expect(single).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("menu")).toBeInTheDocument()
  })

  it("opens a submenu with the arrow key and runs its item", async () => {
    const actions: string[] = []
    render(<ProofMenu onAction={(action) => actions.push(action)} />)
    await userEvent.click(screen.getByRole("button", { name: "Proof 3" }))
    const send = await screen.findByRole("menuitem", { name: "Send for approval" })
    send.focus()
    await userEvent.keyboard("{ArrowRight}")
    const ren = await screen.findByRole("menuitem", { name: "Ren Okada" })
    expect(ren.closest("[data-slot]")).toHaveAttribute("data-slot", "menu-item")
    await waitFor(() => expect(ren).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    expect(actions).toEqual(["send to Ren"])
  })

  it("marks a destructive item for its own highlight", async () => {
    render(<ProofMenu />)
    await userEvent.click(screen.getByRole("button", { name: "Proof 3" }))
    const remove = await screen.findByRole("menuitem", { name: "Delete proof" })
    expect(remove).toHaveAttribute("data-variant", "destructive")
    expect(remove).toHaveClass("data-[variant=destructive]:data-highlighted:bg-destructive")
  })

  it("portals the menu and its submenu into a given container", async () => {
    const container = document.createElement("div")
    document.body.append(container)
    render(<ProofMenu container={container} />)
    await userEvent.click(screen.getByRole("button", { name: "Proof 3" }))
    expect(container.contains(await screen.findByRole("menu"))).toBe(true)
    container.remove()
  })

  it("lets a className override the token default", async () => {
    render(
      <Menu defaultOpen>
        <MenuTrigger>Proof 3</MenuTrigger>
        <MenuContent className="rounded-none">
          <MenuItem className="rounded-none">Open proof</MenuItem>
        </MenuContent>
      </Menu>,
    )
    const menu = await screen.findByRole("menu")
    expect(menu).toHaveClass("rounded-none")
    expect(menu).not.toHaveClass("rounded-popover")
    expect(screen.getByRole("menuitem")).not.toHaveClass("rounded-popover-item")
  })
})

/** A button that adds a toast through the nearest Toaster. */
function OrderButton() {
  const toasts = useToast()
  return <Button onClick={() => toasts.add({ title: "Proof ordered" })}>Order proof</Button>
}

/** A Toaster on its own manager, so each test starts with no toasts. */
function renderToaster(props: { container?: HTMLElement; className?: string } = {}) {
  const manager = ToastPrimitive.createToastManager()
  render(<Toaster toastManager={manager} timeout={0} {...props} />)
  return manager
}

describe("Toast", () => {
  it("shows an added toast on the shared floating surface, with its status mark", async () => {
    const manager = renderToaster()
    act(() => {
      manager.add({
        type: "success",
        title: "Proof ordered",
        description: "Ren Okada gets proof 4 by Thursday.",
      })
    })
    const toast = await screen.findByRole("dialog", { name: "Proof ordered" })
    expect(toast).toHaveAccessibleDescription("Ren Okada gets proof 4 by Thursday.")
    expect(toast).toHaveAttribute("data-slot", "toast")
    expect(toast).toHaveClass("rounded-popover", "shadow-popover", "bg-popover", "focus-ring")
    expect(toast.querySelector("[data-slot=toast-mark]")).toHaveClass(
      "bg-success",
      "text-success-foreground",
      "rounded-toast-mark",
    )
    expect(screen.getByRole("region")).toContainElement(toast)
  })

  it("runs its action and closes from its close button", async () => {
    const manager = renderToaster()
    const undone: string[] = []
    act(() => {
      manager.add({
        title: "Proof ordered",
        actionProps: { children: "Undo", onClick: () => undone.push("undo") },
      })
    })
    await userEvent.click(await screen.findByRole("button", { name: "Undo" }))
    expect(undone).toEqual(["undo"])
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }))
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Proof ordered" })).not.toBeInTheDocument(),
    )
  })

  it("keeps three toasts in the stack and marks older ones as limited", async () => {
    const manager = renderToaster()
    act(() => {
      for (const title of ["Draft saved", "Proof 3 approved", "Upload failed", "Sent to press"]) {
        manager.add({ title })
      }
    })
    await screen.findByRole("dialog", { name: "Sent to press" })
    const limited = document.querySelectorAll("[data-slot=toast][data-limited]")
    expect([...limited].map((toast) => toast.textContent)).toEqual(["Draft saved"])
  })

  it("lets components inside the Toaster add toasts with useToast", async () => {
    render(
      <Toaster toastManager={ToastPrimitive.createToastManager()} timeout={0}>
        <OrderButton />
      </Toaster>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Order proof" }))
    expect(await screen.findByRole("dialog", { name: "Proof ordered" })).toBeInTheDocument()
  })

  it("portals into a given container, so a themed subtree reaches the toasts", async () => {
    const container = document.createElement("div")
    document.body.append(container)
    const manager = renderToaster({ container })
    act(() => {
      manager.add({ title: "Draft saved" })
    })
    expect(container.contains(await screen.findByRole("dialog", { name: "Draft saved" }))).toBe(
      true,
    )
    container.remove()
  })

  it("keeps only its fades under reduced motion, from the system or data-motion", async () => {
    const css = parseCss(await compileFor(["registry/hokusai/ui/toast.tsx"]))
    const fadesOnly = utilityDeclarations(css)
      .filter((decl) => decl.prop === "transition-property" && decl.value === "opacity")
      .map((decl) => contextOf(decl).join(" "))
    expect(fadesOnly.some((context) => context.includes("prefers-reduced-motion: reduce"))).toBe(
      true,
    )
    expect(fadesOnly.some((context) => context.includes('data-motion="reduced"'))).toBe(true)
    // The travel itself is four rise distances, which reduced motion sets to zero.
    const travel = utilityDeclarations(css).filter((decl) => decl.prop === "--toast-travel")
    expect(travel.map((decl) => decl.value)).toEqual(["calc(var(--motion-distance) * 4)"])
  })

  it("lets a className override the viewport's default", async () => {
    const manager = renderToaster({ className: "end-auto start-4" })
    act(() => {
      manager.add({ title: "Draft saved" })
    })
    const viewport = (await screen.findByRole("dialog", { name: "Draft saved" })).closest(
      "[data-slot=toast-viewport]",
    )
    expect(viewport).toHaveClass("start-4", "end-auto")
    expect(viewport).not.toHaveClass("end-4")
  })
})
