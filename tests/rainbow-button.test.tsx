import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { RainbowButton } from "@/components/ui/rainbow-button"

describe("RainbowButton", () => {
  it("renders a real button with the given variant", () => {
    render(<RainbowButton variant="secondary">Request a proof</RainbowButton>)
    const button = screen.getByRole("button", { name: "Request a proof" })
    expect(button).toHaveAttribute("data-variant", "secondary")
  })

  it("pans a multi-hue band across its border on a loop", () => {
    render(<RainbowButton>Get started</RainbowButton>)
    const button = screen.getByRole("button", { name: "Get started" })
    expect(button).toHaveClass(
      "before:animate-[hokusai-rainbow-button-flow_calc(var(--motion-slow)*10)_var(--motion-ease-standard)_infinite]",
    )
  })

  it("flips its pan direction under RTL", () => {
    render(<RainbowButton>Get started</RainbowButton>)
    const button = screen.getByRole("button", { name: "Get started" })
    expect(button).toHaveClass(
      "before:[--rainbow-button-to:-8rem]",
      "rtl:before:[--rainbow-button-to:8rem]",
    )
  })

  it("drops to a frozen band under reduced motion", () => {
    render(<RainbowButton>Get started</RainbowButton>)
    const button = screen.getByRole("button", { name: "Get started" })
    expect(button).toHaveClass(
      "in-data-[motion=reduced]:before:animate-none",
      "motion-reduce:before:animate-none",
    )
  })

  it("behaves like any other disabled Button and hides the band", () => {
    render(<RainbowButton disabled>Sold out</RainbowButton>)
    const button = screen.getByRole("button", { name: "Sold out" })
    expect(button).toBeDisabled()
    expect(button).toHaveClass("disabled:before:hidden", "data-disabled:before:hidden")
  })

  it("takes a custom className", () => {
    render(<RainbowButton className="custom">Get started</RainbowButton>)
    expect(screen.getByRole("button", { name: "Get started" })).toHaveClass("custom")
  })
})
