import * as React from "react"

import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  type CardProps,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

type BentoGridProps = React.ComponentProps<"div">

/**
 * A grid of BentoCard tiles. Each row grows to `--bento-grid-row`; a tile
 * spans more of the grid by giving it its own `col-span-*`/`row-span-*` in
 * `className`, which `cn()` merges over this component's own default
 * `col-span-3` on BentoCard, the same per-tile override every other grid
 * dimension here already works through.
 */
function BentoGrid({ className, ...props }: BentoGridProps) {
  return (
    <div
      data-slot="bento-grid"
      className={cn(
        "grid w-full auto-rows-[var(--bento-grid-row,22rem)] grid-cols-3 gap-4",
        className,
      )}
      {...props}
    />
  )
}

type BentoCardProps = Omit<CardProps, "children"> & {
  /** A decorative icon shown above the title. Purely visual: hidden from assistive tech. */
  icon?: React.ReactNode
  title: React.ReactNode
  description: React.ReactNode
  /** A link or button revealed on hover or focus-within, e.g. an `<a>` styled with `buttonVariants()`. */
  cta?: React.ReactNode
  /** Decorative fill behind the content, e.g. a pattern or a muted preview. Never the tile's only content. */
  background?: React.ReactNode
}

/**
 * One tile in a BentoGrid, built on Card so it keeps Card's own border,
 * radius, elevation and padding instead of redeclaring them. Spans all three
 * default columns unless overridden. The icon, title and description lift
 * together on hover or focus-within, echoing Magic Card's own reveal - and,
 * like Magic Card, focus-within fires it from the keyboard too, not only a
 * pointer, and reduced motion drops the transition rather than the reveal
 * itself, so a still-image version of the same hover state is what a
 * reduced-motion visitor gets instead of nothing changing at all. The `cta`
 * stays in the tab order and in the accessibility tree the whole time; only
 * its opacity and position animate, so a keyboard user tabbing past it reaches
 * a control that was never actually hidden, merely unrevealed.
 */
function BentoCard({
  icon,
  title,
  description,
  cta,
  background,
  className,
  ...props
}: BentoCardProps) {
  return (
    <Card
      data-slot="bento-card"
      className={cn("group/bento-card relative isolate col-span-3 overflow-hidden", className)}
      {...props}
    >
      {background ? (
        <div
          aria-hidden
          data-slot="bento-card-background"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          {background}
        </div>
      ) : null}
      <CardHeader
        className={cn(
          "transition-transform duration-base ease-standard",
          "group-focus-within/bento-card:-translate-y-2 group-hover/bento-card:-translate-y-2",
          "in-data-[motion=reduced]:transition-none motion-reduce:transition-none",
        )}
      >
        {icon ? (
          <div aria-hidden data-slot="bento-card-icon" className="mb-2 [&_svg]:size-8">
            {icon}
          </div>
        ) : null}
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {cta ? (
        <CardFooter
          className={cn(
            "mt-auto translate-y-2 opacity-0",
            "transition-[opacity,translate] duration-base ease-standard",
            "group-hover/bento-card:translate-y-0 group-hover/bento-card:opacity-100",
            "group-focus-within/bento-card:translate-y-0 group-focus-within/bento-card:opacity-100",
            "in-data-[motion=reduced]:translate-y-0 in-data-[motion=reduced]:opacity-100 in-data-[motion=reduced]:transition-none",
            "motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
          )}
        >
          {cta}
        </CardFooter>
      ) : null}
    </Card>
  )
}

export { BentoGrid, BentoCard, type BentoGridProps, type BentoCardProps }
