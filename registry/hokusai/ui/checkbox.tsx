import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group"
import { CheckIcon, MinusIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

type CheckboxProps = WithClassName<CheckboxPrimitive.Root.Props>

/**
 * A Base UI checkbox: ticked, unticked or mixed (`indeterminate`). Unticked it
 * is a form field with the Input's fill and shadow, outlined in `control` so
 * it stays easy to find; ticked it fills with primary. Put it in a horizontal Field, or a FieldItem in a group, with a
 * FieldLabel beside it.
 */
function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "group/checkbox relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-checkbox border border-control bg-input-background text-primary-foreground shadow-input outline-none select-none",
        "transition-[color,background-color,border-color,box-shadow,scale,translate] duration-fast ease-standard",
        "motion-press focus-ring",
        // A finger-sized hit area that does not change the layout.
        "after:absolute after:-inset-2",
        "data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary",
        "data-disabled:cursor-not-allowed data-disabled:opacity-60",
        "aria-invalid:border-destructive aria-invalid:[--ring:var(--destructive)] data-invalid:border-destructive data-invalid:[--ring:var(--destructive)]",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex motion-pop items-center justify-center text-current [&>svg]:size-3.5"
      >
        <CheckIcon
          aria-hidden
          strokeWidth={3}
          className="group-data-indeterminate/checkbox:hidden"
        />
        <MinusIcon
          aria-hidden
          strokeWidth={3}
          className="hidden group-data-indeterminate/checkbox:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

/**
 * Shares one array value between checkboxes, each identified by its `value`.
 * A checkbox with `parent` ticks or clears the others and shows a mixed state.
 */
function CheckboxGroup({ className, ...props }: WithClassName<CheckboxGroupPrimitive.Props>) {
  return (
    <CheckboxGroupPrimitive
      data-slot="checkbox-group"
      className={cn("flex flex-col gap-3", className)}
      {...props}
    />
  )
}

export { Checkbox, CheckboxGroup, type CheckboxProps }
