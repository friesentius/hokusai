"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { PanelLeftIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, type SheetContentProps } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

const MOBILE_QUERY = "(max-width: 767px)"

function subscribeToMobileQuery(onChange: () => void): () => void {
  const media = window.matchMedia(MOBILE_QUERY)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

function getMobileSnapshot(): boolean {
  return window.matchMedia(MOBILE_QUERY).matches
}

function getMobileServerSnapshot(): boolean {
  return false
}

/**
 * Whether the viewport is under the mobile breakpoint, read live. A ref or a
 * value computed during render can't see `matchMedia`, so this subscribes to
 * its change event instead of reading it as a side effect of rendering.
 */
function useIsMobile(): boolean {
  return React.useSyncExternalStore(
    subscribeToMobileQuery,
    getMobileSnapshot,
    getMobileServerSnapshot,
  )
}

/** Reads a value that may be controlled, falling back to its own state when it is not. */
function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined,
): [T, (next: T) => void] {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const current = value ?? uncontrolled
  const setValue = React.useCallback(
    (next: T) => {
      if (value === undefined) setUncontrolled(next)
      onChange?.(next)
    },
    [value, onChange],
  )
  return [current, setValue]
}

interface SidebarContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)

function useSidebar(): SidebarContextValue {
  const context = React.useContext(SidebarContext)
  if (!context) throw new Error("Sidebar parts must be used inside a SidebarProvider.")
  return context
}

interface SidebarProviderProps extends WithClassName<React.ComponentProps<"div">> {
  /** Whether the desktop sidebar is expanded. Omit to let it manage its own state. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * Holds a Sidebar's open state and lays out the row it and the page content
 * sit in. Below the mobile breakpoint the sidebar renders in its own Sheet
 * instead, with separate open state, so collapsing the desktop rail never
 * also closes an open mobile overlay.
 */
function SidebarProvider({
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  className,
  children,
  ...props
}: SidebarProviderProps) {
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const [openMobile, setOpenMobile] = React.useState(false)
  const isMobile = useIsMobile()
  const toggleSidebar = React.useCallback(() => {
    if (isMobile) setOpenMobile((value) => !value)
    else setOpen(!open)
  }, [isMobile, open, setOpen])

  const value = React.useMemo<SidebarContextValue>(
    () => ({ open, setOpen, openMobile, setOpenMobile, isMobile, toggleSidebar }),
    [open, setOpen, openMobile, isMobile, toggleSidebar],
  )

  return (
    <SidebarContext.Provider value={value}>
      <div
        data-slot="sidebar-provider"
        className={cn("flex min-h-svh w-full", className)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  )
}

type SidebarSide = "inline-start" | "inline-end"
type SidebarCollapsible = "offcanvas" | "icon"

interface SidebarProps extends Omit<WithClassName<React.ComponentProps<"aside">>, "ref"> {
  /** The edge it sits against. The inline sides follow the reading direction. */
  side?: SidebarSide
  /** How it shrinks when collapsed: off the canvas entirely, or down to its icons. */
  collapsible?: SidebarCollapsible
  /** Element the mobile sheet is portalled into. Defaults to document.body. */
  container?: SheetContentProps["container"]
}

/**
 * A column of navigation beside the page, collapsible to icons or off the
 * canvas. Below the mobile breakpoint it opens as a Sheet instead of
 * narrowing in place, since there is no room to show even its icons.
 */
function Sidebar({
  side = "inline-start",
  collapsible = "offcanvas",
  container,
  className,
  children,
  ...props
}: SidebarProps) {
  const { open, openMobile, setOpenMobile, isMobile } = useSidebar()

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          data-slot="sidebar"
          data-mobile="true"
          container={container}
          side={side}
          showCloseButton={false}
          className={cn("w-sidebar p-0", className)}
          {...props}
        >
          <SheetTitle className="sr-only">Sidebar</SheetTitle>
          {children}
        </SheetContent>
      </Sheet>
    )
  }

  const collapsed = !open
  // The server cannot read the viewport and renders this branch. max-md:hidden
  // keeps a phone's first paint from showing the open rail before hydration
  // swaps it for the Sheet; it matches MOBILE_QUERY's 767px edge.
  return (
    <aside
      data-slot="sidebar"
      data-side={side}
      data-collapsible={collapsible}
      data-collapsed={collapsed ? "" : undefined}
      inert={collapsed && collapsible === "offcanvas" ? true : undefined}
      className={cn(
        "group/sidebar sticky top-0 h-svh overflow-hidden bg-card text-card-foreground max-md:hidden",
        "transition-[width] duration-base ease-standard in-data-[motion=reduced]:transition-none motion-reduce:transition-none",
        side === "inline-start" && "border-e",
        side === "inline-end" && "order-last border-s",
        collapsed && collapsible === "offcanvas" && "w-0 border-s-0 border-e-0",
        collapsed && collapsible === "icon" && "w-12",
        !collapsed && "w-sidebar",
        className,
      )}
      {...props}
    >
      {/* Fixed at the full width when offcanvas, so it clips away rather than reflows as the aside's width animates to zero. */}
      <div
        className={cn("flex h-full flex-col", collapsible === "offcanvas" ? "w-sidebar" : "w-full")}
      >
        {children}
      </div>
    </aside>
  )
}

interface SidebarTriggerProps extends Omit<React.ComponentProps<typeof Button>, "children"> {}

/** Toggles the sidebar: the desktop rail above the mobile breakpoint, the Sheet below it. */
function SidebarTrigger({ className, onClick, ...props }: SidebarTriggerProps) {
  const { open, openMobile, isMobile, toggleSidebar } = useSidebar()
  return (
    <Button
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-expanded={isMobile ? openMobile : open}
      className={cn("shrink-0", className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <PanelLeftIcon aria-hidden className="rtl:-scale-x-100" />
      <span className="sr-only">Toggle sidebar</span>
    </Button>
  )
}

/** The page's own content, beside the sidebar. */
function SidebarInset({ className, ...props }: WithClassName<React.ComponentProps<"main">>) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn("flex min-w-0 flex-1 flex-col", className)}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: WithClassName<React.ComponentProps<"div">>) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn("flex flex-col gap-2 p-2 group-data-collapsed/sidebar:px-0", className)}
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }: WithClassName<React.ComponentProps<"div">>) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-x-hidden overflow-y-auto p-2",
        "group-data-collapsed/sidebar:px-0",
        className,
      )}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: WithClassName<React.ComponentProps<"div">>) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn("flex flex-col gap-2 p-2 group-data-collapsed/sidebar:px-0", className)}
      {...props}
    />
  )
}

function SidebarGroup({ className, ...props }: WithClassName<React.ComponentProps<"div">>) {
  return (
    <div
      data-slot="sidebar-group"
      className={cn("flex flex-col gap-1 p-2 group-data-collapsed/sidebar:px-0", className)}
      {...props}
    />
  )
}

/** Hides once the sidebar collapses to icons, since there is no room to show it. */
function SidebarGroupLabel({ className, ...props }: WithClassName<React.ComponentProps<"div">>) {
  return (
    <div
      data-slot="sidebar-group-label"
      className={cn(
        "px-2 text-xs font-medium text-muted-foreground",
        "group-data-collapsed/sidebar:hidden",
        className,
      )}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: WithClassName<React.ComponentProps<"ul">>) {
  return (
    <ul
      data-slot="sidebar-menu"
      className={cn("flex flex-col gap-0.5 group-data-collapsed/sidebar:items-center", className)}
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }: WithClassName<React.ComponentProps<"li">>) {
  return <li data-slot="sidebar-menu-item" className={cn("relative", className)} {...props} />
}

type SidebarMenuButtonProps = Omit<useRender.ComponentProps<"button">, "className"> & {
  className?: string
  /** Marks the item for the page the reader is on. */
  isActive?: boolean
}

/**
 * One destination in the menu. Collapsed to icons, it clips down to a square
 * around its leading icon; its text stays in the DOM as the accessible name.
 */
function SidebarMenuButton({
  className,
  render,
  isActive = false,
  ...props
}: SidebarMenuButtonProps) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        "data-slot": "sidebar-menu-button",
        "data-active": isActive ? "" : undefined,
        "aria-current": isActive ? "page" : undefined,
        className: cn(
          buttonVariants({ variant: "ghost" }),
          "h-8 w-full justify-start gap-2 border-transparent px-2 font-normal shadow-none",
          "data-active:bg-accent data-active:text-accent-foreground",
          "group-data-collapsed/sidebar:size-8 group-data-collapsed/sidebar:justify-center group-data-collapsed/sidebar:overflow-hidden group-data-collapsed/sidebar:px-0",
          "[&>span:not(.sr-only)]:group-data-collapsed/sidebar:sr-only",
          className,
        ),
      } as React.ComponentProps<"button">,
      props,
    ),
  })
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
  type SidebarCollapsible,
  type SidebarMenuButtonProps,
  type SidebarProps,
  type SidebarSide,
}
