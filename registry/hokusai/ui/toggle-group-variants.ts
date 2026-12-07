import { cva, type VariantProps } from "class-variance-authority"

import { defaults } from "@/lib/hokusai-defaults"

const toggleGroupVariants = cva(
  "group/toggle-group inline-flex w-fit max-w-full items-center data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  {
    variants: {
      variant: {
        /** A segmented control on a muted track, like the segmented tab list. */
        default: "gap-1 rounded-toggle-group bg-muted p-1",
        /** Joined outlined buttons; a pressed one fills with primary, like a ticked checkbox. */
        outline:
          "rounded-toggle-group shadow-control data-[orientation=vertical]:rounded-toggle-group-column",
      },
    },
    defaultVariants: defaults["toggle-group"],
  },
)

const toggleGroupItemVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 text-sm font-medium whitespace-nowrap outline-none select-none",
    "transition-[color,background-color,border-color,box-shadow,scale,translate] duration-fast ease-standard",
    "motion-press focus-ring focus-visible:z-10",
    "data-disabled:pointer-events-none data-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: [
          "rounded-toggle-group-item border border-transparent text-muted-foreground hover:text-foreground",
          "data-pressed:border-border data-pressed:bg-card data-pressed:text-foreground data-pressed:shadow-control",
        ],
        outline: [
          "border border-input bg-card text-foreground hover:bg-accent hover:text-accent-foreground",
          "data-pressed:z-[1] data-pressed:border-primary data-pressed:bg-primary data-pressed:text-primary-foreground data-pressed:hover:bg-primary/90",
          // Neighbours share one border, and only the ends take the group's corners.
          "group-data-[orientation=horizontal]/toggle-group:-ms-px group-data-[orientation=horizontal]/toggle-group:first:ms-0",
          "group-data-[orientation=horizontal]/toggle-group:first:rounded-s-toggle-group group-data-[orientation=horizontal]/toggle-group:last:rounded-e-toggle-group",
          "group-data-[orientation=vertical]/toggle-group:-mt-px group-data-[orientation=vertical]/toggle-group:first:mt-0",
          "group-data-[orientation=vertical]/toggle-group:first:rounded-t-toggle-group-column group-data-[orientation=vertical]/toggle-group:last:rounded-b-toggle-group-column",
        ],
      },
      size: {
        sm: "",
        default: "",
        lg: "",
      },
    },
    compoundVariants: [
      // Inside the track's padding, a segmented toggle is two spacing units shorter.
      { variant: "default", size: "sm", className: "h-6 min-w-6 px-2 text-[0.8125rem]" },
      { variant: "default", size: "default", className: "h-7 min-w-7 px-2.5" },
      { variant: "default", size: "lg", className: "h-8 min-w-8 px-3" },
      { variant: "outline", size: "sm", className: "h-8 min-w-8 px-2.5 text-[0.8125rem]" },
      { variant: "outline", size: "default", className: "h-9 min-w-9 px-3" },
      { variant: "outline", size: "lg", className: "h-10 min-w-10 px-4" },
    ],
    defaultVariants: defaults["toggle-group"],
  },
)

type ToggleGroupStyle = Required<VariantProps<typeof toggleGroupItemVariants>>

export { toggleGroupItemVariants, toggleGroupVariants, type ToggleGroupStyle }
