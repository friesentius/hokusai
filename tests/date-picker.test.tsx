import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"

import { DatePicker } from "@/components/ui/date-picker"

function ClearablePicker() {
  const [date, setDate] = useState<Date | undefined>(undefined)
  return (
    <>
      <DatePicker
        name="delivery"
        placeholder="Delivery date"
        value={date}
        onValueChange={setDate}
      />
      <button type="button" onClick={() => setDate(undefined)}>
        Clear
      </button>
    </>
  )
}

describe("DatePicker", () => {
  it("shows the placeholder, then the picked date, and closes on a pick", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DatePicker placeholder="Delivery date" onValueChange={onValueChange} />)
    const trigger = screen.getByRole("button", { name: "Delivery date" })
    await user.click(trigger)
    const dialog = await screen.findByRole("dialog")
    const day = dialog.querySelector<HTMLButtonElement>("button[tabindex='0']")
    expect(day).not.toBeNull()
    await user.click(day!)
    expect(onValueChange).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    const picked: Date = onValueChange.mock.calls[0]![0]
    expect(trigger).toHaveTextContent(picked.getDate().toString())
  })

  it("carries the value into a hidden input as YYYY-MM-DD when named", () => {
    render(<DatePicker name="delivery" defaultValue={new Date(2026, 2, 5)} />)
    const input = document.querySelector<HTMLInputElement>("input[type=hidden][name=delivery]")
    expect(input).toHaveValue("2026-03-05")
  })

  it("disables the trigger and the hidden input when disabled", () => {
    render(<DatePicker name="delivery" placeholder="Delivery date" disabled />)
    expect(screen.getByRole("button", { name: "Delivery date" })).toBeDisabled()
    expect(
      document.querySelector<HTMLInputElement>("input[type=hidden][name=delivery]"),
    ).toBeDisabled()
  })

  it("clears when a controlled value goes back to undefined after a pick", async () => {
    const user = userEvent.setup()
    render(<ClearablePicker />)
    await user.click(screen.getByRole("button", { name: "Delivery date" }))
    const dialog = await screen.findByRole("dialog")
    await user.click(dialog.querySelector<HTMLButtonElement>("button[tabindex='0']")!)
    const input = document.querySelector<HTMLInputElement>("input[type=hidden][name=delivery]")!
    expect(input.value).not.toBe("")
    await user.click(screen.getByRole("button", { name: "Clear" }))
    expect(screen.getByRole("button", { name: "Delivery date" })).toBeInTheDocument()
    expect(input).toHaveValue("")
  })

  it("keeps the chosen date in the trigger's name when given an aria-label", () => {
    render(<DatePicker aria-label="Proof due" defaultValue={new Date(2026, 2, 5)} />)
    expect(screen.getByRole("button", { name: "Proof due March 5, 2026" })).toBeInTheDocument()
  })

  it("slides its calendar's month change when monthMotion is animated", async () => {
    const user = userEvent.setup()
    render(<DatePicker monthMotion="animated" defaultValue={new Date(2026, 2, 5)} />)
    await user.click(screen.getByRole("button", { name: "March 5, 2026" }))
    const dialog = await screen.findByRole("dialog")
    const body = dialog.querySelector("tbody")!
    const offsets: string[] = []
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        const match = /translate:\s*([^;]+)/.exec(record.oldValue ?? "")
        if (match?.[1]) offsets.push(match[1])
      }
    })
    observer.observe(body, {
      attributes: true,
      attributeFilter: ["style"],
      attributeOldValue: true,
    })
    await user.click(screen.getByRole("button", { name: "Next month" }))
    observer.disconnect()
    expect(offsets).toContain("calc(var(--motion-distance) * 4) 0")
  })
})
