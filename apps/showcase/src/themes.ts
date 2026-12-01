/**
 * Colour themes for the showcase: recolour any preset's brand while keeping
 * its character. A theme is a hue and a chroma. It rewrites only the brand
 * roles (primary, ring, accent and their foregrounds) in light and dark; the
 * surfaces, text, lines, status colours and every shared and component token
 * stay the preset's own.
 *
 * Each role starts from the preset's own value, so a preset keeps its polarity
 * and weight: Ledger's highlighter stays as bright as the hue allows, Sumi's
 * ink stays deep. Foregrounds are chosen by measured contrast, never assumed.
 */
import { clampChroma, converter, parse, wcagContrast, type Oklch } from "culori"

import type { Mode, Preset } from "../../../tokens/preset.ts"
import type { ColorToken } from "../../../tokens/schema.ts"

export interface ColorTheme {
  name: string
  label: string
  /** OKLCH hue in degrees. */
  hue: number
  /** OKLCH chroma the brand reaches where the gamut allows. */
  chroma: number
}

/** The curated themes. The preset's own colours are the default, not listed here. */
export const colorThemes: readonly ColorTheme[] = [
  { name: "blue", label: "Blue", hue: 259, chroma: 0.2 },
  { name: "green", label: "Green", hue: 150, chroma: 0.17 },
  { name: "rose", label: "Rose", hue: 12, chroma: 0.2 },
  { name: "violet", label: "Violet", hue: 293, chroma: 0.22 },
  { name: "amber", label: "Amber", hue: 70, chroma: 0.17 },
  { name: "slate", label: "Slate", hue: 255, chroma: 0.045 },
]

/** The roles a theme rewrites. */
export const brandTokens = [
  "primary",
  "primary-foreground",
  "ring",
  "accent",
  "accent-foreground",
] as const satisfies readonly ColorToken[]

/** Text on a fill must reach WCAG AA; the focus ring is non-text and needs 3:1. */
const TEXT_CONTRAST = 4.5
const RING_CONTRAST = 3
/** Enough chroma for a brand fill to read as its hue, where the theme asks for it. */
const CHROMA_FLOOR = 0.2
/** How much further the fill may move to keep the preset's own ink before taking the other. */
const OWN_INK_MARGIN = 0.12
const STEP = 0.005

const toOklch = converter("oklch")

function oklchOf(value: string): Oklch {
  const color = toOklch(parse(value) ?? "black")
  if (!color) throw new Error(`${value} is not a colour`)
  return { mode: "oklch", l: color.l, c: color.c ?? 0, h: color.h ?? 0, alpha: color.alpha }
}

const round = (value: number, digits: number) => Number(value.toFixed(digits))

/** The colour as the oklch() string presets use, brought into sRGB first. */
function format(color: Oklch): string {
  const shown = clampChroma({ ...color, l: Math.min(1, Math.max(0, color.l)) }, "oklch")
  const l = round(shown.l, 3)
  const c = round(shown.c ?? 0, 3)
  const h = round(shown.h ?? 0, 1)
  return shown.alpha !== undefined && shown.alpha < 1
    ? `oklch(${l} ${c} ${h} / ${round(shown.alpha, 2)})`
    : `oklch(${l} ${c} ${h})`
}

/** The most chroma sRGB allows at a lightness and hue. */
function maxChroma(l: number, h: number): number {
  return clampChroma({ mode: "oklch", l, c: 0.5, h }, "oklch").c ?? 0
}

/** The lightness at which a hue reaches its most chroma in sRGB. */
function peakLightness(h: number): number {
  let best = 0.5
  for (let l = 0.2; l <= 0.95; l += STEP) if (maxChroma(l, h) > maxChroma(best, h)) best = l
  return best
}

/** Contrast of two colours as they would ship, after formatting. */
function contrast(a: string, b: string): number {
  return wcagContrast(a, b)
}

/** A colour with its hue replaced, keeping its lightness and (in gamut) chroma. */
function rehue(value: string, hue: number): string {
  const color = oklchOf(value)
  return format({ ...color, h: hue, c: Math.min(color.c, maxChroma(color.l, hue)) })
}

/**
 * Moves a fill's lightness away from its ink until the ink reaches the target
 * contrast on it, keeping as much of the wanted chroma as the gamut allows.
 * Returns the fill and how far it moved, or undefined if no lightness works.
 */
function fitFill(
  l: number,
  hue: number,
  chroma: number,
  ink: string,
): { fill: string; moved: number } | undefined {
  const direction = oklchOf(ink).l > l ? -1 : 1
  for (let moved = 0; moved <= 1; moved += STEP) {
    const lightness = l + direction * moved
    if (lightness < 0 || lightness > 1) return undefined
    const fill = format({
      mode: "oklch",
      l: lightness,
      c: Math.min(chroma, maxChroma(lightness, hue)),
      h: hue,
    })
    if (contrast(fill, ink) >= TEXT_CONTRAST) return { fill, moved }
  }
  return undefined
}

/** The preset's ink on the other side of `ink`: its lightest or darkest text or surface. */
function oppositeInk(colors: Preset[Mode], ink: string): string {
  const candidates = [colors.foreground, colors.background, colors["card-foreground"], colors.card]
  const light = oklchOf(ink).l > 0.5
  const sorted = candidates.toSorted((a, b) => oklchOf(a).l - oklchOf(b).l)
  return (light ? sorted.at(0) : sorted.at(-1)) ?? colors.foreground
}

/** A fill and the ink on it: the preset's own ink if a small move makes it pass, else the other. */
function fillWithInk(
  l: number,
  hue: number,
  chroma: number,
  ownInk: string,
  otherInk: string,
): { fill: string; ink: string } {
  const own = fitFill(l, hue, chroma, ownInk)
  const other = fitFill(l, hue, chroma, otherInk)
  // The preset's own polarity wins unless the other ink needs a much smaller move.
  if (own && (!other || own.moved <= other.moved + OWN_INK_MARGIN))
    return { fill: own.fill, ink: ownInk }
  if (other) return { fill: other.fill, ink: otherInk }
  throw new Error(`no lightness gives ${ownInk} or ${otherInk} enough contrast at hue ${hue}`)
}

function recolorMode(colors: Preset[Mode], theme: ColorTheme): Partial<Preset[Mode]> {
  const { hue } = theme
  const floor = Math.min(theme.chroma, CHROMA_FLOOR)

  // Primary: from the preset's lightness toward where the hue is most colourful,
  // only as far as it takes to show the theme's colour.
  const peak = peakLightness(hue)
  let l = oklchOf(colors.primary).l
  while (Math.abs(peak - l) > STEP && maxChroma(l, hue) < floor) l += peak > l ? STEP : -STEP
  const ownInk = rehue(colors["primary-foreground"], hue)
  const primary = fillWithInk(l, hue, theme.chroma, ownInk, oppositeInk(colors, ownInk))

  // Accent: the preset's hover tint, in the theme's hue.
  const accentSource = oklchOf(colors.accent)
  const accentInk = rehue(colors["accent-foreground"], hue)
  const accent = fillWithInk(
    accentSource.l,
    hue,
    accentSource.c,
    accentInk,
    oppositeInk(colors, accentInk),
  )

  // Ring: the preset's focus weight in the theme's hue, held to 3:1 on every surface.
  const ringSource = oklchOf(colors.ring)
  const surfaces = [colors.background, colors.card, colors.popover]
  const away = oklchOf(colors.background).l > 0.5 ? -1 : 1
  const ringChroma = Math.max(theme.chroma, Math.min(ringSource.c, 0.1))
  let ring = ""
  for (let moved = 0; moved <= 1; moved += STEP) {
    const lightness = ringSource.l + away * moved
    ring = format({
      mode: "oklch",
      l: lightness,
      c: Math.min(ringChroma, maxChroma(lightness, hue)),
      h: hue,
    })
    if (surfaces.every((surface) => contrast(ring, surface) >= RING_CONTRAST)) break
  }

  return {
    primary: primary.fill,
    "primary-foreground": primary.ink,
    ring,
    accent: accent.fill,
    "accent-foreground": accent.ink,
  }
}

/**
 * The preset in a colour theme. Without a theme it is the preset as shipped.
 * Always derived from the shipped preset, so switching themes never drifts.
 */
export function recolor(preset: Preset, theme: ColorTheme | undefined): Preset {
  const next = structuredClone(preset)
  if (!theme) return next
  for (const mode of ["light", "dark"] as const)
    Object.assign(next[mode], recolorMode(preset[mode], theme))
  return next
}

/** A custom theme from a #rrggbb colour picked by hand. */
export function customTheme(hex: string): ColorTheme {
  const color = oklchOf(hex)
  return {
    name: hex.toLowerCase(),
    label: "Custom",
    hue: round(color.h ?? 0, 1),
    chroma: round(color.c, 3),
  }
}

/** A theme by its URL name: a curated name, or a custom colour as six hex digits. */
export function themeNamed(name: string | null): ColorTheme | undefined {
  if (!name) return undefined
  const curated = colorThemes.find((theme) => theme.name === name)
  if (curated) return curated
  return /^#?[\da-f]{6}$/i.test(name)
    ? customTheme(name.startsWith("#") ? name : `#${name}`)
    : undefined
}
