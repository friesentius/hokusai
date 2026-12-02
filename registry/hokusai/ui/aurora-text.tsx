import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

type AuroraTextProps = Omit<ComponentProps<"span">, "className"> & { className?: string }

/**
 * Text coloured by a slow-moving aurora of hue, for a headline accent that
 * wants more presence than a flat colour. Built from the status and action
 * tokens (destructive, warning, success, primary, ring), the same palette
 * Rainbow Button uses, so every preset and colour theme reads as genuinely
 * multi-hue rather than a tint of one colour. Each stop is mixed with the
 * foreground token (40% stop, 60% foreground) rather than used raw: these
 * are fill/decoration tokens, not designed for text-sized legibility, and
 * several fail WCAG AA badly as raw glyph colour in light mode (one as low
 * as 1.1:1). The 40% figure was computed, not guessed: it is the largest
 * retained fraction that still clears 4.5:1 against both `--background` and
 * `--card`, in light and dark, across every preset and the full custom
 * colour theme sweep `tests/themes.test.ts` already exercises (`primary`
 * and `ring` are the two stops a colour theme actually recolours). Meant
 * for a short accent phrase, not a paragraph: the gradient reads clearly at
 * display size, not at body text size. Reduced motion freezes the gradient
 * rather than removing it - the text's own colour comes entirely from the
 * gradient showing through `background-clip: text`, so there is no plain
 * colour to fall back to. The pan flips under RTL, the same as Shimmer
 * Button's and Rainbow Button's own linear pans.
 */
function AuroraText({ className, children, ...props }: AuroraTextProps) {
  return (
    <span
      data-slot="aurora-text"
      className={cn(
        "bg-clip-text text-transparent",
        "[--aurora-text-destructive:color-mix(in_oklab,var(--destructive)_40%,var(--foreground))]",
        "[--aurora-text-warning:color-mix(in_oklab,var(--warning)_40%,var(--foreground))]",
        "[--aurora-text-success:color-mix(in_oklab,var(--success)_40%,var(--foreground))]",
        "[--aurora-text-primary:color-mix(in_oklab,var(--primary)_40%,var(--foreground))]",
        "[--aurora-text-ring:color-mix(in_oklab,var(--ring)_40%,var(--foreground))]",
        "bg-[repeating-linear-gradient(90deg,var(--aurora-text-destructive)_0rem,var(--aurora-text-warning)_1.6rem,var(--aurora-text-success)_3.2rem,var(--aurora-text-primary)_4.8rem,var(--aurora-text-ring)_6.4rem,var(--aurora-text-destructive)_8rem)]",
        "bg-size-[8rem_100%]",
        "[--aurora-text-to:-8rem] rtl:[--aurora-text-to:8rem]",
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
