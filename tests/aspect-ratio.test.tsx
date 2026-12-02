import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AspectRatio } from "@/components/ui/aspect-ratio"

describe("AspectRatio", () => {
  it("defaults to a square", () => {
    render(
      <AspectRatio data-testid="box">
        <span>Content</span>
      </AspectRatio>,
    )
    expect(screen.getByTestId("box")).toHaveStyle({ aspectRatio: "1" })
  })

  it("sets a given ratio", () => {
    render(
      <AspectRatio ratio={16 / 9} data-testid="box">
        <span>Content</span>
      </AspectRatio>,
    )
    expect(screen.getByTestId("box")).toHaveStyle({ aspectRatio: String(16 / 9) })
  })

  it("keeps a caller's inline style alongside the ratio", () => {
    render(
      <AspectRatio style={{ maxWidth: "20rem" }} data-testid="box">
        <span>Content</span>
      </AspectRatio>,
    )
    const box = screen.getByTestId("box")
    // jsdom's style parser drops properties after aspect-ratio, which it does not
    // recognise, so this reads the attribute rather than the computed style.
    expect(box.getAttribute("style")).toContain("max-width: 20rem")
  })

  it("takes a custom className", () => {
    render(
      <AspectRatio className="custom" data-testid="box">
        <span>Content</span>
      </AspectRatio>,
    )
    expect(screen.getByTestId("box")).toHaveClass("custom")
  })
})
