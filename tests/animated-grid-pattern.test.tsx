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
    expect(cells[0]?.style.animationDelay).toBe("calc(var(--motion-slow) * 0)")
    expect(cells[5]?.style.animationDelay).toBe("calc(var(--motion-slow) * 5)")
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
