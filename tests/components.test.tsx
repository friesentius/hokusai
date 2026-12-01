import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Rule } from "postcss"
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
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { compileFor, flatten, utilityDeclarations } from "./support/tailwind.ts"

/**
 * The declarations the given sources' classes emit for an element, as
 * [property, value] pairs, optionally only those for a state such as
 * ":focus-visible". Checks what the shipped CSS does, not which classes are set.
 */
async function appliedFor(sources: readonly string[]) {
  const css = flatten(await compileFor(sources))
  return (element: Element, state = "") =>
    utilityDeclarations(css)
      .filter((decl) => {
        const rule = decl.parent
        if (rule?.type !== "rule") return false
        return (rule as Rule).selectors.some(
          (selector) =>
            selector.endsWith(state) &&
            !selector.includes("::") &&
            element.matches(selector.slice(0, selector.length - state.length)),
        )
      })
      .map((decl) => [decl.prop, decl.value])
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
