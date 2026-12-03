import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AuroraText } from "@/components/ui/aurora-text"

describe("AuroraText", () => {
  it("renders its children", () => {
    render(<AuroraText>Ship something beautiful</AuroraText>)
    expect(screen.getByText("Ship something beautiful")).toBeInTheDocument()
  })

  it("takes a custom className", () => {
    render(<AuroraText className="custom">Ship something beautiful</AuroraText>)
    expect(screen.getByText("Ship something beautiful")).toHaveClass("custom")
  })
})
