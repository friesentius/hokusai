import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { ShimmerButton } from "@/components/ui/shimmer-button"

describe("ShimmerButton", () => {
  it("renders a real button with the given variant", () => {
    render(<ShimmerButton variant="secondary">Request a proof</ShimmerButton>)
    const button = screen.getByRole("button", { name: "Request a proof" })
    expect(button).toHaveAttribute("data-variant", "secondary")
  })

  it("sweeps a light band across the surface on a loop", () => {
    render(<ShimmerButton>Get started</ShimmerButton>)
    const button = screen.getByRole("button", { name: "Get started" })
    expect(button).toHaveClass(
      "before:animate-[hokusai-shimmer-button-sweep_calc(var(--motion-slow)*8)_var(--motion-ease-standard)_infinite]",
    )
  })

  it("drops the sweep under reduced motion", () => {
    render(<ShimmerButton>Get started</ShimmerButton>)
    const button = screen.getByRole("button", { name: "Get started" })
    expect(button).toHaveClass(
      "in-data-[motion=reduced]:before:animate-none",
      "motion-reduce:before:animate-none",
    )
  })

  it("behaves like any other disabled Button", () => {
    render(<ShimmerButton disabled>Sold out</ShimmerButton>)
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled()
  })

  it("takes a custom className", () => {
    render(<ShimmerButton className="custom">Get started</ShimmerButton>)
    expect(screen.getByRole("button", { name: "Get started" })).toHaveClass("custom")
  })
})
