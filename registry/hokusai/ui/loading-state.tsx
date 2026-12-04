"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type LoadingStateProps = Omit<React.ComponentProps<"output">, "className"> & {
  className?: string
  /** What is loading, read by a screen reader once and shown shimmering. */
  label?: string
}

/** Chevron wavefront: how far into its own cycle each of the 3x3 dots starts pulsing. */
const DOTS = Array.from({ length: 9 }, (_, index) => {
  const row = Math.floor(index / 3)
  const column = index % 3
  return column + Math.abs(row - 1)
})

function useElapsed() {
  const [deciseconds, setDeciseconds] = React.useState(0)
  React.useEffect(() => {
    const id = window.setInterval(() => setDeciseconds((value) => value + 1), 100)
    return () => window.clearInterval(id)
  }, [])
  const seconds = deciseconds / 10
  if (seconds < 60) return `${seconds.toFixed(1)}s`
  return `${Math.floor(seconds / 60)}m ${(seconds % 60).toFixed(1)}s`
}

/**
 * A status for work with no progress to measure, long enough that a Spinner
 * alone reads as stuck: nine dots pulse in a wavefront (CSS Grid's own
 * direction-aware auto-placement sweeps it the other way under RTL with no
 * extra class, since the dots carry only a logical row and column, never a
 * physical side), a label shimmers beside them, and a live elapsed timer
 * counts up in tabular figures. The grid and the timer are `aria-hidden`:
 * a screen reader hears `label` once, through `<output>`'s own implicit
 * status role, rather than a fresh announcement every time the timer ticks.
 * The shimmering label is `aria-hidden` too, paired with an unselectable
 * `sr-only` twin holding the same text - a fully transparent
 * `background-clip: text` colour, confirmed live, is excluded from the
 * accessible name the same way a zero-size or `display: none` node would
 * be, even though it still paints visibly through the gradient, so the
 * visible text alone would read as empty to a screen reader.
 * Reduced motion freezes the grid at its dim resting opacity and the label
 * at a plain, fully opaque colour instead of sweeping either; the timer
 * keeps counting regardless, since it reports real elapsed time, not an
 * autonomous animation.
 */
function LoadingState({ className, label = "Loading", ...props }: LoadingStateProps) {
  const elapsed = useElapsed()
  return (
    <output
      data-slot="loading-state"
      className={cn("inline-flex w-fit items-center gap-2.5", className)}
      {...props}
    >
      <span
        aria-hidden
        data-slot="loading-state-grid"
        className="grid shrink-0 grid-cols-3 gap-0.5"
      >
        {DOTS.map((ring, index) => (
          <span
            // The dots are positional and never reorder.
            // oxlint-disable-next-line react/no-array-index-key
            key={index}
            style={{ animationDelay: `calc(var(--loading-state-cycle) * ${ring} / 7)` }}
            className={cn(
              "size-1 rounded-loading-state bg-foreground opacity-20",
              "[--loading-state-cycle:calc(var(--motion-base)*6)]",
              "animate-[hokusai-loading-state-pulse_calc(var(--motion-base)*6)_var(--motion-ease-standard)_infinite]",
              "in-data-[motion=reduced]:animate-none motion-reduce:animate-none",
            )}
          />
        ))}
      </span>
      <span
        aria-hidden
        data-slot="loading-state-label"
        className={cn(
          "bg-clip-text text-sm font-medium text-transparent",
          "bg-[linear-gradient(90deg,var(--muted-foreground)_35%,var(--foreground)_50%,var(--muted-foreground)_65%)]",
          "bg-size-[200%_100%] bg-no-repeat",
          "[--loading-state-label-from:150%] [--loading-state-label-to:-50%]",
          "rtl:[--loading-state-label-from:-50%] rtl:[--loading-state-label-to:150%]",
          "animate-[hokusai-loading-state-label-sweep_calc(var(--motion-slow)*6)_var(--motion-ease-standard)_infinite]",
          "in-data-[motion=reduced]:animate-none in-data-[motion=reduced]:bg-none in-data-[motion=reduced]:text-foreground",
          "motion-reduce:animate-none motion-reduce:bg-none motion-reduce:text-foreground",
        )}
      >
        {label}
      </span>
      <span className="sr-only select-none">{label}</span>
      <span
        aria-hidden
        data-slot="loading-state-elapsed"
        className="font-mono text-xs text-muted-foreground tabular-nums"
      >
        {elapsed}
      </span>
    </output>
  )
}

export { LoadingState, type LoadingStateProps }
