import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"

import { pressedFor, styleFor } from "./support/applied.ts"
import { compileFor, flatten } from "./support/tailwind.ts"

interface Paper {
  value: string
  label: string
}

const papers: Paper[] = [
  { value: "arena", label: "Arena Natural 90 gsm" },
  { value: "munken", label: "Munken Pure 120 gsm" },
  { value: "olin", label: "Olin Rough 150 gsm" },
  { value: "magno", label: "Magno Gloss 170 gsm" },
  { value: "kraft", label: "Materica Kraft 300 gsm", disabled: true } as Paper,
]

const people: Paper[] = [
  { value: "mika", label: "Mika Tanaka" },
  { value: "ren", label: "Ren Okada" },
  { value: "ana", label: "Ana Ferreira" },
]

const sources = ["registry/hokusai/ui/combobox.tsx"]

function PaperCombobox({
  defaultValue = null,
  onValueChange,
  invalid = false,
  disabled = false,
  container,
}: {
  defaultValue?: Paper | null
  onValueChange?: (value: Paper | null) => void
  invalid?: boolean
  disabled?: boolean
  container?: HTMLElement
}) {
  return (
    <Field invalid={invalid} disabled={disabled}>
      <FieldLabel>Paper stock</FieldLabel>
      <Combobox items={papers} defaultValue={defaultValue} onValueChange={onValueChange}>
        <ComboboxInput placeholder="Search stocks" showClear />
        <ComboboxContent container={container}>
          <ComboboxEmpty>No stock matches.</ComboboxEmpty>
          <ComboboxList>
            {(paper: Paper & { disabled?: boolean }) => (
              <ComboboxItem key={paper.value} value={paper} disabled={paper.disabled}>
                {paper.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldDescription>Type to narrow the list.</FieldDescription>
      <FieldError>Choose a stock the press can fold.</FieldError>
    </Field>
  )
}

function Approvers({ defaultValue = [people[1]!] }: { defaultValue?: Paper[] }) {
  return (
    <Field>
      <FieldLabel>Send proofs to</FieldLabel>
      <Combobox items={people} multiple defaultValue={defaultValue}>
        <ComboboxChips>
          <ComboboxValue>
            {(chosen: Paper[]) =>
              chosen.map((person) => <ComboboxChip key={person.value}>{person.label}</ComboboxChip>)
            }
          </ComboboxValue>
          <ComboboxChipsInput placeholder="Add a person" />
        </ComboboxChips>
        <ComboboxContent>
          <ComboboxEmpty>Nobody by that name.</ComboboxEmpty>
          <ComboboxList>
            {(person: Paper) => (
              <ComboboxItem key={person.value} value={person}>
                {person.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  )
}

const option = (name: string) => screen.getByRole("option", { name })

const highlighted = () =>
  screen.getAllByRole("option").find((each) => each.hasAttribute("data-highlighted"))

const chips = () =>
  [...document.querySelectorAll("[data-slot=combobox-chip]")].map((chip) => chip.textContent)

describe("Combobox", () => {
  it("is a text field named by its label that shows the chosen label", () => {
    render(<PaperCombobox defaultValue={papers[1]} />)
    const input = screen.getByRole("combobox", { name: "Paper stock" })
    expect(input).toHaveAttribute("data-slot", "combobox-input")
    expect(input).toHaveValue("Munken Pure 120 gsm")
    expect(input).toHaveAccessibleDescription("Type to narrow the list.")
    expect(input.closest("[data-slot=combobox-input-group]")).toHaveClass(
      "rounded-input",
      "bg-input-background",
      "shadow-input",
    )
  })

  it("filters as you type, highlights the first match and chooses it with Enter", async () => {
    const chosen: Array<Paper | null> = []
    render(<PaperCombobox onValueChange={(value) => chosen.push(value)} />)
    const input = screen.getByRole("combobox", { name: "Paper stock" })
    await userEvent.type(input, "rough")
    const list = await screen.findByRole("listbox")
    expect(list.closest("[data-slot=combobox-content]")).toHaveClass(
      "motion-pop",
      "rounded-popover",
      "shadow-popover",
      "bg-popover",
    )
    expect(screen.getAllByRole("option").map((each) => each.textContent)).toEqual([
      "Olin Rough 150 gsm",
    ])
    await waitFor(() => expect(option("Olin Rough 150 gsm")).toHaveAttribute("data-highlighted"))
    expect(option("Olin Rough 150 gsm")).toHaveClass("rounded-popover-item")
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument())
    expect(input).toHaveValue("Olin Rough 150 gsm")
    expect(chosen.map((paper) => paper?.value)).toEqual(["olin"])
  })

  it("shows the empty state when nothing matches", async () => {
    render(<PaperCombobox />)
    await userEvent.type(screen.getByRole("combobox", { name: "Paper stock" }), "linen")
    await waitFor(() => expect(screen.queryAllByRole("option")).toEqual([]))
    const empty = screen.getByText("No stock matches.")
    expect(empty).toHaveAttribute("data-slot", "combobox-empty")
  })

  it("moves with the arrow keys, skips a disabled item and closes on Escape", async () => {
    render(<PaperCombobox defaultValue={papers[0]} />)
    const input = screen.getByRole("combobox", { name: "Paper stock" })
    await userEvent.click(input)
    await screen.findByRole("listbox")
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    expect(highlighted()).toBeDefined()
    await userEvent.keyboard("{End}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}")
    expect(highlighted()?.textContent).not.toBe("Materica Kraft 300 gsm")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument())
    expect(input).toHaveValue("Arena Natural 90 gsm")
    expect(input).toHaveFocus()
  })

  it("opens from its trigger and clears from its clear button", async () => {
    const chosen: Array<Paper | null> = []
    render(<PaperCombobox defaultValue={papers[1]} onValueChange={(value) => chosen.push(value)} />)
    const group = screen
      .getByRole("combobox", { name: "Paper stock" })
      .closest("[data-slot=combobox-input-group]")!
    const trigger = group.querySelector<HTMLElement>("[data-slot=combobox-trigger]")!
    await userEvent.click(trigger)
    expect(await screen.findByRole("listbox")).toBeInTheDocument()
    await userEvent.keyboard("{Escape}")
    await userEvent.click(group.querySelector<HTMLElement>("[data-slot=combobox-clear]")!)
    expect(screen.getByRole("combobox", { name: "Paper stock" })).toHaveValue("")
    expect(chosen).toEqual([null])
  })

  it("presses its trigger and clear buttons like buttons", async () => {
    const pressed = await pressedFor(sources)
    render(<PaperCombobox defaultValue={papers[1]} />)
    for (const slot of ["combobox-trigger", "combobox-clear"]) {
      const button = document.querySelector(`[data-slot=${slot}]`)!
      button.setAttribute("data-active", "")
      expect(pressed(button)).toEqual(
        expect.arrayContaining([["scale", "var(--motion-press-scale)"]]),
      )
    }
  })

  it("ends a chosen value too long for the field in an ellipsis", async () => {
    const style = await styleFor(sources)
    render(<PaperCombobox defaultValue={papers[4]} />)
    const input = screen.getByRole("combobox", { name: "Paper stock" })
    expect(style(input)["text-overflow"]).toBe("ellipsis")
    expect(style(input)["min-width"]).toBe("0")
  })

  it("does not open when its field is disabled", async () => {
    render(<PaperCombobox disabled />)
    const input = screen.getByRole("combobox", { name: "Paper stock" })
    expect(input).toBeDisabled()
    await userEvent.click(input)
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    expect(input.closest("[data-slot=combobox-input-group]")).toHaveAttribute("data-disabled")
  })

  it("turns its field destructive and shows the error when its field is invalid", async () => {
    const style = await styleFor(sources)
    render(<PaperCombobox invalid />)
    const input = screen.getByRole("combobox", { name: "Paper stock" })
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAccessibleDescription(
      expect.stringContaining("Choose a stock the press can fold."),
    )
    const group = input.closest("[data-slot=combobox-input-group]")!
    expect(group).toHaveAttribute("data-invalid")
    expect(style(group)["border-color"]).toBe("var(--destructive)")
    expect(style(group)["--ring"]).toBe("var(--destructive)")
  })

  it("draws the focus ring on the field while you type in it", async () => {
    const css = flatten(await compileFor(sources))
    const outlines: string[] = []
    css.walkRules((rule) => {
      if (rule.selector.includes("input:focus-visible"))
        rule.walkDecls((decl) => void outlines.push(`${decl.prop}: ${decl.value}`))
    })
    expect(outlines).toEqual(
      expect.arrayContaining([
        "outline-width: var(--focus-width)",
        "outline-offset: var(--focus-offset)",
        "outline-color: var(--ring)",
      ]),
    )
  })

  it("groups items under labels", async () => {
    const groups = [
      { value: "Uncoated", items: [papers[0]!, papers[2]!] },
      { value: "Coated", items: [papers[3]!] },
    ]
    render(
      <Combobox items={groups}>
        <ComboboxInput aria-label="Cover stock" />
        <ComboboxContent>
          <ComboboxList>
            {(group: (typeof groups)[number]) => (
              <ComboboxGroup key={group.value} items={group.items}>
                <ComboboxGroupLabel>{group.value}</ComboboxGroupLabel>
                <ComboboxCollection>
                  {(paper: Paper) => (
                    <ComboboxItem key={paper.value} value={paper}>
                      {paper.label}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    )
    await userEvent.click(screen.getByRole("combobox", { name: "Cover stock" }))
    const coated = await screen.findByRole("group", { name: "Coated" })
    expect(coated).toHaveAttribute("data-slot", "combobox-group")
    await userEvent.keyboard("gloss")
    await waitFor(() => expect(screen.queryByRole("group", { name: "Uncoated" })).toBeNull())
    expect(screen.getAllByRole("option").map((each) => each.textContent)).toEqual([
      "Magno Gloss 170 gsm",
    ])
  })

  it("chooses several as chips and removes them by button or Backspace", async () => {
    render(<Approvers />)
    const input = screen.getByRole("combobox", { name: "Send proofs to" })
    expect(input).toHaveAttribute("data-slot", "combobox-input")
    expect(screen.getByText("Ren Okada").closest("[data-slot=combobox-chip]")).toHaveClass(
      "rounded-combobox-inset",
      "bg-secondary",
    )
    await userEvent.type(input, "ferr")
    await waitFor(() => expect(option("Ana Ferreira")).toHaveAttribute("data-highlighted"))
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(chips()).toEqual(["Ren Okada", "Ana Ferreira"]))

    await userEvent.click(screen.getByRole("button", { name: "Remove Ren Okada" }))
    expect(chips()).toEqual(["Ana Ferreira"])

    await userEvent.click(input)
    await userEvent.keyboard("{Escape}{Backspace}")
    expect(chips()).toEqual([])
  })

  it("moves from the start of the input into the chips with Arrow Left", async () => {
    render(<Approvers defaultValue={[people[0]!, people[1]!]} />)
    await userEvent.click(screen.getByRole("combobox", { name: "Send proofs to" }))
    await userEvent.keyboard("{Escape}{ArrowLeft}")
    const focused = document.activeElement
    expect(focused).toHaveAttribute("data-slot", "combobox-chip")
    expect(focused).toHaveTextContent("Ren Okada")
    await userEvent.keyboard("{Backspace}")
    expect(
      [...document.querySelectorAll("[data-slot=combobox-chip]")].map((chip) => chip.textContent),
    ).toEqual(["Mika Tanaka"])
  })

  it("portals into a given container, so a themed subtree reaches the list", async () => {
    const container = document.createElement("div")
    document.body.append(container)
    render(<PaperCombobox container={container} />)
    await userEvent.click(screen.getByRole("combobox", { name: "Paper stock" }))
    expect(container.contains(await screen.findByRole("listbox"))).toBe(true)
    container.remove()
  })

  it("reads the Input's tokens for its field and sits its chips one spacing unit inside", async () => {
    const style = await styleFor(sources)
    render(<Approvers />)
    const field = screen
      .getByRole("combobox", { name: "Send proofs to" })
      .closest("[data-slot=combobox-chips]")!
    expect(style(field)["border-radius"]).toBe("var(--input-radius, calc(var(--radius) * .8))")
    expect(style(field)["background-color"]).toBe("var(--input-background, transparent)")
    expect(style(field)["border-color"]).toBe("var(--input)")
    const chip = screen.getByText("Ren Okada").closest("[data-slot=combobox-chip]")!
    expect(style(chip)["border-radius"]).toBe(
      "max(0px, calc(var(--input-radius, calc(var(--radius) * .8)) - var(--spacing)))",
    )
  })

  it("lets a className override the token default", async () => {
    render(
      <Combobox items={papers} defaultOpen>
        <ComboboxInput aria-label="Stock" className="rounded-none" />
        <ComboboxContent className="rounded-none shadow-none">
          <ComboboxList>
            {(paper: Paper) => (
              <ComboboxItem key={paper.value} value={paper}>
                {paper.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    )
    const popup = (await screen.findByRole("listbox")).closest("[data-slot=combobox-content]")
    expect(popup).toHaveClass("rounded-none", "shadow-none")
    expect(popup).not.toHaveClass("rounded-popover", "shadow-popover")
    const group = screen.getByRole("combobox", { name: "Stock" }).parentElement
    expect(group).toHaveClass("rounded-none")
    expect(group).not.toHaveClass("rounded-input")
  })
})
