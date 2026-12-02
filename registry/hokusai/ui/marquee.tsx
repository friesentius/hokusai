import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

type MarqueeProps = Omit<ComponentProps<"div">, "className"> & {
  className?: string
  /** Scrolls toward the start instead of the end. */
  reverse?: boolean
  /** Runs top to bottom instead of along the reading direction. */
  vertical?: boolean
  /** Pauses the scroll while the pointer is over it. */
  pauseOnHover?: boolean
  /** How many copies of the children run in a row. More hides the seam on short content. */
  repeat?: number
}

/**
 * A row (or column) of content that scrolls past without end: logos, short
 * testimonials, a ticker. Give it enough children to fill the track once;
 * `repeat` copies the whole set side by side so the loop has no visible
 * seam. Reduced motion holds the first copy still instead of scrolling.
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
        "group/marquee flex gap-4 overflow-hidden [--marquee-gap:calc(var(--spacing)*4)]",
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
          className={cn(
            "flex shrink-0 justify-around gap-4",
            vertical ? "flex-col" : "flex-row",
            // The direction and the hover pause are custom properties folded into the
            // one `animation` shorthand below, so neither needs a declaration of its own.
            reverse && "[--marquee-direction:reverse]",
            pauseOnHover && "group-hover/marquee:[--marquee-play-state:paused]",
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
