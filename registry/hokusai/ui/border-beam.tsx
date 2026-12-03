import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

type BorderBeamProps = Omit<ComponentProps<"div">, "className"> & {
  className?: string
  /** Width and height of the travelling point of light. */
  size?: number
  /** Travels counterclockwise instead of clockwise. */
  reverse?: boolean
}

/**
 * A point of light that travels the border of whatever it sits in. Give the
 * container `className="relative"`; its own radius follows the card radius
 * by default, the usual case, or set `--border-beam-radius` to turn it
 * through some other container's corner instead. It travels at a constant
 * speed, holding still at the top of its path under reduced motion rather
 * than continuing to travel.
 */
function BorderBeam({ className, size = 56, reverse = false, style, ...props }: BorderBeamProps) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-border-beam border border-transparent [mask-image:linear-gradient(black,black),linear-gradient(black,black)] [mask-composite:exclude] [mask-clip:padding-box,border-box]"
    >
      <div
        data-slot="border-beam"
        style={{ width: size, ...style }}
        className={cn(
          "absolute aspect-square bg-[radial-gradient(circle,var(--primary),transparent_70%)]",
          // Writes the token chain out in full rather than through the --radius-border-beam
          // theme alias: @theme inline bakes that alias's var(--radius) fallback to a build-time
          // constant, so it stops following a radius changed at runtime (a preset switch, the
          // panel's Radius slider). The chain below compiles like rounded-border-beam's own
          // declaration does, which stays live.
          "[offset-path:rect(0_auto_auto_0_round_var(--border-beam-radius,var(--card-radius,calc(var(--radius)*1.4))))]",
          reverse && "[--border-beam-direction:reverse]",
          "animate-[hokusai-border-beam-travel_calc(var(--motion-slow)*30)_var(--motion-ease-standard)_infinite_var(--border-beam-direction,normal)]",
          "in-data-[motion=reduced]:animate-none motion-reduce:animate-none",
          className,
        )}
        {...props}
      />
    </div>
  )
}

export { BorderBeam, type BorderBeamProps }
