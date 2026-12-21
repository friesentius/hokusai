import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { cva, type VariantProps } from "class-variance-authority"
import { ChevronDownIcon } from "lucide-react"

import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

const nativeSelectVariants = cva(
  [
    "relative flex w-full min-w-0 items-center rounded-input border border-input bg-input-background text-foreground shadow-input",
    "transition-[color,background-color,border-color,box-shadow] duration-fast ease-standard",
    // The ring sits around the box, the way a plain Input's does around itself.
    "has-[[data-slot=native-select-control]:focus-visible]:outline-(length:--focus-width) has-[[data-slot=native-select-control]:focus-visible]:outline-offset-(--focus-offset) has-[[data-slot=native-select-control]:focus-visible]:outline-ring",
    "has-[[data-slot=native-select-control][aria-invalid=true]]:border-destructive has-[[data-slot=native-select-control][aria-invalid=true]]:[--ring:var(--destructive)] has-[[data-slot=native-select-control][data-invalid]]:border-destructive has-[[data-slot=native-select-control][data-invalid]]:[--ring:var(--destructive)]",
    "has-[[data-slot=native-select-control]:disabled]:cursor-not-allowed has-[[data-slot=native-select-control]:disabled]:bg-muted has-[[data-slot=native-select-control]:disabled]:opacity-60",
  ],
  {
    variants: {
      /** The Input's sizes, so a native select lines up with the fields and buttons beside it. */
      size: {
        sm: "h-8",
        default: "h-9",
        lg: "h-10",
      },
    },
    defaultVariants: defaults.input,
  },
)

/** The select's own padding at each size, leaving room for the chevron at the end. */
const controlPadding = {
  sm: "ps-2.5 pe-8 md:text-[0.8125rem]",
  default: "ps-3 pe-9",
  lg: "ps-3.5 pe-10",
} as const

/**
 * The HTML `size` attribute (rows of a list box) gives way to the size variant, and `multiple`
 * is left out: several choices from a list are a Combobox's job.
 */
type NativeSelectProps = Omit<React.ComponentProps<"select">, "className" | "size" | "multiple"> &
  VariantProps<typeof nativeSelectVariants> & {
    /** Classes for the box around the select: its width, corners, margins. */
    className?: string
    /** Called with the chosen option's value on every change. */
    onValueChange?: FieldPrimitive.Control.Props["onValueChange"]
  }

/**
 * A styled native `<select>`: the browser's own picker (the phone's wheel or sheet on
 * touch), letter type-ahead and form behaviour, in a box that wears the Input's tokens and
 * sizes. It is Base UI's field control rendered as a select, so a Field labels, describes,
 * disables and marks it invalid like an Input. An option with an empty value reads as the
 * placeholder while it is chosen. `className` styles the box; every other prop goes to the
 * select.
 */
function NativeSelect({ className, size = defaults.input.size, ...props }: NativeSelectProps) {
  const chosen = size ?? "default"
  return (
    <div
      data-slot="native-select"
      data-size={chosen}
      className={cn(nativeSelectVariants({ size: chosen }), className)}
    >
      <FieldPrimitive.Control
        data-slot="native-select-control"
        // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- The Field's label, or the caller's aria-label, names it.
        render={<select />}
        className={cn(
          "h-full w-full min-w-0 cursor-pointer appearance-none truncate border-0 bg-transparent text-base text-foreground outline-none md:text-sm",
          "disabled:cursor-not-allowed",
          "[&:has(option[value='']:checked)]:text-muted-foreground",
          controlPadding[chosen],
        )}
        // The control renders the select, so its props are the select's.
        {...(props as unknown as FieldPrimitive.Control.Props)}
      />
      <ChevronDownIcon
        aria-hidden
        data-slot="native-select-icon"
        className={cn(
          "pointer-events-none absolute end-2.5 size-4 text-muted-foreground",
          chosen === "sm" && "end-2",
        )}
      />
    </div>
  )
}

type NativeSelectOptionProps = Omit<React.ComponentProps<"option">, "className"> & {
  className?: string
}

/**
 * One choice. Its colours are set on it, so the open list reads in dark mode where the
 * browser draws it from the option's own styles.
 */
function NativeSelectOption({ className, ...props }: NativeSelectOptionProps) {
  return (
    <option
      data-slot="native-select-option"
      className={cn("bg-popover text-popover-foreground", className)}
      {...props}
    />
  )
}

type NativeSelectOptGroupProps = Omit<React.ComponentProps<"optgroup">, "className"> & {
  className?: string
}

/** A labelled group of options, under its `label`. */
function NativeSelectOptGroup({ className, ...props }: NativeSelectOptGroupProps) {
  return (
    <optgroup
      data-slot="native-select-optgroup"
      className={cn("bg-popover text-popover-foreground", className)}
      {...props}
    />
  )
}

export {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
  nativeSelectVariants,
  type NativeSelectOptGroupProps,
  type NativeSelectOptionProps,
  type NativeSelectProps,
}
