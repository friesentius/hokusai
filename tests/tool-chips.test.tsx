import { render } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { ToolChip, ToolChips } from "@/components/ui/tool-chips"

describe("ToolChip", () => {
  it("renders as a Badge with the tool's name", () => {
    const { container } = render(<ToolChip label="web_search" />)
    const chip = container.querySelector('[data-slot="tool-chip"]')
    expect(chip).toHaveClass("inline-flex") // Badge's own layout classes
    expect(chip).toHaveTextContent("web_search")
  })

  it("defaults to pending, shown dimmed with a static mark, not a spinner", () => {
    const { container } = render(<ToolChip label="web_search" />)
    const chip = container.querySelector('[data-slot="tool-chip"]')!
    expect(chip).toHaveAttribute("data-status", "pending")
    expect(chip.querySelector('[data-slot="spinner"]')).not.toBeInTheDocument()
    expect(chip.querySelector('[data-slot="tool-chip-icon"]')).toBeInTheDocument()
  })

  it("shows a spinner while running", () => {
    const { container } = render(<ToolChip label="run_tests" status="running" />)
    const chip = container.querySelector('[data-slot="tool-chip"]')!
    expect(chip.querySelector('[data-slot="spinner"]')).toBeInTheDocument()
  })

  it("shows a check icon when done, not whichever icon happens to render", () => {
    const { container } = render(<ToolChip label="run_tests" status="done" />)
    const icon = container.querySelector('[data-slot="tool-chip-icon"]')!
    expect(icon.tagName.toLowerCase()).toBe("svg")
    expect(icon).toHaveClass("text-success")
  })

  it("shows a cross icon on error, not whichever icon happens to render", () => {
    const { container } = render(<ToolChip label="deploy" status="error" />)
    const icon = container.querySelector('[data-slot="tool-chip-icon"]')!
    expect(icon.tagName.toLowerCase()).toBe("svg")
    expect(icon).toHaveClass("text-destructive")
  })

  it("names the status for assistive tech, since the visible label is the tool's name, not its state", () => {
    const { container } = render(<ToolChip label="web_search" status="done" />)
    expect(container.querySelector(".sr-only")).toHaveTextContent("Done")
  })

  it("does not let the hidden assistive-tech suffix duplicate into a text selection", () => {
    const { container } = render(<ToolChip label="web_search" status="done" />)
    expect(container.querySelector(".sr-only")).toHaveClass("select-none")
  })

  it("hides the status icon from assistive tech, since the sr-only text already names it", () => {
    const { container } = render(<ToolChip label="web_search" status="done" />)
    expect(container.querySelector('[data-slot="tool-chip-icon"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    )
  })

  it("marks a running spinner as decorative too, alongside the same sr-only status text", () => {
    const { container } = render(<ToolChip label="web_search" status="running" />)
    expect(container.querySelector('[data-slot="spinner"]')).toHaveAttribute("aria-hidden", "true")
  })

  it("takes a custom className", () => {
    const { container } = render(<ToolChip label="web_search" className="custom" />)
    expect(container.querySelector('[data-slot="tool-chip"]')).toHaveClass("custom")
  })
})

describe("ToolChips", () => {
  it("renders one ToolChip per entry, in order", () => {
    const { container } = render(
      <ToolChips
        chips={[
          { label: "read_file", status: "done" },
          { label: "run_tests", status: "running" },
        ]}
      />,
    )
    const chips = [...container.querySelectorAll('[data-slot="tool-chip"]')]
    expect(chips.map((chip) => chip.textContent)).toEqual([
      "read_file - Done",
      "run_tests - Running",
    ])
  })

  it("keeps two calls to the same tool apart as their statuses change", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    const { container, rerender } = render(
      <ToolChips
        chips={[
          { label: "search", status: "done" },
          { label: "search", status: "running" },
        ]}
      />,
    )
    rerender(
      <ToolChips
        chips={[
          { label: "search", status: "done" },
          { label: "search", status: "done" },
          { label: "read_file", status: "running" },
        ]}
      />,
    )
    const chips = [...container.querySelectorAll('[data-slot="tool-chip"]')]
    expect(chips.map((chip) => chip.textContent)).toEqual([
      "search - Done",
      "search - Done",
      "read_file - Running",
    ])
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it("wraps in a flex row, since a single chip already carries all of a call's own meaning", () => {
    const { container } = render(<ToolChips chips={[{ label: "read_file" }]} />)
    expect(container.querySelector('[data-slot="tool-chips"]')).toHaveClass("flex", "flex-wrap")
  })
})
