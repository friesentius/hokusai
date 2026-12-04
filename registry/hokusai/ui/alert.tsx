"use client"

import * as React from "react"
import { CheckIcon, InfoIcon, TriangleAlertIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type AlertVariant = "info" | "success" | "warning" | "destructive"

const markIcons: Record<AlertVariant, React.ComponentType<{ className?: string }>> = {
  info: InfoIcon,
  success: CheckIcon,
  warning: TriangleAlertIcon,
  destructive: XIcon,
}

/*
 * The tone shows as a small solid disc in its status colour, which every
 * preset holds to 4.5:1 against its own foreground, so the box itself stays a
 * quiet bordered surface in every preset and colour theme. Only an error
 * takes a destructive border as well.
 */
const markFills: Record<AlertVariant, string> = {
  info: "bg-primary text-primary-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  destructive: "bg-destructive text-destructive-foreground",
}

type AlertContextValue = { close: () => void }

const AlertContext = React.createContext<AlertContextValue | null>(null)

type Phase = "open" | "starting" | "ending" | "closed"

/**
 * Keeps the alert mounted while it leaves, so its exit transition plays
 * before it unmounts, and marks it `data-starting-style` for one frame when
 * it opens again, so it enters on the same transition. The first render never
 * enters: an alert that is there when the page loads is simply there.
 */
function usePresence(open: boolean, ref: React.RefObject<HTMLDivElement | null>) {
  const [phase, setPhase] = React.useState<Phase>(open ? "open" : "closed")
  const [wasOpen, setWasOpen] = React.useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setPhase(phase === "open" ? phase : "starting")
    else setPhase(phase === "closed" ? phase : "ending")
  }

  React.useEffect(() => {
    if (phase !== "starting") return
    const frame = requestAnimationFrame(() => setPhase("open"))
    return () => cancelAnimationFrame(frame)
  }, [phase])

  React.useEffect(() => {
    if (phase !== "ending") return
    const element = ref.current
    if (!element || typeof element.getAnimations !== "function") {
      setPhase("closed")
      return
    }
    let cancelled = false
    // Wait a frame for the ending style to start its transitions, then for them to finish.
    const frame = requestAnimationFrame(() => {
      Promise.all(element.getAnimations().map((animation) => animation.finished))
        .catch(() => undefined)
        .then(() => {
          if (!cancelled) setPhase("closed")
        })
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [phase, ref])

  return phase
}

type AlertProps = Omit<React.ComponentProps<"div">, "className" | "title"> & {
  className?: string
  variant?: AlertVariant
  /** The disc at the inline start. Unset, it is the variant's own mark; `null` hides it. */
  icon?: React.ReactNode
  /** Whether it shows. Leave unset for an alert that is always there until dismissed. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * An inline message about the page or a form: a failed save, a plan limit,
 * a finished import. `AlertTitle` says what happened, `AlertDescription`
 * the one detail that matters, `AlertAction` holds a retry or a link, and
 * `AlertClose` dismisses it. An error is announced at once
 * (`role="alert"`); every other variant is a polite status.
 *
 * Opening and closing rise and fade on the shared motion pattern; reduced
 * motion keeps only the fade. Control `open` to show it after something
 * happens: an alert already open on the first render never animates in.
 */
function Alert({
  className,
  variant = "info",
  icon,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  children,
  ...props
}: AlertProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolled
  const ref = React.useRef<HTMLDivElement>(null)
  const phase = usePresence(open, ref)

  const context = React.useMemo<AlertContextValue>(
    () => ({
      close: () => {
        if (openProp === undefined) setUncontrolled(false)
        onOpenChange?.(false)
      },
    }),
    [openProp, onOpenChange],
  )

  if (phase === "closed") return null

  const Mark = markIcons[variant]
  const mark =
    icon === null ? null : (
      <span
        aria-hidden
        data-slot="alert-mark"
        className={cn(
          "mt-px flex size-5 shrink-0 items-center justify-center rounded-alert-mark [&_svg]:size-3 [&_svg]:stroke-3",
          markFills[variant],
        )}
      >
        {icon ?? <Mark />}
      </span>
    )

  return (
    <AlertContext.Provider value={context}>
      <div
        ref={ref}
        role={variant === "destructive" ? "alert" : "status"}
        data-slot="alert"
        data-variant={variant}
        data-starting-style={phase === "starting" ? "" : undefined}
        data-ending-style={phase === "ending" ? "" : undefined}
        className={cn(
          "@container/alert relative flex w-full items-start gap-3 rounded-alert border bg-card p-4 text-sm text-card-foreground has-data-[slot=alert-close]:pe-11",
          "motion-rise",
          variant === "destructive" && "border-destructive/60",
          className,
        )}
        {...props}
      >
        {mark}
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-x-4 gap-y-1 @md/alert:grid-cols-[minmax(0,1fr)_auto]">
          {children}
        </div>
      </div>
    </AlertContext.Provider>
  )
}

/** What happened, in a few words. */
function AlertTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="alert-title"
      className={cn("col-start-1 min-w-0 leading-5 font-medium text-pretty", className)}
      {...props}
    />
  )
}

/** The one detail that matters, under the title. */
function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-1 min-w-0 text-pretty text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-3",
        className,
      )}
      {...props}
    />
  )
}

/**
 * An action: a retry, an upgrade, a link. It sits at the end of the title
 * row on a wide alert and drops under the text on a narrow one.
 */
function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn(
        "col-start-1 mt-2 flex flex-wrap items-center gap-2 @md/alert:col-start-2 @md/alert:row-span-2 @md/alert:row-start-1 @md/alert:mt-0 @md/alert:self-center",
        className,
      )}
      {...props}
    />
  )
}

type AlertCloseProps = Omit<React.ComponentProps<typeof Button>, "children"> & {
  /** The button's accessible name. */
  label?: string
}

/** Dismisses the alert: it leaves on the exit motion, then unmounts. */
function AlertClose({ className, label = "Dismiss", onClick, ...props }: AlertCloseProps) {
  const context = React.useContext(AlertContext)
  return (
    <Button
      data-slot="alert-close"
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      className={cn("absolute end-2 top-2 size-7 text-muted-foreground", className)}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) context?.close()
      }}
      {...props}
    >
      <XIcon aria-hidden />
    </Button>
  )
}

export {
  Alert,
  AlertAction,
  AlertClose,
  AlertDescription,
  AlertTitle,
  type AlertCloseProps,
  type AlertProps,
  type AlertVariant,
}
