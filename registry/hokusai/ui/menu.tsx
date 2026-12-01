import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/**
 * A Base UI menu: a list of actions in a popup, opened from a button. Arrow
 * keys move, typing jumps to an item, Enter chooses and Esc closes; focus
 * returns to the trigger.
 */
function Menu<Payload>(props: MenuPrimitive.Root.Props<Payload>) {
  return <MenuPrimitive.Root {...props} />
}

function MenuTrigger<Payload>(props: MenuPrimitive.Trigger.Props<Payload>) {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />
}

type PositionProps = Pick<
  MenuPrimitive.Positioner.Props,
  "align" | "alignOffset" | "side" | "sideOffset" | "collisionPadding"
>

type MenuContentProps = WithClassName<MenuPrimitive.Popup.Props> &
  PositionProps & {
    /** Element the menu is portalled into. Defaults to document.body. */
    container?: MenuPrimitive.Portal.Props["container"]
  }

const contentClassName = [
  "max-h-(--available-height) min-w-[max(var(--anchor-width),calc(var(--spacing)*48))] motion-pop overflow-x-hidden overflow-y-auto rounded-popover border bg-popover p-1 text-popover-foreground shadow-popover outline-none",
  "data-instant:transition-none",
]

/** The popup list. It grows from its trigger with motion-pop, like every floating surface. */
function MenuContent({
  className,
  container,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  collisionPadding,
  ...props
}: MenuContentProps) {
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={cn(contentClassName, className)}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

const itemClassName = [
  "group/menu-item relative flex w-full cursor-default items-center gap-2 rounded-popover-item px-2 py-1.5 text-sm outline-none select-none",
  "transition-[color,background-color] duration-fast ease-standard",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
]

type MenuItemProps = WithClassName<MenuPrimitive.Item.Props> & {
  /** `destructive` for an action that deletes or cannot be undone. */
  variant?: "default" | "destructive"
}

function MenuItem({ className, variant = "default", ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      data-variant={variant}
      className={cn(
        itemClassName,
        "data-[variant=destructive]:text-destructive data-[variant=destructive]:data-highlighted:bg-destructive data-[variant=destructive]:data-highlighted:text-destructive-foreground",
        className,
      )}
      {...props}
    />
  )
}

/** A menu item that navigates, rendered as a link. */
function MenuLinkItem({ className, ...props }: WithClassName<MenuPrimitive.LinkItem.Props>) {
  return (
    <MenuPrimitive.LinkItem
      data-slot="menu-link-item"
      className={cn(itemClassName, className)}
      {...props}
    />
  )
}

const indicatorClassName = "absolute end-2 flex size-4 motion-pop items-center justify-center"

/** A setting the menu toggles, ticked at the end like a chosen select item. */
function MenuCheckboxItem({
  className,
  children,
  ...props
}: WithClassName<MenuPrimitive.CheckboxItem.Props>) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="menu-checkbox-item"
      className={cn(itemClassName, "pe-8", className)}
      {...props}
    >
      {children}
      <MenuPrimitive.CheckboxItemIndicator
        data-slot="menu-checkbox-item-indicator"
        className={indicatorClassName}
      >
        <CheckIcon aria-hidden />
      </MenuPrimitive.CheckboxItemIndicator>
    </MenuPrimitive.CheckboxItem>
  )
}

function MenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="menu-radio-group" {...props} />
}

/** One choice of a MenuRadioGroup, marked with a dot at the end. */
function MenuRadioItem({
  className,
  children,
  ...props
}: WithClassName<MenuPrimitive.RadioItem.Props>) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="menu-radio-item"
      className={cn(itemClassName, "pe-8", className)}
      {...props}
    >
      {children}
      <MenuPrimitive.RadioItemIndicator
        data-slot="menu-radio-item-indicator"
        className={indicatorClassName}
      >
        <CircleIcon aria-hidden className="size-2 fill-current" />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  )
}

function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="menu-group" {...props} />
}

function MenuGroupLabel({ className, ...props }: WithClassName<MenuPrimitive.GroupLabel.Props>) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-group-label"
      className={cn("px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

function MenuSeparator({ className, ...props }: WithClassName<MenuPrimitive.Separator.Props>) {
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

/** A keyboard shortcut at the end of an item. It is a hint; bind the keys yourself. */
function MenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menu-shortcut"
      className={cn(
        "ms-auto ps-4 font-mono text-xs tracking-wide text-muted-foreground group-data-highlighted/menu-item:text-current",
        className,
      )}
      {...props}
    />
  )
}

/** A nested menu: a MenuSubTrigger and its MenuSubContent. */
function MenuSub(props: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot {...props} />
}

/** The item that opens a submenu, on hover, a click or the arrow key toward it. */
function MenuSubTrigger({
  className,
  children,
  ...props
}: WithClassName<MenuPrimitive.SubmenuTrigger.Props>) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="menu-sub-trigger"
      className={cn(
        itemClassName,
        "data-popup-open:bg-accent data-popup-open:text-accent-foreground",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon aria-hidden className="ms-auto text-muted-foreground rtl:rotate-180" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

/**
 * The submenu's popup. It opens at the inline end of its trigger, so it
 * flips under dir="rtl", with its first item level with the trigger.
 */
function MenuSubContent({
  side = "inline-end",
  sideOffset = 2,
  alignOffset = -5,
  ...props
}: MenuContentProps) {
  return (
    <MenuContent
      data-slot="menu-sub-content"
      side={side}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      {...props}
    />
  )
}

export {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  type MenuContentProps,
  type MenuItemProps,
}
