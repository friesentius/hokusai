"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)
}

function startOfWeek(date: Date, weekStartsOn: number): Date {
  const diff = (date.getDay() - weekStartsOn + 7) % 7
  return addDays(date, -diff)
}

/** One month on from `date`, or back if negative; clamps the day to the target month's length. */
function addMonthsClamped(date: Date, amount: number): Date {
  const month = date.getMonth() + amount
  const year = date.getFullYear() + Math.floor(month / 12)
  const normalized = ((month % 12) + 12) % 12
  return new Date(year, normalized, Math.min(date.getDate(), daysInMonth(year, normalized)))
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

function isBeforeDay(a: Date, b: Date): boolean {
  if (a.getFullYear() !== b.getFullYear()) return a.getFullYear() < b.getFullYear()
  if (a.getMonth() !== b.getMonth()) return a.getMonth() < b.getMonth()
  return a.getDate() < b.getDate()
}

function isAfterDay(a: Date, b: Date): boolean {
  return isBeforeDay(b, a)
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

/** Six weeks, always, so a popover around the calendar never changes height between months. */
function buildWeeks(month: Date, weekStartsOn: number): Date[][] {
  const gridStart = startOfWeek(startOfMonth(month), weekStartsOn)
  const weeks: Date[][] = []
  for (let week = 0; week < 6; week++) {
    weeks.push(Array.from({ length: 7 }, (_, day) => addDays(gridStart, week * 7 + day)))
  }
  return weeks
}

/**
 * Reads a value that may be controlled, falling back to its own state when it
 * is not. Whether it is controlled is the caller's to say, so a controlled
 * value of `undefined` means empty rather than handing control back.
 */
function useControllable<T>(
  controlled: boolean,
  value: T | undefined,
  defaultValue: T | (() => T),
  onChange: ((next: T) => void) | undefined,
): [T, (next: T) => void] {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const current = controlled ? (value as T) : uncontrolled
  const setValue = React.useCallback(
    (next: T) => {
      if (!controlled) setUncontrolled(next)
      onChange?.(next)
    },
    [controlled, onChange],
  )
  return [current, setValue]
}

type CalendarMonthMotion = "instant" | "animated"
type CalendarMonthMotionAxis = "horizontal" | "vertical"

/** Whether a calendar's month change should slide: its own monthMotion, else --calendar-month-motion. */
function monthSlides(body: HTMLElement): boolean {
  const reduced =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
    body.closest('[data-motion="reduced"]') !== null
  if (reduced) return false
  const own = body.closest<HTMLElement>('[data-slot="calendar"]')?.dataset.monthMotion
  if (own) return own === "animated"
  return Number(getComputedStyle(body).getPropertyValue("--calendar-month-motion")) > 0
}

/** Which way a sliding month change travels: its own monthMotionAxis, else --calendar-month-motion-axis. */
function monthAxisVertical(body: HTMLElement): boolean {
  const own = body.closest<HTMLElement>('[data-slot="calendar"]')?.dataset.monthMotionAxis
  if (own) return own === "vertical"
  return Number(getComputedStyle(body).getPropertyValue("--calendar-month-motion-axis")) > 0
}

/** The axis component of a computed `translate: "<x> <y>"` string, as a plain number. */
function axisOffset(translate: string, vertical: boolean): number {
  const [x, y] = translate.split(/\s+/)
  return Number.parseFloat((vertical ? y : x) ?? "") || 0
}

interface CalendarProps {
  className?: string
  /** The selected date, or `undefined` for none. Omit the prop for an uncontrolled calendar. */
  value?: Date | undefined
  defaultValue?: Date
  onValueChange?: (date: Date) => void
  /** The month shown, as any date within it. Omit for an uncontrolled calendar. */
  month?: Date
  defaultMonth?: Date
  onMonthChange?: (month: Date) => void
  /** The earliest and latest selectable date. */
  min?: Date
  max?: Date
  /** A date this calendar will not let the reader pick, beyond `min` and `max`. */
  isDateDisabled?: (date: Date) => boolean
  /** Disables every day and the month navigation. */
  disabled?: boolean
  /** A BCP 47 locale for the month heading, the weekday row and each day's label. */
  locale?: string
  /** The first column of the week: 0 for Sunday, 1 for Monday. */
  weekStartsOn?: 0 | 1
  /**
   * Whether the days slide in from the direction of travel when the month
   * changes. Unset, it follows --calendar-month-motion, which is instant
   * unless the preset says otherwise.
   */
  monthMotion?: CalendarMonthMotion
  /**
   * Which way a sliding month change travels: horizontally, in the direction
   * of travel (mirrored under rtl), or vertically, the same way regardless of
   * rtl. Unset, it follows --calendar-month-motion-axis, which is horizontal
   * unless the preset says otherwise. Has no effect when the change does not
   * slide at all.
   */
  monthMotionAxis?: CalendarMonthMotionAxis
  "aria-label"?: string
}

/**
 * A month grid for choosing one date, with its own keyboard navigation: the
 * arrow keys move a day at a time and flip the month at its edges, Home and
 * End move to the start and end of the week, Page Up and Page Down move a
 * month, and with Shift a year. Pure date arithmetic; it takes no dependency
 * of its own, and reads the Button's variants for its day, today and
 * selected styles. A date range takes two Calendars, or a `min`/`max` pair.
 * With `monthMotion="animated"` (or --calendar-month-motion: 1) the days
 * slide in from the inline end on a later month and from the inline start on
 * an earlier one, at the base duration; a change mid-slide carries on from
 * where the days are, always ending in the latest move's direction, and
 * reduced motion swaps the month at once. `monthMotionAxis="vertical"` (or
 * --calendar-month-motion-axis: 1) slides the days up or down instead, the
 * same way regardless of rtl.
 */
function Calendar(props: CalendarProps) {
  const {
    className,
    value: valueProp,
    defaultValue,
    onValueChange,
    month: monthProp,
    defaultMonth,
    onMonthChange,
    min,
    max,
    isDateDisabled,
    disabled = false,
    locale = "en-US",
    weekStartsOn = defaults.calendar.weekStartsOn,
    monthMotion,
    monthMotionAxis,
    "aria-label": ariaLabel,
  } = props
  const direction = useDirection()
  const headingId = React.useId()
  const dayRefs = React.useRef(new Map<string, HTMLButtonElement>())
  const bodyRef = React.useRef<HTMLTableSectionElement>(null)
  const [focusRequest, setFocusRequest] = React.useState<{ day: Date } | null>(null)

  const [value, setValue] = useControllable<Date | undefined>(
    "value" in props,
    valueProp,
    defaultValue,
    (next) => {
      if (next) onValueChange?.(next)
    },
  )
  const [month, setMonth] = useControllable(
    monthProp !== undefined,
    monthProp,
    () => startOfMonth(defaultMonth ?? defaultValue ?? valueProp ?? new Date()),
    onMonthChange,
  )
  const [focusedDay, setFocusedDay] = React.useState(() => value ?? month)
  // The roving tab stop: the last focused day if it is still in the shown month, else the
  // selected day if it is, else the month's first. Recomputed every render so a mismatch
  // between `focusedDay` and an externally changed `month` never leaves the grid with no
  // tabbable cell.
  const activeDay = isSameMonth(focusedDay, month)
    ? focusedDay
    : value !== undefined && isSameMonth(value, month)
      ? value
      : startOfMonth(month)

  const weeks = React.useMemo(() => buildWeeks(month, weekStartsOn), [month, weekStartsOn])
  // Fixed for the life of the calendar: a date picker open across midnight is a rare enough
  // case that remeasuring "today" on every render is not worth the impurity it would add.
  const [today] = React.useState(() => new Date())

  const headingFormat = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
    [locale],
  )
  const weekdayFormat = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "short" }),
    [locale],
  )
  const dayLabelFormat = React.useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    [locale],
  )

  React.useEffect(() => {
    if (focusRequest) dayRefs.current.get(dateKey(focusRequest.day))?.focus()
  }, [focusRequest])

  const shownMonth = React.useRef(month)
  const slide = React.useRef<Animation | null>(null)
  React.useLayoutEffect(() => {
    const previous = shownMonth.current
    shownMonth.current = month
    const body = bodyRef.current
    if (!body?.animate || isSameMonth(previous, month) || !monthSlides(body)) return
    const vertical = monthAxisVertical(body)
    const directionSign = isBeforeDay(previous, month) ? 1 : -1
    const sign = vertical ? directionSign : directionSign * (direction === "rtl" ? -1 : 1)
    const distance = `calc(var(--motion-distance) * ${4 * sign})`
    const entry = { translate: vertical ? `0 ${distance}` : `${distance} 0`, opacity: 0 }
    const style = getComputedStyle(body)
    const at = { translate: style.translate, opacity: Number(style.opacity) }
    const interrupted = slide.current?.playState === "running"
    slide.current?.cancel()
    const offset = axisOffset(at.translate, vertical)
    // An interrupted slide carries on from where the days are: on to their place if they are
    // already on the side the new month enters from, else fading out where they are and
    // entering from the new side while unseen.
    const ease = style.transitionTimingFunction
    const keyframes: Keyframe[] = !interrupted
      ? [
          { ...entry, easing: ease },
          { translate: "0 0", opacity: 1 },
        ]
      : Math.sign(offset) !== -sign
        ? [
            { ...at, easing: ease },
            { translate: "0 0", opacity: 1 },
          ]
        : [
            at,
            { translate: at.translate, opacity: 0, offset: 0.25 },
            { ...entry, offset: 0.25 },
            { ...entry, offset: 0.35, easing: ease },
            { translate: "0 0", opacity: 1 },
          ]
    const duration = style.transitionDuration
    slide.current = body.animate(keyframes, {
      duration: Number.parseFloat(duration) * (duration.endsWith("ms") ? 1 : 1000),
    })
  }, [month, direction])

  function dateIsDisabled(date: Date): boolean {
    if (disabled) return true
    if (min && isBeforeDay(date, min)) return true
    if (max && isAfterDay(date, max)) return true
    return isDateDisabled?.(date) ?? false
  }

  function clampToRange(date: Date): Date {
    if (min && isBeforeDay(date, min)) return min
    if (max && isAfterDay(date, max)) return max
    return date
  }

  function commit(date: Date) {
    setValue(date)
    setFocusedDay(date)
  }

  function goToMonth(next: Date) {
    const target = startOfMonth(next)
    setMonth(target)
    setFocusedDay((previous) =>
      isSameMonth(previous, target)
        ? previous
        : new Date(
            target.getFullYear(),
            target.getMonth(),
            Math.min(previous.getDate(), daysInMonth(target.getFullYear(), target.getMonth())),
          ),
    )
  }

  function moveFocus(next: Date) {
    const clamped = clampToRange(next)
    setFocusRequest({ day: clamped })
    setFocusedDay(clamped)
    if (!isSameMonth(clamped, month)) setMonth(startOfMonth(clamped))
  }

  function handleGridKeyDown(event: React.KeyboardEvent<HTMLTableElement>) {
    switch (event.key) {
      case "ArrowLeft":
        moveFocus(addDays(activeDay, direction === "rtl" ? 1 : -1))
        break
      case "ArrowRight":
        moveFocus(addDays(activeDay, direction === "rtl" ? -1 : 1))
        break
      case "ArrowUp":
        moveFocus(addDays(activeDay, -7))
        break
      case "ArrowDown":
        moveFocus(addDays(activeDay, 7))
        break
      case "Home":
        moveFocus(startOfWeek(activeDay, weekStartsOn))
        break
      case "End":
        moveFocus(addDays(startOfWeek(activeDay, weekStartsOn), 6))
        break
      case "PageUp":
        moveFocus(addMonthsClamped(activeDay, event.shiftKey ? -12 : -1))
        break
      case "PageDown":
        moveFocus(addMonthsClamped(activeDay, event.shiftKey ? 12 : 1))
        break
      case "Enter":
      case " ":
        if (!dateIsDisabled(activeDay)) commit(activeDay)
        break
      default:
        return
    }
    event.preventDefault()
  }

  const canGoBack = min === undefined || isAfterDay(month, startOfMonth(min))
  const canGoForward = max === undefined || isBeforeDay(month, startOfMonth(max))

  return (
    <div
      data-slot="calendar"
      data-month-motion={monthMotion}
      data-month-motion-axis={monthMotionAxis}
      className={cn(
        "w-fit",
        "data-[month-motion=animated]:[--calendar-month-motion:1] data-[month-motion=instant]:[--calendar-month-motion:0]",
        "data-[month-motion-axis=horizontal]:[--calendar-month-motion-axis:0] data-[month-motion-axis=vertical]:[--calendar-month-motion-axis:1]",
        className,
      )}
    >
      <div className="flex items-center justify-between px-1 pb-2">
        <button
          type="button"
          aria-label="Previous month"
          disabled={disabled || !canGoBack}
          onClick={() => goToMonth(addMonthsClamped(month, -1))}
          className={cn(buttonVariants({ variant: "outline", size: "icon-sm" }))}
        >
          <ChevronLeftIcon aria-hidden className="rtl:-scale-x-100" />
        </button>
        <span id={headingId} aria-live="polite" className="text-sm font-medium">
          {headingFormat.format(month)}
        </span>
        <button
          type="button"
          aria-label="Next month"
          disabled={disabled || !canGoForward}
          onClick={() => goToMonth(addMonthsClamped(month, 1))}
          className={cn(buttonVariants({ variant: "outline", size: "icon-sm" }))}
        >
          <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />
        </button>
      </div>
      <table
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role -- The ARIA grid pattern is a table with role="grid"; its cells carry the interaction.
        role="grid"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel ? undefined : headingId}
        className="w-full border-collapse"
        onKeyDown={handleGridKeyDown}
      >
        <thead>
          <tr>
            {weeks[0]!.map((date) => (
              <th
                key={dateKey(date)}
                scope="col"
                className="size-8 text-xs font-medium text-muted-foreground"
              >
                {weekdayFormat.format(date)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody
          ref={bodyRef}
          // The slide's timing, read when a month changes: the standard curve over the base
          // duration, or none at all unless --calendar-month-motion turns it on. Axis itself
          // is read straight from --calendar-month-motion-axis in JS (monthAxisVertical); this
          // custom property only mirrors that resolved value for CSS-side consumers, the same
          // contract every other token in the schema keeps with the compiled stylesheet.
          className="transition-none [transition-duration:calc(var(--motion-base)*var(--calendar-month-motion,0))] ease-standard [--calendar-month-slide-axis:var(--calendar-month-motion-axis,0)]"
        >
          {weeks.map((week) => (
            <tr key={dateKey(week[0]!)}>
              {week.map((date) => {
                if (!isSameMonth(date, month)) {
                  return (
                    <td key={dateKey(date)} className="p-0.5">
                      <span
                        aria-hidden
                        className="flex size-8 items-center justify-center text-sm text-muted-foreground/40 tabular-nums"
                      >
                        {date.getDate()}
                      </span>
                    </td>
                  )
                }
                const selected = value !== undefined && isSameDay(date, value)
                const isToday = isSameDay(date, today)
                const isDisabled = dateIsDisabled(date)
                return (
                  <td key={dateKey(date)} aria-selected={selected} className="p-0.5">
                    <button
                      ref={(node) => {
                        if (node) dayRefs.current.set(dateKey(date), node)
                        else dayRefs.current.delete(dateKey(date))
                      }}
                      type="button"
                      tabIndex={!disabled && isSameDay(date, activeDay) ? 0 : -1}
                      aria-current={isToday ? "date" : undefined}
                      aria-disabled={isDisabled || undefined}
                      aria-label={dayLabelFormat.format(date)}
                      onFocus={() => setFocusedDay(date)}
                      onClick={() => {
                        if (!isDisabled) commit(date)
                      }}
                      className={cn(
                        buttonVariants({
                          variant: selected ? "default" : isToday ? "outline" : "ghost",
                          size: "icon-sm",
                        }),
                        "tabular-nums aria-disabled:pointer-events-none aria-disabled:opacity-50",
                      )}
                    >
                      {date.getDate()}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export { Calendar, type CalendarMonthMotion, type CalendarMonthMotionAxis, type CalendarProps }
