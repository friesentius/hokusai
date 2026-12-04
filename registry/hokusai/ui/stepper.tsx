"use client"

import * as React from "react"
import { CheckIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type StepState = "done" | "current" | "upcoming"

type StepperContextValue = {
  value: number
  orientation: "horizontal" | "vertical"
  /** Set when steps can be clicked: going back to a done step, or anywhere when not linear. */
  onValueChange?: (step: number) => void
  linear: boolean
}

const StepperContext = React.createContext<StepperContextValue | null>(null)

type StepperItemContextValue = {
  step: number
  state: StepState
  invalid: boolean
  disabled: boolean
  interactive: boolean
}

const StepperItemContext = React.createContext<StepperItemContextValue | null>(null)

function useStepperItem(part: string): StepperItemContextValue {
  const item = React.useContext(StepperItemContext)
  if (!item) throw new Error(`${part} must be inside a StepperItem.`)
  return item
}

type StepperProps = Omit<React.ComponentProps<"nav">, "className" | "onChange"> & {
  className?: string
  /** The current step, counted from 0. Every step before it is done. */
  value: number
  /**
   * Makes steps clickable, calling back with the step chosen. In a linear
   * flow (the default) only done steps can be revisited.
   */
  onValueChange?: (step: number) => void
  /** Whether a step ahead of the current one can be chosen before it is reached. */
  linear?: boolean
  orientation?: "horizontal" | "vertical"
}

/**
 * Where a multi-step flow is: numbered steps joined by a line, done ones
 * ticked, the current one ringed. A navigation landmark of an ordered list,
 * so give it an `aria-label` ("Setup progress"); the current step carries
 * `aria-current="step"`.
 *
 * Horizontal steppers fit any width: below the `sm` container width only the
 * current step keeps its title in view, the rest keep their numbered
 * indicators and the line between, and every title stays readable to
 * assistive technology. Vertical steppers stack title and description beside
 * each indicator, for a checklist down a page.
 */
function Stepper({
  className,
  value,
  onValueChange,
  linear = true,
  orientation = "horizontal",
  children,
  ...props
}: StepperProps) {
  const context = React.useMemo(
    () => ({ value, onValueChange, linear, orientation }),
    [value, onValueChange, linear, orientation],
  )
  return (
    <StepperContext value={context}>
      <nav
        data-slot="stepper"
        data-orientation={orientation}
        className={cn("@container/stepper w-full min-w-0", className)}
        {...props}
      >
        <ol
          data-slot="stepper-list"
          className={cn(
            "flex",
            orientation === "horizontal" ? "items-start gap-2 @lg/stepper:gap-3" : "flex-col",
          )}
        >
          {children}
        </ol>
      </nav>
    </StepperContext>
  )
}

type StepperItemProps = Omit<React.ComponentProps<"li">, "className"> & {
  className?: string
  /** This step's place, counted from 0. */
  step: number
  /** Marks the step as needing attention: a destructive indicator in place of its number. */
  invalid?: boolean
  /** Keeps a step from being chosen, even when it is done. */
  disabled?: boolean
}

/** One step: a StepperTrigger, and a StepperSeparator before the next step. */
function StepperItem({
  className,
  step,
  invalid = false,
  disabled = false,
  ...props
}: StepperItemProps) {
  const stepper = React.useContext(StepperContext)
  if (!stepper) throw new Error("StepperItem must be inside a Stepper.")
  const state: StepState =
    step < stepper.value ? "done" : step === stepper.value ? "current" : "upcoming"
  const interactive =
    stepper.onValueChange !== undefined &&
    !disabled &&
    state !== "current" &&
    (state === "done" || !stepper.linear)
  const item = React.useMemo(
    () => ({ step, state, invalid, disabled, interactive }),
    [step, state, invalid, disabled, interactive],
  )
  return (
    <StepperItemContext value={item}>
      <li
        data-slot="stepper-item"
        data-state={state}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        aria-current={state === "current" ? "step" : undefined}
        className={cn(
          "group/stepper-item relative flex",
          stepper.orientation === "horizontal"
            ? // Narrow, the current step's title takes the room the others give up; it truncates
              // rather than pushing the row past its container.
              "min-w-0 flex-1 items-start gap-2 last:flex-none @max-lg/stepper:data-[state=current]:flex-[1_1_auto] @lg/stepper:gap-3"
            : "min-w-0 flex-col pb-6 last:pb-0",
          className,
        )}
        {...props}
      />
    </StepperItemContext>
  )
}

type StepperTriggerProps = Omit<React.ComponentProps<"button">, "className"> & {
  className?: string
}

/**
 * The step's indicator, title and description. It is a button when the
 * Stepper takes `onValueChange` and this step can be chosen, pressing like
 * any pressable surface; otherwise it is plain text.
 */
function StepperTrigger({ className, onClick, children, ...props }: StepperTriggerProps) {
  const stepper = React.useContext(StepperContext)
  const item = useStepperItem("StepperTrigger")
  const classes = cn(
    // The indicator spans the title and description rows, so text lines up beside it in both orientations.
    "group/stepper-trigger grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2.5 text-start",
    item.interactive &&
      "-m-1 motion-press cursor-pointer rounded-stepper-trigger p-1 focus-ring transition-[scale,translate] duration-fast ease-standard outline-none",
    className,
  )
  if (!item.interactive) {
    return (
      <div data-slot="stepper-trigger" className={classes}>
        {children}
      </div>
    )
  }
  return (
    <button
      type="button"
      data-slot="stepper-trigger"
      className={classes}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) stepper?.onValueChange?.(item.step)
      }}
      {...props}
    >
      {children}
    </button>
  )
}

type StepperIndicatorProps = Omit<React.ComponentProps<"span">, "className"> & {
  className?: string
}

/**
 * The step's mark: its number while upcoming or current, a tick once done
 * (it pops in on the shared pop pattern), a cross while invalid. Pass
 * children to show an icon of your own instead of the number.
 */
function StepperIndicator({ className, children, ...props }: StepperIndicatorProps) {
  const item = useStepperItem("StepperIndicator")
  const mark = item.invalid ? (
    <XIcon aria-hidden className="size-3.5 stroke-3" />
  ) : item.state === "done" ? (
    <CheckIcon aria-hidden className="size-3.5 stroke-3" />
  ) : (
    (children ?? <span className="tabular-nums">{item.step + 1}</span>)
  )
  return (
    <span
      data-slot="stepper-indicator"
      data-state={item.state}
      className={cn(
        "relative row-span-2 flex size-7 shrink-0 items-center justify-center rounded-stepper border text-[0.8125rem] font-medium",
        "transition-[color,background-color,border-color,box-shadow] duration-base ease-standard",
        "[&_svg:not([class*='size-'])]:size-3.5",
        item.state === "done" && "border-primary bg-primary text-primary-foreground",
        item.state === "current" &&
          "border-primary bg-background text-foreground ring-3 ring-ring/30",
        item.state === "upcoming" && "border-control bg-background text-muted-foreground",
        item.invalid && "border-destructive bg-destructive text-destructive-foreground ring-0",
        item.interactive &&
          item.state !== "done" &&
          !item.invalid &&
          "group-hover/stepper-trigger:border-foreground group-hover/stepper-trigger:text-foreground",
        item.interactive &&
          item.state === "done" &&
          !item.invalid &&
          "group-hover/stepper-trigger:bg-primary/90",
        className,
      )}
      {...props}
    >
      <span
        // Keyed by what it shows, so a tick or cross arriving pops in rather than swapping.
        key={item.invalid ? "invalid" : item.state === "done" ? "done" : "number"}
        className="flex items-center justify-center transition-[opacity,scale] duration-base ease-enter starting:scale-(--motion-pop-scale) starting:opacity-0"
      >
        {mark}
      </span>
      <span className="sr-only">
        {item.invalid
          ? ", needs attention"
          : item.state === "done"
            ? ", done"
            : item.state === "current"
              ? ", current step"
              : ""}
      </span>
    </span>
  )
}

/** The step's name, a few words. */
function StepperTitle({ className, ...props }: React.ComponentProps<"span">) {
  const item = useStepperItem("StepperTitle")
  const stepper = React.useContext(StepperContext)
  return (
    <span
      data-slot="stepper-title"
      className={cn(
        "col-start-2 min-w-0 truncate py-1 text-sm leading-5 transition-colors duration-fast ease-standard",
        item.state === "current" ? "font-medium text-foreground" : "text-muted-foreground",
        item.state === "done" && "text-foreground",
        item.invalid && "text-destructive",
        item.interactive && "group-hover/stepper-trigger:text-foreground",
        // On a narrow horizontal stepper only the current step keeps its title in view.
        stepper?.orientation === "horizontal" &&
          item.state !== "current" &&
          "@max-lg/stepper:sr-only",
        className,
      )}
      {...props}
    />
  )
}

/** A line under the title: what the step asks for, or what it settled on. */
function StepperDescription({ className, ...props }: React.ComponentProps<"span">) {
  const stepper = React.useContext(StepperContext)
  return (
    <span
      data-slot="stepper-description"
      className={cn(
        "col-start-2 -mt-0.5 block text-[0.8125rem] leading-5 text-pretty text-muted-foreground",
        stepper?.orientation === "horizontal" && "@max-lg/stepper:sr-only",
        className,
      )}
      {...props}
    />
  )
}

/**
 * The line to the next step. It fills with primary from the inline start
 * once its step is done, at the slow duration; reduced motion fills it at
 * once. Leave it out of the last step.
 */
function StepperSeparator({ className, ...props }: React.ComponentProps<"span">) {
  const stepper = React.useContext(StepperContext)
  const item = useStepperItem("StepperSeparator")
  const vertical = stepper?.orientation === "vertical"
  return (
    <span
      aria-hidden
      data-slot="stepper-separator"
      data-state={item.state}
      className={cn(
        "relative overflow-hidden bg-border",
        vertical
          ? "absolute start-[calc(var(--spacing)*3.5-0.5px)] top-[calc(var(--spacing)*8)] bottom-1 w-px"
          : "mt-3.5 h-px min-w-3 flex-1",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "absolute inset-0 bg-primary transition-[scale] duration-slow ease-standard",
          "in-data-[motion=reduced]:transition-none motion-reduce:transition-none",
          vertical ? "origin-top" : "ltr:origin-left rtl:origin-right",
          item.state === "done" ? "scale-100" : vertical ? "scale-y-0" : "scale-x-0",
        )}
      />
    </span>
  )
}

export {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
  type StepperItemProps,
  type StepperProps,
  type StepperTriggerProps,
}
