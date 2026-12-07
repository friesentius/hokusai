import { cva } from "class-variance-authority"

import { defaults } from "@/lib/hokusai-defaults"

/*
 * The sheet travels in from its edge at duration-slow on the enter curve and
 * leaves one step faster on the exit curve; these are transitions, so a sheet
 * closed while it opens turns back from where it is. The inline sides mirror
 * under dir="rtl". Reduced motion drops the travel and fades it instead.
 */
const sheetVariants = cva(
  [
    "fixed z-50 flex flex-col overflow-y-auto border bg-popover text-sm text-popover-foreground shadow-dialog outline-none",
    "transition-[translate,opacity] duration-slow ease-enter data-ending-style:duration-base data-ending-style:ease-exit",
    "[--sheet-travel:100%] in-data-[motion=reduced]:[--sheet-travel:0%] motion-reduce:[--sheet-travel:0%]",
    "motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:opacity-0",
    "in-data-[motion=reduced]:data-ending-style:opacity-0 in-data-[motion=reduced]:data-starting-style:opacity-0",
  ],
  {
    variants: {
      side: {
        "inline-end": [
          "inset-y-sheet-inset end-sheet-inset w-[calc(100%-var(--spacing)*12)] max-w-sheet rounded-s-sheet rounded-e-sheet-edge",
          "[--sheet-from:var(--sheet-travel)] rtl:[--sheet-from:calc(var(--sheet-travel)*-1)]",
          "data-ending-style:translate-x-(--sheet-from) data-starting-style:translate-x-(--sheet-from)",
        ],
        "inline-start": [
          "inset-y-sheet-inset start-sheet-inset w-[calc(100%-var(--spacing)*12)] max-w-sheet rounded-s-sheet-edge rounded-e-sheet",
          "[--sheet-from:calc(var(--sheet-travel)*-1)] rtl:[--sheet-from:var(--sheet-travel)]",
          "data-ending-style:translate-x-(--sheet-from) data-starting-style:translate-x-(--sheet-from)",
        ],
        top: [
          "inset-x-sheet-inset top-sheet-inset max-h-[calc(100%-var(--spacing)*12)] rounded-t-sheet-edge rounded-b-sheet",
          "data-ending-style:-translate-y-(--sheet-travel) data-starting-style:-translate-y-(--sheet-travel)",
        ],
        bottom: [
          "inset-x-sheet-inset bottom-sheet-inset max-h-[calc(100%-var(--spacing)*12)] rounded-t-sheet rounded-b-sheet-edge",
          "data-ending-style:translate-y-(--sheet-travel) data-starting-style:translate-y-(--sheet-travel)",
        ],
      },
    },
    defaultVariants: defaults.sheet,
  },
)

export { sheetVariants }
