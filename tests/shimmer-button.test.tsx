import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { ShimmerButton } from "@/components/ui/shimmer-button"

describe("ShimmerButton", () => {
  it("renders a real button with the given variant", () => {
    render(<ShimmerButton variant="secondary">Request a proof</ShimmerButton>)
    const button = screen.getByRole("button", { name: "Request a proof" })
    expect(button).toHaveAttribute("data-variant", "secondary")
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
