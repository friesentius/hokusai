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

/**
 * A number that counts up (or down) from `startValue` to `value` once
 * scrolled into view, instead of appearing already at rest. Reduced motion,
 * read live both from the OS preference and from the preset builder's own
 * toggle, skips straight to `value` - including a mid-count toggle, since
 * every frame re-checks it rather than only the frame the count started on.
 * The animated digits are `aria-hidden`; a visually hidden span alongside
 * them always holds the final, formatted `value`, so assistive tech reads
 * the answer once rather than every intermediate frame. The visible digits
 * are padded with figure spaces to the final value's own width (paired with
 * `tabular-nums`, every digit is the same width) so counting up a digit
 * longer than it started never shifts surrounding layout. Duration comes
 * from the `--motion-slow` token, read live off the host at the moment the
 * count starts, so the preset builder's own Slow slider changes it; the
 * curve itself is a fixed cubic decelerating interpolation approximating
 * `motion-ease-enter`'s "fast start, soft landing" shape, since a CSS easing
 * token's own value can't be replayed as a JS interpolation curve without
 * parsing it.
 */
function NumberTicker({
  value,
  startValue = 0,
  decimalPlaces = 0,
  className,
  ...props
}: NumberTickerProps) {
  const hostRef = React.useRef<HTMLSpanElement>(null)
  const visibleRef = React.useRef<HTMLSpanElement>(null)
  const finalText = formatValue(value, decimalPlaces)

  React.useEffect(() => {
    const host = hostRef.current
    const visible = visibleRef.current
    if (!host || !visible) return

    let frame: number | null = null
    let cancelled = false

    const paint = (current: number) => {
      const text = formatValue(current, decimalPlaces)
      visible.textContent = text.padStart(finalText.length, " ")
    }

    const settle = () => paint(value)

    const animate = () => {
      if (prefersReducedMotion(host)) {
        settle()
        return
      }
      const duration =
        Number.parseFloat(getComputedStyle(host).getPropertyValue("--motion-slow")) * 4 || 1200
      const start = performance.now()
      const step = (now: number) => {
        if (cancelled) return
        if (prefersReducedMotion(host)) {
          settle()
          return
        }
        const t = Math.min((now - start) / duration, 1)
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
  }, [value, startValue, decimalPlaces, finalText])

  return (
    <span
      data-slot="number-ticker"
      ref={hostRef}
      className={cn("tabular-nums", className)}
      {...props}
    >
      <span aria-hidden ref={visibleRef}>
        {formatValue(startValue, decimalPlaces).padStart(finalText.length, " ")}
      </span>
      <span className="sr-only">{finalText}</span>
    </span>
  )
}

export { NumberTicker, type NumberTickerProps }
