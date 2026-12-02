import { act, render } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { NumberTicker } from "@/components/ui/number-ticker"

/**
 * jsdom has no matchMedia, and this is the only mechanism tested here that
 * reads it, so the stub lives here rather than in the shared test setup.
 */
function stubMatchMedia(initialMatches: boolean) {
  let matches = initialMatches
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      get matches() {
        return matches
      },
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
  return {
    setMatches(next: boolean) {
      matches = next
    },
  }
}

/**
 * jsdom never actually intersects anything, so this captures the callback
 * NumberTicker registers and lets a test fire it by hand, standing in for the
 * host crossing the viewport.
 */
class FakeIntersectionObserver implements IntersectionObserver {
  static instances: FakeIntersectionObserver[] = []
  readonly root = null
  readonly rootMargin = ""
  readonly scrollMargin = ""
  readonly thresholds: ReadonlyArray<number> = []
  callback: IntersectionObserverCallback
  disconnected = false

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
    FakeIntersectionObserver.instances.push(this)
  }

  observe(): void {}
  unobserve(): void {}
  disconnect(): void {
    this.disconnected = true
  }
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

describe("NumberTicker", () => {
  beforeEach(() => {
    FakeIntersectionObserver.instances = []
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it("always exposes the final, formatted value to assistive tech", () => {
    const { container } = render(<NumberTicker value={2847} />)
    expect(container.querySelector(".sr-only")).toHaveTextContent("2,847")
  })

  it("does not let the hidden assistive-tech copy duplicate into a text selection", () => {
    const { container } = render(<NumberTicker value={2847} />)
    expect(container.querySelector(".sr-only")).toHaveClass("select-none")
  })

  it("formats decimal places with the requested precision", () => {
    const { container } = render(<NumberTicker value={98.6} decimalPlaces={1} />)
    expect(container.querySelector(".sr-only")).toHaveTextContent("98.6")
  })

  it("reserves the width of whichever of the start or final text is wider, not just the final one", () => {
    const { container } = render(<NumberTicker value={0} startValue={120} />)
    const sizers = container.querySelectorAll(".invisible")
    expect([...sizers].map((sizer) => sizer.textContent)).toEqual(["120", "0"])
  })

  it("reserves both endpoints' own rendered width, not a guess from which has more characters", () => {
    // "-99" (3 characters) and "100" (3 characters) tie on character count,
    // but a minus sign renders narrower than a digit: reserving by character
    // count alone, rather than stacking both actual strings, could come up short.
    const { container } = render(<NumberTicker value={100} startValue={-99} />)
    const sizers = container.querySelectorAll(".invisible")
    expect([...sizers].map((sizer) => sizer.textContent)).toEqual(["-99", "100"])
  })

  it("forwards a consumer ref to the host alongside its own internal one", () => {
    const outerRef = { current: null as HTMLSpanElement | null }
    render(<NumberTicker value={100} ref={outerRef} />)
    expect(outerRef.current).toHaveAttribute("data-slot", "number-ticker")
  })

  it("does not animate until the host scrolls into view", () => {
    const { container } = render(<NumberTicker value={100} />)
    const visible = container.querySelector('[data-slot="number-ticker-value"]')!
    expect(visible.textContent?.trim()).toBe("0")
    expect(FakeIntersectionObserver.instances).toHaveLength(1)
  })

  it("counts up once the host intersects, reaching the final value", async () => {
    vi.useFakeTimers()
    const { container } = render(<NumberTicker value={100} />)
    const host = container.querySelector('[data-slot="number-ticker"]')!
    const visible = container.querySelector('[data-slot="number-ticker-value"]')!
    const observer = FakeIntersectionObserver.instances[0]!

    act(() => observer.fire(host, true, 1))
    act(() => {
      vi.advanceTimersByTime(1200)
    })
    expect(visible.textContent?.trim()).toBe("100")
  })

  it("disconnects the observer once it starts counting, instead of firing again", () => {
    vi.useFakeTimers()
    const { container } = render(<NumberTicker value={100} />)
    const host = container.querySelector('[data-slot="number-ticker"]')!
    const observer = FakeIntersectionObserver.instances[0]!

    act(() => observer.fire(host, true, 1))
    expect(observer.disconnected).toBe(true)
  })

  it("reads its duration from --motion-slow on the host, rather than a fixed number", () => {
    vi.useFakeTimers()
    const { container } = render(
      <NumberTicker value={100} style={{ "--motion-slow": "10ms" } as React.CSSProperties} />,
    )
    const host = container.querySelector('[data-slot="number-ticker"]')!
    const visible = container.querySelector('[data-slot="number-ticker-value"]')!
    const observer = FakeIntersectionObserver.instances[0]!

    act(() => observer.fire(host, true, 1))
    act(() => {
      vi.advanceTimersByTime(80)
    })
    expect(visible.textContent?.trim()).toBe("100")
  })

  it("skips straight to the final value when the OS prefers reduced motion", () => {
    stubMatchMedia(true)
    vi.useFakeTimers()
    const { container } = render(<NumberTicker value={100} />)
    const host = container.querySelector('[data-slot="number-ticker"]')!
    const visible = container.querySelector('[data-slot="number-ticker-value"]')!
    const observer = FakeIntersectionObserver.instances[0]!

    act(() => observer.fire(host, true, 1))
    act(() => {
      vi.advanceTimersByTime(16)
    })
    expect(visible.textContent?.trim()).toBe("100")
  })

  it("skips straight to the final value under data-motion=reduced", () => {
    stubMatchMedia(false)
    vi.useFakeTimers()
    const { container } = render(
      <div data-motion="reduced">
        <NumberTicker value={100} />
      </div>,
    )
    const host = container.querySelector('[data-slot="number-ticker"]')!
    const visible = container.querySelector('[data-slot="number-ticker-value"]')!
    const observer = FakeIntersectionObserver.instances[0]!

    act(() => observer.fire(host, true, 1))
    act(() => {
      vi.advanceTimersByTime(16)
    })
    expect(visible.textContent?.trim()).toBe("100")
  })

  it("snaps to the final value if reduced motion is toggled on mid-count, not only checked at the start", () => {
    const motion = stubMatchMedia(false)
    vi.useFakeTimers()
    const { container } = render(<NumberTicker value={100} />)
    const host = container.querySelector('[data-slot="number-ticker"]')!
    const visible = container.querySelector('[data-slot="number-ticker-value"]')!
    const observer = FakeIntersectionObserver.instances[0]!

    act(() => observer.fire(host, true, 1))
    act(() => {
      vi.advanceTimersByTime(16)
    })
    const midCount = Number.parseInt(visible.textContent ?? "0", 10)
    expect(midCount).toBeGreaterThan(0)
    expect(midCount).toBeLessThan(100)

    motion.setMatches(true)
    act(() => {
      vi.advanceTimersByTime(16)
    })
    expect(visible.textContent?.trim()).toBe("100")
  })

  it("cancels its pending frame and disconnects its observer on unmount", () => {
    vi.useFakeTimers()
    const cancelSpy = vi.spyOn(globalThis, "cancelAnimationFrame")
    const { container, unmount } = render(<NumberTicker value={100} />)
    const host = container.querySelector('[data-slot="number-ticker"]')!
    const observer = FakeIntersectionObserver.instances[0]!

    act(() => observer.fire(host, true, 1))
    unmount()

    expect(cancelSpy).toHaveBeenCalled()
  })

  it("settles immediately when --motion-slow is explicitly zero, instead of falling back to a default", () => {
    vi.useFakeTimers()
    const { container } = render(
      <NumberTicker value={100} style={{ "--motion-slow": "0ms" } as React.CSSProperties} />,
    )
    const host = container.querySelector('[data-slot="number-ticker"]')!
    const visible = container.querySelector('[data-slot="number-ticker-value"]')!
    const observer = FakeIntersectionObserver.instances[0]!

    act(() => observer.fire(host, true, 1))
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(visible.textContent?.trim()).toBe("100")
  })

  it("does not animate at all when value equals startValue", () => {
    vi.useFakeTimers()
    const { container } = render(<NumberTicker value={5} startValue={5} />)
    const visible = container.querySelector('[data-slot="number-ticker-value"]')!
    expect(visible.textContent?.trim()).toBe("5")
    expect(FakeIntersectionObserver.instances).toHaveLength(0)
  })
})
