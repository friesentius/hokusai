import { useState } from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldItem,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem, type ToggleGroupProps } from "@/components/ui/toggle-group"
import { presets } from "../tokens/presets/index.ts"

import { appliedFor, pressedFor, styleFor } from "./support/applied.ts"
import { compileFor, contextOf, parseCss, utilityDeclarations } from "./support/tailwind.ts"

const classesOf = (element: HTMLElement) => [...element.classList].toSorted()

/** The second top-level argument of a function value such as translate(x, y). */
function secondArgument(value: string | undefined): string | undefined {
  if (value === undefined) return undefined
  const inner = value.slice(value.indexOf("(") + 1, value.lastIndexOf(")"))
  let depth = 0
  for (let index = 0; index < inner.length; index++) {
    if (inner[index] === "(") depth++
    if (inner[index] === ")") depth--
    if (inner[index] === "," && depth === 0) return inner.slice(index + 1).trim()
  }
  return undefined
}

/**
 * Evaluates the press declarations of a switch's track and thumb for a set of
 * token values, as numbers: how far each part scales and how far it sinks (px).
 * Unset tokens take the fallback written in the CSS.
 */
function pressMotion(
  track: string[][],
  thumb: string[][],
  tokens: Record<string, string>,
): Record<"track" | "thumb", { scale: number; sink: number }> {
  const number = (value: string): number => {
    let expression = value
    for (let previous = ""; previous !== expression;) {
      previous = expression
      expression = expression.replace(
        /var\(--([\w-]+)(?:,\s*([^()]*))?\)/g,
        (_match, token: string, fallback?: string) => tokens[token] ?? fallback ?? "",
      )
    }
    const arithmetic = expression.replace(/calc/g, "").replace(/px/g, "")
    if (!/^[\d\s.+\-*/()]+$/.test(arithmetic)) throw new Error(`cannot evaluate ${value}`)
    return Number(Function(`"use strict"; return (${arithmetic})`)())
  }
  const read = (decls: string[][]) => {
    const value = (prop: string) => decls.findLast(([name]) => name === prop)?.[1]
    const scale = value("scale")
    const sink = value("--tw-translate-y") ?? secondArgument(value("transform"))
    return {
      scale: scale === undefined ? 1 : number(scale),
      sink: sink === undefined ? 0 : number(sink),
    }
  }
  return { track: read(track), thumb: read(thumb) }
}

/** A button that starts loading when pressed, as a save would. */
function SaveButton() {
  const [saving, setSaving] = useState(false)
  return (
    <Button loading={saving} onClick={() => setSaving(true)}>
      Save
    </Button>
  )
}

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

  it("keeps a link a link when it is styled as a button, as the skill documents", () => {
    render(
      <>
        <Button variant="link">Save</Button>
        <a href="/docs" className={buttonVariants({ variant: "link" })}>
          Docs
        </a>
      </>,
    )
    const link = screen.getByRole("link", { name: "Docs" })
    expect(link).toHaveAttribute("href", "/docs")
    expect(link).not.toHaveAttribute("role")
    expect(screen.getAllByRole("button")).toHaveLength(1)
    expect(classesOf(link)).toEqual(classesOf(screen.getByRole("button", { name: "Save" })))
  })

  it.each([
    ["success", "bg-success", "text-success-foreground"],
    ["warning", "bg-warning", "text-warning-foreground"],
  ] as const)("fills the %s variant from its status tokens", (variant, fill, text) => {
    render(<Button variant={variant}>Approve</Button>)
    const button = screen.getByRole("button", { name: "Approve" })
    expect(button).toHaveAttribute("data-variant", variant)
    expect(button).toHaveClass(fill, text, "border-button-border", "shadow-button")
  })

  it("gives a link the same variant classes through buttonVariants", () => {
    render(
      <>
        <Button variant="success" size="sm">
          Approve
        </Button>
        <a href="/scorecards/new" className={buttonVariants({ variant: "success", size: "sm" })}>
          New scorecard
        </a>
      </>,
    )
    const link = screen.getByRole("link", { name: "New scorecard" })
    expect(classesOf(link)).toEqual(classesOf(screen.getByRole("button", { name: "Approve" })))
  })

  it("is busy, disabled and spinning while loading, and keeps its label as its name", async () => {
    let clicks = 0
    render(
      <Button loading onClick={() => clicks++}>
        Save changes
      </Button>,
    )
    const button = screen.getByRole("button", { name: "Save changes" })
    expect(button).toHaveAttribute("aria-busy", "true")
    expect(button).toHaveAttribute("aria-disabled", "true")
    expect(button).toHaveAttribute("data-loading")
    expect(button).toHaveTextContent("Save changes")
    const spinner = button.querySelector('[data-slot="spinner"]')
    expect(spinner).toBeInTheDocument()
    expect(spinner).toHaveAttribute("aria-hidden", "true")
    await userEvent.click(button)
    expect(clicks).toBe(0)
  })

  it("keeps focus while it loads, so a keyboard submit does not lose its place", async () => {
    render(<SaveButton />)
    const button = screen.getByRole("button", { name: "Save" })
    button.focus()
    await userEvent.keyboard("{Enter}")
    expect(button).toHaveAttribute("aria-busy", "true")
    expect(button).toHaveFocus()
  })

  it("leaves a button that is not loading as it was", () => {
    render(<Button>Save</Button>)
    const button = screen.getByRole("button", { name: "Save" })
    expect(button).not.toHaveAttribute("aria-busy")
    expect(button).not.toHaveAttribute("data-loading")
    expect(button).not.toHaveAttribute("aria-disabled")
    expect(button.querySelector('[data-slot="button-spinner"]')).toBeNull()
  })

  it("stays disabled when loading ends if it was disabled anyway", () => {
    render(
      <Button disabled loading={false}>
        Save
      </Button>,
    )
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled()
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

  it("draws its focus ring in the destructive colour when invalid", async () => {
    const applied = await appliedFor(["registry/hokusai/ui/input.tsx"])
    render(
      <>
        <Input aria-label="Copies" aria-invalid />
        <Input aria-label="Title" />
      </>,
    )
    const invalid = screen.getByRole("textbox", { name: "Copies" })
    const valid = screen.getByRole("textbox", { name: "Title" })

    for (const input of [invalid, valid]) {
      const outline = applied(input, ":focus-visible").find(([prop]) => prop === "outline")
      expect(outline?.[1]).toContain("var(--ring)")
    }
    expect(applied(invalid).filter(([prop]) => prop === "--ring")).toEqual([
      ["--ring", "var(--destructive)"],
    ])
    expect(applied(valid).filter(([prop]) => prop === "--ring")).toEqual([])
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

describe("Field", () => {
  it("names the control with its label and describes it with its description", async () => {
    render(
      <Field>
        <FieldLabel>Project name</FieldLabel>
        <Input />
        <FieldDescription>Shown on proofs and invoices.</FieldDescription>
      </Field>,
    )
    const input = screen.getByRole("textbox", { name: "Project name" })
    expect(input).toHaveAccessibleDescription("Shown on proofs and invoices.")
    expect(input.closest("[data-slot=field]")).toHaveAttribute("data-orientation", "vertical")
    await userEvent.click(screen.getByText("Project name"))
    expect(input).toHaveFocus()
  })

  it("shows its error and marks the control invalid when the field is invalid", () => {
    render(
      <Field invalid>
        <FieldLabel>Copies</FieldLabel>
        <Input defaultValue="120" />
        <FieldDescription>Offset runs start at 250.</FieldDescription>
        <FieldError>Enter at least 250 copies.</FieldError>
      </Field>,
    )
    const input = screen.getByRole("textbox", { name: "Copies" })
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAttribute("data-invalid")
    expect(input).toHaveAccessibleDescription(expect.stringContaining("Enter at least 250 copies."))
    expect(screen.getByText("Enter at least 250 copies.")).toHaveAttribute(
      "data-slot",
      "field-error",
    )
  })

  it("hides the error while the field is valid", () => {
    render(
      <Field>
        <FieldLabel>Copies</FieldLabel>
        <Input />
        <FieldError>Enter at least 250 copies.</FieldError>
      </Field>,
    )
    expect(screen.queryByText("Enter at least 250 copies.")).not.toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: "Copies" })).not.toHaveAttribute("aria-invalid")
  })

  it("lets the error take the description's place only while it shows", async () => {
    const applied = await appliedFor(["registry/hokusai/ui/field.tsx"])
    const hidden = (element: Element) =>
      applied(element).some(([prop, value]) => prop === "display" && value === "none")
    const { rerender } = render(
      <Field>
        <FieldLabel>Copies</FieldLabel>
        <Input />
        <FieldDescription>Offset runs start at 250.</FieldDescription>
        <FieldError>Enter at least 250 copies.</FieldError>
      </Field>,
    )
    expect(hidden(screen.getByText("Offset runs start at 250."))).toBe(false)
    rerender(
      <Field invalid>
        <FieldLabel>Copies</FieldLabel>
        <Input />
        <FieldDescription>Offset runs start at 250.</FieldDescription>
        <FieldError>Enter at least 250 copies.</FieldError>
      </Field>,
    )
    expect(hidden(screen.getByText("Offset runs start at 250."))).toBe(true)
  })

  it("validates natively and shows the error that matches", async () => {
    render(
      <Field validationMode="onBlur">
        <FieldLabel>Proof recipient</FieldLabel>
        <Input type="email" required />
        <FieldError match="valueMissing">Enter an email address.</FieldError>
        <FieldError match="typeMismatch">Enter a full address.</FieldError>
      </Field>,
    )
    const input = screen.getByRole("textbox", { name: "Proof recipient" })
    // Base UI holds back "required" until the value has changed, so tabbing past is quiet.
    await userEvent.click(input)
    await userEvent.tab()
    expect(input).not.toHaveAttribute("aria-invalid")

    await userEvent.type(input, "ren")
    await userEvent.tab()
    expect(await screen.findByText("Enter a full address.")).toBeInTheDocument()
    expect(input).toHaveAttribute("aria-invalid", "true")

    await userEvent.clear(input)
    await userEvent.tab()
    expect(await screen.findByText("Enter an email address.")).toBeInTheDocument()

    await userEvent.type(input, "ren@tidewater.press")
    await userEvent.tab()
    await waitFor(() => expect(input).not.toHaveAttribute("aria-invalid"))
    expect(screen.queryByText("Enter an email address.")).not.toBeInTheDocument()
  })

  it("disables its control and marks its parts when disabled", () => {
    render(
      <Field disabled>
        <FieldLabel>Print shop</FieldLabel>
        <Input defaultValue="Hokuto Offset" />
        <FieldDescription>Set by your studio owner.</FieldDescription>
      </Field>,
    )
    expect(screen.getByRole("textbox", { name: "Print shop" })).toBeDisabled()
    expect(screen.getByText("Print shop")).toHaveAttribute("data-disabled")
    expect(screen.getByText("Set by your studio owner.")).toHaveAttribute("data-disabled")
  })

  it("lays a control beside its label and description when horizontal", () => {
    render(
      <Field orientation="horizontal" className="gap-4">
        <Input />
        <FieldContent>
          <FieldLabel>Reference</FieldLabel>
          <FieldDescription>Printed on the spine.</FieldDescription>
        </FieldContent>
      </Field>,
    )
    const field = screen.getByRole("textbox", { name: "Reference" }).closest("[data-slot=field]")
    expect(field).toHaveAttribute("data-orientation", "horizontal")
    expect(field).toHaveClass("flex-row", "gap-4")
    expect(field).not.toHaveClass("gap-3")
  })

  it("labels a group of fields with a legend", () => {
    render(
      <Fieldset>
        <FieldsetLegend>Billing contact</FieldsetLegend>
        <Field>
          <FieldLabel>First name</FieldLabel>
          <Input />
        </Field>
      </Fieldset>,
    )
    const group = screen.getByRole("group", { name: "Billing contact" })
    expect(group).toHaveAttribute("data-slot", "fieldset")
    expect(screen.getByRole("textbox", { name: "First name" })).toBeInTheDocument()
  })
})

describe("Textarea", () => {
  it("renders a multi-line text field with its slot and the input's tokens", () => {
    render(<Textarea aria-label="Note to the printer" rows={4} />)
    const textarea = screen.getByRole("textbox", { name: "Note to the printer" })
    expect(textarea.tagName).toBe("TEXTAREA")
    expect(textarea).toHaveAttribute("data-slot", "textarea")
    expect(textarea).toHaveAttribute("rows", "4")
    expect(textarea).toHaveClass(
      "rounded-input",
      "bg-input-background",
      "shadow-input",
      "focus-ring",
      "field-sizing-content",
    )
  })

  it("is labelled, described and marked invalid by its Field", () => {
    render(
      <Field invalid>
        <FieldLabel>Back cover blurb</FieldLabel>
        <Textarea defaultValue="Forty years of woodblock prints" />
        <FieldDescription>Shown on the back cover.</FieldDescription>
        <FieldError>Keep the blurb under 120 characters.</FieldError>
      </Field>,
    )
    const textarea = screen.getByRole("textbox", { name: "Back cover blurb" })
    expect(textarea).toHaveAttribute("aria-invalid", "true")
    expect(textarea).toHaveAccessibleDescription(
      expect.stringContaining("Keep the blurb under 120 characters."),
    )
  })

  it("reports typed text and keeps line breaks", async () => {
    const values: string[] = []
    render(<Textarea aria-label="Colophon" onValueChange={(value) => values.push(value)} />)
    const textarea = screen.getByRole("textbox", { name: "Colophon" })
    await userEvent.type(textarea, "Set in Geist{Enter}Printed in Kanagawa")
    expect(textarea).toHaveValue("Set in Geist\nPrinted in Kanagawa")
    expect(values.at(-1)).toBe("Set in Geist\nPrinted in Kanagawa")
  })

  it("feeds its text to the Field's own validation", async () => {
    render(
      <Field
        validationMode="onChange"
        validate={(value) =>
          String(value).length > 24 ? "Keep the spine text under 24 characters." : null
        }
      >
        <FieldLabel>Spine text</FieldLabel>
        <Textarea />
        <FieldError />
      </Field>,
    )
    const textarea = screen.getByRole("textbox", { name: "Spine text" })
    await userEvent.type(textarea, "Hokusai: prints")
    expect(textarea).not.toHaveAttribute("aria-invalid")
    await userEvent.type(textarea, " from the archive")
    expect(await screen.findByText("Keep the spine text under 24 characters.")).toBeInTheDocument()
    expect(textarea).toHaveAttribute("aria-invalid", "true")
  })

  it("does not take input when disabled", async () => {
    render(
      <Field disabled>
        <FieldLabel>Approval note</FieldLabel>
        <Textarea defaultValue="Approved" />
      </Field>,
    )
    const textarea = screen.getByRole("textbox", { name: "Approval note" })
    expect(textarea).toBeDisabled()
    await userEvent.type(textarea, " twice")
    expect(textarea).toHaveValue("Approved")
  })

  it("lets a className override the token default", () => {
    render(<Textarea aria-label="Colophon" className="min-h-40 rounded-none" />)
    const textarea = screen.getByRole("textbox", { name: "Colophon" })
    expect(textarea).toHaveClass("min-h-40", "rounded-none")
    expect(textarea).not.toHaveClass("min-h-20", "rounded-input")
  })
})

/** A finishing group with a parent "select all" checkbox. */
function Finishing() {
  const [value, setValue] = useState(["spot-uv"])
  return (
    <Field>
      <Fieldset
        render={
          <CheckboxGroup value={value} onValueChange={setValue} allValues={["spot-uv", "foil"]} />
        }
      >
        <FieldsetLegend>Finishing</FieldsetLegend>
        <FieldItem>
          <Checkbox parent />
          <FieldLabel>All finishes</FieldLabel>
        </FieldItem>
        <FieldItem>
          <Checkbox value="spot-uv" />
          <FieldLabel>Spot UV</FieldLabel>
        </FieldItem>
        <FieldItem>
          <Checkbox value="foil" />
          <FieldLabel>Foil title</FieldLabel>
        </FieldItem>
      </Fieldset>
    </Field>
  )
}

describe("Checkbox", () => {
  it("toggles from its label, a click and the Space key", async () => {
    render(
      <Field orientation="horizontal">
        <Checkbox />
        <FieldLabel>Email me when the run ships</FieldLabel>
      </Field>,
    )
    const checkbox = screen.getByRole("checkbox", { name: "Email me when the run ships" })
    expect(checkbox).toHaveAttribute("data-slot", "checkbox")
    expect(checkbox).toHaveClass("rounded-checkbox", "bg-input-background", "focus-ring")
    expect(checkbox).not.toBeChecked()

    await userEvent.tab()
    expect(checkbox).toHaveFocus()
    await userEvent.keyboard(" ")
    expect(checkbox).toBeChecked()
    expect(checkbox).toHaveAttribute("data-checked")

    await userEvent.click(screen.getByText("Email me when the run ships"))
    expect(checkbox).not.toBeChecked()
    await userEvent.click(checkbox)
    expect(checkbox).toBeChecked()
  })

  it("shows a dash for the mixed state", () => {
    render(<Checkbox aria-label="All finishes" indeterminate />)
    const checkbox = screen.getByRole("checkbox", { name: "All finishes" })
    expect(checkbox).toHaveAttribute("aria-checked", "mixed")
    const indicator = checkbox.querySelector("[data-slot=checkbox-indicator]")
    expect(indicator).toHaveClass("motion-pop")
    expect(indicator?.querySelector(".lucide-minus")).toHaveClass(
      "group-data-indeterminate/checkbox:block",
    )
  })

  it("does not toggle when disabled", async () => {
    render(
      <Field orientation="horizontal" disabled>
        <Checkbox />
        <FieldLabel>Rush printing</FieldLabel>
      </Field>,
    )
    const checkbox = screen.getByRole("checkbox", { name: "Rush printing" })
    expect(checkbox).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(checkbox)
    await userEvent.click(screen.getByText("Rush printing"))
    expect(checkbox).not.toBeChecked()
  })

  it("turns its border and focus ring destructive when its field is invalid", async () => {
    const applied = await appliedFor(["registry/hokusai/ui/checkbox.tsx"])
    render(
      <Field orientation="horizontal" invalid>
        <Checkbox />
        <FieldContent>
          <FieldLabel>I approve proof 3 for print</FieldLabel>
          <FieldError>Approve the proof before the run goes to press.</FieldError>
        </FieldContent>
      </Field>,
    )
    const checkbox = screen.getByRole("checkbox", { name: "I approve proof 3 for print" })
    expect(checkbox).toHaveAttribute("data-invalid")
    expect(checkbox).toHaveAccessibleDescription("Approve the proof before the run goes to press.")
    const ring = applied(checkbox).filter(([prop]) => prop === "--ring")
    expect(ring.length).toBeGreaterThan(0)
    expect(new Set(ring.map(([, value]) => value))).toEqual(new Set(["var(--destructive)"]))
  })

  it("ticks and clears a group from its parent, which shows the mixed state", async () => {
    render(<Finishing />)
    expect(screen.getByRole("group", { name: "Finishing" })).toBeInTheDocument()
    const parent = screen.getByRole("checkbox", { name: "All finishes" })
    expect(parent).toHaveAttribute("aria-checked", "mixed")

    await userEvent.click(parent)
    expect(screen.getByRole("checkbox", { name: "Spot UV" })).toBeChecked()
    expect(screen.getByRole("checkbox", { name: "Foil title" })).toBeChecked()
    expect(parent).toBeChecked()

    await userEvent.click(parent)
    expect(screen.getByRole("checkbox", { name: "Spot UV" })).not.toBeChecked()
    expect(screen.getByRole("checkbox", { name: "Foil title" })).not.toBeChecked()
  })

  it("lets a className override the token default", () => {
    render(<Checkbox aria-label="Spot UV" className="rounded-none" />)
    const checkbox = screen.getByRole("checkbox", { name: "Spot UV" })
    expect(checkbox).toHaveClass("rounded-none")
    expect(checkbox).not.toHaveClass("rounded-checkbox")
  })
})

/** The thumb of the switch with the given accessible name. */
function thumbOf(name: string) {
  return screen.getByRole("switch", { name }).querySelector("[data-slot=switch-thumb]")!
}

describe("Switch", () => {
  it("toggles from its label, a click and the keyboard", async () => {
    const changes: boolean[] = []
    render(
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel>Proof reminders</FieldLabel>
          <FieldDescription>Nudge approvers after two days.</FieldDescription>
        </FieldContent>
        <Switch onCheckedChange={(checked) => changes.push(checked)} />
      </Field>,
    )
    const toggle = screen.getByRole("switch", { name: "Proof reminders" })
    expect(toggle).toHaveAttribute("data-slot", "switch")
    expect(toggle).toHaveAttribute("data-size", "default")
    expect(toggle).toHaveAccessibleDescription("Nudge approvers after two days.")
    expect(toggle).toHaveClass("rounded-switch", "focus-ring")

    await userEvent.tab()
    expect(toggle).toHaveFocus()
    await userEvent.keyboard(" ")
    expect(toggle).toBeChecked()
    await userEvent.keyboard("{Enter}")
    expect(toggle).not.toBeChecked()
    await userEvent.click(screen.getByText("Proof reminders"))
    expect(toggle).toBeChecked()
    expect(changes).toEqual([true, false, true])
  })

  it("does not toggle when disabled", async () => {
    render(
      <Field orientation="horizontal" disabled>
        <FieldLabel>Auto-approve reprints</FieldLabel>
        <Switch defaultChecked />
      </Field>,
    )
    const toggle = screen.getByRole("switch", { name: "Auto-approve reprints" })
    await userEvent.click(toggle)
    expect(toggle).toBeChecked()
    expect(toggle).toHaveAttribute("data-disabled")
  })

  it("turns its border and focus ring destructive when its field is invalid", async () => {
    const applied = await appliedFor(["registry/hokusai/ui/switch.tsx"])
    render(
      <Field orientation="horizontal" invalid>
        <FieldContent>
          <FieldLabel>Share files with the print shop</FieldLabel>
          <FieldError>Turn this on so the print shop can fetch the files.</FieldError>
        </FieldContent>
        <Switch />
      </Field>,
    )
    const toggle = screen.getByRole("switch", { name: "Share files with the print shop" })
    expect(toggle).toHaveAccessibleDescription(
      "Turn this on so the print shop can fetch the files.",
    )
    const ring = applied(toggle).filter(([prop]) => prop === "--ring")
    expect(ring.length).toBeGreaterThan(0)
    expect(new Set(ring.map(([, value]) => value))).toEqual(new Set(["var(--destructive)"]))
  })

  describe.each(presets.map((preset) => [preset.name, preset] as const))(
    "on press in %s",
    (name, preset) => {
      // Which part the captain chose to react per preset: Ledger presses the track like
      // its buttons, Sumi and Ember press the thumb so the feedback is visible.
      const thumbTakesPress = name !== "ledger"
      const tokens = (motion: "full" | "reduced") => ({
        "motion-press-scale": motion === "full" ? preset.shared["motion-press-scale"] : "1",
        "motion-press-offset": motion === "full" ? preset.shared["motion-press-offset"] : "0px",
        ...(preset.components["switch-press-thumb"] === undefined
          ? {}
          : { "switch-press-thumb": preset.components["switch-press-thumb"] }),
      })

      it("moves only the part the preset chose, by the motion tokens", async () => {
        const pressed = await pressedFor(["registry/hokusai/ui/switch.tsx"])
        render(<Switch aria-label="Weekly press report" />)
        const toggle = screen.getByRole("switch", { name: "Weekly press report" })
        toggle.setAttribute("data-active", "")
        const motion = pressMotion(
          pressed(toggle),
          pressed(thumbOf("Weekly press report")),
          tokens("full"),
        )
        const scale = Number(preset.shared["motion-press-scale"])
        const offset = Number.parseFloat(preset.shared["motion-press-offset"])

        if (thumbTakesPress) {
          expect(motion.track).toEqual({ scale: 1, sink: 0 })
          expect(motion.thumb.scale).toBeCloseTo(1 - (1 - scale) * 4)
          expect(motion.thumb.scale).toBeLessThan(1)
          expect(motion.thumb.sink).toBeCloseTo(offset / 2)
        } else {
          expect(motion.thumb).toEqual({ scale: 1, sink: 0 })
          expect(motion.track.scale).toBeCloseTo(scale)
          expect(motion.track.sink).toBeCloseTo(offset)
          expect(motion.track.scale < 1 || motion.track.sink > 0).toBe(true)
        }
      })

      it("keeps both parts still with reduced motion, and when disabled", async () => {
        const pressed = await pressedFor(["registry/hokusai/ui/switch.tsx"])
        render(
          <>
            <Switch aria-label="Weekly press report" />
            <Switch aria-label="Auto-approve reprints" disabled />
          </>,
        )
        const toggle = screen.getByRole("switch", { name: "Weekly press report" })
        const locked = screen.getByRole("switch", { name: "Auto-approve reprints" })
        toggle.setAttribute("data-active", "")
        locked.setAttribute("data-active", "")
        const still = { scale: 1, sink: 0 }
        expect(
          pressMotion(pressed(toggle), pressed(thumbOf("Weekly press report")), tokens("reduced")),
        ).toEqual({ track: still, thumb: still })
        expect(pressed(locked)).toEqual([])
        expect(pressed(thumbOf("Auto-approve reprints"))).toEqual([])
      })
    },
  )

  it("slides its thumb toward the end of the reading direction", async () => {
    const applied = await appliedFor(["registry/hokusai/ui/switch.tsx"])
    const travel = (thumb: Element) =>
      applied(thumb)
        .filter(([prop]) => prop === "--tw-translate-x")
        .map(([, value]) => value)
        .at(-1)
    render(
      <>
        <Switch aria-label="Left to right" defaultChecked />
        <div dir="rtl">
          <Switch aria-label="Right to left" defaultChecked />
        </div>
        <Switch aria-label="Small" size="sm" defaultChecked />
      </>,
    )
    expect(travel(thumbOf("Left to right"))).toBe("calc(var(--spacing) * 3.5)")
    expect(travel(thumbOf("Right to left"))).toBe("calc(var(--spacing) * -3.5)")
    expect(travel(thumbOf("Small"))).toBe("calc(var(--spacing) * 2.5)")
  })

  it("lets a className override the token default", () => {
    render(<Switch aria-label="Weekly report" className="rounded-none" />)
    const toggle = screen.getByRole("switch", { name: "Weekly report" })
    expect(toggle).toHaveClass("rounded-none")
    expect(toggle).not.toHaveClass("rounded-switch")
  })
})

/** A paper stock picker: a labelled radio group with one disabled option. */
function PaperStock({ invalid = false }: { invalid?: boolean }) {
  return (
    <Field invalid={invalid}>
      <Fieldset render={<RadioGroup defaultValue={invalid ? undefined : "munken"} />}>
        <FieldsetLegend>Paper stock</FieldsetLegend>
        <FieldItem>
          <RadioGroupItem value="munken" />
          <FieldLabel>Munken Pure</FieldLabel>
        </FieldItem>
        <FieldItem disabled>
          <RadioGroupItem value="gmund" />
          <FieldLabel>Gmund Bier</FieldLabel>
        </FieldItem>
        <FieldItem>
          <RadioGroupItem value="arena" />
          <FieldContent>
            <FieldLabel>Arena Natural</FieldLabel>
            <FieldDescription>Lighter, for long catalogues.</FieldDescription>
          </FieldContent>
        </FieldItem>
      </Fieldset>
      <FieldError>Choose a paper stock.</FieldError>
    </Field>
  )
}

describe("RadioGroup", () => {
  it("is a group named by its legend, with one radio per option", () => {
    render(<PaperStock />)
    const group = screen.getByRole("radiogroup", { name: "Paper stock" })
    expect(group).toHaveAttribute("data-slot", "fieldset")
    const munken = screen.getByRole("radio", { name: "Munken Pure" })
    expect(munken).toBeChecked()
    expect(munken).toHaveAttribute("data-slot", "radio")
    expect(munken).toHaveClass("rounded-radio", "bg-input-background", "focus-ring")
    expect(screen.getByRole("radio", { name: "Arena Natural" })).toHaveAccessibleDescription(
      "Lighter, for long catalogues.",
    )
  })

  it("moves and chooses with the arrow keys, skipping a disabled option", async () => {
    render(<PaperStock />)
    await userEvent.tab()
    const munken = screen.getByRole("radio", { name: "Munken Pure" })
    expect(munken).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    const arena = screen.getByRole("radio", { name: "Arena Natural" })
    expect(arena).toHaveFocus()
    expect(arena).toBeChecked()
    expect(munken).not.toBeChecked()
    await userEvent.keyboard("{ArrowUp}")
    expect(munken).toBeChecked()
  })

  it("chooses from a label click but not on a disabled option", async () => {
    render(<PaperStock />)
    await userEvent.click(screen.getByText("Arena Natural"))
    expect(screen.getByRole("radio", { name: "Arena Natural" })).toBeChecked()
    await userEvent.click(screen.getByText("Gmund Bier"))
    const gmund = screen.getByRole("radio", { name: "Gmund Bier" })
    expect(gmund).not.toBeChecked()
    expect(gmund).toHaveAttribute("data-disabled")
  })

  it("keeps each option's hint when the group's error shows", async () => {
    const applied = await appliedFor(["registry/hokusai/ui/field.tsx"])
    render(<PaperStock invalid />)
    expect(screen.getByText("Choose a paper stock.")).toBeInTheDocument()
    const hint = screen.getByText("Lighter, for long catalogues.")
    expect(applied(hint).filter(([prop]) => prop === "display")).toEqual([])
  })

  it("marks every radio invalid and describes them with the error", () => {
    render(<PaperStock invalid />)
    for (const radio of screen.getAllByRole("radio")) {
      expect(radio).toHaveAttribute("data-invalid")
    }
    expect(screen.getByRole("radiogroup", { name: "Paper stock" })).toHaveAccessibleDescription(
      "Choose a paper stock.",
    )
  })

  it("lets a className override the token default", () => {
    render(
      <RadioGroup aria-label="Orientation" className="flex-row">
        <RadioGroupItem value="portrait" aria-label="Portrait" className="rounded-sm" />
      </RadioGroup>,
    )
    expect(screen.getByRole("radiogroup", { name: "Orientation" })).toHaveClass("flex-row")
    const radio = screen.getByRole("radio", { name: "Portrait" })
    expect(radio).toHaveClass("rounded-sm")
    expect(radio).not.toHaveClass("rounded-radio")
  })
})

const bindings = [
  { value: "perfect", label: "Perfect bound" },
  { value: "saddle", label: "Saddle stitched" },
  { value: "spiral", label: "Spiral bound" },
]

/** A binding picker in a Field, with a description, an error and one disabled option. */
function BindingSelect({
  invalid = false,
  disabled = false,
  defaultValue,
  onValueChange,
  container,
}: {
  invalid?: boolean
  disabled?: boolean
  defaultValue?: string
  onValueChange?: (value: string | null) => void
  container?: HTMLElement
}) {
  return (
    <Field invalid={invalid} disabled={disabled}>
      <Select items={bindings} defaultValue={defaultValue} onValueChange={onValueChange}>
        <SelectLabel>Binding</SelectLabel>
        <SelectTrigger>
          <SelectValue placeholder="Choose a binding" />
        </SelectTrigger>
        <SelectContent container={container}>
          <SelectGroup>
            <SelectGroupLabel>Bindings</SelectGroupLabel>
            {bindings.map((item) => (
              <SelectItem key={item.value} value={item.value} disabled={item.value === "spiral"}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <FieldDescription>How the pages are held together.</FieldDescription>
      <FieldError>Choose a binding before you order a proof.</FieldError>
    </Field>
  )
}

/** The select option with the given accessible name. */
function option(name: string) {
  return screen.getByRole("option", { name })
}

describe("Selection control outlines", () => {
  // An unticked checkbox, unchosen radio or off switch is found by its outline
  // alone, so it reads the `control` role, which tokens.test.ts holds to 3:1 on
  // every surface. The fainter `input` role is for text fields, which also have
  // their text, and would leave these controls hard to see.
  it("draws unticked checkboxes, radios and switches in control, and ticked ones in primary", async () => {
    const applied = await appliedFor([
      "registry/hokusai/ui/checkbox.tsx",
      "registry/hokusai/ui/radio-group.tsx",
      "registry/hokusai/ui/switch.tsx",
    ])
    const outline = (element: Element) =>
      applied(element)
        .filter(([prop]) => prop === "border-color")
        .map(([, value]) => value)
    render(
      <>
        <Checkbox aria-label="Foil title" />
        <Checkbox aria-label="Spot UV" defaultChecked />
        <RadioGroup defaultValue="munken" aria-label="Paper stock">
          <RadioGroupItem value="munken" aria-label="Munken Pure" />
          <RadioGroupItem value="arena" aria-label="Arena Natural" />
        </RadioGroup>
        <Switch aria-label="Weekly press report" />
        <Switch aria-label="Proof reminders" defaultChecked />
      </>,
    )
    const inControl = [
      "var(--control, var(--foreground))",
      "var(--control, color-mix(in oklab, var(--foreground) 55%, transparent))",
    ]
    expect(outline(screen.getByRole("checkbox", { name: "Foil title" }))).toEqual(inControl)
    expect(outline(screen.getByRole("radio", { name: "Arena Natural" }))).toEqual(inControl)
    expect(outline(screen.getByRole("switch", { name: "Weekly press report" }))).toEqual(inControl)
    for (const element of [
      screen.getByRole("checkbox", { name: "Spot UV" }),
      screen.getByRole("radio", { name: "Munken Pure" }),
      screen.getByRole("switch", { name: "Proof reminders" }),
    ]) {
      expect(outline(element).at(-1)).toBe("var(--primary)")
    }
  })
})

describe("Select", () => {
  it("is a combobox named by its label that shows the chosen label or a placeholder", () => {
    const { rerender } = render(<BindingSelect />)
    const trigger = screen.getByRole("combobox", { name: "Binding" })
    expect(trigger).toHaveAttribute("data-slot", "select-trigger")
    expect(trigger).toHaveClass("rounded-input", "bg-input-background", "focus-ring")
    expect(trigger).toHaveTextContent("Choose a binding")
    expect(trigger).toHaveAttribute("data-placeholder")
    expect(trigger).toHaveAccessibleDescription("How the pages are held together.")

    rerender(<BindingSelect key="chosen" defaultValue="saddle" />)
    expect(screen.getByRole("combobox", { name: "Binding" })).toHaveTextContent("Saddle stitched")
  })

  it("opens a token-styled list, chooses with a click and returns focus", async () => {
    const chosen: Array<string | null> = []
    render(<BindingSelect onValueChange={(value) => chosen.push(value)} />)
    const trigger = screen.getByRole("combobox", { name: "Binding" })
    await userEvent.click(trigger)
    const list = await screen.findByRole("listbox")
    const popup = list.closest("[data-slot=select-content]")
    expect(popup).toHaveClass("motion-pop", "rounded-select", "shadow-select", "bg-popover")
    expect(screen.getByRole("option", { name: "Perfect bound" })).toHaveClass("rounded-select-item")

    await userEvent.click(screen.getByRole("option", { name: "Saddle stitched" }))
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument())
    expect(trigger).toHaveTextContent("Saddle stitched")
    expect(chosen).toEqual(["saddle"])
    expect(trigger).toHaveFocus()
  })

  it("works from the keyboard: open, move and choose, but not a disabled option", async () => {
    render(<BindingSelect defaultValue="perfect" />)
    const trigger = screen.getByRole("combobox", { name: "Binding" })
    await userEvent.tab()
    expect(trigger).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await screen.findByRole("listbox")
    await waitFor(() => expect(option("Perfect bound")).toHaveAttribute("data-highlighted"))
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    expect(option("Spiral bound")).toHaveAttribute("data-highlighted")
    expect(option("Spiral bound")).toHaveAttribute("aria-disabled", "true")
    await userEvent.keyboard("{Enter}")
    expect(screen.getByRole("listbox")).toBeInTheDocument()
    expect(trigger).toHaveTextContent("Perfect bound")

    await userEvent.keyboard("{ArrowUp}{Enter}")
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument())
    expect(trigger).toHaveTextContent("Saddle stitched")
  })

  it("closes on Escape without changing the value", async () => {
    render(<BindingSelect defaultValue="perfect" />)
    const trigger = screen.getByRole("combobox", { name: "Binding" })
    await userEvent.click(trigger)
    await screen.findByRole("listbox")
    await userEvent.keyboard("{ArrowDown}{Escape}")
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument())
    expect(trigger).toHaveTextContent("Perfect bound")
  })

  it("does not open when its field is disabled", async () => {
    render(<BindingSelect disabled defaultValue="perfect" />)
    const trigger = screen.getByRole("combobox", { name: "Binding" })
    expect(trigger).toHaveAttribute("data-disabled")
    await userEvent.click(trigger)
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
  })

  it("turns its trigger destructive and shows the error when its field is invalid", async () => {
    const applied = await appliedFor(["registry/hokusai/ui/select.tsx"])
    render(<BindingSelect invalid />)
    const trigger = screen.getByRole("combobox", { name: "Binding" })
    expect(trigger).toHaveAttribute("aria-invalid", "true")
    expect(trigger).toHaveAccessibleDescription(
      expect.stringContaining("Choose a binding before you order a proof."),
    )
    const ring = applied(trigger).filter(([prop]) => prop === "--ring")
    expect(ring.length).toBeGreaterThan(0)
    expect(new Set(ring.map(([, value]) => value))).toEqual(new Set(["var(--destructive)"]))
  })

  it("portals into a given container, so a themed subtree reaches the list", async () => {
    const container = document.createElement("div")
    document.body.append(container)
    render(<BindingSelect container={container} />)
    await userEvent.click(screen.getByRole("combobox", { name: "Binding" }))
    expect(container.contains(await screen.findByRole("listbox"))).toBe(true)
    container.remove()
  })

  it("lets a className override the token default", () => {
    render(
      <Select items={bindings}>
        <SelectTrigger aria-label="Binding" size="sm" className="w-44 rounded-none">
          <SelectValue />
        </SelectTrigger>
      </Select>,
    )
    const trigger = screen.getByRole("combobox", { name: "Binding" })
    expect(trigger).toHaveAttribute("data-size", "sm")
    expect(trigger).toHaveClass("w-44", "rounded-none", "h-8")
    expect(trigger).not.toHaveClass("w-full", "rounded-input")
  })
})

function RunTabs({
  variant,
  onValueChange,
}: {
  variant?: "default" | "line"
  onValueChange?: (value: string) => void
}) {
  return (
    <Tabs defaultValue="overview" onValueChange={(value) => onValueChange?.(value as string)}>
      <TabsList variant={variant} aria-label="Autumn catalogue">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="proofs">Proofs</TabsTrigger>
        <TabsTrigger value="invoices" disabled>
          Invoices
        </TabsTrigger>
        <TabsTrigger value="shipping">Shipping</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">2,400 copies on Munken Pure.</TabsContent>
      <TabsContent value="proofs">Proof 3 approved by Ren Okada.</TabsContent>
      <TabsContent value="shipping">Ships December 14.</TabsContent>
    </Tabs>
  )
}

describe("Tabs", () => {
  it("is a named tab list whose open tab labels its panel", () => {
    render(<RunTabs />)
    const list = screen.getByRole("tablist", { name: "Autumn catalogue" })
    expect(list).toHaveAttribute("data-slot", "tabs-list")
    expect(list).toHaveClass("rounded-tabs", "bg-muted")
    const overview = screen.getByRole("tab", { name: "Overview" })
    expect(overview).toHaveAttribute("aria-selected", "true")
    expect(overview).toHaveClass("rounded-tabs-item", "focus-ring")
    expect(screen.getByRole("tabpanel", { name: "Overview" })).toHaveTextContent(
      "2,400 copies on Munken Pure.",
    )
    const indicator = list.querySelector("[data-slot=tabs-indicator]")
    expect(indicator).toHaveClass("rounded-tabs-item", "bg-card", "shadow-control")
  })

  it("opens a tab on click and swaps the panel", async () => {
    const opened: string[] = []
    render(<RunTabs onValueChange={(value) => opened.push(value)} />)
    await userEvent.click(screen.getByRole("tab", { name: "Proofs" }))
    expect(screen.getByRole("tab", { name: "Proofs" })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByRole("tabpanel", { name: "Proofs" })).toHaveTextContent(
      "Proof 3 approved by Ren Okada.",
    )
    expect(opened).toEqual(["proofs"])
  })

  it("moves with the arrow keys, opens with Enter but not a disabled tab, then tabs into the panel", async () => {
    render(<RunTabs />)
    await userEvent.tab()
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    // A disabled tab still takes focus, so it can be found, but does not open.
    const invoices = screen.getByRole("tab", { name: "Invoices" })
    expect(invoices).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    expect(invoices).toHaveAttribute("aria-selected", "false")
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true")
    await userEvent.keyboard("{ArrowRight}")
    const shipping = screen.getByRole("tab", { name: "Shipping" })
    expect(shipping).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    expect(shipping).toHaveAttribute("aria-selected", "true")
    await userEvent.tab()
    expect(screen.getByRole("tabpanel", { name: "Shipping" })).toHaveFocus()
  })

  it("draws a line under the open tab in the line variant", () => {
    render(<RunTabs variant="line" />)
    const list = screen.getByRole("tablist")
    expect(list).toHaveAttribute("data-variant", "line")
    expect(list).toHaveClass("border-b")
    expect(list).not.toHaveClass("bg-muted")
    expect(list.querySelector("[data-slot=tabs-indicator]")).toHaveClass("bg-foreground")
  })

  it("places the indicator from the right under dir=rtl", async () => {
    const applied = await appliedFor(["registry/hokusai/ui/tabs.tsx"])
    const offset = (indicator: Element | null) =>
      indicator
        ? applied(indicator)
            .filter(([prop]) => prop === "--tw-translate-x")
            .map(([, value]) => value)
            .at(-1)
        : undefined
    render(
      <>
        <RunTabs />
        <div dir="rtl">
          <RunTabs />
        </div>
      </>,
    )
    const [ltr, rtl] = screen
      .getAllByRole("tablist")
      .map((list) => list.querySelector("[data-slot=tabs-indicator]"))
    expect(offset(ltr ?? null)).toBe("var(--active-tab-left)")
    expect(offset(rtl ?? null)).toBe("calc(var(--active-tab-right) * -1)")
  })

  it("stops the indicator sliding under reduced motion, from the system or data-motion", async () => {
    const css = parseCss(await compileFor(["registry/hokusai/ui/tabs.tsx"]))
    const stops = utilityDeclarations(css)
      .filter((decl) => decl.prop === "transition-property" && decl.value === "none")
      .map((decl) => contextOf(decl).join(" "))
    expect(stops.some((context) => context.includes("prefers-reduced-motion: reduce"))).toBe(true)
    expect(stops.some((context) => context.includes('data-motion="reduced"'))).toBe(true)
  })

  it("lets a className override the token default", () => {
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Views" className="rounded-none">
          <TabsTrigger value="a" className="rounded-none">
            Grid
          </TabsTrigger>
        </TabsList>
      </Tabs>,
    )
    expect(screen.getByRole("tablist")).toHaveClass("rounded-none")
    expect(screen.getByRole("tablist")).not.toHaveClass("rounded-tabs")
    expect(screen.getByRole("tab")).not.toHaveClass("rounded-tabs-item")
  })
})

/**
 * The range input of the slider thumb with the given name, from its
 * aria-label or the labels it points to. An edge-aligned thumb stays hidden
 * until Base UI has measured the rail, which jsdom never lays out, and
 * Testing Library computes no name for a hidden element, so the name is read
 * from the wiring itself.
 */
function slider(name: string) {
  const named = screen.queryAllByRole("slider", { hidden: true }).filter((input) => {
    const labelledBy = (input.getAttribute("aria-labelledby") ?? "")
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ")
      .trim()
    return (input.getAttribute("aria-label") ?? labelledBy) === name
  })
  expect(named, `one slider named ${name}`).toHaveLength(1)
  return named[0]!
}

/** The thumb element around a slider's range input. */
function thumbAround(input: HTMLElement) {
  return input.closest("[data-slot=slider-thumb]")!
}

describe("Slider", () => {
  it("is named by its label and shows its value beside it", async () => {
    const style = await styleFor(["registry/hokusai/ui/slider.tsx"])
    render(
      <Field>
        <Slider defaultValue={70} step={5} format={{ style: "unit", unit: "percent" }}>
          <SliderLabel>Ink density</SliderLabel>
          <SliderValue />
        </Slider>
        <FieldDescription>How much ink the press lays down.</FieldDescription>
      </Field>,
    )
    const input = slider("Ink density")
    expect(input).toHaveAttribute("aria-valuenow", "70")
    expect(style(thumbAround(input))).toMatchObject({
      "border-radius": expect.stringContaining("var(--slider-radius,"),
      "border-color": "var(--primary)",
    })
    const value = screen.getByText("70%")
    expect(value.tagName).toBe("OUTPUT")
    expect(value).toHaveAttribute("data-slot", "slider-value")
    const root = input.closest("[data-slot=slider]")
    expect(style(root!.querySelector("[data-slot=slider-track]")!)).toMatchObject({
      "border-radius": expect.stringContaining("var(--slider-radius,"),
      "background-color": "var(--muted)",
      "--tw-ring-color": expect.stringContaining("var(--control,"),
    })
    expect(style(root!.querySelector("[data-slot=slider-range]")!)["background-color"]).toBe(
      "var(--primary)",
    )
  })

  it("steps with the arrow keys, takes large steps with Page keys and jumps with Home and End", async () => {
    const changes: number[] = []
    render(
      <Slider
        defaultValue={50}
        step={5}
        largeStep={20}
        onValueChange={(value) => changes.push(value as number)}
      >
        <SliderLabel>Ink density</SliderLabel>
      </Slider>,
    )
    // Tab skips the thumb only because jsdom leaves it hidden; see slider().
    const input = slider("Ink density")
    input.focus()
    expect(input).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    expect(input).toHaveAttribute("aria-valuenow", "55")
    await userEvent.keyboard("{ArrowDown}")
    expect(input).toHaveAttribute("aria-valuenow", "50")
    await userEvent.keyboard("{PageUp}")
    expect(input).toHaveAttribute("aria-valuenow", "70")
    await userEvent.keyboard("{End}")
    expect(input).toHaveAttribute("aria-valuenow", "100")
    await userEvent.keyboard("{Home}")
    expect(input).toHaveAttribute("aria-valuenow", "0")
    expect(changes).toEqual([55, 50, 70, 100, 0])
  })

  it("takes a range with a named thumb per value, which cannot pass each other", async () => {
    render(
      <Slider
        defaultValue={[90, 170]}
        min={60}
        max={300}
        step={10}
        thumbLabels={["Lightest", "Heaviest"]}
      >
        <SliderLabel>Paper weight</SliderLabel>
        <SliderValue />
      </Slider>,
    )
    expect(screen.getByText("90 – 170")).toBeInTheDocument()
    const lightest = slider("Lightest")
    const heaviest = slider("Heaviest")
    expect(lightest).toHaveAttribute("aria-valuenow", "90")
    expect(heaviest).toHaveAttribute("aria-valuenow", "170")
    lightest.focus()
    await userEvent.keyboard("{End}")
    expect(Number(lightest.getAttribute("aria-valuenow"))).toBeLessThanOrEqual(
      Number(heaviest.getAttribute("aria-valuenow")),
    )
  })

  it("steps the other way under a right-to-left DirectionProvider", async () => {
    render(
      <DirectionProvider direction="rtl">
        <div dir="rtl">
          <Slider defaultValue={50} step={10}>
            <SliderLabel>Zoom</SliderLabel>
          </Slider>
        </div>
      </DirectionProvider>,
    )
    const input = slider("Zoom")
    input.focus()
    await userEvent.keyboard("{ArrowLeft}")
    expect(input).toHaveAttribute("aria-valuenow", "60")
  })

  it("does not move when its field is disabled", async () => {
    render(
      <Field disabled>
        <Slider defaultValue={3}>
          <SliderLabel>Bleed</SliderLabel>
        </Slider>
      </Field>,
    )
    const input = slider("Bleed")
    expect(input).toBeDisabled()
    await userEvent.keyboard("{ArrowRight}")
    expect(input).toHaveAttribute("aria-valuenow", "3")
    expect(thumbAround(input)).toHaveAttribute("data-disabled")
  })

  it("turns its thumb and focus ring destructive when its field is invalid", async () => {
    const applied = await appliedFor(["registry/hokusai/ui/slider.tsx"])
    render(
      <Field invalid>
        <Slider defaultValue={15} max={40}>
          <SliderLabel>Spine margin</SliderLabel>
        </Slider>
        <FieldError>Leave at least 18 mm for a sewn binding.</FieldError>
      </Field>,
    )
    const thumb = thumbAround(slider("Spine margin"))
    expect(thumb).toHaveAttribute("data-invalid")
    const ring = applied(thumb).filter(([prop]) => prop === "--ring")
    expect(new Set(ring.map(([, value]) => value))).toEqual(new Set(["var(--destructive)"]))
  })

  it("rings the thumb when its input has keyboard focus", async () => {
    const css = parseCss(await compileFor(["registry/hokusai/ui/slider.tsx"]))
    const outline = utilityDeclarations(css)
      .filter((decl) => contextOf(decl).some((entry) => entry.includes(":focus-visible")))
      .map((decl) => `${decl.prop}: ${decl.value}`)
    expect(outline).toEqual(
      expect.arrayContaining([
        "outline-color: var(--ring)",
        "outline-width: var(--focus-width)",
        "outline-offset: var(--focus-offset)",
      ]),
    )
  })

  describe.each(presets.map((preset) => [preset.name, preset] as const))(
    "on press in %s",
    (_name, preset) => {
      it("squashes and sinks the thumb by the motion tokens, and keeps it still with reduced motion", async () => {
        const pressed = await pressedFor(["registry/hokusai/ui/slider.tsx"])
        render(
          <Slider defaultValue={40}>
            <SliderLabel>Zoom</SliderLabel>
          </Slider>,
        )
        const thumb = thumbAround(slider("Zoom"))
        thumb.setAttribute("data-active", "")
        const declarations = pressed(thumb)
        const full = pressMotion(declarations, declarations, {
          "motion-press-scale": preset.shared["motion-press-scale"],
          "motion-press-offset": preset.shared["motion-press-offset"],
        }).thumb
        const scale = Number(preset.shared["motion-press-scale"])
        const offset = Number.parseFloat(preset.shared["motion-press-offset"])
        expect(full.scale).toBeCloseTo(1 - (1 - scale) * 4)
        expect(full.sink).toBeCloseTo(offset / 2)
        const reduced = pressMotion(declarations, declarations, {
          "motion-press-scale": "1",
          "motion-press-offset": "0px",
        }).thumb
        expect(reduced).toEqual({ scale: 1, sink: 0 })
      })
    },
  )

  it("stops the thumb and range gliding under reduced motion, from the system or data-motion", async () => {
    const css = parseCss(await compileFor(["registry/hokusai/ui/slider.tsx"]))
    const stops = utilityDeclarations(css)
      .filter((decl) => decl.prop === "transition-property" && decl.value === "none")
      .map((decl) => contextOf(decl).join(" "))
    expect(stops.some((context) => context.includes("prefers-reduced-motion: reduce"))).toBe(true)
    expect(stops.some((context) => context.includes('data-motion="reduced"'))).toBe(true)
  })

  it("lets a className override the default", () => {
    render(
      <Slider defaultValue={10} className="gap-y-4">
        <SliderLabel>Zoom</SliderLabel>
      </Slider>,
    )
    const root = slider("Zoom").closest("[data-slot=slider]")
    expect(root).toHaveClass("gap-y-4")
    expect(root).not.toHaveClass("gap-y-2.5")
  })
})

function Finishes(props: ToggleGroupProps) {
  return (
    <ToggleGroup aria-label="Finish" {...props}>
      <ToggleGroupItem value="uncoated">Uncoated</ToggleGroupItem>
      <ToggleGroupItem value="coated">Coated</ToggleGroupItem>
      <ToggleGroupItem value="metallic" disabled>
        Metallic
      </ToggleGroupItem>
      <ToggleGroupItem value="recycled">Recycled</ToggleGroupItem>
    </ToggleGroup>
  )
}

/** The toggle with the given name. */
function toggleNamed(name: string) {
  return screen.getByRole("button", { name })
}

describe("ToggleGroup", () => {
  it("is a named group of buttons that show whether they are pressed, and squash when pressed", async () => {
    const sources = [
      "registry/hokusai/ui/toggle-group.tsx",
      "registry/hokusai/ui/toggle-group-variants.ts",
    ]
    const style = await styleFor(sources)
    render(<Finishes defaultValue={["uncoated"]} />)
    const group = screen.getByRole("group", { name: "Finish" })
    expect(group).toHaveAttribute("data-slot", "toggle-group")
    expect(group).toHaveAttribute("data-variant", "default")
    expect(style(group)).toMatchObject({
      "border-radius": expect.stringContaining("var(--toggle-group-radius,"),
      "background-color": "var(--muted)",
    })
    const uncoated = toggleNamed("Uncoated")
    expect(uncoated).toHaveAttribute("aria-pressed", "true")
    expect(uncoated).toHaveAttribute("data-slot", "toggle-group-item")
    expect(style(uncoated)).toMatchObject({
      "border-radius": expect.stringContaining("var(--toggle-group-radius,"),
      "background-color": "var(--card)",
      height: "calc(var(--spacing) * 7)",
    })
    expect(style(uncoated, ":focus-visible").outline).toBe("var(--focus-width) solid var(--ring)")
    expect(style(uncoated)["transition-property"]).toEqual(
      expect.stringMatching(/\bscale\b.*\btranslate\b/),
    )
    expect(toggleNamed("Coated")).toHaveAttribute("aria-pressed", "false")
    expect(style(toggleNamed("Coated"))["background-color"]).toBeUndefined()
    const pressed = await pressedFor(sources)
    const coated = toggleNamed("Coated")
    expect(pressed(coated)).toEqual([])
    coated.setAttribute("data-active", "")
    expect(Object.fromEntries(pressed(coated))).toEqual({
      scale: "var(--motion-press-scale)",
      translate: "var(--motion-press-offset) var(--motion-press-offset)",
    })
  })

  it("keeps one pressed at a time, and lets the pressed one be released", async () => {
    const changes: string[][] = []
    render(<Finishes defaultValue={["uncoated"]} onValueChange={(value) => changes.push(value)} />)
    await userEvent.click(toggleNamed("Coated"))
    expect(toggleNamed("Uncoated")).toHaveAttribute("aria-pressed", "false")
    expect(toggleNamed("Coated")).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(toggleNamed("Coated"))
    expect(toggleNamed("Coated")).toHaveAttribute("aria-pressed", "false")
    expect(changes).toEqual([["coated"], []])
  })

  it("keeps several pressed when multiple, but never a disabled one", async () => {
    render(<Finishes multiple defaultValue={["uncoated"]} />)
    await userEvent.click(toggleNamed("Recycled"))
    expect(toggleNamed("Uncoated")).toHaveAttribute("aria-pressed", "true")
    expect(toggleNamed("Recycled")).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(toggleNamed("Metallic"))
    expect(toggleNamed("Metallic")).toHaveAttribute("aria-pressed", "false")
    expect(toggleNamed("Metallic")).toBeDisabled()
  })

  it("moves with the arrow keys, skipping a disabled toggle, and presses with Space or Enter", async () => {
    render(<Finishes multiple />)
    await userEvent.tab()
    expect(toggleNamed("Uncoated")).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    expect(toggleNamed("Coated")).toHaveFocus()
    await userEvent.keyboard(" ")
    expect(toggleNamed("Coated")).toHaveAttribute("aria-pressed", "true")
    await userEvent.keyboard("{ArrowRight}")
    expect(toggleNamed("Recycled")).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    expect(toggleNamed("Recycled")).toHaveAttribute("aria-pressed", "true")
  })

  it("follows the reading direction under a right-to-left DirectionProvider", async () => {
    render(
      <DirectionProvider direction="rtl">
        <div dir="rtl">
          <Finishes />
        </div>
      </DirectionProvider>,
    )
    toggleNamed("Uncoated").focus()
    await userEvent.keyboard("{ArrowLeft}")
    expect(toggleNamed("Coated")).toHaveFocus()
  })

  it("joins outlined toggles and fills a pressed one with primary", async () => {
    const applied = await appliedFor([
      "registry/hokusai/ui/toggle-group.tsx",
      "registry/hokusai/ui/toggle-group-variants.ts",
    ])
    render(<Finishes variant="outline" size="sm" defaultValue={["coated"]} />)
    const group = screen.getByRole("group", { name: "Finish" })
    expect(group).toHaveAttribute("data-variant", "outline")
    expect(applied(group).filter(([prop]) => prop === "background-color")).toEqual([])
    const fill = (name: string) =>
      applied(toggleNamed(name))
        .filter(([prop]) => prop === "background-color")
        .map(([, value]) => value)
        .at(-1)
    expect(fill("Coated")).toBe("var(--primary)")
    expect(fill("Uncoated")).toBe("var(--card)")
    const start = (name: string) =>
      applied(toggleNamed(name))
        .filter(([prop]) => prop === "margin-inline-start")
        .map(([, value]) => value)
        .at(-1)
    expect(start("Uncoated")).toBe("0")
    expect(start("Coated")).toBe("-1px")
    const height = applied(toggleNamed("Coated"))
      .filter(([prop]) => prop === "height")
      .map(([, value]) => value)
    expect(height).toEqual(["calc(var(--spacing) * 8)"])
  })

  it("squares an icon-only toggle", async () => {
    const style = await styleFor([
      "registry/hokusai/ui/toggle-group.tsx",
      "registry/hokusai/ui/toggle-group-variants.ts",
    ])
    render(
      <ToggleGroup aria-label="Text style">
        <ToggleGroupItem value="bold" aria-label="Bold">
          <svg aria-hidden />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
      </ToggleGroup>,
    )
    expect(style(toggleNamed("Bold"))).toMatchObject({
      height: "calc(var(--spacing) * 7)",
      "min-width": "calc(var(--spacing) * 7)",
      "padding-inline": "0",
    })
    expect(style(toggleNamed("Italic"))["padding-inline"]).toBe("calc(var(--spacing) * 2.5)")
  })

  it("lets a className override the token default", () => {
    render(
      <ToggleGroup aria-label="View" className="rounded-none">
        <ToggleGroupItem value="list" className="rounded-none">
          List
        </ToggleGroupItem>
      </ToggleGroup>,
    )
    expect(screen.getByRole("group", { name: "View" })).toHaveClass("rounded-none")
    expect(screen.getByRole("group", { name: "View" })).not.toHaveClass("rounded-toggle-group")
    expect(toggleNamed("List")).not.toHaveClass("rounded-toggle-group-item")
  })
})
