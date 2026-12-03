import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

type RetroGridProps = Omit<ComponentProps<"div">, "className"> & { className?: string }

/**
 * A grid of lines tilted into the distance, scrolling forward on a loop, for
 * a hero or landing section's backdrop. Decorative and `aria-hidden`; drop
 * it inside a `relative` container as the first child, with the real
 * content after it. Fades toward the horizon via a mask rather than a
 * literal colour stop. The grid lines are drawn from the border token, so
 * they stay in step with whatever border colour the preset or a colour
 * theme sets. Tilting a grid of lines has no reading-direction meaning, so
 * it does not mirror under RTL, the same reasoning as Border Beam's lap.
 * Reduced motion holds the grid still: a static tilted grid still reads as
 * an intentional backdrop, not a broken one.
 *
 * The outer element is declared a size container so the perspective wrapper
 * can set its perspective in `cqh` rather than a fixed pixel value, and the
 * rotated plane's own height is a percentage rather than a fixed length.
 * Scaling both proportionally to the host keeps the rotated plane's rendered
 * reach a constant multiple of the host's own height at any size, rather
 * than a ratio that only happens to work out at one size.
 */
function RetroGrid({ className, ...props }: RetroGridProps) {
  return (
    <div
      data-slot="retro-grid"
      aria-hidden
      className={cn(
        "[container-type:size] pointer-events-none absolute inset-0 overflow-hidden",
        "[mask-image:linear-gradient(to_bottom,transparent,black_30%,black)]",
        className,
      )}
      {...props}
    >
      <div className="absolute inset-0 [perspective:220cqh]">
        <div
          className={cn(
            "absolute inset-0 h-[200%] origin-top [transform:rotateX(65deg)]",
            "bg-[length:4rem_4rem]",
            "bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)]",
            "animate-[hokusai-retro-grid-scroll_calc(var(--motion-slow)*8)_var(--motion-ease-standard)_infinite]",
            "in-data-[motion=reduced]:animate-none motion-reduce:animate-none",
          )}
        />
      </div>
    </div>
  )
}

export { RetroGrid, type RetroGridProps }
