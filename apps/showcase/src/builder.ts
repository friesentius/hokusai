import { useCallback, useEffect, useMemo, useState } from "react"

import type { Mode, Preset } from "../../../tokens/preset.ts"
import { presetVariables } from "../../../tokens/preset.ts"
import { defaultPreset, presets } from "../../../tokens/presets/index.ts"
import { tokenByName, type ComponentToken, type TokenName } from "../../../tokens/schema.ts"
import { brandTokens, recolor, themeNamed, type ColorTheme } from "./themes.ts"

export interface Builder {
  /** The shipped preset the draft started from. */
  base: Preset
  /**
   * What the draft's tokens are reset to: the base preset, or the tokens a project has now when
   * the builder was loaded from its hokusai.json.
   */
  baseline: Preset
  /** The preset being edited. */
  draft: Preset
  mode: Mode
  /** The colour theme recolouring the preset's brand, or undefined for its own colours. */
  theme: ColorTheme | undefined
  reducedMotion: boolean
  /** Tokens of the current mode whose value differs from the baseline. */
  changed: ReadonlySet<TokenName>
  /** Whether the draft differs from the baseline in any mode. */
  edited: boolean
  selectPreset: (name: string) => void
  /**
   * Goes back to a preset, keeping every token the draft sets apart from the current preset as
   * an override over it: only the tokens that followed the current preset move.
   */
  returnToPreset: (name: string) => void
  setMode: (mode: Mode) => void
  /** Recolours the brand roles in both modes from the shipped preset, keeping other edits. */
  setTheme: (theme: ColorTheme | undefined) => void
  setReducedMotion: (reduced: boolean) => void
  /** Sets a token for the current mode (colours, elevation) or for both (everything else). */
  setToken: (name: TokenName, value: string) => void
  /**
   * Sets one token in one of the groups hokusai.json keeps them in, whatever the mode; null
   * unsets a component token.
   */
  setTokenIn: (group: TokenGroup, name: TokenName, value: string | null) => void
  valueOf: (name: TokenName) => string
  /**
   * Puts tokens back to the baseline's values in both modes. Resetting a brand colour drops
   * the colour theme, which only ever recolours the brand.
   */
  resetTokens: (names: readonly TokenName[]) => void
  reset: () => void
  /**
   * Starts again from a project's tokens: its shipped preset, and the tokens it has now, which
   * become the baseline the steps reset to. With a proposal, the draft starts from it instead.
   */
  load: (base: Preset, tokens: Preset, proposal?: { base: Preset; tokens: Preset }) => void
  /**
   * Starts again from a hokusai.json's choices: its shipped preset stays the baseline, and the
   * tokens it changes from it are edits over it.
   */
  open: (base: Preset, tokens: Preset) => void
}

const clone = (preset: Preset): Preset => structuredClone(preset)

/** The groups hokusai.json keeps token values in. */
export type TokenGroup = "light" | "dark" | "shared" | "components"

function presetNamed(name: string | null): Preset {
  return presets.find((preset) => preset.name === name) ?? defaultPreset
}

/** The visitor's own setting, used unless the URL says otherwise. */
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

function readUrl(): {
  preset: Preset
  mode: Mode
  theme: ColorTheme | undefined
  reducedMotion: boolean
} {
  const params = new URLSearchParams(window.location.search)
  const motion = params.get("motion")
  return {
    preset: presetNamed(params.get("preset")),
    mode: params.get("mode") === "dark" ? "dark" : "light",
    theme: themeNamed(params.get("theme")),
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
  const [loaded, setLoaded] = useState<Preset>()
  const [draft, setDraft] = useState(() => recolor(initial.preset, initial.theme))
  // A different preset than the loaded project's starts from that preset.
  const baseline = loaded && loaded.name === base.name ? loaded : base
  const [mode, setMode] = useState<Mode>(initial.mode)
  const [theme, setThemeState] = useState(initial.theme)
  const [reducedMotion, setReducedMotion] = useState(initial.reducedMotion)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    params.set("preset", base.name)
    params.set("mode", mode)
    if (theme) params.set("theme", theme.name.replace(/^#/, ""))
    else params.delete("theme")
    // Only a choice that differs from the visitor's own setting goes in a shareable link.
    if (reducedMotion === prefersReducedMotion()) params.delete("motion")
    else params.set("motion", reducedMotion ? "reduced" : "full")
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${params}${window.location.hash}`,
    )
  }, [base, mode, theme, reducedMotion])

  const selectPreset = useCallback(
    (name: string) => {
      const next = presetNamed(name)
      setBase(next)
      // Back to a loaded project's preset is back to the tokens it has.
      if (loaded && loaded.name === next.name) {
        setThemeState(undefined)
        setDraft(clone(loaded))
      } else setDraft(recolor(next, theme))
    },
    [theme, loaded],
  )

  const returnToPreset = useCallback(
    (name: string) => {
      const next = presetNamed(name)
      const followed = base
      setThemeState(undefined)
      setBase(next)
      setDraft((current) => {
        const kept = clone(loaded && loaded.name === next.name ? loaded : next)
        for (const group of ["light", "dark", "shared"] as const) {
          const from = followed[group] as Record<string, string>
          const to = current[group] as Record<string, string>
          const into = kept[group] as Record<string, string>
          for (const [key, value] of Object.entries(to)) if (value !== from[key]) into[key] = value
        }
        for (const token of tokenByName.values()) {
          if (token.group !== "component") continue
          const key = token.name as ComponentToken
          const value = current.components[key]
          if (value === followed.components[key]) continue
          if (value === undefined) delete kept.components[key]
          else kept.components[key] = value
        }
        return kept
      })
    },
    [base, loaded],
  )

  const setTheme = useCallback(
    (next: ColorTheme | undefined) => {
      setThemeState(next)
      // From the shipped preset, so themes never drift; edits to other tokens stay.
      const themed = recolor(base, next)
      setDraft((current) => {
        const updated = clone(current)
        for (const each of ["light", "dark"] as const) {
          for (const name of brandTokens) updated[each][name] = themed[each][name]
        }
        return updated
      })
    },
    [base],
  )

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

  const setTokenIn = useCallback((group: TokenGroup, name: TokenName, value: string | null) => {
    setDraft((current) => {
      const next = clone(current)
      if (group === "components") {
        const key = name as ComponentToken
        if (value === null) delete next.components[key]
        else next.components[key] = value
      } else if (value !== null) {
        ;(next[group] as Record<string, string>)[name] = value
      }
      return next
    })
  }, [])

  const valueOf = useCallback((name: TokenName) => tokenValue(draft, mode, name), [draft, mode])

  const changed = useMemo(() => {
    const set = new Set<TokenName>()
    for (const token of tokenByName.values()) {
      if (tokenValue(draft, mode, token.name) !== tokenValue(baseline, mode, token.name))
        set.add(token.name)
    }
    return set
  }, [draft, baseline, mode])

  const edited = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(baseline),
    [draft, baseline],
  )

  const resetTokens = useCallback(
    (names: readonly TokenName[]) => {
      if (names.some((name) => (brandTokens as readonly string[]).includes(name))) {
        setThemeState(undefined)
      }
      setDraft((current) => {
        const next = clone(current)
        for (const name of names) {
          const token = tokenByName.get(name)
          if (!token) continue
          if (token.group === "component") {
            const key = name as ComponentToken
            if (baseline.components[key] === undefined) delete next.components[key]
            else next.components[key] = baseline.components[key]
          } else if (token.perMode) {
            for (const each of ["light", "dark"] as const) {
              const key = name as keyof Preset["light"]
              next[each][key] = baseline[each][key]
            }
          } else {
            const key = name as keyof Preset["shared"]
            next.shared[key] = baseline.shared[key]
          }
        }
        return next
      })
    },
    [baseline],
  )

  const reset = useCallback(() => {
    setThemeState(undefined)
    setDraft(clone(baseline))
  }, [baseline])

  const load = useCallback(
    (nextBase: Preset, tokens: Preset, proposal?: { base: Preset; tokens: Preset }) => {
      setThemeState(undefined)
      setBase(proposal?.base ?? nextBase)
      setLoaded(clone(tokens))
      setDraft(clone(proposal?.tokens ?? tokens))
    },
    [],
  )

  const open = useCallback((nextBase: Preset, tokens: Preset) => {
    setThemeState(undefined)
    setBase(nextBase)
    setLoaded(undefined)
    setDraft(clone(tokens))
  }, [])

  return {
    base,
    baseline,
    draft,
    mode,
    theme,
    reducedMotion,
    changed,
    edited,
    selectPreset,
    returnToPreset,
    setMode,
    setTheme,
    setReducedMotion,
    setToken,
    setTokenIn,
    valueOf,
    resetTokens,
    reset,
    load,
    open,
  }
}

/** One token value that differs from the base preset: per mode for colours and elevation. */
export interface TokenChange {
  name: TokenName
  mode?: Mode
  from: string
  to: string
}

/** Every token the draft changes from the base preset, in both modes. */
export function tokenChanges(base: Preset, draft: Preset): TokenChange[] {
  const changes: TokenChange[] = []
  for (const token of tokenByName.values()) {
    const modes: Array<Mode | undefined> = token.perMode ? ["light", "dark"] : [undefined]
    for (const mode of modes) {
      const from = tokenValue(base, mode ?? "light", token.name)
      const to = tokenValue(draft, mode ?? "light", token.name)
      if (from !== to) changes.push({ name: token.name, ...(mode ? { mode } : {}), from, to })
    }
  }
  return changes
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
