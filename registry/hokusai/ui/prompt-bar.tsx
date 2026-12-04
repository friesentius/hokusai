"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { ArrowUpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"

type PromptBarProps = Omit<React.ComponentProps<"div">, "className" | "children" | "onSubmit"> & {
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
 * uncontrolled, it keeps and clears its own text after a send. The field
 * is the bordered bar itself, the way Combobox's own field wears Input's
 * tokens on its wrapper rather than its inner control: the textarea carries
 * no border, elevation or focus ring of its own, so the whole bar is what
 * raises and takes the focus ring together, not an inset box inside it.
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
    onSubmit?.(value.trim())
    if (valueProp === undefined) setUncontrolled("")
    textareaRef.current?.focus()
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey) return
    // isComposing alone misses it in WebKit (bugs.webkit.org #165004): it
    // can fire the confirming Enter's keydown after compositionend, by
    // which point isComposing already reads false. keyCode 229 is the
    // standard second check (used by Chrome's own IME-safe-enter-submit
    // guidance) for an Enter still tied to composition in some form.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    event.preventDefault()
    send()
  }

  return (
    <div
      data-slot="prompt-bar"
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "flex w-full flex-col gap-2 rounded-input border border-input bg-input-background p-2 shadow-input",
        "transition-[color,background-color,border-color,box-shadow] duration-fast ease-standard",
        "has-[textarea:focus-visible]:outline-(length:--focus-width) has-[textarea:focus-visible]:outline-offset-(--focus-offset) has-[textarea:focus-visible]:outline-ring",
        "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:opacity-60",
        className,
      )}
      {...props}
    >
      <FieldPrimitive.Control
        render={<textarea />}
        data-slot="prompt-bar-textarea"
        className="field-sizing-content min-h-9 w-full min-w-0 resize-none border-0 bg-transparent px-1 py-0.5 text-base text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm"
        // The control renders a textarea, so its props - including the ref - are the textarea's.
        {...({
          ref: textareaRef,
          value,
          onValueChange: setValue,
          onKeyDown: handleKeyDown,
          placeholder,
          disabled,
          rows: 1,
          "aria-label": placeholder,
        } as unknown as FieldPrimitive.Control.Props)}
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
          // The bar itself dims when `disabled`; without text to send, Send
          // alone still greys out, but not on top of an already-dimmed bar.
          className="in-data-disabled:opacity-100!"
        >
          <ArrowUpIcon aria-hidden />
        </Button>
      </div>
    </div>
  )
}

export { PromptBar, type PromptBarProps }
