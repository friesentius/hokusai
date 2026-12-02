import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

import { appliedFor, styleFor } from "./support/applied.ts"
import { compileFor, contextOf, parseCss, utilityDeclarations } from "./support/tailwind.ts"

const sources = ["registry/hokusai/ui/progress.tsx"]

/** The animations the progress classes emit, with the contexts they apply in. */
async function animations() {
  const css = parseCss(await compileFor(sources))
  return utilityDeclarations(css)
    .filter((decl) => decl.prop === "animation")
    .map((decl) => ({ value: decl.value, context: contextOf(decl).join(" ") }))
}

const indicator = () => document.querySelector("[data-slot=progress-indicator]")!
const track = () => document.querySelector("[data-slot=progress-track]")!

describe("Progress", () => {
  it("is a progressbar named by its label, with the value as a percentage", () => {
    render(
      <Progress value={40}>
        <ProgressLabel>Proof 4 as PDF</ProgressLabel>
        <ProgressValue />
      </Progress>,
    )
    const bar = screen.getByRole("progressbar", { name: "Proof 4 as PDF" })
    expect(bar).toHaveAttribute("aria-valuenow", "40")
    expect(bar).toHaveAttribute("aria-valuemin", "0")
    expect(bar).toHaveAttribute("aria-valuemax", "100")
    expect(bar).toHaveAttribute("data-slot", "progress")
    expect(document.querySelector("[data-slot=progress-value]")).toHaveTextContent("40%")
    expect(indicator()).toHaveStyle({ width: "40%" })
    expect(bar).toHaveAttribute("data-progressing")
  })

  it("says the value its own way from ProgressValue's children, against any max", () => {
    render(
      <Progress value={1632} max={2400}>
        <ProgressLabel>Sheets printed</ProgressLabel>
        <ProgressValue>{(_, value) => `${value} of 2400`}</ProgressValue>
      </Progress>,
    )
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1632")
    expect(screen.getByText("1632 of 2400")).toHaveAttribute("data-slot", "progress-value")
    expect(indicator()).toHaveStyle({ width: "68%" })
  })

  it("can be named with aria-label when it has no label row", () => {
    render(<Progress value={25} aria-label="Uploading photographs" className="custom" />)
    const bar = screen.getByRole("progressbar", { name: "Uploading photographs" })
    expect(bar).toHaveClass("custom", "grid")
  })

  it("marks a finished task complete", () => {
    render(<Progress value={100} aria-label="Export" />)
    expect(screen.getByRole("progressbar")).toHaveAttribute("data-complete")
    expect(indicator()).toHaveAttribute("data-complete")
  })

  it("grows the bar from the inline start at the slow duration", async () => {
    const applied = await appliedFor(sources)
    render(<Progress value={40} aria-label="Export" />)
    expect(applied(indicator())).toEqual(
      expect.arrayContaining([
        ["position", "absolute"],
        ["inset-inline-start", "calc(var(--spacing) * 0)"],
        ["transition-property", "width"],
        ["transition-duration", "var(--motion-slow)"],
        ["transition-timing-function", "var(--motion-ease-standard)"],
        ["background-color", "var(--primary)"],
      ]),
    )
  })

  it("rounds the track and the bar with --progress-radius and outlines them in control", async () => {
    const style = await styleFor(sources)
    render(<Progress value={40} aria-label="Export" />)
    for (const element of [track(), indicator()]) {
      expect(style(element)["border-radius"]).toBe(
        "var(--progress-radius, calc(var(--radius) * 9999))",
      )
      expect(style(element)["--tw-ring-color"]).toContain("var(--control")
    }
    expect(style(track())["background-color"]).toBe("var(--muted)")
    expect(style(track()).overflow).toBe("hidden")
  })

  it("is indeterminate without a value: no aria-valuenow, and a bar that sweeps across", async () => {
    render(
      <Progress value={null}>
        <ProgressLabel>Preparing proof 5</ProgressLabel>
      </Progress>,
    )
    const bar = screen.getByRole("progressbar", { name: "Preparing proof 5" })
    expect(bar).not.toHaveAttribute("aria-valuenow")
    expect(indicator()).toHaveAttribute("data-indeterminate")
    expect(indicator().getAttribute("style") ?? "").not.toContain("width")

    const sweep = (await animations()).filter(({ value }) =>
      value.startsWith("hokusai-progress-sweep "),
    )
    expect(sweep).toEqual([
      {
        value:
          "hokusai-progress-sweep calc(var(--motion-slow) * 5) var(--motion-ease-standard) infinite",
        context: expect.not.stringMatching(/reduced/),
      },
    ])
  })

  it("fades the whole track in place instead under reduced motion, from the OS or a subtree", async () => {
    const fades = (await animations()).filter(({ value }) =>
      value.startsWith("hokusai-progress-fade "),
    )
    expect(fades.map(({ context }) => context)).toEqual([
      expect.stringContaining('data-motion="reduced"'),
      expect.stringContaining("prefers-reduced-motion: reduce"),
    ])
    for (const { context } of fades) expect(context).toContain("[data-indeterminate]")

    const style = await styleFor(sources)
    render(
      <div data-motion="reduced">
        <Progress value={40} aria-label="Export" />
      </div>,
    )
    expect(style(indicator())["transition-property"]).toBe("none")
  })
})
