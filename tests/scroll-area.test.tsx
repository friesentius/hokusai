import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area"

describe("ScrollArea", () => {
  it("renders a viewport, a vertical scrollbar by default and a thumb", () => {
    render(
      <ScrollArea data-testid="area">
        <ScrollAreaViewport data-testid="viewport">
          <p>Content</p>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar keepMounted data-testid="scrollbar">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      </ScrollArea>,
    )
    expect(screen.getByTestId("area")).toHaveAttribute("data-slot", "scroll-area")
    expect(screen.getByTestId("viewport")).toHaveTextContent("Content")
    expect(screen.getByTestId("scrollbar")).toHaveAttribute("data-orientation", "vertical")
  })

  it("takes a horizontal orientation", () => {
    render(
      <ScrollArea>
        <ScrollAreaViewport>
          <p>Content</p>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar orientation="horizontal" keepMounted data-testid="scrollbar">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      </ScrollArea>,
    )
    expect(screen.getByTestId("scrollbar")).toHaveAttribute("data-orientation", "horizontal")
  })

  it("takes a custom className on the root", () => {
    render(
      <ScrollArea className="custom" data-testid="area">
        <ScrollAreaViewport>
          <p>Content</p>
        </ScrollAreaViewport>
      </ScrollArea>,
    )
    expect(screen.getByTestId("area")).toHaveClass("custom")
  })
})
