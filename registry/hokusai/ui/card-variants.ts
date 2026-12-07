import { cva } from "class-variance-authority"

import { defaults } from "@/lib/hokusai-defaults"

const cardVariants = cva(
  [
    "group/card relative flex flex-col gap-6 rounded-card border bg-card py-6 text-start text-card-foreground shadow-card",
    "data-[size=sm]:gap-4 data-[size=sm]:py-4",
  ],
  {
    variants: {
      variant: {
        default: "",
        /**
         * The whole card is one link or button. It lifts toward the pointer by the
         * press offset and rises to shadow-overlay on hover, and presses like any
         * pressable surface; reduced motion zeroes the travel and keeps the elevation change.
         */
        interactive: [
          "motion-press cursor-pointer focus-ring outline-none select-none",
          "transition-[border-color,box-shadow,scale,translate] duration-fast ease-standard",
          "hover:translate-[calc(var(--motion-press-offset)*-1)] hover:border-input hover:shadow-overlay",
          "disabled:pointer-events-none disabled:opacity-60 aria-disabled:pointer-events-none aria-disabled:opacity-60",
        ],
      },
      size: {
        default: "",
        sm: "",
      },
    },
    defaultVariants: { variant: "default", ...defaults.card },
  },
)

export { cardVariants }
