import { useCallback, useEffect, useMemo, useState } from "react"

import { recommendedDefaults } from "../../../../packages/cli/lib/config.js"
import {
  componentDefaults,
  type DefaultsComponent,
  type DefaultProp,
  type ProjectDefaults,
} from "../../../../registry/defaults.ts"
import type { Preset } from "../../../../tokens/preset.ts"
import { tokenByName, type TokenName } from "../../../../tokens/schema.ts"
import type { Builder } from "../builder.ts"
import { catalogue, configText } from "./config.ts"

export type StepId = "preset" | "colour" | "shape" | "type" | "motion" | "components" | "review"

export interface Step {
  id: StepId
  label: string
  title: string
  intro: string
}

/** The setup's steps, in order. Every one can be accepted as recommended and skipped. */
export const steps: readonly Step[] = [
  {
    id: "preset",
    label: "Preset",
    title: "Start from a preset",
    intro:
      "A preset is a complete design system: colour, shape, type and motion. Every later step starts from it.",
  },
  {
    id: "colour",
    label: "Colour",
    title: "Colour",
    intro: "Pick the brand colour. Every other colour follows the preset until you set it by hand.",
  },
  {
    id: "shape",
    label: "Shape",
    title: "Shape and density",
    intro:
      "Corners, spacing, control size, the focus ring and shadows of the whole system. One component's own corners are under Components.",
  },
  {
    id: "type",
    label: "Type",
    title: "Typography",
    intro: "Typefaces for the interface, headings and code, and the heading voice.",
  },
  {
    id: "motion",
    label: "Motion",
    title: "Motion",
    intro:
      "The speeds, curves and press feel every component shares. One component's own motion is under Components.",
  },
  {
    id: "components",
    label: "Components",
    title: "Components",
    intro:
      "Everything that can be set for one component, in one place: its defaults, corners, shadow, size and motion. Each follows the system until you change it here.",
  },
  {
    id: "review",
    label: "Review",
    title: "Review",
    intro: "Every choice, and the files setup writes to your project.",
  },
]

export function stepIndex(id: StepId): number {
  return steps.findIndex((step) => step.id === id)
}

/** Tokens a group of the token schema holds. */
export function groupTokens(group: string): TokenName[] {
  return [...tokenByName.values()]
    .filter((token) => token.group === group)
    .map((token) => token.name)
}

/** The tokens each step sets, which its "Use recommended" puts back. */
export const stepTokens: Record<StepId, readonly TokenName[]> = {
  preset: [],
  colour: groupTokens("color"),
  shape: [
    ...groupTokens("radius"),
    ...groupTokens("density"),
    ...groupTokens("focus"),
    ...groupTokens("elevation"),
  ],
  type: groupTokens("typography"),
  motion: groupTokens("motion"),
  components: groupTokens("component"),
  review: [],
}

/** The size defaults the Shape step's control size sets together. */
export const controlSizeKeys: readonly DefaultKey[] = [
  { component: "button", prop: "size" },
  { component: "input", prop: "size" },
  { component: "select", prop: "size" },
  { component: "switch", prop: "size" },
  { component: "toggle-group", prop: "size" },
]

/** The nearest size a control has to the one asked for: Select and Switch have no Large. */
export function nearestSize(key: DefaultKey, size: string): string {
  const spec = specOf(key)
  const values = spec.type === "enum" ? (spec.values as readonly string[]) : []
  return values.includes(size) ? size : "default"
}

/** One configurable default, by component and prop. */
export interface DefaultKey {
  component: DefaultsComponent
  prop: string
}

/** Every configurable default, in catalogue order. */
export const defaultKeys: readonly DefaultKey[] = Object.entries(componentDefaults).flatMap(
  ([component, entry]) =>
    Object.keys(entry.props).map((prop) => ({ component: component as DefaultsComponent, prop })),
)

export function specOf({ component, prop }: DefaultKey): DefaultProp {
  return (componentDefaults[component].props as Record<string, DefaultProp>)[prop] as DefaultProp
}

type Values = Record<string, Record<string, string | number>>

/** The defaults a preset recommends: its own picks over the stock values, as init takes them. */
export function recommendedFor(preset: Preset): ProjectDefaults {
  return recommendedDefaults(catalogue, preset.name) as unknown as ProjectDefaults
}

export function valueOf(defaults: ProjectDefaults, key: DefaultKey): string | number {
  return ((defaults as unknown as Values)[key.component] ?? {})[key.prop] ?? specOf(key).stock
}

/** Props a screen may still choose per instance, so their label says they are the default. */
const perInstance = new Set(["Size", "Style", "Padding", "Neutral style", "Side"])

/** A default's name as the setup shows it: "Default size" for a prop a screen can still set. */
export function defaultLabel(key: DefaultKey): string {
  const label = specOf(key).label
  return perInstance.has(label) ? `Default ${label.toLowerCase()}` : label
}

/** A default's value as the setup shows it: its label, or a duration. */
export function formatDefault(key: DefaultKey, value: string | number): string {
  const spec = specOf(key)
  if (spec.type === "enum") return spec.labels[String(value)] ?? String(value)
  if (key.component === "toast" && key.prop === "timeout" && value === 0) return "Until closed"
  if (spec.unit === "ms" && value === 0) return "Instant"
  if (spec.unit === "ms") return Number(value) >= 1000 ? `${Number(value) / 1000} s` : `${value} ms`
  return String(value)
}

export interface Setup {
  step: StepId
  setStep: (step: StepId) => void
  /** The defaults in effect: the recommendation, with the choices made over it. */
  defaults: ProjectDefaults
  /**
   * What the steps reset to: the preset's recommendation, or the defaults a project has now
   * when the setup was loaded from its hokusai.json.
   */
  recommended: ProjectDefaults
  /** Whether a default was chosen and differs from the recommendation. */
  isChosen: (key: DefaultKey) => boolean
  setDefault: (key: DefaultKey, value: string | number) => void
  /** Drops every choice, back to the preset's recommendation. */
  resetDefaults: () => void
  /** Puts some defaults back to the recommendation. */
  resetDefaultKeys: (keys: readonly DefaultKey[]) => void
  /** How many defaults differ from the recommendation. */
  chosenCount: number
  /**
   * Starts again from a project's defaults, which become what the steps reset to. With proposed
   * defaults, those are chosen over them.
   */
  load: (defaults: ProjectDefaults, proposed?: ProjectDefaults) => void
  /**
   * Starts again from a hokusai.json's choices: the defaults that differ from its preset's
   * recommendation are chosen over it.
   */
  open: (preset: Preset, defaults: ProjectDefaults) => void
  /** Whether a project's defaults are loaded, so the baseline is "current", not "recommended". */
  loaded: boolean
}

/** Steps an earlier version of the setup named differently, so an old link still opens. */
const renamedSteps: Record<string, StepId> = { defaults: "components" }

function readStep(): StepId {
  const value = new URLSearchParams(window.location.search).get("setup") ?? ""
  const id = renamedSteps[value] ?? value
  return steps.some((step) => step.id === id) ? (id as StepId) : "preset"
}

/** The setup's own state: the step, and the defaults chosen over the preset's recommendation. */
export function useSetup(builder: Builder): Setup {
  const [step, setStepState] = useState<StepId>(readStep)
  const [chosen, setChosen] = useState<Values>({})
  const [loaded, setLoaded] = useState<ProjectDefaults>()
  // A project's own defaults stay its baseline whichever preset it moves to: a preset change
  // keeps the defaults, as refresh --preset does.
  const recommended = useMemo(() => loaded ?? recommendedFor(builder.base), [loaded, builder.base])

  const defaults = useMemo(() => {
    const out = structuredClone(recommended) as unknown as Values
    for (const [component, props] of Object.entries(chosen)) {
      out[component] = { ...out[component], ...props }
    }
    return out as unknown as ProjectDefaults
  }, [recommended, chosen])

  // The step goes in the address, beside the preset and mode, so a link opens it.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    params.set("setup", step)
    // The fragment stays: it carries the session key when the CLI opened the page.
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${params}${window.location.hash}`,
    )
  }, [step])

  const setStep = useCallback((next: StepId) => {
    setStepState(next)
    window.scrollTo({ top: 0 })
  }, [])

  const setDefault = useCallback(
    (key: DefaultKey, value: string | number) =>
      setChosen((current) => ({
        ...current,
        [key.component]: { ...current[key.component], [key.prop]: value },
      })),
    [],
  )

  const isChosen = useCallback(
    (key: DefaultKey) => valueOf(defaults, key) !== valueOf(recommended, key),
    [defaults, recommended],
  )

  const chosenCount = defaultKeys.filter(isChosen).length

  return {
    step,
    setStep,
    defaults,
    recommended,
    isChosen,
    setDefault,
    resetDefaults: () => setChosen({}),
    resetDefaultKeys: (keys) =>
      setChosen((current) => {
        const next: Values = structuredClone(current)
        for (const key of keys) delete next[key.component]?.[key.prop]
        return next
      }),
    chosenCount,
    loaded: loaded !== undefined,
    load: (values, proposed) => {
      setLoaded(structuredClone(values))
      setChosen(proposed ? (structuredClone(proposed) as unknown as Values) : {})
    },
    open: (preset, values) => {
      const recommendation = recommendedFor(preset)
      const next: Values = {}
      for (const key of defaultKeys) {
        const value = valueOf(values, key)
        if (value === valueOf(recommendation, key)) continue
        next[key.component] = { ...next[key.component], [key.prop]: value }
      }
      setLoaded(undefined)
      setChosen(next)
    },
  }
}

/** The project's hokusai.json as the setup would write it, in the CLI's canonical form. */
export function configPreview(builder: Builder, setup: Setup): string {
  return configText({ base: builder.base, tokens: builder.draft, defaults: setup.defaults })
}
