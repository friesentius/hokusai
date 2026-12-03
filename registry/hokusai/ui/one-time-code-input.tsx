import { OTPField } from "@base-ui/react/otp-field"
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

type OneTimeCodeInputProps = WithClassName<OTPField.Root.Props>

/**
 * A Base UI OTP field: one box per digit of a one-time code sent by text or
 * email. Render `length` OneTimeCodeInputSlots inside, group them with an
 * OneTimeCodeInputSeparator where the code is read in parts (a block of
 * three, say). Pasting the whole code fills every box at once.
 */
function OneTimeCodeInput({ className, ...props }: OneTimeCodeInputProps) {
  return (
    <OTPField.Root
      data-slot="one-time-code-input"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  )
}

type OneTimeCodeInputSlotProps = WithClassName<OTPField.Input.Props>

/** One digit's box. Reads the Input's tokens, so --input-radius restyles it too. */
function OneTimeCodeInputSlot({ className, ...props }: OneTimeCodeInputSlotProps) {
  return (
    <OTPField.Input
      data-slot="one-time-code-input-slot"
      className={cn(
        "size-10 rounded-input border border-input bg-input-background text-center text-base text-foreground shadow-input outline-none md:text-sm",
        "transition-[color,background-color,border-color,box-shadow] duration-fast ease-standard",
        "focus-ring",
        "data-filled:border-ring",
        "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:opacity-60",
        "data-invalid:border-destructive data-invalid:[--ring:var(--destructive)]",
        className,
      )}
      {...props}
    />
  )
}

/** A hairline between groups of slots, such as after the third digit. */
function OneTimeCodeInputSeparator({
  className,
  ...props
}: WithClassName<SeparatorPrimitive.Props>) {
  return (
    <SeparatorPrimitive
      data-slot="one-time-code-input-separator"
      orientation="horizontal"
      className={cn("h-px w-3 shrink-0 bg-border", className)}
      {...props}
    />
  )
}

export {
  OneTimeCodeInput,
  OneTimeCodeInputSeparator,
  OneTimeCodeInputSlot,
  type OneTimeCodeInputProps,
}
