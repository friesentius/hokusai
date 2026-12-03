import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * A placeholder for a list, table or search with nothing in it: an icon,
 * a title, a short description and the action that fills it. Reuses the
 * avatar's radius for its icon tile, as a tile of the same visual weight.
 */
function EmptyState({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center justify-center gap-6 rounded-card border border-dashed px-6 py-16 text-center",
        className,
      )}
      {...props}
    />
  )
}

/** Groups the media, title and description above the content. */
function EmptyStateHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state-header"
      className={cn("flex flex-col items-center gap-3", className)}
      {...props}
    />
  )
}

/** An icon tile above the title. Pass an icon from lucide-react as its child. */
function EmptyStateMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state-media"
      className={cn(
        "flex size-12 items-center justify-center rounded-avatar bg-muted text-muted-foreground [&_svg]:size-6",
        className,
      )}
      {...props}
    />
  )
}

function EmptyStateTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    // oxlint-disable-next-line jsx-a11y/heading-has-content -- The caller supplies the title text.
    <h3
      data-slot="empty-state-title"
      className={cn("type-heading text-base leading-snug", className)}
      {...props}
    />
  )
}

function EmptyStateDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-state-description"
      className={cn("max-w-sm text-sm text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

/** The action or actions that fill the empty state, below the description. */
function EmptyStateContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state-content"
      className={cn("flex flex-wrap items-center justify-center gap-2", className)}
      {...props}
    />
  )
}

export {
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
}
