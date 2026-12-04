import { useState } from "react"
import { ArrowLeftIcon, MonitorIcon, SmartphoneIcon, TabletIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { SHADCN } from "../../../../registry/release.ts"
import type { Builder } from "../builder.ts"
import { SectionHeading } from "../preview/kit.tsx"
import { hrefOf } from "../routes.ts"
import { categories, categoryOf, itemOf, partsOf, patterns, type Pattern } from "./catalogue.tsx"
import { devices, type DeviceId } from "./frame-protocol.ts"
import { PatternStage } from "./PatternStage.tsx"

const deviceIcons = { phone: SmartphoneIcon, tablet: TabletIcon, desktop: MonitorIcon }

function KindBadge({ pattern }: { pattern: Pattern }) {
  return (
    <Badge variant={pattern.kind === "page" ? "default" : "secondary"} className="font-sans">
      {pattern.kind === "page" ? "Page" : "Section"}
    </Badge>
  )
}

/** Every pattern by category, each linking to its own page. */
export function PatternsIndex() {
  return (
    <section aria-labelledby="patterns">
      <SectionHeading id="patterns" eyebrow="Patterns" title="Start from a proven layout">
        Pages and sections composed from the components: the screens most products need, built once
        with care. Each installs as a block with the components it uses, ready to fill with your own
        content. Open one to see it live at phone, tablet and desktop widths.
      </SectionHeading>
      <div className="flex flex-col gap-12">
        {categories.map((category) => (
          <section
            key={category.id}
            aria-labelledby={`category-${category.id}`}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1">
              <h3 id={`category-${category.id}`} className="type-heading text-lg">
                {category.title}
              </h3>
              <p className="text-sm text-pretty text-muted-foreground">{category.summary}</p>
            </div>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {patterns
                .filter((pattern) => categoryOf(pattern) === category.id)
                .map((pattern) => (
                  <li key={pattern.id} className="flex">
                    <Card
                      size="sm"
                      variant="interactive"
                      className="w-full"
                      // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- The card supplies the text.
                      render={<a href={hrefOf({ page: "pattern", slug: pattern.id })} />}
                    >
                      <CardHeader>
                        {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle supplies the text. */}
                        <CardTitle render={<h4 />} className="flex items-center gap-2 text-base">
                          {itemOf(pattern).title}
                          <KindBadge pattern={pattern} />
                        </CardTitle>
                        <CardDescription>{itemOf(pattern).description}</CardDescription>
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

/** Every pattern by category, beside a pattern's page. */
function PatternList({ current }: { current: string }) {
  return (
    <nav aria-label="Patterns" className="flex flex-col gap-5 text-sm">
      <a
        href={hrefOf({ page: "patterns" })}
        className="flex w-fit items-center gap-1.5 rounded-sm text-[0.8125rem] text-muted-foreground focus-ring outline-none hover:text-foreground"
      >
        <ArrowLeftIcon aria-hidden className="size-3.5 rtl:-scale-x-100" />
        All patterns
      </a>
      {categories.map((category) => (
        <div key={category.id} className="flex flex-col gap-1">
          <h3 className="pb-1 text-xs font-medium text-muted-foreground">{category.title}</h3>
          <ul className="-mx-2 flex flex-wrap gap-1 lg:mx-0 lg:flex-col">
            {patterns
              .filter((pattern) => categoryOf(pattern) === category.id)
              .map((pattern) => (
                <li key={pattern.id}>
                  <a
                    href={hrefOf({ page: "pattern", slug: pattern.id })}
                    aria-current={pattern.id === current ? "page" : undefined}
                    className={cn(
                      "flex items-center rounded-md px-2 py-1 text-foreground/80 focus-ring outline-none lg:-mx-2",
                      "transition-[color,background-color] duration-fast ease-standard hover:bg-accent hover:text-accent-foreground",
                      "aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-foreground",
                    )}
                  >
                    {itemOf(pattern).title}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

/** One pattern: what it is, how to install it, and the pattern live in a frame at a chosen width. */
export function PatternPage({ pattern, builder }: { pattern: Pattern; builder: Builder }) {
  const [state, setState] = useState(pattern.states?.[0]?.id)
  const [device, setDevice] = useState<DeviceId>("desktop")
  const item = itemOf(pattern)
  const category = categories.find((each) => each.id === categoryOf(pattern))
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-12">
      <div className="lg:sticky lg:top-8 lg:self-start">
        <PatternList current={pattern.id} />
      </div>
      <section aria-labelledby="pattern-title" className="flex min-w-0 flex-col gap-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="text-[0.8125rem] font-medium text-muted-foreground">{category?.title}</p>
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="pattern-title" className="type-heading text-2xl leading-tight">
              {item.title}
            </h2>
            <KindBadge pattern={pattern} />
          </div>
          <p className="text-[0.9375rem] text-pretty text-muted-foreground">{item.description}</p>
        </div>
        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 text-sm sm:grid-cols-[auto_minmax(0,1fr)]">
          <dt className="text-muted-foreground">Install</dt>
          <dd>
            <code className="rounded-md border bg-muted px-2 py-1 font-mono text-[0.8125rem] break-all select-all">
              {SHADCN} add @hokusai/{pattern.id}
            </code>
          </dd>
          <dt className="text-muted-foreground">Built from</dt>
          <dd className="text-pretty">{partsOf(pattern).join(", ")}</dd>
        </dl>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {pattern.states ? (
            <ToggleGroup
              aria-label="State"
              value={state ? [state] : []}
              onValueChange={(value) => value[0] && setState(value[0])}
            >
              {pattern.states.map((each) => (
                <ToggleGroupItem key={each.id} value={each.id}>
                  {each.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          ) : (
            <span />
          )}
          <ToggleGroup
            aria-label="Width"
            value={[device]}
            onValueChange={(value) => value[0] && setDevice(value[0] as DeviceId)}
          >
            {(Object.keys(devices) as DeviceId[]).map((id) => {
              const Icon = deviceIcons[id]
              return (
                <ToggleGroupItem key={id} value={id}>
                  <Icon aria-hidden />
                  {devices[id].label}
                </ToggleGroupItem>
              )
            })}
          </ToggleGroup>
        </div>
        <PatternStage pattern={pattern} state={state} device={device} builder={builder} />
      </section>
    </div>
  )
}
