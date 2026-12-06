"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/** Whether a trigger sits in a TooltipProvider, which then sets its delay. */
const InProvider = React.createContext(false)

/**
 * Groups tooltips: once one shows, the next one opens at once while the
 * pointer moves along a toolbar. Wrap the app (or a toolbar) in it.
 */
function TooltipProvider({
  delay = defaults.tooltip.delay,
  ...props
}: TooltipPrimitive.Provider.Props) {
  return (
    <InProvider value={true}>
      <TooltipPrimitive.Provider delay={delay} {...props} />
    </InProvider>
  )
}

/**
 * A Base UI tooltip: a short visual label for a control, shown on hover and
 * on keyboard focus. It does not reach touch or screen-reader users, so the
 * trigger keeps its own accessible name.
 */
function Tooltip<Payload>(props: TooltipPrimitive.Root.Props<Payload>) {
  return <TooltipPrimitive.Root {...props} />
}

/** The control the tooltip labels. Outside a TooltipProvider it waits the project's delay. */
function TooltipTrigger<Payload>({ delay, ...props }: TooltipPrimitive.Trigger.Props<Payload>) {
  const inProvider = React.useContext(InProvider)
  return (
    <TooltipPrimitive.Trigger
      data-slot="tooltip-trigger"
      delay={delay ?? (inProvider ? undefined : defaults.tooltip.delay)}
      {...props}
    />
  )
}

type TooltipContentProps = WithClassName<TooltipPrimitive.Popup.Props> &
  Pick<TooltipPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & {
    /** Element the tooltip is portalled into. Defaults to document.body. */
    container?: TooltipPrimitive.Portal.Props["container"]
  }

/**
 * The label. It grows from the trigger with motion-pop like every floating
 * surface, and switches at once between neighbours in a TooltipProvider.
 */
function TooltipContent({
  className,
  container,
  side = defaults.tooltip.side,
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal container={container}>
      <TooltipPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        className="z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "w-fit max-w-64 motion-pop rounded-tooltip border bg-popover px-2 py-1 text-xs/5 text-balance text-popover-foreground shadow-popover",
            "data-instant:transition-none",
            className,
          )}
          {...props}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, type TooltipContentProps }
