import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

function Split({ dir = "ltr" }: { dir?: "ltr" | "rtl" }) {
  return (
    <div dir={dir}>
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={30} minSize={10} maxSize={90} data-testid="left" />
        <ResizableHandle aria-label="Resize sidebar" />
        <ResizablePanel defaultSize={70} minSize={10} maxSize={90} data-testid="right" />
      </ResizablePanelGroup>
    </div>
  )
}

describe("Resizable", () => {
  it("splits two panels at their defaultSize and reports it on the handle", () => {
    render(<Split />)
    expect(screen.getByTestId("left")).toHaveStyle({ flexBasis: "30%" })
    expect(screen.getByTestId("right")).toHaveStyle({ flexBasis: "70%" })
    const handle = screen.getByRole("separator", { name: "Resize sidebar" })
    expect(handle).toHaveAttribute("aria-valuenow", "30")
    expect(handle).toHaveAttribute("aria-valuemin", "10")
    expect(handle).toHaveAttribute("aria-valuemax", "90")
    expect(handle).toHaveAttribute("aria-orientation", "vertical")
  })

  it("grows and shrinks the before panel on the arrow keys, clamped to its min and max", async () => {
    const user = userEvent.setup()
    render(<Split />)
    const handle = screen.getByRole("separator", { name: "Resize sidebar" })
    handle.focus()

    await user.keyboard("{ArrowRight}")
    expect(handle).toHaveAttribute("aria-valuenow", "35")
    expect(screen.getByTestId("left")).toHaveStyle({ flexBasis: "35%" })
    expect(screen.getByTestId("right")).toHaveStyle({ flexBasis: "65%" })

    await user.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}")
    expect(handle).toHaveAttribute("aria-valuenow", "10")
  })

  it("jumps to its min on Home and its max on End", async () => {
    const user = userEvent.setup()
    render(<Split />)
    const handle = screen.getByRole("separator", { name: "Resize sidebar" })
    handle.focus()

    await user.keyboard("{Home}")
    expect(handle).toHaveAttribute("aria-valuenow", "10")
    await user.keyboard("{End}")
    expect(handle).toHaveAttribute("aria-valuenow", "90")
  })

  it("flips the arrow keys under RTL", async () => {
    const user = userEvent.setup()
    render(<Split dir="rtl" />)
    const handle = screen.getByRole("separator", { name: "Resize sidebar" })
    handle.focus()

    await user.keyboard("{ArrowLeft}")
    expect(handle).toHaveAttribute("aria-valuenow", "35")
    await user.keyboard("{ArrowRight}")
    expect(handle).toHaveAttribute("aria-valuenow", "30")
  })
})
