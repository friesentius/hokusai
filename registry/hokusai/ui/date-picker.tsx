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

/** Reads a value that may be controlled, falling back to its own state when it is not. */
function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined,
): [T, (next: T) => void] {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const current = value ?? uncontrolled
  const setValue = React.useCallback(
    (next: T) => {
      if (value === undefined) setUncontrolled(next)
      onChange?.(next)
    },
    [value, onChange],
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
  "min" | "max" | "isDateDisabled" | "disabled" | "locale" | "weekStartsOn"
> {
  className?: string
  /** The chosen date. Omit for an uncontrolled picker. */
  value?: Date
  defaultValue?: Date
  onValueChange?: (date: Date) => void
  placeholder?: string
  /** A hidden input's name, so a plain form submit carries the date as `YYYY-MM-DD`. */
  name?: string
  /** Element the calendar popup is portalled into. Defaults to document.body. */
  container?: PopoverContentProps["container"]
  "aria-label"?: string
}

/**
 * A Button that opens a Calendar in a Popover, and closes on a pick. Give it
 * a `name` to carry the date into a plain form, as a hidden `YYYY-MM-DD`
 * input; there is no typed date to parse, the calendar is the only way in.
 * Pair an Input beside it where free text matters too, such as a search
 * that also takes a date range.
 */
function DatePicker({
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
  placeholder = "Pick a date",
  name,
  container,
  "aria-label": ariaLabel,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [value, setValue] = useControllable<Date | undefined>(valueProp, defaultValue, (next) => {
    if (next) onValueChange?.(next)
  })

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
            aria-label={ariaLabel}
            className={cn(
              "w-56 justify-start gap-2 font-normal",
              !value && "text-muted-foreground",
              className,
            )}
          />
        }
      >
        <CalendarIcon aria-hidden className="shrink-0" />
        <span className="truncate">{value ? labelFormat.format(value) : placeholder}</span>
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
