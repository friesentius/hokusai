import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"

import { Chip, ChipGroup } from "@/components/ui/chip"

import { styleFor } from "./support/applied.ts"

const sources = ["registry/hokusai/ui/chip.tsx", "registry/hokusai/ui/chip-variants.ts"]

function Filters({ initial = ["On press", "Proofing", "Munken Pure"] }: { initial?: string[] }) {
  const [filters, setFilters] = useState(initial)
  return (
    <>
      <ChipGroup aria-label="Applied filters">
        {filters.map((filter) => (
          <Chip
            key={filter}
            onRemove={() => setFilters((current) => current.filter((each) => each !== filter))}
          >
            {filter}
          </Chip>
        ))}
      </ChipGroup>
      <button type="button" onClick={() => setFilters((current) => [...current, "Foil title"])}>
        Add
      </button>
    </>
  )
}

describe("Chip", () => {
  it("lists chips in a named group", () => {
    render(<Filters />)
    const group = screen.getByRole("list", { name: "Applied filters" })
    expect(screen.getAllByRole("listitem")).toHaveLength(3)
    expect(group).toHaveAttribute("data-slot", "chip-group")
  })

  it("is a plain span outside a group, with no remove button unless it takes onRemove", () => {
    render(<Chip>Spot colour</Chip>)
    const chip = screen.getByText("Spot colour").parentElement!
    expect(chip.tagName).toBe("SPAN")
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("names its remove button after its text, or removeLabel", () => {
    render(
      <>
        <Chip onRemove={() => {}}>On press</Chip>
        <Chip onRemove={() => {}} removeLabel="Remove the owner filter">
          <strong>Owner</strong>: Ren Okada
        </Chip>
      </>,
    )
    expect(screen.getByRole("button", { name: "Remove On press" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Remove the owner filter" })).toBeInTheDocument()
  })

  it("removes on a click of its button", async () => {
    const user = userEvent.setup()
    render(<Filters />)
    await user.click(screen.getByRole("button", { name: "Remove Proofing" }))
    expect(screen.queryByText("Proofing")).toBeNull()
    expect(screen.getAllByRole("listitem")).toHaveLength(2)
  })

  it("removes on Backspace or Delete, and moves focus to the next chip, else the previous", async () => {
    const user = userEvent.setup()
    render(<Filters />)
    screen.getByRole("button", { name: "Remove On press" }).focus()
    await user.keyboard("{Backspace}")
    await act(() => new Promise((resolve) => requestAnimationFrame(resolve)))
    expect(screen.getByRole("button", { name: "Remove Proofing" })).toHaveFocus()

    screen.getByRole("button", { name: "Remove Munken Pure" }).focus()
    await user.keyboard("{Delete}")
    await act(() => new Promise((resolve) => requestAnimationFrame(resolve)))
    expect(screen.getByRole("button", { name: "Remove Proofing" })).toHaveFocus()

    await user.keyboard("{Enter}")
    await act(() => new Promise((resolve) => requestAnimationFrame(resolve)))
    expect(screen.queryAllByRole("listitem")).toHaveLength(0)
    expect(screen.getByRole("list", { name: "Applied filters" })).toHaveFocus()
  })

  it("does not remove while disabled", async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    render(
      <Chip disabled onRemove={onRemove}>
        Locked
      </Chip>,
    )
    const button = screen.getByRole("button", { name: "Remove Locked" })
    expect(button).toBeDisabled()
    await user.click(button)
    expect(onRemove).not.toHaveBeenCalled()
    expect(screen.getByText("Locked").parentElement).toHaveAttribute("data-disabled")
  })

  it("pops in only when added to a group that has already rendered", async () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame"] })
    try {
      render(<Filters />)
      for (const chip of screen.getAllByRole("listitem"))
        expect(chip).not.toHaveAttribute("data-starting-style")
      await act(async () => screen.getByRole("button", { name: "Add" }).click())
      const added = screen.getByText("Foil title").parentElement!
      expect(added).toHaveAttribute("data-starting-style")
      act(() => vi.advanceTimersToNextFrame())
      expect(added).not.toHaveAttribute("data-starting-style")
    } finally {
      vi.useRealTimers()
    }
  })

  it("enters and leaves on the pop pattern's scale and fade, from the motion tokens", async () => {
    const style = await styleFor(sources)
    render(<Chip>Spot colour</Chip>)
    const chip = screen.getByText("Spot colour").parentElement!
    chip.setAttribute("data-ending-style", "")
    const leaving = style(chip)
    expect(leaving.scale).toBe("var(--motion-pop-scale)")
    expect(leaving.opacity).toBe("0")
    expect(leaving["transition-duration"]).toBe("var(--motion-fast)")
    expect(leaving["transition-timing-function"]).toBe("var(--motion-ease-exit)")
    chip.removeAttribute("data-ending-style")
    expect(style(chip)["transition-duration"]).toBe("var(--motion-base)")
  })

  it("rounds with --chip-radius, following the badge, and keeps its button concentric", async () => {
    const style = await styleFor(sources)
    render(<Chip onRemove={() => {}}>On press</Chip>)
    const chip = screen.getByText("On press").parentElement!
    expect(style(chip)["border-radius"]).toBe(
      "var(--chip-radius, var(--badge-radius, calc(var(--radius) * 9999)))",
    )
    expect(style(screen.getByRole("button"))["border-radius"]).toBe(
      "max(0px, calc(var(--chip-radius, var(--badge-radius, calc(var(--radius) * 9999))) - var(--spacing)))",
    )
  })

  it("takes a variant, a size and a custom className", () => {
    render(
      <Chip variant="outline" size="sm" className="custom">
        Ana Ferreira
      </Chip>,
    )
    const chip = screen.getByText("Ana Ferreira").parentElement!
    expect(chip).toHaveAttribute("data-variant", "outline")
    expect(chip).toHaveClass("border-border", "h-6", "custom")
  })
})
