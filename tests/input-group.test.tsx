import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { SearchIcon } from "lucide-react"
import type { Rule } from "postcss"
import { describe, expect, it, vi } from "vitest"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"

import { styleFor } from "./support/applied.ts"
import { compileFor, flatten, utilityDeclarations } from "./support/tailwind.ts"

const sources = ["registry/hokusai/ui/input-group.tsx", "registry/hokusai/ui/button.tsx"]

function Search({ onSearch }: { onSearch?: () => void }) {
  return (
    <Field>
      <FieldLabel>Search runs</FieldLabel>
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon aria-hidden />
        </InputGroupAddon>
        <InputGroupInput placeholder="Run, client or stock" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton onClick={onSearch}>Search</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  )
}

/** What the group's own :has() rules set while its control is in a state, from the shipped CSS. */
async function whileControl(state: string) {
  const css = flatten(await compileFor(sources))
  return Object.fromEntries(
    utilityDeclarations(css)
      .filter((decl) => {
        const rule = decl.parent
        const selector = rule?.type === "rule" ? (rule as Rule).selector : ""
        return (
          !selector.startsWith(":is(") &&
          selector.includes(':has([data-slot="input-group-control"]') &&
          selector.includes(state)
        )
      })
      .map((decl) => [decl.prop, decl.value]),
  )
}

describe("InputGroup", () => {
  it("is a group whose control a Field labels", () => {
    render(<Search />)
    expect(screen.getByRole("group")).toHaveAttribute("data-slot", "input-group")
    expect(screen.getByRole("textbox", { name: "Search runs" })).toHaveAttribute(
      "data-slot",
      "input-group-control",
    )
  })

  it("wears the Input's tokens on the group, not the control", async () => {
    const style = await styleFor(sources)
    render(<Search />)
    const group = screen.getByRole("group")
    expect(style(group)["border-radius"]).toBe("var(--input-radius, calc(var(--radius) * .8))")
    expect(style(group)["background-color"]).toBe("var(--input-background, transparent)")
    const input = screen.getByRole("textbox")
    expect(style(input)["border-radius"]).toBeUndefined()
    expect(input).toHaveClass("bg-transparent", "border-0", "outline-none")
  })

  it("rings the whole group while its control has keyboard focus", async () => {
    expect(await whileControl(":focus-visible")).toMatchObject({
      "outline-width": "var(--focus-width)",
      "outline-offset": "var(--focus-offset)",
      "outline-color": "var(--ring)",
    })
  })

  it("turns the group's border and ring destructive while its control is invalid", async () => {
    expect(await whileControl("aria-invalid")).toMatchObject({
      "border-color": "var(--destructive)",
      "--ring": "var(--destructive)",
    })
  })

  it("fills the group as disabled while its control is", async () => {
    expect(await whileControl(":disabled)")).toMatchObject({
      "background-color": "var(--muted)",
      opacity: ".6",
    })
  })

  it("puts the caret in the field from a click on an addon, but not from its buttons", async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<Search onSearch={onSearch} />)
    const addon = screen.getByRole("group").querySelector("[data-align=inline-start]")!
    await user.click(addon)
    expect(screen.getByRole("textbox")).toHaveFocus()
    await user.click(screen.getByRole("button", { name: "Search" }))
    expect(onSearch).toHaveBeenCalledOnce()
    expect(screen.getByRole("button", { name: "Search" })).toHaveFocus()
  })

  it("orders addons by their alignment, whatever their place in the markup", () => {
    render(
      <InputGroup>
        <InputGroupInput aria-label="Weight" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>gsm</InputGroupText>
        </InputGroupAddon>
        <InputGroupAddon>
          <InputGroupText>about</InputGroupText>
        </InputGroupAddon>
      </InputGroup>,
    )
    const [end, start] = screen.getByRole("group").querySelectorAll("[data-slot=input-group-addon]")
    expect(start).toHaveClass("order-first")
    expect(end).toHaveClass("order-last")
  })

  it("keeps its buttons one spacing unit inside, with concentric corners", async () => {
    const style = await styleFor(sources)
    render(<Search />)
    expect(style(screen.getByRole("button", { name: "Search" }))["border-radius"]).toBe(
      "max(0px, calc(var(--input-radius, calc(var(--radius) * .8)) - var(--spacing)))",
    )
  })

  it("marks the group invalid with its Field", () => {
    render(
      <Field invalid>
        <FieldLabel>Copies</FieldLabel>
        <InputGroup>
          <InputGroupInput defaultValue="120" />
        </InputGroup>
        <FieldError>Enter at least 250 copies.</FieldError>
      </Field>,
    )
    const input = screen.getByRole("textbox", { name: "Copies" })
    expect(input).toHaveAttribute("aria-invalid", "true")
  })

  it("disables its control with its Field", () => {
    render(
      <Field disabled>
        <FieldLabel>Print shop</FieldLabel>
        <InputGroup>
          <InputGroupInput defaultValue="Hokuto Offset" />
        </InputGroup>
      </Field>,
    )
    expect(screen.getByRole("textbox", { name: "Print shop" })).toBeDisabled()
  })

  it("stacks and grows around a textarea with an addon below", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <InputGroup>
        <InputGroupTextarea aria-label="Note" onValueChange={onValueChange} />
        <InputGroupAddon align="block-end">
          <InputGroupText>Read by Hokuto Offset</InputGroupText>
        </InputGroupAddon>
      </InputGroup>,
    )
    const note = screen.getByRole("textbox", { name: "Note" })
    expect(note.tagName).toBe("TEXTAREA")
    await user.type(note, "Trim")
    expect(onValueChange).toHaveBeenLastCalledWith("Trim", expect.anything())
  })

  it("takes a custom className on every part", () => {
    render(
      <InputGroup className="group-custom">
        <InputGroupInput aria-label="Weight" className="input-custom" />
        <InputGroupAddon className="addon-custom">
          <InputGroupText className="text-custom">gsm</InputGroupText>
        </InputGroupAddon>
      </InputGroup>,
    )
    expect(screen.getByRole("group")).toHaveClass("group-custom")
    expect(screen.getByRole("textbox")).toHaveClass("input-custom")
    expect(screen.getByText("gsm")).toHaveClass("text-custom")
    expect(screen.getByText("gsm").parentElement).toHaveClass("addon-custom")
  })
})
