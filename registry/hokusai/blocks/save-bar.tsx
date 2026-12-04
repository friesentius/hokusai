"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export interface SaveBarProps {
  /** Shows the bar. It rises into place while there are unsaved changes. */
  open: boolean
  saving?: boolean
  onDiscard: () => void
  onSave: () => void
  saveLabel?: string
  message?: React.ReactNode
}

/**
 * The bar that holds a long form's save and discard, stuck to the foot of the viewport while
 * there is something to save. It is part of the form's flow (sticky, not fixed), so it never
 * covers the last field. While open it sets `--toast-lift` on the page to its height plus a gap,
 * which the Toaster rises by, so a toast never covers Save.
 */
export function SaveBar({
  open,
  saving,
  onDiscard,
  onSave,
  saveLabel = "Save changes",
  message = "You have unsaved changes",
}: SaveBarProps) {
  const bar = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const element = bar.current
    if (!open || !element) return
    const root = element.ownerDocument.documentElement
    // Its height and a gap, so the toasts sit just above it.
    const lift = () =>
      root.style.setProperty("--toast-lift", `calc(${element.offsetHeight}px + var(--spacing) * 3)`)
    lift()
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(lift)
    observer?.observe(element)
    return () => {
      observer?.disconnect()
      root.style.removeProperty("--toast-lift")
    }
  }, [open])
  return (
    <div
      ref={bar}
      data-open={open ? "" : undefined}
      aria-hidden={!open}
      inert={!open ? true : undefined}
      className={cn(
        "sticky bottom-4 z-10 transition-[opacity,translate] duration-base ease-enter",
        "not-data-open:pointer-events-none not-data-open:translate-y-4 not-data-open:opacity-0 not-data-open:duration-fast not-data-open:ease-exit",
        "in-data-[motion=reduced]:translate-y-0 motion-reduce:translate-y-0",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-popover px-4 py-3 text-popover-foreground shadow-overlay sm:px-5">
        <p className="text-sm font-medium">{message}</p>
        <div className="flex flex-1 justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onDiscard} disabled={saving}>
            Discard
          </Button>
          <Button type="button" onClick={onSave} disabled={saving}>
            {saving ? <Spinner label="Saving" /> : null}
            {saving ? "Saving" : saveLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
