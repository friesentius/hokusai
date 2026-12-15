import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { Menubar as MenubarPrimitive } from "@base-ui/react/menubar"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/**
 * A Base UI menubar: a row of menus, like an application's File, Edit, View.
 * Put a Menu per item inside it, each a MenubarTrigger and a MenuContent
 * (from `@/components/ui/menu`, which supplies every item type). Arrow keys
 * move along the row and open and close a menu; once one is open, hovering
 * another trigger switches to it.
 */
function Menubar({ className, ...props }: WithClassName<MenubarPrimitive.Props>) {
  return (
    <MenubarPrimitive
      data-slot="menubar"
      className={cn("flex items-center gap-1 rounded-popover border bg-card p-1", className)}
      {...props}
    />
  )
}

/** The visible label of one menu in the row, such as "File". */
function MenubarTrigger({ className, ...props }: WithClassName<MenuPrimitive.Trigger.Props>) {
  return (
    <MenuPrimitive.Trigger
      data-slot="menubar-trigger"
      className={cn(
        "flex cursor-pointer items-center gap-1 rounded-popover-item px-3 py-1.5 text-sm focus-ring outline-none select-none",
        "transition-colors duration-fast ease-standard",
        "hover:bg-accent hover:text-accent-foreground data-popup-open:bg-accent data-popup-open:text-accent-foreground",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  )
}

export { Menubar, MenubarTrigger }
