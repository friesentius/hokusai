"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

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
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

const tasks = [
  { id: "studio", title: "Create your studio", hint: "Name, address and tax details.", done: true },
  {
    id: "presses",
    title: "Add your presses",
    hint: "So runs can be scheduled against them.",
    done: true,
  },
  {
    id: "team",
    title: "Invite your team",
    hint: "Prepress, press operators and finishing.",
    done: false,
    action: "Invite",
  },
  {
    id: "run",
    title: "Create your first run",
    hint: "Or import last season's jobs from a spreadsheet.",
    done: false,
    action: "New run",
  },
  {
    id: "billing",
    title: "Add a payment method",
    hint: "Needed before a run goes to press.",
    done: false,
    action: "Add card",
  },
]

/** A "get started" card that tracks the first things a new account should do. */
export function OnboardingChecklist() {
  const [done, setDone] = React.useState(
    () => new Set(tasks.filter((task) => task.done).map((task) => task.id)),
  )
  const next = tasks.find((task) => !done.has(task.id))
  return (
    <Card>
      <CardHeader>
        {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
        <CardTitle render={<h2 />}>Get started with Tidewater</CardTitle>
        <CardDescription>
          A few things to set up before your first run goes to press.
        </CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm">
            Dismiss
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <Progress value={done.size} max={tasks.length}>
          <ProgressLabel>Setup</ProgressLabel>
          <ProgressValue>{(_, value) => `${value} of ${tasks.length} done`}</ProgressValue>
        </Progress>
      </CardContent>
      <ul className="-mb-6 border-t">
        {tasks.map((task) => {
          const isDone = done.has(task.id)
          const isNext = task.id === next?.id
          return (
            <li
              key={task.id}
              className="flex items-center gap-4 border-b px-6 py-4 last:border-b-0"
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-pill border",
                  isDone ? "border-success bg-success text-success-foreground" : "border-control",
                )}
              >
                {isDone ? <CheckIcon aria-hidden className="size-3.5 stroke-3" /> : null}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p
                  className={cn(
                    "text-sm font-medium",
                    isDone && "text-muted-foreground line-through",
                  )}
                >
                  {task.title}
                  {isDone ? <span className="sr-only"> (done)</span> : null}
                </p>
                <p className="text-[0.8125rem] text-muted-foreground">{task.hint}</p>
              </div>
              {!isDone && task.action ? (
                <Button
                  size="sm"
                  variant={isNext ? "default" : "outline"}
                  onClick={() => setDone((set) => new Set(set).add(task.id))}
                >
                  {task.action}
                </Button>
              ) : isDone ? (
                <Badge variant="success">Done</Badge>
              ) : null}
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

/** The checklist in a page's column, where it sits on a new account's dashboard. */
export function OnboardingChecklistExample() {
  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-8">
      <OnboardingChecklist />
    </div>
  )
}
