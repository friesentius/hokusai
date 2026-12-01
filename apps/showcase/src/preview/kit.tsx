import type { ComponentProps, ReactNode } from "react"

import { DialogContent, type DialogContentProps } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

import { usePortalContainer } from "./portal.ts"

/** DialogContent portalled into the preview, so it wears the draft preset. */
export function PreviewDialogContent(props: DialogContentProps) {
  const container = usePortalContainer()
  return <DialogContent container={container} {...props} />
}

/** A raised surface built from tokens only: what a Card component will standardise. */
export function Surface({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("rounded-xl border bg-card text-card-foreground shadow-raised", className)}
      {...props}
    />
  )
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  children?: ReactNode
}) {
  return (
    <div className="mb-8 flex max-w-2xl flex-col gap-2">
      <p className="text-[0.8125rem] font-medium text-muted-foreground">{eyebrow}</p>
      <h2 id={id} className="type-heading text-2xl leading-tight">
        {title}
      </h2>
      {children ? (
        <p className="text-[0.9375rem] text-pretty text-muted-foreground">{children}</p>
      ) : null}
    </div>
  )
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string
  htmlFor: string
  hint?: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-sm leading-none font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-[0.8125rem] text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-[0.8125rem] text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

const tones = {
  neutral: "bg-secondary text-secondary-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  destructive: "bg-destructive text-destructive-foreground",
}

export function Pill({
  tone = "neutral",
  children,
}: {
  tone?: keyof typeof tones
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5.5 items-center rounded-pill px-2 text-xs font-medium whitespace-nowrap",
        tones[tone],
      )}
    >
      {children}
    </span>
  )
}
