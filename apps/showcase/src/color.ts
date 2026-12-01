import { converter, formatHex, parse } from "culori"

const toOklch = converter("oklch")

const round = (value: number, digits: number) => Number(value.toFixed(digits))

/** A CSS colour as #rrggbb for a native colour input, or undefined if it cannot be parsed. */
export function toHex(value: string): string | undefined {
  const color = parse(value)
  return color ? formatHex(color) : undefined
}

/** The alpha of a CSS colour, 1 when opaque. */
export function alphaOf(value: string): number {
  return parse(value)?.alpha ?? 1
}

/** #rrggbb from a colour input, as the oklch() form presets use, keeping an alpha. */
export function hexToOklch(hex: string, alpha = 1): string {
  const color = toOklch(hex)
  if (!color) return hex
  const l = round(color.l, 3)
  const c = round(color.c, 3)
  const h = round(color.h ?? 0, 1)
  return alpha < 1 ? `oklch(${l} ${c} ${h} / ${round(alpha, 2)})` : `oklch(${l} ${c} ${h})`
}

/** Whether the browser accepts a value as a CSS colour. */
export function isColor(value: string): boolean {
  return typeof CSS !== "undefined" ? CSS.supports("color", value) : parse(value) !== undefined
}
