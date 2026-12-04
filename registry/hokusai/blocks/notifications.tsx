"use client"

import * as React from "react"
import { BellIcon, CheckCheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

const notifications = [
  {
    id: "n1",
    title: "Proof 3 approved",
    body: "Kanagawa Freight approved the Coastal atlas proof.",
    when: "12 min",
    unread: true,
    mention: false,
  },
  {
    id: "n2",
    title: "Hana Ishikawa mentioned you",
    body: "“@Mika can we pull the orange back 5%?” on Autumn catalogue.",
    when: "2 hr",
    unread: true,
    mention: true,
  },
  {
    id: "n3",
    title: "Annual report is delayed",
    body: "Paper delivery moved to Dec 5. The run is now due after its date.",
    when: "4 hr",
    unread: true,
    mention: false,
  },
  {
    id: "n4",
    title: "Invoice paid",
    body: "Harbour Café paid INV-2026-118, $1,260.",
    when: "Yesterday",
    unread: false,
    mention: false,
  },
  {
    id: "n5",
    title: "Ren Okada assigned you",
    body: "Spring lookbook, prepress check by Jan 6.",
    when: "Mon",
    unread: false,
    mention: false,
  },
]

/** The notification list on its own, for a popover or a full page. */
export function NotificationList({
  filter,
  read,
  onRead,
}: {
  filter: string
  read: Set<string>
  onRead: (id: string) => void
}) {
  const items = notifications.filter((item) =>
    filter === "unread"
      ? item.unread && !read.has(item.id)
      : filter === "mentions"
        ? item.mention
        : true,
  )
  if (items.length === 0) {
    return (
      <p className="px-4 py-10 text-center text-sm text-muted-foreground">You are all caught up.</p>
    )
  }
  return (
    <ul className="flex flex-col">
      {items.map((item) => {
        const unread = item.unread && !read.has(item.id)
        return (
          <li key={item.id} className="border-b last:border-b-0">
            {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- The title and body inside name it. */}
            <button
              type="button"
              onClick={() => onRead(item.id)}
              className="flex w-full gap-3 px-4 py-3 text-start focus-ring transition-colors duration-fast ease-standard outline-none hover:bg-accent/60 focus-visible:-outline-offset-2"
            >
              <span
                aria-hidden
                className={cn(
                  "mt-1.5 size-2 shrink-0 rounded-pill",
                  unread ? "bg-primary" : "bg-transparent",
                )}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-baseline justify-between gap-3">
                  <span className={cn("text-sm", unread ? "font-medium" : "text-muted-foreground")}>
                    {item.title}
                    {unread ? <span className="sr-only"> (unread)</span> : null}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{item.when}</span>
                </span>
                <span className="line-clamp-2 text-[0.8125rem] text-pretty text-muted-foreground">
                  {item.body}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * The bell in the header and its popover: tabs for all, unread and mentions, mark all as read,
 * and a link to the full list. The count on the bell is in its label too.
 */
export function NotificationsPopover({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [filter, setFilter] = React.useState("all")
  const [read, setRead] = React.useState<Set<string>>(new Set())
  const unread = notifications.filter((item) => item.unread && !read.has(item.id)).length
  return (
    <Popover defaultOpen={defaultOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Notifications, ${unread} unread`}
            className="relative"
          />
        }
      >
        <BellIcon aria-hidden />
        {unread > 0 ? (
          <span
            aria-hidden
            className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-pill bg-primary px-1 text-[0.625rem] font-semibold text-primary-foreground tabular-nums"
          >
            {unread}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(24rem,calc(100vw-2rem))] gap-0 p-0">
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2">
          <h2 className="text-sm font-medium">Notifications</h2>
          <Button
            variant="ghost"
            size="sm"
            disabled={unread === 0}
            onClick={() => setRead(new Set(notifications.map((item) => item.id)))}
          >
            <CheckCheckIcon aria-hidden />
            Mark all read
          </Button>
        </div>
        <Tabs
          value={filter}
          onValueChange={(value) => setFilter(String(value))}
          className="px-4 pb-3"
        >
          <TabsList aria-label="Show" className="w-full *:flex-1">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">Unread {unread > 0 ? unread : ""}</TabsTrigger>
            <TabsTrigger value="mentions">Mentions</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="max-h-88 overflow-y-auto border-t">
          <NotificationList
            filter={filter}
            read={read}
            onRead={(id) => setRead((set) => new Set(set).add(id))}
          />
        </div>
        <div className="border-t p-2">
          <Button variant="ghost" className="w-full">
            View all notifications
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** The bell in an app header, with the popover open or closed. */
export function NotificationsExample({ open = false }: { open?: boolean }) {
  return (
    <div className="flex min-h-[36rem] flex-col">
      <header className="flex h-14 items-center justify-between border-b px-4 sm:px-6">
        <span className="text-sm font-semibold">Tidewater Press</span>
        <NotificationsPopover defaultOpen={open} />
      </header>
      <div className="flex-1 bg-muted/40" />
    </div>
  )
}
