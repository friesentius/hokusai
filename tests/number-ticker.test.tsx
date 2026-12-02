import { act, render, screen } from "@testing-library/react"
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
    render(<NumberTicker value={2847} />)
    expect(screen.getByText("2,847")).toBeInTheDocument()
  })

  it("formats decimal places with the requested precision", () => {
    render(<NumberTicker value={98.6} decimalPlaces={1} />)
    expect(screen.getByText("98.6")).toBeInTheDocument()
  })

  it("does not animate until the host scrolls into view", () => {
    const { container } = render(<NumberTicker value={100} />)
    const visible = container.querySelector("[aria-hidden]")!
    expect(visible.textContent?.trim()).toBe("0")
    expect(FakeIntersectionObserver.instances).toHaveLength(1)
  })

  it("counts up once the host intersects, reaching the final value", async () => {
    vi.useFakeTimers()
    const { container } = render(<NumberTicker value={100} />)
    const host = container.querySelector('[data-slot="number-ticker"]')!
    const visible = container.querySelector("[aria-hidden]")!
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
    const visible = container.querySelector("[aria-hidden]")!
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
    const visible = container.querySelector("[aria-hidden]")!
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
    const visible = container.querySelector("[aria-hidden]")!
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
    const visible = container.querySelector("[aria-hidden]")!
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

  it("does not animate at all when value equals startValue", () => {
    vi.useFakeTimers()
    const { container } = render(<NumberTicker value={5} startValue={5} />)
    const visible = container.querySelector("[aria-hidden]")!
    expect(visible.textContent?.trim()).toBe("5")
    expect(FakeIntersectionObserver.instances).toHaveLength(0)
  })
})
