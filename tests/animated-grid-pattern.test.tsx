import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern"

describe("AnimatedGridPattern", () => {
  it("is decorative and hidden from screen readers", () => {
    render(<AnimatedGridPattern data-testid="pattern" />)
    expect(screen.getByTestId("pattern")).toHaveAttribute("aria-hidden", "true")
  })

  it("renders six flashing cells with their own staggered delay", () => {
    render(<AnimatedGridPattern data-testid="pattern" />)
    const cells = Array.from(screen.getByTestId("pattern").children) as HTMLElement[]
    expect(cells).toHaveLength(6)
    const delays = cells.map((cell) => cell.style.animationDelay)
    expect(delays).toEqual([
      "calc(var(--motion-slow) * 0)",
      "calc(var(--motion-slow) * 0.5)",
      "calc(var(--motion-slow) * 1)",
      "calc(var(--motion-slow) * 1.5)",
      "calc(var(--motion-slow) * 2)",
      "calc(var(--motion-slow) * 2.5)",
    ])
    // No two cells share a phase within the flash's 3x--motion-slow period.
    const phases = new Set(delays.map((delay) => Number(delay.match(/\* ([\d.]+)/)?.[1]) % 3))
    expect(phases.size).toBe(6)
  })

  it("positions every cell proportionally, snapped to the grid's own 3rem tile", () => {
    render(<AnimatedGridPattern data-testid="pattern" />)
    const cells = Array.from(screen.getByTestId("pattern").children) as HTMLElement[]
    expect(cells).toHaveLength(6)
    for (const cell of cells) {
      // A percentage, not a fixed offset, so the layout stays proportional
      // to the host at any size instead of clipping a narrow one.
      expect(cell.style.getPropertyValue("--animated-grid-pattern-start")).toMatch(/^\d+%$/)
      expect(cell.style.getPropertyValue("--animated-grid-pattern-top")).toMatch(/^\d+%$/)
      // Snapped to the tile via round(), not a raw percentage offset, and
      // positioned with the logical inset-inline-start, not a physical left.
      expect(cell).toHaveClass(
        "[inset-inline-start:round(down,var(--animated-grid-pattern-start),3rem)]",
      )
      expect(cell).toHaveClass("[top:round(down,var(--animated-grid-pattern-top),3rem)]")
    }
  })

  it("flashes on a loop and rests invisible under reduced motion", () => {
    render(<AnimatedGridPattern data-testid="pattern" />)
    const cell = screen.getByTestId("pattern").children[0]
    expect(cell).toHaveClass(
      "opacity-0",
      "animate-[hokusai-animated-grid-pattern-flash_calc(var(--motion-slow)*3)_var(--motion-ease-standard)_infinite]",
      "in-data-[motion=reduced]:animate-none",
      "motion-reduce:animate-none",
    )
  })

  it("takes a custom className", () => {
    render(<AnimatedGridPattern data-testid="pattern" className="custom" />)
    expect(screen.getByTestId("pattern")).toHaveClass("custom")
  })
})
