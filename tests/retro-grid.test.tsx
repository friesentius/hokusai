import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { RetroGrid } from "@/components/ui/retro-grid"

describe("RetroGrid", () => {
  it("is decorative and hidden from screen readers", () => {
    render(<RetroGrid data-testid="retro-grid" />)
    expect(screen.getByTestId("retro-grid")).toHaveAttribute("aria-hidden", "true")
  })

  it("takes a custom className", () => {
    render(<RetroGrid data-testid="retro-grid" className="custom" />)
    expect(screen.getByTestId("retro-grid")).toHaveClass("custom")
  })
})
