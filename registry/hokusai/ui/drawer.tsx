import * as React from "react"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/**
 * A Base UI drawer: a panel that rises from the bottom of the screen and can
 * be dragged back down to dismiss, for a short task or a menu on a touch
 * screen. A panel from any edge that is opened and closed by a button alone,
 * with no drag, takes a Sheet.
 */
function Drawer<Payload>(props: DrawerPrimitive.Root.Props<Payload>) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />
}

function DrawerTrigger<Payload>(props: DrawerPrimitive.Trigger.Props<Payload>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerClose(props: DrawerPrimitive.Close.Props) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerBackdrop({ className, ...props }: WithClassName<DrawerPrimitive.Backdrop.Props>) {
  return (
    <DrawerPrimitive.Backdrop
      data-slot="drawer-backdrop"
      className={cn(
        "fixed inset-0 z-50 bg-overlay motion-fade",
        "data-swiping:transition-none",
        className,
      )}
      {...props}
    />
  )
}

type DrawerContentProps = WithClassName<DrawerPrimitive.Popup.Props> & {
  /** Render the close button in the top corner. */
  showCloseButton?: boolean
  /** Element the drawer is portalled into. Defaults to document.body. */
  container?: DrawerPrimitive.Portal.Props["container"]
}

/*
 * The drawer rises from the bottom at duration-slow on the enter curve and
 * leaves one step faster on the exit curve; these are transitions, so a
 * drawer closed while it opens turns back from where it is. Dragging it
 * follows the pointer exactly through --drawer-swipe-movement-y. Reduced
 * motion drops the travel and fades it instead.
 */
function DrawerContent({
  className,
  children,
  showCloseButton = true,
  container,
  ...props
}: DrawerContentProps) {
  return (
    <DrawerPrimitive.Portal container={container}>
      <DrawerBackdrop />
      <DrawerPrimitive.Viewport className="fixed inset-0 z-50 flex items-end justify-center">
        <DrawerPrimitive.Popup
          data-slot="drawer-content"
          className={cn(
            "rounded-t-drawer flex max-h-[85%] w-full max-w-(--dialog-width) flex-col overflow-y-auto border bg-popover text-sm text-popover-foreground shadow-dialog outline-none",
            "translate-y-(--drawer-swipe-movement-y)",
            "transition-transform duration-slow ease-enter data-ending-style:duration-base data-ending-style:ease-exit",
            "data-ending-style:translate-y-[calc(100%+var(--drawer-swipe-movement-y))] data-starting-style:translate-y-[calc(100%+var(--drawer-swipe-movement-y))]",
            "in-data-[motion=reduced]:translate-y-0 in-data-[motion=reduced]:transition-[opacity] in-data-[motion=reduced]:data-ending-style:opacity-0 in-data-[motion=reduced]:data-starting-style:opacity-0",
            "motion-reduce:translate-y-0 motion-reduce:transition-[opacity] motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:opacity-0",
            className,
          )}
          {...props}
        >
          <div
            aria-hidden
            data-slot="drawer-handle"
            className="rounded-drawer mx-auto mt-3 h-1.5 w-10 shrink-0 bg-control"
          />
          {children}
          {showCloseButton && (
            <DrawerPrimitive.Close
              data-slot="drawer-close"
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="absolute end-3 top-3 text-muted-foreground hover:text-foreground"
                />
              }
            >
              <XIcon aria-hidden />
              <span className="sr-only">Close</span>
            </DrawerPrimitive.Close>
          )}
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  )
}

/** The title and description at the top of the drawer. */
function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn("flex flex-col gap-1.5 px-6 pt-5 pb-4 text-center sm:text-start", className)}
      {...props}
    />
  )
}

/** Actions at the foot of the drawer: the main action first on a phone, last on wider screens. */
function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "mt-auto flex flex-col gap-2 border-t px-6 py-4 sm:flex-row-reverse sm:justify-start",
        className,
      )}
      {...props}
    />
  )
}

function DrawerTitle({ className, ...props }: WithClassName<DrawerPrimitive.Title.Props>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("type-heading text-lg leading-snug text-popover-foreground", className)}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: WithClassName<DrawerPrimitive.Description.Props>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-sm/relaxed text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  type DrawerContentProps,
}
