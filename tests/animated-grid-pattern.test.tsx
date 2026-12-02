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

  it("positions every cell on a multiple of the grid's own 3rem tile", () => {
    render(<AnimatedGridPattern data-testid="pattern" />)
    const cells = Array.from(screen.getByTestId("pattern").children) as HTMLElement[]
    for (const cell of cells) {
      expect(Number.parseFloat(cell.style.left) % 3).toBe(0)
      expect(Number.parseFloat(cell.style.top) % 3).toBe(0)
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
