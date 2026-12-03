import { ArrowLeftIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

import type { Builder } from "../builder.ts"
import { patternNamed } from "../patterns/catalogue.tsx"
import { PatternPage, PatternsIndex } from "../patterns/PatternsPages.tsx"
import { hrefOf, type Route } from "../routes.ts"
import {
  catalogue,
  entryNamed,
  groups,
  latest,
  latestBatch,
  latestEffects,
  latestName,
  provenance,
  type Entry,
} from "./catalogue.ts"
import { FoundationsSection } from "./FoundationsSection.tsx"
import { InContextSection } from "./InContextSection.tsx"
import { SectionHeading } from "./kit.tsx"
import { BlockTitles } from "./page.ts"

function NewBadge({ entry }: { entry: Entry }) {
  return entry.batch === latestBatch ? <Badge>New</Badge> : null
}

function ComponentsIndex() {
  return (
    <section aria-labelledby="components">
      <SectionHeading id="components" eyebrow="Components" title="Built Hokusai's way">
        Base UI handles behaviour and accessibility. Every colour, radius, shadow, duration and
        curve comes from a token, so the preset changes how they look and how they move. Open one to
        try it.
      </SectionHeading>
      <div className="flex flex-col gap-10">
        {groups.map((group) => (
          <section key={group} aria-labelledby={`group-${group}`} className="flex flex-col gap-4">
            <h3
              id={`group-${group}`}
              className="text-[0.8125rem] font-medium text-muted-foreground"
            >
              {group}
            </h3>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {catalogue
                .filter((entry) => entry.group === group)
                .map((entry) => (
                  <li key={entry.slug} className="flex">
                    <Card
                      size="sm"
                      variant="interactive"
                      className="w-full"
                      // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- The card supplies the text.
                      render={<a href={hrefOf({ page: "component", slug: entry.slug })} />}
                    >
                      <CardHeader>
                        {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
                        <CardTitle render={<h4 />} className="flex items-center gap-2 text-base">
                          {entry.title}
                          <NewBadge entry={entry} />
                        </CardTitle>
                        <CardDescription>{entry.summary}</CardDescription>
                      </CardHeader>
                    </Card>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}

/** Every component by group, beside a component's page. */
function ComponentList({ current }: { current: string }) {
  return (
    <nav aria-label="Components" className="flex flex-col gap-5 text-sm">
      <a
        href={hrefOf({ page: "components" })}
        className="flex w-fit items-center gap-1.5 rounded-sm text-[0.8125rem] text-muted-foreground focus-ring outline-none hover:text-foreground"
      >
        <ArrowLeftIcon aria-hidden className="size-3.5 rtl:-scale-x-100" />
        All components
      </a>
      {groups.map((group) => (
        <div key={group} className="flex flex-col gap-1">
          <h3 className="pb-1 text-xs font-medium text-muted-foreground">{group}</h3>
          <ul className="-mx-2 flex flex-wrap gap-1 lg:mx-0 lg:flex-col">
            {catalogue
              .filter((entry) => entry.group === group)
              .map((entry) => (
                <li key={entry.slug}>
                  <a
                    href={hrefOf({ page: "component", slug: entry.slug })}
                    aria-current={entry.slug === current ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-md px-2 py-1 text-foreground/80 focus-ring outline-none lg:-mx-2",
                      "transition-[color,background-color] duration-fast ease-standard hover:bg-accent hover:text-accent-foreground",
                      "aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-foreground",
                    )}
                  >
                    {entry.title}
                    {entry.batch === latestBatch ? (
                      <span className="text-[0.6875rem] text-muted-foreground">New</span>
                    ) : null}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function ComponentPage({ entry }: { entry: Entry }) {
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-12">
      <div className="lg:sticky lg:top-8 lg:self-start">
        <ComponentList current={entry.slug} />
      </div>
      <section aria-labelledby="component-title" className="min-w-0">
        <SectionHeading id="component-title" eyebrow={provenance(entry)} title={entry.title}>
          {entry.summary}
        </SectionHeading>
        <BlockTitles value={false}>
          <entry.Demo />
        </BlockTitles>
      </section>
    </div>
  )
}

function NewInBatch({
  kind,
  entries,
}: {
  kind: "components" | "effects"
  entries: readonly Entry[]
}) {
  return (
    <section aria-labelledby="new">
      <SectionHeading
        id="new"
        eyebrow={`New ${kind} in ${latestName.toLowerCase()}`}
        title="What's new"
      >
        The {kind} this batch adds, each in every preset, mode and colour theme you pick in the
        panel. Open one on its own page from its name.
      </SectionHeading>
      <ul
        aria-label={`${kind === "effects" ? "Effects" : "Components"} in this batch`}
        className="-mt-2 mb-8 flex flex-wrap gap-2"
      >
        {entries.map((entry) => (
          <li key={entry.slug}>
            <Badge
              variant="outline"
              className="h-7 px-3 text-[0.8125rem]"
              // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- The badge supplies the text.
              render={<a href={hrefOf({ page: "component", slug: entry.slug })} />}
            >
              {entry.title}
            </Badge>
          </li>
        ))}
      </ul>
      {/* Dense, so a half-width block fills the hole a full-width one leaves beside the one before it. */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-flow-row-dense xl:grid-cols-2">
        {entries.map((entry) => (
          <div key={entry.slug} className={cn(entry.wide && "xl:col-span-2")}>
            <entry.Demo />
          </div>
        ))}
      </div>
    </section>
  )
}

/** The page the route names. An unknown component or pattern falls back to the list of them. */
export function Page({ route, builder }: { route: Route; builder: Builder }) {
  switch (route.page) {
    case "overview":
      return <InContextSection />
    case "components":
      return <ComponentsIndex />
    case "component": {
      const entry = entryNamed(route.slug)
      return entry ? <ComponentPage entry={entry} /> : <ComponentsIndex />
    }
    case "patterns":
      return <PatternsIndex />
    case "pattern": {
      const pattern = patternNamed(route.slug)
      return pattern ? (
        <PatternPage key={pattern.id} pattern={pattern} builder={builder} />
      ) : (
        <PatternsIndex />
      )
    }
    case "new":
      return <NewInBatch kind="components" entries={latest} />
    case "new-effects":
      return <NewInBatch kind="effects" entries={latestEffects} />
    case "foundations":
      return <FoundationsSection builder={builder} />
  }
}
