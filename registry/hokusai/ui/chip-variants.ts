import { cva } from "class-variance-authority"

import { defaults } from "@/lib/hokusai-defaults"

const chipVariants = cva(
  [
    "inline-flex max-w-full shrink-0 items-center gap-1 rounded-chip border font-medium whitespace-nowrap",
    // The pop pattern, on the chip's own mount and removal rather than a Base UI part's.
    "transition-[opacity,scale] duration-base ease-enter",
    "data-starting-style:scale-(--motion-pop-scale) data-starting-style:opacity-0",
    "data-ending-style:scale-(--motion-pop-scale) data-ending-style:opacity-0 data-ending-style:duration-fast data-ending-style:ease-exit",
    "[&>svg]:pointer-events-none [&>svg]:shrink-0",
    "data-disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-border bg-card text-foreground",
      },
      size: {
        sm: "h-6 ps-2 text-xs not-has-data-[slot=chip-remove]:pe-2 has-data-[slot=chip-remove]:pe-0.5 [&>svg]:size-3",
        default:
          "h-7 ps-2.5 text-[0.8125rem] not-has-data-[slot=chip-remove]:pe-2.5 has-data-[slot=chip-remove]:pe-1 [&>svg]:size-3.5",
      },
    },
    defaultVariants: defaults.chip,
  },
)

export { chipVariants }
