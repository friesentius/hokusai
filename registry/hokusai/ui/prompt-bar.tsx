import * as React from "react"
import { ArrowUpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

type PromptBarProps = Omit<React.ComponentProps<"div">, "className" | "children"> & {
  className?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSubmit?: (value: string) => void
  placeholder?: string
  sendLabel?: string
  disabled?: boolean
}

/**
 * A message composer: a Textarea that grows with its content and a Send
 * button, the two bare controls a prompt bar actually needs - no @ sources,
 * slash commands, model picker or dictation. Enter sends and Shift+Enter
 * starts a new line, but an Enter that confirms an IME composition (an
 * east Asian input method's own candidate picker, mid-composition) does
 * neither: it is read from `isComposing` on the native event, since a
 * composing Enter is the IME's own keystroke, not the person asking to
 * send. Pass `value`/`onValueChange` to drive it yourself; left
 * uncontrolled, it keeps and clears its own text after a send.
 */
function PromptBar({
  className,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  placeholder = "Message",
  sendLabel = "Send",
  disabled,
  ...props
}: PromptBarProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const value = valueProp ?? uncontrolled
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const canSend = value.trim().length > 0 && !disabled

  const setValue = (next: string) => {
    if (valueProp === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  const send = () => {
    if (!canSend) return
    onSubmit?.(value)
    if (valueProp === undefined) setUncontrolled("")
    textareaRef.current?.focus()
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    send()
  }

  return (
    <div
      data-slot="prompt-bar"
      className={cn(
        "flex w-full flex-col gap-2 rounded-input border border-input bg-input-background p-2 shadow-input",
        className,
      )}
      {...props}
    >
      <Textarea
        ref={textareaRef}
        value={value}
        onValueChange={setValue}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={1}
        aria-label={placeholder}
        className="min-h-9 resize-none border-transparent bg-transparent px-1 py-0.5 shadow-none"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Kbd>Enter</Kbd> to send,
          <KbdGroup>
            <Kbd>Shift</Kbd>
            <Kbd>Enter</Kbd>
          </KbdGroup>
          for a new line
        </span>
        <Button
          type="button"
          size="icon-sm"
          disabled={!canSend}
          onClick={send}
          aria-label={sendLabel}
        >
          <ArrowUpIcon aria-hidden />
        </Button>
      </div>
    </div>
  )
}

export { PromptBar, type PromptBarProps }
