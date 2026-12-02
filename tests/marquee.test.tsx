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

  it("reverses through a custom property folded into the animation shorthand", () => {
    render(
      <Marquee reverse>
        <span>Logo</span>
      </Marquee>,
    )
    expect(screen.getAllByText("Logo")[0]!.parentElement).toHaveClass(
      "[--marquee-direction:reverse]",
    )
  })

  it("pauses on hover or keyboard focus when asked, through the same kind of custom property", () => {
    render(
      <Marquee pauseOnHover>
        <span>Logo</span>
      </Marquee>,
    )
    const track = screen.getAllByText("Logo")[0]!.parentElement!
    expect(track).toHaveClass("group-hover/marquee:[--marquee-play-state:paused]")
    expect(track).toHaveClass("group-focus-within/marquee:[--marquee-play-state:paused]")
  })

  it("flips which way it travels under RTL, since the copies lay out the other way round", () => {
    render(
      <Marquee>
        <span>Logo</span>
      </Marquee>,
    )
    expect(screen.getAllByText("Logo")[0]!.parentElement).toHaveClass("rtl:[--marquee-sign:-1]")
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
