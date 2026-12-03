import {
  CalendarRangeIcon,
  FileCheck2Icon,
  LayersIcon,
  ReceiptTextIcon,
  ShieldCheckIcon,
  SquareKanbanIcon,
} from "lucide-react"

import { Container, SectionIntro } from "@/components/blocks/marketing-layout"

const features = [
  {
    icon: FileCheck2Icon,
    title: "Proofs clients actually answer",
    body: "A link that opens on any phone, with approve, mark up and compare to the last round.",
  },
  {
    icon: SquareKanbanIcon,
    title: "One board for every run",
    body: "See what is in prepress, on press and in finishing without asking around.",
  },
  {
    icon: CalendarRangeIcon,
    title: "Press time, booked",
    body: "Book presses by the hour. Conflicts and maintenance show up before the morning.",
  },
  {
    icon: LayersIcon,
    title: "Paper that is there",
    body: "Stock levels per sheet size, and an order nudge when a run would go short.",
  },
  {
    icon: ReceiptTextIcon,
    title: "Quote to invoice",
    body: "The quote becomes the run and the run becomes the invoice. Nothing typed twice.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Files kept safe",
    body: "Every proof and print file versioned and kept for seven years, encrypted at rest.",
  },
]

/** What the product does, as six short features in a grid: three across, two, then one. */
export function FeatureGrid() {
  return (
    <section className="border-b py-16 sm:py-24">
      <Container className="flex flex-col gap-12">
        <SectionIntro eyebrow="Built for print" title="The studio's whole day in one place">
          Made with presses, binderies and design studios, for the work between the quote and the
          delivery.
        </SectionIntro>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <li key={feature.title} className="flex flex-col gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg border bg-card text-foreground shadow-control">
                <feature.icon aria-hidden className="size-5" />
              </span>
              <h3 className="text-base font-medium">{feature.title}</h3>
              <p className="text-[0.9375rem] text-pretty text-muted-foreground">{feature.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
