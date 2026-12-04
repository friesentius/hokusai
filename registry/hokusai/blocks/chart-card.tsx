"use client"

import * as React from "react"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Chart, type ChartRow } from "@/components/ui/chart"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import { money } from "@/components/blocks/sample-data"

/** Revenue by month, in thousands of dollars. */
const monthly: ChartRow[] = [
  { month: "Jan", revenue: 52 },
  { month: "Feb", revenue: 48 },
  { month: "Mar", revenue: 61 },
  { month: "Apr", revenue: 58 },
  { month: "May", revenue: 66 },
  { month: "Jun", revenue: 71 },
  { month: "Jul", revenue: 63 },
  { month: "Aug", revenue: 59 },
  { month: "Sep", revenue: 74 },
  { month: "Oct", revenue: 81 },
  { month: "Nov", revenue: 75 },
  { month: "Dec", revenue: 84 },
]

/**
 * A chart in a card: what it measures, the headline figure for the range shown, and a switch
 * between ranges. The chart grows to fill a card stretched by its row, and brings its own
 * tooltip, keyboard reading and data table for assistive technology.
 */
export function ChartCard({ className }: { className?: string }) {
  const [range, setRange] = React.useState("12")
  const data = range === "12" ? monthly : monthly.slice(-6)
  const total = data.reduce((sum, row) => sum + Number(row.revenue), 0)
  return (
    <Card className={className}>
      <CardHeader>
        <CardDescription>Revenue</CardDescription>
        <CardTitle className="type-heading text-2xl tabular-nums">{money(total * 1000)}</CardTitle>
        <CardAction>
          <ToggleGroup
            value={[range]}
            onValueChange={(value) => value[0] && setRange(value[0])}
            aria-label="Range"
            size="sm"
          >
            <ToggleGroupItem value="6">6 months</ToggleGroupItem>
            <ToggleGroupItem value="12">12 months</ToggleGroupItem>
          </ToggleGroup>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        <Chart
          type="bar"
          data={data}
          index="month"
          indexLabel="Month"
          series={[{ key: "revenue", label: "Revenue" }]}
          valueFormatter={(value) => money(value * 1000)}
          aria-label="Revenue by month"
          className="h-auto min-h-60 flex-1"
        />
      </CardContent>
    </Card>
  )
}

/** The chart card on its own, at the width of a dashboard's wide column. */
export function ChartCardExample() {
  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-8">
      <ChartCard />
    </div>
  )
}
