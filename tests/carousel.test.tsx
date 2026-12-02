import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

function Gallery() {
  return (
    <Carousel aria-label="Proof pages">
      <CarouselContent>
        <CarouselItem data-testid="slide-0">Page one</CarouselItem>
        <CarouselItem data-testid="slide-1">Page two</CarouselItem>
        <CarouselItem data-testid="slide-2">Page three</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}

describe("Carousel", () => {
  it("labels each slide with its position and the total", () => {
    render(<Gallery />)
    expect(screen.getByRole("group", { name: "1 of 3" })).toHaveTextContent("Page one")
    expect(screen.getByRole("group", { name: "2 of 3" })).toHaveTextContent("Page two")
    expect(screen.getByRole("group", { name: "3 of 3" })).toHaveTextContent("Page three")
  })

  it("disables Previous at the first slide, but keeps it focusable", () => {
    render(<Gallery />)
    const previous = screen.getByRole("button", { name: "Previous slide" })
    expect(previous).toHaveAttribute("aria-disabled", "true")
    expect(previous).not.toHaveAttribute("disabled")
    expect(screen.getByRole("button", { name: "Next slide" })).toHaveAttribute(
      "aria-disabled",
      "false",
    )
  })

  it("scrolls the next slide into view on click, without forcing smooth scrolling in script", async () => {
    const user = userEvent.setup()
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    render(<Gallery />)

    await user.click(screen.getByRole("button", { name: "Next slide" }))
    expect(scrollIntoView).toHaveBeenCalledWith({ inline: "start", block: "nearest" })
    expect(scrollIntoView.mock.calls[0]![0]).not.toHaveProperty("behavior")
  })
})
