"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { AppShell } from "@/components/blocks/app-shell"
import { useMediaQuery } from "@/hooks/use-media-query"

interface Booking {
  id: string
  day: number // 0 = Monday
  start: number // hours, 24h
  end: number
  title: string
  press: string
  live?: boolean
}

const bookings: Booking[] = [
  { id: "b1", day: 0, start: 7, end: 12, title: "Autumn catalogue, sigs 1 to 3", press: "SM 52" },
  { id: "b2", day: 0, start: 13, end: 16, title: "Winter postcards", press: "Riso MZ" },
  { id: "b3", day: 1, start: 7, end: 11.5, title: "Autumn catalogue, sigs 4 to 6", press: "SM 52" },
  { id: "b4", day: 1, start: 12.5, end: 14, title: "Press check: Seto Ceramics", press: "SM 52" },
  {
    id: "b5",
    day: 2,
    start: 8,
    end: 15,
    title: "Tea packaging sleeves",
    press: "Lithrone S29",
    live: true,
  },
  {
    id: "b6",
    day: 2,
    start: 15.5,
    end: 17,
    title: "Gallery invitations, reprint",
    press: "Riso MZ",
  },
  { id: "b7", day: 3, start: 9, end: 13, title: "Coastal atlas, proof run", press: "SM 52" },
  { id: "b8", day: 4, start: 7, end: 10, title: "Annual report covers", press: "Lithrone S29" },
  { id: "b9", day: 4, start: 11, end: 12, title: "Maintenance: blanket change", press: "SM 52" },
]

const days = ["Mon 7", "Tue 8", "Wed 9", "Thu 10", "Fri 11"]
const firstHour = 7
const lastHour = 18
const hourHeight = 3.25 // rem

const time = (hours: number) => `${Math.floor(hours)}:${hours % 1 ? "30" : "00"}`

function WeekGrid() {
  const hours = Array.from({ length: lastHour - firstHour }, (_, index) => firstHour + index)
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="grid grid-cols-[3.5rem_repeat(5,minmax(0,1fr))] border-b">
        <div />
        {days.map((day, index) => (
          <div
            key={day}
            className={cn(
              "border-s px-3 py-2.5 text-sm font-medium",
              index === 2 && "text-foreground",
            )}
          >
            <span
              className={cn(
                index === 2
                  ? "rounded-md bg-primary px-1.5 py-0.5 text-primary-foreground"
                  : "text-muted-foreground",
              )}
            >
              {day}
            </span>
          </div>
        ))}
      </div>
      <div className="relative grid grid-cols-[3.5rem_repeat(5,minmax(0,1fr))]">
        <div>
          {hours.map((hour) => (
            <div
              key={hour}
              className="relative text-end text-xs text-muted-foreground tabular-nums"
              style={{ height: `${hourHeight}rem` }}
            >
              <span className="absolute end-2 -top-2">{hour > firstHour ? `${hour}:00` : ""}</span>
            </div>
          ))}
        </div>
        {days.map((day, dayIndex) => (
          <div key={day} className="relative border-s">
            {hours.map((hour) => (
              <div
                key={hour}
                className="border-b border-dashed last:border-b-0"
                style={{ height: `${hourHeight}rem` }}
              />
            ))}
            {bookings
              .filter((booking) => booking.day === dayIndex)
              .map((booking) => (
                <button
                  type="button"
                  key={booking.id}
                  className={cn(
                    "absolute inset-x-1 flex flex-col overflow-hidden rounded-md border px-2 py-1.5 text-start text-xs focus-ring outline-none",
                    "transition-[box-shadow,border-color] duration-fast ease-standard hover:shadow-raised",
                    booking.live
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-secondary text-secondary-foreground hover:border-input",
                  )}
                  style={{
                    top: `${(booking.start - firstHour) * hourHeight + 0.125}rem`,
                    height: `${(booking.end - booking.start) * hourHeight - 0.25}rem`,
                  }}
                >
                  <span
                    className={cn(
                      "shrink-0 font-medium",
                      booking.end - booking.start < 2 ? "truncate" : "line-clamp-2",
                    )}
                  >
                    {booking.title}
                  </span>
                  <span
                    className={cn(
                      "tabular-nums",
                      booking.end - booking.start < 2 && "truncate",
                      booking.live ? "opacity-90" : "text-muted-foreground",
                    )}
                  >
                    {time(booking.start)} to {time(booking.end)} · {booking.press}
                  </span>
                </button>
              ))}
          </div>
        ))}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 col-span-full flex items-center"
          style={{ top: `${(10.5 - firstHour) * hourHeight}rem`, gridColumn: "2 / -1" }}
        >
          <span className="size-2 -translate-x-1 rounded-pill bg-destructive" />
          <span className="h-px flex-1 bg-destructive" />
        </div>
      </div>
    </div>
  )
}

function Agenda() {
  return (
    <ol className="flex flex-col gap-6">
      {days.map((day, dayIndex) => (
        <li key={day} className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">
            {day.startsWith("Wed") ? "Today, " : ""}
            {day.replace(" ", " Dec ")}
          </h3>
          <ul className="flex flex-col divide-y rounded-xl border bg-card">
            {bookings
              .filter((booking) => booking.day === dayIndex)
              .map((booking) => (
                <li key={booking.id} className="flex gap-3 px-4 py-3">
                  <span className="w-12 shrink-0 text-[0.8125rem] text-muted-foreground tabular-nums">
                    {time(booking.start)}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-sm font-medium">{booking.title}</span>
                    <span className="text-[0.8125rem] text-muted-foreground tabular-nums">
                      until {time(booking.end)} · {booking.press}
                    </span>
                  </span>
                  {booking.live ? <Badge>Running</Badge> : null}
                </li>
              ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

/**
 * A week of bookings: the week's range with back, today and forward, a week grid with a
 * now line on wide screens and an agenda list on phones, and from the extra-large breakpoint a
 * month calendar and the presses beside it.
 */
export function SchedulePage() {
  const narrow = useMediaQuery("(max-width: 767px)")
  const [view, setView] = React.useState<string>(narrow ? "agenda" : "week")
  const shown = narrow ? "agenda" : view
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 11, 9))
  return (
    <AppShell active="calendar" trail={["Studio", "Schedule"]}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h1 className="type-heading text-2xl">December 7 to 11</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!narrow ? (
            <ToggleGroup
              value={[view]}
              onValueChange={(value) => value[0] && setView(value[0])}
              aria-label="View"
            >
              <ToggleGroupItem value="week">Week</ToggleGroupItem>
              <ToggleGroupItem value="agenda">Agenda</ToggleGroupItem>
            </ToggleGroup>
          ) : null}
          <div className="flex items-center">
            <Button variant="ghost" size="icon" aria-label="Previous week">
              <ChevronLeftIcon aria-hidden className="rtl:-scale-x-100" />
            </Button>
            <Button variant="outline">Today</Button>
            <Button variant="ghost" size="icon" aria-label="Next week">
              <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />
            </Button>
          </div>
          <Button>
            <PlusIcon aria-hidden />
            Book press
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">{shown === "week" ? <WeekGrid /> : <Agenda />}</div>
        <aside className="hidden flex-col gap-6 xl:flex">
          <Card size="sm">
            <CardContent>
              <Calendar value={date} onValueChange={setDate} defaultMonth={new Date(2026, 11, 1)} />
            </CardContent>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardTitle className="text-base">Presses this week</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              {[
                ["Heidelberg SM 52", "16 hours booked"],
                ["Komori Lithrone S29", "10 hours booked"],
                ["Riso MZ1090", "4.5 hours booked"],
              ].map(([press, load]) => (
                <div key={press} className="flex items-center justify-between gap-2">
                  <span>{press}</span>
                  <span className="text-[0.8125rem] text-muted-foreground tabular-nums">
                    {load}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </AppShell>
  )
}
