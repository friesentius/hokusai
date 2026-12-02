import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { ToolChip } from "@/components/ui/tool-chip"

describe("ToolChip", () => {
  it("renders as a Badge with the tool's name", () => {
    const { container } = render(<ToolChip label="web_search" />)
    const chip = container.querySelector('[data-slot="tool-chip"]')
    expect(chip).toHaveClass("inline-flex") // Badge's own layout classes
    expect(chip).toHaveTextContent("web_search")
  })

  it("defaults to pending, shown dimmed with a spinner", () => {
    const { container } = render(<ToolChip label="web_search" />)
    const chip = container.querySelector('[data-slot="tool-chip"]')!
    expect(chip).toHaveAttribute("data-status", "pending")
    expect(chip.querySelector('[data-slot="spinner"]')).toBeInTheDocument()
  })

  it("shows a spinner while running", () => {
    const { container } = render(<ToolChip label="run_tests" status="running" />)
    const chip = container.querySelector('[data-slot="tool-chip"]')!
    expect(chip.querySelector('[data-slot="spinner"]')).toBeInTheDocument()
  })

  it("shows a check icon when done", () => {
    const { container } = render(<ToolChip label="run_tests" status="done" />)
    const chip = container.querySelector('[data-slot="tool-chip"]')!
    expect(chip.querySelector('[data-slot="spinner"]')).not.toBeInTheDocument()
    expect(chip.querySelector("svg")).toBeInTheDocument()
  })

  it("shows a cross icon on error", () => {
    const { container } = render(<ToolChip label="deploy" status="error" />)
    const chip = container.querySelector('[data-slot="tool-chip"]')!
    expect(chip.querySelector('[data-slot="spinner"]')).not.toBeInTheDocument()
    expect(chip.querySelector("svg")).toBeInTheDocument()
  })

  it("names the status for assistive tech, since the visible label is the tool's name, not its state", () => {
    const { container } = render(<ToolChip label="web_search" status="done" />)
    expect(container.querySelector(".sr-only")).toHaveTextContent("Done")
  })

  it("hides the status icon from assistive tech, since the sr-only text already names it", () => {
    const { container } = render(<ToolChip label="web_search" status="done" />)
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  })

  it("marks a running or pending spinner as decorative too, alongside the same sr-only status text", () => {
    const { container } = render(<ToolChip label="web_search" status="running" />)
    expect(container.querySelector('[data-slot="spinner"]')).toHaveAttribute("aria-hidden", "true")
  })

  it("takes a custom className", () => {
    const { container } = render(<ToolChip label="web_search" className="custom" />)
    expect(container.querySelector('[data-slot="tool-chip"]')).toHaveClass("custom")
  })
})
