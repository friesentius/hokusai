import { DirectionProvider } from "@base-ui/react/direction-provider"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { Chart, type ChartRow, type ChartSeries } from "@/components/ui/chart"

import { styleFor } from "./support/applied.ts"

const sources = ["registry/hokusai/ui/chart.tsx"]

const runs: ChartRow[] = [
  { month: "Jan", offset: 182, digital: 64 },
  { month: "Feb", offset: 168, digital: 71 },
  { month: "Mar", offset: 204, digital: 78 },
]

const presses: ChartSeries[] = [
  { key: "offset", label: "Offset" },
  { key: "digital", label: "Digital" },
]

// jsdom lays nothing out; Recharts measures its box, so give every element one.
beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
    DOMRect.fromRect({ width: 640, height: 320 }),
  )
})

afterAll(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const plot = () => document.querySelector("[data-slot=chart-plot]")!
const barPath = () => plot().querySelector(".recharts-bar-rectangle path")!.getAttribute("d")!
const yTicks = () =>
  [...plot().querySelectorAll(".recharts-yAxis-tick-labels text")].map((each) => each.textContent)

describe("Chart", () => {
  it("is a figure its label names, holding every value in a table for assistive tech", () => {
    render(
      <Chart
        aria-label="Sheets printed a month"
        data={runs}
        index="month"
        indexLabel="Month"
        series={presses}
        valueFormatter={(value) => `${value}k`}
      />,
    )
    const figure = screen.getByRole("figure", { name: "Sheets printed a month" })
    const table = within(figure).getByRole("table", { name: "Sheets printed a month" })
    // Hidden with its caption, which lays out outside the table's own box.
    expect(table.parentElement).toHaveClass("sr-only")
    expect(table).not.toHaveClass("sr-only")
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((each) => each.textContent),
    ).toEqual(["Month", "Offset", "Digital"])
    const feb = within(table).getByRole("rowheader", { name: "Feb" }).closest("tr")!
    expect(
      within(feb)
        .getAllByRole("cell")
        .map((each) => each.textContent),
    ).toEqual(["168k", "71k"])
  })

  it("draws a line per series in the chart colours, in order", () => {
    render(<Chart aria-label="Runs" data={runs} index="month" series={presses} />)
    const lines = [...plot().querySelectorAll(".recharts-line")]
    expect(lines).toHaveLength(2)
    expect(lines[0]).toHaveClass("text-chart-1")
    expect(lines[1]).toHaveClass("text-chart-2")
    expect(lines[0]!.querySelector("path")).toHaveAttribute("stroke", "currentColor")
  })

  it("keeps a colour a series brings, and quiets a sixth series rather than reusing a colour", () => {
    const six = Array.from({ length: 6 }, (_, place) => ({
      key: `s${place}`,
      label: `Series ${place + 1}`,
    }))
    const { unmount } = render(
      <Chart
        aria-label="Runs"
        type="bar"
        data={[Object.fromEntries([["month", "Jan"], ...six.map((each) => [each.key, 3])])]}
        index="month"
        series={six}
      />,
    )
    const bars = [...plot().querySelectorAll(".recharts-bar")]
    expect(bars.map((bar) => bar.getAttribute("class")?.match(/text-[\w-]+/)?.[0])).toEqual([
      "text-chart-1",
      "text-chart-2",
      "text-chart-3",
      "text-chart-4",
      "text-chart-5",
      "text-muted-foreground",
    ])
    unmount()
    render(
      <Chart
        aria-label="Runs"
        data={runs}
        index="month"
        series={[{ key: "offset", label: "Offset", color: "var(--primary)" }]}
      />,
    )
    expect(plot().querySelector(".recharts-line path")).toHaveAttribute("stroke", "var(--primary)")
    expect(plot().querySelector(".recharts-line")).not.toHaveClass("text-chart-1")
  })

  it("names the series in a legend with two or more, and leaves it out for one", () => {
    const { rerender } = render(
      <Chart aria-label="Runs" data={runs} index="month" series={presses} />,
    )
    const legend = document.querySelector("[data-slot=chart-legend]")!
    expect([...legend.querySelectorAll("li")].map((each) => each.textContent)).toEqual([
      "Offset",
      "Digital",
    ])
    rerender(<Chart aria-label="Runs" data={runs} index="month" series={presses.slice(0, 1)} />)
    expect(document.querySelector("[data-slot=chart-legend]")).toBeNull()
  })

  it("steps the value axis in round numbers from zero, over the stacked total when stacked", () => {
    const { rerender } = render(
      <Chart aria-label="Runs" type="bar" data={runs} index="month" series={presses} />,
    )
    expect(yTicks()).toEqual(["0", "50", "100", "150", "200", "250"])
    rerender(
      <Chart aria-label="Runs" type="bar" stacked data={runs} index="month" series={presses} />,
    )
    expect(yTicks()).toEqual(["0", "100", "200", "300"])
  })

  it("leaves out a missing or non-finite value rather than stretching the axis to it", () => {
    render(
      <Chart
        aria-label="Runs"
        data={[
          { month: "Jan", offset: 120 },
          { month: "Feb", offset: Number.NaN },
          { month: "Mar", offset: Number.POSITIVE_INFINITY },
          { month: "Apr" },
        ]}
        index="month"
        series={[{ key: "offset", label: "Offset" }]}
      />,
    )
    expect(yTicks()).toEqual(["0", "25", "50", "75", "100", "125"])
  })

  it("rounds only the data end of each bar, and only the top segment of a stack", () => {
    // jsdom resolves no tokens; stand in for the browser resolving --chart-radius to 4px.
    const computed = window.getComputedStyle
    const spy = vi
      .spyOn(window, "getComputedStyle")
      .mockImplementation((element, pseudo) =>
        element.matches("[data-slot=chart] > span")
          ? ({ borderTopLeftRadius: "4px", transitionDuration: "0s" } as CSSStyleDeclaration)
          : computed(element, pseudo),
      )
    render(
      <Chart aria-label="Runs" type="bar" stacked data={runs} index="month" series={presses} />,
    )
    spy.mockRestore()
    expect(plot().closest("[data-slot=chart]")).toHaveAttribute("data-stacked")
    const [bottom, top] = [...plot().querySelectorAll(".recharts-bar")].map((bar) =>
      bar.querySelector(".recharts-bar-rectangle path")!.getAttribute("d")!,
    )
    expect(top).toMatch(/A\s*4,4/)
    expect(bottom).not.toMatch(/A/)
  })

  it("rounds the segment showing on top of a stack when the series above it is zero", () => {
    const computed = window.getComputedStyle
    const spy = vi
      .spyOn(window, "getComputedStyle")
      .mockImplementation((element, pseudo) =>
        element.matches("[data-slot=chart] > span")
          ? ({ borderTopLeftRadius: "4px", transitionDuration: "0s" } as CSSStyleDeclaration)
          : computed(element, pseudo),
      )
    const idle: ChartRow[] = [
      { month: "Jan", offset: 182, digital: 64 },
      { month: "Feb", offset: 168, digital: 0 },
    ]
    render(
      <Chart aria-label="Runs" type="bar" stacked data={idle} index="month" series={presses} />,
    )
    spy.mockRestore()
    const [offset, digital] = [...plot().querySelectorAll(".recharts-bar")].map((bar) =>
      [...bar.querySelectorAll(".recharts-bar-rectangle path")].map((path) =>
        path.getAttribute("d")!,
      ),
    )
    expect(offset![0]).not.toMatch(/A/)
    expect(offset![1]).toMatch(/A\s*4,4/)
    expect(digital![0]).toMatch(/A\s*4,4/)
  })

  it("shows its empty message in place of the plot while there are no rows", () => {
    render(
      <Chart
        aria-label="Reprints"
        data={[]}
        index="week"
        series={[{ key: "reprints", label: "Reprints" }]}
        empty="No reprints this quarter"
      />,
    )
    expect(screen.getByText("No reprints this quarter")).toBeInTheDocument()
    expect(plot().querySelector("svg")).toBeNull()
  })

  it("runs its axis from the right in a right-to-left layout, with the values on the right", () => {
    render(
      <DirectionProvider direction="rtl">
        <Chart aria-label="Runs" curve="linear" data={runs} index="month" series={presses} />
      </DirectionProvider>,
    )
    // The first point, January, is drawn first: at the right end of the line.
    const points = [
      ...plot()
        .querySelector(".recharts-line path")!
        .getAttribute("d")!
        .matchAll(/[ML]\s*([\d.]+)/g),
    ].map((match) => Number(match[1]))
    expect(points[0]).toBeGreaterThan(points.at(-1)!)
    const tick = plot().querySelector(".recharts-yAxis-tick-labels text")!
    expect(Number(tick.getAttribute("x"))).toBeGreaterThanOrEqual(points[0]!)
  })

  it("rounds bars and swatches by --chart-radius, and wears the tooltip's tokens", async () => {
    const style = await styleFor(sources)
    render(<Chart aria-label="Runs" data={runs} index="month" series={presses} />)
    const probe = document.querySelector("[data-slot=chart] > span")!
    expect(style(probe)["border-radius"]).toBe("var(--chart-radius, calc(var(--radius) * .5))")
    const swatch = document.querySelector("[data-slot=chart-swatch]")!
    expect(style(swatch)["border-radius"]).toBe(
      "calc(var(--chart-radius, calc(var(--radius) * .5)) * .5)",
    )
    expect(style(swatch)["background-color"]).toBe("var(--chart-1, var(--primary))")
  })

  it("re-reads the bar radius when the tokens change on an ancestor, as a preset switch does", () => {
    let radius = "4px"
    const computed = window.getComputedStyle
    const spy = vi
      .spyOn(window, "getComputedStyle")
      .mockImplementation((element, pseudo) =>
        element.matches("[data-slot=chart] > span")
          ? ({ borderTopLeftRadius: radius, transitionDuration: "0s" } as CSSStyleDeclaration)
          : computed(element, pseudo),
      )
    render(
      <div data-testid="preset">
        <Chart
          aria-label="Jobs"
          type="bar"
          data={runs}
          index="month"
          series={presses.slice(0, 1)}
        />
      </div>,
    )
    expect(barPath()).toMatch(/A\s*4,4/)
    radius = "0px"
    act(() => screen.getByTestId("preset").style.setProperty("--radius", "0rem"))
    return waitFor(() => expect(barPath()).not.toMatch(/A/)).finally(() => spy.mockRestore())
  })

  it("draws over twice the slow step on the enter curve, read off the tokens", async () => {
    const style = await styleFor(sources)
    render(<Chart aria-label="Runs" data={runs} index="month" series={presses} />)
    const probe = document.querySelector("[data-slot=chart] > span")!
    expect(style(probe)["transition-duration"]).toBe("var(--motion-slow)")
    expect(style(probe)["transition-timing-function"]).toBe("var(--motion-ease-enter)")
  })

  it("reads the bar elevation off --chart-bar-shadow, none when it is unset", async () => {
    const style = await styleFor(sources)
    render(<Chart aria-label="Runs" type="bar" data={runs} index="month" series={presses} />)
    const probe = document.querySelector("[data-slot=chart] > span")!
    expect(style(probe)["--tw-shadow"]).toBe("var(--chart-bar-shadow, none)")
  })
})

/** Renders a bar chart as if the browser resolved the bar elevation on the probe to `cast`. */
function renderCast(cast: string, props: { stacked?: boolean; type?: "bar" | "line" } = {}) {
  const computed = window.getComputedStyle
  const spy = vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) =>
    element.matches("[data-slot=chart] > span")
      ? ({
          borderTopLeftRadius: "0px",
          transitionDuration: "0s",
          boxShadow: cast,
        } as CSSStyleDeclaration)
      : computed(element, pseudo),
  )
  render(
    <Chart
      aria-label="Runs"
      type={props.type ?? "bar"}
      stacked={props.stacked}
      data={runs}
      index="month"
      series={presses}
    />,
  )
  spy.mockRestore()
  return document.querySelector("[data-slot=chart-plot] filter")
}

describe("Chart bar elevation", () => {
  /** What the browser resolves Ledger's control elevation to, behind Tailwind's empty layers. */
  const ledger =
    "rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, oklch(0.17 0 0) 2px 2px 0px 0px"

  it("casts nothing while the elevation is none, as in the presets that leave it unset", () => {
    expect(renderCast("none")).toBeNull()
    expect(
      document
        .querySelector<HTMLElement>(".recharts-wrapper")
        ?.style.getPropertyValue("--chart-bar-cast"),
    ).toBe("")
  })

  it("draws a hard elevation as the same offset in the same colour, under every bar at once", () => {
    const filter = renderCast(ledger)!
    expect(filter).not.toBeNull()
    expect(filter.getAttribute("filterUnits")).toBe("userSpaceOnUse")
    const offsets = filter.querySelectorAll("feOffset")
    expect(offsets).toHaveLength(1)
    expect(offsets[0]).toHaveAttribute("dx", "2")
    expect(offsets[0]).toHaveAttribute("dy", "2")
    expect(offsets[0]).toHaveAttribute("in", "SourceAlpha")
    expect(filter.querySelector("feGaussianBlur")).toBeNull()
    expect(filter.querySelector("feMorphology")).toBeNull()
    expect(filter.querySelector<SVGElement>("feFlood")!.style.floodColor).toBe("oklch(0.17 0 0)")
    // One filter for the layer that holds every series, so a series never casts on another.
    const wrapper = filter.closest<HTMLElement>(".recharts-wrapper")!
    expect(wrapper.style.getPropertyValue("--chart-bar-cast")).toBe(`url(#${filter.id})`)
    const last = [...filter.querySelectorAll("feMergeNode")].at(-1)!
    expect(last).toHaveAttribute("in", "SourceGraphic")
  })

  it("draws soft, spread and layered elevations as CSS does, the first layer on top", () => {
    const filter = renderCast(
      "rgba(0, 0, 0, 0.1) 0px 8px 20px -4px, rgba(0, 0, 0, 0.06) 0px 2px 6px 1px, rgba(0, 0, 0, 0.5) 0px 0px 0px 2px inset",
    )!
    const blurs = [...filter.querySelectorAll("feGaussianBlur")]
    expect(blurs.map((blur) => blur.getAttribute("stdDeviation"))).toEqual(["3", "10"])
    const spreads = [...filter.querySelectorAll("feMorphology")]
    expect(
      spreads.map((each) => [each.getAttribute("operator"), each.getAttribute("radius")]),
    ).toEqual([
      ["dilate", "1"],
      ["erode", "4"],
    ])
    // The inset layer falls inside the bars, so it draws nothing outside them.
    expect(filter.querySelectorAll("feFlood")).toHaveLength(2)
  })

  it("pares the parting line off a stacked column, so its cast meets the fill", () => {
    const filter = renderCast(ledger, { stacked: true })!
    const body = filter.querySelector("feMorphology")!
    expect(body).toHaveAttribute("in", "SourceAlpha")
    expect(body).toHaveAttribute("operator", "erode")
    expect(body).toHaveAttribute("radius", "2")
    expect(filter.querySelector("feOffset")).toHaveAttribute("in", body.getAttribute("result"))
    expect([...filter.querySelectorAll("feMergeNode")].at(-1)).not.toHaveAttribute(
      "in",
      "SourceGraphic",
    )
  })

  it("casts nothing from a line chart: only bars wear the elevation", () => {
    expect(renderCast(ledger, { type: "line" })).toBeNull()
  })
})
