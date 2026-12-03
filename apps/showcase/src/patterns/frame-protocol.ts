import type { Mode, Preset } from "../../../../tokens/preset.ts"

/** The screens a pattern can be shown at, as real viewports inside a frame. */
export const devices = {
  phone: { label: "Phone", width: 390, height: 844 },
  tablet: { label: "Tablet", width: 820, height: 1180 },
  desktop: { label: "Desktop", width: 1440, height: 900 },
} as const

export type DeviceId = keyof typeof devices

/** What the page tells a pattern frame: the preset being edited, its mode and the motion choice. */
export interface FrameTheme {
  draft: Preset
  mode: Mode
  reducedMotion: boolean
}

export type ToFrame = { type: "hokusai-pattern-theme"; theme: FrameTheme }

export type FromFrame =
  { type: "hokusai-pattern-ready" } | { type: "hokusai-pattern-height"; height: number }

/** The address of one pattern on its own: the showcase with ?pattern=, used by frames and screenshots. */
export function frameHref({
  id,
  state,
  preset,
  mode,
}: {
  id: string
  state?: string
  preset?: string
  mode?: Mode
}): string {
  const params = new URLSearchParams({ pattern: id })
  if (state) params.set("state", state)
  if (preset) params.set("preset", preset)
  if (mode) params.set("mode", mode)
  return `./?${params}`
}
