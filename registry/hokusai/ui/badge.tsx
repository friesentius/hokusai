"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import type { VariantProps } from "class-variance-authority"

import { badgeVariants } from "@/components/ui/badge-variants"
import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

type BadgeProps = Omit<useRender.ComponentProps<"span">, "className"> &
  VariantProps<typeof badgeVariants> & { className?: string }

/**
 * A short label for a status, a count or a category. `success`, `warning`,
 * `destructive` and `info` carry status; `secondary` and `outline` are
 * neutral tags. Render it as a link with `render={<a href="…" />}`.
 */
function Badge({ className, variant = defaults.badge.variant, render, ...props }: BadgeProps) {
  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(
      {
        "data-slot": "badge",
        "data-variant": variant,
        className: cn(badgeVariants({ variant }), className),
      } as React.ComponentProps<"span">,
      props,
    ),
  })
}

export { Badge, badgeVariants, type BadgeProps }
