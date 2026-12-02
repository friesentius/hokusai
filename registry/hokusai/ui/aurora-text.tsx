import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

type AuroraTextProps = Omit<ComponentProps<"span">, "className"> & { className?: string }

/**
 * Text coloured by a slow-moving aurora of hue, for a headline accent that
 * wants more presence than a flat colour. Built from the status and action
 * tokens (destructive, warning, success, primary, ring), the same palette
 * Rainbow Button uses, so every preset and colour theme reads as genuinely
 * multi-hue rather than a tint of one colour. Meant for a short accent
 * phrase, not a paragraph: the gradient reads clearly at display size, not
 * at body text size. Reduced motion freezes the gradient rather than
 * removing it - the text's own colour comes entirely from the gradient
 * showing through `background-clip: text`, so there is no plain colour to
 * fall back to.
 */
function AuroraText({ className, children, ...props }: AuroraTextProps) {
  return (
    <span
      data-slot="aurora-text"
      className={cn(
        "bg-clip-text text-transparent",
        "bg-[repeating-linear-gradient(90deg,var(--destructive)_0rem,var(--warning)_1.6rem,var(--success)_3.2rem,var(--primary)_4.8rem,var(--ring)_6.4rem,var(--destructive)_8rem)]",
        "animate-[hokusai-aurora-text-flow_calc(var(--motion-slow)*12)_var(--motion-ease-standard)_infinite]",
        "in-data-[motion=reduced]:animate-none motion-reduce:animate-none",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}

export { AuroraText, type AuroraTextProps }
