import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

/**
 * jsdom never actually intersects anything, so this captures the callback
 * each Carousel registers and lets a test fire it by hand, standing in for a
 * slide crossing the viewport.
 */
class FakeIntersectionObserver implements IntersectionObserver {
  static instances: FakeIntersectionObserver[] = []
  readonly root = null
  readonly rootMargin = ""
  readonly scrollMargin = ""
  readonly thresholds: ReadonlyArray<number> = []
  callback: IntersectionObserverCallback

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
    FakeIntersectionObserver.instances.push(this)
  }

  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return []
  }

  fire(target: Element, isIntersecting: boolean, intersectionRatio: number) {
    this.callback(
      [{ target, isIntersecting, intersectionRatio } as IntersectionObserverEntry],
      this,
    )
  }
}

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
  beforeEach(() => {
    FakeIntersectionObserver.instances = []
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("labels each slide with its position and the total", () => {
    render(<Gallery />)
    expect(screen.getByRole("group", { name: "1 of 3" })).toHaveTextContent("Page one")
    expect(screen.getByRole("group", { name: "2 of 3" })).toHaveTextContent("Page two")
    expect(screen.getByRole("group", { name: "3 of 3" })).toHaveTextContent("Page three")
  })

  it("disables Previous at the first slide, but keeps it focusable, and enables it once another slide is current", () => {
    render(<Gallery />)
    const previous = screen.getByRole("button", { name: "Previous slide" })
    expect(previous).toHaveAttribute("aria-disabled", "true")
    expect(previous).not.toHaveAttribute("disabled")
    expect(screen.getByRole("button", { name: "Next slide" })).toHaveAttribute(
      "aria-disabled",
      "false",
    )

    const observer = FakeIntersectionObserver.instances[0]!
    act(() => observer.fire(screen.getByTestId("slide-1"), true, 1))
    expect(previous).toHaveAttribute("aria-disabled", "false")
  })

  it("disables Next once the last slide is current, but keeps it focusable", () => {
    render(<Gallery />)
    const observer = FakeIntersectionObserver.instances[0]!
    act(() => observer.fire(screen.getByTestId("slide-2"), true, 1))
    const next = screen.getByRole("button", { name: "Next slide" })
    expect(next).toHaveAttribute("aria-disabled", "true")
    expect(next).not.toHaveAttribute("disabled")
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
