import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { BorderBeam } from "@/components/ui/border-beam"

describe("BorderBeam", () => {
  it("is decorative: hidden from the accessibility tree", () => {
    const { container } = render(<BorderBeam />)
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true")
  })

  it("sizes the travelling point of light, 56px unset", () => {
    const { container } = render(<BorderBeam />)
    const beam = container.querySelector('[data-slot="border-beam"]')!
    expect(beam).toHaveStyle({ width: "56px" })

    const { container: sized } = render(<BorderBeam size={88} />)
    expect(sized.querySelector('[data-slot="border-beam"]')).toHaveStyle({ width: "88px" })
  })

  it("traces a rect() path turning through its own radius token", () => {
    const { container } = render(<BorderBeam />)
    const beam = container.querySelector('[data-slot="border-beam"]') as HTMLElement
    expect(beam.style.offsetPath).toBe("rect(0 auto auto 0 round var(--radius-border-beam))")
  })

  it("reverses through a custom property folded into the animation shorthand", () => {
    const { container } = render(<BorderBeam reverse />)
    expect(container.querySelector('[data-slot="border-beam"]')).toHaveClass(
      "[--border-beam-direction:reverse]",
    )
  })

  it("takes a custom className", () => {
    const { container } = render(<BorderBeam className="custom" />)
    expect(container.querySelector('[data-slot="border-beam"]')).toHaveClass("custom")
  })
})
