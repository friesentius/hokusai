import { PreviewCard as HoverCardPrimitive } from "@base-ui/react/preview-card"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

/**
 * A Base UI preview card worn as a hover card: a preview that opens on hover
 * or keyboard focus of a link, such as a person's name or a reference. It
 * reaches touch and screen-reader users at the link alone; content they must
 * act on takes a Popover instead.
 */
function HoverCard<Payload>(props: HoverCardPrimitive.Root.Props<Payload>) {
  return <HoverCardPrimitive.Root {...props} />
}

function HoverCardTrigger<Payload>(props: HoverCardPrimitive.Trigger.Props<Payload>) {
  return <HoverCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
}

type HoverCardContentProps = WithClassName<HoverCardPrimitive.Popup.Props> &
  Pick<
    HoverCardPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "anchor" | "collisionPadding"
  > & {
    /** Element the card is portalled into. Defaults to document.body. */
    container?: HoverCardPrimitive.Portal.Props["container"]
  }

/**
 * The floating surface. It grows from the trigger with motion-pop, turning
 * to the side it opened on.
 */
function HoverCardContent({
  className,
  container,
  side = "bottom",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  anchor,
  collisionPadding,
  ...props
}: HoverCardContentProps) {
  return (
    <HoverCardPrimitive.Portal container={container}>
      <HoverCardPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        collisionPadding={collisionPadding}
        className="z-50 outline-none"
      >
        <HoverCardPrimitive.Popup
          data-slot="hover-card-content"
          className={cn(
            "w-72 motion-pop rounded-popover border bg-popover p-4 text-sm text-popover-foreground shadow-popover outline-none",
            "data-instant:transition-none",
            className,
          )}
          {...props}
        />
      </HoverCardPrimitive.Positioner>
    </HoverCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardContent, HoverCardTrigger, type HoverCardContentProps }
