import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Marquee } from "@/components/ui/marquee"

describe("Marquee", () => {
  it("repeats its children four times by default, hiding every copy but the first", () => {
    render(
      <Marquee>
        <span>Logo</span>
      </Marquee>,
    )
    const copies = screen.getAllByText("Logo")
    expect(copies).toHaveLength(4)
    expect(copies[0]!.parentElement).not.toHaveAttribute("aria-hidden")
    expect(copies[1]!.parentElement).toHaveAttribute("aria-hidden", "true")
    expect(copies[2]!.parentElement).toHaveAttribute("aria-hidden", "true")
    expect(copies[3]!.parentElement).toHaveAttribute("aria-hidden", "true")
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

  it("pauses on hover when asked, through the same kind of custom property", () => {
    render(
      <Marquee pauseOnHover>
        <span>Logo</span>
      </Marquee>,
    )
    expect(screen.getAllByText("Logo")[0]!.parentElement).toHaveClass(
      "group-hover/marquee:[--marquee-play-state:paused]",
    )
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
