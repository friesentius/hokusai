import * as React from "react"

import { Card, type CardProps } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type MagicCardProps = Omit<CardProps, "className" | "onPointerMove"> & { className?: string }

function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
  const host = event.currentTarget
  const rect = host.getBoundingClientRect()
  host.style.setProperty("--magic-card-x", `${event.clientX - rect.left}px`)
  host.style.setProperty("--magic-card-y", `${event.clientY - rect.top}px`)
}

/**
 * A Card with a glow that traces its border near the pointer, instead of a
 * flat hover state. Behaves exactly like Card otherwise (same variants,
 * sizes, header/content/footer slots). The glow is masked to a thin ring at
 * the border, Rainbow Button's own two-layer mask technique, so it never
 * washes over the card's own text and raises no contrast question of its
 * own. Pointer position is written straight to CSS custom properties on the
 * card itself through a ref-free DOM write in the move handler, not React
 * state, so tracking the cursor never triggers a render. The card is
 * declared an inline-size container (not a full size container, which would
 * drop the card's own content-based height) so the glow's own radius
 * (`--magic-card-size`, default `40cqw`) is a proportion of the card's
 * width, staying the same relative size at any card size rather than a
 * fixed radius that only reads right at one. It shows on hover and on
 * `:focus-within`, so tabbing to something
 * inside the card reveals it too, centred by the custom properties' own
 * fallback, since a keyboard has no pointer position to report. It flips
 * under neither direction: pointer coordinates measured relative to the
 * card are already physical, not a reading-direction concept. Reduced
 * motion drops the opacity's fade so it snaps straight to shown or hidden,
 * but keeps the glow itself tracking the pointer live, the same direct,
 * 1:1 manipulation feedback a custom cursor would give, not an autonomous
 * animation.
 */
function MagicCard({ className, children, ...props }: MagicCardProps) {
  return (
    <Card
      data-slot="magic-card"
      onPointerMove={handlePointerMove}
      className={cn(
        "group/magic-card [container-type:inline-size] relative isolate overflow-hidden",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-card border-2 border-transparent opacity-0",
          "[mask-image:linear-gradient(black,black),linear-gradient(black,black)]",
          "[mask-composite:exclude] [mask-clip:padding-box,border-box]",
          "[background:radial-gradient(circle_var(--magic-card-size,40cqw)_at_var(--magic-card-x,50%)_var(--magic-card-y,50%),var(--primary),transparent_70%)]",
          "transition-opacity duration-fast ease-standard",
          "group-focus-within/magic-card:opacity-100 group-hover/magic-card:opacity-100",
          "in-data-[motion=reduced]:transition-none motion-reduce:transition-none",
        )}
      />
      {children}
    </Card>
  )
}

export { MagicCard, type MagicCardProps }
