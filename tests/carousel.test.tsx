import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  useCarousel,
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

  it("exposes navMotion as a data attribute on each button", () => {
    render(
      <Carousel aria-label="Proof pages">
        <CarouselContent>
          <CarouselItem>Page one</CarouselItem>
          <CarouselItem>Page two</CarouselItem>
        </CarouselContent>
        <CarouselPrevious navMotion="nudge" />
        <CarouselNext navMotion="plain" />
      </Carousel>,
    )
    expect(screen.getByRole("button", { name: "Previous slide" })).toHaveAttribute(
      "data-nav-motion",
      "nudge",
    )
    expect(screen.getByRole("button", { name: "Next slide" })).toHaveAttribute(
      "data-nav-motion",
      "plain",
    )
  })
})

/**
 * Always-enabled test-only buttons calling the context's own scrollPrev/scrollNext, the same
 * functions CarouselPrevious/CarouselNext call. `current` never advances in jsdom (there is no
 * real scrolling, so `scroll` never fires), which would leave Previous permanently disabled and
 * unable to exercise a step back after any Next; these sidestep that without touching the race
 * condition itself, which lives entirely in scrollPrev/scrollNext/scrollToIndex.
 */
function RawControls() {
  const { scrollPrev, scrollNext } = useCarousel()
  return (
    <>
      <button type="button" onClick={scrollPrev}>
        Raw previous
      </button>
      <button type="button" onClick={scrollNext}>
        Raw next
      </button>
    </>
  )
}

function RawGallery() {
  return (
    <Carousel aria-label="Proof pages">
      <CarouselContent>
        <CarouselItem>Page one</CarouselItem>
        <CarouselItem>Page two</CarouselItem>
        <CarouselItem>Page three</CarouselItem>
      </CarouselContent>
      <RawControls />
    </Carousel>
  )
}

/** Labels the element scrollIntoView's `this` targeted each call. */
function targetsSeen(scrollIntoView: ReturnType<typeof vi.fn>) {
  return scrollIntoView.mock.instances.map((target) =>
    (target as HTMLElement).getAttribute("aria-label"),
  )
}

describe("Carousel rapid clicks", () => {
  // jsdom has no ResizeObserver, which also gates the pointerdown/wheel listeners that give a
  // drag or a wheel scroll back the pending slide a button click set, so it is stood in for
  // here even though nothing in these tests depends on its own callback ever firing.
  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    )
  })

  it("steps to a different slide on each of two quick clicks, since jsdom never fires a scroll event to update current", async () => {
    const user = userEvent.setup()
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    render(<Gallery />)

    const next = screen.getByRole("button", { name: "Next slide" })
    await user.click(next)
    await user.click(next)
    expect(targetsSeen(scrollIntoView)).toEqual(["2 of 3", "3 of 3"])
  })

  it("keeps the clamped target pending instead of losing it to a stale current", async () => {
    const user = userEvent.setup()
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    render(<RawGallery />)

    const next = screen.getByRole("button", { name: "Raw next" })
    await user.click(next)
    await user.click(next)
    // A third click lands on the clamped target the second one already reached, so it never
    // scrolls, but the pending index it set is still real: it is where the track is genuinely
    // headed, confirmed real or not by a `scroll` event jsdom never fires. Clearing it here
    // would leave the next click reading from current instead, which in jsdom is frozen at 0
    // (since jsdom never fires scroll) rather than the 2 a real settle would have reached -
    // landing two steps back ("1 of 3") instead of one ("2 of 3").
    await user.click(next)
    await user.click(screen.getByRole("button", { name: "Raw previous" }))
    expect(targetsSeen(scrollIntoView)).toEqual(["2 of 3", "3 of 3", "3 of 3", "2 of 3"])
  })

  it("gives up the pending slide to a real drag, so the next click reads from current again", async () => {
    const user = userEvent.setup()
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    render(<RawGallery />)
    const track = document.querySelector('[data-slot="carousel-content"]')!

    const next = screen.getByRole("button", { name: "Raw next" })
    await user.click(next)
    await user.click(next)
    // A drag starting mid-flight takes the track somewhere the buttons never requested, so
    // whatever slide they were last headed toward no longer describes where it ends up.
    track.dispatchEvent(new Event("pointerdown", { bubbles: true }))
    await user.click(screen.getByRole("button", { name: "Raw previous" }))
    // current is still frozen at 0 (jsdom fires no scroll event), so Previous from there, not
    // from the pending third slide, steps back to nothing lower and targets the first slide.
    expect(targetsSeen(scrollIntoView).at(-1)).toBe("1 of 3")
  })
})
