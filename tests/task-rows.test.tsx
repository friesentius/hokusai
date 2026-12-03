import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { TaskRow, TaskRows } from "@/components/ui/task-rows"

describe("TaskRows", () => {
  it("takes a custom className on the host", () => {
    render(
      <TaskRows className="custom" data-testid="rows">
        <TaskRow value="a" label="Verify vendor records" status="done" />
      </TaskRows>,
    )
    expect(screen.getByTestId("rows")).toHaveClass("custom")
  })

  it("lets rows open independently, not one at a time", async () => {
    const user = userEvent.setup()
    render(
      <TaskRows>
        <TaskRow
          value="a"
          label="Verify vendor records"
          status="done"
          details={[{ label: "Matched IDs", meta: "12/12" }]}
        />
        <TaskRow
          value="b"
          label="Build reorder list"
          status="running"
          details={[{ label: "Reading export" }]}
        />
      </TaskRows>,
    )
    const [first, second] = screen.getAllByRole("button")
    await user.click(first!)
    await user.click(second!)
    expect(first).toHaveAttribute("aria-expanded", "true")
    expect(second).toHaveAttribute("aria-expanded", "true")
  })
})

describe("TaskRow", () => {
  it("shows a check badge and a Completed pill when done", () => {
    render(
      <TaskRows>
        <TaskRow value="a" label="Verify vendor records" meta="12 suppliers" status="done" />
      </TaskRows>,
    )
    const row = screen.getByRole("button")
    expect(row).toHaveTextContent("Verify vendor records")
    expect(row).toHaveTextContent("12 suppliers")
    expect(row).toHaveTextContent("Completed")
  })

  it("shows a cross badge and a Failed pill when failed", () => {
    render(
      <TaskRows>
        <TaskRow value="a" label="Draft supplier email" status="failed" />
      </TaskRows>,
    )
    expect(screen.getByRole("button")).toHaveTextContent("Failed")
  })

  it("carries a Spinner while running, not a static mark", () => {
    render(
      <TaskRows>
        <TaskRow value="a" label="Build reorder list" status="running" />
      </TaskRows>,
    )
    expect(screen.getByRole("button").querySelector('[data-slot="spinner"]')).toBeInTheDocument()
  })

  it("shows no pill while pending or running, since neither has resolved yet", () => {
    render(
      <TaskRows>
        <TaskRow value="a" label="Queued task" status="pending" />
        <TaskRow value="b" label="Running task" status="running" />
      </TaskRows>,
    )
    const [pending, running] = screen.getAllByRole("button")
    expect(pending).not.toHaveTextContent("Completed")
    expect(pending).not.toHaveTextContent("Failed")
    expect(running).not.toHaveTextContent("Completed")
    expect(running).not.toHaveTextContent("Failed")
  })

  it("names a pending or running row's status for assistive tech, since the badge alone carries it visually and neither has a text pill", () => {
    render(
      <TaskRows>
        <TaskRow value="a" label="Queue next batch" status="pending" />
      </TaskRows>,
    )
    expect(screen.getByRole("button")).toHaveTextContent("Queue next batch - Pending")
  })

  it("skips the hidden status suffix once a visible pill already names the status", () => {
    render(
      <TaskRows>
        <TaskRow value="a" label="Verify vendor records" status="done" />
      </TaskRows>,
    )
    expect(screen.getByRole("button").querySelector(".sr-only")).not.toBeInTheDocument()
  })

  it("does not let the hidden status suffix duplicate into a text selection", () => {
    render(
      <TaskRows>
        <TaskRow value="a" label="Queue next batch" status="pending" />
      </TaskRows>,
    )
    const suffix = screen.getByRole("button").querySelector(".sr-only")
    expect(suffix).toHaveClass("select-none")
  })

  it("renders detail lines when expanded, each with its own meta", async () => {
    const user = userEvent.setup()
    render(
      <TaskRows>
        <TaskRow
          value="a"
          label="Verify vendor records"
          status="done"
          details={[
            { label: "Matched tax and contact IDs", meta: "12/12" },
            { label: "Flagged stale records", meta: "0" },
          ]}
        />
      </TaskRows>,
    )
    await user.click(screen.getByRole("button"))
    expect(screen.getByText("Matched tax and contact IDs")).toBeVisible()
    expect(screen.getByText("12/12")).toBeVisible()
    expect(screen.getByText("Flagged stale records")).toBeVisible()
  })

  it("omits the expandable panel entirely when there are no details", () => {
    render(
      <TaskRows>
        <TaskRow value="a" label="Verify vendor records" status="done" />
      </TaskRows>,
    )
    expect(document.querySelector('[data-slot="accordion-content"]')).not.toBeInTheDocument()
  })
})
