import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { ThinkingState } from "@/components/ui/thinking-state"

const steps = [
  { label: "Reading briefs", status: "done" as const },
  { label: "Comparing notes", status: "active" as const },
  { label: "Writing the report", status: "pending" as const },
]

describe("ThinkingState", () => {
  it("shimmers the active label and opens automatically while working", () => {
    render(<ThinkingState working steps={steps} />)
    const trigger = screen.getByRole("button", { name: "Thinking" })
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("Reading briefs")).toBeVisible()
  })

  it("settles to the done label and closes once not working", () => {
    render(<ThinkingState working={false} doneLabel="Thought for 4 seconds" steps={steps} />)
    const trigger = screen.getByRole("button", { name: "Thought for 4 seconds" })
    expect(trigger).toHaveAttribute("aria-expanded", "false")
  })

  it("takes custom active and done labels", () => {
    const { rerender } = render(
      <ThinkingState working activeLabel="Searching the web" steps={steps} />,
    )
    expect(screen.getByRole("button", { name: "Searching the web" })).toBeInTheDocument()
    rerender(<ThinkingState working={false} doneLabel="Searched the web" steps={steps} />)
    expect(screen.getByRole("button", { name: "Searched the web" })).toBeInTheDocument()
  })

  it("stays manually toggleable, overriding the automatic open state until working changes", async () => {
    const user = userEvent.setup()
    const { rerender } = render(<ThinkingState working steps={steps} />)
    const trigger = screen.getByRole("button")
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    await user.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    rerender(<ThinkingState working={false} steps={steps} />)
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    rerender(<ThinkingState working steps={steps} />)
    expect(trigger).toHaveAttribute("aria-expanded", "true")
  })

  it("lets a trace opened by hand after it settled close again on the next settle", async () => {
    const user = userEvent.setup()
    const { rerender } = render(<ThinkingState working={false} steps={steps} />)
    const trigger = screen.getByRole("button")
    await user.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    rerender(<ThinkingState working steps={steps} />)
    rerender(<ThinkingState working={false} steps={steps} />)
    expect(trigger).toHaveAttribute("aria-expanded", "false")
  })

  it("gives each step its own status icon, not just any svg", () => {
    render(<ThinkingState working steps={steps} />)
    const rows = document.querySelectorAll('[data-slot="thinking-state-steps"] > li')
    expect(rows).toHaveLength(3)
    expect(rows[0]).toHaveAttribute("data-status", "done")
    expect(rows[0]?.querySelector('[data-slot="thinking-state-step-icon"]')?.tagName).toBe("svg")
    expect(rows[1]).toHaveAttribute("data-status", "active")
    expect(
      rows[1]?.querySelector('[data-slot="thinking-state-step-icon"] [data-slot="spinner"]'),
    ).toBeInTheDocument()
    expect(rows[2]).toHaveAttribute("data-status", "pending")
    expect(rows[2]?.querySelector('[data-slot="thinking-state-step-icon"]')?.tagName).toBe("svg")
  })

  it("announces the active and done labels through a status region beside the trigger, not nested inside it", () => {
    const { container, rerender } = render(
      <ThinkingState working activeLabel="Searching the web" steps={steps} />,
    )
    const trigger = screen.getByRole("button")
    const status = container.querySelector('[data-slot="thinking-state"] > output')!
    expect(status.contains(trigger)).toBe(false)
    expect(status).toHaveTextContent("Searching the web")
    rerender(<ThinkingState working={false} doneLabel="Searched the web" steps={steps} />)
    expect(status).toHaveTextContent("Searched the web")
  })

  it("hides the shimmering label from assistive tech, pairing it with an unselectable sr-only twin", () => {
    render(<ThinkingState working activeLabel="Searching the web" steps={steps} />)
    const trigger = screen.getByRole("button")
    const visible = trigger.querySelector('[data-slot="thinking-state-label"]')!
    expect(visible).toHaveAttribute("aria-hidden", "true")
    const twin = [...trigger.querySelectorAll(".sr-only")].find(
      (el) => el.textContent === "Searching the web",
    )
    expect(twin).toBeDefined()
    expect(twin).toHaveClass("select-none")
  })

  it("defaults a step with no status to pending", () => {
    render(<ThinkingState working steps={[{ label: "Reading" }]} />)
    expect(document.querySelector('[data-slot="thinking-state-steps"] > li')).toHaveAttribute(
      "data-status",
      "pending",
    )
  })

  it("names each step's status for assistive tech, since the icon alone carries it visually", () => {
    render(<ThinkingState working steps={steps} />)
    const rows = [...document.querySelectorAll('[data-slot="thinking-state-steps"] > li')]
    expect(rows[0]).toHaveTextContent("Reading briefs - Done")
    expect(rows[1]).toHaveTextContent("Comparing notes - In progress")
    expect(rows[2]).toHaveTextContent("Writing the report - Pending")
  })

  it("does not let the hidden status suffix duplicate into a text selection", () => {
    render(<ThinkingState working steps={steps} />)
    const suffix = document.querySelector('[data-slot="thinking-state-steps"] > li .sr-only')
    expect(suffix).toHaveClass("select-none")
  })

  it("drops the label's sweep under reduced motion, falling back to a plain readable colour", () => {
    render(<ThinkingState working steps={steps} />)
    const label = document.querySelector('[data-slot="thinking-state-label"]')
    expect(label).toHaveClass(
      "in-data-[motion=reduced]:animate-none",
      "in-data-[motion=reduced]:bg-none",
      "in-data-[motion=reduced]:text-foreground",
      "motion-reduce:animate-none",
      "motion-reduce:bg-none",
      "motion-reduce:text-foreground",
    )
  })

  it("takes a custom className on the host", () => {
    render(<ThinkingState working steps={steps} className="custom" />)
    expect(document.querySelector('[data-slot="thinking-state"]')).toHaveClass("custom")
  })
})
