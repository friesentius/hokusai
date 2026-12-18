/**
 * Turns a preset into the forms it ships in: its token values, an exported
 * preset file and a plain stylesheet. Shared by the registry build and the
 * showcase export, so an exported preset installs exactly like a shipped one.
 */
import type { Preset } from "./preset.ts"
import { colorTokens, componentTokens, elevationTokens } from "./schema.ts"

export type CssObject = { [key: string]: string | CssObject }

const AUTHOR = "Hokusai (https://github.com/friesentius/hokusai)"

export interface PresetCss {
  dependencies: string[]
  cssVars: { light: Record<string, string>; dark: Record<string, string> }
  css: CssObject
}

/** Colours go to cssVars (light and dark); everything else to plain :root and .dark rules. */
export function presetCss(preset: Preset): PresetCss {
  const pick = (mode: "light" | "dark") =>
    Object.fromEntries(colorTokens.map((name) => [name, preset[mode][name]]))

  const root: CssObject = {}
  for (const [name, value] of Object.entries(preset.shared)) root[`--${name}`] = value
  for (const name of elevationTokens) root[`--${name}`] = preset.light[name]
  // Every component token is written, so switching presets never leaves one behind.
  // "initial" is the guaranteed-invalid value, so the component uses its fallback.
  for (const name of componentTokens) root[`--${name}`] = preset.components[name] ?? "initial"

  const dark: CssObject = {}
  for (const name of elevationTokens) dark[`--${name}`] = preset.dark[name]

  const imports: CssObject = {}
  for (const font of preset.fonts) {
    for (const entry of font.imports) imports[`@import "${entry}"`] = {}
  }

  return {
    dependencies: preset.fonts.map((font) => font.package),
    cssVars: { light: pick("light"), dark: pick("dark") },
    css: { ...imports, ":root": root, ".dark": dark },
  }
}

/**
 * An exported preset file: a `registry:theme` item, colours in cssVars and every other token in
 * css, that `npx hokusai-ui refresh --preset ./preset-<name>.json` moves a project to.
 */
export function presetThemeItem(preset: Preset) {
  const values = presetCss(preset)
  return {
    name: `preset-${preset.name}`,
    type: "registry:theme",
    title: `${preset.label} preset`,
    description: preset.description,
    author: AUTHOR,
    dependencies: values.dependencies,
    files: [],
    cssVars: values.cssVars,
    css: values.css,
  }
}

export interface PresetFontSetup {
  /** The npm command that installs the font packages. */
  install: string
  /** The @import lines that register the font faces, with where they belong. */
  imports: string
}

/**
 * What a project needs before the preset's typefaces load, or null when it uses
 * only system stacks. CSS only allows @import before other rules, so the
 * imports are kept apart from the stylesheet.
 */
export function presetFontSetup(preset: Preset): PresetFontSetup | null {
  if (preset.fonts.length === 0) return null
  const lines = [
    '/* Put these at the top of your stylesheet, right after @import "tailwindcss". */',
  ]
  for (const font of preset.fonts) {
    for (const entry of font.imports) lines.push(`@import "${entry}";`)
  }
  return {
    install: `npm install ${preset.fonts.map((font) => font.package).join(" ")}`,
    imports: `${lines.join("\n")}\n`,
  }
}

/** The preset's :root and .dark blocks, to paste over those of a project. */
export function presetStylesheet(preset: Preset): string {
  const values = presetCss(preset)
  const lines: string[] = [`/* Hokusai preset: ${preset.label}. ${preset.description} */`]
  const block = (selector: string, vars: Record<string, string | CssObject>) => {
    lines.push("", `${selector} {`)
    for (const [name, value] of Object.entries(vars)) {
      if (typeof value === "string")
        lines.push(`  ${name.startsWith("--") ? name : `--${name}`}: ${value};`)
    }
    lines.push("}")
  }
  block(":root", { ...values.cssVars.light, ...(values.css[":root"] as CssObject) })
  block(".dark", { ...values.cssVars.dark, ...(values.css[".dark"] as CssObject) })
  return `${lines.join("\n")}\n`
}
