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

function prefersReducedMotion(host: Element) {
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true ||
    host.closest('[data-motion="reduced"]') !== null
  )
}

function mergeRefs<T>(...refs: Array<React.Ref<T> | null | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<T | null>).current = node
    }
  }
}

/** However large a single backlog, revealing the rest of it never takes more steps than this. */
const MAX_CATCH_UP_STEPS = 12

/**
 * Text that reveals grapheme by grapheme as it arrives, for a response
 * streaming in from a model. Split with `Intl.Segmenter` rather than
 * `.split("")`, so a multi-code-unit grapheme (an emoji, a combining
 * accent) reveals as one piece instead of falling apart - but only for
 * reveal order: every grapheme is a plain `inline` span, not `inline-block`,
 * so the settled text still lays out, wraps, kerns and shapes exactly like
 * the same string written as plain text (an `inline-block` boundary is an
 * atomic box that a text shaping engine won't reach across, breaking
 * ligatures and the contextual joining a connected script like Arabic
 * depends on; a plain `inline` span's content stays part of the same text
 * run as its neighbours). Each grapheme fades in on its own opacity
 * transition rather than a keyframe with a scheduled delay, so revealing
 * one doesn't depend on which batch it arrived in: a single `revealedCount`
 * advances toward the current grapheme count on a timer read live from
 * `--motion-fast`, so the preset builder's own Fast slider changes the
 * pace, and reduced motion - checked every tick, both the OS preference and
 * the preset builder's own toggle - jumps the rest of the way in one step.
 * `text` is meant to grow across renders as more of the response arrives:
 * an append is detected by the new value starting with the old one, and
 * `revealedCount` carries over so the reveal continues from where it left
 * off instead of restarting; anything else (a shorter value, or one that
 * doesn't extend the old one) is treated as a new message and restarts it.
 * However large a single backlog gets - a long string passed whole on
 * mount, say - revealing the rest of it is capped at a bounded number of
 * steps rather than one grapheme per tick, so it catches up in a moment
 * instead of taking as long as the string is. The animated spans are
 * `aria-hidden`; a visually hidden span alongside them always holds the
 * current, complete `text`, updated the moment the prop is, rather than
 * fragment by fragment - an `aria-live` region here would announce each
 * grapheme insertion on its own, so that choice is left to whatever
 * contains this, which knows whether and how its own content should be
 * announced.
 */
function StreamingText({ text, className, ref, ...props }: StreamingTextProps) {
  const hostRef = React.useRef<HTMLSpanElement>(null)
  const [graphemes, setGraphemes] = React.useState<string[]>(() => graphemesOf(text))
  const [revealedCount, setRevealedCount] = React.useState(0)
  const [prevText, setPrevText] = React.useState(text)
  const graphemesRef = React.useRef(graphemes)
  // Ticks left before every grapheme revealed so far must be fully caught up.
  // Reset to the full budget whenever a fresh burst of backlog arrives, so a
  // burst's own latency stays bounded instead of inheriting a countdown a
  // smaller, older burst had already spent most of.
  const ticksLeftRef = React.useRef(MAX_CATCH_UP_STEPS)

  if (text !== prevText) {
    setPrevText(text)
    const nextGraphemes = graphemesOf(text)
    const isAppend =
      nextGraphemes.length >= graphemes.length &&
      graphemes.every((grapheme, index) => grapheme === nextGraphemes[index])
    setGraphemes(nextGraphemes)
    if (!isAppend) setRevealedCount(0)
  }

  // Mirrors `graphemes` into a ref (read by the ticking effect below, which
  // mounts once and can't otherwise see later renders) and gives a fresh
  // burst its own full tick budget - outside render, since refs aren't meant
  // to be read or written while rendering.
  React.useEffect(() => {
    graphemesRef.current = graphemes
    ticksLeftRef.current = MAX_CATCH_UP_STEPS
  }, [graphemes])

  React.useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let cancelled = false
    let timer: number | null = null

    const tick = () => {
      if (cancelled) return
      setRevealedCount((current) => {
        const total = graphemesRef.current.length
        if (current >= total) return current
        if (prefersReducedMotion(host)) {
          ticksLeftRef.current = MAX_CATCH_UP_STEPS
          return total
        }
        const backlog = total - current
        const ticksLeft = Math.max(ticksLeftRef.current, 1)
        const step = Math.max(1, Math.ceil(backlog / ticksLeft))
        const next = Math.min(current + step, total)
        ticksLeftRef.current = next >= total ? MAX_CATCH_UP_STEPS : ticksLeft - 1
        return next
      })
      const raw = Number.parseFloat(getComputedStyle(host).getPropertyValue("--motion-fast"))
      const delay = Number.isNaN(raw) || raw <= 0 ? 120 : raw
      timer = window.setTimeout(tick, delay)
    }

    tick()

    return () => {
      cancelled = true
      if (timer !== null) window.clearTimeout(timer)
    }
  }, [])

  return (
    <span
      data-slot="streaming-text"
      ref={mergeRefs(hostRef, ref)}
      className={cn("inline", className)}
      {...props}
    >
      <span aria-hidden>
        {graphemes.map((grapheme, index) => (
          <span
            // Entries are positional and never reorder.
            // oxlint-disable-next-line react/no-array-index-key
            key={index}
            style={{ opacity: index < revealedCount ? 1 : 0 }}
            className={cn(
              "transition-opacity duration-fast ease-enter",
              "in-data-[motion=reduced]:transition-none motion-reduce:transition-none",
            )}
          >
            {grapheme}
          </span>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  )
}

export { StreamingText, type StreamingTextProps }
