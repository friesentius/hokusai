import type { ReactElement } from "react"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { vi } from "vitest"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card } from "@/components/ui/card"
import { Chip } from "@/components/ui/chip"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toaster } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

import { componentDefaults, type DefaultsComponent } from "../../registry/defaults.ts"

/*
 * Renders each catalogued project default, so a test can compare a component with the prop left
 * out against the same component with the prop set: the rendering is the oracle.
 */

export type Value = string | number | undefined

/** Renders one element of a component with the prop at a value, or without it when undefined. */
export type Probe = (value: Value) => ReactElement

/** One probe per catalogued choice. The value comes from the catalogue, so it is cast to the prop. */
export const probes: Partial<Record<DefaultsComponent, Record<string, Probe>>> = {
  input: { size: (size) => <Input size={size as any} aria-label="Job name" /> },
  button: { size: (size) => <Button size={size as any}>Approve proof</Button> },
  select: {
    size: (size) => (
      <Select>
        <SelectTrigger size={size as any} aria-label="Paper">
          <SelectValue placeholder="Munken Pure" />
        </SelectTrigger>
      </Select>
    ),
  },
  switch: { size: (size) => <Switch size={size as any} aria-label="Notify the press room" /> },
  "toggle-group": {
    variant: (variant) => (
      <ToggleGroup variant={variant as any} aria-label="Finish">
        <ToggleGroupItem value="matte">Matte</ToggleGroupItem>
      </ToggleGroup>
    ),
    size: (size) => (
      <ToggleGroup size={size as any} aria-label="Finish">
        <ToggleGroupItem value="matte">Matte</ToggleGroupItem>
      </ToggleGroup>
    ),
  },
  tabs: {
    variant: (variant) => (
      <Tabs defaultValue="run">
        <TabsList variant={variant as any}>
          <TabsTrigger value="run">Print run</TabsTrigger>
        </TabsList>
      </Tabs>
    ),
  },
  accordion: {
    variant: (variant) => (
      <Accordion variant={variant as any}>
        <AccordionItem value="paper">
          <AccordionTrigger>Paper</AccordionTrigger>
          <AccordionContent>Munken Pure 120 gsm</AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
  },
  card: { size: (size) => <Card size={size as any}>Autumn catalogue</Card> },
  avatar: {
    size: (size) => (
      <>
        <Avatar size={size as any}>
          <AvatarFallback>RO</AvatarFallback>
        </Avatar>
        <AvatarGroup size={size as any}>
          <Avatar>
            <AvatarFallback>MS</AvatarFallback>
          </Avatar>
        </AvatarGroup>
      </>
    ),
  },
  badge: { variant: (variant) => <Badge variant={variant as any}>Catalogue</Badge> },
  chip: {
    variant: (variant) => <Chip variant={variant as any}>A5 portrait</Chip>,
    size: (size) => <Chip size={size as any}>A5 portrait</Chip>,
  },
  sheet: {
    side: (side) => (
      <Sheet open>
        <SheetContent side={side as any}>
          <SheetTitle>Job ticket</SheetTitle>
        </SheetContent>
      </Sheet>
    ),
  },
  tooltip: {
    side: (side) => (
      <TooltipProvider delay={0}>
        <Tooltip open>
          <TooltipTrigger render={<Button />}>Send to press</TooltipTrigger>
          <TooltipContent side={side as any}>Sends the approved proof</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    ),
  },
  calendar: {
    weekStartsOn: (weekStartsOn) => (
      <Calendar defaultMonth={new Date(2026, 9, 1)} weekStartsOn={weekStartsOn as any} />
    ),
  },
}

/** The markup a probe renders, in the document and in any portal, without its generated ids. */
export function markup(probe: Probe, value: Value): string {
  render(probe(value))
  const html = document.body.innerHTML.replace(/[«:_]r_?[0-9a-z]+_?[»:_]/g, "id")
  cleanup()
  return html
}

/** Every catalogued prop with a fixed set of values, which a probe draws. */
export const enumProps = Object.entries(componentDefaults).flatMap(([component, entry]) =>
  Object.entries(entry.props).flatMap(([prop, spec]) =>
    spec.type === "enum" ? [{ component: component as DefaultsComponent, prop, spec }] : [],
  ),
)

/** The catalogued props whose effect is over time, which the helpers below measure. */
export const timedProps = ["tooltip.delay", "toast.timeout", "toast.limit"]

/**
 * Whether a tooltip is open `at` milliseconds after the pointer reaches its trigger, in a
 * TooltipProvider or on its own. Needs fake timers.
 */
export function tooltipOpenAfter(at: number, { inProvider }: { inProvider: boolean }): boolean {
  const tooltip = (
    <Tooltip>
      <TooltipTrigger render={<Button />}>Send to press</TooltipTrigger>
      <TooltipContent>Sends the approved proof</TooltipContent>
    </Tooltip>
  )
  render(inProvider ? <TooltipProvider>{tooltip}</TooltipProvider> : tooltip)
  const trigger = screen.getByRole("button", { name: "Send to press" })
  fireEvent.pointerEnter(trigger, { pointerType: "mouse" })
  fireEvent.mouseEnter(trigger)
  fireEvent.mouseMove(trigger)
  act(() => vi.advanceTimersByTime(at))
  const open = document.querySelector("[data-slot=tooltip-content]") !== null
  cleanup()
  return open
}

/** Whether a toast is still showing `at` milliseconds after it was added. Needs fake timers. */
export function toastShowingAfter(at: number): boolean {
  const manager = ToastPrimitive.createToastManager()
  render(<Toaster toastManager={manager} />)
  act(() => {
    manager.add({ title: "Proof 3 approved" })
  })
  act(() => vi.advanceTimersByTime(at))
  const showing = screen.queryByRole("dialog", { name: "Proof 3 approved" }) !== null
  cleanup()
  return showing
}

/** How many of a number of toasts added at once the stack keeps in view. */
export function toastsInView(count: number): number {
  const manager = ToastPrimitive.createToastManager()
  render(<Toaster toastManager={manager} timeout={0} />)
  act(() => {
    for (let index = 0; index < count; index++) manager.add({ title: `Proof ${index + 1}` })
  })
  const limited = document.querySelectorAll("[data-slot=toast][data-limited]").length
  const all = document.querySelectorAll("[data-slot=toast]").length
  cleanup()
  return all - limited
}
