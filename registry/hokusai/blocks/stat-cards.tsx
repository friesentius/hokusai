import { ArrowDownRightIcon, ArrowUpRightIcon } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export interface Stat {
  label: string
  value: string
  /** The change, already formatted, such as "+12.4%". */
  change: string
  trend: "up" | "down"
  /** Whether the trend is good news; a falling cost is. */
  good: boolean
  context: string
}

export const stats: Stat[] = [
  {
    label: "Revenue this month",
    value: "$84,210",
    change: "+12.4%",
    trend: "up",
    good: true,
    context: "vs November",
  },
  {
    label: "Runs on press",
    value: "6",
    change: "+2",
    trend: "up",
    good: true,
    context: "vs last week",
  },
  {
    label: "On-time delivery",
    value: "94%",
    change: "-1.8 pts",
    trend: "down",
    good: false,
    context: "last 30 days",
  },
  {
    label: "Proofs waiting",
    value: "9",
    change: "-3",
    trend: "down",
    good: true,
    context: "vs last week",
  },
]

/**
 * One key figure: what it is, the number, and how it moved against a named period, with the change
 * in the destructive colour only when it is bad news. A single figure takes no chart.
 */
export function StatCard({ stat }: { stat: Stat }) {
  const Arrow = stat.trend === "up" ? ArrowUpRightIcon : ArrowDownRightIcon
  return (
    <Card size="sm" className="gap-3">
      <CardHeader>
        <CardDescription>{stat.label}</CardDescription>
        <CardTitle className="type-heading text-3xl tabular-nums">{stat.value}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="flex flex-wrap items-center gap-x-1.5 text-[0.8125rem] text-muted-foreground">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 font-medium tabular-nums",
              stat.good ? "text-foreground" : "text-destructive",
            )}
          >
            <Arrow aria-hidden className="size-3.5" />
            {stat.change}
          </span>
          {stat.context}
        </p>
      </CardContent>
    </Card>
  )
}

/** Key figures in a row: four across on wide screens, two on tablets, one on phones. */
export function StatCards({ items = stats }: { items?: Stat[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((stat) => (
        <StatCard key={stat.label} stat={stat} />
      ))}
    </div>
  )
}

/** The row of cards with room around it, as at the top of a dashboard. */
export function StatCardsExample() {
  return (
    <div className="p-4 sm:p-8">
      <StatCards />
    </div>
  )
}
