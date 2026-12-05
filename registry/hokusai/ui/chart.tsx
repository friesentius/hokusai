"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Rectangle,
  Tooltip,
  XAxis,
  YAxis,
  type BarShapeProps,
  type EasingInput,
  type TooltipContentProps,
} from "recharts"

import { cn } from "@/lib/utils"

/** One series: the key its values sit under in each row, and the name a reader sees. */
type ChartSeries = {
  key: string
  label: string
  /** Any CSS colour. Unset, series take the chart colours in order: chart-1, chart-2 and on. */
  color?: string
}

type ChartRow = Record<string, unknown>

type ChartProps = Omit<React.ComponentProps<"figure">, "children" | "className"> & {
  className?: string
  /** Line for change over time, area for a total over time, bar to compare amounts. */
  type?: "line" | "area" | "bar"
  /** One row per point along the axis, holding the index value and a value per series. */
  data: ChartRow[]
  /** The key of each row's place along the axis: a month, a day, a name. */
  index: string
  /** What the index is, for the data table assistive tech reads. Defaults to the key. */
  indexLabel?: string
  series: ChartSeries[]
  /** Stacks areas or bars into one total per index. */
  stacked?: boolean
  /** How a line or area runs between points. */
  curve?: "smooth" | "linear" | "step"
  /** Horizontal grid lines. On by default. */
  grid?: boolean
  /** A legend above the plot. On by default with two or more series; one series needs none. */
  legend?: boolean
  /** Formats values on the axis, in the tooltip and in the data table. */
  valueFormatter?: (value: number) => string
  /** Formats index values on the axis, in the tooltip and in the data table. */
  indexFormatter?: (value: string) => string
  /** Shown in place of the plot while there are no rows. */
  empty?: React.ReactNode
}

type Tone = { text: string; fill: string; bg: string }

type ResolvedSeries = ChartSeries & {
  /** The classes that colour it, unless it brings its own colour. */
  tone?: Tone
}

/** Chart colours, taken in order. Written out so Tailwind finds each class. */
const tones = [
  { text: "text-chart-1", fill: "fill-chart-1", bg: "bg-chart-1" },
  { text: "text-chart-2", fill: "fill-chart-2", bg: "bg-chart-2" },
  { text: "text-chart-3", fill: "fill-chart-3", bg: "bg-chart-3" },
  { text: "text-chart-4", fill: "fill-chart-4", bg: "bg-chart-4" },
  { text: "text-chart-5", fill: "fill-chart-5", bg: "bg-chart-5" },
] as const satisfies readonly Tone[]

/** Past the five chart colours a series goes quiet rather than reusing one: fold the rest into "Other". */
const quiet = {
  text: "text-muted-foreground",
  fill: "fill-muted-foreground",
  bg: "bg-muted-foreground",
}

function toneOf(series: ChartSeries, place: number): Tone | undefined {
  if (series.color) return undefined
  return tones[place] ?? quiet
}

const curves = { smooth: "monotone", linear: "linear", step: "step" } as const

type Motion = {
  active: boolean
  /** Milliseconds a series takes to draw in or move to new values. */
  draw: number
  /** Milliseconds the tooltip takes to follow the pointer. */
  follow: number
  easing: string
  /** Bar corners, in pixels: the chart radius, resolved. */
  radius: number
  /** What the bars cast, as the browser resolved the bar elevation: a CSS box-shadow list, or "none". */
  cast: string
}

/** Fast out, soft landing: what Recharts eases by when the preset's curve is one it cannot replay. */
const decelerate = "cubic-bezier(0.22, 1, 0.36, 1)"

const still: Motion = {
  active: false,
  draw: 0,
  follow: 0,
  easing: decelerate,
  radius: 0,
  cast: "none",
}

function prefersReducedMotion(host: Element) {
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true ||
    host.closest('[data-motion="reduced"]') !== null
  )
}

const seconds = (value: string) => {
  const first = value.split(",")[0]?.trim() ?? ""
  const number = Number.parseFloat(first)
  if (Number.isNaN(number)) return Number.NaN
  return first.endsWith("ms") ? number : number * 1000
}

/**
 * Reads the motion, radius and bar elevation tokens as the browser resolved them on the
 * probe, so a preset, the builder or an override on any ancestor reaches
 * the chart, which draws in script rather than in CSS.
 */
function readMotion(probe: HTMLElement, fast: HTMLElement): Motion {
  const style = getComputedStyle(probe)
  const radius = Number.parseFloat(style.borderTopLeftRadius) || 0
  const cast = style.boxShadow || "none"
  const slow = seconds(style.transitionDuration)
  const follow = seconds(getComputedStyle(fast).transitionDuration)
  if (prefersReducedMotion(probe) || !(slow > 0)) return { ...still, radius, cast }
  // Recharts replays cubic-bezier() curves; a spring sampled as linear() falls back to a deceleration.
  const easing = style.transitionTimingFunction.startsWith("cubic-bezier(")
    ? style.transitionTimingFunction
    : decelerate
  // A chart draws its whole extent, so it takes twice the slow step a panel takes to slide.
  return { active: true, draw: slow * 2, follow: follow > 0 ? follow : 0, easing, radius, cast }
}

const sameMotion = (a: Motion | null, b: Motion) =>
  a !== null &&
  a.active === b.active &&
  a.draw === b.draw &&
  a.follow === b.follow &&
  a.easing === b.easing &&
  a.radius === b.radius &&
  a.cast === b.cast

/** Whether a stacked segment ends its column: no later segment in the row stacks the same way. */
function dataEnd(row: ChartRow, key: string, later: string[]): boolean {
  const value = row[key]
  if (typeof value !== "number" || !Number.isFinite(value) || value === 0) return false
  return !later.some((other) => {
    const next = row[other]
    return typeof next === "number" && Number.isFinite(next) && Math.sign(next) === Math.sign(value)
  })
}

/** Draws a bar with its data end rounded; the baseline end, and a segment under another, stay square. */
const barShape =
  (r: number, stacked: boolean, key: string, later: string[]) => (props: BarShapeProps) => (
    <Rectangle
      {...props}
      radius={!stacked || dataEnd(props.payload as ChartRow, key, later) ? [r, r, 0, 0] : 0}
    />
  )

/** The width, in pixels, of the line of the surface stacked segments part by. */
const parting = 2

/** One layer of a cast: its colour, offset, softness and spread, in pixels. */
type Cast = { color: string; x: number; y: number; blur: number; spread: number }

/** Splits a list at the commas or spaces outside any parentheses. */
function splitTop(value: string, separator: "," | " "): string[] {
  const parts: string[] = []
  let depth = 0
  let part = ""
  for (const character of value) {
    if (character === "(") depth += 1
    if (character === ")") depth -= 1
    if (depth === 0 && (separator === " " ? /\s/.test(character) : character === separator)) {
      if (part.trim()) parts.push(part.trim())
      part = ""
    } else part += character
  }
  if (part.trim()) parts.push(part.trim())
  return parts
}

/**
 * The outer layers of a resolved box-shadow list, in paint order, last layer first. Layers
 * with no offset, softness or spread lie wholly under the bar, so they draw nothing and
 * are left out, as are inset layers, which fall inside the bar.
 */
function castLayers(value: string): Cast[] {
  if (!value || value === "none") return []
  return splitTop(value, ",")
    .flatMap((layer): Cast[] => {
      const words = splitTop(layer, " ")
      if (words.includes("inset")) return []
      const lengths = words.filter((word) => /^-?[\d.]+(?:px)?$/.test(word)).map(Number.parseFloat)
      const color = words.find((word) => !/^-?[\d.]+(?:px)?$/.test(word)) ?? "currentColor"
      const [x = 0, y = 0, blur = 0, spread = 0] = lengths
      if (x === 0 && y === 0 && blur === 0 && spread === 0) return []
      return [{ color, x, y, blur, spread }]
    })
    .toReversed()
}

/**
 * The bar elevation as an SVG filter, layer for layer: each layer is the bars' outline grown
 * by its spread, moved by its offset, softened by half its blur, as CSS draws it, and
 * flooded with its colour; the bars paint on top. The region spans the whole plot, so a
 * tiny bar's cast is never clipped to the bar.
 *
 * Stacked segments part by a line of the surface drawn centred on their edges, so it also
 * rings each column, half outside the fill and half over its edge: `pare` trims the whole
 * ring off, and the cast meets the fill, as it meets a card's edge, while the lines between
 * segments stay.
 */
function BarCast({ id, layers, pare }: { id: string; layers: Cast[]; pare: number }) {
  const body = pare > 0 ? `${id}-body` : "SourceAlpha"
  return (
    <defs>
      <filter
        id={id}
        filterUnits="userSpaceOnUse"
        x="-10%"
        y="-10%"
        width="120%"
        height="120%"
        colorInterpolationFilters="sRGB"
      >
        {pare > 0 && <feMorphology in="SourceAlpha" operator="erode" radius={pare} result={body} />}
        {layers.map((layer, place) => {
          const name = (step: string) => `${id}-${step}-${place}`
          return (
            <React.Fragment key={place}>
              {layer.spread !== 0 && (
                <feMorphology
                  in={body}
                  operator={layer.spread > 0 ? "dilate" : "erode"}
                  radius={Math.abs(layer.spread)}
                  result={name("spread")}
                />
              )}
              <feOffset
                in={layer.spread !== 0 ? name("spread") : body}
                dx={layer.x}
                dy={layer.y}
                result={name("moved")}
              />
              {layer.blur > 0 && (
                <feGaussianBlur
                  in={name("moved")}
                  stdDeviation={layer.blur / 2}
                  result={name("soft")}
                />
              )}
              <feFlood style={{ floodColor: layer.color }} result={name("colour")} />
              <feComposite
                in={name("colour")}
                in2={layer.blur > 0 ? name("soft") : name("moved")}
                operator="in"
                result={name("layer")}
              />
            </React.Fragment>
          )
        })}
        {pare > 0 && (
          <feComposite in="SourceGraphic" in2={body} operator="in" result={`${id}-bars`} />
        )}
        <feMerge>
          {layers.map((_, place) => (
            <feMergeNode key={place} in={`${id}-layer-${place}`} />
          ))}
          <feMergeNode in={pare > 0 ? `${id}-bars` : "SourceGraphic"} />
        </feMerge>
      </filter>
    </defs>
  )
}

/**
 * Round steps for the value axis: the finest of 1, 2, 2.5 and 5 times a power
 * of ten that spans the values in at most five steps, from zero or below.
 */
function valueTicks(data: ChartRow[], keys: string[], stacked: boolean): number[] {
  let low = 0
  let high = 0
  for (const row of data) {
    const values = keys
      .map((key) => row[key])
      .filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    if (stacked) {
      high = Math.max(
        high,
        values.filter((value) => value > 0).reduce((sum, value) => sum + value, 0),
      )
      low = Math.min(
        low,
        values.filter((value) => value < 0).reduce((sum, value) => sum + value, 0),
      )
    } else {
      high = Math.max(high, ...values)
      low = Math.min(low, ...values)
    }
  }
  if (high === low) high = low + 1
  let power = 10 ** Math.floor(Math.log10((high - low) / 10))
  for (;;) {
    for (const factor of [1, 2, 2.5, 5]) {
      const step = factor * power
      const from = Math.floor(low / step) * step
      const to = Math.ceil(high / step) * step
      if ((to - from) / step <= 5) {
        return Array.from({ length: Math.round((to - from) / step) + 1 }, (_, place) =>
          Number((from + place * step).toPrecision(12)),
        )
      }
    }
    power *= 10
  }
}

const defaultValueFormatter = (value: number) => new Intl.NumberFormat().format(value)
const defaultIndexFormatter = (value: string) => value

/**
 * A small chart that wears the preset: line, area or bar, on Recharts. Series
 * take the chart colours in order (chart-1 to chart-5), never by rank, so a
 * series keeps its colour when another is filtered out; past five, fold the
 * rest into "Other". Axis labels, grid lines and the tooltip use the text,
 * line and popover tokens, and the tooltip follows the pointer or, once the
 * plot has focus, the Left and Right arrow keys.
 *
 * Series draw in over twice the slow motion step, on the enter curve, and
 * move to new values the same way; under reduced motion they appear at
 * once. In a right-to-left layout the axis runs from the right. A visually
 * hidden table holds every value, so a chart is never colour or shape alone:
 * name the chart with `aria-label`, which also captions the table.
 */
function Chart({
  className,
  type = "line",
  data,
  index,
  indexLabel,
  series,
  stacked = false,
  curve = "smooth",
  grid = true,
  legend = series.length > 1,
  valueFormatter = defaultValueFormatter,
  indexFormatter = defaultIndexFormatter,
  empty = "No data yet",
  ...props
}: ChartProps) {
  const rtl = useDirection() === "rtl"
  const probe = React.useRef<HTMLSpanElement>(null)
  const fastProbe = React.useRef<HTMLSpanElement>(null)
  const [motion, setMotion] = React.useState<Motion | null>(null)

  // Read the tokens now, and again whenever they may have changed: a preset, a builder
  // edit or a reduced-motion switch on any ancestor, or the reader's own setting. Read
  // only once, a chart kept the corners and timing of whatever preset it first drew in.
  React.useLayoutEffect(() => {
    const host = probe.current
    const fast = fastProbe.current
    if (!host || !fast) return
    const read = () => {
      const next = readMotion(host, fast)
      setMotion((current) => (sameMotion(current, next) ? current : next))
    }
    read()
    const observer = new MutationObserver(read)
    for (let node = host.parentElement; node; node = node.parentElement) {
      observer.observe(node, {
        attributes: true,
        attributeFilter: ["style", "class", "data-motion"],
      })
    }
    const query = window.matchMedia?.("(prefers-reduced-motion: reduce)")
    query?.addEventListener("change", read)
    return () => {
      observer.disconnect()
      query?.removeEventListener("change", read)
    }
  }, [])

  const resolved: ResolvedSeries[] = series.map((each, place) => ({
    ...each,
    tone: toneOf(each, place),
  }))

  const label = props["aria-label"]

  return (
    <figure
      data-slot="chart"
      data-type={type}
      data-stacked={stacked ? "" : undefined}
      className={cn(
        "relative flex h-72 w-full min-w-0 flex-col gap-3 text-xs text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    >
      <span
        ref={probe}
        aria-hidden
        className="pointer-events-none absolute size-0 rounded-chart-bar opacity-0 shadow-chart-bar transition-[opacity] duration-slow ease-enter"
      />
      <span
        ref={fastProbe}
        aria-hidden
        className="pointer-events-none absolute size-0 opacity-0 transition-[opacity] duration-fast"
      />
      {legend && data.length > 0 && <ChartLegend type={type} series={resolved} />}
      <div
        data-slot="chart-plot"
        className={cn(
          "relative min-h-0 flex-1",
          // Recharts paints its axes, grid and cursor in fixed greys; the tokens win over them.
          "[&_.recharts-cartesian-axis-tick-value]:fill-muted-foreground",
          "[&_.recharts-cartesian-grid_line]:stroke-border",
          "[&_.recharts-tooltip-cursor]:fill-muted [&_.recharts-tooltip-cursor]:stroke-border",
          // Focused, the arrow keys walk the tooltip along the axis.
          "[&_.recharts-surface]:rounded-chart-bar [&_.recharts-surface]:focus-ring",
          // The plot mirrors by its axes; its labels keep their own anchors, so they stay off the plot.
          "[&_.recharts-surface]:[direction:ltr]",
          // Stacked segments part by a line of the surface the chart sits on, `parting` wide.
          "in-data-stacked:[&_.recharts-bar-rectangle_path]:stroke-background in-data-stacked:[&_.recharts-bar-rectangle_path]:stroke-2",
          "in-data-[slot=card]:in-data-stacked:[&_.recharts-bar-rectangle_path]:stroke-card",
          // The bars cast the bar elevation together, from the layer that holds every series.
          "[&_g:has(>.recharts-bar)]:[filter:var(--chart-bar-cast)]",
        )}
      >
        {data.length === 0 ? (
          <div
            data-slot="chart-empty"
            className="flex h-full items-center justify-center rounded-chart-empty border border-dashed text-sm"
          >
            {empty}
          </div>
        ) : (
          motion && (
            <ChartContext value={{ type, series: resolved, valueFormatter, indexFormatter }}>
              <Plot
                type={type}
                data={data}
                index={index}
                series={resolved}
                stacked={stacked}
                curve={curve}
                grid={grid}
                motion={motion}
                rtl={rtl}
                label={label}
              />
            </ChartContext>
          )
        )}
      </div>
      <ChartTable
        caption={label}
        data={data}
        index={index}
        indexLabel={indexLabel ?? index}
        series={resolved}
        valueFormatter={valueFormatter}
        indexFormatter={indexFormatter}
      />
    </figure>
  )
}

type ChartContextValue = {
  type: NonNullable<ChartProps["type"]>
  series: ResolvedSeries[]
  valueFormatter: (value: number) => string
  indexFormatter: (value: string) => string
}

const ChartContext = React.createContext<ChartContextValue | null>(null)

/** The dot under the pointer, ringed by the surface the chart sits on so it stands off the line. */
const activeDot = (series: ResolvedSeries) => ({
  r: 4,
  strokeWidth: 2,
  fill: series.color ?? "currentColor",
  className: cn("stroke-background in-data-[slot=card]:stroke-card", series.tone?.fill),
})

type PlotProps = {
  type: NonNullable<ChartProps["type"]>
  data: ChartRow[]
  index: string
  series: ResolvedSeries[]
  stacked: boolean
  curve: NonNullable<ChartProps["curve"]>
  grid: boolean
  motion: Motion
  rtl: boolean
  label?: string
}

function Plot({ type, data, index, series, stacked, curve, grid, motion, rtl, label }: PlotProps) {
  const context = React.use(ChartContext)!
  const id = `chart${React.useId().replaceAll(/[^\w-]/g, "")}`
  const animation = {
    isAnimationActive: motion.active,
    animationDuration: motion.draw,
    animationEasing: motion.easing as EasingInput,
  }
  const ticks = valueTicks(
    data,
    series.map((each) => each.key),
    stacked && type !== "line",
  )
  const shared = {
    data,
    responsive: true,
    style: { width: "100%", height: "100%" },
    margin: rtl
      ? { top: 8, right: 0, bottom: 0, left: 4 }
      : { top: 8, right: 4, bottom: 0, left: 0 },
    title: label,
  }
  const axes = (
    <>
      {grid && <CartesianGrid vertical={false} />}
      <XAxis
        dataKey={index}
        reversed={rtl}
        tickLine={false}
        axisLine={false}
        tickMargin={8}
        minTickGap={16}
        // Labels that do not fit skip at an even step from the first, never at uneven gaps;
        // a line or area stops short of the ends, so the first and last labels fit whole.
        interval="equidistantPreserveStart"
        padding={type === "bar" ? undefined : { left: 16, right: 16 }}
        tickFormatter={(value) => context.indexFormatter(String(value))}
      />
      <YAxis
        orientation={rtl ? "right" : "left"}
        width="auto"
        type="number"
        domain={[ticks[0]!, ticks.at(-1)!]}
        ticks={ticks}
        interval={0}
        tickLine={false}
        axisLine={false}
        tickMargin={4}
        tickFormatter={(value: number) => context.valueFormatter(value)}
      />
      <Tooltip
        content={ChartTooltipContent}
        cursor={type === "bar" ? { strokeWidth: 0 } : { strokeWidth: 1 }}
        isAnimationActive={motion.active}
        animationDuration={motion.follow}
        animationEasing={motion.easing as EasingInput}
      />
    </>
  )
  const stackId = stacked ? "total" : undefined

  if (type === "bar") {
    const r = motion.radius
    const layers = castLayers(motion.cast)
    return (
      <BarChart
        {...shared}
        barGap={2}
        barCategoryGap="24%"
        stackOffset={stacked ? "sign" : undefined}
        style={
          layers.length > 0
            ? ({ ...shared.style, "--chart-bar-cast": `url(#${id}-cast)` } as React.CSSProperties)
            : shared.style
        }
      >
        {layers.length > 0 && (
          <BarCast id={`${id}-cast`} layers={layers} pare={stacked ? parting : 0} />
        )}
        {axes}
        {series.map((each, place) => {
          // Data ends round; the end on the baseline stays square, as does a segment under another.
          const later = series.slice(place + 1).map((other) => other.key)
          return (
            <Bar
              key={each.key}
              dataKey={each.key}
              name={each.label}
              stackId={stackId}
              fill={each.color ?? "currentColor"}
              className={each.tone?.text}
              shape={barShape(r, stacked, each.key, later)}
              maxBarSize={48}
              {...animation}
            />
          )
        })}
      </BarChart>
    )
  }

  if (type === "area") {
    return (
      <AreaChart {...shared}>
        {axes}
        {/* Unstacked areas overlap, so each fades toward the baseline and the lines stay clear. */}
        {!stacked && (
          <defs>
            {series.map((each, place) => (
              <linearGradient key={each.key} id={`${id}-${place}`} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={each.color ?? "currentColor"}
                  stopOpacity={0.24}
                  className={each.tone?.text}
                />
                <stop
                  offset="100%"
                  stopColor={each.color ?? "currentColor"}
                  stopOpacity={0.02}
                  className={each.tone?.text}
                />
              </linearGradient>
            ))}
          </defs>
        )}
        {series.map((each, place) => (
          <Area
            key={each.key}
            dataKey={each.key}
            name={each.label}
            type={curves[curve]}
            stackId={stackId}
            stroke={each.color ?? "currentColor"}
            strokeWidth={2}
            fill={stacked ? (each.color ?? "currentColor") : `url(#${id}-${place})`}
            fillOpacity={stacked ? 0.32 : 1}
            className={each.tone?.text}
            activeDot={activeDot(each)}
            {...animation}
          />
        ))}
      </AreaChart>
    )
  }

  return (
    <LineChart {...shared}>
      {axes}
      {series.map((each) => (
        <Line
          key={each.key}
          dataKey={each.key}
          name={each.label}
          type={curves[curve]}
          stroke={each.color ?? "currentColor"}
          strokeWidth={2}
          dot={false}
          className={each.tone?.text}
          activeDot={activeDot(each)}
          {...animation}
        />
      ))}
    </LineChart>
  )
}

/** A series' colour as a small mark: a short stroke for a line, a block for an area or bar. */
function Swatch({ series, type }: { series: ResolvedSeries; type: ChartContextValue["type"] }) {
  return (
    <span
      aria-hidden
      data-slot="chart-swatch"
      className={cn(
        "shrink-0 rounded-chart-swatch",
        type === "line" ? "h-0.5 w-3" : "size-2.5",
        series.tone?.bg,
      )}
      style={series.color ? { background: series.color } : undefined}
    />
  )
}

/** The series named in order above the plot, each beside its colour. */
function ChartLegend({
  series,
  type,
}: {
  series: ResolvedSeries[]
  type: ChartContextValue["type"]
}) {
  return (
    <ul data-slot="chart-legend" className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {series.map((each) => (
        <li key={each.key} className="flex items-center gap-1.5">
          <Swatch series={each} type={type} />
          <span className="text-foreground">{each.label}</span>
        </li>
      ))}
    </ul>
  )
}

/** The tooltip: the index value, then each series' value beside its colour. */
function ChartTooltipContent({ active, payload, label }: TooltipContentProps) {
  const context = React.use(ChartContext)
  if (!context || !active || !payload?.length) return null
  return (
    <div
      data-slot="chart-tooltip"
      className="grid min-w-36 gap-1.5 rounded-tooltip border bg-popover px-2.5 py-2 text-xs text-popover-foreground shadow-popover"
    >
      <p className="font-medium">{context.indexFormatter(String(label))}</p>
      <ul className="grid gap-1">
        {context.series.map((each) => {
          const entry = payload.find((item) => item.dataKey === each.key)
          if (!entry || typeof entry.value !== "number") return null
          return (
            <li key={each.key} className="flex items-center gap-2">
              <Swatch series={each} type={context.type} />
              <span className="text-muted-foreground">{each.label}</span>
              <span className="ms-auto ps-3 font-medium tabular-nums">
                {context.valueFormatter(entry.value)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

type ChartTableProps = {
  caption?: string
  data: ChartRow[]
  index: string
  indexLabel: string
  series: ResolvedSeries[]
  valueFormatter: (value: number) => string
  indexFormatter: (value: string) => string
}

/** Every value as a table, for assistive tech: a chart is never shape and colour alone. */
function ChartTable({
  caption,
  data,
  index,
  indexLabel,
  series,
  valueFormatter,
  indexFormatter,
}: ChartTableProps) {
  return (
    // Hidden by a wrapper: a caption lays out outside its table's box, so hiding only the
    // table leaves the caption painted over the chart in some browsers.
    <div className="sr-only">
      <table data-slot="chart-table">
        {caption && <caption>{caption}</caption>}
        <thead>
          <tr>
            <th scope="col">{indexLabel}</th>
            {series.map((each) => (
              <th key={each.key} scope="col">
                {each.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, place) => (
            <tr key={place}>
              <th scope="row">{indexFormatter(String(row[index]))}</th>
              {series.map((each) => {
                const value = row[each.key]
                return (
                  <td key={each.key}>{typeof value === "number" ? valueFormatter(value) : ""}</td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export { Chart, type ChartProps, type ChartRow, type ChartSeries }
