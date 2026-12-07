import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"

import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/**
 * Base UI tabs: one panel at a time from a row (or column) of tabs. Arrow
 * keys move between tabs, Enter or Space opens one, and Tab moves on to the
 * open panel.
 */
function Tabs({ className, ...props }: WithClassName<TabsPrimitive.Root.Props>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn(
        "flex min-w-0 gap-3 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:flex-row",
        className,
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  [
    "group/tabs-list relative z-0 inline-flex w-fit max-w-full shrink-0 items-center text-muted-foreground",
    "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  ],
  {
    variants: {
      variant: {
        /** A segmented control: a muted track with a raised indicator under the open tab. */
        default: "gap-1 rounded-tabs bg-muted p-1",
        /** Tabs over a rule, with a line under the open tab. */
        line: "gap-1 border-b data-[orientation=vertical]:border-e data-[orientation=vertical]:border-b-0",
      },
    },
    defaultVariants: defaults.tabs,
  },
)

/*
 * The indicator follows the open tab through Base UI's --active-tab-*
 * variables, which are measured from the list's left edge, so under dir=rtl it
 * is placed from the right instead. It is absolutely positioned, so animating
 * its size moves nothing else on the page. Reduced motion drops the slide:
 * it jumps to the new tab while the tab's colour still fades.
 */
const indicatorVariants = cva(
  [
    "absolute start-0 top-0 -z-10 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rtl:-translate-x-(--active-tab-right)",
    "transition-[translate,width,height] duration-base ease-standard in-data-[motion=reduced]:transition-none motion-reduce:transition-none",
  ],
  {
    variants: {
      variant: {
        default: "rounded-tabs-item border bg-card shadow-control",
        line: [
          "bg-foreground",
          "data-[orientation=horizontal]:top-auto data-[orientation=horizontal]:-bottom-px data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:translate-y-0",
          "data-[orientation=vertical]:start-auto data-[orientation=vertical]:-end-px data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:translate-x-0 data-[orientation=vertical]:rtl:translate-x-0",
        ],
      },
    },
    defaultVariants: defaults.tabs,
  },
)

type TabsListProps = WithClassName<TabsPrimitive.List.Props> & VariantProps<typeof tabsListVariants>

/** The tabs, with the indicator that slides to the open one. */
function TabsList({
  className,
  variant = defaults.tabs.variant,
  children,
  ...props
}: TabsListProps) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        className={indicatorVariants({ variant })}
      />
    </TabsPrimitive.List>
  )
}

function TabsTrigger({ className, ...props }: WithClassName<TabsPrimitive.Tab.Props>) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-tabs-item px-3 text-sm font-medium whitespace-nowrap outline-none select-none",
        "transition-[color] duration-fast ease-standard hover:text-foreground data-active:text-foreground",
        "focus-ring data-disabled:pointer-events-none data-disabled:opacity-50",
        "group-data-[variant=line]/tabs-list:h-9 group-data-[variant=line]/tabs-list:px-2",
        "data-[orientation=vertical]:justify-start",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  )
}

/** The panel of one tab. It fades in when its tab opens; the old one leaves at once. */
function TabsContent({ className, ...props }: WithClassName<TabsPrimitive.Panel.Props>) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "min-w-0 flex-1 text-sm motion-fade focus-ring outline-none data-ending-style:hidden",
        className,
      )}
      {...props}
    />
  )
}

export { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants, type TabsListProps }
