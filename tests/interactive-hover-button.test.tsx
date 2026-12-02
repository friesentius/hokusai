import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button"

describe("InteractiveHoverButton", () => {
  it("renders a real button with the given variant", () => {
    render(<InteractiveHoverButton variant="secondary">Request a proof</InteractiveHoverButton>)
    const button = screen.getByRole("button", { name: "Request a proof" })
    expect(button).toHaveAttribute("data-variant", "secondary")
  })

  it("blooms its wash on hover and keyboard focus", () => {
    render(<InteractiveHoverButton>Get started</InteractiveHoverButton>)
    const button = screen.getByRole("button", { name: "Get started" })
    const wash = button.querySelector("[aria-hidden]")
    expect(wash).toHaveClass(
      "group-hover/interactive-hover-button:[clip-path:circle(150%_at_var(--interactive-hover-button-glow-x)_top_50%)]",
      "group-focus-visible/interactive-hover-button:[clip-path:circle(150%_at_var(--interactive-hover-button-glow-x)_top_50%)]",
    )
  })

  it("drops the bloom's travel under reduced motion", () => {
    render(<InteractiveHoverButton>Get started</InteractiveHoverButton>)
    const button = screen.getByRole("button", { name: "Get started" })
    const wash = button.querySelector("[aria-hidden]")
    expect(wash).toHaveClass(
      "motion-reduce:transition-none",
      "in-data-[motion=reduced]:transition-none",
    )
  })

  it("behaves like any other disabled Button", () => {
    render(<InteractiveHoverButton disabled>Sold out</InteractiveHoverButton>)
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled()
  })

  it("takes a custom className", () => {
    render(<InteractiveHoverButton className="custom">Get started</InteractiveHoverButton>)
    expect(screen.getByRole("button", { name: "Get started" })).toHaveClass("custom")
  })
})
