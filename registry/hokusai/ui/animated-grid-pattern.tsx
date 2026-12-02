import type { ComponentProps, CSSProperties } from "react"
import { cn } from "@/lib/utils"

type AnimatedGridPatternProps = Omit<ComponentProps<"div">, "className"> & { className?: string }

// Start/top are percentages of the container, snapped down to the grid's
// own 3rem tile via the CSS `round()` function. This keeps the layout
// proportional to the host at any size, unlike a fixed rem offset, which
// clips off a narrow host and leaves a tall one mostly empty, while still
// landing every square exactly on a tile rather than an arbitrary offset
// that happens to look close. Delays are spaced in even sixths of the
// flash's 3x--motion-slow period (0, 0.5, 1, 1.5, 2, 2.5), not whole
// multiples of it, so no two squares share a phase.
const CELLS = [
  { start: "8%", top: "15%", delay: 0 },
  { start: "62%", top: "10%", delay: 0.5 },
  { start: "35%", top: "55%", delay: 1 },
  { start: "82%", top: "68%", delay: 1.5 },
  { start: "14%", top: "78%", delay: 2 },
  { start: "55%", top: "38%", delay: 2.5 },
] as const

/**
 * A grid of lines with a handful of its squares quietly flashing on their
 * own loop, for a hero or landing section's backdrop with more life than a
 * static grid. Decorative and `aria-hidden`; drop it inside a `relative`
 * container as the first child, with the real content after it. The grid
 * lines and flashing squares are both drawn from existing tokens (border,
 * primary), not literal colours. The squares are positioned with
 * `inset-inline-start`, not a physical `left`, so the whole scatter mirrors
 * under RTL along with everything else on the page; the grid lines' own
 * tile anchor flips to the opposite edge under RTL too, so the squares
 * still land on a true tile instead of missing by whatever the host's
 * width isn't a multiple of 3rem. Reduced motion holds every square at its
 * own resting, invisible frame rather than mid-flash, so nothing is left
 * stuck half-lit.
 */
function AnimatedGridPattern({ className, ...props }: AnimatedGridPatternProps) {
  return (
    <div
      data-slot="animated-grid-pattern"
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        "bg-[length:3rem_3rem] bg-left-top rtl:bg-right-top",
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
          style={
            {
              "--animated-grid-pattern-start": cell.start,
              "--animated-grid-pattern-top": cell.top,
              animationDelay: `calc(var(--motion-slow) * ${cell.delay})`,
            } as CSSProperties
          }
          className={cn(
            "absolute size-12 opacity-0",
            "[inset-inline-start:round(down,var(--animated-grid-pattern-start),3rem)]",
            "[top:round(down,var(--animated-grid-pattern-top),3rem)]",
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
