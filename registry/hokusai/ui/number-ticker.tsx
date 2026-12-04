"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type NumberTickerProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The value the count lands on. */
  value: number
  /** The value it counts up (or down) from. Defaults to 0. */
  startValue?: number
  /** Digits after the decimal point, formatted with the viewer's own locale. Defaults to 0. */
  decimalPlaces?: number
}

function formatValue(value: number, decimalPlaces: number) {
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(value)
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

/**
 * A number that counts up (or down) from `startValue` to `value` once
 * scrolled into view, instead of appearing already at rest. Reduced motion,
 * read live both from the OS preference and from the preset builder's own
 * toggle, skips straight to `value` - including a mid-count toggle, since
 * every frame re-checks it rather than only the frame the count started on.
 * The animated digits are `aria-hidden`; a visually hidden span alongside
 * them always holds the final, formatted `value`, so assistive tech reads
 * the answer once rather than every intermediate frame, and is unselectable
 * so copying the visible count doesn't copy it twice over. A count is monotonic
 * in magnitude between `startValue` and `value`, so the widest it is ever
 * rendered is at one of those two endpoints - but not necessarily the one
 * with more characters, since a minus sign renders narrower than a digit
 * even under `tabular-nums`: two invisible twins, one holding each endpoint's
 * formatted text, sit in the same grid cell as the visible digits (paired
 * with `tabular-nums`, so a digit changing never shifts the other digits
 * beside it either), reserving the wider of the two's actual rendered width
 * rather than guessing from character count. This also reserves the whole
 * count's width rather than guessing at it with padding characters, which a
 * thousands separator or a decimal point - narrower than a digit even under
 * `tabular-nums` - would have thrown off. Duration comes from the
 * `--motion-slow` token, read live off the host at the moment the count
 * starts, so the preset builder's own Slow slider changes it, including its
 * minimum of zero, which settles immediately rather than falling back to a
 * default meant only for a token that failed to parse. The curve itself is a
 * fixed cubic decelerating interpolation approximating `motion-ease-enter`'s
 * "fast start, soft landing" shape, since a CSS easing token's own value
 * can't be replayed as a JS interpolation curve without parsing it.
 */
function NumberTicker({
  value,
  startValue = 0,
  decimalPlaces = 0,
  className,
  ref,
  ...props
}: NumberTickerProps) {
  const hostRef = React.useRef<HTMLSpanElement>(null)
  const visibleRef = React.useRef<HTMLSpanElement>(null)
  const startText = formatValue(startValue, decimalPlaces)
  const finalText = formatValue(value, decimalPlaces)

  React.useEffect(() => {
    const host = hostRef.current
    const visible = visibleRef.current
    if (!host || !visible) return

    let frame: number | null = null
    let cancelled = false

    const paint = (current: number) => {
      visible.textContent = formatValue(current, decimalPlaces)
    }

    const settle = () => paint(value)

    const animate = () => {
      if (prefersReducedMotion(host)) {
        settle()
        return
      }
      const raw = Number.parseFloat(getComputedStyle(host).getPropertyValue("--motion-slow"))
      const duration = Number.isNaN(raw) ? 1200 : raw * 4
      if (duration <= 0) {
        settle()
        return
      }
      const start = performance.now()
      const step = (now: number) => {
        if (cancelled) return
        if (prefersReducedMotion(host)) {
          settle()
          return
        }
        const t = Math.min(Math.max((now - start) / duration, 0), 1)
        const eased = 1 - (1 - t) ** 3
        paint(startValue + (value - startValue) * eased)
        if (t < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }

    paint(startValue)

    if (value === startValue) {
      settle()
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect()
          animate()
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(host)

    return () => {
      cancelled = true
      if (frame !== null) cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [value, startValue, decimalPlaces])

  return (
    <span
      data-slot="number-ticker"
      ref={mergeRefs(hostRef, ref)}
      className={cn("relative inline-grid tabular-nums", className)}
      {...props}
    >
      <span aria-hidden data-slot="number-ticker-sizer" className="invisible [grid-area:1/1]">
        {startText}
      </span>
      <span aria-hidden data-slot="number-ticker-sizer" className="invisible [grid-area:1/1]">
        {finalText}
      </span>
      <span
        aria-hidden
        data-slot="number-ticker-value"
        ref={visibleRef}
        className="[grid-area:1/1]"
      >
        {startText}
      </span>
      <span className="sr-only select-none">{finalText}</span>
    </span>
  )
}

export { NumberTicker, type NumberTickerProps }
