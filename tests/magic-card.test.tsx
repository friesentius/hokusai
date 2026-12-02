import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { MagicCard } from "@/components/ui/magic-card"

describe("MagicCard", () => {
  it("renders a real Card with its content", () => {
    render(<MagicCard>Autumn catalogue</MagicCard>)
    const card = screen.getByText("Autumn catalogue")
    expect(card.closest('[data-slot="magic-card"]')).toBeInTheDocument()
  })

  it("puts the inline-size container on a wrapper, never on the glow itself (a container query unit can't resolve against its own element) or on the card (which would collapse an unsized flex row)", () => {
    render(<MagicCard>Content</MagicCard>)
    const card = screen.getByText("Content").closest('[data-slot="magic-card"]')!
    const glow = card.querySelector('[data-slot="magic-card-glow"]')!
    expect(card).not.toHaveClass("[container-type:inline-size]")
    expect(glow).not.toHaveClass("[container-type:inline-size]")
    expect(glow.parentElement).toHaveClass("[container-type:inline-size]")
    expect(glow.parentElement).toHaveAttribute("aria-hidden")
  })

  it("masks the glow to a thin ring at the border", () => {
    render(<MagicCard>Content</MagicCard>)
    const card = screen.getByText("Content").closest('[data-slot="magic-card"]')!
    const glow = card.querySelector('[data-slot="magic-card-glow"]')
    expect(glow).toHaveClass(
      "border-2",
      "border-transparent",
      "[mask-composite:exclude]",
      "[mask-clip:padding-box,border-box]",
    )
  })

  it("sets the gradient through background-image, not the background shorthand, so bg-no-repeat and bg-origin-border aren't reset back to their defaults", () => {
    render(<MagicCard>Content</MagicCard>)
    const card = screen.getByText("Content").closest('[data-slot="magic-card"]')!
    const glow = card.querySelector('[data-slot="magic-card-glow"]')
    expect(glow).toHaveClass("bg-no-repeat", "bg-origin-border")
    expect(glow?.className).toMatch(/\[background-image:/)
    expect(glow?.className).not.toMatch(/\[background:/)
  })

  it("shows the glow on hover and on focus-within, not only on hover", () => {
    render(<MagicCard>Content</MagicCard>)
    const card = screen.getByText("Content").closest('[data-slot="magic-card"]')!
    const glow = card.querySelector('[data-slot="magic-card-glow"]')
    expect(glow).toHaveClass("opacity-0", "group-hover/magic-card:opacity-100")
    expect(glow).toHaveClass("group-focus-within/magic-card:opacity-100")
  })

  it("drops the opacity fade under reduced motion, but not the glow itself", () => {
    render(<MagicCard>Content</MagicCard>)
    const card = screen.getByText("Content").closest('[data-slot="magic-card"]')!
    const glow = card.querySelector('[data-slot="magic-card-glow"]')
    expect(glow).toHaveClass(
      "motion-reduce:transition-none",
      "in-data-[motion=reduced]:transition-none",
    )
  })

  it("writes the pointer position to custom properties relative to the card, not the viewport", () => {
    render(<MagicCard>Content</MagicCard>)
    const card = screen.getByText("Content").closest('[data-slot="magic-card"]') as HTMLElement

    vi.spyOn(card, "getBoundingClientRect").mockReturnValue({
      left: 100,
      top: 50,
      right: 400,
      bottom: 300,
      width: 300,
      height: 250,
      x: 100,
      y: 50,
      toJSON() {},
    })

    card.dispatchEvent(
      new PointerEvent("pointermove", { clientX: 180, clientY: 120, bubbles: true }),
    )

    expect(card.style.getPropertyValue("--magic-card-x")).toBe("80px")
    expect(card.style.getPropertyValue("--magic-card-y")).toBe("70px")
  })

  it("takes a custom className", () => {
    render(<MagicCard className="custom">Content</MagicCard>)
    expect(screen.getByText("Content").closest('[data-slot="magic-card"]')).toHaveClass("custom")
  })
})
