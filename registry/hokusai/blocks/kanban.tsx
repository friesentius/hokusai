"use client"

import * as React from "react"
import { CalendarIcon, MoreHorizontalIcon, PlusIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu"
import { SortableHandle, SortableItem, SortableList } from "@/components/ui/sortable-list"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import { AppShell } from "@/components/blocks/app-shell"
import { PageHeader } from "@/components/blocks/page-header"
import {
  count,
  initials,
  personNamed,
  runs,
  type Run,
  type RunStatus,
} from "@/components/blocks/sample-data"

const columns: RunStatus[] = ["Scheduled", "Proofing", "On press", "Finishing", "Shipped"]

function KanbanCard({ run, onMove }: { run: BoardCard; onMove: (status: RunStatus) => void }) {
  const owner = personNamed(run.owner)
  return (
    <SortableItem
      value={run.id}
      label={run.name}
      className="items-start gap-2 p-3 ps-2 shadow-control hover:border-input"
    >
      <SortableHandle className="-my-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col">
            <a
              href={`/runs/${run.id}`}
              className="truncate rounded-sm text-sm font-medium focus-ring outline-none hover:underline"
            >
              {run.name}
            </a>
            <span className="truncate text-[0.8125rem] text-muted-foreground">{run.client}</span>
          </div>
          <Menu>
            <MenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="-me-1.5 -mt-1 shrink-0"
                  aria-label={`Actions for ${run.name}`}
                />
              }
            >
              <MoreHorizontalIcon aria-hidden />
            </MenuTrigger>
            <MenuContent align="end">
              <MenuItem>Open run</MenuItem>
              <MenuSub>
                <MenuSubTrigger>Move to</MenuSubTrigger>
                <MenuSubContent>
                  <MenuRadioGroup
                    value={run.column}
                    onValueChange={(value) => onMove(value as RunStatus)}
                  >
                    <MenuGroupLabel>Status</MenuGroupLabel>
                    {columns.map((column) => (
                      <MenuRadioItem key={column} value={column}>
                        {column}
                      </MenuRadioItem>
                    ))}
                  </MenuRadioGroup>
                </MenuSubContent>
              </MenuSub>
              <MenuSeparator />
              <MenuGroup>
                <MenuItem variant="destructive">Cancel run</MenuItem>
              </MenuGroup>
            </MenuContent>
          </Menu>
        </div>
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 tabular-nums">
            <CalendarIcon aria-hidden className="size-3.5" />
            {run.due}
            <span aria-hidden>·</span>
            {count(run.copies)}
          </span>
          <span className="flex items-center gap-1.5">
            {run.status === "Delayed" ? <Badge variant="destructive">Delayed</Badge> : null}
            <Avatar size="sm" className="size-6 text-[0.625rem]">
              <AvatarFallback>{initials(owner.name)}</AvatarFallback>
            </Avatar>
          </span>
        </div>
      </div>
    </SortableItem>
  )
}

type BoardCard = Run & { column: RunStatus }

const headingId = (column: RunStatus) => `stage-${column.toLowerCase().replace(/\s+/g, "-")}`

/**
 * Work moving through stages: a column per stage with a count and an add button. Within a
 * column, cards go in priority order by their handle (pointer or keyboard); a card moves to
 * another stage from its menu. Columns scroll sideways and snap on narrow screens.
 */
export function KanbanBoard() {
  const [items, setItems] = React.useState<BoardCard[]>(() =>
    runs.map((run) => ({
      ...run,
      column: run.status === "Delayed" ? "On press" : run.status,
    })),
  )
  const move = (id: string, column: RunStatus) =>
    setItems((list) => {
      const card = list.find((item) => item.id === id)!
      if (card.column === column) return list
      const status = card.status === "Delayed" && column === "On press" ? "Delayed" : column
      // A card moved on lands at the foot of its new column.
      return [...list.filter((item) => item.id !== id), { ...card, column, status }]
    })
  const reorder = (column: RunStatus, order: string[]) =>
    setItems((list) => [
      ...list.filter((item) => item.column !== column),
      ...order.map((id) => list.find((item) => item.id === id)!),
    ])

  return (
    <div className="-mx-4 [scroll-snap-type:x_mandatory] overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:[scroll-snap-type:none] lg:-mx-8 lg:px-8">
      <div className="flex min-w-max gap-4">
        {columns.map((column) => {
          const cards = items.filter((item) => item.column === column)
          return (
            <section
              key={column}
              aria-labelledby={headingId(column)}
              className="relative flex w-[82vw] max-w-72 shrink-0 snap-start flex-col gap-3 rounded-xl border bg-muted/50 p-3 md:w-72"
            >
              <header className="flex items-center justify-between px-1">
                <h2 id={headingId(column)} className="flex items-center gap-2 text-sm font-medium">
                  {column}
                  <span className="text-muted-foreground tabular-nums">
                    {cards.length}
                    <span className="sr-only">{cards.length === 1 ? " run" : " runs"}</span>
                  </span>
                </h2>
                <Button variant="ghost" size="icon-sm" aria-label={`Add a run to ${column}`}>
                  <PlusIcon aria-hidden />
                </Button>
              </header>
              {cards.length > 0 ? (
                <SortableList
                  value={cards.map((card) => card.id)}
                  onValueChange={(order) => reorder(column, order)}
                  aria-label={`${column} runs, in priority order`}
                  className="gap-2.5"
                >
                  {cards.map((run) => (
                    <KanbanCard key={run.id} run={run} onMove={(status) => move(run.id, status)} />
                  ))}
                </SortableList>
              ) : (
                <p className="flex min-h-24 items-center justify-center rounded-lg border border-dashed px-3 py-6 text-center text-[0.8125rem] text-muted-foreground">
                  No runs at this stage
                </p>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}

export function KanbanPage() {
  return (
    <AppShell active="board" trail={["Studio", "Production board"]}>
      <PageHeader
        title="Production board"
        description="Put each stage in priority order by its handles; move a run on from its menu."
        actions={
          <>
            <ToggleGroup defaultValue={["all"]} aria-label="Show">
              <ToggleGroupItem value="all">All runs</ToggleGroupItem>
              <ToggleGroupItem value="mine">Mine</ToggleGroupItem>
            </ToggleGroup>
            <Button>
              <PlusIcon aria-hidden />
              New run
            </Button>
          </>
        }
      />
      <KanbanBoard />
    </AppShell>
  )
}
