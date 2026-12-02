import type { ComponentProps } from "react"
import { LoaderCircleIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type SpinnerProps = Omit<ComponentProps<"output">, "className"> & {
  className?: string
  /** What is loading, read by a screen reader. The ring itself is decorative. */
  label?: string
}

/**
 * A spinner for a wait too short to measure: a button sending, a panel
 * loading. A wait you can measure takes a Progress; one a moment or two
 * takes Skeletons in the shape of what is coming.
 */
function Spinner({ className, label = "Loading", ...props }: SpinnerProps) {
  return (
    <output data-slot="spinner" {...props}>
      <LoaderCircleIcon
        aria-hidden
        className={cn(
          "size-4 animate-[hokusai-spinner-spin_calc(var(--motion-base)*6)_var(--motion-ease-standard)_infinite]",
          "motion-reduce:animate-[hokusai-spinner-fade_calc(var(--motion-base)*6)_var(--motion-ease-standard)_infinite]",
          "in-data-[motion=reduced]:animate-[hokusai-spinner-fade_calc(var(--motion-base)*6)_var(--motion-ease-standard)_infinite]",
          className,
        )}
      />
      <span className="sr-only">{label}</span>
    </output>
  )
}

export { Spinner, type SpinnerProps }
