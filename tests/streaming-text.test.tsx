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

  it("does not let the hidden assistive-tech copy duplicate into a text selection", () => {
    const { container } = render(<StreamingText text="Hello" />)
    expect(container.querySelector(".sr-only")).toHaveClass("select-none")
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
    // The three already-revealed graphemes stay revealed regardless of how
    // far the newly-woken loop has already gotten through the new tail.
    expect(opacities(container).slice(0, 3)).toEqual(["1", "1", "1"])
  })

  it("treats a combining mark merging into the last already-revealed grapheme as an append, not a restart", () => {
    // "e" alone is one grapheme; appending a combining acute accent merges it
    // with the next character into a single cluster ("é" reads as one
    // grapheme), changing how the shared prefix itself segments.
    const { container, rerender } = render(<StreamingText text="caf" />)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(opacities(container)).toEqual(["1", "1", "1"])

    rerender(<StreamingText text={"caf́e"} />)
    // Still an append (startsWith("caf")): already-revealed graphemes stay revealed.
    expect(opacities(container).slice(0, 2)).toEqual(["1", "1"])
  })

  it("treats an emoji gaining a skin-tone modifier as an append, not a restart", () => {
    const { container, rerender } = render(<StreamingText text="Hi 👍" />)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    const revealedBefore = opacities(container).filter((o) => o === "1").length
    expect(revealedBefore).toBeGreaterThan(0)

    rerender(<StreamingText text={"Hi 👍🏽"} />)
    const after = opacities(container)
    expect(after.slice(0, revealedBefore)).toEqual(Array(revealedBefore).fill("1"))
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
    // A fresh countdown, not the old message's completed state leaking over:
    // at most the loop's immediate wake-up step has landed, never the whole word.
    const revealed = opacities(container).filter((opacity) => opacity === "1").length
    expect(revealed).toBeLessThanOrEqual(1)
  })

  it("remounts the animated layer on a restart, rather than fading the new text out of an old node", () => {
    const { container, rerender } = render(<StreamingText text="Hello" />)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    const before = spans(container)
    rerender(<StreamingText text="Goodbye" />)
    const after = spans(container)
    expect(after.every((span) => !before.includes(span))).toBe(true)
  })

  it("catches up a large backlog within a bounded number of ticks, rather than one grapheme per tick", () => {
    const { container } = render(<StreamingText text={"x".repeat(500)} />)
    act(() => {
      // 12 ticks is the bound; allow a couple extra for scheduling slack.
      vi.advanceTimersByTime(14 * 30)
    })
    expect(opacities(container).every((opacity) => opacity === "1")).toBe(true)
  })

  it("keeps the per-tick step roughly constant under a sustained fast arrival rate, not an uneven, bursty catch-up", () => {
    const { container, rerender } = render(<StreamingText text="" />)
    let current = ""
    const deltas: number[] = []
    let prevRevealed = 0
    for (let i = 0; i < 24; i++) {
      current += "x".repeat(6)
      rerender(<StreamingText text={current} />)
      act(() => {
        vi.advanceTimersByTime(30)
      })
      const revealed = opacities(container).filter((opacity) => opacity === "1").length
      deltas.push(revealed - prevRevealed)
      prevRevealed = revealed
    }
    // Once settled into steady state (the back half), every step should be
    // close to the arrival rate (6/tick) rather than swinging between a
    // trickle and a big dump, the shape a countdown shared across many
    // small bursts produces.
    const steadyState = deltas.slice(-8)
    for (const delta of steadyState) {
      expect(delta).toBeGreaterThanOrEqual(3)
      expect(delta).toBeLessThanOrEqual(8)
    }
  })

  it("derives its tick period from --motion-fast, so the preset builder's own Fast slider changes the pace", () => {
    // --motion-fast: 4ms gives a 1ms tick period; 12 ticks bounds the catch-up.
    const { container } = render(
      <StreamingText text="abcdef" style={{ "--motion-fast": "4ms" } as React.CSSProperties} />,
    )
    act(() => {
      vi.advanceTimersByTime(14)
    })
    expect(opacities(container).every((opacity) => opacity === "1")).toBe(true)
  })

  it("reveals on arrival when --motion-fast is explicitly zero, instead of falling back to a default", () => {
    const { container } = render(
      <StreamingText text="abcdef" style={{ "--motion-fast": "0ms" } as React.CSSProperties} />,
    )
    act(() => {
      vi.advanceTimersByTime(5)
    })
    expect(opacities(container).every((opacity) => opacity === "1")).toBe(true)
  })

  it("keeps the backlog small during an ordinary trickle of small appends, rather than pinning a fixed lag", () => {
    const { container, rerender } = render(<StreamingText text="a" />)
    let current = "a"
    for (let i = 0; i < 30; i++) {
      act(() => {
        vi.advanceTimersByTime(90)
      })
      current += "a"
      rerender(<StreamingText text={current} />)
    }
    act(() => {
      vi.advanceTimersByTime(90)
    })
    const opac = opacities(container)
    const unrevealed = opac.filter((o) => o !== "1").length
    expect(unrevealed).toBeLessThanOrEqual(3)
  })

  it("skips straight to fully revealed when the OS prefers reduced motion", () => {
    stubMatchMedia(true)
    const { container } = render(<StreamingText text="abcdef" />)
    act(() => {
      vi.advanceTimersByTime(30)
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
      vi.advanceTimersByTime(30)
    })
    expect(opacities(container).every((opacity) => opacity === "1")).toBe(true)
  })

  it("snaps to fully revealed if reduced motion is toggled on mid-stream, not only checked at the start", () => {
    const motion = stubMatchMedia(false)
    const { container } = render(<StreamingText text={"x".repeat(50)} />)
    act(() => {
      vi.advanceTimersByTime(60)
    })
    const midOpacities = opacities(container)
    expect(midOpacities.some((opacity) => opacity === "0")).toBe(true)
    expect(midOpacities.some((opacity) => opacity === "1")).toBe(true)

    motion.setMatches(true)
    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(opacities(container).every((opacity) => opacity === "1")).toBe(true)
  })

  it("stops its timer once fully revealed, instead of polling forever", () => {
    render(<StreamingText text="abcdef" />)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(vi.getTimerCount()).toBe(0)
  })

  it("revives its timer when an append arrives after settling", () => {
    const { rerender } = render(<StreamingText text="Hello" />)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(vi.getTimerCount()).toBe(0)
    rerender(<StreamingText text="Hello there" />)
    expect(vi.getTimerCount()).toBeGreaterThan(0)
  })

  it("cancels its pending timer on unmount", () => {
    const clearSpy = vi.spyOn(window, "clearTimeout")
    const { unmount } = render(<StreamingText text={"x".repeat(50)} />)
    unmount()
    expect(clearSpy).toHaveBeenCalled()
  })

  it("forwards a consumer ref to the host alongside its own internal one", () => {
    const outerRef = { current: null as HTMLSpanElement | null }
    render(<StreamingText text="Hi" ref={outerRef} />)
    expect(outerRef.current).toHaveAttribute("data-slot", "streaming-text")
  })
})
