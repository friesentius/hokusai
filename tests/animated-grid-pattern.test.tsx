import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern"

describe("AnimatedGridPattern", () => {
  it("is decorative and hidden from screen readers", () => {
    render(<AnimatedGridPattern data-testid="pattern" />)
    expect(screen.getByTestId("pattern")).toHaveAttribute("aria-hidden", "true")
  })

  it("tiles its grid lines at the cell size it is given", () => {
    render(<AnimatedGridPattern data-testid="pattern" cellWidth={24} cellHeight={32} />)
    const pattern = screen.getByTestId("pattern").querySelector("pattern")!
    expect(pattern).toHaveAttribute("width", "24")
    expect(pattern).toHaveAttribute("height", "32")
    expect(pattern.querySelector("path")).toHaveAttribute("d", "M.5 32V.5H24")
  })

  it("takes a custom className", () => {
    render(<AnimatedGridPattern data-testid="pattern" className="custom" />)
    expect(screen.getByTestId("pattern")).toHaveClass("custom")
  })
})
