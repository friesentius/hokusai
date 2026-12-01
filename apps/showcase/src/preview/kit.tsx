import type { ComponentProps, ReactNode } from "react"

import { DialogContent, type DialogContentProps } from "@/components/ui/dialog"
import { MenuContent, MenuSubContent, type MenuContentProps } from "@/components/ui/menu"
import { PopoverContent, type PopoverContentProps } from "@/components/ui/popover"
import { SelectContent, type SelectContentProps } from "@/components/ui/select"
import { TooltipContent, type TooltipContentProps } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

import { usePortalContainer } from "./portal.ts"

/** DialogContent portalled into the preview, so it wears the draft preset. */
export function PreviewDialogContent(props: DialogContentProps) {
  const container = usePortalContainer()
  return <DialogContent container={container} {...props} />
}

/** SelectContent portalled into the preview, so the list wears the draft preset. */
export function PreviewSelectContent(props: SelectContentProps) {
  const container = usePortalContainer()
  return <SelectContent container={container} {...props} />
}

/** PopoverContent portalled into the preview, so the popover wears the draft preset. */
export function PreviewPopoverContent(props: PopoverContentProps) {
  const container = usePortalContainer()
  return <PopoverContent container={container} {...props} />
}

/** TooltipContent portalled into the preview, so the label wears the draft preset. */
export function PreviewTooltipContent(props: TooltipContentProps) {
  const container = usePortalContainer()
  return <TooltipContent container={container} {...props} />
}

/** MenuContent portalled into the preview, so the menu wears the draft preset. */
export function PreviewMenuContent(props: MenuContentProps) {
  const container = usePortalContainer()
  return <MenuContent container={container} {...props} />
}

/** MenuSubContent portalled into the preview, so a submenu wears the draft preset too. */
export function PreviewMenuSubContent(props: MenuContentProps) {
  const container = usePortalContainer()
  return <MenuSubContent container={container} {...props} />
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
