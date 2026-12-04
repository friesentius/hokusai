"use client"

import * as React from "react"
import {
  BellIcon,
  CalendarDaysIcon,
  ChevronsUpDownIcon,
  FilesIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MessageSquareIcon,
  PrinterIcon,
  ReceiptTextIcon,
  SearchIcon,
  SettingsIcon,
  SquareKanbanIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"
import { Separator } from "@/components/ui/separator"
import {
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
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

import { BrandMark } from "@/components/blocks/brand-mark"
import { CommandSearch } from "@/components/blocks/command-search"
import { PageHeader } from "@/components/blocks/page-header"
import { initials, me } from "@/components/blocks/sample-data"

export type AppSection =
  | "dashboard"
  | "runs"
  | "board"
  | "calendar"
  | "messages"
  | "files"
  | "clients"
  | "billing"
  | "settings"

const navigation: Array<{
  label: string
  items: Array<{
    id: AppSection
    label: string
    icon: React.ComponentType<{ "aria-hidden"?: boolean }>
  }>
}> = [
  {
    label: "Studio",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
      { id: "runs", label: "Print runs", icon: PrinterIcon },
      { id: "board", label: "Production board", icon: SquareKanbanIcon },
      { id: "calendar", label: "Schedule", icon: CalendarDaysIcon },
    ],
  },
  {
    label: "Work",
    items: [
      { id: "messages", label: "Messages", icon: MessageSquareIcon },
      { id: "files", label: "Files", icon: FilesIcon },
      { id: "clients", label: "Clients", icon: UsersIcon },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "billing", label: "Billing", icon: ReceiptTextIcon },
      { id: "settings", label: "Settings", icon: SettingsIcon },
    ],
  },
]

function AccountMenu() {
  return (
    <Menu>
      <MenuTrigger
        render={<SidebarMenuButton className="h-11 gap-2.5 group-data-collapsed/sidebar:size-8" />}
      >
        {/* A div, not a span: collapsed to icons, the button hides its spans but keeps the avatar. */}
        <div className="shrink-0">
          <Avatar size="sm">
            <AvatarFallback>{initials(me.name)}</AvatarFallback>
          </Avatar>
        </div>
        <span className="flex min-w-0 flex-1 flex-col text-start leading-tight">
          <span className="truncate text-sm font-medium">{me.name}</span>
          <span className="truncate text-xs text-muted-foreground">{me.email}</span>
        </span>
        <ChevronsUpDownIcon
          aria-hidden
          className="ms-auto size-4 text-muted-foreground group-data-collapsed/sidebar:hidden"
        />
      </MenuTrigger>
      <MenuContent side="top" align="start" className="w-56">
        <MenuGroup>
          <MenuGroupLabel>{me.email}</MenuGroupLabel>
          <MenuItem>
            <UserIcon aria-hidden />
            Profile
          </MenuItem>
          <MenuItem>
            <SettingsIcon aria-hidden />
            Settings
          </MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem>
          <LogOutIcon aria-hidden />
          Sign out
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}

/** Below the large breakpoint the rail starts collapsed to its icons, leaving room for the page. */
function startsOpen(): boolean {
  return typeof window === "undefined" || !window.matchMedia("(max-width: 1023px)").matches
}

export interface AppShellProps {
  active?: AppSection
  /** The trail above the page, ending on the current page. */
  trail?: string[]
  children?: React.ReactNode
  /** Classes for the scrolling content area, for pages that manage their own padding. */
  contentClassName?: string
}

/**
 * The application frame: a sidebar of destinations, a header bar with the trail, search and
 * notifications, and the page beside it. The sidebar collapses to icons, and below the mobile
 * breakpoint it opens as a sheet from the header's trigger.
 */
export function AppShell({
  active = "dashboard",
  trail = ["Dashboard"],
  children,
  contentClassName,
}: AppShellProps) {
  return (
    <SidebarProvider defaultOpen={startsOpen()}>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <div className="flex h-10 items-center gap-2.5 px-2 group-data-collapsed/sidebar:justify-center group-data-collapsed/sidebar:px-0">
            <BrandMark />
            <span className="flex min-w-0 flex-col leading-tight group-data-collapsed/sidebar:sr-only">
              <span className="truncate text-sm font-semibold">Tidewater Press</span>
              <span className="truncate text-xs text-muted-foreground">Studio plan</span>
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          {navigation.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={item.id === active}
                      // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- The button's children supply the text.
                      render={<a href={`#${item.id}`} />}
                    >
                      <item.icon aria-hidden />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <AccountMenu />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-3 sm:px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="me-1 h-5" />
          <Breadcrumb className="min-w-0 flex-1">
            <BreadcrumbList className="flex-nowrap">
              {trail.slice(0, -1).map((step) => (
                <React.Fragment key={step}>
                  <BreadcrumbItem className="hidden sm:inline-flex">
                    <BreadcrumbLink href="#">{step}</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden sm:inline-flex" />
                </React.Fragment>
              ))}
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="truncate">{trail.at(-1)}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <CommandSearch>
            {(open) => (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden w-56 justify-start text-muted-foreground md:inline-flex"
                  onClick={open}
                >
                  <SearchIcon aria-hidden />
                  Search runs, clients
                  <Kbd className="ms-auto">⌘K</Kbd>
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Search"
                  className="md:hidden"
                  onClick={open}
                >
                  <SearchIcon aria-hidden />
                </Button>
              </>
            )}
          </CommandSearch>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Notifications, 3 unread"
            className="relative"
          >
            <BellIcon aria-hidden />
            <span
              aria-hidden
              className="absolute end-1.5 top-1.5 size-2 rounded-pill bg-primary ring-2 ring-background"
            />
          </Button>
        </header>
        <div className={cn("flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8", contentClassName)}>
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

/** The shell around an empty page with a header: replace the placeholder with the page. */
export function AppShellExample() {
  return (
    <AppShell active="runs" trail={["Studio", "Print runs"]}>
      <PageHeader
        title="Print runs"
        description="Every run in the studio, from first proof to shipping."
        actions={<Button>New run</Button>}
      />
      <div className="flex min-h-96 flex-1 items-center justify-center rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
        The page's own content goes here: a table, a board, a form.
      </div>
    </AppShell>
  )
}
