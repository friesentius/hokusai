import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { RainbowButton } from "@/components/ui/rainbow-button"

describe("RainbowButton", () => {
  it("renders a real button with the given variant", () => {
    render(<RainbowButton variant="secondary">Request a proof</RainbowButton>)
    const button = screen.getByRole("button", { name: "Request a proof" })
    expect(button).toHaveAttribute("data-variant", "secondary")
  })

  it("behaves like any other disabled Button", () => {
    render(<RainbowButton disabled>Sold out</RainbowButton>)
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled()
  })

  it("takes a custom className", () => {
    render(<RainbowButton className="custom">Get started</RainbowButton>)
    expect(screen.getByRole("button", { name: "Get started" })).toHaveClass("custom")
  })
})
