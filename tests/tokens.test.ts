import { readFileSync } from "node:fs"
import path from "node:path"

import { converter, parse, wcagContrast, type Color } from "culori"
import { describe, expect, it } from "vitest"

import { fontsFor, typeface, typefaces } from "../tokens/fonts.ts"
import { presets } from "../tokens/presets/index.ts"
import {
  colorTokens,
  contrastPairs,
  sharedTokens,
  tokens,
  uiContrastPairs,
  type ColorToken,
} from "../tokens/schema.ts"
import { cssToRegistry } from "../scripts/lib/css-to-registry.ts"

const root = path.resolve(import.meta.dirname, "..")
const read = (file: string) => readFileSync(path.join(root, file), "utf8")
const componentCss = ["button", "input", "dialog"].map((name) => `registry/hokusai/ui/${name}.css`)
const allCss = ["registry/hokusai/styles/hokusai.css", ...componentCss].map(read).join("\n")

const toRgb = converter("rgb")

/** Composites a translucent colour over an opaque one, as the browser paints it. */
function over(top: Color, base: Color): Color {
  const a = toRgb(top)
  const b = toRgb(base)
  const alpha = a.alpha ?? 1
  const mix = (x: number, y: number) => x * alpha + y * (1 - alpha)
  return { mode: "rgb", r: mix(a.r, b.r), g: mix(a.g, b.g), b: mix(a.b, b.b) }
}

describe.each(presets.map((preset) => [preset.name, preset] as const))(
  "preset %s",
  (_name, preset) => {
    it("sets a non-empty value for every token", () => {
      for (const mode of ["light", "dark"] as const) {
        for (const [name, value] of Object.entries(preset[mode])) {
          expect(value.trim(), `${mode} ${name}`).not.toBe("")
        }
      }
      for (const name of sharedTokens) expect(preset.shared[name].trim(), name).not.toBe("")
    })

    it("uses colours the browser can parse", () => {
      for (const mode of ["light", "dark"] as const) {
        for (const name of colorTokens) {
          expect(parse(preset[mode][name]), `${mode} ${name}: ${preset[mode][name]}`).toBeDefined()
        }
      }
    })

    for (const mode of ["light", "dark"] as const) {
      const color = (name: ColorToken) => {
        const parsed = parse(preset[mode][name])
        if (!parsed) throw new Error(`${name} does not parse`)
        return parsed
      }

      it.each(contrastPairs.map(([text, fill]) => [mode, text, fill] as const))(
        "%s: %s on %s reaches 4.5:1",
        (_mode, text, fill) => {
          const ratio = wcagContrast(over(color(text), color(fill)), color(fill))
          expect(ratio, `${text} on ${fill} is ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5)
        },
      )

      it.each(uiContrastPairs.map(([part, fill]) => [mode, part, fill] as const))(
        "%s: %s against %s reaches 3:1",
        (_mode, part, fill) => {
          const ratio = wcagContrast(over(color(part), color(fill)), color(fill))
          expect(ratio, `${part} against ${fill} is ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(
            3,
          )
        },
      )
    }
  },
)

describe("token contract", () => {
  it("names every preset after a registry-safe identifier", () => {
    for (const preset of presets) expect(preset.name).toMatch(/^[a-z][a-z-]*$/)
  })

  it("uses every token somewhere in the token layer or a component", () => {
    // --spacing is Tailwind's own spacing unit: every spacing utility reads it.
    for (const token of tokens.filter((entry) => entry.name !== "spacing")) {
      expect(allCss, `--${token.name} is never read`).toContain(`var(--${token.name}`)
    }
  })

  it("documents the fallback each component actually uses", () => {
    const theme = Object.assign(
      {},
      ...componentCss.map((file) => cssToRegistry(read(file), file).theme),
    ) as Record<string, string>
    const fallbacks = Object.values(theme).join("\n")
    for (const token of tokens.filter((entry) => entry.group === "component")) {
      expect(fallbacks, token.name).toContain(`var(--${token.name}, ${token.fallback})`)
    }
  })
})

describe("typefaces", () => {
  const showcaseFonts = read("apps/showcase/src/fonts.ts")

  it("draws every preset typeface from the catalogue", () => {
    for (const preset of presets) {
      for (const role of ["typeface-sans", "typeface-heading", "typeface-mono"] as const) {
        expect(() => typeface(preset.shared[role]), `${preset.name} ${role}`).not.toThrow()
      }
    }
  })

  it("derives each preset's font packages from its typefaces", () => {
    const ember = presets.find((preset) => preset.name === "ember")
    expect(ember?.fonts.map((font) => font.package)).toEqual([
      "@fontsource-variable/instrument-sans",
      "@fontsource-variable/fraunces",
      "@fontsource-variable/jetbrains-mono",
    ])
  })

  it("lists each package once and skips system stacks", () => {
    const geist = typeface('"Geist Variable", ui-sans-serif, system-ui, sans-serif').stack
    const system = typeface("ui-serif, Georgia, serif").stack
    expect(fontsFor([geist, system, geist]).map((font) => font.package)).toEqual([
      "@fontsource-variable/geist",
    ])
  })

  it("loads every catalogue font in the showcase, so the builder can preview it", () => {
    for (const entry of typefaces) {
      for (const source of entry.font?.imports ?? []) {
        expect(showcaseFonts, entry.label).toContain(`import "${source}"`)
      }
    }
  })
})
