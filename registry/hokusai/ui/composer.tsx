import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { ArrowUpIcon, SquareIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ChipGroup } from "@/components/ui/chip"
import { cn } from "@/lib/utils"

type ComposerContextValue = {
  value: string
  setValue: (value: string) => void
  submit: () => void
  canSubmit: boolean
  busy: boolean
  stop?: () => void
  disabled: boolean
  textarea: React.RefObject<HTMLTextAreaElement | null>
}

const ComposerContext = React.createContext<ComposerContextValue | null>(null)

function useComposer(part: string): ComposerContextValue {
  const context = React.useContext(ComposerContext)
  if (!context) throw new Error(`${part} must be inside a Composer.`)
  return context
}

type ComposerProps = Omit<React.ComponentProps<"form">, "className" | "onSubmit"> & {
  className?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Called with the trimmed text on Enter or Send. Left uncontrolled, the field then clears. */
  onSubmit?: (value: string) => void
  /** While a reply is on its way: Send becomes Stop, and Enter sends nothing. */
  busy?: boolean
  /** Called by Stop while busy. Without it, Send just stays disabled while busy. */
  onStop?: () => void
  disabled?: boolean
}

/**
 * A message composer for a chat or an agent: a growing text field, a row of
 * attachments above it and a footer of tools with Send at the end. The
 * whole composer is the field: it wears the Input's tokens (rounded by
 * `--composer-radius`) and takes the focus ring around everything, so its
 * parts read as one surface. Enter sends and Shift+Enter starts a new line;
 * an Enter that confirms an IME composition does neither. While `busy`,
 * Send turns into Stop.
 *
 * For the two bare controls alone, a field and Send, a Prompt bar is enough.
 */
function Composer({
  className,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  busy = false,
  onStop,
  disabled = false,
  children,
  ...props
}: ComposerProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const value = valueProp ?? uncontrolled
  const textarea = React.useRef<HTMLTextAreaElement>(null)
  const canSubmit = value.trim().length > 0 && !busy && !disabled

  const setValue = (next: string) => {
    if (valueProp === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  const submit = () => {
    if (!canSubmit) return
    onSubmit?.(value.trim())
    if (valueProp === undefined) setUncontrolled("")
    textarea.current?.focus()
  }

  const context: ComposerContextValue = {
    value,
    setValue,
    submit,
    canSubmit,
    busy,
    stop: onStop,
    disabled,
    textarea,
  }

  return (
    <ComposerContext value={context}>
      <form
        data-slot="composer"
        data-busy={busy ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "flex w-full min-w-0 flex-col gap-1.5 rounded-composer border border-input bg-input-background p-2 shadow-input",
          "transition-[color,background-color,border-color,box-shadow] duration-fast ease-standard",
          "has-[textarea:focus-visible]:outline-(length:--focus-width) has-[textarea:focus-visible]:outline-offset-(--focus-offset) has-[textarea:focus-visible]:outline-ring",
          "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:opacity-60",
          className,
        )}
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        {...props}
      >
        {children}
      </form>
    </ComposerContext>
  )
}

type ComposerInputProps = Omit<
  React.ComponentProps<"textarea">,
  "className" | "value" | "defaultValue" | "onChange"
> & {
  className?: string
}

/**
 * The text field: one line to start, growing with its content up to about
 * eight lines, then scrolling. Name it with `aria-label` when its
 * placeholder does not say enough; the placeholder names it otherwise.
 */
function ComposerInput({
  className,
  placeholder = "Message",
  onKeyDown,
  ...props
}: ComposerInputProps) {
  const composer = useComposer("ComposerInput")
  return (
    <FieldPrimitive.Control
      render={<textarea />}
      data-slot="composer-input"
      className={cn(
        "field-sizing-content max-h-52 min-h-9 w-full min-w-0 resize-none border-0 bg-transparent px-1.5 py-1 text-base text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm",
        className,
      )}
      // The control renders a textarea, so its props, the ref among them, are the textarea's.
      {...({
        ref: composer.textarea,
        value: composer.value,
        onValueChange: composer.setValue,
        placeholder,
        disabled: composer.disabled,
        rows: 1,
        "aria-label": props["aria-label"] ?? (props["aria-labelledby"] ? undefined : placeholder),
        onKeyDown: (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.key !== "Enter" || event.shiftKey) return
          // An Enter that confirms an IME composition is the input method's own keystroke.
          // isComposing alone misses it in WebKit, which can fire that keydown after
          // compositionend; keyCode 229 catches the rest.
          if (event.nativeEvent.isComposing || event.keyCode === 229) return
          event.preventDefault()
          composer.submit()
        },
        ...props,
      } as unknown as FieldPrimitive.Control.Props)}
    />
  )
}

/**
 * A row of attachments above the field: a ChipGroup, so put a removable Chip
 * per file in it. Chips added after it first renders pop in, and removing
 * one moves focus to the next. It takes no room while empty.
 */
function ComposerAttachments({ className, ...props }: React.ComponentProps<typeof ChipGroup>) {
  return (
    <ChipGroup
      data-slot="composer-attachments"
      aria-label={props["aria-label"] ?? "Attachments"}
      className={cn("gap-1.5 px-0.5 pt-0.5 empty:hidden", className)}
      {...props}
    />
  )
}

/** The row under the field: tools at the inline start, Send at the end. */
function ComposerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="composer-footer"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  )
}

/** The tools at the start of the footer: attach, a model or mode picker, a hint. */
function ComposerTools({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="composer-tools"
      className={cn(
        "flex min-w-0 flex-1 items-center gap-1 text-xs text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

type ComposerButtonProps = Omit<React.ComponentProps<typeof Button>, "size">

/**
 * A tool in the footer: a ghost icon Button, two spacing units inside the
 * composer with corners that much tighter, so they stay concentric. Give it
 * an `aria-label`.
 */
function ComposerButton({
  className,
  variant = "ghost",
  disabled = false,
  ...props
}: ComposerButtonProps) {
  const composer = useComposer("ComposerButton")
  return (
    <Button
      data-slot="composer-button"
      type="button"
      variant={variant}
      size="icon-sm"
      disabled={composer.disabled || disabled}
      className={cn("rounded-composer-inset text-muted-foreground shadow-none", className)}
      {...props}
    />
  )
}

type ComposerSubmitProps = Omit<React.ComponentProps<typeof Button>, "size" | "children"> & {
  /** Send's accessible name. */
  sendLabel?: string
  /** Stop's accessible name, while busy. */
  stopLabel?: string
}

/**
 * Send, at the end of the footer; Stop while the composer is busy and has
 * `onStop`. The icon pops between the two on the shared pop pattern. Send
 * stays disabled while there is nothing to send.
 */
function ComposerSubmit({
  className,
  sendLabel = "Send",
  stopLabel = "Stop",
  onClick,
  ...props
}: ComposerSubmitProps) {
  const composer = useComposer("ComposerSubmit")
  const stopping = composer.busy && composer.stop !== undefined
  return (
    <Button
      data-slot="composer-submit"
      data-state={stopping ? "stop" : "send"}
      type={stopping ? "button" : "submit"}
      size="icon-sm"
      aria-label={stopping ? stopLabel : sendLabel}
      disabled={composer.disabled || (!stopping && !composer.canSubmit)}
      className={cn(
        "ms-auto rounded-composer-inset",
        // A disabled composer already dims as a whole; do not dim Send again on top of it.
        "in-data-disabled:opacity-100!",
        className,
      )}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || !stopping) return
        event.preventDefault()
        composer.stop?.()
      }}
      {...props}
    >
      <span
        // Keyed by what it shows, so the swap between Send and Stop pops rather than cuts.
        key={stopping ? "stop" : "send"}
        className="flex items-center justify-center transition-[opacity,scale] duration-base ease-enter starting:scale-(--motion-pop-scale) starting:opacity-0"
      >
        {stopping ? (
          <SquareIcon aria-hidden className="fill-current" />
        ) : (
          <ArrowUpIcon aria-hidden />
        )}
      </span>
    </Button>
  )
}

export {
  Composer,
  ComposerAttachments,
  ComposerButton,
  ComposerFooter,
  ComposerInput,
  ComposerSubmit,
  ComposerTools,
  type ComposerButtonProps,
  type ComposerInputProps,
  type ComposerProps,
  type ComposerSubmitProps,
}
