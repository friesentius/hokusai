import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

type MarqueeProps = Omit<ComponentProps<"div">, "className"> & {
  className?: string
  /** Scrolls toward the end instead of the start (downward, if vertical). */
  reverse?: boolean
  /** A column instead of a row: scrolls upward by default, along the block axis. */
  vertical?: boolean
  /** Pauses the scroll while the pointer is over it, or a copy holds keyboard focus. */
  pauseOnHover?: boolean
  /** How many copies of the children run in a row. More hides the seam on short content. */
  repeat?: number
}

/**
 * A row (or column) of content that scrolls past without end: logos, short
 * testimonials, a ticker. Give it enough children to fill the track once;
 * `repeat` copies the whole set side by side so the loop has no visible
 * seam. It scrolls toward the start by default (upward if `vertical`);
 * `reverse` scrolls toward the end instead. Reduced motion holds the first
 * copy still instead of scrolling; every other copy is `inert`, since it is
 * a decorative duplicate that should never take focus or a click.
 */
function Marquee({
  className,
  reverse = false,
  vertical = false,
  pauseOnHover = false,
  repeat = 4,
  children,
  ...props
}: MarqueeProps) {
  return (
    <div
      data-slot="marquee"
      className={cn(
        "group/marquee flex gap-(--marquee-gap) overflow-hidden [--marquee-gap:calc(var(--spacing)*4)]",
        vertical ? "h-full flex-col" : "w-full flex-row",
        className,
      )}
      {...props}
    >
      {Array.from({ length: repeat }, (_, index) => (
        // The copies are positional and never reorder.
        // oxlint-disable-next-line react/no-array-index-key
        <div
          key={index}
          aria-hidden={index > 0 ? true : undefined}
          inert={index > 0}
          className={cn(
            "flex shrink-0 justify-around gap-(--marquee-gap)",
            vertical ? "flex-col" : "flex-row",
            // The direction and the hover/focus pause are custom properties folded into
            // the one `animation` shorthand below, so neither needs a declaration of its
            // own; a plain RTL flip of the travel direction likewise folds into --marquee-sign,
            // since the copies lay out in the opposite physical direction there.
            !vertical && "rtl:[--marquee-sign:-1]",
            reverse && "[--marquee-direction:reverse]",
            pauseOnHover &&
              "group-focus-within/marquee:[--marquee-play-state:paused] group-hover/marquee:[--marquee-play-state:paused]",
            vertical
              ? "animate-[hokusai-marquee-scroll-y_calc(var(--motion-slow)*60)_var(--motion-ease-standard)_infinite_var(--marquee-direction,normal)_var(--marquee-play-state,running)]"
              : "animate-[hokusai-marquee-scroll-x_calc(var(--motion-slow)*60)_var(--motion-ease-standard)_infinite_var(--marquee-direction,normal)_var(--marquee-play-state,running)]",
            "in-data-[motion=reduced]:animate-none motion-reduce:animate-none",
          )}
        >
          {children}
        </div>
      ))}
    </div>
  )
}

export { Marquee, type MarqueeProps }
