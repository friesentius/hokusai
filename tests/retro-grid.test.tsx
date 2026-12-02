import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { RetroGrid } from "@/components/ui/retro-grid"

describe("RetroGrid", () => {
  it("is decorative and hidden from screen readers", () => {
    render(<RetroGrid data-testid="retro-grid" />)
    expect(screen.getByTestId("retro-grid")).toHaveAttribute("aria-hidden", "true")
  })

  it("scrolls the grid forward on a loop", () => {
    render(<RetroGrid data-testid="retro-grid" />)
    const grid = screen.getByTestId("retro-grid").firstElementChild?.firstElementChild
    expect(grid).toHaveClass(
      "animate-[hokusai-retro-grid-scroll_calc(var(--motion-slow)*8)_var(--motion-ease-standard)_infinite]",
    )
  })

  it("holds the grid still under reduced motion", () => {
    render(<RetroGrid data-testid="retro-grid" />)
    const grid = screen.getByTestId("retro-grid").firstElementChild?.firstElementChild
    expect(grid).toHaveClass("in-data-[motion=reduced]:animate-none", "motion-reduce:animate-none")
  })

  it("takes a custom className", () => {
    render(<RetroGrid data-testid="retro-grid" className="custom" />)
    expect(screen.getByTestId("retro-grid")).toHaveClass("custom")
  })
})
