import * as React from "react"

import { cn } from "@/lib/utils"

type KbdProps = Omit<React.ComponentProps<"kbd">, "className"> & { className?: string }

/**
 * A keyboard shortcut or a literal key, in the mono typeface on a raised
 * keycap: a muted fill, a border a step stronger at the foot, and
 * `--kbd-radius` corners. Put more than one key in a `KbdGroup`.
 */
function Kbd({ className, ...props }: KbdProps) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "rounded-kbd inline-flex h-5.5 min-w-5.5 items-center justify-center border border-b-2 bg-muted px-1.5 font-mono text-[0.6875rem] text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

type KbdGroupProps = Omit<React.ComponentProps<"span">, "className"> & { className?: string }

/** Several Kbds for a chord, such as Ctrl + Shift + P. */
function KbdGroup({ className, ...props }: KbdGroupProps) {
  return (
    <span
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup, type KbdProps, type KbdGroupProps }
