import { easings } from "../../../../tokens/motion.ts"
import type { ColorToken } from "../../../../tokens/schema.ts"

/*
 * The values the builder's controls offer for tokens, and how a control reads a token's value
 * back. Shared by the preset builder's panel and the guided setup.
 */

/** The colour tokens, in the groups the colour controls list them in. */
export const colorGroups: Array<{ title: string; tokens: ColorToken[] }> = [
  {
    title: "Surfaces",
    tokens: [
      "background",
      "foreground",
      "card",
      "card-foreground",
      "popover",
      "popover-foreground",
      "muted",
      "muted-foreground",
    ],
  },
  {
    title: "Actions",
    tokens: [
      "primary",
      "primary-foreground",
      "secondary",
      "secondary-foreground",
      "accent",
      "accent-foreground",
    ],
  },
  {
    title: "Status",
    tokens: [
      "destructive",
      "destructive-foreground",
      "success",
      "success-foreground",
      "warning",
      "warning-foreground",
      "info",
      "info-foreground",
    ],
  },
  { title: "Lines and overlay", tokens: ["border", "input", "control", "ring", "overlay"] },
  { title: "Chart series", tokens: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] },
]

export const easingOptions = [
  { label: "Expo out", value: easings.expoOut },
  { label: "Standard", value: easings.standard },
  { label: "Ease in out", value: easings.easeInOut },
  { label: "Accelerate", value: easings.accelerate },
  { label: "Soft spring", value: easings.softSpring },
  { label: "Linear", value: easings.linear },
]

/** The Carousel nav buttons' named motions, as --carousel-nav-hover-motion and -press-motion take them. */
export const carouselHoverOptions = [
  { label: "None, colour only", value: "none" },
  { label: "Lift", value: "lift" },
  { label: "Nudge", value: "nudge" },
  { label: "Arrow lead", value: "arrow" },
  { label: "Grow", value: "grow" },
  { label: "Glow", value: "glow" },
  { label: "Fill sweep", value: "fill" },
]

export const carouselPressOptions = [
  { label: "Preset press", value: "preset" },
  { label: "None", value: "none" },
  { label: "Squash", value: "squash" },
  { label: "Push", value: "push" },
  { label: "Sink", value: "sink" },
  { label: "Spring", value: "spring" },
  { label: "Arrow kick", value: "kick" },
  { label: "Pulse", value: "pulse" },
]

export const shadows = {
  control: { label: "Control", value: "var(--elevation-control)" },
  raised: { label: "Raised", value: "var(--elevation-raised)" },
  overlay: { label: "Overlay", value: "var(--elevation-overlay)" },
  modal: { label: "Modal", value: "var(--elevation-modal)" },
  none: { label: "None", value: "none" },
} as const

export const cardShadowOptions = [shadows.raised, shadows.overlay, shadows.control, shadows.none]

export const barShadowOptions = [shadows.none, shadows.control]

export const popupShadowOptions = [shadows.overlay, shadows.raised, shadows.modal, shadows.none]

/** A token's value as rem times a factor, for a slider whose default derives from --radius. */
export function scaledRem(value: string, factor: number): string {
  const rem = Number.parseFloat(value)
  return Number.isFinite(rem) ? `${Number((rem * factor).toFixed(3))}rem` : value
}

/** The inset of a floating sheet: three spacing units off every edge. */
export const floatingInset = "calc(var(--spacing) * 3)"

/** Whether a sheet-inset value holds the sheet off the edge. */
export function sheetFloats(value: string): boolean {
  const trimmed = value.trim()
  return trimmed !== "" && !/^0(?:px|rem)?$/.test(trimmed)
}

/** The row height of a dense table: nine spacing units, to a comfortable twelve. */
export const denseRows = "calc(var(--spacing) * 9)"

/** Whether a table-row-height value reads as dense. */
export function tablesDense(value: string): boolean {
  return value.replace(/\s+/g, "") === denseRows.replace(/\s+/g, "")
}

/** The tab corner setting a tabs-radius value reads as. */
export function tabCorners(value: string): "radius" | "pill" | "square" {
  if (/^9{3,}px$/.test(value.trim())) return "pill"
  if (/^0(?:px|rem)?$/.test(value.trim())) return "square"
  return "radius"
}

export type Corner = "pill" | "radius" | "square"

/** The corner setting a radius token reads as, where unset means `unset`. */
export function cornerOf(value: string, unset: Corner): Corner {
  const trimmed = value.trim()
  if (trimmed === "") return unset
  if (/^9{3,}px$/.test(trimmed) || trimmed.includes("9999")) return "pill"
  if (/^0(?:px|rem)?$/.test(trimmed)) return "square"
  return "radius"
}

export const supports = (property: string) => (value: string) =>
  typeof CSS === "undefined" || CSS.supports(property, value)
