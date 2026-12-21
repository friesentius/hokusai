import type { ComponentProps } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  type SelectContentProps,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

/** The rows a page shows, from the first to the last, of the whole run. */
interface PaginationBarRange {
  first: number
  last: number
  total: number
}

/** The words the bar says, for another language or another noun than rows. */
interface PaginationBarLabels {
  /** The accessible name of the previous-page button. */
  previous: string
  /** The accessible name of the next-page button. */
  next: string
  /** The rows-per-page picker's visible label. */
  pageSize: string
  /** The range text, such as "1–25 of 132". */
  range: (range: PaginationBarRange) => string
}

const count = (value: number) => value.toLocaleString()

const defaultLabels: PaginationBarLabels = {
  previous: "Previous page",
  next: "Next page",
  pageSize: "Rows per page",
  range: ({ first, last, total }) =>
    total === 0 ? "0 of 0" : `${count(first)}–${count(last)} of ${count(total)}`,
}

type PaginationBarProps = Omit<ComponentProps<"nav">, "className" | "children"> & {
  className?: string
  /** The page showing, counted from 1. A page past the end shows as the last page. */
  page: number
  /** The rows on a page. */
  pageSize: number
  /** The rows in the whole run, across every page. */
  total: number
  /** Called with the page to show when the reader moves a page. */
  onPageChange: (page: number) => void
  /** Called with the new page size. Without it the bar has no rows-per-page picker. */
  onPageSizeChange?: (pageSize: number) => void
  /** The page sizes the picker offers. The current pageSize is added when it is not one of them. */
  pageSizeOptions?: readonly number[]
  /** Element the picker's list is portalled into. Defaults to document.body. */
  container?: SelectContentProps["container"]
  /** Replaces any of the bar's words. */
  labels?: Partial<PaginationBarLabels>
}

/**
 * Previous and next buttons, the range showing ("1–25 of 132") and a rows-per-page
 * picker, for the foot of a data table. Controlled: the bar shows `page`, `pageSize`
 * and `total`, and calls back when the reader moves a page or changes the page size.
 */
function PaginationBar({
  className,
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  container,
  labels,
  ...props
}: PaginationBarProps) {
  const words = { ...defaultLabels, ...labels }
  const size = Math.max(1, Math.floor(pageSize))
  const rows = Math.max(0, Math.floor(total))
  const pageCount = Math.max(1, Math.ceil(rows / size))
  const current = Math.min(Math.max(1, Math.floor(page)), pageCount)
  const range = {
    first: rows === 0 ? 0 : (current - 1) * size + 1,
    last: Math.min(current * size, rows),
    total: rows,
  }
  const sizes = [...new Set([...pageSizeOptions, size])].toSorted((a, b) => a - b)
  const items = sizes.map((value) => ({ value, label: count(value) }))

  return (
    <nav
      data-slot="pagination-bar"
      aria-label="Pagination"
      className={cn(
        "flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-3 text-[0.8125rem] text-muted-foreground",
        className,
      )}
      {...props}
    >
      {onPageSizeChange ? (
        <Select
          items={items}
          value={size}
          onValueChange={(value) => {
            if (value !== null && value !== size) onPageSizeChange(value)
          }}
        >
          <div data-slot="pagination-bar-page-size" className="flex items-center gap-2">
            <SelectLabel className="text-[0.8125rem] font-normal whitespace-nowrap text-muted-foreground">
              {words.pageSize}
            </SelectLabel>
            <SelectTrigger size="sm" className="w-auto tabular-nums">
              <SelectValue />
            </SelectTrigger>
          </div>
          <SelectContent container={container}>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value} className="tabular-nums">
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
      <div className="ms-auto flex items-center gap-3">
        <p
          data-slot="pagination-bar-range"
          aria-live="polite"
          aria-atomic="true"
          className="whitespace-nowrap tabular-nums"
        >
          {words.range(range)}
        </p>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={words.previous}
            disabled={current <= 1}
            focusableWhenDisabled
            onClick={() => onPageChange(current - 1)}
          >
            <ChevronLeftIcon aria-hidden className="rtl:-scale-x-100" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={words.next}
            disabled={current >= pageCount}
            focusableWhenDisabled
            onClick={() => onPageChange(current + 1)}
          >
            <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />
          </Button>
        </div>
      </div>
    </nav>
  )
}

export { PaginationBar, type PaginationBarLabels, type PaginationBarProps, type PaginationBarRange }
