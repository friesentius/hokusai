import {
  ChevronRightIcon,
  CopyIcon,
  FileCheck2Icon,
  MailIcon,
  MoreHorizontalIcon,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"

import { initials, people } from "@/components/blocks/sample-data"

/**
 * People or things read one at a time: a leading avatar or icon, two lines of text, a status,
 * and actions at the end. Each row is one link when the whole row opens something; then any
 * other control moves into the row's menu.
 */
export function StackedList() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-4 sm:p-8">
      <Card>
        <CardHeader>
          {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
          <CardTitle render={<h2 />}>Studio team</CardTitle>
          <CardDescription>6 people with access to Tidewater Press.</CardDescription>
          <CardAction>
            <Button size="sm">Invite</Button>
          </CardAction>
        </CardHeader>
        <ul className="-mb-6 border-t">
          {people.map((person) => (
            <li
              key={person.id}
              className="flex items-center gap-3 border-b px-6 py-3.5 last:border-b-0 sm:gap-4"
            >
              <Avatar>
                <AvatarFallback>{initials(person.name)}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="truncate text-sm font-medium">{person.name}</p>
                <p className="truncate text-[0.8125rem] text-muted-foreground">{person.email}</p>
              </div>
              <p className="hidden w-36 text-[0.8125rem] text-muted-foreground md:block">
                {person.lastActive}
              </p>
              <Badge
                variant={person.role === "Owner" ? "default" : "outline"}
                className="hidden sm:inline-flex"
              >
                {person.role}
              </Badge>
              <Menu>
                <MenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Actions for ${person.name}`}
                    />
                  }
                >
                  <MoreHorizontalIcon aria-hidden />
                </MenuTrigger>
                <MenuContent align="end">
                  <MenuItem>
                    <MailIcon aria-hidden />
                    Send email
                  </MenuItem>
                  <MenuItem>
                    <CopyIcon aria-hidden />
                    Copy email
                  </MenuItem>
                  <MenuSeparator />
                  <MenuItem variant="destructive" disabled={person.role === "Owner"}>
                    Remove from studio
                  </MenuItem>
                </MenuContent>
              </Menu>
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <CardHeader>
          {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
          <CardTitle render={<h2 />}>Waiting for approval</CardTitle>
          <CardDescription>Rows that open something are one link each.</CardDescription>
        </CardHeader>
        <ul className="-mb-6 border-t">
          {[
            {
              name: "Coastal atlas, proof 3",
              detail: "Sent to Kanagawa Freight 2 days ago",
              badge: "Waiting",
            },
            {
              name: "Tea packaging sleeves, proof 1",
              detail: "Sent to Uji Tea House yesterday",
              badge: "Waiting",
            },
            {
              name: "Annual report 2026, proof 5",
              detail: "Changes requested by Seto Ceramics",
              badge: "Changes",
            },
          ].map((row) => (
            <li key={row.name} className="border-b last:border-b-0">
              <a
                href={`#${row.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="flex items-center gap-4 px-6 py-3.5 focus-ring transition-colors duration-fast ease-standard outline-none hover:bg-accent/60 focus-visible:-outline-offset-2"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <FileCheck2Icon aria-hidden className="size-4" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{row.name}</span>
                  <span className="truncate text-[0.8125rem] text-muted-foreground">
                    {row.detail}
                  </span>
                </span>
                <Badge variant={row.badge === "Changes" ? "warning" : "secondary"}>
                  {row.badge}
                </Badge>
                <ChevronRightIcon
                  aria-hidden
                  className="size-4 text-muted-foreground rtl:-scale-x-100"
                />
              </a>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
