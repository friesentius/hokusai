"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import type { VariantProps } from "class-variance-authority"

import { cardVariants } from "@/components/ui/card-variants"
import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

type CardProps = Omit<useRender.ComponentProps<"div">, "className"> &
  VariantProps<typeof cardVariants> & { className?: string }

/**
 * A raised surface that groups related content: a header with a title, a
 * description and an optional action, then content and a footer, each with
 * the card's own inline padding. `variant="interactive"` makes the whole card
 * one target: render it as a link or button with `render={<a href="…" />}`.
 */
function Card({
  className,
  variant = "default",
  size = defaults.card.size,
  render,
  ...props
}: CardProps) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        "data-slot": "card",
        "data-variant": variant,
        "data-size": size,
        className: cn(cardVariants({ variant, size }), className),
      } as React.ComponentProps<"div">,
      props,
    ),
  })
}

/** The title, the description and an optional action at the inline end. */
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min items-start gap-1.5 px-6 group-data-[size=sm]/card:px-4",
        "has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto]",
        "[.border-b]:pb-6 group-data-[size=sm]/card:[.border-b]:pb-4",
        className,
      )}
      {...props}
    />
  )
}

/** The card's heading, an h3 by default; pass `render={<h2 />}` for another level. */
function CardTitle({
  className,
  render,
  ...props
}: Omit<useRender.ComponentProps<"h3">, "className"> & { className?: string }) {
  return useRender({
    defaultTagName: "h3",
    render,
    props: mergeProps<"h3">(
      {
        "data-slot": "card-title",
        className: cn("type-heading text-xl leading-tight", className),
      } as React.ComponentProps<"h3">,
      props,
    ),
  })
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-sm text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

/** A button, badge or menu at the inline end of the header, beside the title and description. */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 flex items-center gap-2 self-start justify-self-end",
        className,
      )}
      {...props}
    />
  )
}

/** The body. Pass `render={<form />}` to make it the card's form. */
function CardContent({
  className,
  render,
  ...props
}: Omit<useRender.ComponentProps<"div">, "className"> & { className?: string }) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        "data-slot": "card-content",
        className: cn("px-6 group-data-[size=sm]/card:px-4", className),
      } as React.ComponentProps<"div">,
      props,
    ),
  })
}

/** Actions or a summary at the bottom. Add `border-t` for a rule above it. */
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex flex-wrap items-center gap-2 px-6 group-data-[size=sm]/card:px-4",
        "[.border-t]:pt-6 group-data-[size=sm]/card:[.border-t]:pt-4",
        className,
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardVariants,
  type CardProps,
}
