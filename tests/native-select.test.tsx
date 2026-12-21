import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { Rule } from "postcss"
import { describe, expect, it, vi } from "vitest"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select"

import { styleFor } from "./support/applied.ts"
import { compileFor, flatten, utilityDeclarations } from "./support/tailwind.ts"

const sources = ["registry/hokusai/ui/native-select.tsx"]

const bindings = [
  { value: "perfect", label: "Perfect bound" },
  { value: "saddle", label: "Saddle stitched" },
  { value: "case", label: "Case bound" },
]

function Binding(props: React.ComponentProps<typeof NativeSelect>) {
  return (
    <NativeSelect {...props}>
      {bindings.map((binding) => (
        <NativeSelectOption key={binding.value} value={binding.value}>
          {binding.label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}

const boxOf = (name: string) => screen.getByRole("combobox", { name }).parentElement!

function Controlled() {
  const [value, setValue] = React.useState("perfect")
  return (
    <>
      <Binding aria-label="Binding" value={value} onValueChange={setValue} />
      <output>{value}</output>
    </>
  )
}

/** What the box's own :has() rules set while its select is in a state, from the shipped CSS. */
async function whileControl(state: string) {
  const css = flatten(await compileFor(sources))
  return Object.fromEntries(
    utilityDeclarations(css)
      .filter((decl) => {
        const rule = decl.parent
        const selector = rule?.type === "rule" ? (rule as Rule).selector : ""
        return (
          !selector.startsWith(":is(") &&
          selector.includes(':has([data-slot="native-select-control"]') &&
          selector.includes(state)
        )
      })
      .map((decl) => [decl.prop, decl.value]),
  )
}

describe("NativeSelect", () => {
  it("renders a real select inside its box, with a chevron the reader skips", () => {
    render(<Binding aria-label="Binding" />)
    const select = screen.getByRole("combobox", { name: "Binding" })
    expect(select.tagName).toBe("SELECT")
    expect(select).toHaveAttribute("data-slot", "native-select-control")
    const box = select.parentElement!
    expect(box).toHaveAttribute("data-slot", "native-select")
    const icon = box.querySelector("[data-slot=native-select-icon]")!
    expect(icon).toHaveAttribute("aria-hidden", "true")
    expect(icon).toHaveClass("pointer-events-none")
  })

  it("wears the Input's tokens on the box, not the select", async () => {
    const style = await styleFor(sources)
    render(<Binding aria-label="Binding" />)
    const select = screen.getByRole("combobox")
    const box = select.parentElement!
    expect(style(box)["border-radius"]).toBe("var(--input-radius, calc(var(--radius) * .8))")
    expect(style(box)["background-color"]).toBe("var(--input-background, transparent)")
    expect(style(select)["border-radius"]).toBeUndefined()
    expect(select).toHaveClass("appearance-none", "bg-transparent", "border-0", "outline-none")
  })

  it("takes the Input's heights in its three sizes, following the Input's default", () => {
    render(
      <>
        <Binding aria-label="Small" size="sm" />
        <Binding aria-label="Default" />
        <Binding aria-label="Large" size="lg" />
        <Input aria-label="Name" />
      </>,
    )
    expect(boxOf("Small")).toHaveClass("h-8")
    expect(boxOf("Small")).toHaveAttribute("data-size", "sm")
    expect(boxOf("Default")).toHaveClass("h-9")
    expect(boxOf("Default")).toHaveAttribute("data-size", "default")
    expect(boxOf("Large")).toHaveClass("h-10")
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveClass("h-9")
  })

  it("rings the box while its select has keyboard focus", async () => {
    expect(await whileControl(":focus-visible")).toMatchObject({
      "outline-width": "var(--focus-width)",
      "outline-offset": "var(--focus-offset)",
      "outline-color": "var(--ring)",
    })
  })

  it("turns the box's border and ring destructive while its select is invalid", async () => {
    expect(await whileControl("aria-invalid")).toMatchObject({
      "border-color": "var(--destructive)",
      "--ring": "var(--destructive)",
    })
  })

  it("fills the box as disabled while its select is", async () => {
    expect(await whileControl(":disabled)")).toMatchObject({
      "background-color": "var(--muted)",
      opacity: ".6",
    })
  })

  it("is labelled, described and marked invalid by its Field", () => {
    render(
      <Field invalid>
        <FieldLabel>Binding</FieldLabel>
        <Binding defaultValue="case" />
        <FieldDescription>How the pages are held.</FieldDescription>
        <FieldError>Case binding needs 48 pages or more.</FieldError>
      </Field>,
    )
    const select = screen.getByRole("combobox", { name: "Binding" })
    expect(select).toHaveAttribute("aria-invalid", "true")
    expect(select).toHaveAccessibleDescription(
      expect.stringContaining("Case binding needs 48 pages or more."),
    )
  })

  it("is described by its Field's description while valid", () => {
    render(
      <Field>
        <FieldLabel>Binding</FieldLabel>
        <Binding />
        <FieldDescription>How the pages are held.</FieldDescription>
      </Field>,
    )
    const select = screen.getByRole("combobox", { name: "Binding" })
    expect(select).not.toHaveAttribute("aria-invalid")
    expect(select).toHaveAccessibleDescription("How the pages are held.")
  })

  it("is disabled by its Field", () => {
    render(
      <Field disabled>
        <FieldLabel>Binding</FieldLabel>
        <Binding defaultValue="perfect" />
      </Field>,
    )
    expect(screen.getByRole("combobox", { name: "Binding" })).toBeDisabled()
  })

  it("shows its value to getByDisplayValue and reports a change from fireEvent.change", () => {
    const onChange = vi.fn()
    const onValueChange = vi.fn()
    render(
      <Binding
        aria-label="Binding"
        defaultValue="saddle"
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    )
    const select = screen.getByDisplayValue("Saddle stitched")
    expect(select).toBe(screen.getByRole("combobox", { name: "Binding" }))
    fireEvent.change(select, { target: { value: "case" } })
    expect(screen.getByDisplayValue("Case bound")).toBe(select)
    expect(onChange).toHaveBeenCalledOnce()
    expect(onValueChange).toHaveBeenLastCalledWith("case", expect.anything())
  })

  it("follows a controlled value", () => {
    render(<Controlled />)
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "saddle" } })
    expect(screen.getByRole("status")).toHaveTextContent("saddle")
    expect(screen.getByDisplayValue("Saddle stitched")).toBeInTheDocument()
  })

  it("chooses with the keyboard, as a native select does", async () => {
    const user = userEvent.setup()
    render(<Binding aria-label="Binding" />)
    const select = screen.getByRole("combobox")
    await user.selectOptions(select, "Case bound")
    expect(select).toHaveValue("case")
  })

  it("groups options under an optgroup's label", () => {
    render(
      <NativeSelect aria-label="Trim size" defaultValue="a5">
        <NativeSelectOptGroup label="ISO">
          <NativeSelectOption value="a4">A4</NativeSelectOption>
          <NativeSelectOption value="a5">A5</NativeSelectOption>
        </NativeSelectOptGroup>
        <NativeSelectOptGroup label="US">
          <NativeSelectOption value="letter">Letter</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>,
    )
    const groups = screen.getAllByRole("group")
    expect(groups.map((group) => group.getAttribute("label"))).toEqual(["ISO", "US"])
    expect(groups[0]).toHaveAttribute("data-slot", "native-select-optgroup")
    expect(screen.getByRole("option", { name: "A5" })).toHaveProperty("selected", true)
  })

  it("mutes an empty placeholder option while it is chosen", async () => {
    const style = await styleFor(sources)
    render(
      <NativeSelect aria-label="Binding" defaultValue="">
        <NativeSelectOption value="" disabled>
          Choose a binding
        </NativeSelectOption>
        <NativeSelectOption value="perfect">Perfect bound</NativeSelectOption>
      </NativeSelect>,
    )
    const select = screen.getByRole("combobox")
    expect(select).toHaveValue("")
    expect(style(select).color).toBe("var(--muted-foreground)")
    fireEvent.change(select, { target: { value: "perfect" } })
    expect(style(select).color).toBe("var(--foreground)")
  })

  it("colours its options so the open list reads in dark mode", () => {
    render(<Binding aria-label="Binding" />)
    expect(screen.getByRole("option", { name: "Case bound" })).toHaveClass(
      "bg-popover",
      "text-popover-foreground",
    )
  })

  it("submits its value with a form under its name", () => {
    const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      return new FormData(event.currentTarget).get("binding")
    })
    render(
      <form onSubmit={onSubmit}>
        <Binding aria-label="Binding" name="binding" defaultValue="saddle" />
        <button type="submit">Order</button>
      </form>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Order" }))
    expect(onSubmit).toHaveReturnedWith("saddle")
  })

  it("puts className on the box and every other prop on the select", () => {
    render(<Binding aria-label="Binding" className="w-44" id="binding" required />)
    const select = screen.getByRole("combobox")
    expect(select.parentElement).toHaveClass("w-44")
    expect(select).not.toHaveClass("w-44")
    expect(select).toHaveAttribute("id", "binding")
    expect(select).toBeRequired()
  })
})
