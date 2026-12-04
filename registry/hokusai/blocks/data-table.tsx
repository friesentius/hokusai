"use client"

import * as React from "react"
import {
  ArchiveIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  MoreHorizontalIcon,
  PlusIcon,
  PrinterIcon,
  RotateCwIcon,
  SearchIcon,
  Settings2Icon,
  Trash2Icon,
  UserRoundPenIcon,
  XIcon,
} from "lucide-react"

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardFooter, CardHeader } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/ui/empty-state"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type TableSort,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

import { AppShell } from "@/components/blocks/app-shell"
import { PageHeader } from "@/components/blocks/page-header"
import {
  count,
  initials,
  money,
  personNamed,
  runs,
  statusVariant,
  type Run,
} from "@/components/blocks/sample-data"

/** What the table shows: rows, rows on their way, nothing yet, nothing matching, or a failure. */
export type TableState = "data" | "loading" | "empty" | "no-results" | "error"

const statusFilter = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "In production" },
  { value: "Delayed", label: "Delayed" },
  { value: "Shipped", label: "Shipped" },
]

type Column = "client" | "owner" | "stock" | "due" | "value"
const columnLabels: Record<Column, string> = {
  client: "Client",
  owner: "Owner",
  stock: "Stock",
  due: "Due",
  value: "Value",
}

/* -------------------------------------------------------------- table rows */

function RowActions({ run }: { run: Run }) {
  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${run.name}`} />}
      >
        <MoreHorizontalIcon aria-hidden />
      </MenuTrigger>
      <MenuContent align="end">
        <MenuItem>
          <ExternalLinkIcon aria-hidden />
          Open run
        </MenuItem>
        <MenuItem>
          <CopyIcon aria-hidden />
          Duplicate
        </MenuItem>
        <MenuItem>
          <PrinterIcon aria-hidden />
          Print job ticket
        </MenuItem>
        <MenuSeparator />
        <MenuItem variant="destructive">
          <Trash2Icon aria-hidden />
          Delete
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}

function LoadingRows({ columns }: { columns: Column[] }) {
  return (
    <>
      {Array.from({ length: 6 }, (_, index) => (
        <TableRow key={index}>
          <TableCell>
            <Skeleton className="size-4 rounded-sm" />
          </TableCell>
          <TableCell>
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3.5 w-36" />
              <Skeleton className="h-3 w-16" />
            </div>
          </TableCell>
          {columns.includes("client") ? (
            <TableCell className="hidden md:table-cell">
              <Skeleton className="h-3.5 w-28" />
            </TableCell>
          ) : null}
          <TableCell>
            <Skeleton className="h-5 w-16 rounded-badge" />
          </TableCell>
          {columns.includes("owner") ? (
            <TableCell className="hidden lg:table-cell">
              <Skeleton className="size-6 rounded-avatar" />
            </TableCell>
          ) : null}
          {columns.includes("stock") ? (
            <TableCell className="hidden xl:table-cell">
              <Skeleton className="h-3.5 w-32" />
            </TableCell>
          ) : null}
          <TableCell className="hidden text-end sm:table-cell">
            <Skeleton className="ms-auto h-3.5 w-12" />
          </TableCell>
          {columns.includes("due") ? (
            <TableCell className="hidden sm:table-cell">
              <Skeleton className="h-3.5 w-12" />
            </TableCell>
          ) : null}
          {columns.includes("value") ? (
            <TableCell className="hidden sm:table-cell">
              <Skeleton className="ms-auto h-3.5 w-14" />
            </TableCell>
          ) : null}
          <TableCell />
        </TableRow>
      ))}
    </>
  )
}

/* ---------------------------------------------------------------- the table */

type SortKey = "name" | "copies" | "value"

/**
 * A data table in a Card: a toolbar of search, a status filter and column options; a selection
 * column whose bulk actions take the toolbar's place; sortable headings; row actions; and
 * pagination at the foot. Secondary columns drop away on narrower screens, and what is left
 * scrolls sideways inside the card.
 */
export function RunsTable({ state = "data" }: { state?: TableState }) {
  const [query, setQuery] = React.useState(state === "no-results" ? "lantern festival" : "")
  const [status, setStatus] = React.useState("all")
  const [selected, setSelected] = React.useState<string[]>(
    state === "data" ? ["RUN-1041", "RUN-1030"] : [],
  )
  const [sort, setSort] = React.useState<{ key: SortKey; order: Exclude<TableSort, "none"> }>({
    key: "name",
    order: "ascending",
  })
  const [columns, setColumns] = React.useState<Column[]>([
    "client",
    "owner",
    "stock",
    "due",
    "value",
  ])
  const [loading, setLoading] = React.useState(state === "loading")
  const [failed, setFailed] = React.useState(state === "error")

  const source = state === "empty" ? [] : runs
  const visible = source
    .filter((run) => {
      const term = query.trim().toLowerCase()
      const matches = !term || `${run.name} ${run.client} ${run.id}`.toLowerCase().includes(term)
      const inStatus =
        status === "all" ||
        (status === "active"
          ? !["Shipped", "Scheduled"].includes(run.status)
          : run.status === status)
      return matches && inStatus
    })
    .toSorted((a, b) => {
      const direction = sort.order === "ascending" ? 1 : -1
      const left = a[sort.key]
      const right = b[sort.key]
      return (
        (typeof left === "number"
          ? left - (right as number)
          : String(left).localeCompare(String(right))) * direction
      )
    })

  const sortOf = (key: SortKey): TableSort => (sort.key === key ? sort.order : "none")
  const onSort = (key: SortKey) => () =>
    setSort((current) => ({
      key,
      order: current.key === key && current.order === "ascending" ? "descending" : "ascending",
    }))
  const allIds = visible.map((run) => run.id)
  const allSelected = allIds.length > 0 && allIds.every((id) => selected.includes(id))
  const someSelected = !allSelected && allIds.some((id) => selected.includes(id))
  const has = (column: Column) => columns.includes(column)

  const retry = () => {
    setFailed(false)
    setLoading(true)
    window.setTimeout(() => setLoading(false), 1200)
  }

  let body: React.ReactNode
  if (failed) {
    body = (
      <div className="px-6 py-10">
        <Alert variant="destructive">
          <AlertTitle>Runs could not be loaded</AlertTitle>
          <AlertDescription>
            The studio server did not answer in time. Your runs are safe; this is a connection
            problem.
          </AlertDescription>
          <AlertAction>
            <Button variant="outline" size="sm" onClick={retry}>
              <RotateCwIcon aria-hidden />
              Try again
            </Button>
          </AlertAction>
        </Alert>
      </div>
    )
  } else if (!loading && source.length === 0) {
    body = (
      <div className="p-6">
        <EmptyState>
          <EmptyStateHeader>
            <EmptyStateMedia>
              <PrinterIcon aria-hidden />
            </EmptyStateMedia>
            <EmptyStateTitle>No print runs yet</EmptyStateTitle>
            <EmptyStateDescription>
              Create a run for each job you send to press. Proofs, files and shipping all hang off
              it.
            </EmptyStateDescription>
          </EmptyStateHeader>
          <EmptyStateContent>
            <Button>
              <PlusIcon aria-hidden />
              New run
            </Button>
            <Button variant="outline">Import from spreadsheet</Button>
          </EmptyStateContent>
        </EmptyState>
      </div>
    )
  } else if (!loading && visible.length === 0) {
    body = (
      <div className="p-6">
        <EmptyState className="border-0 py-12">
          <EmptyStateHeader>
            <EmptyStateMedia>
              <SearchIcon aria-hidden />
            </EmptyStateMedia>
            <EmptyStateTitle>No runs match “{query}”</EmptyStateTitle>
            <EmptyStateDescription>
              Check the spelling, or search by client or run number.
            </EmptyStateDescription>
          </EmptyStateHeader>
          <EmptyStateContent>
            <Button variant="outline" onClick={() => setQuery("")}>
              Clear search
            </Button>
          </EmptyStateContent>
        </EmptyState>
      </div>
    )
  } else {
    body = (
      <Table aria-label="Print runs" aria-busy={loading || undefined} className="border-y">
        <TableHeader>
          <TableRow>
            <TableHead>
              <Checkbox
                aria-label="Select all runs"
                checked={allSelected}
                indeterminate={someSelected}
                disabled={loading}
                onCheckedChange={(checked) => setSelected(checked ? allIds : [])}
              />
            </TableHead>
            <TableHead sort={sortOf("name")} onSort={onSort("name")}>
              Run
            </TableHead>
            {has("client") ? <TableHead className="hidden md:table-cell">Client</TableHead> : null}
            <TableHead>Status</TableHead>
            {has("owner") ? <TableHead className="hidden lg:table-cell">Owner</TableHead> : null}
            {has("stock") ? <TableHead className="hidden xl:table-cell">Stock</TableHead> : null}
            <TableHead
              className="hidden text-end sm:table-cell"
              sort={sortOf("copies")}
              onSort={onSort("copies")}
            >
              Copies
            </TableHead>
            {has("due") ? <TableHead className="hidden sm:table-cell">Due</TableHead> : null}
            {has("value") ? (
              <TableHead
                className="hidden text-end sm:table-cell"
                sort={sortOf("value")}
                onSort={onSort("value")}
              >
                Value
              </TableHead>
            ) : null}
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <LoadingRows columns={columns} />
          ) : (
            visible.map((run) => {
              const isSelected = selected.includes(run.id)
              const owner = personNamed(run.owner)
              return (
                <TableRow key={run.id} selected={isSelected}>
                  <TableCell>
                    <Checkbox
                      aria-label={`Select ${run.name}`}
                      checked={isSelected}
                      onCheckedChange={(checked) =>
                        setSelected((current) =>
                          checked ? [...current, run.id] : current.filter((id) => id !== run.id),
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <a
                        href={`/runs/${run.id}`}
                        className="w-fit rounded-sm font-medium focus-ring outline-none hover:underline"
                      >
                        {run.name}
                      </a>
                      <span className="font-mono text-xs text-muted-foreground">{run.id}</span>
                    </div>
                  </TableCell>
                  {has("client") ? (
                    <TableCell className="hidden md:table-cell">{run.client}</TableCell>
                  ) : null}
                  <TableCell>
                    <Badge variant={statusVariant[run.status]}>{run.status}</Badge>
                  </TableCell>
                  {has("owner") ? (
                    <TableCell className="hidden lg:table-cell">
                      <span className="flex items-center gap-2">
                        <Avatar size="sm">
                          <AvatarFallback>{initials(owner.name)}</AvatarFallback>
                        </Avatar>
                        <span className="text-muted-foreground">{owner.name.split(" ")[0]}</span>
                      </span>
                    </TableCell>
                  ) : null}
                  {has("stock") ? (
                    <TableCell className="hidden text-muted-foreground xl:table-cell">
                      {run.stock}
                    </TableCell>
                  ) : null}
                  <TableCell className="hidden text-end tabular-nums sm:table-cell">
                    {count(run.copies)}
                  </TableCell>
                  {has("due") ? (
                    <TableCell
                      className={cn(
                        "hidden sm:table-cell",
                        run.status === "Delayed" && "font-medium text-destructive",
                      )}
                    >
                      {run.due}
                    </TableCell>
                  ) : null}
                  {has("value") ? (
                    <TableCell className="hidden text-end tabular-nums sm:table-cell">
                      {money(run.value)}
                    </TableCell>
                  ) : null}
                  <TableCell className="text-end">
                    <RowActions run={run} />
                  </TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
    )
  }

  const selection = selected.filter((id) => allIds.includes(id))
  return (
    <Card className="gap-0 pb-0">
      <CardHeader className="pb-4">
        {selection.length > 0 ? (
          <div
            className="flex min-h-9 flex-wrap items-center gap-2"
            role="toolbar"
            aria-label="Selected runs"
          >
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Clear selection"
              onClick={() => setSelected([])}
            >
              <XIcon aria-hidden />
            </Button>
            <p className="me-auto text-sm font-medium tabular-nums">{selection.length} selected</p>
            <Button variant="outline" size="sm">
              <UserRoundPenIcon aria-hidden />
              <span className="hidden sm:inline">Change owner</span>
              <span className="sm:hidden">Owner</span>
            </Button>
            <Button variant="outline" size="sm" aria-label="Export selected runs">
              <DownloadIcon aria-hidden />
              <span className="hidden sm:inline">Export</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              aria-label="Archive selected runs"
              onClick={() => {
                toast.add({
                  title: `${selection.length} ${selection.length === 1 ? "run" : "runs"} archived`,
                  actionProps: { children: "Undo" },
                })
                setSelected([])
              }}
            >
              <ArchiveIcon aria-hidden />
              <span className="hidden sm:inline">Archive</span>
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <InputGroup className="w-full sm:w-72">
              <InputGroupAddon>
                <SearchIcon aria-hidden />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label="Search runs"
                placeholder="Search runs, clients or numbers"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                disabled={state === "empty"}
              />
            </InputGroup>
            <Select
              items={statusFilter}
              value={status}
              onValueChange={(value) => setStatus(String(value))}
              disabled={state === "empty"}
            >
              <SelectTrigger aria-label="Status" className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {statusFilter.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Menu>
              <MenuTrigger
                render={
                  <Button variant="outline" className="ms-auto" disabled={state === "empty"} />
                }
              >
                <Settings2Icon aria-hidden />
                View
              </MenuTrigger>
              <MenuContent align="end" className="w-48">
                <MenuGroup>
                  <MenuGroupLabel>Columns</MenuGroupLabel>
                  {(Object.keys(columnLabels) as Column[]).map((column) => (
                    <MenuCheckboxItem
                      key={column}
                      checked={columns.includes(column)}
                      onCheckedChange={(checked) =>
                        setColumns((current) =>
                          checked
                            ? [...current, column]
                            : current.filter((each) => each !== column),
                        )
                      }
                    >
                      {columnLabels[column]}
                    </MenuCheckboxItem>
                  ))}
                </MenuGroup>
              </MenuContent>
            </Menu>
          </div>
        )}
      </CardHeader>
      {body}
      {!failed && source.length > 0 && visible.length > 0 ? (
        <CardFooter className="flex-wrap justify-between gap-3 py-4">
          <p className="text-[0.8125rem] text-muted-foreground tabular-nums">
            {loading ? "Loading runs" : `Showing 1 to ${visible.length} of 42 runs`}
          </p>
          <Pagination className="mx-0 w-auto">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious href="#" />
              </PaginationItem>
              <PaginationItem>
                <PaginationLink href="#" isActive>
                  1
                </PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationLink href="#">2</PaginationLink>
              </PaginationItem>
              <PaginationItem className="hidden sm:block">
                <PaginationLink href="#">3</PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
              <PaginationItem>
                <PaginationLink href="#">5</PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext href="#" />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </CardFooter>
      ) : (
        <div className="h-6" />
      )}
    </Card>
  )
}

/** The whole page: the app shell, a page header with the primary action, and the table card. */
export function DataTablePage({ state = "data" }: { state?: TableState }) {
  return (
    <AppShell active="runs" trail={["Studio", "Print runs"]}>
      <PageHeader
        title="Print runs"
        description="Every run in the studio, from first proof to shipping."
        actions={
          <>
            <Button variant="outline">
              <DownloadIcon aria-hidden />
              Export
            </Button>
            <Button>
              <PlusIcon aria-hidden />
              New run
            </Button>
          </>
        }
      />
      <RunsTable key={state} state={state} />
    </AppShell>
  )
}
