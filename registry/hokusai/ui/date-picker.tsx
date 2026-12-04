"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar, type CalendarProps } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/**
 * Reads a value that may be controlled, falling back to its own state when it
 * is not. Whether it is controlled is the caller's to say, so a controlled
 * value of `undefined` means empty rather than handing control back.
 */
function useControllable<T>(
  controlled: boolean,
  value: T,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined,
): [T, (next: T) => void] {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const current = controlled ? value : uncontrolled
  const setValue = React.useCallback(
    (next: T) => {
      if (!controlled) setUncontrolled(next)
      onChange?.(next)
    },
    [controlled, onChange],
  )
  return [current, setValue]
}

function toISODate(date: Date): string {
  const year = date.getFullYear().toString().padStart(4, "0")
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  const day = date.getDate().toString().padStart(2, "0")
  return `${year}-${month}-${day}`
}

interface DatePickerProps extends Pick<
  CalendarProps,
  | "min"
  | "max"
  | "isDateDisabled"
  | "disabled"
  | "locale"
  | "weekStartsOn"
  | "monthMotion"
  | "monthMotionAxis"
> {
  className?: string
  /** The chosen date, or `undefined` for none. Omit the prop for an uncontrolled picker. */
  value?: Date | undefined
  defaultValue?: Date
  onValueChange?: (date: Date) => void
  placeholder?: string
  /** A hidden input's name, so a plain form submit carries the date as `YYYY-MM-DD`. */
  name?: string
  /** Element the calendar popup is portalled into. Defaults to document.body. */
  container?: PopoverContentProps["container"]
  /** A name for the trigger; it is read before the chosen date, which stays part of the name. */
  "aria-label"?: string
}

/**
 * A Button that opens a Calendar in a Popover, and closes on a pick. Give it
 * a `name` to carry the date into a plain form, as a hidden `YYYY-MM-DD`
 * input; there is no typed date to parse, the calendar is the only way in.
 * Pair an Input beside it where free text matters too, such as a search
 * that also takes a date range. Opening and closing take the Popover's own
 * motion; `monthMotion` slides the Calendar's month changes as it does there.
 */
function DatePicker(props: DatePickerProps) {
  const {
    className,
    value: valueProp,
    defaultValue,
    onValueChange,
    min,
    max,
    isDateDisabled,
    disabled = false,
    locale = "en-US",
    weekStartsOn,
    monthMotion,
    monthMotionAxis,
    placeholder = "Pick a date",
    name,
    container,
    "aria-label": ariaLabel,
  } = props
  const labelId = React.useId()
  const valueId = React.useId()
  const [open, setOpen] = React.useState(false)
  const [value, setValue] = useControllable<Date | undefined>(
    "value" in props,
    valueProp,
    defaultValue,
    (next) => {
      if (next) onValueChange?.(next)
    },
  )

  const labelFormat = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "long" }),
    [locale],
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            disabled={disabled}
            aria-labelledby={ariaLabel ? `${labelId} ${valueId}` : undefined}
            className={cn(
              "w-56 justify-start gap-2 font-normal",
              !value && "text-muted-foreground",
              className,
            )}
          />
        }
      >
        <CalendarIcon aria-hidden className="shrink-0" />
        {ariaLabel && (
          <span id={labelId} className="sr-only">
            {ariaLabel}
          </span>
        )}
        <span id={valueId} className="truncate">
          {value ? labelFormat.format(value) : placeholder}
        </span>
      </PopoverTrigger>
      <PopoverContent container={container} align="start" className="w-auto p-3">
        <Calendar
          value={value}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          disabled={disabled}
          locale={locale}
          weekStartsOn={weekStartsOn}
          monthMotion={monthMotion}
          monthMotionAxis={monthMotionAxis}
          onValueChange={(date) => {
            setValue(date)
            setOpen(false)
          }}
        />
      </PopoverContent>
      {name && (
        <input
          type="hidden"
          name={name}
          disabled={disabled}
          value={value ? toISODate(value) : ""}
        />
      )}
    </Popover>
  )
}

export { DatePicker, type DatePickerProps }
