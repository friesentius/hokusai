import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

type CollapsibleProps = WithClassName<CollapsiblePrimitive.Root.Props>

/**
 * A Base UI collapsible: one section a reader opens and closes by itself,
 * such as advanced settings below a form or a long note under a short one.
 * Several sections that behave as a set, opening one at a time, take an
 * Accordion instead.
 */
function Collapsible({ className, ...props }: CollapsibleProps) {
  return (
    <CollapsiblePrimitive.Root
      data-slot="collapsible"
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

type CollapsibleTriggerProps = WithClassName<CollapsiblePrimitive.Trigger.Props>

function CollapsibleTrigger({ className, ...props }: CollapsibleTriggerProps) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={cn(
        "flex w-fit cursor-pointer items-center gap-1.5 text-sm font-medium focus-ring outline-none",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  )
}

/*
 * The panel opens to its measured height and closes back to none, with its
 * text fading as it goes, like an accordion panel. Reduced motion keeps only
 * the fade: the height jumps.
 */
function CollapsibleContent({
  className,
  ...props
}: WithClassName<CollapsiblePrimitive.Panel.Props>) {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      className={cn(
        "h-(--collapsible-panel-height) overflow-clip text-sm [overflow-clip-margin:calc(var(--focus-width)+var(--focus-offset))]",
        "transition-[height,opacity] duration-base ease-enter data-ending-style:duration-fast data-ending-style:ease-exit",
        "data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0",
        "in-data-[motion=reduced]:transition-[opacity] motion-reduce:transition-[opacity]",
        className,
      )}
      {...props}
    />
  )
}

export {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  type CollapsibleProps,
  type CollapsibleTriggerProps,
}
