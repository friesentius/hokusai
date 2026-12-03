import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

type SeparatorProps = WithClassName<SeparatorPrimitive.Props>

/**
 * A Base UI separator: a hairline that divides unrelated content, in
 * `--border`. It carries `role="separator"` and its orientation, so a screen
 * reader hears a division without reading it as content.
 */
function Separator({ className, orientation = "horizontal", ...props }: SeparatorProps) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        className,
      )}
      {...props}
    />
  )
}

export { Separator, type SeparatorProps }
