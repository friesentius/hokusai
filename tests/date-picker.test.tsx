import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { DatePicker } from "@/components/ui/date-picker"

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
})
