"use client"

import * as React from "react"
import { ListFilterIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import { Chip, ChipGroup } from "@/components/ui/chip"
import { DatePicker } from "@/components/ui/date-picker"
import { Field, FieldItem, FieldLabel, Fieldset, FieldsetLegend } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"

import { count, runs, statusVariant, type RunStatus } from "@/components/blocks/sample-data"

export interface RunFilters {
  statuses: RunStatus[]
  owner: string
  copies: [number, number]
  dueBefore: Date | undefined
}

const allStatuses: RunStatus[] = [
  "Scheduled",
  "Proofing",
  "On press",
  "Finishing",
  "Shipped",
  "Delayed",
]
const owners = [
  { value: "anyone", label: "Anyone" },
  { value: "ren", label: "Ren Okada" },
  { value: "ana", label: "Ana Ferreira" },
  { value: "sol", label: "Sol Bianchi" },
]
const initial: RunFilters = {
  statuses: ["Proofing", "On press", "Delayed"],
  owner: "anyone",
  copies: [500, 8000],
  dueBefore: undefined,
}
const cleared: RunFilters = {
  statuses: [],
  owner: "anyone",
  copies: [0, 8000],
  dueBefore: undefined,
}

function applyFilters(filters: RunFilters) {
  return runs.filter(
    (run) =>
      (filters.statuses.length === 0 || filters.statuses.includes(run.status)) &&
      (filters.owner === "anyone" || run.owner === filters.owner) &&
      run.copies >= filters.copies[0] &&
      run.copies <= filters.copies[1] &&
      (filters.dueBefore === undefined || run.dueOn < isoDay(filters.dueBefore)),
  )
}

/** A date as YYYY-MM-DD in local time, comparable with the runs' `dueOn` as text. */
const isoDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" })

/** The filter fields, shared by the column on wide screens and the sheet on narrow ones. */
export function FilterFields({
  filters,
  onChange,
}: {
  filters: RunFilters
  onChange: (filters: RunFilters) => void
}) {
  return (
    <div className="flex flex-col gap-6">
      <Field name="status">
        <Fieldset
          render={
            <CheckboxGroup
              value={filters.statuses}
              onValueChange={(value) => onChange({ ...filters, statuses: value as RunStatus[] })}
            />
          }
        >
          <FieldsetLegend>Status</FieldsetLegend>
          {allStatuses.map((status) => (
            <FieldItem key={status}>
              <Checkbox value={status} />
              <FieldLabel className="flex-1">{status}</FieldLabel>
              <span className="text-xs text-muted-foreground tabular-nums">
                {runs.filter((run) => run.status === status).length}
              </span>
            </FieldItem>
          ))}
        </Fieldset>
      </Field>
      <Separator />
      <Field>
        <Select
          items={owners}
          value={filters.owner}
          onValueChange={(owner) => onChange({ ...filters, owner: String(owner) })}
        >
          <SelectLabel>Owner</SelectLabel>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {owners.map((owner) => (
              <SelectItem key={owner.value} value={owner.value}>
                {owner.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <Slider
          value={filters.copies}
          min={0}
          max={8000}
          step={250}
          thumbLabels={["Fewest copies", "Most copies"]}
          onValueChange={(value) => onChange({ ...filters, copies: value as [number, number] })}
        >
          <SliderLabel>Copies</SliderLabel>
          <SliderValue>
            {(_, values) => values.map((value) => count(value)).join(" to ")}
          </SliderValue>
        </Slider>
      </Field>
      <Field>
        <FieldLabel>Due before</FieldLabel>
        <DatePicker
          value={filters.dueBefore}
          onValueChange={(date) => onChange({ ...filters, dueBefore: date ?? undefined })}
          placeholder="Any date"
          aria-label="Due before"
        />
      </Field>
    </div>
  )
}

/** The filters in force, each with its label and how to clear it. */
function appliedFilters(
  filters: RunFilters,
  onChange: (filters: RunFilters) => void,
): Array<{ label: string; clear: () => void }> {
  return [
    ...filters.statuses.map((status) => ({
      label: status,
      clear: () =>
        onChange({ ...filters, statuses: filters.statuses.filter((each) => each !== status) }),
    })),
    ...(filters.owner !== "anyone"
      ? [
          {
            label: `Owner: ${owners.find((owner) => owner.value === filters.owner)?.label}`,
            clear: () => onChange({ ...filters, owner: "anyone" }),
          },
        ]
      : []),
    ...(filters.copies[0] > 0 || filters.copies[1] < 8000
      ? [
          {
            label: `${count(filters.copies[0])} to ${count(filters.copies[1])} copies`,
            clear: () => onChange({ ...filters, copies: [0, 8000] }),
          },
        ]
      : []),
    ...(filters.dueBefore
      ? [
          {
            label: `Due before ${dayFormat.format(filters.dueBefore)}`,
            clear: () => onChange({ ...filters, dueBefore: undefined }),
          },
        ]
      : []),
  ]
}

/** The filters in force, as chips to remove one at a time. */
export function AppliedFilters({
  filters,
  onChange,
}: {
  filters: RunFilters
  onChange: (filters: RunFilters) => void
}) {
  const chips = appliedFilters(filters, onChange)
  if (chips.length === 0) return null
  return (
    <ChipGroup aria-label="Applied filters">
      {chips.map((chip) => (
        <Chip key={chip.label} variant="outline" onRemove={chip.clear}>
          {chip.label}
        </Chip>
      ))}
      <li>
        <Button variant="link" size="sm" className="h-7 px-1" onClick={() => onChange(cleared)}>
          Clear all
        </Button>
      </li>
    </ChipGroup>
  )
}

/**
 * Filters for a list: a column beside the results from the large breakpoint, a sheet from a
 * "Filters" button below it, and the filters in force as removable chips above the results.
 */
export function FiltersPanel() {
  const [filters, setFilters] = React.useState(initial)
  const results = applyFilters(filters)
  const active = appliedFilters(filters, setFilters).length
  return (
    <div className="grid grid-cols-1 gap-8 p-4 sm:p-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside aria-label="Filters" className="hidden lg:block">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="type-heading text-base">Filters</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFilters(cleared)}
            disabled={active === 0}
          >
            Clear
          </Button>
        </div>
        <FilterFields filters={filters} onChange={setFilters} />
      </aside>
      <section aria-label="Results" className="flex min-w-0 flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            <span className="font-medium text-foreground tabular-nums">{results.length}</span> of{" "}
            {runs.length} runs
          </p>
          <Sheet>
            <SheetTrigger render={<Button variant="outline" className="lg:hidden" />}>
              <ListFilterIcon aria-hidden />
              Filters
              {active > 0 ? (
                <Badge variant="secondary" className="tabular-nums">
                  {active}
                </Badge>
              ) : null}
            </SheetTrigger>
            <SheetContent side="inline-start">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription>Narrow the runs list. Results update as you go.</SheetDescription>
              </SheetHeader>
              <SheetBody>
                <FilterFields filters={filters} onChange={setFilters} />
              </SheetBody>
              <SheetFooter>
                <Button variant="outline" onClick={() => setFilters(cleared)}>
                  Clear all
                </Button>
                <SheetClose render={<Button />}>
                  Show {results.length} {results.length === 1 ? "run" : "runs"}
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
        <AppliedFilters filters={filters} onChange={setFilters} />
        <ul className="flex flex-col divide-y rounded-xl border bg-card">
          {results.map((run) => (
            <li key={run.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">{run.name}</span>
                <span className="truncate text-[0.8125rem] text-muted-foreground">
                  {run.client} · {count(run.copies)} copies
                </span>
              </div>
              <Badge variant={statusVariant[run.status]}>{run.status}</Badge>
            </li>
          ))}
          {results.length === 0 ? (
            <li className="px-4 py-10 text-center text-sm text-muted-foreground">
              No runs match these filters.
            </li>
          ) : null}
        </ul>
      </section>
    </div>
  )
}
