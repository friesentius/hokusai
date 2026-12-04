"use client"

import * as React from "react"
import { ChevronDownIcon, LockIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Field, FieldItem, FieldLabel, Fieldset, FieldsetLegend } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

import { BrandMark } from "@/components/blocks/brand-mark"
import { money } from "@/components/blocks/sample-data"

const items = [
  {
    name: "Autumn catalogue, advance copies",
    detail: "200 copies · 96 pages · perfect bound",
    price: 1840,
  },
  { name: "Foil title upgrade", detail: "Gold foil on 200 covers", price: 260 },
]

const speeds = [
  { value: "standard", label: "Standard", hint: "3 to 4 working days", price: 48 },
  { value: "express", label: "Express", hint: "Next working day", price: 96 },
]

function orderTotals(shipping: number) {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0)
  const tax = Math.round((subtotal + shipping) * 0.1)
  return { subtotal, tax, total: subtotal + shipping + tax }
}

function OrderSummary({ shipping, className }: { shipping: number; className?: string }) {
  const { subtotal, tax, total } = orderTotals(shipping)
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li key={item.name} className="flex gap-3">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-lg border bg-card">
              <BrandMark className="size-7 text-[0.625rem]" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-medium">{item.name}</span>
              <span className="text-[0.8125rem] text-muted-foreground">{item.detail}</span>
            </div>
            <span className="text-sm tabular-nums">{money(item.price)}</span>
          </li>
        ))}
      </ul>
      <form onSubmit={(event) => event.preventDefault()}>
        <InputGroup>
          <InputGroupInput aria-label="Discount code" placeholder="Discount code" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit">Apply</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
      <Separator />
      <dl className="flex flex-col gap-2 text-sm">
        {[
          ["Subtotal", money(subtotal)],
          ["Shipping", money(shipping)],
          ["Tax (10%)", money(tax)],
        ].map(([term, value]) => (
          <div key={term} className="flex justify-between">
            <dt className="text-muted-foreground">{term}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
        <Separator className="my-2" />
        <div className="flex justify-between text-base font-medium">
          <dt>Total</dt>
          <dd className="tabular-nums">{money(total)}</dd>
        </div>
      </dl>
    </div>
  )
}

/**
 * Paying for an order: contact, delivery, delivery speed as radio cards and payment on the
 * start side, the order summary on the end side. On phones the summary folds into a bar at the
 * top that opens to show it.
 */
export function CheckoutPage() {
  const [speed, setSpeed] = React.useState(speeds[0]!.value)
  const shipping = speeds.find((option) => option.value === speed)!.price
  const { total } = orderTotals(shipping)
  return (
    <div className="min-h-svh bg-background">
      <header className="flex h-16 items-center justify-between border-b px-4 sm:px-8">
        <span className="flex items-center gap-2.5 text-sm font-semibold">
          <BrandMark />
          Tidewater Press
        </span>
        <span className="flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground">
          <LockIcon aria-hidden className="size-3.5" />
          Secure checkout
        </span>
      </header>
      <Collapsible className="border-b bg-muted/50 lg:hidden">
        <CollapsibleTrigger className="group flex w-full items-center justify-between gap-3 px-4 py-4 text-sm font-medium focus-ring outline-none sm:px-8">
          <span className="flex items-center gap-1.5">
            Order summary
            <ChevronDownIcon
              aria-hidden
              className="size-4 transition-[rotate] duration-fast ease-standard group-data-panel-open:rotate-180"
            />
          </span>
          <span className="tabular-nums">{money(total)}</span>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <OrderSummary shipping={shipping} className="px-4 pb-6 sm:px-8" />
        </CollapsibleContent>
      </Collapsible>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(26rem,42%)]">
        <form
          className="flex w-full max-w-2xl flex-col gap-8 justify-self-center px-4 py-8 sm:px-8 lg:justify-self-end lg:py-12 lg:pe-16"
          onSubmit={(event) => event.preventDefault()}
        >
          <section aria-labelledby="contact" className="flex flex-col gap-4">
            <h2 id="contact" className="type-heading text-lg">
              Contact
            </h2>
            <Field>
              <FieldLabel>Email</FieldLabel>
              <Input type="email" autoComplete="email" defaultValue="hana@kamakura-bindery.jp" />
            </Field>
          </section>
          <section aria-labelledby="delivery" className="flex flex-col gap-4">
            <h2 id="delivery" className="type-heading text-lg">
              Delivery
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Company</FieldLabel>
                <Input autoComplete="organization" defaultValue="Kamakura Bindery" />
              </Field>
              <Field>
                <FieldLabel>Contact name</FieldLabel>
                <Input autoComplete="name" defaultValue="Hana Ishikawa" />
              </Field>
              <Field className="sm:col-span-2">
                <FieldLabel>Address</FieldLabel>
                <Input autoComplete="street-address" defaultValue="2-14-8 Yukinoshita" />
              </Field>
              <Field>
                <FieldLabel>City</FieldLabel>
                <Input autoComplete="address-level2" defaultValue="Kamakura" />
              </Field>
              <Field>
                <FieldLabel>Postal code</FieldLabel>
                <Input autoComplete="postal-code" defaultValue="248-0005" />
              </Field>
              <Field className="sm:col-span-2">
                <Select
                  items={[
                    { value: "jp", label: "Japan" },
                    { value: "kr", label: "South Korea" },
                    { value: "tw", label: "Taiwan" },
                  ]}
                  defaultValue="jp"
                >
                  <SelectLabel>Country</SelectLabel>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="jp">Japan</SelectItem>
                    <SelectItem value="kr">South Korea</SelectItem>
                    <SelectItem value="tw">Taiwan</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Field name="speed">
              <Fieldset
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                render={
                  <RadioGroup value={speed} onValueChange={(value) => setSpeed(String(value))} />
                }
              >
                <FieldsetLegend className="sm:col-span-2">Delivery speed</FieldsetLegend>
                {speeds.map(({ value, label, hint, price }) => (
                  <FieldItem
                    key={value}
                    className="relative items-start gap-3 rounded-lg border p-4 has-data-checked:border-ring has-data-checked:ring-1 has-data-checked:ring-ring"
                  >
                    <RadioGroupItem value={value} />
                    <FieldLabel className="flex flex-1 flex-col items-start gap-0.5 after:absolute after:inset-0">
                      <span className="flex w-full justify-between">
                        {label}
                        <span className="tabular-nums">{money(price)}</span>
                      </span>
                      <span className="text-[0.8125rem] font-normal text-muted-foreground">
                        {hint}
                      </span>
                    </FieldLabel>
                  </FieldItem>
                ))}
              </Fieldset>
            </Field>
          </section>
          <section aria-labelledby="payment" className="flex flex-col gap-4">
            <h2 id="payment" className="type-heading text-lg">
              Payment
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <Field className="col-span-2">
                <FieldLabel>Card number</FieldLabel>
                <Input
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="1234 1234 1234 1234"
                  className="tabular-nums"
                />
              </Field>
              <Field>
                <FieldLabel>Expiry</FieldLabel>
                <Input autoComplete="cc-exp" placeholder="MM / YY" className="tabular-nums" />
              </Field>
              <Field>
                <FieldLabel>Security code</FieldLabel>
                <Input autoComplete="cc-csc" placeholder="CVC" className="tabular-nums" />
              </Field>
            </div>
            <Field orientation="horizontal">
              <Checkbox defaultChecked />
              <FieldLabel>Billing address is the same as delivery</FieldLabel>
            </Field>
          </section>
          <div className="flex flex-col gap-3">
            <Button type="submit" size="lg" className="w-full">
              Pay {money(total)}
            </Button>
            <p className="text-center text-[0.8125rem] text-muted-foreground">
              You will not be charged until the run is confirmed by the studio.
            </p>
          </div>
        </form>
        <aside
          aria-label="Order summary"
          className="hidden border-s bg-muted/50 px-12 py-12 lg:block"
        >
          <div className="sticky top-12 max-w-md">
            <h2 className="mb-6 type-heading text-lg">Order summary</h2>
            <OrderSummary shipping={shipping} />
          </div>
        </aside>
      </div>
    </div>
  )
}
