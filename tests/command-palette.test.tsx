import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "@/components/ui/button"
import {
  CommandPalette,
  CommandPaletteContent,
  CommandPaletteEmpty,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList,
  CommandPaletteTrigger,
} from "@/components/ui/command-palette"

interface Command {
  value: string
  label: string
}

const commands: Command[] = [
  { value: "new-proof", label: "New proof" },
  { value: "invite", label: "Invite teammate" },
  { value: "export", label: "Export run as PDF" },
]

function Palette({
  onValueChange,
  onOpenChange,
}: {
  onValueChange?: (command: Command | null) => void
  onOpenChange?: (open: boolean) => void
}) {
  return (
    <CommandPalette onOpenChange={onOpenChange}>
      <CommandPaletteTrigger render={<Button variant="outline" />}>
        Search commands
      </CommandPaletteTrigger>
      <CommandPaletteContent items={commands} onValueChange={onValueChange}>
        <CommandPaletteInput aria-label="Search commands" placeholder="Type a command…" />
        <CommandPaletteEmpty>No commands match.</CommandPaletteEmpty>
        <CommandPaletteList>
          {(command: Command) => (
            <CommandPaletteItem key={command.value} value={command}>
              {command.label}
            </CommandPaletteItem>
          )}
        </CommandPaletteList>
      </CommandPaletteContent>
    </CommandPalette>
  )
}

describe("CommandPalette", () => {
  it("opens from its trigger, focuses the input and lists every command", async () => {
    const user = userEvent.setup()
    render(<Palette />)
    await user.click(screen.getByRole("button", { name: "Search commands" }))
    const input = await screen.findByRole("combobox", { name: "Search commands" })
    await waitFor(() => expect(input).toHaveFocus())
    expect(screen.getAllByRole("option")).toHaveLength(3)
  })

  it("filters as you type, highlights the first match and chooses it with Enter, closing the palette exactly once", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const onOpenChange = vi.fn()
    render(<Palette onValueChange={onValueChange} onOpenChange={onOpenChange} />)
    await user.click(screen.getByRole("button", { name: "Search commands" }))
    const input = await screen.findByRole("combobox", { name: "Search commands" })
    await user.type(input, "export")
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1))
    expect(screen.getByRole("option", { name: "Export run as PDF" })).toHaveAttribute(
      "data-highlighted",
    )
    onOpenChange.mockClear()
    await user.keyboard("{Enter}")
    expect(onValueChange).toHaveBeenCalledWith(
      expect.objectContaining({ value: "export" }),
      expect.anything(),
    )
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(onOpenChange).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("shows the empty state when nothing matches", async () => {
    const user = userEvent.setup()
    render(<Palette />)
    await user.click(screen.getByRole("button", { name: "Search commands" }))
    const input = await screen.findByRole("combobox", { name: "Search commands" })
    await user.type(input, "zzz")
    await waitFor(() => expect(screen.queryAllByRole("option")).toHaveLength(0))
    expect(screen.getByText("No commands match.")).toBeInTheDocument()
  })

  it("closes on Escape and on a backdrop click", async () => {
    const user = userEvent.setup()
    render(<Palette />)
    await user.click(screen.getByRole("button", { name: "Search commands" }))
    await screen.findByRole("dialog")
    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())

    await user.click(screen.getByRole("button", { name: "Search commands" }))
    await screen.findByRole("dialog")
    const backdrop = document.querySelector<HTMLElement>("[data-slot=command-palette-backdrop]")
    expect(backdrop).toBeInTheDocument()
    await user.click(backdrop!)
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })
})
