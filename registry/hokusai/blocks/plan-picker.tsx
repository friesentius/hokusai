"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldItem, FieldLabel, Fieldset, FieldsetLegend } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { money } from "@/components/blocks/sample-data"

export interface Plan {
  id: string
  name: string
  monthly: number
  description: string
  features: string[]
  recommended?: boolean
}

export const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    monthly: 29,
    description: "One press and a small team.",
    features: ["3 seats", "1 press", "50 GB of files", "Client proofing"],
  },
  {
    id: "studio",
    name: "Studio",
    monthly: 79,
    description: "A busy studio with several lines.",
    features: [
      "10 seats",
      "5 presses",
      "250 GB of files",
      "Client proofing",
      "Production board and schedule",
    ],
    recommended: true,
  },
  {
    id: "press-house",
    name: "Press house",
    monthly: 199,
    description: "Shifts, sites and a front office.",
    features: [
      "Unlimited seats",
      "Unlimited presses",
      "2 TB of files",
      "Everything in Studio",
      "Single sign-on and audit log",
    ],
  },
]

const yearlyRate = 0.8

export const yearlyPrice = (plan: Plan) => Math.round(plan.monthly * yearlyRate)

/** Monthly or yearly, as a toggle with the saving said beside it. */
export function BillingPeriodToggle({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="flex items-center gap-3">
      <ToggleGroup
        value={[value]}
        onValueChange={(next) => next[0] && onChange(next[0])}
        aria-label="Billing period"
      >
        <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
        <ToggleGroupItem value="yearly">Yearly</ToggleGroupItem>
      </ToggleGroup>
      <Badge variant="secondary">Save 20% yearly</Badge>
    </div>
  )
}

/**
 * Changing plan inside the app: plans as radio cards with the current one marked, the period
 * toggle, and a summary of what the change costs before the person commits.
 */
export function PlanPicker() {
  const [period, setPeriod] = React.useState("yearly")
  const [choice, setChoice] = React.useState("press-house")
  const chosen = plans.find((plan) => plan.id === choice)!
  const price = (plan: Plan) => (period === "yearly" ? yearlyPrice(plan) : plan.monthly)
  const isCurrent = (plan: Plan) => plan.id === "studio" && period === "monthly"
  return (
    <Card>
      <CardHeader>
        {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
        <CardTitle render={<h2 />}>Change plan</CardTitle>
        <CardDescription>
          You are on Studio, billed monthly. Changes apply today and are prorated.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <BillingPeriodToggle value={period} onChange={setPeriod} />
        <Field name="plan">
          <Fieldset
            className="grid grid-cols-1 gap-3 md:grid-cols-3"
            render={
              <RadioGroup value={choice} onValueChange={(value) => setChoice(String(value))} />
            }
          >
            <FieldsetLegend className="sr-only">Plan</FieldsetLegend>
            {plans.map((plan) => (
              <FieldItem
                key={plan.id}
                className={cn(
                  "relative flex-col items-stretch gap-4 rounded-lg border p-4 transition-[border-color,box-shadow] duration-fast ease-standard",
                  "has-data-checked:border-ring has-data-checked:ring-1 has-data-checked:ring-ring",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <FieldLabel className="flex flex-col items-start gap-1 after:absolute after:inset-0">
                    <span className="flex items-center gap-2 font-medium">
                      {plan.name}
                      {plan.id === "studio" ? <Badge variant="outline">Current</Badge> : null}
                    </span>
                    <span className="text-[0.8125rem] font-normal text-muted-foreground">
                      {plan.description}
                    </span>
                  </FieldLabel>
                  <RadioGroupItem value={plan.id} />
                </div>
                <p className="flex items-baseline gap-1">
                  <span className="type-heading text-2xl tabular-nums">{money(price(plan))}</span>
                  <span className="text-[0.8125rem] text-muted-foreground">per month</span>
                </p>
                <ul className="flex flex-col gap-1.5 text-[0.8125rem]">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <CheckIcon
                        aria-hidden
                        className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </FieldItem>
            ))}
          </Fieldset>
        </Field>
      </CardContent>
      <CardFooter className="flex-wrap justify-between gap-3 border-t">
        <p className="text-sm text-muted-foreground">
          {isCurrent(chosen) ? (
            "This is your current plan."
          ) : (
            <>
              <span className="font-medium text-foreground tabular-nums">
                {money(period === "yearly" ? chosen.monthly * yearlyRate * 12 : chosen.monthly)}
              </span>{" "}
              per {period === "yearly" ? "year" : "month"} from today, less {money(74)} left on
              Studio.
            </>
          )}
        </p>
        <div className="flex gap-2">
          <Button variant="outline">Cancel</Button>
          <Button disabled={isCurrent(chosen)}>
            {chosen.monthly > 79 ? `Upgrade to ${chosen.name}` : `Switch to ${chosen.name}`}
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}

/** The picker in a page's column, as in an upgrade flow. */
export function PlanPickerExample() {
  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-8">
      <PlanPicker />
    </div>
  )
}
