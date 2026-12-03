import { ArrowRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { Container } from "@/components/blocks/marketing-layout"

/** The closing ask: one line, one sentence and the primary action, on the primary fill. */
export function CtaBand() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="flex flex-col items-start gap-6 rounded-2xl bg-primary px-6 py-10 text-primary-foreground sm:px-12 sm:py-14 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex max-w-xl flex-col gap-3">
            <h2 className="type-heading text-3xl text-balance">
              Send your next run through Tidewater
            </h2>
            <p className="text-pretty opacity-90">
              Set up in an afternoon. Import last season's jobs from a spreadsheet.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" variant="secondary">
              Start free
            </Button>
            <Button
              size="lg"
              variant="ghost"
              className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              Book a walkthrough
              <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
            </Button>
          </div>
        </div>
      </Container>
    </section>
  )
}
