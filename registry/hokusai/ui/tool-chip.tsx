import * as React from "react"
import { CheckIcon, XIcon } from "lucide-react"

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
 * queued call sits dimmed and waits; a running one carries a `Spinner`,
 * reusing its own reduced-motion handling rather than a second spin
 * animation; `done` and `error` swap that for a check or a cross. The icon
 * alone carries status for sighted users, so a visually hidden suffix
 * names the status in words for assistive tech, since the visible `label`
 * is the tool's name, not its state. Built on `Badge`'s `outline` variant,
 * so it already carries Badge's focus ring and colour tokens; only the
 * icon and a muted, waiting look for `pending` belong to this component.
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
        <CheckIcon aria-hidden className="text-success" />
      ) : status === "error" ? (
        <XIcon aria-hidden className="text-destructive" />
      ) : (
        <Spinner aria-hidden label="" className={cn(status === "pending" && "opacity-50")} />
      )}
      {label}
      <span className="sr-only"> - {STATUS_LABEL[status]}</span>
    </Badge>
  )
}

export { ToolChip, type ToolChipProps, type ToolChipStatus }
