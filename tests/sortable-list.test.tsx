import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"

import { SortableHandle, SortableItem, SortableList } from "@/components/ui/sortable-list"

import { styleFor } from "./support/applied.ts"

const sources = ["registry/hokusai/ui/sortable-list.tsx"]

const jobs = [
  { id: "autumn", name: "Autumn catalogue" },
  { id: "lookbook", name: "Spring lookbook" },
  { id: "menus", name: "Bistro menus" },
]

function Queue({
  onValueChange,
  disabled,
}: {
  onValueChange?: (order: string[]) => void
  disabled?: string
}) {
  const [order, setOrder] = useState(jobs.map((job) => job.id))
  return (
    <SortableList
      aria-label="Print queue"
      value={order}
      onValueChange={(next) => {
        setOrder(next)
        onValueChange?.(next)
      }}
    >
      {order.map((id) => {
        const job = jobs.find((each) => each.id === id)!
        return (
          <SortableItem key={id} value={id} label={job.name} disabled={id === disabled}>
            <SortableHandle />
            {job.name}
          </SortableItem>
        )
      })}
    </SortableList>
  )
}

const shown = () => screen.getAllByRole("listitem").map((item) => item.textContent)
const live = () => document.querySelector("[aria-live=assertive]")!

describe("SortableList", () => {
  it("is a named list whose handles are buttons named after their items and told how to move them", () => {
    render(<Queue />)
    expect(screen.getByRole("list", { name: "Print queue" })).toBeInTheDocument()
    const handle = screen.getByRole("button", { name: "Move Spring lookbook" })
    expect(handle).toHaveAccessibleDescription(/Press Space or Enter to pick it up/)
  })

  it("picks up with Space, moves with the arrow keys and drops with Space, announcing each step", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Queue onValueChange={onValueChange} />)
    screen.getByRole("button", { name: "Move Autumn catalogue" }).focus()
    await user.keyboard(" ")
    expect(live()).toHaveTextContent("Picked up Autumn catalogue, position 1 of 3.")
    expect(screen.getByRole("button", { name: "Move Autumn catalogue" })).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    await user.keyboard("{ArrowDown}")
    expect(live()).toHaveTextContent("Autumn catalogue moved to position 2 of 3.")
    expect(shown()).toEqual(["Spring lookbook", "Autumn catalogue", "Bistro menus"])
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "Move Autumn catalogue" })).toHaveFocus()
    await user.keyboard(" ")
    expect(onValueChange).toHaveBeenCalledWith(["lookbook", "autumn", "menus"])
    expect(live()).toHaveTextContent("Dropped Autumn catalogue at position 2 of 3.")
  })

  it("moves to either end with Home and End, and drops with Enter", async () => {
    const user = userEvent.setup()
    render(<Queue />)
    screen.getByRole("button", { name: "Move Autumn catalogue" }).focus()
    await user.keyboard("{Enter}{End}")
    expect(shown()).toEqual(["Spring lookbook", "Bistro menus", "Autumn catalogue"])
    await user.keyboard("{Home}{Enter}")
    expect(shown()).toEqual(["Autumn catalogue", "Spring lookbook", "Bistro menus"])
  })

  it("puts the item back on Escape", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Queue onValueChange={onValueChange} />)
    screen.getByRole("button", { name: "Move Bistro menus" }).focus()
    await user.keyboard(" {ArrowUp}{ArrowUp}")
    expect(shown()[0]).toBe("Bistro menus")
    await user.keyboard("{Escape}")
    expect(shown()).toEqual(["Autumn catalogue", "Spring lookbook", "Bistro menus"])
    expect(onValueChange).not.toHaveBeenCalled()
    expect(live()).toHaveTextContent("Move cancelled. Bistro menus is back at position 3 of 3.")
  })

  it("drops where it is when Tab leaves the handle", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Queue onValueChange={onValueChange} />)
    screen.getByRole("button", { name: "Move Autumn catalogue" }).focus()
    await user.keyboard(" {ArrowDown}")
    await user.tab()
    expect(onValueChange).toHaveBeenCalledWith(["lookbook", "autumn", "menus"])
  })

  it("does not pick up a disabled item, nor reach its handle by Tab", async () => {
    const user = userEvent.setup()
    render(<Queue disabled="lookbook" />)
    const handle = screen.getByRole("button", { name: "Move Spring lookbook" })
    expect(handle).toBeDisabled()
    await user.tab()
    await user.tab()
    expect(screen.getByRole("button", { name: "Move Bistro menus" })).toHaveFocus()
  })

  it("takes its words from messages", async () => {
    const user = userEvent.setup()
    render(
      <SortableList
        aria-label="Stages"
        value={["plates"]}
        onValueChange={() => {}}
        messages={{ pickedUp: (label) => `${label} angehoben.` }}
      >
        <SortableItem value="plates" label="Platten">
          <SortableHandle />
        </SortableItem>
      </SortableList>,
    )
    screen.getByRole("button").focus()
    await user.keyboard(" ")
    expect(live()).toHaveTextContent("Platten angehoben.")
  })

  it("lifts the moving item on the overlay shadow, and glides the rest at the base duration", async () => {
    const style = await styleFor(sources)
    const user = userEvent.setup()
    render(<Queue />)
    const item = screen.getAllByRole("listitem")[0]!
    expect(style(item)["--tw-duration"]).toBe("var(--motion-base)")
    expect(style(item)["border-radius"]).toBe("var(--sortable-list-radius, var(--radius))")
    screen.getByRole("button", { name: "Move Autumn catalogue" }).focus()
    await user.keyboard(" ")
    expect(item).toHaveAttribute("data-dragging", "keyboard")
    expect(style(item)["--tw-shadow"]).toBe("var(--elevation-overlay)")
  })

  it("keeps its handle's corners concentric inside the item", async () => {
    const style = await styleFor(sources)
    render(<Queue />)
    expect(
      style(screen.getByRole("button", { name: "Move Autumn catalogue" }))["border-radius"],
    ).toBe("max(0px, calc(var(--sortable-list-radius, var(--radius)) - var(--spacing) * 2))")
  })
})
