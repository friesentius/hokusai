import * as React from "react"
import { CheckIcon, CircleIcon, XIcon } from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"

type TaskRowsProps = Omit<React.ComponentProps<typeof Accordion>, "variant" | "children"> & {
  children: React.ReactNode
}

/**
 * A bordered list of TaskRows, built on Accordion's own `contained` variant
 * so it keeps that variant's border, radius and row dividers rather than
 * redeclaring them. Rows open independently by default (`multiple`), since
 * one task's own detail has nothing to do with another's.
 */
function TaskRows({ multiple = true, ...props }: TaskRowsProps) {
  return <Accordion data-slot="task-rows" variant="contained" multiple={multiple} {...props} />
}

type TaskRowStatus = "pending" | "running" | "done" | "failed"

type TaskRowDetail = { label: string; meta?: string }

type TaskRowProps = Omit<React.ComponentProps<typeof AccordionItem>, "children"> & {
  label: string
  /** A short count or quantity, such as "7 SKUs". */
  meta?: string
  status: TaskRowStatus
  /** Shown in the expandable panel below the row. Omit for a row with nothing further to show. */
  details?: TaskRowDetail[]
}

const statusText: Record<TaskRowStatus, string> = {
  pending: "Pending",
  running: "Running",
  done: "Completed",
  failed: "Failed",
}

/**
 * One row in TaskRows: a status badge, the task's own label and an
 * optional short amount, settling into a Completed or Failed pill once it
 * resolves. A running task carries `Spinner`, reusing its own
 * reduced-motion handling rather than a second spin animation, the same
 * reuse Tool Chips and Thinking State already make for their own running
 * states; a pending task gets a dashed, dimmed outline instead, since a
 * task not yet started is not one actively in progress. Expands (built on
 * Accordion) into `details`, each a label and an optional meta value, when
 * there is more to show. A pending or running row names its own status for
 * assistive tech too, in an unselectable `sr-only` suffix, since its badge
 * alone carries status for sighted users and neither has a text pill; a
 * done or failed row skips that suffix, since its pill already names the
 * status in visible text a screen reader already reads.
 */
function TaskRow({ label, meta, status, details = [], ...props }: TaskRowProps) {
  return (
    <AccordionItem data-status={status} {...props}>
      <AccordionTrigger className="w-full justify-start gap-2.5 hover:no-underline">
        {status === "done" ? (
          <Badge aria-hidden variant="success" className="size-5 justify-center p-0">
            <CheckIcon />
          </Badge>
        ) : status === "failed" ? (
          <Badge aria-hidden variant="destructive" className="size-5 justify-center p-0">
            <XIcon />
          </Badge>
        ) : status === "running" ? (
          <span className="inline-flex size-5 shrink-0 items-center justify-center">
            <Spinner aria-hidden label="" className="size-4" />
          </span>
        ) : (
          <Badge
            aria-hidden
            variant="outline"
            className="size-5 justify-center border-dashed p-0 text-muted-foreground/60"
          >
            <CircleIcon />
          </Badge>
        )}
        <span className="min-w-0 flex-1 truncate text-start text-sm font-medium">{label}</span>
        {meta ? (
          <span className="shrink-0 text-[0.8125rem] text-muted-foreground tabular-nums">
            {meta}
          </span>
        ) : null}
        {status === "done" || status === "failed" ? (
          <Badge variant={status === "done" ? "success" : "destructive"} className="shrink-0">
            {statusText[status]}
          </Badge>
        ) : (
          // The pill above already names "done"/"failed" in visible text; pending and
          // running have no such text, so only they need a spoken-only status suffix.
          <span className="sr-only select-none"> - {statusText[status]}</span>
        )}
      </AccordionTrigger>
      {details.length > 0 ? (
        <AccordionContent>
          <ol className="ms-[7px] flex flex-col gap-1 border-s ps-4">
            {details.map((detail, index) => (
              // Details are positional and never reorder.
              // oxlint-disable-next-line react/no-array-index-key
              <li key={index} className="flex items-center justify-between gap-2">
                <span className="truncate text-[0.8125rem] text-muted-foreground">
                  {detail.label}
                </span>
                {detail.meta ? (
                  <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                    {detail.meta}
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </AccordionContent>
      ) : null}
    </AccordionItem>
  )
}

export {
  TaskRow,
  TaskRows,
  type TaskRowDetail,
  type TaskRowProps,
  type TaskRowStatus,
  type TaskRowsProps,
}
