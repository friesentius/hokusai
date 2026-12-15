import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu"
import { ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/**
 * A Base UI navigation menu: a row of links and menus for a site's own
 * navigation, with one shared popup that resizes and cross-fades between
 * items. Use it for the site's primary navigation; a single set of actions
 * on a page takes a Menu.
 */
function NavigationMenu<Value>({
  className,
  ...props
}: WithClassName<NavigationMenuPrimitive.Root.Props<Value>>) {
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      className={cn("relative", className)}
      {...props}
    />
  )
}

function NavigationMenuList({
  className,
  ...props
}: WithClassName<NavigationMenuPrimitive.List.Props>) {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={cn("flex items-center gap-1", className)}
      {...props}
    />
  )
}

function NavigationMenuItem(props: NavigationMenuPrimitive.Item.Props) {
  return <NavigationMenuPrimitive.Item data-slot="navigation-menu-item" {...props} />
}

const triggerClassName = [
  "focus-ring flex h-9 cursor-pointer items-center gap-1.5 rounded-popover-item px-3 text-sm outline-none select-none",
  "transition-colors duration-fast ease-standard",
  "data-popup-open:bg-accent data-popup-open:text-accent-foreground hover:bg-accent hover:text-accent-foreground",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
]

/** One item's visible label. A chevron turns over as its menu opens. */
function NavigationMenuTrigger({
  className,
  children,
  ...props
}: WithClassName<NavigationMenuPrimitive.Trigger.Props>) {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      className={cn(triggerClassName, className)}
      {...props}
    >
      {children}
      <NavigationMenuPrimitive.Icon className="flex items-center justify-center transition-[rotate] duration-fast ease-standard data-popup-open:rotate-180">
        <ChevronDownIcon aria-hidden className="size-3.5" />
      </NavigationMenuPrimitive.Icon>
    </NavigationMenuPrimitive.Trigger>
  )
}

/** A link in the row that navigates straight away, with no menu of its own. */
function NavigationMenuLinkTrigger({
  className,
  ...props
}: WithClassName<NavigationMenuPrimitive.Link.Props>) {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link-trigger"
      className={cn(triggerClassName, className)}
      {...props}
    />
  )
}

/**
 * One item's content, moved into the shared popup while its trigger is
 * active. It slides and fades along the row's axis as the active item
 * changes, and reduced motion keeps only the fade.
 */
function NavigationMenuContent({
  className,
  ...props
}: WithClassName<NavigationMenuPrimitive.Content.Props>) {
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      className={cn(
        "h-full w-max p-2",
        "transition-[opacity,translate] duration-base ease-standard",
        "data-ending-style:opacity-0 data-starting-style:opacity-0",
        "data-starting-style:data-[activation-direction=left]:translate-x-[calc(var(--motion-distance)*-1)] data-starting-style:data-[activation-direction=right]:translate-x-(--motion-distance)",
        "data-ending-style:data-[activation-direction=left]:translate-x-(--motion-distance) data-ending-style:data-[activation-direction=right]:translate-x-[calc(var(--motion-distance)*-1)]",
        "in-data-[motion=reduced]:transition-[opacity] motion-reduce:transition-[opacity]",
        className,
      )}
      {...props}
    />
  )
}

/** A link inside a NavigationMenuContent, such as one entry of an overview grid. */
function NavigationMenuLink({
  className,
  ...props
}: WithClassName<NavigationMenuPrimitive.Link.Props>) {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        "block rounded-popover-item p-2 text-start no-underline outline-none",
        "transition-colors duration-fast ease-standard",
        "hover:bg-accent hover:text-accent-foreground data-[active]:bg-accent data-[active]:text-accent-foreground",
        "focus-visible:bg-accent focus-visible:text-accent-foreground",
        className,
      )}
      {...props}
    />
  )
}

type NavigationMenuPopupProps = WithClassName<NavigationMenuPrimitive.Popup.Props> &
  Pick<NavigationMenuPrimitive.Positioner.Props, "sideOffset"> & {
    /** Element the menu is portalled into. Defaults to document.body. */
    container?: NavigationMenuPrimitive.Portal.Props["container"]
  }

/** The floating surface the active item's content renders into. */
function NavigationMenuPopup({
  className,
  container,
  sideOffset = 8,
  ...props
}: NavigationMenuPopupProps) {
  return (
    <NavigationMenuPrimitive.Portal container={container}>
      <NavigationMenuPrimitive.Positioner
        sideOffset={sideOffset}
        collisionPadding={8}
        className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-base ease-standard outline-none data-instant:transition-none"
      >
        <NavigationMenuPrimitive.Popup
          data-slot="navigation-menu-popup"
          className={cn(
            "relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) overflow-hidden rounded-popover border bg-popover text-popover-foreground shadow-popover outline-none",
            "transition-[opacity,scale,width,height] duration-base ease-standard",
            "data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-fast data-ending-style:ease-exit data-starting-style:scale-95 data-starting-style:opacity-0",
            "in-data-[motion=reduced]:transition-[opacity] motion-reduce:transition-[opacity]",
            className,
          )}
          {...props}
        >
          <NavigationMenuPrimitive.Viewport className="relative size-full overflow-hidden" />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  )
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkTrigger,
  NavigationMenuList,
  NavigationMenuPopup,
  NavigationMenuTrigger,
  type NavigationMenuPopupProps,
}
