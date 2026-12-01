import { converter, parse, wcagContrast, type Color } from "culori"
import { describe, expect, it } from "vitest"

import {
  brandTokens,
  colorThemes,
  customTheme,
  recolor,
  themeNamed,
} from "../apps/showcase/src/themes.ts"
import { presets } from "../tokens/presets/index.ts"
import { colorTokens, contrastPairs, uiContrastPairs, type ColorToken } from "../tokens/schema.ts"

const toRgb = converter("rgb")
const toOklch = converter("oklch")

/** Composites a translucent colour over an opaque one, as the browser paints it. */
function over(top: Color, base: Color): Color {
  const a = toRgb(top)
  const b = toRgb(base)
  const alpha = a.alpha ?? 1
  const mix = (x: number, y: number) => x * alpha + y * (1 - alpha)
  return { mode: "rgb", r: mix(a.r, b.r), g: mix(a.g, b.g), b: mix(a.b, b.b) }
}

const color = (value: string) => {
  const parsed = parse(value)
  if (!parsed) throw new Error(`${value} does not parse`)
  return parsed
}

/** Hue distance in degrees, around the circle. */
const hueDistance = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180)

/** One sRGB channel as two hex digits. */
const channel = (value: number) =>
  Math.round(Math.min(1, Math.max(0, value)) * 255)
    .toString(16)
    .padStart(2, "0")

// Custom colours a visitor might pick: a sweep of hues plus the awkward ones.
const sweep = Array.from({ length: 24 }, (_, index) => {
  const hex = toRgb({ mode: "oklch", l: 0.6, c: 0.15, h: index * 15 })
  return `#${channel(hex.r)}${channel(hex.g)}${channel(hex.b)}`
})
const awkward = ["#ffff00", "#808080", "#000000", "#ffffff", "#00ffff", "#ff00ff", "#0000ff"]
const themes = [...colorThemes, ...[...sweep, ...awkward].map(customTheme)]

describe.each(presets.map((preset) => [preset.name, preset] as const))(
  "%s in colour themes",
  (_name, preset) => {
    it("is the preset as shipped without a theme", () => {
      expect(recolor(preset, undefined)).toEqual(preset)
    })

    it.each(themes.map((theme) => [theme.name, theme] as const))(
      "%s keeps every text pair at 4.5:1 and the ring and controls at 3:1",
      (_theme, theme) => {
        const themed = recolor(preset, theme)
        for (const mode of ["light", "dark"] as const) {
          const value = (name: ColorToken) => color(themed[mode][name])
          for (const [text, fill] of contrastPairs) {
            const ratio = wcagContrast(over(value(text), value(fill)), value(fill))
            expect(ratio, `${mode} ${text} on ${fill}`).toBeGreaterThanOrEqual(4.5)
          }
          for (const [part, fill] of uiContrastPairs) {
            const ratio = wcagContrast(over(value(part), value(fill)), value(fill))
            expect(ratio, `${mode} ${part} against ${fill}`).toBeGreaterThanOrEqual(3)
          }
        }
      },
    )

    it.each(themes.map((theme) => [theme.name, theme] as const))(
      "%s changes only the brand roles",
      (_theme, theme) => {
        const themed = recolor(preset, theme)
        expect(themed.shared).toEqual(preset.shared)
        expect(themed.components).toEqual(preset.components)
        expect(themed.fonts).toEqual(preset.fonts)
        for (const mode of ["light", "dark"] as const) {
          for (const name of colorTokens) {
            if ((brandTokens as readonly string[]).includes(name)) continue
            expect(themed[mode][name], `${mode} ${name}`).toBe(preset[mode][name])
          }
          for (const name of Object.keys(preset[mode]).filter((key) =>
            key.startsWith("elevation-"),
          )) {
            expect(themed[mode][name as ColorToken], `${mode} ${name}`).toBe(
              preset[mode][name as ColorToken],
            )
          }
        }
      },
    )

    it.each(colorThemes.map((theme) => [theme.name, theme] as const))(
      "%s shows its hue in the primary fill",
      (_theme, theme) => {
        const themed = recolor(preset, theme)
        for (const mode of ["light", "dark"] as const) {
          const primary = toOklch(color(themed[mode].primary))
          expect(hueDistance(primary.h ?? 0, theme.hue), `${mode} hue`).toBeLessThanOrEqual(3)
          // A chromatic theme must read as its colour, not a near-white or near-black tint.
          expect(primary.c, `${mode} chroma`).toBeGreaterThanOrEqual(Math.min(theme.chroma, 0.1))
        }
      },
    )
  },
)

describe("theme names", () => {
  it("finds curated themes and custom colours, and nothing else", () => {
    expect(themeNamed("blue")?.label).toBe("Blue")
    expect(themeNamed("3366ff")?.name).toBe("#3366ff")
    expect(themeNamed("#3366FF")?.name).toBe("#3366ff")
    expect(themeNamed(null)).toBeUndefined()
    expect(themeNamed("chartreuse")).toBeUndefined()
  })
})
