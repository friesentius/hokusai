import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog"
import { cva, type VariantProps } from "class-variance-authority"

import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/**
 * A Base UI alert dialog: a Dialog that asks for an answer before anything
 * else happens. A click outside does not close it; Esc or the cancel button
 * does, and focus starts on the cancel button, so a stray Enter never confirms.
 */
function AlertDialog(props: AlertDialogPrimitive.Root.Props) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger(props: AlertDialogPrimitive.Trigger.Props) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
}

function AlertDialogPortal(props: AlertDialogPrimitive.Portal.Props) {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
}

function AlertDialogBackdrop({
  className,
  ...props
}: WithClassName<AlertDialogPrimitive.Backdrop.Props>) {
  return (
    <AlertDialogPrimitive.Backdrop
      data-slot="alert-dialog-backdrop"
      className={cn("fixed inset-0 z-50 bg-overlay motion-fade", className)}
      {...props}
    />
  )
}

type AlertDialogContentProps = WithClassName<AlertDialogPrimitive.Popup.Props> & {
  /** Element the dialog is portalled into. Defaults to document.body. */
  container?: AlertDialogPrimitive.Portal.Props["container"]
}

/** The Dialog's surface and motion, without a close button in the corner: the footer answers. */
function AlertDialogContent({ className, container, ...props }: AlertDialogContentProps) {
  return (
    <AlertDialogPortal container={container}>
      <AlertDialogBackdrop />
      <AlertDialogPrimitive.Viewport
        data-slot="alert-dialog-viewport"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      >
        <AlertDialogPrimitive.Popup
          data-slot="alert-dialog-content"
          className={cn(
            "group/alert-dialog relative grid max-h-full w-full max-w-dialog motion-pop grid-cols-1 gap-5 overflow-y-auto rounded-dialog border bg-popover p-6 text-sm text-popover-foreground shadow-dialog outline-none",
            className,
          )}
          {...props}
        />
      </AlertDialogPrimitive.Viewport>
    </AlertDialogPortal>
  )
}

/** The title and description, with an AlertDialogMedia icon at the inline start if there is one. */
function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "grid auto-rows-min grid-cols-1 items-start gap-1.5",
        "has-data-[slot=alert-dialog-media]:grid-cols-[auto_minmax(0,1fr)] has-data-[slot=alert-dialog-media]:gap-x-4",
        className,
      )}
      {...props}
    />
  )
}

const alertDialogMediaVariants = cva(
  [
    "row-span-2 flex size-10 shrink-0 items-center justify-center rounded-alert-dialog-media",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  ],
  {
    variants: {
      variant: {
        default: "bg-muted text-foreground",
        destructive: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

type AlertDialogMediaProps = React.ComponentProps<"div"> &
  VariantProps<typeof alertDialogMediaVariants>

/** An icon that says what kind of question this is. `destructive` for one that loses work. */
function AlertDialogMedia({ className, variant = "default", ...props }: AlertDialogMediaProps) {
  return (
    <div
      data-slot="alert-dialog-media"
      data-variant={variant}
      aria-hidden
      className={cn(alertDialogMediaVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertDialogTitle({
  className,
  ...props
}: WithClassName<AlertDialogPrimitive.Title.Props>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn(
        "type-heading text-lg leading-snug text-popover-foreground",
        "group-has-data-[slot=alert-dialog-media]/alert-dialog:col-start-2",
        className,
      )}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: WithClassName<AlertDialogPrimitive.Description.Props>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn(
        "text-sm/relaxed text-pretty text-muted-foreground",
        "group-has-data-[slot=alert-dialog-media]/alert-dialog:col-start-2",
        className,
      )}
      {...props}
    />
  )
}

/** The answers: the cancel button first, the action last. They stack on a narrow screen. */
function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  )
}

type AlertDialogButtonProps = WithClassName<AlertDialogPrimitive.Close.Props> &
  Pick<ButtonProps, "variant" | "size">

/** Answers no and closes. An outline Button unless `variant` says otherwise. */
function AlertDialogCancel({
  className,
  variant = "outline",
  size,
  ...props
}: AlertDialogButtonProps) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      render={<Button variant={variant} size={size} className={className} />}
      {...props}
    />
  )
}

/**
 * Answers yes and closes. Say what it does ("Cancel run", "Delete proof"), and
 * pass `variant="destructive"` when it loses work. To keep the dialog open
 * while the action runs, control `open` on the AlertDialog and use a Button.
 */
function AlertDialogAction({
  className,
  variant = "default",
  size,
  ...props
}: AlertDialogButtonProps) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-action"
      render={<Button variant={variant} size={size} className={className} />}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBackdrop,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
  alertDialogMediaVariants,
  type AlertDialogButtonProps,
  type AlertDialogContentProps,
  type AlertDialogMediaProps,
}
