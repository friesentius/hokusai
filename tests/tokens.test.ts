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
import { compileFor, components, fallbacksOf, parseCss, root } from "./support/tailwind.ts"

const squash = (value: string) => value.replace(/\s+/g, "")

/** The custom properties a component's CSS sets in its `@theme inline`, by name without `--`. */
function themeOf(source: string): Record<string, string> {
  const theme: Record<string, string> = {}
  parseCss(source).walkAtRules("theme", (rule) => {
    rule.each((node) => {
      if (node.type === "decl") theme[node.prop.slice(2)] = node.value
    })
  })
  return theme
}

/** The value of every declaration in CSS Tailwind compiled for the given files. */
async function emittedValues(files: readonly string[]): Promise<string[]> {
  const values: string[] = []
  parseCss(await compileFor(files)).walkDecls((decl) => void values.push(decl.value))
  return values
}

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

      it.each((["background", "card", "popover", "muted"] as const).map((fill) => [mode, fill]))(
        "%s: the control fallback, foreground at 55%%, against %s reaches 3:1",
        (_mode, fill) => {
          const fallback = { ...color("foreground"), alpha: 0.55 }
          const ratio = wcagContrast(over(fallback, color(fill)), color(fill))
          expect(ratio, `${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3)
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

  it("reads every token in the CSS the components and the showcase compile to", async () => {
    const values = await emittedValues([
      "registry/hokusai/ui/*.{ts,tsx}",
      "apps/showcase/src/**/*.tsx",
    ])
    for (const token of tokens) {
      const read = values.some((value) => new RegExp(`var\\(--${token.name}[,)]`).test(value))
      expect(read, `--${token.name} is never read`).toBe(true)
    }
  })

  it("maps a token shared by several components the same way in each", () => {
    const mappings = new Map<string, Map<string, string>>()
    for (const { css } of components) {
      if (!css) continue
      const theme = themeOf(readFileSync(path.join(root, css), "utf8"))
      for (const [name, value] of Object.entries(theme)) {
        const seen = mappings.get(name) ?? new Map<string, string>()
        seen.set(css, value)
        mappings.set(name, seen)
      }
    }
    for (const [name, seen] of mappings) {
      expect(new Set(seen.values()).size, `--${name} in ${[...seen.keys()].join(", ")}`).toBe(1)
    }
  })

  it("documents the fallback each component actually uses", async () => {
    const values = await emittedValues(["registry/hokusai/ui/*.{ts,tsx}"])
    for (const token of tokens.filter((entry) => entry.group === "component")) {
      const used = new Set(values.flatMap((value) => fallbacksOf(value, token.name)).map(squash))
      expect([...used], token.name).toEqual([squash(token.fallback ?? "")])
    }
  })
})

describe("typefaces", () => {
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

  it("loads every catalogue font in the showcase, so the builder can preview it", async () => {
    await import("../apps/showcase/src/fonts.ts")
    const faces: Array<{ family: string; weight: string }> = []
    for (const style of document.querySelectorAll("style")) {
      parseCss(style.textContent ?? "").walkAtRules("font-face", (face) => {
        const value = (prop: string) =>
          face.nodes?.find((node) => node.type === "decl" && node.prop === prop)
        const family = value("font-family")
        const weight = value("font-weight")
        faces.push({
          family: family?.type === "decl" ? family.value.replace(/["']/g, "") : "",
          weight: weight?.type === "decl" ? weight.value : "",
        })
      })
    }
    for (const entry of typefaces.filter((item) => item.font)) {
      const family = (entry.stack.split(",")[0] ?? "").replace(/["']/g, "").trim()
      const loaded = faces.filter((face) => face.family === family)
      expect(loaded.length, `${entry.label}: no @font-face for ${family}`).toBeGreaterThan(0)
      // Static families ship one file per weight; the catalogue names the weights it imports.
      for (const source of entry.font?.imports ?? []) {
        const weight = /\/(\d{3})\.css$/.exec(source)?.[1]
        if (weight)
          expect(
            loaded.map((face) => face.weight),
            source,
          ).toContain(weight)
      }
    }
  })
})
