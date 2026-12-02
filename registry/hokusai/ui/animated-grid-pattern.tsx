import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

type AnimatedGridPatternProps = Omit<ComponentProps<"div">, "className"> & { className?: string }

// Left/top are multiples of the grid's own 3rem tile, so every square sits
// exactly on a tile rather than at an arbitrary offset that happens to look
// close. Delays are spaced in even sixths of the flash's 3x--motion-slow
// period (0, 0.5, 1, 1.5, 2, 2.5), not whole multiples of it, so no two
// squares share a phase.
const CELLS = [
  { left: "3rem", top: "3rem", delay: 0 },
  { left: "24rem", top: "0rem", delay: 0.5 },
  { left: "12rem", top: "9rem", delay: 1 },
  { left: "27rem", top: "6rem", delay: 1.5 },
  { left: "3rem", top: "9rem", delay: 2 },
  { left: "18rem", top: "3rem", delay: 2.5 },
] as const

/**
 * A grid of lines with a handful of its squares quietly flashing on their
 * own loop, for a hero or landing section's backdrop with more life than a
 * static grid. Decorative and `aria-hidden`; drop it inside a `relative`
 * container as the first child, with the real content after it. The grid
 * lines and flashing squares are both drawn from existing tokens (border,
 * primary), not literal colours. The squares sit at fixed positions, not
 * reading-direction-dependent ones, so they do not mirror under RTL, the
 * same reasoning as Border Beam's lap. Reduced motion holds every square at
 * its own resting, invisible frame rather than mid-flash, so nothing is
 * left stuck half-lit.
 */
function AnimatedGridPattern({ className, ...props }: AnimatedGridPatternProps) {
  return (
    <div
      data-slot="animated-grid-pattern"
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        "bg-[length:3rem_3rem]",
        "bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)]",
        className,
      )}
      {...props}
    >
      {CELLS.map((cell, index) => (
        // The cells are positional and never reorder.
        // oxlint-disable-next-line react/no-array-index-key
        <div
          key={index}
          style={{
            left: cell.left,
            top: cell.top,
            animationDelay: `calc(var(--motion-slow) * ${cell.delay})`,
          }}
          className={cn(
            "absolute size-12 opacity-0",
            "bg-[color-mix(in_oklab,var(--primary)_25%,transparent)]",
            "animate-[hokusai-animated-grid-pattern-flash_calc(var(--motion-slow)*3)_var(--motion-ease-standard)_infinite]",
            "in-data-[motion=reduced]:animate-none motion-reduce:animate-none",
          )}
        />
      ))}
    </div>
  )
}

export { AnimatedGridPattern, type AnimatedGridPatternProps }
