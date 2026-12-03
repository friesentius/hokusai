import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

export interface DescriptionItem {
  term: string
  value: React.ReactNode
  /** Takes the full row in the two-column layout. */
  wide?: boolean
}

/**
 * Facts about one thing as term and value pairs: a run's details, a client's contact, an order.
 * One column on phones; from the small breakpoint the terms sit in a column of their own, or
 * the pairs flow into two columns with `columns={2}`.
 */
export function DescriptionList({
  items,
  columns = 1,
  className,
}: {
  items: DescriptionItem[]
  columns?: 1 | 2
  className?: string
}) {
  if (columns === 2) {
    return (
      <dl className={cn("grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2", className)}>
        {items.map((item) => (
          <div key={item.term} className={cn("flex flex-col gap-1", item.wide && "sm:col-span-2")}>
            <dt className="text-[0.8125rem] text-muted-foreground">{item.term}</dt>
            <dd className="text-sm">{item.value}</dd>
          </div>
        ))}
      </dl>
    )
  }
  return (
    <dl className={cn("divide-y", className)}>
      {items.map((item) => (
        <div
          key={item.term}
          className="grid grid-cols-1 gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4"
        >
          <dt className="text-[0.8125rem] text-muted-foreground sm:text-sm">{item.term}</dt>
          <dd className="text-sm">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** A record's facts, in one column and in two. */
export function DescriptionListExample() {
  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 p-4 sm:p-8 lg:grid-cols-2">
      <Card>
        <CardHeader>
          {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
          <CardTitle render={<h2 />}>Run details</CardTitle>
          <CardAction>
            <Button variant="outline" size="sm">
              Edit
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <DescriptionList
            items={[
              { term: "Run number", value: <span className="font-mono">RUN-1042</span> },
              { term: "Client", value: "Kamakura Bindery" },
              { term: "Status", value: <Badge>On press</Badge> },
              { term: "Copies", value: <span className="tabular-nums">2,400</span> },
              { term: "Text stock", value: "Munken Pure 120gsm" },
              {
                term: "Notes",
                value: "Cover uses the spot orange from last season. Match to the signed proof.",
              },
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
          <CardTitle render={<h2 />}>Shipping</CardTitle>
          <CardDescription>Two deliveries, advance copies first.</CardDescription>
        </CardHeader>
        <CardContent>
          <DescriptionList
            columns={2}
            items={[
              { term: "Carrier", value: "Kanagawa Freight" },
              { term: "Service", value: "Pallet, tail lift" },
              { term: "Advance copies", value: "200 by Dec 6" },
              { term: "Balance", value: "2,200 by Dec 9" },
              {
                term: "Address",
                value: "Kamakura Bindery, 2-14-8 Yukinoshita, Kamakura, Kanagawa 248-0005",
                wide: true,
              },
              {
                term: "Contact",
                value: (
                  <a
                    href="mailto:hana@kamakura-bindery.jp"
                    className="rounded-sm underline underline-offset-4 focus-ring outline-none"
                  >
                    hana@kamakura-bindery.jp
                  </a>
                ),
                wide: true,
              },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  )
}
