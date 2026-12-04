"use client"

import * as React from "react"
import { MailIcon, PhoneIcon, PlusIcon, SearchIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

import { AppShell } from "@/components/blocks/app-shell"
import { DescriptionList } from "@/components/blocks/description-list"
import { Timeline, runHistory } from "@/components/blocks/timeline"
import { count, initials, money, runs, statusVariant } from "@/components/blocks/sample-data"
import { useMediaQuery } from "@/hooks/use-media-query"

interface Client {
  id: string
  name: string
  contact: string
  email: string
  phone: string
  city: string
  since: string
  status: "Active" | "Paused"
}

const clients: Client[] = [
  {
    id: "kamakura",
    name: "Kamakura Bindery",
    contact: "Hana Ishikawa",
    email: "hana@kamakura-bindery.jp",
    phone: "+81 467 22 0184",
    city: "Kamakura",
    since: "2019",
    status: "Active",
  },
  {
    id: "kanagawa",
    name: "Kanagawa Freight",
    contact: "Daichi Mori",
    email: "daichi@kanagawa-freight.jp",
    phone: "+81 45 671 2290",
    city: "Yokohama",
    since: "2021",
    status: "Active",
  },
  {
    id: "hokuto",
    name: "Hokuto Offset",
    contact: "Yui Sato",
    email: "yui@hokuto-offset.jp",
    phone: "+81 3 5452 1177",
    city: "Tokyo",
    since: "2018",
    status: "Active",
  },
  {
    id: "seto",
    name: "Seto Ceramics",
    contact: "Kenji Aoki",
    email: "kenji@setoceramics.jp",
    phone: "+81 561 82 4410",
    city: "Seto",
    since: "2022",
    status: "Active",
  },
  {
    id: "uji",
    name: "Uji Tea House",
    contact: "Emi Nakamura",
    email: "emi@ujiteahouse.jp",
    phone: "+81 774 21 9031",
    city: "Uji",
    since: "2024",
    status: "Active",
  },
  {
    id: "lantern",
    name: "Lantern Books",
    contact: "Sora Kimura",
    email: "sora@lanternbooks.jp",
    phone: "+81 75 341 0062",
    city: "Kyoto",
    since: "2020",
    status: "Paused",
  },
  {
    id: "kiyomizu",
    name: "Kiyomizu Gallery",
    contact: "Rin Hayashi",
    email: "rin@kiyomizu.gallery",
    phone: "+81 75 551 3348",
    city: "Kyoto",
    since: "2023",
    status: "Active",
  },
]

function ClientDetail({ client }: { client: Client }) {
  const clientRuns = runs.filter((run) => run.client === client.name)
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-4">
        <Avatar size="lg">
          <AvatarFallback>{initials(client.name)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="type-heading text-xl">{client.name}</h2>
            <Badge variant={client.status === "Active" ? "success" : "secondary"}>
              {client.status}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {client.city} · client since {client.since}
          </p>
        </div>
        <div className="hidden gap-2 lg:flex">
          <Button variant="outline" size="sm">
            <MailIcon aria-hidden />
            Email
          </Button>
          <Button size="sm">
            <PlusIcon aria-hidden />
            New run
          </Button>
        </div>
      </div>
      <Tabs defaultValue="overview">
        <TabsList variant="line" aria-label={`${client.name} sections`}>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="runs">Runs</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-5">
          <DescriptionList
            items={[
              { term: "Main contact", value: client.contact },
              {
                term: "Email",
                value: (
                  <a
                    href={`mailto:${client.email}`}
                    className="rounded-sm underline underline-offset-4 focus-ring outline-none"
                  >
                    {client.email}
                  </a>
                ),
              },
              { term: "Phone", value: <span className="tabular-nums">{client.phone}</span> },
              {
                term: "Open runs",
                value: (
                  <span className="tabular-nums">
                    {clientRuns.filter((run) => run.status !== "Shipped").length}
                  </span>
                ),
              },
              {
                term: "Billed this year",
                value: (
                  <span className="tabular-nums">
                    {money(clientRuns.reduce((sum, run) => sum + run.value, 0) * 3)}
                  </span>
                ),
              },
            ]}
          />
        </TabsContent>
        <TabsContent value="runs" className="pt-5">
          {clientRuns.length ? (
            <ul className="flex flex-col divide-y rounded-lg border">
              {clientRuns.map((run) => (
                <li key={run.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">{run.name}</span>
                    <span className="text-[0.8125rem] text-muted-foreground tabular-nums">
                      {count(run.copies)} copies · due {run.due}
                    </span>
                  </div>
                  <Badge variant={statusVariant[run.status]}>{run.status}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
              No runs yet
            </p>
          )}
        </TabsContent>
        <TabsContent value="history" className="pt-5">
          <Timeline events={runHistory.slice(0, 4)} />
        </TabsContent>
      </Tabs>
      <div className="flex gap-2 lg:hidden">
        <Button variant="outline" className="flex-1">
          <PhoneIcon aria-hidden />
          Call
        </Button>
        <Button className="flex-1">
          <PlusIcon aria-hidden />
          New run
        </Button>
      </div>
    </div>
  )
}

/**
 * A master list beside the selected item's detail, from the medium breakpoint. Below it the list
 * takes the screen and the detail opens in a drawer from the bottom, so the list keeps its place.
 */
export function ListDetailPage() {
  const narrow = useMediaQuery("(max-width: 767px)")
  const [selectedId, setSelectedId] = React.useState("kamakura")
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const selected = clients.find((client) => client.id === selectedId) ?? clients[0]!
  const shown = clients.filter((client) =>
    client.name.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <AppShell
      active="clients"
      trail={["Work", "Clients"]}
      contentClassName="p-0 sm:p-0 lg:p-0 gap-0"
    >
      <div className="grid flex-1 grid-cols-1 md:grid-cols-[18rem_minmax(0,1fr)] lg:grid-cols-[20rem_minmax(0,1fr)]">
        <section aria-label="Clients" className="flex min-h-0 flex-col border-e">
          <div className="flex flex-col gap-3 border-b p-4">
            <div className="flex items-center justify-between">
              <h1 className="type-heading text-lg">Clients</h1>
              <Button size="sm" variant="outline">
                <PlusIcon aria-hidden />
                Add
              </Button>
            </div>
            <InputGroup>
              <InputGroupAddon>
                <SearchIcon aria-hidden />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label="Search clients"
                placeholder="Search clients"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </InputGroup>
          </div>
          <ul className="flex flex-col gap-0.5 p-2">
            {shown.map((client) => {
              const active = client.id === selected.id && !narrow
              return (
                <li key={client.id}>
                  <button
                    type="button"
                    aria-current={active ? "true" : undefined}
                    onClick={() => {
                      setSelectedId(client.id)
                      if (narrow) setDrawerOpen(true)
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start focus-ring outline-none",
                      "transition-colors duration-fast ease-standard hover:bg-accent hover:text-accent-foreground",
                      active && "bg-accent text-accent-foreground",
                    )}
                  >
                    <Avatar size="sm">
                      <AvatarFallback>{initials(client.name)}</AvatarFallback>
                    </Avatar>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium">{client.name}</span>
                      <span className="truncate text-[0.8125rem] text-muted-foreground">
                        {client.contact}
                      </span>
                    </span>
                    {client.status === "Paused" ? <Badge variant="outline">Paused</Badge> : null}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
        {!narrow ? (
          <section aria-label={selected.name} className="min-w-0 p-6 lg:p-8">
            <ClientDetail client={selected} />
          </section>
        ) : null}
      </div>
      {narrow ? (
        <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
          <DrawerContent>
            <DrawerHeader className="sr-only">
              <DrawerTitle>{selected.name}</DrawerTitle>
              <DrawerDescription>Client details</DrawerDescription>
            </DrawerHeader>
            <div className="px-5 pt-2 pb-6">
              <ClientDetail client={selected} />
            </div>
          </DrawerContent>
        </Drawer>
      ) : null}
    </AppShell>
  )
}
