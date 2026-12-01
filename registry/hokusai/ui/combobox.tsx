import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { CheckIcon, ChevronsUpDownIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/**
 * A Base UI combobox: a Select you can type in to narrow the list. Pass
 * `items` so it can filter them and show the empty state, and `multiple` to
 * choose several, which show as chips in the field. The first match is
 * highlighted as you type, so Enter chooses it.
 */
function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>({
  autoHighlight = true,
  ...props
}: ComboboxPrimitive.Root.Props<Value, Multiple, Item>) {
  return <ComboboxPrimitive.Root autoHighlight={autoHighlight} {...props} />
}

/*
 * The field wears the Input's tokens (fill, border, corners), with the focus
 * ring and the invalid border on the whole group while you type in it.
 */
const fieldClassName = [
  "relative flex w-full min-w-0 items-center rounded-input border border-input bg-input-background text-foreground shadow-input",
  "transition-[color,background-color,border-color,box-shadow] duration-fast ease-standard",
  "has-[input:focus-visible]:outline-(length:--focus-width) has-[input:focus-visible]:outline-offset-(--focus-offset) has-[input:focus-visible]:outline-ring",
  "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:opacity-60",
  "has-aria-invalid:border-destructive has-aria-invalid:[--ring:var(--destructive)] data-invalid:border-destructive data-invalid:[--ring:var(--destructive)]",
]

/** A button one spacing unit inside the field: the clear and open buttons. */
const insetButtonClassName = [
  "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-combobox-inset text-muted-foreground outline-none",
  "transition-[color,background-color,scale,translate] duration-fast ease-standard hover:bg-accent hover:text-accent-foreground",
  "motion-press focus-ring disabled:pointer-events-none data-disabled:pointer-events-none",
  "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
]

type ComboboxInputProps = WithClassName<ComboboxPrimitive.Input.Props> & {
  /** Show the button that opens the list at the inline end. */
  showTrigger?: boolean
  /** Show a button that clears the value while there is one. */
  showClear?: boolean
}

/**
 * The field you type in to filter the list, with the button that opens it.
 * Label it with a FieldLabel in a Field, as you would an Input. A chosen
 * value too long for the field ends in an ellipsis.
 */
function ComboboxInput({
  className,
  showTrigger = true,
  showClear = false,
  disabled,
  ...props
}: ComboboxInputProps) {
  return (
    <ComboboxPrimitive.InputGroup
      data-slot="combobox-input-group"
      className={cn(fieldClassName, "h-9 gap-0.5 pe-1", className)}
    >
      <ComboboxPrimitive.Input
        data-slot="combobox-input"
        disabled={disabled}
        className="h-full min-w-0 flex-1 bg-transparent ps-3 pe-1 text-base text-ellipsis outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm"
        {...props}
      />
      {showClear && (
        <ComboboxPrimitive.Clear
          data-slot="combobox-clear"
          aria-label="Clear"
          disabled={disabled}
          className={cn(insetButtonClassName)}
        >
          <XIcon aria-hidden />
        </ComboboxPrimitive.Clear>
      )}
      {showTrigger && (
        <ComboboxPrimitive.Trigger
          data-slot="combobox-trigger"
          aria-label="Show options"
          disabled={disabled}
          className={cn(insetButtonClassName)}
        >
          <ChevronsUpDownIcon aria-hidden />
        </ComboboxPrimitive.Trigger>
      )}
    </ComboboxPrimitive.InputGroup>
  )
}

/**
 * The field of a `multiple` combobox: the chosen values as chips, then the
 * input. Arrow Left from the start of the input moves into the chips;
 * Backspace or Delete removes the focused one.
 */
function ComboboxChips({
  className,
  children,
  ...props
}: WithClassName<ComboboxPrimitive.InputGroup.Props>) {
  return (
    <ComboboxPrimitive.InputGroup
      data-slot="combobox-chips"
      className={cn(fieldClassName, "min-h-9 cursor-text p-1", className)}
      {...props}
    >
      <ComboboxPrimitive.Chips className="flex w-full flex-wrap items-center gap-1">
        {children}
      </ComboboxPrimitive.Chips>
    </ComboboxPrimitive.InputGroup>
  )
}

type ComboboxChipProps = WithClassName<ComboboxPrimitive.Chip.Props> & {
  /** The remove button's name. Defaults to "Remove" and the chip's text. */
  removeLabel?: string
}

/** One chosen value in a ComboboxChips field, with a button that removes it. */
function ComboboxChip({ className, children, removeLabel, ...props }: ComboboxChipProps) {
  const label = removeLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove")
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={cn(
        "flex h-6 max-w-full cursor-default items-center gap-0.5 rounded-combobox-inset bg-secondary ps-2 pe-0.5 text-[0.8125rem] font-medium text-secondary-foreground outline-none",
        "focus-ring data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        className,
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      <ComboboxPrimitive.ChipRemove
        data-slot="combobox-chip-remove"
        aria-label={label}
        className={cn(
          "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-combobox-inset text-secondary-foreground/70 outline-none",
          "motion-press transition-[color,background-color,scale,translate] duration-fast ease-standard hover:bg-foreground/10 hover:text-secondary-foreground",
          "[&_svg]:pointer-events-none [&_svg]:size-3.5",
        )}
      >
        <XIcon aria-hidden />
      </ComboboxPrimitive.ChipRemove>
    </ComboboxPrimitive.Chip>
  )
}

/** The input inside ComboboxChips. It takes the room the chips leave. */
function ComboboxChipsInput({ className, ...props }: WithClassName<ComboboxPrimitive.Input.Props>) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-input"
      className={cn(
        "h-6 min-w-24 flex-1 bg-transparent px-1.5 text-base text-ellipsis outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm",
        className,
      )}
      {...props}
    />
  )
}

/** The chosen value, or a render function of it: `{(papers) => papers.map(…)}` for chips. */
function ComboboxValue(props: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value {...props} />
}

type ComboboxContentProps = WithClassName<ComboboxPrimitive.Popup.Props> &
  Pick<ComboboxPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & {
    /** Element the list is portalled into. Defaults to document.body. */
    container?: ComboboxPrimitive.Portal.Props["container"]
  }

/** The popup under the field, as wide as it, that holds the list and the empty state. */
function ComboboxContent({
  className,
  container,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  ...props
}: ComboboxContentProps) {
  return (
    <ComboboxPrimitive.Portal container={container}>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        className="z-50 outline-none"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          className={cn(
            "flex max-h-[min(var(--available-height),24rem)] w-(--anchor-width) max-w-(--available-width) motion-pop flex-col overflow-hidden rounded-popover border bg-popover text-popover-foreground shadow-popover outline-none",
            className,
          )}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

/** The list of items. Pass a function child to render each filtered item. */
function ComboboxList({ className, ...props }: WithClassName<ComboboxPrimitive.List.Props>) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        "min-h-0 flex-1 scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0",
        className,
      )}
      {...props}
    />
  )
}

/** One choice. The chosen ones carry a check at the inline end, as in a Select. */
function ComboboxItem({
  className,
  children,
  ...props
}: WithClassName<ComboboxPrimitive.Item.Props>) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-popover-item py-1.5 ps-2 pe-8 text-sm outline-none select-none",
        "transition-[color,background-color] duration-fast ease-standard",
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2 truncate">{children}</span>
      <ComboboxPrimitive.ItemIndicator
        data-slot="combobox-item-indicator"
        className="absolute end-2 flex size-4 items-center justify-center"
      >
        <CheckIcon aria-hidden />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}

/** What shows when nothing matches. It stays mounted, so screen readers hear the change. */
function ComboboxEmpty({ className, ...props }: WithClassName<ComboboxPrimitive.Empty.Props>) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "px-3 py-5 text-center text-sm text-pretty text-muted-foreground empty:p-0",
        className,
      )}
      {...props}
    />
  )
}

function ComboboxGroup({ className, ...props }: WithClassName<ComboboxPrimitive.Group.Props>) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

function ComboboxGroupLabel({
  className,
  ...props
}: WithClassName<ComboboxPrimitive.GroupLabel.Props>) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-group-label"
      className={cn("px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

/** Renders a group's filtered items: `<ComboboxCollection>{(item) => …}</ComboboxCollection>`. */
function ComboboxCollection(props: ComboboxPrimitive.Collection.Props) {
  return <ComboboxPrimitive.Collection {...props} />
}

function ComboboxSeparator({
  className,
  ...props
}: WithClassName<ComboboxPrimitive.Separator.Props>) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

export {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxSeparator,
  ComboboxValue,
  type ComboboxChipProps,
  type ComboboxContentProps,
  type ComboboxInputProps,
}
