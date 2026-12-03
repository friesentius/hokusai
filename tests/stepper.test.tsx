import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper"

import { styleFor } from "./support/applied.ts"

const sources = ["registry/hokusai/ui/stepper.tsx"]

const steps = ["Your studio", "Presses", "Invite team", "Finish"]

function Setup({
  value,
  onValueChange,
  linear,
  invalid,
  orientation,
}: {
  value: number
  onValueChange?: (step: number) => void
  linear?: boolean
  invalid?: number
  orientation?: "horizontal" | "vertical"
}) {
  return (
    <Stepper
      value={value}
      onValueChange={onValueChange}
      linear={linear}
      orientation={orientation}
      aria-label="Setup progress"
    >
      {steps.map((step, index) => (
        <StepperItem key={step} step={index} invalid={index === invalid}>
          <StepperTrigger>
            <StepperIndicator />
            <StepperTitle>{step}</StepperTitle>
            <StepperDescription>Step {index + 1}</StepperDescription>
          </StepperTrigger>
          {index < steps.length - 1 ? <StepperSeparator /> : null}
        </StepperItem>
      ))}
    </Stepper>
  )
}

describe("Stepper", () => {
  it("is a named navigation landmark holding an ordered list of steps", () => {
    render(<Setup value={1} />)
    const nav = screen.getByRole("navigation", { name: "Setup progress" })
    const list = within(nav).getByRole("list")
    expect(list.tagName).toBe("OL")
    expect(within(list).getAllByRole("listitem")).toHaveLength(4)
  })

  it("marks steps before the value done, the value current and the rest upcoming", () => {
    render(<Setup value={2} />)
    const items = screen.getAllByRole("listitem")
    expect(items.map((item) => item.getAttribute("data-state"))).toEqual([
      "done",
      "done",
      "current",
      "upcoming",
    ])
    expect(items[2]).toHaveAttribute("aria-current", "step")
    expect(items[1]).not.toHaveAttribute("aria-current")
  })

  it("ticks done steps, numbers the rest, and says the state in words", () => {
    render(<Setup value={1} />)
    const [done, current, upcoming] = screen.getAllByRole("listitem")
    expect(done!.querySelector("[data-slot=stepper-indicator] svg")).not.toBeNull()
    expect(done).toHaveTextContent("Your studio")
    expect(done!.querySelector("[data-slot=stepper-indicator]")).toHaveTextContent(", done")
    expect(current!.querySelector("[data-slot=stepper-indicator]")).toHaveTextContent(
      "2, current step",
    )
    expect(upcoming!.querySelector("[data-slot=stepper-indicator]")).toHaveTextContent("3")
  })

  it("marks a step that needs attention with a destructive indicator", () => {
    render(<Setup value={2} invalid={1} />)
    const item = screen.getAllByRole("listitem")[1]!
    expect(item).toHaveAttribute("data-invalid")
    const indicator = item.querySelector("[data-slot=stepper-indicator]")!
    expect(indicator).toHaveClass("bg-destructive", "text-destructive-foreground")
    expect(indicator).toHaveTextContent("needs attention")
  })

  it("is plain text without onValueChange", () => {
    render(<Setup value={2} />)
    expect(screen.queryAllByRole("button")).toHaveLength(0)
  })

  it("lets a linear flow go back to done steps only", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Setup value={2} onValueChange={onValueChange} />)
    const buttons = screen.getAllByRole("button")
    expect(buttons.map((button) => button.textContent)).toEqual([
      expect.stringContaining("Your studio"),
      expect.stringContaining("Presses"),
    ])
    await user.click(screen.getByRole("button", { name: /Presses/ }))
    expect(onValueChange).toHaveBeenCalledWith(1)
  })

  it("lets a non-linear flow jump ahead, but never to the current or a disabled step", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Stepper value={1} onValueChange={onValueChange} linear={false} aria-label="Setup">
        {steps.map((step, index) => (
          <StepperItem key={step} step={index} disabled={index === 3}>
            <StepperTrigger>
              <StepperIndicator />
              <StepperTitle>{step}</StepperTitle>
            </StepperTrigger>
          </StepperItem>
        ))}
      </Stepper>,
    )
    expect(screen.getAllByRole("button")).toHaveLength(2)
    await user.click(screen.getByRole("button", { name: /Invite team/ }))
    expect(onValueChange).toHaveBeenCalledWith(2)
  })

  it("reaches its clickable steps by keyboard, with a focus ring and the press", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Setup value={2} onValueChange={onValueChange} />)
    await user.tab()
    const first = screen.getByRole("button", { name: /Your studio/ })
    expect(first).toHaveFocus()
    expect(first).toHaveClass("focus-ring", "motion-press")
    await user.keyboard("{Enter}")
    expect(onValueChange).toHaveBeenCalledWith(0)
  })

  it("fills the line after a done step, from the inline start, at the slow duration", async () => {
    const style = await styleFor(sources)
    render(<Setup value={1} />)
    const [done, current] = screen.getAllByRole("listitem")
    const doneFill = done!.querySelector("[data-slot=stepper-separator] > span")!
    const currentFill = current!.querySelector("[data-slot=stepper-separator] > span")!
    expect(doneFill).toHaveClass("scale-100")
    expect(currentFill).toHaveClass("scale-x-0")
    expect(doneFill).toHaveClass("ltr:origin-left", "rtl:origin-right")
    expect(style(doneFill)["transition-duration"]).toBe("var(--motion-slow)")
    expect(doneFill).toHaveClass("motion-reduce:transition-none")
  })

  it("draws its indicators from --stepper-radius", async () => {
    const style = await styleFor(sources)
    render(<Setup value={1} />)
    const indicator = screen
      .getAllByRole("listitem")[0]!
      .querySelector("[data-slot=stepper-indicator]")!
    expect(style(indicator)["border-radius"]).toBe(
      "var(--stepper-radius, calc(var(--radius) * 9999))",
    )
  })

  it("keeps only the current title in view on a narrow horizontal stepper", () => {
    render(<Setup value={1} />)
    const titles = screen
      .getAllByRole("listitem")
      .map((item) => item.querySelector("[data-slot=stepper-title]")!)
    expect(titles[1]).not.toHaveClass("@max-sm/stepper:sr-only")
    for (const index of [0, 2, 3]) expect(titles[index]).toHaveClass("@max-sm/stepper:sr-only")
  })

  it("stacks steps in a vertical stepper, with every title in view", () => {
    render(<Setup value={1} orientation="vertical" />)
    expect(screen.getByRole("navigation")).toHaveAttribute("data-orientation", "vertical")
    for (const title of document.querySelectorAll("[data-slot=stepper-title]"))
      expect(title).not.toHaveClass("@max-sm/stepper:sr-only")
  })

  it("takes a custom className", () => {
    render(
      <Stepper value={0} className="custom" aria-label="Setup">
        <StepperItem step={0} className="item-custom">
          <StepperTrigger>
            <StepperIndicator />
            <StepperTitle>Your studio</StepperTitle>
          </StepperTrigger>
        </StepperItem>
      </Stepper>,
    )
    expect(screen.getByRole("navigation")).toHaveClass("custom")
    expect(screen.getByRole("listitem")).toHaveClass("item-custom")
  })
})
