import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { MagicCard } from "@/components/ui/magic-card"

describe("MagicCard", () => {
  it("renders a real Card with its content", () => {
    render(<MagicCard>Autumn catalogue</MagicCard>)
    const card = screen.getByText("Autumn catalogue")
    expect(card.closest('[data-slot="magic-card"]')).toBeInTheDocument()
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
