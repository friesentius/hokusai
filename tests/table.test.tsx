import { act, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  type TableDensity,
  type TableSort,
} from "@/components/ui/table"

import { appliedFor, pressedFor, styleFor } from "./support/applied.ts"

const sources = [
  "registry/hokusai/ui/table.tsx",
  "registry/hokusai/ui/card.tsx",
  "registry/hokusai/ui/card-variants.ts",
]

const stocks = [
  { name: "Munken Pure", weight: 120 },
  { name: "Arena Natural", weight: 90 },
  { name: "Magno Gloss", weight: 170 },
]

function Stocks({ density }: { density?: TableDensity }) {
  const [sort, setSort] = useState<TableSort>("none")
  const sorted =
    sort === "none"
      ? stocks
      : stocks.toSorted((a, b) => (a.weight - b.weight) * (sort === "ascending" ? 1 : -1))
  return (
    <Table density={density}>
      <TableCaption>Paper in the press room</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Stock</TableHead>
          <TableHead
            sort={sort}
            onSort={() => setSort(sort === "ascending" ? "descending" : "ascending")}
          >
            Weight
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((stock) => (
          <TableRow key={stock.name}>
            <TableCell>{stock.name}</TableCell>
            <TableCell>{stock.weight} gsm</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell>3 stocks</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

const names = () =>
  within(screen.getAllByRole("rowgroup")[1]!)
    .getAllByRole("row")
    .map((row) => within(row).getAllByRole("cell")[0]!.textContent)

describe("Table", () => {
  it("renders a native table named by its caption, with column headings", () => {
    render(<Stocks />)
    const table = screen.getByRole("table", { name: "Paper in the press room" })
    expect(table).toHaveAttribute("data-slot", "table")
    const headings = screen.getAllByRole("columnheader")
    expect(headings.map((heading) => heading.textContent)).toEqual(["Stock", "Weight"])
    for (const heading of headings) expect(heading).toHaveAttribute("scope", "col")
    expect(screen.getAllByRole("row")).toHaveLength(5)
  })

  it("makes a heading with onSort a sort button and says the order with aria-sort", async () => {
    render(<Stocks />)
    const stock = screen.getByRole("columnheader", { name: "Stock" })
    expect(stock).not.toHaveAttribute("aria-sort")
    expect(within(stock).queryByRole("button")).not.toBeInTheDocument()

    const weight = screen.getByRole("columnheader", { name: "Weight" })
    const button = within(weight).getByRole("button", { name: "Weight" })
    expect(weight).toHaveAttribute("aria-sort", "none")
    expect(button).toHaveAttribute("type", "button")

    await userEvent.click(button)
    expect(weight).toHaveAttribute("aria-sort", "ascending")
    expect(names()).toEqual(["Arena Natural", "Munken Pure", "Magno Gloss"])

    button.focus()
    await userEvent.keyboard("{Enter}")
    expect(weight).toHaveAttribute("aria-sort", "descending")
    expect(names()).toEqual(["Magno Gloss", "Munken Pure", "Arena Natural"])

    await userEvent.keyboard(" ")
    expect(weight).toHaveAttribute("aria-sort", "ascending")
  })

  it("turns the arrow over for a descending column and dims the unsorted mark", async () => {
    const style = await styleFor(sources)
    const { rerender } = render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead sort="descending" onSort={() => {}}>
              Weight
            </TableHead>
            <TableHead sort="none" onSort={() => {}}>
              Stock
            </TableHead>
          </TableRow>
        </TableHeader>
      </Table>,
    )
    const [descending, unsorted] = document.querySelectorAll("[data-slot=table-sort-icon]")
    expect(style(descending!).rotate).toBe("180deg")
    expect(style(descending!)["transition-duration"]).toBe("var(--motion-fast)")
    expect(style(unsorted!).opacity).toBe(".6")

    rerender(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead sort="ascending" onSort={() => {}}>
              Weight
            </TableHead>
          </TableRow>
        </TableHeader>
      </Table>,
    )
    const ascending = document.querySelector("[data-slot=table-sort-icon]")!
    expect(style(ascending).rotate).toBeUndefined()
  })

  it("rings the sort button on keyboard focus and tints it on hover", async () => {
    const style = await styleFor(sources)
    render(<Stocks />)
    const button = screen.getByRole("button", { name: "Weight" })
    expect(style(button, ":focus-visible").outline).toContain("var(--ring)")
    expect(style(button, ":hover")["background-color"]).toBe("var(--accent)")
    expect(style(button)["border-radius"]).toContain("var(--button-radius")
  })

  it("leads with the arrow in an end-aligned column, so the label lines up with the figures", async () => {
    const style = await styleFor(sources)
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead onSort={() => {}}>Stock</TableHead>
            <TableHead className="text-end" onSort={() => {}}>
              Weight
            </TableHead>
          </TableRow>
        </TableHeader>
      </Table>,
    )
    expect(style(screen.getByRole("button", { name: "Stock" }))["flex-direction"]).toBeUndefined()
    expect(style(screen.getByRole("button", { name: "Weight" }))["flex-direction"]).toBe(
      "row-reverse",
    )
  })

  it("presses the sort button like a button", async () => {
    const pressed = await pressedFor(sources)
    render(<Stocks />)
    const button = screen.getByRole("button", { name: "Weight" })
    button.setAttribute("data-active", "")
    expect(pressed(button)).toEqual(
      expect.arrayContaining([
        ["scale", "var(--motion-press-scale)"],
        ["translate", "var(--motion-press-offset) var(--motion-press-offset)"],
      ]),
    )
  })

  it("sizes rows from --table-row-height, comfortable unless density says dense", async () => {
    const style = await styleFor(sources)
    const { rerender } = render(<Stocks />)
    const cell = screen.getByRole("cell", { name: "Munken Pure" })
    const heading = screen.getByRole("columnheader", { name: "Stock" })
    expect(style(cell).height).toBe("var(--table-row-height, calc(var(--spacing) * 12))")
    expect(style(heading).height).toContain("var(--table-row-height, calc(var(--spacing) * 12))")
    expect(style(screen.getByRole("table"))["--table-row-height"]).toBeUndefined()

    rerender(<Stocks density="dense" />)
    expect(screen.getByRole("table")).toHaveAttribute("data-density", "dense")
    expect(style(screen.getByRole("table"))["--table-row-height"]).toBe("calc(var(--spacing) * 9)")

    rerender(<Stocks density="comfortable" />)
    expect(style(screen.getByRole("table"))["--table-row-height"]).toBe("calc(var(--spacing) * 12)")
  })

  it("keeps a selected row tinted and tints rows on hover", async () => {
    const style = await styleFor(sources)
    render(
      <Table aria-label="Runs">
        <TableBody>
          <TableRow selected>
            <TableCell>
              <Checkbox aria-label="Select Autumn catalogue" checked />
            </TableCell>
            <TableCell>Autumn catalogue</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>
              <Checkbox aria-label="Select Coastal atlas" />
            </TableCell>
            <TableCell>Coastal atlas</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )
    const [selected, other] = screen.getAllByRole("row")
    expect(selected).toHaveAttribute("data-selected")
    expect(other).not.toHaveAttribute("data-selected")
    expect(style(selected!)["background-color"]).toBe("var(--muted)")
    expect(style(other!)["background-color"]).toBeUndefined()
    expect(style(other!, ":hover")["background-color"]).toContain("var(--muted)")
    // The checkbox column shrinks to the box.
    const box = screen.getByRole("checkbox", { name: "Select Coastal atlas" }).closest("td")!
    expect(style(box).width).toBe("1px")
  })

  it("lines cells up with a card's padding inside a card", async () => {
    const style = await styleFor(sources)
    render(
      <Card>
        <Table aria-label="Runs">
          <TableBody>
            <TableRow>
              <TableCell>First</TableCell>
              <TableCell>Middle</TableCell>
              <TableCell>Last</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>,
    )
    const padding = (name: string) => style(screen.getByRole("cell", { name }))
    expect(padding("First")["padding-inline-start"]).toBe("calc(var(--spacing) * 6)")
    expect(padding("Last")["padding-inline-end"]).toBe("calc(var(--spacing) * 6)")
    expect(padding("Middle")["padding-inline"]).toBe("calc(var(--spacing) * 3)")
  })

  it("clips its rows to the card's corners at the top or foot of a card", async () => {
    const style = await styleFor(sources)
    render(
      <Card>
        <Table aria-label="Runs" />
      </Card>,
    )
    const container = screen.getByRole("table").parentElement!
    expect(style(container)["border-top-left-radius"]).toContain("var(--card-radius")
    expect(style(container)["border-bottom-right-radius"]).toContain("var(--card-radius")
  })

  it("aligns headings to the inline start, so they follow the direction", async () => {
    const style = await styleFor(sources)
    render(<Stocks />)
    expect(style(screen.getByRole("columnheader", { name: "Stock" }))["text-align"]).toBe("start")
  })

  it("passes className to the table and containerClassName to its container", () => {
    render(<Table aria-label="Runs" className="custom" containerClassName="outer" />)
    const table = screen.getByRole("table", { name: "Runs" })
    expect(table).toHaveClass("custom", "w-full")
    expect(table.parentElement).toHaveAttribute("data-slot", "table-container")
    expect(table.parentElement).toHaveClass("outer", "overflow-x-auto")
  })
})

describe("Table on a narrow screen", () => {
  let resize: (() => void) | undefined

  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resize = callback
        }
        observe() {}
        disconnect() {}
      },
    )
  })

  afterEach(() => vi.unstubAllGlobals())

  function overflow(container: HTMLElement, scrollWidth: number) {
    Object.defineProperty(container, "scrollWidth", { configurable: true, value: scrollWidth })
    Object.defineProperty(container, "clientWidth", { configurable: true, value: 320 })
    act(() => resize?.())
  }

  it("scrolls sideways, and while it does the keyboard reaches it as a named region", async () => {
    const style = await styleFor(sources)
    render(<Table aria-label="Print runs" />)
    const container = screen.getByRole("table").parentElement!
    expect(style(container)["overflow-x"]).toBe("auto")
    expect(container).not.toHaveAttribute("tabindex")
    expect(screen.queryByRole("region")).not.toBeInTheDocument()

    overflow(container, 640)
    expect(container).toHaveAttribute("tabindex", "0")
    expect(screen.getByRole("region", { name: "Print runs" })).toBe(container)
    expect(style(container, ":focus-visible").outline).toContain("var(--ring)")
    await userEvent.tab()
    expect(container).toHaveFocus()

    overflow(container, 320)
    expect(container).not.toHaveAttribute("tabindex")
    expect(screen.queryByRole("region")).not.toBeInTheDocument()
  })

  it("is not a landmark when the table has no name", () => {
    render(<Table />)
    const container = screen.getByRole("table").parentElement!
    overflow(container, 640)
    expect(container).toHaveAttribute("tabindex", "0")
    expect(container).not.toHaveAttribute("role")
  })
})

/** The translates rows were given, as the glide set them before letting them go. */
async function glidesWhile(change: () => Promise<void>) {
  const seen: string[] = []
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      const match = /translate:\s*([^;]+)/.exec(record.oldValue ?? "")
      if (match?.[1]) seen.push(`${(record.target as HTMLElement).textContent}: ${match[1]}`)
    }
  })
  observer.observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ["style"],
    attributeOldValue: true,
  })
  await change()
  await new Promise((resolve) => setTimeout(resolve))
  observer.disconnect()
  return [...new Set(seen)]
}

const sortByCopies = () => userEvent.click(screen.getByRole("button", { name: "Copies" }))

describe("Table re-sort glide", () => {
  const runs = [
    { name: "Autumn catalogue", copies: 2400 },
    { name: "Coastal atlas", copies: 800 },
    { name: "Spring lookbook", copies: 1500 },
  ]

  function Runs({
    sortMotion,
    filter = false,
  }: {
    sortMotion?: "instant" | "animated"
    filter?: boolean
  }) {
    const [sort, setSort] = useState<TableSort>("none")
    const [chosen, setChosen] = useState<ReadonlySet<string>>(() => new Set(["Coastal atlas"]))
    const shown = filter ? runs.filter((run) => run.copies > 1000) : runs
    const rows =
      sort === "none"
        ? shown
        : shown.toSorted((a, b) => (a.copies - b.copies) * (sort === "ascending" ? 1 : -1))
    return (
      <Table aria-label="Runs" sortMotion={sortMotion}>
        <TableHeader>
          <TableRow>
            <TableHead>Run</TableHead>
            <TableHead
              sort={sort}
              onSort={() => setSort(sort === "ascending" ? "descending" : "ascending")}
            >
              Copies
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((run) => (
            <TableRow key={run.name} selected={chosen.has(run.name)}>
              <TableCell>
                <Checkbox
                  aria-label={`Select ${run.name}`}
                  checked={chosen.has(run.name)}
                  onCheckedChange={(checked) =>
                    setChosen((current) => {
                      const next = new Set(current)
                      if (checked) next.add(run.name)
                      else next.delete(run.name)
                      return next
                    })
                  }
                />
                {run.name}
              </TableCell>
              <TableCell>{run.copies}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )
  }

  // jsdom has no layout: each row sits `pitch` px (40 unless a test changes it) below the one before it.
  const offsetTop = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetTop")
  let pitch = 40
  beforeEach(() => {
    pitch = 40
    Object.defineProperty(HTMLTableRowElement.prototype, "offsetTop", {
      configurable: true,
      get(this: HTMLTableRowElement) {
        return [...(this.parentElement?.children ?? [])].indexOf(this) * pitch
      },
    })
  })
  afterEach(() => {
    delete (HTMLTableRowElement.prototype as { offsetTop?: number }).offsetTop
    if (offsetTop) Object.defineProperty(HTMLElement.prototype, "offsetTop", offsetTop)
  })

  it("glides each moved row from where it was when sortMotion is animated", async () => {
    render(<Runs sortMotion="animated" />)
    const seen = await glidesWhile(sortByCopies)
    // Ascending: Coastal atlas (was 2nd) first, Spring lookbook (3rd) second, Autumn catalogue (1st) last.
    expect(seen.toSorted()).toEqual([
      "Autumn catalogue2400: 0px -80px",
      "Coastal atlas800: 0px 40px",
      "Spring lookbook1500: 0px 40px",
    ])
    for (const row of screen.getAllByRole("row")) expect(row.style.translate).toBe("")
  })

  it("glides from where rows are at the sort, after their height changed without a render", async () => {
    render(<Runs sortMotion="animated" />)
    // As when a narrower window wraps a cell's text: rows grow to 64px with no React update.
    pitch = 64
    const seen = await glidesWhile(sortByCopies)
    expect(seen.toSorted()).toEqual([
      "Autumn catalogue2400: 0px -128px",
      "Coastal atlas800: 0px 64px",
      "Spring lookbook1500: 0px 64px",
    ])
  })

  it("re-orders instantly by default, with sortMotion instant, and under reduced motion", async () => {
    const { unmount } = render(<Runs />)
    expect(await glidesWhile(sortByCopies)).toEqual([])
    unmount()
    const instant = render(<Runs sortMotion="instant" />)
    expect(await glidesWhile(sortByCopies)).toEqual([])
    instant.unmount()
    render(
      <div data-motion="reduced">
        <Runs sortMotion="animated" />
      </div>,
    )
    expect(await glidesWhile(sortByCopies)).toEqual([])
  })

  it("follows --table-sort-motion when the table does not say", async () => {
    render(
      <div style={{ "--table-sort-motion": "1" } as React.CSSProperties}>
        <Runs />
      </div>,
    )
    expect(await glidesWhile(sortByCopies)).toHaveLength(3)
  })

  it("lets rows a filter adds or removes appear in place", async () => {
    const { rerender } = render(<Runs sortMotion="animated" />)
    const seen = await glidesWhile(async () => rerender(<Runs sortMotion="animated" filter />))
    expect(seen).toEqual([])
  })

  it("keeps selection, focus and the keyboard as they are while rows glide", async () => {
    render(<Runs sortMotion="animated" />)
    const button = screen.getByRole("button", { name: "Copies" })
    button.focus()
    await userEvent.keyboard("{Enter}")
    expect(button).toHaveFocus()
    expect(screen.getByRole("columnheader", { name: "Copies" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    )
    const atlas = screen.getByRole("checkbox", { name: "Select Coastal atlas" })
    expect(atlas).toBeChecked()
    expect(atlas.closest("tr")).toHaveAttribute("data-selected")
    expect(screen.getAllByRole("row")[1]).toBe(atlas.closest("tr"))
    await userEvent.keyboard(" ")
    expect(screen.getAllByRole("row")[1]).toHaveTextContent("Autumn catalogue")
  })

  it("times the glide from the base duration, scaled by --table-sort-motion", async () => {
    const applied = await appliedFor(sources)
    render(<Runs />)
    const row = Object.fromEntries(
      applied(screen.getAllByRole("row")[1]!).map(([prop, value]) => [
        prop,
        value?.replace(/\s+/g, ""),
      ]),
    )
    expect(row["transition-property"]).toBe("background-color,translate")
    expect(row["transition-duration"]).toBe(
      "var(--motion-fast),calc(var(--motion-base)*var(--table-sort-motion,0))",
    )
    const table = screen.getByRole("table")
    table.setAttribute("data-sort-motion", "animated")
    expect(applied(table)).toEqual(expect.arrayContaining([["--table-sort-motion", "1"]]))
  })
})
