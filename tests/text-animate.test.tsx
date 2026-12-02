import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { TextAnimate } from "@/components/ui/text-animate"

describe("TextAnimate", () => {
  it("renders the full text, preserving spacing", () => {
    render(<TextAnimate data-testid="text-animate">Ship something beautiful</TextAnimate>)
    expect(screen.getByTestId("text-animate")).toHaveTextContent("Ship something beautiful")
  })

  it("wraps each word in its own staggered rise animation", () => {
    render(<TextAnimate>Ship something</TextAnimate>)
    const first = screen.getByText("Ship")
    const second = screen.getByText("something")
    expect(first).toHaveClass(
      "animate-[hokusai-text-animate-rise_calc(var(--motion-base)*1)_var(--motion-ease-enter)_both]",
    )
    expect(first.style.animationDelay).toBe("calc(var(--motion-fast) * 0)")
    expect(second.style.animationDelay).toBe("calc(var(--motion-fast) * 2)")
  })

  it("skips straight to the finished state under reduced motion", () => {
    render(<TextAnimate>Ship something</TextAnimate>)
    const word = screen.getByText("Ship")
    expect(word).toHaveClass("in-data-[motion=reduced]:animate-none", "motion-reduce:animate-none")
  })

  it("takes a custom className", () => {
    render(
      <TextAnimate data-testid="text-animate" className="custom">
        Ship something
      </TextAnimate>,
    )
    expect(screen.getByTestId("text-animate")).toHaveClass("custom")
  })
})
