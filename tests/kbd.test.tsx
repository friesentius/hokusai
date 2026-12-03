import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Kbd, KbdGroup } from "@/components/ui/kbd"

import { styleFor } from "./support/applied.ts"

const sources = ["registry/hokusai/ui/kbd.tsx"]

describe("Kbd", () => {
  it("renders a <kbd> in the mono typeface", () => {
    render(<Kbd>Esc</Kbd>)
    const key = screen.getByText("Esc")
    expect(key.tagName).toBe("KBD")
    expect(key).toHaveClass("font-mono")
  })

  it("rounds with --kbd-radius", async () => {
    const style = await styleFor(sources)
    render(<Kbd>K</Kbd>)
    expect(style(screen.getByText("K"))["border-radius"]).toBe(
      "var(--kbd-radius, calc(var(--radius) * .5))",
    )
  })

  it("groups several keys into a chord", () => {
    render(
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>,
    )
    const group = screen.getByText("Ctrl").parentElement!
    expect(group).toHaveAttribute("data-slot", "kbd-group")
    expect(group.querySelectorAll("[data-slot=kbd]")).toHaveLength(2)
  })

  it("takes a custom className", () => {
    render(<Kbd className="custom">K</Kbd>)
    expect(screen.getByText("K")).toHaveClass("custom")
  })
})
