import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { StreamingText } from "@/components/ui/streaming-text"

describe("StreamingText", () => {
  it("renders the text it is given", () => {
    const { container } = render(<StreamingText text="Hello" />)
    expect(container.querySelector('[data-slot="streaming-text"]')).toHaveTextContent("Hello")
  })

  it("renders one grapheme per inline-block span, not split by UTF-16 code unit", () => {
    const { container } = render(<StreamingText text="aé🎉" />)
    const spans = [...container.querySelectorAll('[data-slot="streaming-text"] > span')]
    expect(spans.map((span) => span.textContent)).toEqual(["a", "é", "🎉"])
  })

  it("does not animate a whitespace grapheme", () => {
    const { container } = render(<StreamingText text="a b" />)
    const spans = [...container.querySelectorAll('[data-slot="streaming-text"] > span')]
    expect(spans).toHaveLength(3)
    expect(spans[1]!.className).toBe("")
  })

  it("continues an appended value from where it left off, without re-keying earlier graphemes", () => {
    const { container, rerender } = render(<StreamingText text="Hel" />)
    const before = [...container.querySelectorAll('[data-slot="streaming-text"] > span')]
    expect(before.map((span) => span.textContent)).toEqual(["H", "e", "l"])

    rerender(<StreamingText text="Hello" />)
    const after = [...container.querySelectorAll('[data-slot="streaming-text"] > span')]
    expect(after.map((span) => span.textContent)).toEqual(["H", "e", "l", "l", "o"])

    // The first three spans are the exact same DOM nodes as before the append.
    for (const [index, span] of before.entries()) {
      expect(after[index]).toBe(span)
    }
  })

  it("gives each newly appended grapheme a delay relative to the appended tail, not the full length", () => {
    const long = "x".repeat(50)
    const { container, rerender } = render(<StreamingText text={long} />)
    rerender(<StreamingText text={`${long}yz`} />)
    const spans = [
      ...container.querySelectorAll<HTMLElement>('[data-slot="streaming-text"] > span'),
    ]
    const last = spans.at(-1)!
    expect(last.style.animationDelay).toBe("calc(var(--motion-fast) * 1)")
  })

  it("restarts the reveal when the new value does not extend the old one", () => {
    const { container, rerender } = render(<StreamingText text="Hello" />)
    rerender(<StreamingText text="Goodbye" />)
    const spans = [...container.querySelectorAll('[data-slot="streaming-text"] > span')]
    expect(spans.map((span) => span.textContent)).toEqual(["G", "o", "o", "d", "b", "y", "e"])
  })

  it("marks its container as a polite, non-atomic live region", () => {
    const { container } = render(<StreamingText text="Hi" />)
    const host = container.querySelector('[data-slot="streaming-text"]')!
    expect(host).toHaveAttribute("aria-live", "polite")
    expect(host).toHaveAttribute("aria-atomic", "false")
  })
})
