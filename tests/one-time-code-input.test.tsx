import { render } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import {
  OneTimeCodeInput,
  OneTimeCodeInputSeparator,
  OneTimeCodeInputSlot,
} from "@/components/ui/one-time-code-input"

describe("OneTimeCodeInput", () => {
  it("renders one slot per digit of length", () => {
    render(
      <OneTimeCodeInput length={4} aria-label="One-time code">
        <OneTimeCodeInputSlot />
        <OneTimeCodeInputSlot />
        <OneTimeCodeInputSlot />
        <OneTimeCodeInputSlot />
      </OneTimeCodeInput>,
    )
    expect(document.querySelectorAll("[data-slot=one-time-code-input-slot]")).toHaveLength(4)
  })

  it("moves to the next slot as each digit is typed, and completes", async () => {
    const user = userEvent.setup()
    const onValueComplete = vi.fn()
    render(
      <OneTimeCodeInput length={3} aria-label="One-time code" onValueComplete={onValueComplete}>
        <OneTimeCodeInputSlot />
        <OneTimeCodeInputSlot />
        <OneTimeCodeInputSlot />
      </OneTimeCodeInput>,
    )
    const slots = document.querySelectorAll<HTMLInputElement>(
      "[data-slot=one-time-code-input-slot]",
    )
    await user.click(slots[0]!)
    await user.keyboard("123")
    expect(onValueComplete).toHaveBeenCalledWith("123", expect.anything())
  })

  it("renders a separator between groups", () => {
    render(
      <OneTimeCodeInput length={2} aria-label="One-time code">
        <OneTimeCodeInputSlot />
        <OneTimeCodeInputSeparator />
        <OneTimeCodeInputSlot />
      </OneTimeCodeInput>,
    )
    expect(document.querySelector("[data-slot=one-time-code-input-separator]")).toHaveAttribute(
      "role",
      "separator",
    )
  })
})
