import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"

import { cn } from "@/lib/utils"

type TextareaProps = Omit<React.ComponentProps<"textarea">, "className"> & {
  className?: string
  /** Called with the new text on every change. */
  onValueChange?: FieldPrimitive.Control.Props["onValueChange"]
}

/**
 * A multi-line text field that grows with its content. It is Base UI's field
 * control rendered as a textarea, so a Field labels, describes and validates
 * it like an Input, and it shares the Input's component tokens.
 */
function Textarea({ className, ...props }: TextareaProps) {
  return (
    <FieldPrimitive.Control
      data-slot="textarea"
      render={<textarea />}
      className={cn(
        "field-sizing-content min-h-20 w-full min-w-0 resize-y rounded-input border border-input bg-input-background px-3 py-2 text-base text-foreground shadow-input outline-none md:text-sm",
        "transition-[color,background-color,border-color,box-shadow] duration-fast ease-standard",
        "focus-ring placeholder:text-muted-foreground",
        "disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:opacity-60",
        "aria-invalid:border-destructive aria-invalid:[--ring:var(--destructive)] data-invalid:border-destructive data-invalid:[--ring:var(--destructive)]",
        className,
      )}
      // The control renders the textarea, so its props are the textarea's.
      {...(props as unknown as FieldPrimitive.Control.Props)}
    />
  )
}

export { Textarea, type TextareaProps }
