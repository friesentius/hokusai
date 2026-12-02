import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AuroraText } from "@/components/ui/aurora-text"

describe("AuroraText", () => {
  it("renders its children", () => {
    render(<AuroraText>Ship something beautiful</AuroraText>)
    expect(screen.getByText("Ship something beautiful")).toBeInTheDocument()
  })

  it("clips a multi-hue gradient to the text on a loop", () => {
    render(<AuroraText>Ship something beautiful</AuroraText>)
    const text = screen.getByText("Ship something beautiful")
    expect(text).toHaveClass(
      "bg-clip-text",
      "text-transparent",
      "animate-[hokusai-aurora-text-flow_calc(var(--motion-slow)*12)_var(--motion-ease-standard)_infinite]",
    )
  })

  it("mixes every stop toward the foreground token rather than using it raw", () => {
    render(<AuroraText>Ship something beautiful</AuroraText>)
    const text = screen.getByText("Ship something beautiful")
    for (const stop of ["destructive", "warning", "success", "primary", "ring"]) {
      expect(text).toHaveClass(
        `[--aurora-text-${stop}:color-mix(in_oklab,var(--${stop})_40%,var(--foreground))]`,
      )
    }
  })

  it("flips its pan direction under RTL", () => {
    render(<AuroraText>Ship something beautiful</AuroraText>)
    const text = screen.getByText("Ship something beautiful")
    expect(text).toHaveClass("[--aurora-text-to:-8rem]", "rtl:[--aurora-text-to:8rem]")
  })

  it("freezes the gradient under reduced motion rather than removing it", () => {
    render(<AuroraText>Ship something beautiful</AuroraText>)
    const text = screen.getByText("Ship something beautiful")
    expect(text).toHaveClass("in-data-[motion=reduced]:animate-none", "motion-reduce:animate-none")
  })

  it("takes a custom className", () => {
    render(<AuroraText className="custom">Ship something beautiful</AuroraText>)
    expect(screen.getByText("Ship something beautiful")).toHaveClass("custom")
  })
})
