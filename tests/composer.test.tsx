import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { PaperclipIcon } from "lucide-react"
import { describe, expect, it, vi } from "vitest"

import { Chip } from "@/components/ui/chip"
import {
  Composer,
  ComposerAttachments,
  ComposerButton,
  ComposerFooter,
  ComposerInput,
  ComposerSubmit,
  ComposerTools,
  type ComposerProps,
} from "@/components/ui/composer"

import { styleFor } from "./support/applied.ts"

const sources = ["registry/hokusai/ui/composer.tsx", "registry/hokusai/ui/button.tsx"]

function Chat(props: ComposerProps & { attachments?: string[] }) {
  const { attachments = [], ...rest } = props
  return (
    <Composer {...rest}>
      <ComposerAttachments>
        {attachments.map((file) => (
          <Chip key={file} onRemove={() => {}}>
            {file}
          </Chip>
        ))}
      </ComposerAttachments>
      <ComposerInput placeholder="Ask about the Autumn catalogue" />
      <ComposerFooter>
        <ComposerTools>
          <ComposerButton aria-label="Attach a file">
            <PaperclipIcon aria-hidden />
          </ComposerButton>
        </ComposerTools>
        <ComposerSubmit />
      </ComposerFooter>
    </Composer>
  )
}

const field = () => screen.getByRole("textbox", { name: "Ask about the Autumn catalogue" })
const send = () => screen.getByRole("button", { name: "Send" })

describe("Composer", () => {
  it("is a form whose field its placeholder names", () => {
    render(<Chat />)
    expect(field().closest("form")).toHaveAttribute("data-slot", "composer")
  })

  it("keeps Send disabled until there is text, whitespace aside", async () => {
    const user = userEvent.setup()
    render(<Chat />)
    expect(send()).toBeDisabled()
    await user.type(field(), "   ")
    expect(send()).toBeDisabled()
    await user.type(field(), "Proof 4")
    expect(send()).toBeEnabled()
  })

  it("sends the trimmed text on Enter, clears the field and keeps focus in it", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Chat onSubmit={onSubmit} />)
    await user.type(field(), "  Move the proof to Thursday  {Enter}")
    expect(onSubmit).toHaveBeenCalledWith("Move the proof to Thursday")
    expect(field()).toHaveValue("")
    expect(field()).toHaveFocus()
  })

  it("sends on Send too, and starts a new line on Shift+Enter", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Chat onSubmit={onSubmit} />)
    await user.type(field(), "Line one{Shift>}{Enter}{/Shift}Line two")
    expect(onSubmit).not.toHaveBeenCalled()
    await user.click(send())
    expect(onSubmit).toHaveBeenCalledWith("Line one\nLine two")
  })

  it("does not send an Enter that confirms an IME composition", () => {
    const onSubmit = vi.fn()
    render(<Chat onSubmit={onSubmit} />)
    fireEvent.change(field(), { target: { value: "日本語" } })
    fireEvent.keyDown(field(), { key: "Enter", isComposing: true })
    fireEvent.keyDown(field(), { key: "Enter", isComposing: false, keyCode: 229 })
    expect(onSubmit).not.toHaveBeenCalled()
    fireEvent.keyDown(field(), { key: "Enter", isComposing: false })
    expect(onSubmit).toHaveBeenCalledWith("日本語")
  })

  it("turns Send into Stop while busy, which calls onStop, and sends nothing on Enter", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const onStop = vi.fn()
    render(<Chat busy onStop={onStop} onSubmit={onSubmit} />)
    await user.type(field(), "And the cover?{Enter}")
    expect(onSubmit).not.toHaveBeenCalled()
    const stop = screen.getByRole("button", { name: "Stop" })
    expect(stop).toHaveAttribute("data-state", "stop")
    await user.click(stop)
    expect(onStop).toHaveBeenCalledOnce()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("keeps Send, disabled, while busy without onStop", () => {
    render(<Chat busy defaultValue="Queued" />)
    expect(send()).toBeDisabled()
    expect(screen.queryByRole("button", { name: "Stop" })).toBeNull()
  })

  it("respects a controlled value", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { rerender } = render(<Chat value="" onValueChange={onValueChange} />)
    await user.type(field(), "a")
    expect(onValueChange).toHaveBeenCalledWith("a")
    rerender(<Chat value="a" onValueChange={onValueChange} />)
    expect(field()).toHaveValue("a")
  })

  it("disables the field and every button when disabled", () => {
    render(<Chat disabled defaultValue="Queued" />)
    expect(field()).toBeDisabled()
    expect(send()).toBeDisabled()
    expect(screen.getByRole("button", { name: "Attach a file" })).toBeDisabled()
  })

  it("lists attachments as removable chips, and takes no room without them", () => {
    const { rerender } = render(<Chat attachments={["autumn-brief.pdf"]} />)
    expect(screen.getByRole("list", { name: "Attachments" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Remove autumn-brief.pdf" })).toBeInTheDocument()
    rerender(<Chat />)
    expect(screen.getByRole("list", { name: "Attachments" })).toBeEmptyDOMElement()
    expect(screen.getByRole("list", { name: "Attachments" })).toHaveClass("empty:hidden")
  })

  it("rounds with --composer-radius, following the Input, and its buttons like every Button", async () => {
    const style = await styleFor(sources)
    render(<Chat />)
    const form = field().closest("form")!
    expect(style(form)["border-radius"]).toBe(
      "var(--composer-radius, var(--input-radius, calc(var(--radius) * .8)))",
    )
    const button = "var(--button-radius, calc(var(--radius) * .8))"
    expect(style(send())["border-radius"]).toBe(button)
    expect(style(screen.getByRole("button", { name: "Attach a file" }))["border-radius"]).toBe(
      button,
    )
  })
})
