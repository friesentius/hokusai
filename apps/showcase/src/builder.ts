import { useCallback, useEffect, useMemo, useState } from "react"

import type { Mode, Preset } from "../../../tokens/preset.ts"
import { presetVariables } from "../../../tokens/preset.ts"
import { defaultPreset, presets } from "../../../tokens/presets/index.ts"
import { tokenByName, type ComponentToken, type TokenName } from "../../../tokens/schema.ts"

export interface Builder {
  /** The shipped preset the draft started from. */
  base: Preset
  /** The preset being edited. */
  draft: Preset
  mode: Mode
  reducedMotion: boolean
  /** Tokens of the current mode whose value differs from the base preset. */
  changed: ReadonlySet<TokenName>
  /** Whether the draft differs from the base preset in any mode. */
  edited: boolean
  selectPreset: (name: string) => void
  setMode: (mode: Mode) => void
  setReducedMotion: (reduced: boolean) => void
  /** Sets a token for the current mode (colours, elevation) or for both (everything else). */
  setToken: (name: TokenName, value: string) => void
  valueOf: (name: TokenName) => string
  reset: () => void
}

const clone = (preset: Preset): Preset => structuredClone(preset)

function presetNamed(name: string | null): Preset {
  return presets.find((preset) => preset.name === name) ?? defaultPreset
}

/** The visitor's own setting, used unless the URL says otherwise. */
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

function readUrl(): { preset: Preset; mode: Mode; reducedMotion: boolean } {
  const params = new URLSearchParams(window.location.search)
  const motion = params.get("motion")
  return {
    preset: presetNamed(params.get("preset")),
    mode: params.get("mode") === "dark" ? "dark" : "light",
    reducedMotion: motion === "reduced" || (motion !== "full" && prefersReducedMotion()),
  }
}

function tokenValue(preset: Preset, mode: Mode, name: TokenName): string {
  const token = tokenByName.get(name)
  if (!token) return ""
  if (token.group === "component") return preset.components[name as ComponentToken] ?? ""
  if (token.perMode) return preset[mode][name as keyof Preset["light"]]
  return preset.shared[name as keyof Preset["shared"]]
}

export function useBuilder(): Builder {
  const [initial] = useState(readUrl)
  const [base, setBase] = useState(initial.preset)
  const [draft, setDraft] = useState(() => clone(initial.preset))
  const [mode, setMode] = useState<Mode>(initial.mode)
  const [reducedMotion, setReducedMotion] = useState(initial.reducedMotion)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    params.set("preset", base.name)
    params.set("mode", mode)
    // Only a choice that differs from the visitor's own setting goes in a shareable link.
    if (reducedMotion === prefersReducedMotion()) params.delete("motion")
    else params.set("motion", reducedMotion ? "reduced" : "full")
    window.history.replaceState(null, "", `${window.location.pathname}?${params}`)
  }, [base, mode, reducedMotion])

  const selectPreset = useCallback((name: string) => {
    const next = presetNamed(name)
    setBase(next)
    setDraft(clone(next))
  }, [])

  const setToken = useCallback(
    (name: TokenName, value: string) => {
      const token = tokenByName.get(name)
      if (!token) return
      setDraft((current) => {
        const next = clone(current)
        if (token.group === "component") {
          const key = name as ComponentToken
          if (value.trim() === "") delete next.components[key]
          else next.components[key] = value
        } else if (token.perMode) {
          next[mode][name as keyof Preset["light"]] = value
        } else {
          next.shared[name as keyof Preset["shared"]] = value
        }
        return next
      })
    },
    [mode],
  )

  const valueOf = useCallback((name: TokenName) => tokenValue(draft, mode, name), [draft, mode])

  const changed = useMemo(() => {
    const set = new Set<TokenName>()
    for (const token of tokenByName.values()) {
      if (tokenValue(draft, mode, token.name) !== tokenValue(base, mode, token.name))
        set.add(token.name)
    }
    return set
  }, [draft, base, mode])

  const edited = useMemo(() => JSON.stringify(draft) !== JSON.stringify(base), [draft, base])

  const reset = useCallback(() => setDraft(clone(base)), [base])

  return {
    base,
    draft,
    mode,
    reducedMotion,
    changed,
    edited,
    selectPreset,
    setMode,
    setReducedMotion,
    setToken,
    valueOf,
    reset,
  }
}

/**
 * The preset as inline custom properties. Every component token is set, to
 * "initial" when unused, so the preview never inherits one from the page.
 */
export function previewStyle(preset: Preset, mode: Mode): Record<string, string> {
  const vars = presetVariables(preset, mode)
  for (const token of tokenByName.values()) {
    if (token.group === "component" && !(`--${token.name}` in vars))
      vars[`--${token.name}`] = "initial"
  }
  return vars
}
