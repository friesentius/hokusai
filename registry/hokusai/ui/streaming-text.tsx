"use client"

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

/** However large a single backlog, revealing the rest of it never takes more ticks than this. */
const MAX_CATCH_UP_STEPS = 12

/** Default tick period when `--motion-fast` fails to parse. */
const DEFAULT_TICK_INTERVAL_MS = 30

/**
 * The tick period is a quarter of `--motion-fast` rather than the token
 * itself, which instead times each grapheme's own CSS fade (`duration-fast`)
 * - a quarter keeps the loop reconsidering the backlog often enough that an
 * ordinary trickle of appends reveals close to one grapheme per tick, rather
 * than one grapheme per full fade.
 */
const TICK_INTERVAL_FRACTION = 4

function tickIntervalMs(host: Element) {
  const raw = Number.parseFloat(getComputedStyle(host).getPropertyValue("--motion-fast"))
  if (Number.isNaN(raw)) return DEFAULT_TICK_INTERVAL_MS
  return Math.max(0, raw / TICK_INTERVAL_FRACTION)
}

/**
 * Text that reveals grapheme by grapheme as it arrives, for a response
 * streaming in from a model. Split with `Intl.Segmenter` rather than
 * `.split("")`, so a multi-code-unit grapheme (an emoji, a combining
 * accent) reveals as one piece instead of falling apart - but only for
 * reveal order: every grapheme is a plain `inline` span, not `inline-block`,
 * so the settled text still lays out and wraps like the same string written
 * as plain text, and stays part of the same text run as its neighbours for
 * shaping, rather than the atomic, shaping-opaque box an `inline-block`
 * would make of it (confirmed against Arabic's contextual letter joining,
 * not only Latin text). Each grapheme fades in on its own CSS opacity
 * transition (`duration-fast ease-enter`) rather than a keyframe with a
 * scheduled delay, so revealing one doesn't depend on which batch it
 * arrived in: a single `revealedCount` advances toward the current grapheme
 * count on a self-scheduling timer, a quarter of `--motion-fast` apart (see
 * `tickIntervalMs`) - the fade itself still times off the token directly
 * through `duration-fast`, but reconsidering the backlog on a shorter period
 * keeps an ordinary trickle of appends revealing close to one grapheme per
 * tick instead of one per full fade. The loop stops once nothing is left to
 * reveal instead of polling forever, and wakes back up the moment more text
 * arrives. Reduced motion, checked fresh every tick, both the OS preference
 * and the preset builder's own toggle, jumps the rest of the way in one
 * step. `text` is meant to grow across renders as more of the response
 * arrives: an append is detected with a plain string prefix check against
 * the previous value, not a grapheme-array comparison, since a
 * later-arriving combining mark can merge into the previous render's last
 * grapheme cluster and change how the shared prefix itself segments;
 * `revealedCount` carries over so the reveal continues from where it left
 * off instead of restarting. Anything else (a shorter value, or one that
 * doesn't extend the old one) restarts it, remounting the animated layer
 * under a fresh key so an already-settled grapheme doesn't visibly fade
 * from the OLD text into the NEW one sharing its position, which a reused,
 * merely-restyled DOM node would do. However large a single backlog gets -
 * a long string passed whole on mount, say - revealing the rest of it is
 * capped at a bounded number of ticks rather than one grapheme per tick, so
 * it catches up in a moment instead of taking as long as the string is;
 * that countdown resets on every fresh burst (an append or a restart) as
 * well as whenever it fully catches up, so a steady arrival rate settles
 * into a roughly constant step proportional to that rate - never an
 * ever-growing backlog, and never the uneven, bursty catch-up a countdown
 * shared across many small bursts would produce. Above one grapheme per
 * tick, that steady-state lag sits around `MAX_CATCH_UP_STEPS` ticks behind
 * arrival - three times `--motion-fast` at the default tick fraction - not
 * the single-grapheme lag an ordinary, slower trickle settles into. The
 * animated spans are
 * `aria-hidden`; a visually hidden span
 * alongside them always holds the current, complete `text`, updated the
 * moment the prop is, rather than fragment by fragment - an `aria-live`
 * region here would announce each grapheme insertion on its own, so that
 * choice is left to whatever contains this, which knows whether and how its
 * own content should be announced. That hidden span is also unselectable,
 * so copying the visible text doesn't copy it twice over.
 */
function StreamingText({ text, className, ref, ...props }: StreamingTextProps) {
  const hostRef = React.useRef<HTMLSpanElement>(null)
  const [graphemes, setGraphemes] = React.useState<string[]>(() => graphemesOf(text))
  const [revealedCount, setRevealedCount] = React.useState(0)
  const [prevText, setPrevText] = React.useState(text)
  const [restartGeneration, setRestartGeneration] = React.useState(0)

  // The self-scheduling loop below reads these, rather than closing over
  // `graphemes`/`revealedCount` directly, so a single long-lived effect can
  // see every later render without itself needing to re-run.
  const graphemesRef = React.useRef(graphemes)
  const revealedRef = React.useRef(revealedCount)
  const ticksLeftRef = React.useRef(MAX_CATCH_UP_STEPS)
  const timerRef = React.useRef<number | null>(null)
  const tickRef = React.useRef<(() => void) | null>(null)

  if (text !== prevText) {
    setPrevText(text)
    const isAppend = text.startsWith(prevText)
    setGraphemes(graphemesOf(text))
    if (!isAppend) {
      setRevealedCount(0)
      setRestartGeneration((generation) => generation + 1)
    }
  }

  // Layout effects, not passive ones: they run synchronously after the
  // commit that changed `graphemes`/`revealedCount`, so no timer tick
  // scheduled for that same moment can run in between and read a stale ref.
  React.useLayoutEffect(() => {
    graphemesRef.current = graphemes
    // A fresh burst - an append or a restart - gets its own full budget,
    // so an ordinary trickle of small appends (the common case) keeps
    // revealing close to one grapheme per tick instead of inheriting a
    // countdown a much larger burst had already spent most of.
    ticksLeftRef.current = MAX_CATCH_UP_STEPS
  }, [graphemes])

  React.useLayoutEffect(() => {
    revealedRef.current = revealedCount
  }, [revealedCount])

  // Mounts once: the loop drives itself with plain `window.setTimeout`
  // rather than through React's own render cycle, so it keeps a steady,
  // bounded cadence regardless of how often (or synchronously) the host
  // re-renders in between.
  React.useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false

    const tick = () => {
      if (cancelled) return
      const total = graphemesRef.current.length
      const revealed = revealedRef.current
      if (revealed < total) {
        let next: number
        if (prefersReducedMotion(host)) {
          next = total
          ticksLeftRef.current = MAX_CATCH_UP_STEPS
        } else {
          const backlog = total - revealed
          const ticksLeft = Math.max(ticksLeftRef.current, 1)
          const step = Math.max(1, Math.ceil(backlog / ticksLeft))
          next = Math.min(revealed + step, total)
          ticksLeftRef.current = next >= total ? MAX_CATCH_UP_STEPS : ticksLeft - 1
        }
        revealedRef.current = next
        setRevealedCount(next)
      }
      timerRef.current =
        revealedRef.current < graphemesRef.current.length
          ? window.setTimeout(tick, tickIntervalMs(host))
          : null
    }

    tickRef.current = tick
    tick()

    return () => {
      cancelled = true
      tickRef.current = null
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  // Wakes the loop above when it had gone idle (fully caught up, no timer
  // pending) and a restart or append then leaves fresh backlog behind.
  // graphemes/restartGeneration are triggers, not read directly - the loop
  // reads the live backlog off graphemesRef/revealedRef instead.
  React.useEffect(() => {
    if (timerRef.current === null) tickRef.current?.()
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [graphemes, restartGeneration])

  return (
    <span
      data-slot="streaming-text"
      ref={mergeRefs(hostRef, ref)}
      className={cn("inline", className)}
      {...props}
    >
      <span aria-hidden key={restartGeneration}>
        {graphemes.map((grapheme, index) => (
          <span
            // Entries are positional and never reorder within a generation.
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
      <span className="sr-only select-none">{text}</span>
    </span>
  )
}

export { StreamingText, type StreamingTextProps }
