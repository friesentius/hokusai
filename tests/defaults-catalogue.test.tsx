import type { ReactElement } from "react"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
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
import { Select, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toaster } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

import { componentDefaults, type DefaultsComponent } from "../registry/defaults.ts"

/*
 * The defaults catalogue describes the components as they ship: each catalogued value is one the
 * component takes and draws differently, and each stock value is what the component does when
 * the prop is left out. Rendering is the oracle, so the catalogue cannot drift from the code.
 */

type Value = string | number | undefined

/** Renders one element of a component with the prop at a value, or without it when undefined. */
type Probe = (value: Value) => ReactElement

/** One probe per catalogued prop. The value comes from the catalogue, so it is cast to the prop. */
const probes: Partial<Record<DefaultsComponent, Record<string, Probe>>> = {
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

/**
 * Catalogued props whose component does not take them yet. Input gains its `size` prop with the
 * step that makes components read the project's defaults; that step removes this entry.
 */
const notYetTaken = new Set(["input.size"])

/** Props whose effect is over time, tested on their own below. */
const timed = new Set(["tooltip.delay", "toast.timeout", "toast.limit"])

/** The markup a probe renders, in the document and in any portal, without its generated ids. */
function markup(probe: Probe, value: Value): string {
  render(probe(value))
  const html = document.body.innerHTML.replace(/[«:_]r_?[0-9a-z]+_?[»:_]/g, "id")
  cleanup()
  return html
}

const enumProps = Object.entries(componentDefaults).flatMap(([component, entry]) =>
  Object.entries(entry.props).flatMap(([prop, spec]) =>
    spec.type === "enum" ? [{ component: component as DefaultsComponent, prop, spec }] : [],
  ),
)

describe("the defaults catalogue", () => {
  it("covers every catalogued prop here, or names why not", () => {
    for (const { component, prop } of enumProps) {
      const key = `${component}.${prop}`
      if (notYetTaken.has(key)) continue
      expect(probes[component]?.[prop], key).toBeDefined()
    }
    for (const key of timed) {
      const [component = "", prop = ""] = key.split(".")
      expect(componentDefaults[component as DefaultsComponent].props, key).toHaveProperty(prop)
    }
  })

  for (const { component, prop, spec } of enumProps) {
    const key = `${component}.${prop}`
    if (notYetTaken.has(key)) continue
    it(`${key}: the stock value is what the component does unset, and every value draws differently`, () => {
      const probe = probes[component]?.[prop]
      if (!probe) throw new Error(`No probe for ${key}`)
      expect(markup(probe, undefined)).toBe(markup(probe, spec.stock))
      const drawn = (spec.values as readonly Value[]).map((value) => markup(probe, value))
      expect(new Set(drawn).size, `${key} values ${spec.values.join(", ")}`).toBe(
        spec.values.length,
      )
    })
  }
})

describe("the timed defaults", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("tooltip.delay: a tooltip opens after the stock delay", () => {
    const { stock } = componentDefaults.tooltip.props.delay
    vi.useFakeTimers()
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger render={<Button />}>Send to press</TooltipTrigger>
          <TooltipContent>Sends the approved proof</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )
    const trigger = screen.getByRole("button", { name: "Send to press" })
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" })
    fireEvent.mouseEnter(trigger)
    fireEvent.mouseMove(trigger)
    act(() => vi.advanceTimersByTime(stock - 50))
    expect(document.querySelector("[data-slot=tooltip-content]")).toBeNull()
    act(() => vi.advanceTimersByTime(100))
    expect(document.querySelector("[data-slot=tooltip-content]")).not.toBeNull()
  })

  it("toast.timeout: a toast closes itself after the stock timeout", () => {
    const { stock } = componentDefaults.toast.props.timeout
    vi.useFakeTimers()
    const manager = ToastPrimitive.createToastManager()
    render(<Toaster toastManager={manager} />)
    act(() => {
      manager.add({ title: "Proof 3 approved" })
    })
    expect(screen.getByRole("dialog", { name: "Proof 3 approved" })).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(stock - 50))
    expect(screen.getByRole("dialog", { name: "Proof 3 approved" })).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.queryByRole("dialog", { name: "Proof 3 approved" })).not.toBeInTheDocument()
  })

  it("toast.limit: the stack holds the stock number of toasts", () => {
    const { stock } = componentDefaults.toast.props.limit
    const manager = ToastPrimitive.createToastManager()
    render(<Toaster toastManager={manager} timeout={0} />)
    act(() => {
      for (let index = 0; index <= stock; index++) manager.add({ title: `Proof ${index + 1}` })
    })
    const limited = document.querySelectorAll("[data-slot=toast][data-limited]")
    expect([...limited].map((toast) => toast.textContent)).toEqual(["Proof 1"])
  })
})
