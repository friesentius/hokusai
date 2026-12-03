import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/**
 * A Base UI context menu: a list of actions at the pointer, opened by a
 * right click or Shift+F10. It shares Menu's popup and items (MenuItem,
 * MenuGroup, MenuSeparator, MenuCheckboxItem, MenuRadioGroup, MenuRadioItem,
 * MenuSub and its parts, MenuShortcut, from `@/components/ui/menu`), so build
 * its content from those. Use it for actions on the element under the
 * pointer: a row, a canvas object, a file. A button that opens the same
 * actions takes a Menu.
 */
function ContextMenu(props: ContextMenuPrimitive.Root.Props) {
  return <ContextMenuPrimitive.Root {...props} />
}

/** The surface that opens the menu on a right click. Renders its child in place. */
function ContextMenuTrigger({
  className,
  ...props
}: WithClassName<ContextMenuPrimitive.Trigger.Props>) {
  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      className={cn(className)}
      {...props}
    />
  )
}

type ContextMenuContentProps = WithClassName<ContextMenuPrimitive.Popup.Props> & {
  /** Element the menu is portalled into. Defaults to document.body. */
  container?: ContextMenuPrimitive.Portal.Props["container"]
}

const contentClassName = [
  "max-h-(--available-height) min-w-[calc(var(--spacing)*48)] motion-pop overflow-x-hidden overflow-y-auto rounded-popover border bg-popover p-1 text-popover-foreground shadow-popover outline-none",
  "data-instant:transition-none",
]

/**
 * The popup list. It opens at the pointer and grows with motion-pop, turning
 * to the side it opened on, like every floating surface.
 */
function ContextMenuContent({ className, container, ...props }: ContextMenuContentProps) {
  return (
    <ContextMenuPrimitive.Portal container={container}>
      <ContextMenuPrimitive.Positioner className="z-50 outline-none">
        <ContextMenuPrimitive.Popup
          data-slot="context-menu-content"
          className={cn(contentClassName, className)}
          {...props}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  )
}

export { ContextMenu, ContextMenuContent, ContextMenuTrigger, type ContextMenuContentProps }
