import { Progress as ProgressPrimitive } from "@base-ui/react/progress"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

type ProgressProps = WithClassName<ProgressPrimitive.Root.Props>

/*
 * The bar grows to a new value at the slow duration; reduced motion sets it
 * at once. Without a value it is indeterminate: a third-long bar sweeps
 * across the track on a loop, or, with reduced motion, the whole track fades
 * in and out where it stands.
 */
const indicatorClassName = [
  "absolute inset-y-0 start-0 rounded-progress bg-primary ring-1 ring-control ring-inset",
  "transition-[width] duration-slow ease-standard motion-reduce:transition-none in-data-[motion=reduced]:transition-none",
  "data-indeterminate:w-[35%] data-indeterminate:animate-[hokusai-progress-sweep_calc(var(--motion-slow)*5)_var(--motion-ease-standard)_infinite]",
  "motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-[hokusai-progress-fade_calc(var(--motion-slow)*6)_var(--motion-ease-standard)_infinite]",
  "in-data-[motion=reduced]:data-indeterminate:w-full in-data-[motion=reduced]:data-indeterminate:animate-[hokusai-progress-fade_calc(var(--motion-slow)*6)_var(--motion-ease-standard)_infinite]",
]

/**
 * A Base UI progress bar for a task that takes a while: printing, an upload,
 * an export. Pass `value` (0 to 100 unless `max` says otherwise), or `null`
 * while the amount is unknown. Put a ProgressLabel and a ProgressValue
 * inside, and they sit on one row above the track.
 */
function Progress({ className, children, ...props }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        "group/progress grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2",
        className,
      )}
      {...props}
    >
      {children}
      <ProgressPrimitive.Track
        data-slot="progress-track"
        className="relative col-span-full h-2 overflow-hidden rounded-progress bg-muted ring-1 ring-control ring-inset"
      >
        <ProgressPrimitive.Indicator
          data-slot="progress-indicator"
          className={cn(indicatorClassName)}
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}

/** The task's visible name. It sits at the inline start of the row above the track. */
function ProgressLabel({ className, ...props }: WithClassName<ProgressPrimitive.Label.Props>) {
  return (
    <ProgressPrimitive.Label
      data-slot="progress-label"
      className={cn("text-sm leading-snug font-medium text-foreground", className)}
      {...props}
    />
  )
}

/**
 * The value as text at the inline end of the row: a percentage, or `format`
 * on the Progress. Pass children to say it your way:
 * `{(formatted, value) => `${value} of 2,400 sheets`}`.
 */
function ProgressValue({ className, ...props }: WithClassName<ProgressPrimitive.Value.Props>) {
  return (
    <ProgressPrimitive.Value
      data-slot="progress-value"
      className={cn(
        "col-start-2 justify-self-end text-sm text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    />
  )
}

export { Progress, ProgressLabel, ProgressValue, type ProgressProps }
