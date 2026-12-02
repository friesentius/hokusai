import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { BentoCard, BentoGrid } from "@/components/ui/bento-grid"

import { styleFor } from "./support/applied.ts"

describe("BentoGrid", () => {
  it("lays out a three-column grid whose rows grow to the row token, 22rem unset", async () => {
    const style = await styleFor(["registry/hokusai/ui/bento-grid.tsx"])
    const { container } = render(<BentoGrid>Content</BentoGrid>)
    const grid = style(container.querySelector('[data-slot="bento-grid"]')!)
    expect(grid["display"]).toBe("grid")
    expect(grid["grid-template-columns"]).toBe("repeat(3, minmax(0, 1fr))")
    expect(grid["grid-auto-rows"]?.replace(/\s+/g, "")).toBe("var(--bento-grid-row,22rem)")
  })

  it("takes a custom className", () => {
    const { container } = render(<BentoGrid className="custom">Content</BentoGrid>)
    expect(container.querySelector('[data-slot="bento-grid"]')).toHaveClass("custom")
  })
})

describe("BentoCard", () => {
  it("renders as a real Card with a title and description", () => {
    render(<BentoCard title="Autumn catalogue" description="Browse the new season" />)
    const card = screen.getByText("Autumn catalogue").closest('[data-slot="bento-card"]')!
    expect(card).toHaveClass("gap-6") // Card's own layout class
    expect(card).toHaveTextContent("Browse the new season")
  })

  it("spans all three default columns, overridable through className", () => {
    const { container } = render(<BentoCard title="A" description="B" className="col-span-1" />)
    const card = container.querySelector('[data-slot="bento-card"]')
    expect(card).toHaveClass("col-span-1")
    expect(card).not.toHaveClass("col-span-3")
  })

  it("hides a decorative icon from assistive tech, since the title already names the tile", () => {
    render(<BentoCard icon={<svg />} title="A" description="B" />)
    const icon = document.querySelector('[data-slot="bento-card-icon"]')
    expect(icon).toHaveAttribute("aria-hidden")
  })

  it("omits the icon slot when no icon is given", () => {
    render(<BentoCard title="A" description="B" />)
    expect(document.querySelector('[data-slot="bento-card-icon"]')).not.toBeInTheDocument()
  })

  it("puts decorative background content behind the text, out of the accessibility tree", () => {
    render(<BentoCard title="A" description="B" background={<div>pattern</div>} />)
    const background = document.querySelector('[data-slot="bento-card-background"]')!
    expect(background).toHaveAttribute("aria-hidden")
    expect(background).toHaveClass("absolute", "inset-0", "-z-10")
  })

  it("omits the background slot when none is given", () => {
    render(<BentoCard title="A" description="B" />)
    expect(document.querySelector('[data-slot="bento-card-background"]')).not.toBeInTheDocument()
  })

  it("lifts the icon, title and description together on hover and on focus-within, not only on hover", () => {
    render(<BentoCard title="A" description="B" />)
    const header = screen.getByText("A").closest('[data-slot="card-header"]')
    expect(header).toHaveClass(
      "group-hover/bento-card:-translate-y-2",
      "group-focus-within/bento-card:-translate-y-2",
    )
  })

  it("drops the lift's transition under reduced motion, but not the lift itself", () => {
    render(<BentoCard title="A" description="B" />)
    const header = screen.getByText("A").closest('[data-slot="card-header"]')
    expect(header).toHaveClass(
      "motion-reduce:transition-none",
      "in-data-[motion=reduced]:transition-none",
    )
  })

  it("omits the footer entirely when no cta is given", () => {
    render(<BentoCard title="A" description="B" />)
    expect(document.querySelector('[data-slot="card-footer"]')).not.toBeInTheDocument()
  })

  it("keeps the cta in the tab order the whole time, revealing only its opacity and position on hover or focus-within", () => {
    render(<BentoCard title="A" description="B" cta={<a href="#bento-cta">Learn more</a>} />)
    const footer = screen.getByText("Learn more").closest('[data-slot="card-footer"]')!
    expect(footer).toHaveClass("opacity-0", "translate-y-2")
    expect(footer).toHaveClass(
      "group-hover/bento-card:opacity-100",
      "group-hover/bento-card:translate-y-0",
      "group-focus-within/bento-card:opacity-100",
      "group-focus-within/bento-card:translate-y-0",
    )
  })

  it("snaps the cta to its revealed state under reduced motion instead of fading into it", () => {
    render(<BentoCard title="A" description="B" cta={<a href="#bento-cta">Learn more</a>} />)
    const footer = screen.getByText("Learn more").closest('[data-slot="card-footer"]')!
    expect(footer).toHaveClass(
      "in-data-[motion=reduced]:opacity-100",
      "in-data-[motion=reduced]:translate-y-0",
      "in-data-[motion=reduced]:transition-none",
      "motion-reduce:opacity-100",
      "motion-reduce:translate-y-0",
      "motion-reduce:transition-none",
    )
  })

  it("takes a custom className", () => {
    render(<BentoCard title="A" description="B" className="custom" />)
    expect(screen.getByText("A").closest('[data-slot="bento-card"]')).toHaveClass("custom")
  })
})
