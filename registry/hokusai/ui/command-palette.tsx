import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { SearchIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/** Reads a value that may be controlled, falling back to its own state when it is not. */
function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined,
): [T, (next: T) => void] {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const current = value ?? uncontrolled
  const setValue = React.useCallback(
    (next: T) => {
      if (value === undefined) setUncontrolled(next)
      onChange?.(next)
    },
    [value, onChange],
  )
  return [current, setValue]
}

const CommandPaletteContext = React.createContext<{
  open: boolean
  setOpen: (open: boolean) => void
} | null>(null)

function useCommandPaletteContext() {
  const context = React.useContext(CommandPaletteContext)
  if (!context) throw new Error("Command palette parts must be used inside a CommandPalette.")
  return context
}

interface CommandPaletteProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

/**
 * A Dialog whose body is an always-open, inline Combobox: a backdrop and a
 * floating list the reader filters by typing, for commands and search
 * across a whole app. Picking an item closes it; so does Esc or the
 * backdrop, through the same open state the inline combobox reads, so its
 * filter and highlight reset together with the dialog.
 */
function CommandPalette({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
}: CommandPaletteProps) {
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  return (
    <CommandPaletteContext.Provider value={{ open, setOpen }}>
      <DialogPrimitive.Root data-slot="command-palette" open={open} onOpenChange={setOpen}>
        {children}
      </DialogPrimitive.Root>
    </CommandPaletteContext.Provider>
  )
}

function CommandPaletteTrigger(props: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="command-palette-trigger" {...props} />
}

type CommandPaletteContentProps<Item> = WithClassName<
  Omit<ComboboxPrimitive.Root.Props<Item, false, Item>, "inline" | "open" | "onOpenChange">
> & {
  /** Element the dialog is portalled into. Defaults to document.body. */
  container?: DialogPrimitive.Portal.Props["container"]
}

/** The backdrop, the panel and the inline combobox that fills it. */
function CommandPaletteContent<Item>({
  className,
  container,
  onValueChange,
  autoHighlight = true,
  children,
  ...props
}: CommandPaletteContentProps<Item>) {
  const { open, setOpen } = useCommandPaletteContext()
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Backdrop
        data-slot="command-palette-backdrop"
        className="fixed inset-0 z-50 bg-overlay motion-fade"
      />
      <DialogPrimitive.Viewport
        data-slot="command-palette-viewport"
        className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh] sm:p-6 sm:pt-[14vh]"
      >
        <DialogPrimitive.Popup
          data-slot="command-palette-content"
          aria-label="Command palette"
          className={cn(
            "flex max-h-[70vh] w-full max-w-xl motion-pop flex-col overflow-hidden rounded-popover border bg-popover text-popover-foreground shadow-popover outline-none",
            "data-instant:transition-none",
            className,
          )}
        >
          <ComboboxPrimitive.Root
            inline
            open={open}
            onOpenChange={setOpen}
            autoHighlight={autoHighlight}
            onValueChange={(value, details) => {
              onValueChange?.(value, details)
              setOpen(false)
            }}
            {...props}
          >
            {children}
          </ComboboxPrimitive.Root>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  )
}

/** The field the reader types in to filter the list, with a search icon at the start. */
function CommandPaletteInput({
  className,
  ...props
}: WithClassName<ComboboxPrimitive.Input.Props>) {
  return (
    <div
      data-slot="command-palette-input-group"
      className="flex items-center gap-2 border-b ps-3 pe-2"
    >
      <SearchIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      <ComboboxPrimitive.Input
        data-slot="command-palette-input"
        className={cn(
          "h-11 w-full min-w-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm",
          className,
        )}
        {...props}
      />
    </div>
  )
}

/** The list of items. Pass a function child to render each filtered item. */
function CommandPaletteList({ className, ...props }: WithClassName<ComboboxPrimitive.List.Props>) {
  return (
    <ComboboxPrimitive.List
      data-slot="command-palette-list"
      className={cn(
        "min-h-0 flex-1 scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0",
        className,
      )}
      {...props}
    />
  )
}

/** One command. Lead with an icon, follow with a CommandPaletteShortcut. */
function CommandPaletteItem({ className, ...props }: WithClassName<ComboboxPrimitive.Item.Props>) {
  return (
    <ComboboxPrimitive.Item
      data-slot="command-palette-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-popover-item py-1.5 ps-2 pe-2 text-sm outline-none select-none",
        "transition-[color,background-color] duration-fast ease-standard",
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  )
}

/** A keyboard hint at the end of a CommandPaletteItem. Put Kbd elements inside it. */
function CommandPaletteShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-palette-shortcut"
      className={cn("ms-auto flex items-center gap-1 text-muted-foreground", className)}
      {...props}
    />
  )
}

/** What shows when nothing matches. It stays mounted, so screen readers hear the change. */
function CommandPaletteEmpty({
  className,
  ...props
}: WithClassName<ComboboxPrimitive.Empty.Props>) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="command-palette-empty"
      className={cn(
        "px-3 py-6 text-center text-sm text-pretty text-muted-foreground empty:p-0",
        className,
      )}
      {...props}
    />
  )
}

function CommandPaletteGroup({
  className,
  ...props
}: WithClassName<ComboboxPrimitive.Group.Props>) {
  return (
    <ComboboxPrimitive.Group
      data-slot="command-palette-group"
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

function CommandPaletteGroupLabel({
  className,
  ...props
}: WithClassName<ComboboxPrimitive.GroupLabel.Props>) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="command-palette-group-label"
      className={cn("px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

/** Renders a group's filtered items: `<CommandPaletteCollection>{(item) => …}</CommandPaletteCollection>`. */
function CommandPaletteCollection(props: ComboboxPrimitive.Collection.Props) {
  return <ComboboxPrimitive.Collection {...props} />
}

function CommandPaletteSeparator({
  className,
  ...props
}: WithClassName<ComboboxPrimitive.Separator.Props>) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="command-palette-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

export {
  CommandPalette,
  CommandPaletteCollection,
  CommandPaletteContent,
  CommandPaletteEmpty,
  CommandPaletteGroup,
  CommandPaletteGroupLabel,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList,
  CommandPaletteSeparator,
  CommandPaletteShortcut,
  CommandPaletteTrigger,
  type CommandPaletteContentProps,
}
