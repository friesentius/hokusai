import { cva } from "class-variance-authority"

import { defaults } from "@/lib/hokusai-defaults"

/*
 * Status colours are solid fills with their own foreground, which every preset
 * holds to 4.5:1. A badge rendered as a link darkens a little on hover and
 * takes the focus ring.
 */
const badgeVariants = cva(
  [
    "inline-flex h-5.5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-badge border px-2 text-xs font-medium whitespace-nowrap",
    "focus-ring transition-[color,background-color,border-color] duration-fast ease-standard outline-none",
    "[&>svg]:pointer-events-none [&>svg]:size-3 [&>svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/75",
        outline:
          "border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground [a&]:hover:bg-destructive/90",
        success: "border-transparent bg-success text-success-foreground [a&]:hover:bg-success/90",
        warning: "border-transparent bg-warning text-warning-foreground [a&]:hover:bg-warning/90",
        info: "border-transparent bg-info text-info-foreground [a&]:hover:bg-info/90",
      },
    },
    defaultVariants: defaults.badge,
  },
)

export { badgeVariants }
