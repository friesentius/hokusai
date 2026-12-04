"use client"

import * as React from "react"
import { CheckIcon, ChevronDownIcon, CircleIcon, SparklesIcon } from "lucide-react"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

type ThinkingStateStepStatus = "pending" | "active" | "done"

type ThinkingStateStep = {
  label: string
  status?: ThinkingStateStepStatus
}

type ThinkingStateProps = Omit<React.ComponentProps<"div">, "className" | "children"> & {
  className?: string
  /** Still working: the header shimmers and shows `activeLabel`, and the trace opens unless toggled manually. */
  working?: boolean
  /** Shown shimmering while `working`. */
  activeLabel?: string
  /** Shown once `working` is false, in place of the active label. */
  doneLabel?: string
  steps: ThinkingStateStep[]
}

const statusText: Record<ThinkingStateStepStatus, string> = {
  pending: "Pending",
  active: "In progress",
  done: "Done",
}

/**
 * An agent's reasoning trace: a header naming what it is doing, expandable
 * into the steps behind it. `working` and each step's own `status` are the
 * caller's to drive - this is a presentational trace, not a timer, the same
 * division Tool Chips draws for a tool call's own status. The trace opens
 * automatically while `working`, closes once it settles, and stays
 * manually toggleable the whole time either way: opening or closing it by
 * hand overrides that automatic behaviour until `working` itself changes
 * again. The header's label shimmers while working and settles to
 * `doneLabel` once it is not, reduced motion dropping the sweep for a
 * plain, fully opaque colour rather than holding mid-gradient. The
 * shimmering label is `aria-hidden`, paired with an unselectable `sr-only`
 * twin: a fully transparent `background-clip: text` colour, confirmed
 * live, is excluded from the trigger's accessible name even though it
 * still paints visibly through the gradient, the same fix Loading State's
 * own shimmering label needed. That name lives on the trigger itself
 * rather than a nested status role - confirmed live, a status region
 * nested inside a button contributed no text to the button's own name,
 * emptying it instead of folding in - so a separate, sr-only `<output>`
 * beside the trigger carries the live announcement instead, the same
 * separation Toast's own notification region already draws between a
 * control and what announces changes to it. An active
 * step reuses `Spinner`'s own reduced-motion handling rather than a second
 * spin animation, the same reuse Tool Chips already makes for its own
 * running state; a pending step gets a static, dimmed mark instead, since a
 * step not yet reached is not one actively in progress. Each step names its
 * own status for assistive tech too, since the icon alone carries it for
 * sighted users.
 */
function ThinkingState({
  className,
  working = true,
  activeLabel = "Thinking",
  doneLabel = "Thought",
  steps,
  ...props
}: ThinkingStateProps) {
  const [manualOpen, setManualOpen] = React.useState<boolean | null>(null)
  const [prevWorking, setPrevWorking] = React.useState(working)
  if (working !== prevWorking) {
    setPrevWorking(working)
    setManualOpen(null)
  }
  const open = manualOpen ?? working

  return (
    <Collapsible
      data-slot="thinking-state"
      open={open}
      onOpenChange={setManualOpen}
      className={cn("w-fit", className)}
      {...props}
    >
      <CollapsibleTrigger className="group/thinking-state">
        <SparklesIcon
          aria-hidden
          className={cn(
            "size-4 shrink-0 transition-colors duration-base ease-standard",
            working ? "text-foreground" : "text-muted-foreground",
          )}
        />
        {working ? (
          <span
            aria-hidden
            data-slot="thinking-state-label"
            className={cn(
              "bg-clip-text font-medium text-transparent",
              "bg-[linear-gradient(90deg,var(--muted-foreground)_35%,var(--foreground)_50%,var(--muted-foreground)_65%)]",
              "bg-size-[200%_100%] bg-no-repeat",
              "[--thinking-state-label-from:150%] [--thinking-state-label-to:-50%]",
              "rtl:[--thinking-state-label-from:-50%] rtl:[--thinking-state-label-to:150%]",
              "animate-[hokusai-thinking-state-label-sweep_calc(var(--motion-slow)*6)_var(--motion-ease-standard)_infinite]",
              "in-data-[motion=reduced]:animate-none in-data-[motion=reduced]:bg-none in-data-[motion=reduced]:text-foreground",
              "motion-reduce:animate-none motion-reduce:bg-none motion-reduce:text-foreground",
            )}
          >
            {activeLabel}
          </span>
        ) : (
          <span className="font-medium text-muted-foreground">{doneLabel}</span>
        )}
        {working ? <span className="sr-only select-none">{activeLabel}</span> : null}
        <ChevronDownIcon
          aria-hidden
          className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-base ease-standard group-data-panel-open/thinking-state:rotate-180"
        />
      </CollapsibleTrigger>
      <output className="sr-only">{working ? activeLabel : doneLabel}</output>
      <CollapsibleContent>
        <ol
          data-slot="thinking-state-steps"
          className="ms-[7px] flex flex-col gap-0.5 border-s py-1 ps-4"
        >
          {steps.map((step, index) => {
            const status = step.status ?? "pending"
            return (
              // Steps are positional and never reorder.
              // oxlint-disable-next-line react/no-array-index-key
              <li key={index} data-status={status} className="flex min-h-7 items-center gap-2">
                {status === "done" ? (
                  <CheckIcon
                    aria-hidden
                    data-slot="thinking-state-step-icon"
                    className="size-3.5 shrink-0 text-muted-foreground"
                  />
                ) : status === "active" ? (
                  <span
                    data-slot="thinking-state-step-icon"
                    className="inline-flex size-3.5 shrink-0 items-center justify-center"
                  >
                    <Spinner aria-hidden label="" className="size-3.5" />
                  </span>
                ) : (
                  <CircleIcon
                    aria-hidden
                    data-slot="thinking-state-step-icon"
                    className="size-3.5 shrink-0 text-muted-foreground/40"
                  />
                )}
                <span className="min-w-0 truncate text-[0.8125rem] font-medium">{step.label}</span>
                <span className="sr-only select-none"> - {statusText[status]}</span>
              </li>
            )
          })}
        </ol>
      </CollapsibleContent>
    </Collapsible>
  )
}

export {
  ThinkingState,
  type ThinkingStateProps,
  type ThinkingStateStep,
  type ThinkingStateStepStatus,
}
