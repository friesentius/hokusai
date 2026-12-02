import { useState } from "react"

import type { TableSort } from "@/components/ui/table"

type SortOrder<Key extends string> = { key: Key; direction: "ascending" | "descending" }

/**
 * Sorting for a table: the rows in order, and the `sort` and `onSort` for
 * each heading. Pressing a heading sorts by it ascending, then flips it.
 */
export function useSorted<Row>(rows: readonly Row[], initial: SortOrder<keyof Row & string>) {
  type Key = keyof Row & string
  const [order, setOrder] = useState(initial)
  const sign = order.direction === "ascending" ? 1 : -1
  const sorted = rows.toSorted((a, b) => {
    const x = a[order.key]
    const y = b[order.key]
    if (typeof x === "number" && typeof y === "number") return (x - y) * sign
    return String(x).localeCompare(String(y)) * sign
  })
  const sortBy = (key: Key): { sort: TableSort; onSort: () => void } => ({
    sort: order.key === key ? order.direction : "none",
    onSort: () =>
      setOrder((current) => ({
        key,
        direction:
          current.key === key && current.direction === "ascending" ? "descending" : "ascending",
      })),
  })
  return [sorted, sortBy] as const
}
