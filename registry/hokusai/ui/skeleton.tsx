import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * A light band twice the placeholder's width sweeps across it from the
 * inline start, so it runs the other way right to left. --skeleton-sweep is
 * the animation's direction: normal starts each sweep again from the inline
 * start; alternate sweeps across and back, turning on the curve with no jump.
 * Reduced motion stops it and drops the band, leaving the muted fill.
 */
const shimmer = [
  "bg-muted bg-[linear-gradient(90deg,transparent,color-mix(in_oklab,var(--foreground)_7%,transparent),transparent)] bg-size-[200%_100%] bg-no-repeat",
  "[--skeleton-from:150%] [--skeleton-to:-50%] rtl:[--skeleton-from:-50%] rtl:[--skeleton-to:150%]",
  "animate-[hokusai-skeleton-shimmer_calc(var(--motion-slow)*6)_var(--motion-ease-standard)_infinite_var(--skeleton-sweep,normal)]",
  "motion-reduce:animate-none motion-reduce:bg-none in-data-[motion=reduced]:animate-none in-data-[motion=reduced]:bg-none",
]

type SkeletonSweep = "one-way" | "back-and-forth"

type SweepProps = {
  /**
   * How the band moves: across from the inline start again and again, or
   * across and back. Unset, it follows --skeleton-sweep, which is one-way
   * unless the preset says otherwise.
   */
  sweep?: SkeletonSweep
}

/** Sets --skeleton-sweep for one placeholder and everything in it. */
const sweepClassName =
  "data-[sweep=back-and-forth]:[--skeleton-sweep:alternate] data-[sweep=one-way]:[--skeleton-sweep:normal]"

/**
 * A placeholder for content on its way: a muted block with a light band
 * sweeping across it. Size it with classes to match what it stands in for,
 * such as `h-40 w-full` for an image. It is hidden from screen readers; mark
 * the region that is loading with `aria-busy`.
 */
function Skeleton({ className, sweep, ...props }: React.ComponentProps<"div"> & SweepProps) {
  return (
    <div
      data-slot="skeleton"
      data-sweep={sweep}
      aria-hidden
      className={cn("rounded-skeleton", sweepClassName, shimmer, className)}
      {...props}
    />
  )
}

type SkeletonTextProps = React.ComponentProps<"div"> &
  SweepProps & {
    /** How many lines of text it stands in for. The last of several is shorter, as a paragraph's is. */
    lines?: number
  }

/**
 * Lines of text on their way. Each line is one line of the text it stands in
 * for, set by the font size (`text-sm` unless a class says otherwise), with a
 * bar three quarters of the font size tall, so nothing moves when the text
 * arrives. Set `className="w-48"` for a short label.
 */
function SkeletonText({ className, lines = 3, sweep, ...props }: SkeletonTextProps) {
  return (
    <div
      data-slot="skeleton-text"
      data-sweep={sweep}
      aria-hidden
      className={cn("flex w-full flex-col text-sm", sweepClassName, className)}
      {...props}
    >
      {Array.from({ length: lines }, (_, index) => (
        // The lines are positional and never reorder.
        // oxlint-disable-next-line react/no-array-index-key
        <div key={index} className="flex h-[1lh] items-center">
          <div
            data-slot="skeleton-line"
            className={cn(
              "h-[0.75em] w-full rounded-skeleton",
              shimmer,
              lines > 1 && index === lines - 1 && "w-3/5",
            )}
          />
        </div>
      ))}
    </div>
  )
}

type SkeletonAvatarProps = React.ComponentProps<"div"> &
  SweepProps & {
    /** The size of the Avatar it stands in for. */
    size?: "sm" | "default" | "lg"
  }

/** An avatar on its way: the Avatar's size and corners. */
function SkeletonAvatar({ className, size = "default", sweep, ...props }: SkeletonAvatarProps) {
  return (
    <div
      data-slot="skeleton-avatar"
      data-size={size}
      data-sweep={sweep}
      aria-hidden
      className={cn(
        "shrink-0 rounded-avatar data-[size=default]:size-9 data-[size=lg]:size-12 data-[size=sm]:size-7",
        sweepClassName,
        shimmer,
        className,
      )}
      {...props}
    />
  )
}

export { Skeleton, SkeletonAvatar, SkeletonText, type SkeletonAvatarProps, type SkeletonTextProps }
