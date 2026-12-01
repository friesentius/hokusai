import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/**
 * A Base UI radio group: one value from a short list, chosen with a click or
 * the arrow keys. Label it with a Fieldset legend, and put each item in a
 * FieldItem with a FieldLabel.
 */
function RadioGroup({ className, ...props }: WithClassName<RadioGroupPrimitive.Props>) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("flex flex-col gap-3", className)}
      {...props}
    />
  )
}

/**
 * One option of a RadioGroup. Unchosen it is a form field with the
 * Input's fill and shadow, outlined in `control` so it stays easy to find;
 * chosen it fills with primary around a dot.
 */
function RadioGroupItem({ className, ...props }: WithClassName<RadioPrimitive.Root.Props>) {
  return (
    <RadioPrimitive.Root
      data-slot="radio"
      className={cn(
        "relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-radio border border-control bg-input-background shadow-input outline-none select-none",
        "transition-[background-color,border-color,box-shadow,scale,translate] duration-fast ease-standard",
        "motion-press focus-ring",
        // A finger-sized hit area that does not change the layout.
        "after:absolute after:-inset-2",
        "data-checked:border-primary data-checked:bg-primary",
        "data-disabled:cursor-not-allowed data-disabled:opacity-60",
        "aria-invalid:border-destructive aria-invalid:[--ring:var(--destructive)] data-invalid:border-destructive data-invalid:[--ring:var(--destructive)]",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-indicator"
        className="block size-1.5 motion-pop rounded-radio bg-primary-foreground"
      />
    </RadioPrimitive.Root>
  )
}

export { RadioGroup, RadioGroupItem }
