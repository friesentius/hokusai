import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { TextAnimate } from "@/components/ui/text-animate"

describe("TextAnimate", () => {
  it("renders the full text, preserving spacing", () => {
    render(<TextAnimate data-testid="text-animate">Ship something beautiful</TextAnimate>)
    expect(screen.getByTestId("text-animate")).toHaveTextContent("Ship something beautiful")
  })

  it("delays each word by one fast step per word, not per token", () => {
    render(<TextAnimate>{"  Ship   something beautiful"}</TextAnimate>)
    expect(screen.getByText("Ship").style.animationDelay).toBe("calc(var(--motion-fast) * 0)")
    expect(screen.getByText("something").style.animationDelay).toBe("calc(var(--motion-fast) * 1)")
    expect(screen.getByText("beautiful").style.animationDelay).toBe("calc(var(--motion-fast) * 2)")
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
