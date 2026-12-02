import type { ReactNode } from "react"

import { AlertDialogContent, type AlertDialogContentProps } from "@/components/ui/alert-dialog"
import { ComboboxContent, type ComboboxContentProps } from "@/components/ui/combobox"
import {
  CommandPaletteContent,
  type CommandPaletteContentProps,
} from "@/components/ui/command-palette"
import { ContextMenuContent, type ContextMenuContentProps } from "@/components/ui/context-menu"
import { DialogContent, type DialogContentProps } from "@/components/ui/dialog"
import { DrawerContent, type DrawerContentProps } from "@/components/ui/drawer"
import { HoverCardContent, type HoverCardContentProps } from "@/components/ui/hover-card"
import { MenuContent, MenuSubContent, type MenuContentProps } from "@/components/ui/menu"
import { NavigationMenuPopup, type NavigationMenuPopupProps } from "@/components/ui/navigation-menu"
import { PopoverContent, type PopoverContentProps } from "@/components/ui/popover"
import { SelectContent, type SelectContentProps } from "@/components/ui/select"
import { Sidebar, type SidebarProps } from "@/components/ui/sidebar"
import { SheetContent, type SheetContentProps } from "@/components/ui/sheet"
import { TooltipContent, type TooltipContentProps } from "@/components/ui/tooltip"

import { usePortalContainer } from "./portal.ts"

/** DialogContent portalled into the preview, so it wears the draft preset. */
export function PreviewDialogContent(props: DialogContentProps) {
  const container = usePortalContainer()
  return <DialogContent container={container} {...props} />
}

/** AlertDialogContent portalled into the preview, so the question wears the draft preset. */
export function PreviewAlertDialogContent(props: AlertDialogContentProps) {
  const container = usePortalContainer()
  return <AlertDialogContent container={container} {...props} />
}

/** SheetContent portalled into the preview, so the sheet wears the draft preset. */
export function PreviewSheetContent(props: SheetContentProps) {
  const container = usePortalContainer()
  return <SheetContent container={container} {...props} />
}

/** DrawerContent portalled into the preview, so the drawer wears the draft preset. */
export function PreviewDrawerContent(props: DrawerContentProps) {
  const container = usePortalContainer()
  return <DrawerContent container={container} {...props} />
}

/** Sidebar portalled into the preview, so its mobile sheet wears the draft preset. */
export function PreviewSidebar(props: SidebarProps) {
  const container = usePortalContainer()
  return <Sidebar container={container} {...props} />
}

/** CommandPaletteContent portalled into the preview, so the palette wears the draft preset. */
export function PreviewCommandPaletteContent<Item>(props: CommandPaletteContentProps<Item>) {
  const container = usePortalContainer()
  return <CommandPaletteContent container={container} {...props} />
}

/** ComboboxContent portalled into the preview, so the list wears the draft preset. */
export function PreviewComboboxContent(props: ComboboxContentProps) {
  const container = usePortalContainer()
  return <ComboboxContent container={container} {...props} />
}

/** SelectContent portalled into the preview, so the list wears the draft preset. */
export function PreviewSelectContent(props: SelectContentProps) {
  const container = usePortalContainer()
  return <SelectContent container={container} {...props} />
}

/** HoverCardContent portalled into the preview, so the card wears the draft preset. */
export function PreviewHoverCardContent(props: HoverCardContentProps) {
  const container = usePortalContainer()
  return <HoverCardContent container={container} {...props} />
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

/** ContextMenuContent portalled into the preview, so the menu wears the draft preset. */
export function PreviewContextMenuContent(props: ContextMenuContentProps) {
  const container = usePortalContainer()
  return <ContextMenuContent container={container} {...props} />
}

/** NavigationMenuPopup portalled into the preview, so the menu wears the draft preset. */
export function PreviewNavigationMenuPopup(props: NavigationMenuPopupProps) {
  const container = usePortalContainer()
  return <NavigationMenuPopup container={container} {...props} />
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
