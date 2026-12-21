// @vitest-environment node
import { converter, parse, wcagContrast, type Color } from "culori"
import { describe, expect, it } from "vitest"

import { contrastRatio, contrastShortfalls, parseColor } from "../packages/cli/lib/contrast.js"
import { buildCatalogue } from "../registry/catalogue.ts"
import { presets } from "../tokens/presets/index.ts"
import { colorTokens } from "../tokens/schema.ts"

const catalogue = buildCatalogue()
const toRgb = converter("rgb")

/** The ratio as culori measures it, the foreground composited over the fill first. */
function reference(foreground: string, fill: string): number {
  const top = toRgb(parse(foreground) as Color)
  const base = toRgb(parse(fill) as Color)
  const alpha = top.alpha ?? 1
  const mix = (x: number, y: number) => x * alpha + y * (1 - alpha)
  return wcagContrast(
    { mode: "rgb", r: mix(top.r, base.r), g: mix(top.g, base.g), b: mix(top.b, base.b) },
    base,
  )
}

describe("contrast", () => {
  it("measures every preset's colours as culori does", () => {
    for (const preset of presets) {
      for (const mode of ["light", "dark"] as const) {
        for (const foreground of colorTokens) {
          for (const fill of ["background", "card", "primary", "muted"] as const) {
            const ours = contrastRatio(preset[mode][foreground], preset[mode][fill])
            expect(ours, `${preset.name} ${mode} ${foreground} on ${fill}`).toBeCloseTo(
              reference(preset[mode][foreground], preset[mode][fill]),
              2,
            )
          }
        }
      }
    }
  })

  it("reads the colour notations a token value holds", () => {
    const notations = [
      "#fff",
      "#000000",
      "#5e81acff",
      "#5e81ac80",
      "#abc8",
      "rgb(94 129 172)",
      "rgb(94, 129, 172)",
      "rgba(94, 129, 172, 0.5)",
      "rgb(37% 50% 67% / 50%)",
      "hsl(213 32% 52%)",
      "hsl(213deg, 32%, 52%)",
      "hsla(213, 32%, 52%, 0.4)",
      "oklch(0.62 0.08 254)",
      "oklch(62% 0.08 254deg / 0.5)",
      "oklch(0.98 none none)",
      "oklab(0.62 -0.02 -0.07)",
      "white",
      "black",
    ]
    for (const value of notations) {
      expect(parseColor(value), value).toBeDefined()
      expect(contrastRatio(value, "#ffffff"), value).toBeCloseTo(reference(value, "#ffffff"), 2)
      expect(contrastRatio(value, "oklch(0.2 0.02 260)"), value).toBeCloseTo(
        reference(value, "oklch(0.2 0.02 260)"),
        2,
      )
    }
  })

  it("leaves what it cannot read as a colour unmeasured, and a fill that lets the page show through", () => {
    for (const value of [
      "var(--color-slate-50)",
      "color-mix(in oklch, red, blue)",
      "rebeccapurple",
      "rgb(1 2)",
      "#ggg",
    ]) {
      expect(parseColor(value), value).toBeUndefined()
      expect(contrastRatio(value, "#fff"), value).toBeUndefined()
    }
    expect(contrastRatio("#000", "rgb(255 255 255 / 0.5)")).toBeUndefined()
    expect(contrastRatio("#000", "transparent")).toBeUndefined()
  })

  it("names the pairs a palette falls short on, each against the ratio it needs", () => {
    const pairs = catalogue.contrast
    if (!pairs) throw new Error("the catalogue lists no contrast pairs")
    for (const preset of presets) {
      for (const mode of ["light", "dark"] as const) {
        expect(contrastShortfalls(preset[mode], pairs), `${preset.name} ${mode}`).toEqual([])
      }
    }
    const palette = {
      ...presets[0]?.light,
      // White on amber-600: the warning fill and text VendorIQ's themes use.
      warning: "#d97706",
      "warning-foreground": "#ffffff",
      ring: "#f4f4f5",
      // Not a literal colour: not measured.
      "primary-foreground": "var(--color-white)",
    }
    const short = contrastShortfalls(palette, pairs)
    expect(
      short.map(({ foreground, background, needed }) => [foreground, background, needed]),
    ).toEqual([
      ["warning-foreground", "warning", 4.5],
      ["ring", "background", 3],
      ["ring", "card", 3],
      ["ring", "popover", 3],
    ])
    expect(short[0]?.ratio).toBeCloseTo(3.19, 2)
  })
})
