import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { ShimmerButton } from "@/components/ui/shimmer-button"

describe("ShimmerButton", () => {
  it("renders a real button with the given variant", () => {
    render(<ShimmerButton variant="secondary">Request a proof</ShimmerButton>)
    const button = screen.getByRole("button", { name: "Request a proof" })
    expect(button).toHaveAttribute("data-variant", "secondary")
  })

  it("sweeps a light band around its border ring on a loop", () => {
    render(<ShimmerButton>Get started</ShimmerButton>)
    const button = screen.getByRole("button", { name: "Get started" })
    expect(button).toHaveClass(
      "before:animate-[hokusai-shimmer-button-sweep_calc(var(--motion-slow)*8)_var(--motion-ease-standard)_infinite]",
      "before:[mask-composite:exclude]",
      "before:[mask-clip:padding-box,border-box]",
    )
  })

  it("drops the sweep and its background under reduced motion", () => {
    render(<ShimmerButton>Get started</ShimmerButton>)
    const button = screen.getByRole("button", { name: "Get started" })
    expect(button).toHaveClass(
      "in-data-[motion=reduced]:before:animate-none",
      "motion-reduce:before:animate-none",
      "in-data-[motion=reduced]:before:bg-none",
      "motion-reduce:before:bg-none",
    )
  })

  it("behaves like any other disabled Button and hides the sweep", () => {
    render(<ShimmerButton disabled>Sold out</ShimmerButton>)
    const button = screen.getByRole("button", { name: "Sold out" })
    expect(button).toBeDisabled()
    expect(button).toHaveClass("disabled:before:hidden", "data-disabled:before:hidden")
  })

  it("takes a custom className", () => {
    render(<ShimmerButton className="custom">Get started</ShimmerButton>)
    expect(screen.getByRole("button", { name: "Get started" })).toHaveClass("custom")
  })
})
