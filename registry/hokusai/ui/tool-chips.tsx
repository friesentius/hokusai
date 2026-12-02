import * as React from "react"
import { CheckIcon, CircleIcon, XIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

type ToolChipStatus = "pending" | "running" | "done" | "error"

type ToolChipProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The tool's name, such as a function or command being called. */
  label: string
  /** Defaults to "pending". */
  status?: ToolChipStatus
}

const STATUS_LABEL: Record<ToolChipStatus, string> = {
  pending: "Pending",
  running: "Running",
  done: "Done",
  error: "Error",
}

/**
 * A small pill naming one tool call an agent is making, status-first: a
 * queued call sits dimmed with a static mark and waits; only a running one
 * carries a `Spinner`, reusing its own reduced-motion handling rather than a
 * second spin animation - wrapped in a sized, centred span of its own,
 * since Badge's `[&>svg]:size-3` only reaches a direct child svg, not one
 * nested inside Spinner's own `<output>`. `done` and `error` swap that for a
 * check or a cross. The icon alone carries status for sighted users, so a
 * visually hidden, unselectable suffix names the status in words for
 * assistive tech, since the visible `label` is the tool's name, not its
 * state. Built on `Badge`'s `outline` variant, so it already carries
 * Badge's focus ring and colour tokens; only the icon and a muted, waiting
 * look for `pending` belong to this component.
 */
function ToolChip({ label, status = "pending", className, ...props }: ToolChipProps) {
  return (
    <Badge
      data-slot="tool-chip"
      data-status={status}
      variant="outline"
      className={cn("gap-1.5 data-[status=pending]:text-muted-foreground", className)}
      {...props}
    >
      {status === "done" ? (
        <CheckIcon aria-hidden data-slot="tool-chip-icon" className="text-success" />
      ) : status === "error" ? (
        <XIcon aria-hidden data-slot="tool-chip-icon" className="text-destructive" />
      ) : status === "running" ? (
        <span
          data-slot="tool-chip-icon"
          className="inline-flex size-3 shrink-0 items-center justify-center"
        >
          <Spinner aria-hidden label="" className="size-3" />
        </span>
      ) : (
        <CircleIcon aria-hidden data-slot="tool-chip-icon" />
      )}
      {label}
      <span className="sr-only select-none"> - {STATUS_LABEL[status]}</span>
    </Badge>
  )
}

type ToolChipsProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** One entry per tool call, in the order they were made. */
  chips: Array<{ label: string; status?: ToolChipStatus }>
}

/**
 * A row of `ToolChip`s for every tool call in one turn, wrapping onto
 * further lines as it fills - a thin layout wrapper, since a single chip
 * already carries all of a call's own meaning.
 */
function ToolChips({ chips, className, ...props }: ToolChipsProps) {
  return (
    <div data-slot="tool-chips" className={cn("flex flex-wrap gap-2", className)} {...props}>
      {chips.map((chip, index) => (
        // One chip per call, only ever appended, and the same tool may be called twice.
        // oxlint-disable-next-line react/no-array-index-key
        <ToolChip key={index} label={chip.label} status={chip.status} />
      ))}
    </div>
  )
}

export { ToolChip, ToolChips, type ToolChipProps, type ToolChipsProps, type ToolChipStatus }
