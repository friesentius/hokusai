import * as React from "react"
import {
  CalendarIcon,
  CopyIcon,
  DownloadIcon,
  MoreHorizontalIcon,
  PencilIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

export interface PageHeaderProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** A status beside the title. */
  badge?: React.ReactNode
  /** Small facts under the title: an owner, a date, a count. */
  meta?: React.ReactNode
  /** One primary action, with secondary ones before it. */
  actions?: React.ReactNode
  /** Line tabs under the header, for the page's own sections. */
  tabs?: React.ReactNode
  className?: string
}

/**
 * The top of a page: title, a short description, the page's actions at the end, and optional
 * tabs under a rule. Actions wrap below the title on narrow screens.
 */
export function PageHeader({
  title,
  description,
  badge,
  meta,
  actions,
  tabs,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-6", tabs && "gap-5", className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="type-heading text-2xl sm:text-3xl">{title}</h1>
            {badge}
          </div>
          {description ? (
            <p className="max-w-2xl text-[0.9375rem] text-pretty text-muted-foreground">
              {description}
            </p>
          ) : null}
          {meta ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.8125rem] text-muted-foreground [&_svg]:size-3.5">
              {meta}
            </div>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {tabs}
    </div>
  )
}

/** Two headers: a record's, with status, facts, actions and section tabs, and a list's. */
export function PageHeaderExample() {
  return (
    <div className="flex flex-col gap-12 p-4 sm:p-8">
      <PageHeader
        title="Autumn catalogue"
        badge={<Badge>On press</Badge>}
        description="96 pages, perfect bound, for Kamakura Bindery's autumn list."
        meta={
          <>
            <span className="flex items-center gap-1.5">
              <UserIcon aria-hidden />
              Ren Okada
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarIcon aria-hidden />
              Due Dec 9
            </span>
            <span className="font-mono">RUN-1042</span>
          </>
        }
        actions={
          <>
            <Menu>
              <MenuTrigger
                render={<Button variant="outline" size="icon" aria-label="More actions" />}
              >
                <MoreHorizontalIcon aria-hidden />
              </MenuTrigger>
              <MenuContent align="end">
                <MenuItem>
                  <CopyIcon aria-hidden />
                  Duplicate run
                </MenuItem>
                <MenuItem>
                  <DownloadIcon aria-hidden />
                  Export job ticket
                </MenuItem>
                <MenuSeparator />
                <MenuItem variant="destructive">
                  <Trash2Icon aria-hidden />
                  Cancel run
                </MenuItem>
              </MenuContent>
            </Menu>
            <Button variant="outline">
              <PencilIcon aria-hidden />
              Edit
            </Button>
            <Button>Order proof</Button>
          </>
        }
        tabs={
          <Tabs defaultValue="overview">
            <TabsList
              variant="line"
              aria-label="Run sections"
              className="w-full justify-start overflow-x-auto"
            >
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="proofs">Proofs</TabsTrigger>
              <TabsTrigger value="files">Files</TabsTrigger>
              <TabsTrigger value="shipping">Shipping</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />
      <PageHeader
        title="Clients"
        description="38 studios and publishers you print for."
        actions={
          <>
            <Button variant="outline">Import</Button>
            <Button>Add client</Button>
          </>
        }
      />
    </div>
  )
}
