import { PlusIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { ActivityFeedCard } from "@/components/blocks/activity-feed"
import { AppShell } from "@/components/blocks/app-shell"
import { ChartCard } from "@/components/blocks/chart-card"
import { PageHeader } from "@/components/blocks/page-header"
import { StatCards } from "@/components/blocks/stat-cards"
import { count, runs, statusVariant } from "@/components/blocks/sample-data"

const dueThisWeek = runs.filter((run) => run.dueOn >= "2026-12-09" && run.dueOn <= "2026-12-13")

export function DashboardPage() {
  return (
    <AppShell active="dashboard" trail={["Dashboard"]}>
      <PageHeader
        title="Good morning, Mika"
        description="Wednesday, December 9. Six runs on press and nine proofs waiting on clients."
        actions={
          <>
            <Select
              items={[
                { value: "month", label: "This month" },
                { value: "quarter", label: "This quarter" },
                { value: "year", label: "This year" },
              ]}
              defaultValue="month"
            >
              <SelectTrigger aria-label="Period" className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectItem value="month">This month</SelectItem>
                <SelectItem value="quarter">This quarter</SelectItem>
                <SelectItem value="year">This year</SelectItem>
              </SelectContent>
            </Select>
            <Button>
              <PlusIcon aria-hidden />
              New run
            </Button>
          </>
        }
      />
      <StatCards />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <ChartCard className="xl:col-span-2" />
        <ActivityFeedCard limit={4} />
      </div>
      <Card>
        <CardHeader>
          {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
          <CardTitle render={<h2 />}>Due this week</CardTitle>
          <CardDescription>Runs that ship before Sunday.</CardDescription>
          <CardAction>
            <Button variant="outline" size="sm">
              All runs
            </Button>
          </CardAction>
        </CardHeader>
        <ul className="-mb-6 border-t">
          {dueThisWeek.map((run) => (
            <li key={run.id} className="flex items-center gap-4 border-b px-6 py-3 last:border-b-0">
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">{run.name}</span>
                <span className="truncate text-[0.8125rem] text-muted-foreground">
                  {run.client}
                </span>
              </div>
              <span className="hidden text-[0.8125rem] text-muted-foreground tabular-nums sm:block">
                {count(run.copies)} copies
              </span>
              <span className="w-14 text-end text-[0.8125rem] tabular-nums">{run.due}</span>
              <Badge variant={statusVariant[run.status]} className="hidden sm:inline-flex">
                {run.status}
              </Badge>
            </li>
          ))}
        </ul>
      </Card>
    </AppShell>
  )
}
