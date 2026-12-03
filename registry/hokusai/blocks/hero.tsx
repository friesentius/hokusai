import { ArrowRightIcon, CheckIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

import { Artwork } from "@/components/blocks/artwork"
import { Container } from "@/components/blocks/marketing-layout"
import { StatCard, stats } from "@/components/blocks/stat-cards"

function HeroVisual() {
  return (
    <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <Card className="gap-4 overflow-hidden pt-0 shadow-overlay">
        <div className="aspect-[16/9] border-b">
          <Artwork seed={3} />
        </div>
        <CardHeader>
          <CardDescription>Proof 3 · Autumn catalogue</CardDescription>
          <CardTitle className="text-lg">Cover and spine, 4 pages</CardTitle>
        </CardHeader>
        <CardFooter className="gap-2">
          <Button variant="outline" size="sm">
            Request changes
          </Button>
          <Button size="sm">
            <CheckIcon aria-hidden />
            Approve proof
          </Button>
        </CardFooter>
      </Card>
      <div className="hidden flex-col gap-4 sm:flex">
        <StatCard stat={stats[1]!} />
        <StatCard stat={stats[2]!} />
      </div>
    </div>
  )
}

/** The opening section: an announcement, the promise, two actions and the product in view. */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent_80%)] [background-size:24px_24px] opacity-70"
      />
      <Container className="flex flex-col gap-12 py-16 sm:py-24 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16">
        <div className="flex flex-col items-start gap-6">
          <Badge
            variant="outline"
            // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- The badge's text names the link.
            render={<a href="/changelog" />}
            className="h-7 gap-1.5 px-3 text-[0.8125rem]"
          >
            New: proofing on phones
            <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
          </Badge>
          <h1 className="type-heading text-4xl leading-[1.05] text-balance sm:text-5xl lg:text-6xl">
            Every print run, from first proof to pallet.
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground">
            Tidewater keeps quotes, proofs, presses and shipping in one place, so your studio spends
            its time printing, not chasing emails.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg">Start free for 14 days</Button>
            <Button size="lg" variant="outline">
              Book a walkthrough
            </Button>
          </div>
          <p className="text-[0.8125rem] text-muted-foreground">
            No card needed. Trusted by 400 studios in 12 countries.
          </p>
        </div>
        <HeroVisual />
      </Container>
    </section>
  )
}
