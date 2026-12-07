"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { sheetVariants } from "@/components/ui/sheet-variants"
import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/**
 * A sheet: a Base UI dialog that comes in from an edge of the screen, for a
 * panel of detail or a short task beside the page. Focus moves in and is
 * trapped, Esc and a click on the backdrop close it, and focus returns to the
 * trigger.
 */
function Sheet(props: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger(props: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetPortal(props: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetClose(props: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetBackdrop({ className, ...props }: WithClassName<SheetPrimitive.Backdrop.Props>) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-backdrop"
      className={cn("fixed inset-0 z-50 bg-overlay motion-fade", className)}
      {...props}
    />
  )
}

type SheetSide = "inline-end" | "inline-start" | "top" | "bottom"

type SheetContentProps = WithClassName<SheetPrimitive.Popup.Props> & {
  /** The edge it comes in from. The inline sides follow the reading direction. */
  side?: SheetSide
  /** Render the close button in the top corner. */
  showCloseButton?: boolean
  /** Element the sheet is portalled into. Defaults to document.body. */
  container?: SheetPrimitive.Portal.Props["container"]
}

function SheetContent({
  className,
  children,
  side = defaults.sheet.side,
  showCloseButton = true,
  container,
  ...props
}: SheetContentProps) {
  return (
    <SheetPortal container={container}>
      <SheetBackdrop />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        className={cn(sheetVariants({ side }), className)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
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
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

/** The title and description at the top, clear of the close button. */
function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 px-6 pe-14 pt-6 pb-4", className)}
      {...props}
    />
  )
}

/**
 * The sheet's content. It scrolls on its own, between the header and the
 * footer. Pass `render={<form />}` to make it the sheet's form.
 */
function SheetBody({
  className,
  render,
  ...props
}: Omit<useRender.ComponentProps<"div">, "className"> & { className?: string }) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        "data-slot": "sheet-body",
        className: cn("flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-2", className),
      } as React.ComponentProps<"div">,
      props,
    ),
  })
}

/** Actions at the foot of the sheet, over a rule: cancel first, the main action last. */
function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "mt-auto flex flex-col-reverse gap-2 border-t px-6 py-4 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: WithClassName<SheetPrimitive.Title.Props>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("type-heading text-lg leading-snug text-popover-foreground", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: WithClassName<SheetPrimitive.Description.Props>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm/relaxed text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetBackdrop,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
  sheetVariants,
  type SheetContentProps,
  type SheetSide,
}
