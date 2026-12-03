import * as React from "react"
import { CheckIcon, FileCheck2Icon, PackageCheckIcon, PrinterIcon, TruckIcon } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export interface TimelineEvent {
  id: string
  icon: React.ComponentType<{ "aria-hidden"?: boolean; className?: string }>
  title: React.ReactNode
  detail?: React.ReactNode
  time: string
  /** Marks a finished step with the primary fill; the rest stay quiet. */
  done?: boolean
}

/**
 * Events in order, joined by a rule: an order's history, a run's progress, an audit trail.
 * The latest is at the top unless the steps read better first to last, as a delivery's do.
 */
export function Timeline({ events, className }: { events: TimelineEvent[]; className?: string }) {
  return (
    <ol className={cn("flex flex-col", className)}>
      {events.map((event, index) => (
        <li key={event.id} className="relative flex gap-4 pb-6 last:pb-0">
          {index < events.length - 1 ? (
            <span
              aria-hidden
              className="absolute start-4 top-9 bottom-1 w-px -translate-x-1/2 bg-border rtl:translate-x-1/2"
            />
          ) : null}
          <span
            className={cn(
              "relative flex size-8 shrink-0 items-center justify-center rounded-pill border",
              event.done
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground",
            )}
          >
            <event.icon aria-hidden className="size-4" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
              <p className="text-sm font-medium">{event.title}</p>
              <time className="text-xs text-muted-foreground tabular-nums">{event.time}</time>
            </div>
            {event.detail ? (
              <div className="text-[0.8125rem] text-pretty text-muted-foreground">
                {event.detail}
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  )
}

export const runHistory: TimelineEvent[] = [
  {
    id: "shipped",
    icon: TruckIcon,
    title: "Advance copies shipped",
    detail: "200 copies with Kanagawa Freight, tracking KF-88213-JP.",
    time: "Dec 6, 09:40",
  },
  {
    id: "press",
    icon: PrinterIcon,
    title: "On press",
    detail: "Sol Bianchi started the run on the Heidelberg SM 52.",
    time: "Dec 4, 07:15",
    done: true,
  },
  {
    id: "approved",
    icon: CheckIcon,
    title: "Proof 3 approved",
    detail: "Hana Ishikawa signed off with one note on the cover orange.",
    time: "Dec 3, 16:02",
    done: true,
  },
  {
    id: "proof",
    icon: FileCheck2Icon,
    title: "Proof 3 sent",
    detail: "Ana Ferreira sent the revised cover and pages 40 to 48.",
    time: "Dec 2, 11:30",
    done: true,
  },
  {
    id: "created",
    icon: PackageCheckIcon,
    title: "Run created",
    detail: "Ren Okada created the run from quote Q-2291.",
    time: "Nov 24, 14:05",
    done: true,
  },
]

/** A run's history in a card. */
export function TimelineExample() {
  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-8">
      <Card>
        <CardHeader>
          {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
          <CardTitle render={<h2 />}>History</CardTitle>
          <CardDescription>Autumn catalogue, latest first.</CardDescription>
        </CardHeader>
        <CardContent>
          <Timeline events={runHistory} />
        </CardContent>
      </Card>
    </div>
  )
}
