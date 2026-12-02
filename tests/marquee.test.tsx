import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Marquee } from "@/components/ui/marquee"

describe("Marquee", () => {
  it("repeats its children four times by default, hiding and inerting every copy but the first", () => {
    render(
      <Marquee>
        <span>Logo</span>
      </Marquee>,
    )
    const copies = screen.getAllByText("Logo")
    expect(copies).toHaveLength(4)
    expect(copies[0]!.parentElement).not.toHaveAttribute("aria-hidden")
    expect(copies[0]!.parentElement).not.toHaveAttribute("inert")
    for (const copy of copies.slice(1)) {
      expect(copy.parentElement).toHaveAttribute("aria-hidden", "true")
      expect(copy.parentElement).toHaveAttribute("inert")
    }
  })

  it("takes a custom repeat count", () => {
    render(
      <Marquee repeat={2}>
        <span>Logo</span>
      </Marquee>,
    )
    expect(screen.getAllByText("Logo")).toHaveLength(2)
  })

  it("takes a custom className on the track", () => {
    render(
      <Marquee className="custom">
        <span>Logo</span>
      </Marquee>,
    )
    expect(screen.getAllByText("Logo")[0]!.closest('[data-slot="marquee"]')).toHaveClass("custom")
  })
})
