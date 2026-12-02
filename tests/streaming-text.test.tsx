import { act, render } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { StreamingText } from "@/components/ui/streaming-text"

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

function spans(container: HTMLElement) {
  return [...container.querySelectorAll('[data-slot="streaming-text"] > [aria-hidden] > span')]
}

function opacities(container: HTMLElement) {
  return spans(container).map((span) => (span as HTMLElement).style.opacity)
}

describe("StreamingText", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it("always exposes the complete, current text to assistive tech", () => {
    const { container } = render(<StreamingText text="Hello" />)
    expect(container.querySelector(".sr-only")).toHaveTextContent("Hello")
  })

  it("does not set its own aria-live region, leaving that to whatever contains it", () => {
    const { container } = render(<StreamingText text="Hello" />)
    const host = container.querySelector('[data-slot="streaming-text"]')!
    expect(host).not.toHaveAttribute("aria-live")
  })

  it("renders one span per grapheme, not split by UTF-16 code unit", () => {
    const { container } = render(<StreamingText text="aé🎉" />)
    expect(spans(container).map((span) => span.textContent)).toEqual(["a", "é", "🎉"])
  })

  it("every grapheme is a plain inline span, not inline-block, so shaping and wrapping stay intact", () => {
    const { container } = render(<StreamingText text="ab" />)
    for (const span of spans(container)) {
      expect(span.className).not.toMatch(/inline-block/)
    }
  })

  it("reveals graphemes in order over time, not all at once", () => {
    const { container } = render(<StreamingText text="abcdef" />)
    act(() => {
      vi.advanceTimersByTime(1)
    })
    const after = opacities(container)
    const firstHiddenIndex = after.indexOf("0")
    const lastVisibleIndex = after.lastIndexOf("1")
    expect(firstHiddenIndex).toBeGreaterThan(-1)
    expect(lastVisibleIndex).toBeLessThan(firstHiddenIndex)
  })

  it("eventually reveals every grapheme", () => {
    const { container } = render(<StreamingText text="abcdef" />)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(opacities(container)).toEqual(["1", "1", "1", "1", "1", "1"])
  })

  it("continues an appended value from where it left off, without re-keying earlier graphemes", () => {
    const { container, rerender } = render(<StreamingText text="Hel" />)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    const before = spans(container)
    expect(before.map((span) => span.textContent)).toEqual(["H", "e", "l"])

    rerender(<StreamingText text="Hello" />)
    const after = spans(container)
    expect(after.map((span) => span.textContent)).toEqual(["H", "e", "l", "l", "o"])
    for (const [index, span] of before.entries()) {
      expect(after[index]).toBe(span)
    }
    // The three already-revealed graphemes stay revealed; the two new ones start hidden.
    expect(opacities(container)).toEqual(["1", "1", "1", "0", "0"])
  })

  it("restarts the reveal when the new value does not extend the old one", () => {
    const { container, rerender } = render(<StreamingText text="Hello" />)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    rerender(<StreamingText text="Goodbye" />)
    expect(spans(container).map((span) => span.textContent)).toEqual([
      "G",
      "o",
      "o",
      "d",
      "b",
      "y",
      "e",
    ])
    expect(opacities(container).every((opacity) => opacity === "0")).toBe(true)
  })

  it("catches up a large backlog within a bounded number of steps, rather than one grapheme per tick", () => {
    const { container } = render(<StreamingText text={"x".repeat(500)} />)
    act(() => {
      vi.advanceTimersByTime(12 * 400)
    })
    expect(opacities(container).every((opacity) => opacity === "1")).toBe(true)
  })

  it("reads its pace from --motion-fast on the host, rather than a fixed number", () => {
    const { container } = render(
      <StreamingText text="abcdef" style={{ "--motion-fast": "10ms" } as React.CSSProperties} />,
    )
    act(() => {
      vi.advanceTimersByTime(80)
    })
    expect(opacities(container).every((opacity) => opacity === "1")).toBe(true)
  })

  it("skips straight to fully revealed when the OS prefers reduced motion", () => {
    stubMatchMedia(true)
    const { container } = render(<StreamingText text="abcdef" />)
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(opacities(container).every((opacity) => opacity === "1")).toBe(true)
  })

  it("skips straight to fully revealed under data-motion=reduced", () => {
    stubMatchMedia(false)
    const { container } = render(
      <div data-motion="reduced">
        <StreamingText text="abcdef" />
      </div>,
    )
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(opacities(container).every((opacity) => opacity === "1")).toBe(true)
  })

  it("snaps to fully revealed if reduced motion is toggled on mid-stream, not only checked at the start", () => {
    const motion = stubMatchMedia(false)
    const { container } = render(<StreamingText text={"x".repeat(50)} />)
    act(() => {
      vi.advanceTimersByTime(130)
    })
    const midOpacities = opacities(container)
    expect(midOpacities.some((opacity) => opacity === "0")).toBe(true)
    expect(midOpacities.some((opacity) => opacity === "1")).toBe(true)

    motion.setMatches(true)
    act(() => {
      vi.advanceTimersByTime(130)
    })
    expect(opacities(container).every((opacity) => opacity === "1")).toBe(true)
  })

  it("cancels its pending timer on unmount", () => {
    const clearSpy = vi.spyOn(window, "clearTimeout")
    const { unmount } = render(<StreamingText text="abcdef" />)
    unmount()
    expect(clearSpy).toHaveBeenCalled()
  })

  it("forwards a consumer ref to the host alongside its own internal one", () => {
    const outerRef = { current: null as HTMLSpanElement | null }
    render(<StreamingText text="Hi" ref={outerRef} />)
    expect(outerRef.current).toHaveAttribute("data-slot", "streaming-text")
  })
})
