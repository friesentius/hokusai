import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Marquee } from "@/components/ui/marquee"
import { cn } from "@/lib/utils"

import { Container, SectionIntro } from "@/components/blocks/marketing-layout"
import { initials } from "@/components/blocks/sample-data"

interface Quote {
  name: string
  role: string
  body: string
}

const quotes: Quote[] = [
  {
    name: "Hana Ishikawa",
    role: "Production director, Kamakura Bindery",
    body: "Proofs that took three emails now take one click. Our clients approve on the train home.",
  },
  {
    name: "Yui Sato",
    role: "Owner, Hokuto Offset",
    body: "We cut the morning stand-up to five minutes. Everyone just looks at the board.",
  },
  {
    name: "Daichi Mori",
    role: "Logistics lead, Kanagawa Freight",
    body: "I know when a pallet is coming before the studio calls me. That has never happened before.",
  },
  {
    name: "Kenji Aoki",
    role: "Studio manager, Seto Ceramics",
    body: "Our catalogue went from six proof rounds to two. The comments sit right on the page.",
  },
  {
    name: "Emi Nakamura",
    role: "Brand lead, Uji Tea House",
    body: "I can see exactly where our sleeves are, from press to the loading dock.",
  },
  {
    name: "Sora Kimura",
    role: "Editor, Lantern Books",
    body: "Booking press time used to be a phone call. Now it is a slot on the calendar.",
  },
  {
    name: "Rin Hayashi",
    role: "Curator, Kiyomizu Gallery",
    body: "Invitations for every opening, reprinted in a day when the guest list grows.",
  },
  {
    name: "Aiko Fujita",
    role: "Owner, Harbour Café",
    body: "Menus reprinted the same week the season changes. I order from my phone between services.",
  },
]

function QuoteCard({ quote, className }: { quote: Quote; className?: string }) {
  return (
    <Card render={<figure />} className={cn("w-full", className)}>
      <CardContent className="flex flex-1 flex-col justify-between gap-6">
        <blockquote className="text-[0.9375rem] text-pretty">“{quote.body}”</blockquote>
        <figcaption className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>{initials(quote.name)}</AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-col">
            <span className="text-sm font-medium">{quote.name}</span>
            <span className="text-[0.8125rem] text-muted-foreground">{quote.role}</span>
          </span>
        </figcaption>
      </CardContent>
    </Card>
  )
}

/**
 * Customers in their own words, with a face and a role for each. The grid shows three; the
 * marquee runs two rows past each other for a longer list, fading out at the edges, pausing
 * under the pointer or keyboard focus, and holding still for reduced motion.
 */
export function Testimonials({ variant = "grid" }: { variant?: "grid" | "marquee" }) {
  return (
    <section className="border-b py-16 sm:py-24">
      <Container className="flex flex-col gap-12">
        <SectionIntro eyebrow="Customers" title="Studios that print with Tidewater" />
        {variant === "grid" ? (
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {quotes.slice(0, 3).map((quote) => (
              <li key={quote.name} className="flex">
                <QuoteCard quote={quote} />
              </li>
            ))}
          </ul>
        ) : null}
      </Container>
      {variant === "marquee" ? (
        <div className="mt-12 flex flex-col gap-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          {[quotes.slice(0, 4), quotes.slice(4)].map((row, index) => (
            <Marquee key={index} pauseOnHover reverse={index === 1} repeat={3}>
              {row.map((quote) => (
                <QuoteCard key={quote.name} quote={quote} className="w-72 shrink-0 sm:w-80" />
              ))}
            </Marquee>
          ))}
        </div>
      ) : null}
    </section>
  )
}
