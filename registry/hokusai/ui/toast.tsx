"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { CheckIcon, ExclamationMarkIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

/**
 * The app's toast manager. Call `toast.add({ title, description, type })`
 * from anywhere, even outside React; `<Toaster />` shows what it adds.
 * `type` is `success`, `error` or `warning` for a status mark, or unset.
 */
const toast = ToastPrimitive.createToastManager()

/** The toast manager of the nearest Toaster, with the list of its toasts. */
const useToast = ToastPrimitive.useToastManager

type ToasterProps = Omit<ToastPrimitive.Provider.Props, "children"> & {
  /** Element the toasts are portalled into. Defaults to document.body. */
  container?: ToastPrimitive.Portal.Props["container"]
  className?: string
  /** Optional: the app, so components inside can call useToast(). */
  children?: React.ReactNode
}

/**
 * Shows the toasts: a stack at the bottom end of the screen that fans out
 * while hovered or focused, with F6 to jump into it. Render it once, near
 * the root. It rises by `--toast-lift` when something sticky, like a SaveBar,
 * holds the foot of the screen.
 */
function Toaster({
  toastManager = toast,
  limit = defaults.toast.limit,
  timeout = defaults.toast.timeout,
  container,
  className,
  children,
}: ToasterProps) {
  return (
    <ToastPrimitive.Provider toastManager={toastManager} limit={limit} timeout={timeout}>
      {children}
      <ToastPrimitive.Portal container={container}>
        <ToastPrimitive.Viewport
          data-slot="toast-viewport"
          className={cn(
            "fixed end-4 bottom-[calc(var(--spacing)*4+var(--toast-lift,0px))] z-50 w-[calc(100vw-2rem)] outline-none sm:end-6 sm:bottom-[calc(var(--spacing)*6+var(--toast-lift,0px))] sm:w-96",
            "transition-[bottom] duration-base ease-standard in-data-[motion=reduced]:transition-none motion-reduce:transition-none",
            className,
          )}
        >
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()
  // Swipe toward the screen edge the stack sits against.
  const edge = useDirection() === "rtl" ? "left" : "right"
  return toasts.map((item) => <Toast key={item.id} toast={item} swipeDirection={["down", edge]} />)
}

const marks: Record<string, { icon: typeof CheckIcon; className: string }> = {
  success: { icon: CheckIcon, className: "bg-success text-success-foreground" },
  error: { icon: XIcon, className: "bg-destructive text-destructive-foreground" },
  warning: { icon: ExclamationMarkIcon, className: "bg-warning text-warning-foreground" },
}

/*
 * The stack, the entrance, the exit and the swipe are one transform, as Base
 * UI reads and writes it while a toast is swiped. Collapsed, each toast behind
 * the front one peeks out above it, a little smaller, clamped to the front
 * one's height. Expanded, they stand apart by a gap. A toast rises in from
 * four rise distances below and drops back out, or carries on the way it was
 * swiped; reduced motion makes that distance zero and keeps only the fades.
 * A leaving toast loses its measured height, so the height falls back to
 * zero rather than leaving the transform invalid.
 */
const toastClassName = [
  "[--toast-gap:calc(var(--spacing)*3)] [--toast-peek:calc(var(--spacing)*2.5)] [--toast-scale:calc(1-var(--toast-index)*0.05)] [--toast-travel:calc(var(--motion-distance)*4)]",
  "[--toast-y:calc(var(--toast-swipe-movement-y)-var(--toast-index)*var(--toast-peek)-(1-var(--toast-scale))*var(--toast-frontmost-height,var(--toast-height,0px)))] [--toast-s:var(--toast-scale)]",
  "data-expanded:[--toast-y:calc(var(--toast-swipe-movement-y)-var(--toast-offset-y)-var(--toast-index)*var(--toast-gap))] data-expanded:[--toast-s:1]",
  "[--toast-shift-x:0px] [--toast-shift-y:0px] data-starting-style:[--toast-shift-y:var(--toast-travel)] data-ending-style:[--toast-shift-y:var(--toast-travel)]",
  "data-ending-style:data-[swipe-direction=up]:[--toast-shift-y:calc(var(--toast-travel)*-1)]",
  "data-ending-style:data-[swipe-direction=right]:[--toast-shift-x:var(--toast-travel)] data-ending-style:data-[swipe-direction=right]:[--toast-shift-y:0px]",
  "data-ending-style:data-[swipe-direction=left]:[--toast-shift-x:calc(var(--toast-travel)*-1)] data-ending-style:data-[swipe-direction=left]:[--toast-shift-y:0px]",
  "[transform:translateX(calc(var(--toast-swipe-movement-x)+var(--toast-shift-x)))_translateY(calc(var(--toast-y)+var(--toast-shift-y)))_scale(var(--toast-s))]",
  "absolute end-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom cursor-default select-none",
  "h-(--toast-frontmost-height,var(--toast-height)) data-expanded:h-(--toast-height)",
  "rounded-popover border bg-popover text-popover-foreground shadow-popover outline-none focus-ring",
  "data-starting-style:opacity-0 data-ending-style:opacity-0 data-limited:opacity-0",
  "transition-[transform,opacity,height] duration-base ease-enter data-ending-style:duration-fast data-ending-style:ease-exit",
  "motion-reduce:transition-[opacity] in-data-[motion=reduced]:transition-[opacity]",
  // Bridges the gap to the next toast, so the stack stays open while the pointer crosses it.
  "after:absolute after:start-0 after:top-full after:h-[calc(var(--toast-gap)+1px)] after:w-full",
]

type ToastProps = Omit<ToastPrimitive.Root.Props, "className"> & { className?: string }

/** One toast: a status mark, the title and description, an optional action and a close button. */
function Toast({ className, toast: item, ...props }: ToastProps) {
  const mark = item.type ? marks[item.type] : undefined
  const Mark = mark?.icon
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      toast={item}
      className={cn(toastClassName, className)}
      {...props}
    >
      <ToastPrimitive.Content
        data-slot="toast-content"
        className="flex h-full items-center gap-3 overflow-hidden p-4 transition-opacity duration-base ease-standard data-behind:not-data-expanded:opacity-0"
      >
        {Mark ? (
          <span
            aria-hidden
            data-slot="toast-mark"
            className={cn(
              "flex size-5 shrink-0 items-center justify-center self-start rounded-toast-mark",
              mark.className,
            )}
          >
            <Mark className="size-3" strokeWidth={3} />
          </span>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <ToastPrimitive.Title
            data-slot="toast-title"
            className="text-sm/5 font-medium text-popover-foreground"
          />
          <ToastPrimitive.Description
            data-slot="toast-description"
            className="text-[0.8125rem]/5 text-pretty text-muted-foreground"
          />
        </div>
        <ToastPrimitive.Action
          data-slot="toast-action"
          render={<Button variant="outline" size="sm" className="shrink-0" />}
        />
        <ToastPrimitive.Close
          data-slot="toast-close"
          aria-label="Dismiss"
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="-me-2 shrink-0 self-start text-muted-foreground hover:text-foreground"
            />
          }
        >
          <XIcon aria-hidden />
        </ToastPrimitive.Close>
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  )
}

export { Toast, Toaster, toast, useToast, type ToastProps, type ToasterProps }
