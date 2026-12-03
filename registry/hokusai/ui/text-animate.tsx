import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

type TextAnimateProps = Omit<ComponentProps<"span">, "className" | "children"> & {
  className?: string
  /** The text to animate in. Split on whitespace; spacing is preserved exactly. */
  children: string
}

/**
 * Text that animates in word by word, each word rising and fading into
 * place with a staggered delay, for a headline or intro line worth a second
 * look on first paint. Splits its string children on whitespace; each word
 * is its own inline-block span so the rise transform applies to it alone.
 * Runs once on mount, reusing the shared enter curve and rise distance
 * (`--motion-distance`, the same token Popover/Dialog/Sheet's own rise
 * pattern uses) rather than a one-off value, so it already follows whatever
 * rise distance the preset or a project sets. Reduced motion skips straight
 * to the finished, fully visible state.
 */
function TextAnimate({ className, children, ...props }: TextAnimateProps) {
  const parts = children.split(/(\s+)/).filter(Boolean)
  const tokens = parts.map((text, index) => ({
    text,
    space: /^\s+$/.test(text),
    order: parts.slice(0, index).filter((part) => !/^\s+$/.test(part)).length,
  }))
  return (
    <span data-slot="text-animate" className={cn("inline", className)} {...props}>
      {tokens.map((token, index) =>
        token.space ? (
          // The words are positional and never reorder.
          // oxlint-disable-next-line react/no-array-index-key
          <span key={index}>{token.text}</span>
        ) : (
          <span
            // oxlint-disable-next-line react/no-array-index-key
            key={index}
            style={{ animationDelay: `calc(var(--motion-fast) * ${token.order})` }}
            className={cn(
              "inline-block",
              "animate-[hokusai-text-animate-rise_calc(var(--motion-base)*1)_var(--motion-ease-enter)_both]",
              "in-data-[motion=reduced]:animate-none motion-reduce:animate-none",
            )}
          >
            {token.text}
          </span>
        ),
      )}
    </span>
  )
}

export { TextAnimate, type TextAnimateProps }
