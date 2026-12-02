import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { LoadingState } from "@/components/ui/loading-state"

describe("LoadingState", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("is a status region labelled once for a screen reader, with a decorative grid and timer", () => {
    render(<LoadingState label="Thinking" />)
    const status = screen.getByRole("status")
    expect(status).toHaveTextContent("Thinking")
    expect(status.querySelector('[data-slot="loading-state-grid"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    )
    expect(status.querySelector('[data-slot="loading-state-elapsed"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    )
  })

  it("hides the shimmering label from assistive tech, pairing it with an unselectable sr-only twin", () => {
    render(<LoadingState label="Searching the web" />)
    const status = screen.getByRole("status")
    const visible = status.querySelector('[data-slot="loading-state-label"]')!
    expect(visible).toHaveAttribute("aria-hidden", "true")
    const twin = [...status.querySelectorAll(".sr-only")].find(
      (el) => el.textContent === "Searching the web",
    )
    expect(twin).toBeDefined()
    expect(twin).toHaveClass("select-none")
  })

  it("defaults its label to Loading", () => {
    render(<LoadingState />)
    expect(screen.getByRole("status")).toHaveTextContent("Loading")
  })

  it("renders nine dots, each staggered by a fraction of the shared dot cycle", () => {
    const { container } = render(<LoadingState />)
    const dots = container.querySelectorAll('[data-slot="loading-state-grid"] > span')
    expect(dots).toHaveLength(9)
    const delays = [...dots].map((dot) => (dot as HTMLElement).style.animationDelay)
    expect(new Set(delays).size).toBeGreaterThan(1)
    for (const delay of delays) {
      expect(delay).toMatch(/^calc\(var\(--loading-state-cycle\) \* \d \/ 7\)$/)
    }
  })

  it("counts elapsed time up in tenths of a second", () => {
    render(<LoadingState />)
    const elapsed = screen.getByText(/^\d+\.\d+s$/)
    expect(elapsed).toHaveTextContent("0.0s")
    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(elapsed).toHaveTextContent("1.5s")
  })

  it("switches to minutes and seconds past a minute", () => {
    render(<LoadingState />)
    act(() => {
      vi.advanceTimersByTime(61_200)
    })
    expect(screen.getByText("1m 1.2s")).toBeInTheDocument()
  })

  it("stops the timer on unmount", () => {
    const clearSpy = vi.spyOn(window, "clearInterval")
    const { unmount } = render(<LoadingState />)
    unmount()
    expect(clearSpy).toHaveBeenCalled()
  })

  it("drops the dot animation and the label's sweep under reduced motion, falling back to a plain readable colour", () => {
    const { container } = render(<LoadingState />)
    const dot = container.querySelector('[data-slot="loading-state-grid"] > span')!
    expect(dot).toHaveClass("in-data-[motion=reduced]:animate-none", "motion-reduce:animate-none")
    const labelEl = container.querySelector('[data-slot="loading-state-label"]')!
    expect(labelEl).toHaveClass(
      "in-data-[motion=reduced]:bg-none",
      "in-data-[motion=reduced]:text-foreground",
      "motion-reduce:bg-none",
      "motion-reduce:text-foreground",
    )
  })

  it("takes a custom className on the host", () => {
    render(<LoadingState className="custom" />)
    expect(screen.getByRole("status")).toHaveClass("custom")
  })
})
