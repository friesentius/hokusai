import { DirectionProvider } from "@base-ui/react/direction-provider"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState, type CSSProperties } from "react"
import { describe, expect, it, vi } from "vitest"

import { Calendar } from "@/components/ui/calendar"

/**
 * Where the days enter from on each slide started while `change` runs, read from the first
 * keyframe of each animation the days' body starts. jsdom has no Web Animations, so the
 * browser's animate() is stood in for, each slide finishing before the next change.
 */
async function slidesWhile(change: () => Promise<unknown>) {
  const seen: string[] = []
  HTMLElement.prototype.animate = function (this: HTMLElement, keyframes: Keyframe[]) {
    if (this.tagName === "TBODY") seen.push(String(keyframes[0]?.translate))
    return { playState: "finished", cancel() {} } as unknown as Animation
  }
  try {
    await change()
    await new Promise((resolve) => setTimeout(resolve))
  } finally {
    delete (HTMLElement.prototype as { animate?: unknown }).animate
  }
  return seen
}

function ClearableCalendar() {
  const [date, setDate] = useState<Date | undefined>(undefined)
  return (
    <>
      <Calendar defaultMonth={new Date(2026, 2, 1)} value={date} onValueChange={setDate} />
      <button type="button" onClick={() => setDate(undefined)}>
        Clear
      </button>
    </>
  )
}

const marchFifth = () => screen.getByRole("button", { name: /March 5, 2026$/ }).parentElement

const next = () => userEvent.click(screen.getByRole("button", { name: "Next month" }))
const previous = () => userEvent.click(screen.getByRole("button", { name: "Previous month" }))

describe("Calendar", () => {
  it("renders a labelled grid of six weeks for the shown month", () => {
    render(<Calendar defaultMonth={new Date(2026, 2, 1)} locale="en-US" />)
    const grid = screen.getByRole("grid", { name: "March 2026" })
    expect(grid.querySelectorAll("tbody tr")).toHaveLength(6)
    expect(screen.getByRole("button", { name: /March 15, 2026$/ })).toBeInTheDocument()
  })

  it("selects a date on click and reports it", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Calendar defaultMonth={new Date(2026, 2, 1)} locale="en-US" onValueChange={onValueChange} />,
    )
    await user.click(screen.getByRole("button", { name: /March 15, 2026$/ }))
    expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 2, 15))
    expect(screen.getByRole("button", { name: /March 15, 2026$/ }).parentElement).toHaveAttribute(
      "aria-selected",
      "true",
    )
  })

  it("keeps exactly one day at tabIndex 0, starting from the selected date", () => {
    render(<Calendar defaultMonth={new Date(2026, 2, 1)} defaultValue={new Date(2026, 2, 15)} />)
    const focusable = screen
      .getAllByRole("button")
      .filter((button) => button.getAttribute("tabindex") === "0")
    expect(focusable).toHaveLength(1)
    expect(focusable[0]).toHaveAccessibleName(/March 15, 2026$/)
  })

  it("crosses a month boundary on ArrowRight and refocuses the new day", async () => {
    const user = userEvent.setup()
    render(<Calendar defaultMonth={new Date(2026, 2, 1)} defaultValue={new Date(2026, 2, 31)} />)
    screen.getByRole("button", { name: /March 31, 2026$/ }).focus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("grid", { name: "April 2026" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /April 1, 2026$/ })).toHaveFocus()
  })

  it("clamps Page Down from the 31st to the last day of a shorter month", async () => {
    const user = userEvent.setup()
    render(<Calendar defaultMonth={new Date(2025, 0, 1)} defaultValue={new Date(2025, 0, 31)} />)
    screen.getByRole("button", { name: /January 31, 2025$/ }).focus()
    await user.keyboard("{PageDown}")
    expect(screen.getByRole("grid", { name: "February 2025" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /February 28, 2025$/ })).toHaveFocus()
  })

  it("marks a date before min as disabled and does not select it on click", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Calendar
        defaultMonth={new Date(2026, 2, 1)}
        min={new Date(2026, 2, 10)}
        onValueChange={onValueChange}
      />,
    )
    const early = screen.getByRole("button", { name: /March 5, 2026$/ })
    expect(early).toHaveAttribute("aria-disabled", "true")
    await user.click(early)
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it("still has exactly one tabbable day when the shown month holds neither the focused nor the selected day", () => {
    render(<Calendar defaultMonth={new Date(2026, 2, 1)} defaultValue={new Date(2026, 0, 20)} />)
    const focusable = screen
      .getAllByRole("button")
      .filter((button) => button.getAttribute("tabindex") === "0")
    expect(focusable).toHaveLength(1)
    expect(focusable[0]).toHaveAccessibleName(/March 1, 2026$/)
  })

  it("keeps Page Down from walking past max", async () => {
    const user = userEvent.setup()
    render(
      <Calendar
        defaultMonth={new Date(2026, 2, 1)}
        defaultValue={new Date(2026, 2, 20)}
        max={new Date(2026, 2, 25)}
      />,
    )
    screen.getByRole("button", { name: /March 20, 2026$/ }).focus()
    await user.keyboard("{PageDown}")
    expect(screen.getByRole("grid", { name: "March 2026" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /March 25, 2026$/ })).toHaveFocus()
  })

  it("disables every day and the month navigation when disabled", () => {
    render(
      <Calendar
        defaultMonth={new Date(2026, 2, 1)}
        defaultValue={new Date(2026, 2, 15)}
        disabled
      />,
    )
    expect(screen.getByRole("button", { name: /March 15, 2026$/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    )
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled()
    const focusable = screen
      .getAllByRole("button")
      .filter((button) => button.getAttribute("tabindex") === "0")
    expect(focusable).toHaveLength(0)
  })

  it("flips ArrowLeft and ArrowRight under RTL", async () => {
    const user = userEvent.setup()
    render(
      <DirectionProvider direction="rtl">
        <Calendar defaultMonth={new Date(2026, 2, 1)} defaultValue={new Date(2026, 2, 15)} />
      </DirectionProvider>,
    )
    screen.getByRole("button", { name: /March 15, 2026$/ }).focus()
    await user.keyboard("{ArrowLeft}")
    expect(screen.getByRole("button", { name: /March 16, 2026$/ })).toHaveFocus()
  })

  it("clears the selected day when a controlled value goes back to undefined after a pick", async () => {
    const user = userEvent.setup()
    render(<ClearableCalendar />)
    await user.click(screen.getByRole("button", { name: /March 5, 2026$/ }))
    expect(marchFifth()).toHaveAttribute("aria-selected", "true")
    await user.click(screen.getByRole("button", { name: "Clear" }))
    expect(marchFifth()).toHaveAttribute("aria-selected", "false")
  })

  it("does not pull focus back into the grid after a keypress that could not move", async () => {
    const user = userEvent.setup()
    const first = new Date(2026, 2, 10)
    render(<Calendar defaultMonth={new Date(2026, 2, 1)} defaultValue={first} min={first} />)
    screen.getByRole("button", { name: /March 10, 2026$/ }).focus()
    await user.keyboard("{ArrowLeft}{ArrowLeft}")
    expect(screen.getByRole("button", { name: /March 10, 2026$/ })).toHaveFocus()
    await user.click(screen.getByRole("button", { name: "Next month" }))
    expect(screen.getByRole("grid", { name: "April 2026" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Next month" })).toHaveFocus()
  })
})

describe("Calendar month motion", () => {
  const march = new Date(2026, 2, 1)

  it("slides the days in from the inline end on a later month and the start on an earlier one", async () => {
    render(<Calendar monthMotion="animated" defaultMonth={march} />)
    expect(await slidesWhile(next)).toEqual(["calc(var(--motion-distance) * 4) 0"])
    expect(screen.getByRole("grid", { name: "April 2026" })).toBeInTheDocument()
    expect(await slidesWhile(previous)).toEqual(["calc(var(--motion-distance) * -4) 0"])
  })

  it("mirrors the slide under RTL", async () => {
    render(
      <DirectionProvider direction="rtl">
        <Calendar monthMotion="animated" defaultMonth={march} />
      </DirectionProvider>,
    )
    expect(await slidesWhile(next)).toEqual(["calc(var(--motion-distance) * -4) 0"])
    expect(await slidesWhile(previous)).toEqual(["calc(var(--motion-distance) * 4) 0"])
  })

  it("slides when the keyboard crosses a month and keeps focus on the new day", async () => {
    render(
      <Calendar monthMotion="animated" defaultMonth={march} defaultValue={new Date(2026, 2, 31)} />,
    )
    screen.getByRole("button", { name: /March 31, 2026$/ }).focus()
    const seen = await slidesWhile(() => userEvent.keyboard("{ArrowRight}"))
    expect(seen).toEqual(["calc(var(--motion-distance) * 4) 0"])
    expect(screen.getByRole("button", { name: /April 1, 2026$/ })).toHaveFocus()
    expect(await slidesWhile(() => userEvent.keyboard("{Shift>}{PageUp}{/Shift}"))).toEqual([
      "calc(var(--motion-distance) * -4) 0",
    ])
    expect(screen.getByRole("button", { name: /April 1, 2025$/ })).toHaveFocus()
  })

  it("swaps the month at once by default, when instant, and under reduced motion", async () => {
    const { unmount } = render(<Calendar defaultMonth={march} />)
    expect(await slidesWhile(next)).toEqual([])
    unmount()
    const instant = render(<Calendar monthMotion="instant" defaultMonth={march} />)
    expect(await slidesWhile(next)).toEqual([])
    instant.unmount()
    render(
      <div data-motion="reduced">
        <Calendar monthMotion="animated" defaultMonth={march} />
      </div>,
    )
    expect(await slidesWhile(next)).toEqual([])
    expect(screen.getByRole("grid", { name: "April 2026" })).toBeInTheDocument()
  })

  it("follows --calendar-month-motion when the calendar does not say", async () => {
    render(
      <div style={{ "--calendar-month-motion": "1" } as CSSProperties}>
        <Calendar defaultMonth={march} />
      </div>,
    )
    expect(await slidesWhile(next)).toHaveLength(1)
  })

  it("lets its own monthMotion win over --calendar-month-motion", async () => {
    render(
      <div style={{ "--calendar-month-motion": "1" } as CSSProperties}>
        <Calendar monthMotion="instant" defaultMonth={march} />
      </div>,
    )
    expect(await slidesWhile(next)).toEqual([])
  })

  it("slides vertically instead when monthMotionAxis is vertical, unmirrored under RTL", async () => {
    const ltr = render(
      <Calendar monthMotion="animated" monthMotionAxis="vertical" defaultMonth={march} />,
    )
    expect(await slidesWhile(next)).toEqual(["0 calc(var(--motion-distance) * 4)"])
    expect(await slidesWhile(previous)).toEqual(["0 calc(var(--motion-distance) * -4)"])
    ltr.unmount()

    const rtl = render(
      <DirectionProvider direction="rtl">
        <Calendar monthMotion="animated" monthMotionAxis="vertical" defaultMonth={march} />
      </DirectionProvider>,
    )
    expect(await slidesWhile(next)).toEqual(["0 calc(var(--motion-distance) * 4)"])
    expect(await slidesWhile(previous)).toEqual(["0 calc(var(--motion-distance) * -4)"])
    rtl.unmount()
  })

  it("follows --calendar-month-motion-axis when the calendar does not say", async () => {
    render(
      <div
        style={
          { "--calendar-month-motion": "1", "--calendar-month-motion-axis": "1" } as CSSProperties
        }
      >
        <Calendar defaultMonth={march} />
      </div>,
    )
    expect(await slidesWhile(next)).toEqual(["0 calc(var(--motion-distance) * 4)"])
  })

  it("lets its own monthMotionAxis win over --calendar-month-motion-axis", async () => {
    render(
      <div
        style={
          { "--calendar-month-motion": "1", "--calendar-month-motion-axis": "1" } as CSSProperties
        }
      >
        <Calendar monthMotionAxis="horizontal" defaultMonth={march} />
      </div>,
    )
    expect(await slidesWhile(next)).toEqual(["calc(var(--motion-distance) * 4) 0"])
  })
})
