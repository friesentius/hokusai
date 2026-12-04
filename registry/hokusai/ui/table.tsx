"use client"

import * as React from "react"
import { ArrowUpIcon, ChevronsUpDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type TableDensity = "comfortable" | "dense"

type TableSortMotion = "instant" | "animated"

type TableProps = React.ComponentProps<"table"> & {
  /**
   * Row height for this table. Unset, it follows --table-row-height, which is
   * comfortable unless the preset says otherwise.
   */
  density?: TableDensity
  /**
   * Whether rows glide to their new places when the table is re-sorted. Unset,
   * it follows --table-sort-motion, which is instant unless the preset says
   * otherwise.
   */
  sortMotion?: TableSortMotion
  /** Classes for the scrolling container around the table. */
  containerClassName?: string
}

/** Whether an element is narrower than its content, kept up to date as either changes size. */
function useOverflowing() {
  const [element, setElement] = React.useState<HTMLDivElement | null>(null)
  const [overflowing, setOverflowing] = React.useState(false)
  React.useEffect(() => {
    if (!element || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() =>
      setOverflowing(element.scrollWidth > element.clientWidth + 1),
    )
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    return () => observer.disconnect()
  }, [element])
  return [setElement, overflowing] as const
}

/**
 * A data table: native table semantics, rows in spacing units so the
 * preset's density scales them, and a container that scrolls sideways when
 * the table is wider than the screen. While it scrolls, the container takes
 * focus, so the keyboard can scroll it too.
 */
function Table({ className, density, sortMotion, containerClassName, ...props }: TableProps) {
  const [containerRef, overflowing] = useOverflowing()
  const label = props["aria-label"]
  const labelledBy = props["aria-labelledby"]
  return (
    <div
      ref={containerRef}
      data-slot="table-container"
      // A scrolling region is a landmark only while it scrolls, named as the table is.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- A section would make every table a landmark.
      role={overflowing && (label || labelledBy) ? "region" : undefined}
      aria-label={overflowing ? label : undefined}
      aria-labelledby={overflowing ? labelledBy : undefined}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- It scrolls, so the keyboard must reach it.
      tabIndex={overflowing ? 0 : undefined}
      className={cn(
        "relative w-full overflow-x-auto overscroll-x-contain focus-ring outline-none",
        // At the top or foot of a card, rows clip to its corners.
        "[[data-slot=card]>&:first-child]:rounded-t-card [[data-slot=card]>&:last-child]:rounded-b-card",
        containerClassName,
      )}
    >
      <table
        data-slot="table"
        data-density={density}
        data-sort-motion={sortMotion}
        className={cn(
          "w-full caption-bottom border-collapse text-sm",
          "data-[density=comfortable]:[--table-row-height:calc(var(--spacing)*12)] data-[density=dense]:[--table-row-height:calc(var(--spacing)*9)]",
          "data-[sort-motion=animated]:[--table-sort-motion:1] data-[sort-motion=instant]:[--table-sort-motion:0]",
          className,
        )}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b [&_tr]:hover:bg-transparent", className)}
      {...props}
    />
  )
}

/** Whether a table's re-sort should glide: its own sortMotion, else --table-sort-motion. */
function sortGlides(body: HTMLElement): boolean {
  const reduced =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
    body.closest('[data-motion="reduced"]') !== null
  if (reduced) return false
  const own = body.closest("table")?.dataset.sortMotion
  if (own) return own === "animated"
  return Number(getComputedStyle(body).getPropertyValue("--table-sort-motion")) > 0
}

/** The translate a row is part-way through, so a re-sort mid-glide starts from where it is. */
function currentOffset(row: HTMLElement): number {
  const [, y = "0"] = getComputedStyle(row).translate.split(" ")
  return Number.parseFloat(y) || 0
}

type SortGlideProps = {
  body: React.RefObject<HTMLTableSectionElement | null>
  children: React.ReactNode
}

/**
 * Rows glide to their new places when the same rows come back in a new order
 * (FLIP): each starts translated back to where it was and transitions to
 * nothing. Rows added or removed, as by a filter, simply appear in place.
 * Where each row was is read just before React updates the rows, so it
 * matches what is on screen even if the layout changed since.
 */
class SortGlide extends React.Component<SortGlideProps> {
  override getSnapshotBeforeUpdate(): Map<Element, number> | null {
    const body = this.props.body.current
    return body && sortGlides(body)
      ? new Map(Array.from(body.rows, (row) => [row, row.offsetTop + currentOffset(row)]))
      : null
  }

  override componentDidUpdate(
    _props: SortGlideProps,
    _state: unknown,
    tops: Map<Element, number> | null,
  ) {
    const body = this.props.body.current
    if (!body || !tops) return
    const rows = [...body.rows]
    const order = [...tops.keys()]
    const resorted =
      rows.length === order.length &&
      rows.some((row, index) => row !== order[index]) &&
      rows.every((row) => tops.has(row))
    if (!resorted) return
    const moves = rows.flatMap((row) => {
      const delta = (tops.get(row) ?? 0) - row.offsetTop
      return delta === 0 ? [] : [[row, delta] as const]
    })
    for (const [row, delta] of moves) {
      row.style.transition = "none"
      row.style.translate = `0 ${delta}px`
    }
    // Lay out the rows where they were, then let them transition to their new places.
    void body.offsetHeight
    for (const [row] of moves) {
      row.style.transition = ""
      row.style.translate = ""
    }
  }

  override render() {
    return this.props.children
  }
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  const ref = React.useRef<HTMLTableSectionElement>(null)
  return (
    <SortGlide body={ref}>
      <tbody
        ref={ref}
        data-slot="table-body"
        className={cn("[&_tr:last-child]:border-0", className)}
        {...props}
      />
    </SortGlide>
  )
}

/** Totals or a summary under the body, on a muted fill. */
function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t bg-muted/50 font-medium [&_tr]:hover:bg-transparent [&>tr]:last:border-b-0",
        className,
      )}
      {...props}
    />
  )
}

type TableRowProps = React.ComponentProps<"tr"> & {
  /** A chosen row, as by its checkbox: it keeps the muted fill. */
  selected?: boolean
}

/** A row. It tints on hover, and stays tinted while `selected`. */
function TableRow({ className, selected, ...props }: TableRowProps) {
  return (
    <tr
      data-slot="table-row"
      data-selected={selected ? "" : undefined}
      className={cn(
        "border-b hover:bg-muted/50 data-selected:bg-muted",
        // The fill tints at the fast duration; a re-sort's glide takes the base duration, and none
        // at all unless --table-sort-motion turns it on.
        "transition-[background-color,translate] [transition-duration:var(--motion-fast),calc(var(--motion-base)*var(--table-sort-motion,0))] ease-standard",
        className,
      )}
      {...props}
    />
  )
}

type TableSort = "ascending" | "descending" | "none"

type TableHeadProps = React.ComponentProps<"th"> & {
  /** The column's sort order. Give it with `onSort` to make the heading a sort button. */
  sort?: TableSort
  /** Called when the heading's sort button is pressed: sort the rows, then set `sort`. */
  onSort?: () => void
}

/**
 * A column heading. With `onSort` it holds a button that sorts by the column
 * and says the order with an arrow that turns over between ascending and
 * descending; the heading carries `aria-sort` for screen readers.
 */
function TableHead({ className, children, sort, onSort, scope = "col", ...props }: TableHeadProps) {
  const sortable = onSort !== undefined
  const sorted = sort === "ascending" || sort === "descending"
  return (
    <th
      data-slot="table-head"
      scope={scope}
      aria-sort={sortable ? (sort ?? "none") : undefined}
      className={cn(
        "h-table-head px-3 text-start align-middle text-[0.8125rem] font-medium whitespace-nowrap text-muted-foreground",
        "in-data-[slot=card]:first:ps-6 in-data-[slot=card]:last:pe-6",
        "in-[[data-slot=card][data-size=sm]]:first:ps-4 in-[[data-slot=card][data-size=sm]]:last:pe-4",
        "has-[[role=checkbox]]:w-px has-[[role=checkbox]]:pe-0 [&>[role=checkbox]]:flex",
        sortable && "py-0",
        className,
      )}
      {...props}
    >
      {sortable ? (
        <button
          type="button"
          data-slot="table-sort"
          data-sort={sort ?? "none"}
          onClick={onSort}
          className={cn(
            "group/sort -mx-2 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-button px-2 font-medium outline-none",
            "motion-press focus-ring transition-[color,background-color,scale,translate] duration-fast ease-standard hover:bg-accent hover:text-accent-foreground",
            "data-[sort=ascending]:text-foreground data-[sort=descending]:text-foreground",
            // In an end-aligned column the arrow leads, so the label lines up with the figures.
            "[th.text-end>&]:flex-row-reverse",
            "[&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
          )}
        >
          {children}
          {sorted ? (
            <ArrowUpIcon
              aria-hidden
              data-slot="table-sort-icon"
              className="transition-[rotate] duration-fast ease-standard group-data-[sort=descending]/sort:rotate-180"
            />
          ) : (
            <ChevronsUpDownIcon
              aria-hidden
              data-slot="table-sort-icon"
              className="opacity-60 transition-opacity duration-fast ease-standard group-hover/sort:opacity-100"
            />
          )}
        </button>
      ) : (
        children
      )}
    </th>
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "h-table-row px-3 align-middle whitespace-nowrap",
        "in-data-[slot=card]:first:ps-6 in-data-[slot=card]:last:pe-6",
        "in-[[data-slot=card][data-size=sm]]:first:ps-4 in-[[data-slot=card][data-size=sm]]:last:pe-4",
        "has-[[role=checkbox]]:w-px has-[[role=checkbox]]:pe-0 [&>[role=checkbox]]:flex",
        className,
      )}
      {...props}
    />
  )
}

/** What the table shows, under it. A caption also names the table. */
function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-[0.8125rem] text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  type TableDensity,
  type TableHeadProps,
  type TableProps,
  type TableRowProps,
  type TableSort,
  type TableSortMotion,
}
