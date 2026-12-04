"use client"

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
 * the border, Rainbow Button's own two-layer mask technique, drawn through
 * `background-image` rather than the `background` shorthand, which would
 * reset `background-origin`/`background-repeat` back to their defaults -
 * `bg-origin-border` keeps the gradient's coordinates in the same border-box
 * space the pointer handler measures in, and `bg-no-repeat` keeps it from
 * tiling. Pointer position is written straight to CSS custom properties on
 * the card itself through a ref-free DOM write in the move handler, not
 * React state, so tracking the cursor never triggers a render. The glow's
 * own radius (`--magic-card-size`, default `40cqw`) needs an inline-size
 * container to resolve `cqw` against, but that container has to be an
 * *ancestor* of the glow, never the glow itself - a container query unit
 * never resolves against the element declaring the containment, the same
 * reason `font-size: 1em` means the parent's size, not a circular reference
 * to its own. A plain wrapper carries that containment instead, absolutely
 * positioned and fully inset so its own size comes from that positioning
 * rather than from content, keeping the glow's radius a proportion of the
 * card at any size rather than a fixed radius that only reads right at one.
 * That wrapper sits on its own rather than on the card, since a full-size or
 * inline-size container removes the intrinsic size it would otherwise
 * contribute to a flex or grid parent - putting it on the card itself
 * collapsed the card to its padding in a flex row with no explicit width, a
 * plain Card beside it in the same row staying its normal width. The glow
 * shows on hover and on `:focus-within`, so tabbing to something inside the
 * card reveals it too, centred by the custom properties' own fallback,
 * since a keyboard has no pointer position to report, and widened to
 * 200cqw, so the whole ring lights whatever the card's shape rather than
 * only the edges that happen to sit within the pointer-sized radius; a
 * pointer over the card brings back the tracking radius. It flips under
 * neither direction: pointer coordinates measured relative to the card are
 * already physical, not a reading-direction concept. Reduced motion drops
 * the opacity's fade so it snaps straight to shown or hidden, but keeps the
 * glow itself tracking the pointer live, the same direct, 1:1 manipulation
 * feedback a custom cursor would give, not an autonomous animation.
 */
function MagicCard({ className, children, ...props }: MagicCardProps) {
  return (
    <Card
      data-slot="magic-card"
      onPointerMove={handlePointerMove}
      className={cn("group/magic-card relative isolate overflow-hidden", className)}
      {...props}
    >
      <div
        aria-hidden
        className="[container-type:inline-size] pointer-events-none absolute inset-0"
      >
        <span
          data-slot="magic-card-glow"
          className={cn(
            "absolute inset-0 rounded-card border-2 border-transparent opacity-0",
            "bg-no-repeat bg-origin-border",
            "[mask-image:linear-gradient(black,black),linear-gradient(black,black)]",
            "[mask-composite:exclude] [mask-clip:padding-box,border-box]",
            "[--magic-card-glow-size:var(--magic-card-size,40cqw)] group-focus-within/magic-card:[--magic-card-glow-size:200cqw] group-hover/magic-card:[--magic-card-glow-size:var(--magic-card-size,40cqw)]",
            "[background-image:radial-gradient(circle_var(--magic-card-glow-size)_at_var(--magic-card-x,50%)_var(--magic-card-y,50%),var(--primary),transparent_70%)]",
            "transition-opacity duration-base ease-standard",
            "group-focus-within/magic-card:opacity-100 group-hover/magic-card:opacity-100",
            "in-data-[motion=reduced]:transition-none motion-reduce:transition-none",
          )}
        />
      </div>
      {children}
    </Card>
  )
}

export { MagicCard, type MagicCardProps }
