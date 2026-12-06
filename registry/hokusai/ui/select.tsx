import { Select as SelectPrimitive } from "@base-ui/react/select"
import { cva, type VariantProps } from "class-variance-authority"
import { CheckIcon, ChevronDownIcon, ChevronsUpDownIcon, ChevronUpIcon } from "lucide-react"

import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/**
 * A Base UI select: one value from a list in a popup. Pass `items` so the
 * trigger shows the chosen item's label rather than its value.
 */
function Select<Value, Multiple extends boolean | undefined = false>(
  props: SelectPrimitive.Root.Props<Value, Multiple>,
) {
  return <SelectPrimitive.Root {...props} />
}

/** Labels the trigger. Clicking it focuses the trigger without opening the list. */
function SelectLabel({ className, ...props }: WithClassName<SelectPrimitive.Label.Props>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn(
        "flex w-fit cursor-default items-center gap-2 text-sm/[1.25rem] font-medium text-foreground select-none",
        "data-disabled:cursor-not-allowed data-disabled:opacity-60",
        className,
      )}
      {...props}
    />
  )
}

const selectTriggerVariants = cva(
  [
    "flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-input border border-input bg-input-background px-3 text-start text-sm whitespace-nowrap text-foreground shadow-input outline-none select-none",
    "transition-[color,background-color,border-color,box-shadow] duration-fast ease-standard",
    "focus-ring",
    "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:opacity-60",
    "aria-invalid:border-destructive aria-invalid:[--ring:var(--destructive)] data-invalid:border-destructive data-invalid:[--ring:var(--destructive)]",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      size: {
        sm: "h-8 px-2.5 text-[0.8125rem]",
        default: "h-9",
      },
    },
    defaultVariants: defaults.select,
  },
)

type SelectTriggerProps = WithClassName<SelectPrimitive.Trigger.Props> &
  VariantProps<typeof selectTriggerVariants>

/** The field that shows the value and opens the list. It reads the Input's tokens. */
function SelectTrigger({
  className,
  size = defaults.select.size,
  children,
  ...props
}: SelectTriggerProps) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(selectTriggerVariants({ size }), className)}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon data-slot="select-icon" className="flex text-muted-foreground">
        <ChevronsUpDownIcon aria-hidden />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

/** The chosen item's label, or `placeholder` while nothing is chosen. */
function SelectValue({ className, ...props }: WithClassName<SelectPrimitive.Value.Props>) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("min-w-0 flex-1 truncate data-placeholder:text-muted-foreground", className)}
      {...props}
    />
  )
}

type SelectContentProps = WithClassName<SelectPrimitive.Popup.Props> &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  > & {
    /** Element the list is portalled into. Defaults to document.body. */
    container?: SelectPrimitive.Portal.Props["container"]
  }

/**
 * The popup list. By default it opens over the trigger with the chosen item
 * on top of the value, and fades in place; with `alignItemWithTrigger={false}`
 * (or on touch) it drops below the trigger and pops from it.
 */
function SelectContent({
  className,
  children,
  container,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: SelectContentProps) {
  return (
    <SelectPrimitive.Portal container={container}>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="z-50 outline-none select-none"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            "group/select relative max-h-(--available-height) min-w-(--anchor-width) motion-pop overflow-hidden rounded-select border bg-popover text-popover-foreground shadow-select outline-none",
            // Over the trigger there is nowhere to grow from: fade in place.
            "data-[side=none]:[--motion-pop-scale:1]",
            className,
          )}
          {...props}
        >
          <SelectPrimitive.ScrollUpArrow
            data-slot="select-scroll-up"
            className="top-0 z-10 flex h-6 w-full cursor-default items-center justify-center bg-popover text-muted-foreground [&_svg]:size-4"
          >
            <ChevronUpIcon aria-hidden />
          </SelectPrimitive.ScrollUpArrow>
          <SelectPrimitive.List data-slot="select-list" className="scroll-py-6 p-1">
            {children}
          </SelectPrimitive.List>
          <SelectPrimitive.ScrollDownArrow
            data-slot="select-scroll-down"
            className="bottom-0 z-10 flex h-6 w-full cursor-default items-center justify-center bg-popover text-muted-foreground [&_svg]:size-4"
          >
            <ChevronDownIcon aria-hidden />
          </SelectPrimitive.ScrollDownArrow>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectItem({ className, children, ...props }: WithClassName<SelectPrimitive.Item.Props>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-select-item py-1.5 ps-2 pe-8 text-sm outline-none select-none",
        "transition-[color,background-color] duration-fast ease-standard",
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText
        data-slot="select-item-text"
        className="flex min-w-0 flex-1 items-center gap-2 truncate"
      >
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        data-slot="select-item-indicator"
        className="absolute end-2 flex size-4 items-center justify-center"
      >
        <CheckIcon aria-hidden />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectGroup({ className, ...props }: WithClassName<SelectPrimitive.Group.Props>) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

function SelectGroupLabel({
  className,
  ...props
}: WithClassName<SelectPrimitive.GroupLabel.Props>) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-group-label"
      className={cn("px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectSeparator({ className, ...props }: WithClassName<SelectPrimitive.Separator.Props>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  selectTriggerVariants,
  type SelectContentProps,
  type SelectTriggerProps,
}
