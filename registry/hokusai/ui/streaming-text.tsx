import * as React from "react"

import { cn } from "@/lib/utils"

type StreamingTextProps = Omit<React.ComponentProps<"span">, "children"> & {
  /**
   * The text revealed so far. Appending more continues the reveal from
   * where it left off; any other change restarts it.
   */
  text: string
}

const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null

function graphemesOf(text: string): string[] {
  if (!segmenter) return Array.from(text)
  return Array.from(segmenter.segment(text), (part) => part.segment)
}

type Entry = { grapheme: string; batchIndex: number }

/**
 * Text that reveals grapheme by grapheme as it arrives, for a response
 * streaming in from a model. Split with `Intl.Segmenter` rather than
 * `.split("")`, so a multi-code-unit grapheme (an emoji, a combining
 * accent) reveals as one piece instead of falling apart. `text` is meant to
 * grow across renders as more of the response arrives; an append is
 * detected by the new value starting with the old one, and only the new
 * tail gets a fresh entrance, continuing the reveal rather than restarting
 * it - the stagger within that tail is relative to the tail alone, not the
 * text's overall length, so a response already well underway doesn't leave
 * its next characters waiting behind an ever-growing delay. Anything else
 * (a shorter value, or one that doesn't extend the old one) is treated as a
 * new message and restarts the reveal entirely. A whitespace grapheme is
 * never itself animated, the same distinction Text Animate draws between a
 * word and the whitespace between them, since collapsing or wrapping should
 * still happen at the real space, not be fought by a styled one; reveals
 * reuse Text Animate's rise-and-fade shape and shared enter curve, and
 * reduced motion skips straight to the fully revealed state the same way.
 */
function StreamingText({ text, className, ...props }: StreamingTextProps) {
  const [entries, setEntries] = React.useState<Entry[]>(() =>
    graphemesOf(text).map((grapheme, batchIndex) => ({ grapheme, batchIndex })),
  )
  const [generation, setGeneration] = React.useState(0)
  const [prevText, setPrevText] = React.useState(text)

  if (text !== prevText) {
    setPrevText(text)
    const nextGraphemes = graphemesOf(text)
    const previousGraphemes = entries.map((entry) => entry.grapheme)
    const isAppend =
      nextGraphemes.length >= previousGraphemes.length &&
      previousGraphemes.every((grapheme, index) => grapheme === nextGraphemes[index])

    if (isAppend) {
      const added = nextGraphemes.slice(previousGraphemes.length)
      setEntries((current) => [
        ...current,
        ...added.map((grapheme, index) => ({ grapheme, batchIndex: index })),
      ])
    } else {
      setEntries(nextGraphemes.map((grapheme, batchIndex) => ({ grapheme, batchIndex })))
      setGeneration((current) => current + 1)
    }
  }

  return (
    <span
      data-slot="streaming-text"
      aria-live="polite"
      aria-atomic="false"
      className={cn("inline", className)}
      {...props}
    >
      {entries.map((entry, index) =>
        /^\s$/.test(entry.grapheme) ? (
          // Entries are positional and never reorder.
          // oxlint-disable-next-line react/no-array-index-key
          <span key={`${generation}-${index}`}>{entry.grapheme}</span>
        ) : (
          <span
            // oxlint-disable-next-line react/no-array-index-key
            key={`${generation}-${index}`}
            style={{ animationDelay: `calc(var(--motion-fast) * ${entry.batchIndex})` }}
            className={cn(
              "inline-block",
              "animate-[hokusai-streaming-text-rise_calc(var(--motion-base)*1)_var(--motion-ease-enter)_both]",
              "in-data-[motion=reduced]:animate-none motion-reduce:animate-none",
            )}
          >
            {entry.grapheme}
          </span>
        ),
      )}
    </span>
  )
}

export { StreamingText, type StreamingTextProps }
