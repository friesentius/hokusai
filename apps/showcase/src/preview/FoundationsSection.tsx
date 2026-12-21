import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { PlayIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

import { HOKUSAI } from "../../../../registry/release.ts"
import type { ColorToken } from "../../../../tokens/schema.ts"
import type { Builder } from "../builder.ts"
import { familyOf } from "../fonts.ts"
import { easingPoints } from "./easing.ts"
import { SectionHeading } from "./kit.tsx"

const swatches: Array<{ fill: ColorToken; text: ColorToken; label: string }> = [
  { fill: "background", text: "foreground", label: "background" },
  { fill: "card", text: "card-foreground", label: "card" },
  { fill: "popover", text: "popover-foreground", label: "popover" },
  { fill: "muted", text: "muted-foreground", label: "muted" },
  { fill: "primary", text: "primary-foreground", label: "primary" },
  { fill: "secondary", text: "secondary-foreground", label: "secondary" },
  { fill: "accent", text: "accent-foreground", label: "accent" },
  { fill: "destructive", text: "destructive-foreground", label: "destructive" },
  { fill: "success", text: "success-foreground", label: "success" },
  { fill: "warning", text: "warning-foreground", label: "warning" },
  { fill: "info", text: "info-foreground", label: "info" },
]

function Panel({
  title,
  children,
  className,
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="-mt-1 flex flex-col gap-5">{children}</CardContent>
    </Card>
  )
}

function ColourPanel() {
  return (
    <Panel title="Colour roles" className="lg:col-span-2">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {swatches.map(({ fill, text, label }) => (
          <div
            key={fill}
            className="flex h-20 flex-col justify-between rounded-lg border p-3"
            style={{ background: `var(--${fill})`, color: `var(--${text})` }}
          >
            <span className="text-lg leading-none font-medium">Aa</span>
            <span className="text-xs font-medium">{label}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-3 text-[0.8125rem]">
        {(
          [
            "border",
            "input",
            "control",
            "ring",
            "overlay",
            "chart-1",
            "chart-2",
            "chart-3",
            "chart-4",
            "chart-5",
          ] as const
        ).map((name) => (
          <span key={name} className="flex items-center gap-2 text-muted-foreground">
            <span
              aria-hidden
              className="size-4 rounded-sm border"
              style={{ background: `var(--${name})` }}
            />
            {name}
          </span>
        ))}
      </div>
    </Panel>
  )
}

function TypePanel({ builder }: { builder: Builder }) {
  const { shared } = builder.draft
  return (
    <Panel title="Type">
      <div className="flex flex-col gap-4">
        <p className="type-heading text-4xl leading-none">The great wave</p>
        <p className="type-heading text-2xl leading-tight">Off the coast of Kanagawa</p>
        <p className="text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">
          Thirty-six views, printed from woodblocks in Prussian blue. Every interface face, heading
          voice and code face here comes from the preset.
        </p>
        <code className="w-fit rounded-md bg-muted px-2 py-1 font-mono text-[0.8125rem]">
          {HOKUSAI} add button
        </code>
      </div>
      <dl className="mt-auto grid grid-cols-3 gap-3 border-t pt-4 text-[0.8125rem]">
        {[
          ["Interface", familyOf(shared["typeface-sans"])],
          ["Headings", familyOf(shared["typeface-heading"])],
          ["Code", familyOf(shared["typeface-mono"])],
        ].map(([term, value]) => (
          <div key={term} className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">{term}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}

function ShapePanel() {
  return (
    <Panel title="Elevation and radius">
      <div className="grid grid-cols-2 gap-4">
        {(["control", "raised", "overlay", "modal"] as const).map((role) => (
          <div
            key={role}
            className="flex h-16 items-end rounded-lg border bg-card p-3 text-xs font-medium text-card-foreground"
            style={{ boxShadow: `var(--elevation-${role})` }}
          >
            shadow-{role}
          </div>
        ))}
      </div>
      <div className="flex items-end gap-3 border-t pt-5">
        {(
          [
            ["sm", 0.6],
            ["md", 0.8],
            ["lg", 1],
            ["xl", 1.4],
            ["2xl", 1.8],
          ] as const
        ).map(([step, factor]) => (
          <div key={step} className="flex flex-1 flex-col items-center gap-2">
            <div
              className="aspect-square w-full border-2 border-foreground/70 bg-muted"
              style={{ borderRadius: `calc(var(--radius) * ${factor})` }}
            />
            <span className="text-xs text-muted-foreground">{step}</span>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function Curve({ label, value }: { label: string; value: string }) {
  const points = easingPoints(value)
  const width = 120
  const height = 72
  const pad = 8
  const top = Math.max(1, ...points.map(([, y]) => y))
  const bottom = Math.min(0, ...points.map(([, y]) => y))
  const path = points
    .map(([x, y], index) => {
      const px = pad + x * (width - pad * 2)
      const py = height - pad - ((y - bottom) / (top - bottom)) * (height - pad * 2)
      return `${index === 0 ? "M" : "L"}${px.toFixed(1)} ${py.toFixed(1)}`
    })
    .join(" ")
  return (
    <figure className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${label} curve`}
        className="w-full rounded-md border bg-muted/60"
      >
        <path
          d={path}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      <figcaption className="text-xs text-muted-foreground">{label}</figcaption>
    </figure>
  )
}

/** Mounts with data-starting-style, then removes it, so the motion utility plays its entrance. */
function Entering({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    element.setAttribute("data-starting-style", "")
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => element.removeAttribute("data-starting-style"))
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

function MotionPanel({ builder }: { builder: Builder }) {
  const { shared } = builder.draft
  const [run, setRun] = useState(0)
  return (
    <Panel title="Motion" className="lg:col-span-2">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="flex flex-col gap-5">
          <dl className="grid grid-cols-3 gap-3 text-[0.8125rem]">
            {(
              [
                ["Fast", shared["motion-fast"]],
                ["Base", shared["motion-base"]],
                ["Slow", shared["motion-slow"]],
              ] as const
            ).map(([term, value]) => (
              <div key={term} className="flex flex-col gap-0.5">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="font-mono font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="grid grid-cols-3 gap-3">
            <Curve label="Enter" value={shared["motion-ease-enter"]} />
            <Curve label="Exit" value={shared["motion-ease-exit"]} />
            <Curve label="Standard" value={shared["motion-ease-standard"]} />
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div key={run} className="grid grid-cols-3 gap-3">
            {(
              [
                ["motion-pop", "Pop"],
                ["motion-rise", "Rise"],
                ["motion-fade", "Fade"],
              ] as const
            ).map(([utility, label]) => (
              <Entering
                key={utility}
                className={cn(
                  "flex h-24 flex-col justify-end rounded-lg border bg-popover p-3 text-popover-foreground shadow-overlay",
                  utility,
                )}
              >
                <span className="text-[0.8125rem] font-medium">{label}</span>
                <span className="font-mono text-[0.6875rem] text-muted-foreground">{utility}</span>
              </Entering>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={() => setRun((value) => value + 1)}>
              <PlayIcon aria-hidden />
              Replay entrances
            </Button>
            <Button variant="secondary">Press and hold</Button>
          </div>
          <p className="text-[0.8125rem] text-pretty text-muted-foreground">
            Reduced motion keeps the fades and drops the travel: no scale, no rise, no press squash.
            Try it from the Motion section of the panel.
          </p>
        </div>
      </div>
    </Panel>
  )
}

export function FoundationsSection({ builder }: { builder: Builder }) {
  return (
    <section aria-labelledby="foundations">
      <SectionHeading id="foundations" eyebrow="Foundations" title="The tokens underneath">
        Colour roles, type, elevation, radius and motion. Change any of them in the panel and
        everything above follows.
      </SectionHeading>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ColourPanel />
        <TypePanel builder={builder} />
        <ShapePanel />
        <MotionPanel builder={builder} />
      </div>
    </section>
  )
}
