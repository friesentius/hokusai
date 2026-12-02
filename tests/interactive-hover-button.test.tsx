import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button"

describe("InteractiveHoverButton", () => {
  it("renders a real button with the given variant", () => {
    render(<InteractiveHoverButton variant="secondary">Request a proof</InteractiveHoverButton>)
    const button = screen.getByRole("button", { name: "Request a proof" })
    expect(button).toHaveAttribute("data-variant", "secondary")
  })

  it("fills with the accent pair on hover and keyboard focus", () => {
    render(<InteractiveHoverButton>Get started</InteractiveHoverButton>)
    const button = screen.getByRole("button", { name: "Get started" })
    const fill = button.querySelector("[aria-hidden]")
    expect(fill).toHaveClass(
      "bg-accent",
      "group-hover/interactive-hover-button:[clip-path:circle(150%_at_var(--interactive-hover-button-x)_top_50%)]",
      "group-focus-visible/interactive-hover-button:[clip-path:circle(150%_at_var(--interactive-hover-button-x)_top_50%)]",
    )
    expect(button).toHaveClass(
      "group-hover/interactive-hover-button:text-accent-foreground",
      "group-focus-visible/interactive-hover-button:text-accent-foreground",
    )
  })

  it("flips the fill's origin under RTL", () => {
    render(<InteractiveHoverButton>Get started</InteractiveHoverButton>)
    const button = screen.getByRole("button", { name: "Get started" })
    expect(button).toHaveClass(
      "[--interactive-hover-button-x:left_0%]",
      "rtl:[--interactive-hover-button-x:right_0%]",
    )
  })

  it("drops the reveal's travel under reduced motion", () => {
    render(<InteractiveHoverButton>Get started</InteractiveHoverButton>)
    const button = screen.getByRole("button", { name: "Get started" })
    const fill = button.querySelector("[aria-hidden]")
    expect(fill).toHaveClass(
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
