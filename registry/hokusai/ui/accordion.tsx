import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { cva, type VariantProps } from "class-variance-authority"
import { ChevronDownIcon } from "lucide-react"

import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

const accordionVariants = cva("group/accordion flex w-full flex-col", {
  variants: {
    variant: {
      /** Rows divided by rules, for a card or a page section. */
      default: "",
      /** A bordered box of rows, for an accordion that stands on its own on the page. */
      contained: "rounded-accordion border bg-card text-card-foreground",
    },
  },
  defaultVariants: defaults.accordion,
})

type AccordionProps = WithClassName<AccordionPrimitive.Root.Props> &
  VariantProps<typeof accordionVariants>

/**
 * A Base UI accordion: a list of headings that each open a panel. One panel
 * at a time by default; `multiple` lets several stay open. Tab moves between
 * the headings, and Enter or Space opens or closes one.
 */
function Accordion({ className, variant = defaults.accordion.variant, ...props }: AccordionProps) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-variant={variant}
      className={cn(accordionVariants({ variant }), className)}
      {...props}
    />
  )
}

function AccordionItem({ className, ...props }: WithClassName<AccordionPrimitive.Item.Props>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("border-b last:border-b-0", className)}
      {...props}
    />
  )
}

/**
 * The heading of an item, a button inside an h3. The chevron at the inline end
 * turns over as the panel opens.
 */
function AccordionTrigger({
  className,
  children,
  ...props
}: WithClassName<AccordionPrimitive.Trigger.Props>) {
  return (
    <AccordionPrimitive.Header data-slot="accordion-header" className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger flex flex-1 cursor-pointer items-center justify-between gap-4 rounded-accordion-trigger py-4 text-start text-sm font-medium focus-ring outline-none",
          "group-data-[variant=contained]/accordion:px-4",
          "decoration-foreground/30 underline-offset-4 hover:underline",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:no-underline",
          "[&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4",
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon
          aria-hidden
          data-slot="accordion-chevron"
          className="text-muted-foreground transition-[rotate,color] duration-base ease-standard group-hover/accordion-trigger:text-foreground group-data-panel-open/accordion-trigger:rotate-180"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

/*
 * The panel opens to its measured height and closes back to none, with its
 * text fading as it goes. Its height is the state, so it is the one part in
 * the flow of the page that animates height. Reduced motion keeps only the
 * fade: the height jumps.
 */
function AccordionContent({
  className,
  children,
  ...props
}: WithClassName<AccordionPrimitive.Panel.Props>) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className={cn(
        // Clipped while it opens and closes, but not so tightly that it cuts off the
        // focus ring of a field inside it.
        "h-(--accordion-panel-height) overflow-clip text-sm text-muted-foreground [overflow-clip-margin:calc(var(--focus-width)+var(--focus-offset))]",
        "transition-[height,opacity] duration-base ease-enter data-ending-style:duration-fast data-ending-style:ease-exit",
        "data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0",
        "in-data-[motion=reduced]:transition-[opacity] motion-reduce:transition-[opacity]",
      )}
      {...props}
    >
      <div
        className={cn(
          "flex flex-col gap-3 pb-4 text-pretty group-data-[variant=contained]/accordion:px-4",
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  )
}

export {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  accordionVariants,
  type AccordionProps,
}
