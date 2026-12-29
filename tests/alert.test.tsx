import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"

import { Alert, AlertAction, AlertClose, AlertDescription, AlertTitle } from "@/components/ui/alert"

import { styleFor } from "./support/applied.ts"

const sources = ["registry/hokusai/ui/alert.tsx"]

function Controlled() {
  const [open, setOpen] = useState(true)
  return (
    <>
      <button type="button" onClick={() => setOpen((value) => !value)}>
        Toggle
      </button>
      <Alert open={open} onOpenChange={setOpen}>
        <AlertTitle>Stock low</AlertTitle>
      </Alert>
    </>
  )
}

describe("Alert", () => {
  it("announces an error at once and every other variant politely", () => {
    const { rerender } = render(
      <Alert variant="destructive">
        <AlertTitle>Proof 4 could not be sent</AlertTitle>
      </Alert>,
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Proof 4 could not be sent")
    for (const variant of ["info", "success", "warning"] as const) {
      rerender(
        <Alert variant={variant}>
          <AlertTitle>Saved</AlertTitle>
        </Alert>,
      )
      expect(screen.getByRole("status")).toHaveAttribute("data-variant", variant)
    }
  })

  it("marks its tone with a disc hidden from assistive technology", () => {
    render(
      <Alert variant="success">
        <AlertTitle>Imported 48 orders</AlertTitle>
      </Alert>,
    )
    const mark = screen.getByRole("status").querySelector("[data-slot=alert-mark]")!
    expect(mark).toHaveAttribute("aria-hidden", "true")
    expect(mark).toHaveClass("bg-success", "text-success-foreground")
    expect(mark.querySelector("svg")).not.toBeNull()
  })

  it.each([
    ["info", "var(--info)", "var(--info-foreground)"],
    ["success", "var(--success)", "var(--success-foreground)"],
    ["warning", "var(--warning)", "var(--warning-foreground)"],
    ["destructive", "var(--destructive)", "var(--destructive-foreground)"],
  ] as const)("fills the %s disc from its own tone", async (variant, fill, text) => {
    const style = await styleFor(sources)
    const { container } = render(
      <Alert variant={variant}>
        <AlertTitle>Proof 4</AlertTitle>
      </Alert>,
    )
    const mark = style(container.querySelector("[data-slot=alert-mark]")!)
    expect(mark["background-color"]).toBe(fill)
    expect(mark.color).toBe(text)
  })

  it("takes its own icon, or none", () => {
    const { rerender } = render(
      <Alert icon={<span data-testid="own" />}>
        <AlertTitle>New</AlertTitle>
      </Alert>,
    )
    expect(screen.getByTestId("own")).toBeInTheDocument()
    rerender(
      <Alert icon={null}>
        <AlertTitle>New</AlertTitle>
      </Alert>,
    )
    expect(screen.getByRole("status").querySelector("[data-slot=alert-mark]")).toBeNull()
  })

  it("draws its box and disc from tokens, with a destructive border for an error", async () => {
    const style = await styleFor(sources)
    render(
      <Alert variant="destructive">
        <AlertTitle>Failed</AlertTitle>
      </Alert>,
    )
    const alert = screen.getByRole("alert")
    expect(style(alert)["border-radius"]).toBe("var(--alert-radius, var(--radius))")
    expect(style(alert.querySelector("[data-slot=alert-mark]")!)["border-radius"]).toBe(
      "var(--badge-radius, calc(var(--radius) * 9999))",
    )
    expect(alert).toHaveClass("border-destructive/60", "bg-card")
  })

  it("lays the title, description and action out in order", () => {
    render(
      <Alert>
        <AlertTitle>Stock low</AlertTitle>
        <AlertDescription>420 sheets left.</AlertDescription>
        <AlertAction>
          <button type="button">Reorder</button>
        </AlertAction>
      </Alert>,
    )
    const slots = [...screen.getByRole("status").querySelectorAll("[data-slot]")].map((element) =>
      element.getAttribute("data-slot"),
    )
    expect(slots).toEqual(["alert-mark", "alert-title", "alert-description", "alert-action"])
  })

  it("dismisses with its close button and reports the change", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <Alert onOpenChange={onOpenChange}>
        <AlertTitle>Comments now carry over</AlertTitle>
        <AlertClose />
      </Alert>,
    )
    await user.click(screen.getByRole("button", { name: "Dismiss" }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(screen.queryByRole("status")).toBeNull()
  })

  it("names its close button with label", () => {
    render(
      <Alert>
        <AlertTitle>Saved</AlertTitle>
        <AlertClose label="Dismiss the saved notice" />
      </Alert>,
    )
    expect(screen.getByRole("button", { name: "Dismiss the saved notice" })).toBeInTheDocument()
  })

  it("never animates in on its first render, and enters on the rise pattern when opened later", async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    const first = screen.getByRole("status")
    expect(first).toHaveClass("motion-rise")
    expect(first).not.toHaveAttribute("data-starting-style")

    await user.click(screen.getByRole("button", { name: "Toggle" }))
    expect(screen.queryByRole("status")).toBeNull()

    vi.useFakeTimers({ toFake: ["requestAnimationFrame"] })
    try {
      act(() => screen.getByRole("button", { name: "Toggle" }).click())
      expect(screen.getByRole("status")).toHaveAttribute("data-starting-style")
      act(() => vi.advanceTimersToNextFrame())
      expect(screen.getByRole("status")).not.toHaveAttribute("data-starting-style")
    } finally {
      vi.useRealTimers()
    }
  })

  it("stays shut while controlled closed", () => {
    render(
      <Alert open={false}>
        <AlertTitle>Hidden</AlertTitle>
      </Alert>,
    )
    expect(screen.queryByRole("status")).toBeNull()
  })

  it("takes a custom className", () => {
    render(
      <Alert className="custom">
        <AlertTitle>Saved</AlertTitle>
      </Alert>,
    )
    expect(screen.getByRole("status")).toHaveClass("custom")
  })
})
