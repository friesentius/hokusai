import { fontsFor } from "./fonts.ts"
import type { ComponentToken, ModeToken, SharedToken } from "./schema.ts"

export interface PresetFont {
  /** npm package that ships the font files, e.g. "@fontsource-variable/geist". */
  package: string
  /** CSS imports that register the font faces, e.g. ["@fontsource-variable/geist"]. */
  imports: string[]
}

export interface Preset {
  /** Registry-safe identifier: lowercase letters and dashes. */
  name: string
  label: string
  /** One line on the character of the preset. */
  description: string
  /** Font packages for the three typefaces, derived by definePreset. */
  fonts: PresetFont[]
  light: Record<ModeToken, string>
  dark: Record<ModeToken, string>
  shared: Record<SharedToken, string>
  /** Optional component token values; unset ones fall back to the global tokens. */
  components: Partial<Record<ComponentToken, string>>
}

export type Mode = "light" | "dark"

/** A preset's font packages follow from its three typeface stacks (see tokens/fonts.ts). */
export function definePreset(preset: Omit<Preset, "fonts">): Preset {
  const { shared } = preset
  return {
    ...preset,
    fonts: fontsFor([shared["typeface-sans"], shared["typeface-heading"], shared["typeface-mono"]]),
  }
}

/** Every token of a preset for one mode, as CSS custom property names and values. */
export function presetVariables(preset: Preset, mode: Mode): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const [name, value] of Object.entries(preset[mode])) vars[`--${name}`] = value
  for (const [name, value] of Object.entries(preset.shared)) vars[`--${name}`] = value
  for (const [name, value] of Object.entries(preset.components)) {
    if (value !== undefined) vars[`--${name}`] = value
  }
  return vars
}
