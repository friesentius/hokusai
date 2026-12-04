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
import { cn } from "@/lib/utils"

import { BillingPeriodToggle, plans, yearlyPrice } from "@/components/blocks/plan-picker"
import { Container, SectionIntro } from "@/components/blocks/marketing-layout"

/** Public pricing: the period toggle and the plans as cards, the recommended one raised. */
export function PricingSection() {
  const [period, setPeriod] = React.useState("monthly")
  return (
    <section className="border-b py-16 sm:py-24">
      <Container className="flex flex-col items-center gap-10">
        <SectionIntro eyebrow="Pricing" title="Simple plans that grow with the studio">
          Every plan has client proofing and unlimited runs. Pay for seats and presses, not
          features.
        </SectionIntro>
        <BillingPeriodToggle value={period} onChange={setPeriod} />
        <ul className="grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <li key={plan.id} className="flex">
              <Card
                className={cn(
                  "w-full",
                  plan.recommended && "border-primary shadow-overlay lg:-my-4 lg:py-10",
                )}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    {plan.name}
                    {plan.recommended ? <Badge className="font-sans">Most popular</Badge> : null}
                  </CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-6">
                  <p className="flex items-baseline gap-1.5">
                    <span className="type-heading text-4xl tabular-nums">
                      ${period === "yearly" ? yearlyPrice(plan) : plan.monthly}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      per month{period === "yearly" ? ", billed yearly" : ""}
                    </span>
                  </p>
                  <ul className="flex flex-col gap-2.5 text-sm">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <CheckIcon
                          aria-hidden
                          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button className="w-full" variant={plan.recommended ? "default" : "outline"}>
                    {plan.id === "press-house" ? "Talk to us" : `Start with ${plan.name}`}
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
