import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { PromptBar } from "@/components/ui/prompt-bar"

describe("PromptBar", () => {
  it("keeps Send disabled until there is text", () => {
    render(<PromptBar />)
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled()
  })

  it("disables Send for whitespace-only text", async () => {
    const user = userEvent.setup()
    render(<PromptBar />)
    await user.type(screen.getByRole("textbox"), "   ")
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled()
  })

  it("sends the text on Enter and clears the field", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<PromptBar onSubmit={onSubmit} />)
    const textarea = screen.getByRole("textbox")
    await user.type(textarea, "Ship the release notes{Enter}")
    expect(onSubmit).toHaveBeenCalledWith("Ship the release notes")
    expect(textarea).toHaveValue("")
  })

  it("trims leading and trailing whitespace from the sent text", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<PromptBar onSubmit={onSubmit} />)
    const textarea = screen.getByRole("textbox")
    await user.type(textarea, "  Ship the release notes  {Enter}")
    expect(onSubmit).toHaveBeenCalledWith("Ship the release notes")
  })

  it("sends the text when Send is clicked, the same as Enter", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<PromptBar onSubmit={onSubmit} />)
    const textarea = screen.getByRole("textbox")
    await user.type(textarea, "Draft the memo")
    await user.click(screen.getByRole("button", { name: "Send" }))
    expect(onSubmit).toHaveBeenCalledWith("Draft the memo")
    expect(textarea).toHaveValue("")
  })

  it("inserts a newline on Shift+Enter instead of sending", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<PromptBar onSubmit={onSubmit} />)
    const textarea = screen.getByRole("textbox")
    await user.type(textarea, "Line one{Shift>}{Enter}{/Shift}Line two")
    expect(onSubmit).not.toHaveBeenCalled()
    expect(textarea).toHaveValue("Line one\nLine two")
  })

  it("does not send an Enter that confirms an IME composition", () => {
    const onSubmit = vi.fn()
    render(<PromptBar onSubmit={onSubmit} />)
    const textarea = screen.getByRole("textbox")
    fireEvent.change(textarea, { target: { value: "日本語" } })
    fireEvent.keyDown(textarea, { key: "Enter", isComposing: true })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("does send a plain Enter once composition has ended (the guard only blocks a composing Enter)", () => {
    const onSubmit = vi.fn()
    render(<PromptBar onSubmit={onSubmit} />)
    const textarea = screen.getByRole("textbox")
    fireEvent.change(textarea, { target: { value: "日本語" } })
    fireEvent.keyDown(textarea, { key: "Enter", isComposing: false })
    expect(onSubmit).toHaveBeenCalledWith("日本語")
  })

  it("does not send an Enter carrying the IME confirmation keyCode, even when isComposing already reads false", () => {
    const onSubmit = vi.fn()
    render(<PromptBar onSubmit={onSubmit} />)
    const textarea = screen.getByRole("textbox")
    fireEvent.change(textarea, { target: { value: "日本語" } })
    fireEvent.keyDown(textarea, { key: "Enter", isComposing: false, keyCode: 229 })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("returns focus to the textarea after a send", async () => {
    const user = userEvent.setup()
    render(<PromptBar />)
    const textarea = screen.getByRole("textbox")
    await user.type(textarea, "Follow up with design{Enter}")
    expect(textarea).toHaveFocus()
  })

  it("calls onValueChange and respects a controlled value", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { rerender } = render(<PromptBar value="" onValueChange={onValueChange} />)
    await user.type(screen.getByRole("textbox"), "a")
    expect(onValueChange).toHaveBeenCalledWith("a")
    rerender(<PromptBar value="a" onValueChange={onValueChange} />)
    expect(screen.getByRole("textbox")).toHaveValue("a")
  })

  it("disables both the field and Send when disabled", () => {
    render(<PromptBar disabled defaultValue="queued" />)
    expect(screen.getByRole("textbox")).toBeDisabled()
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled()
  })

  it("names the field with its placeholder", () => {
    render(<PromptBar placeholder="Ask anything" />)
    expect(screen.getByRole("textbox", { name: "Ask anything" })).toBeInTheDocument()
  })

  it("takes a custom className on the host", () => {
    render(<PromptBar className="custom" data-testid="bar" />)
    expect(screen.getByTestId("bar")).toHaveClass("custom")
  })
})
