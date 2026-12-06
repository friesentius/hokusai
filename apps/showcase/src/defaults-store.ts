/*
 * The showcase's project defaults module. In a project, every Hokusai component reads its default
 * props from `@/lib/hokusai-defaults`, plain data the CLI generates from hokusai.json. The
 * showcase points that import here instead (apps/showcase/vite.config.ts), at the same data held
 * in objects the setup changes in place, so the preview shows a default the way a project gets
 * it: the components leave the prop out and read the module. It starts as the stock module every
 * project starts from, so every other page of the showcase renders the components as they ship.
 */
import { useSyncExternalStore } from "react"

import type { ProjectDefaults } from "../../../registry/defaults.ts"
import { defaults as stock } from "../../../registry/hokusai/lib/hokusai-defaults.ts"

/** What components import as `defaults`: the stock values until the setup changes them. */
export const defaults: ProjectDefaults = structuredClone(stock) as ProjectDefaults

let version = 0
const listeners = new Set<() => void>()

/**
 * Makes these the defaults every component reads from its next render on. Each component's
 * object is changed in place, so a module that kept a reference to it sees the change.
 */
export function setProjectDefaults(next: ProjectDefaults) {
  let changed = false
  for (const component of Object.keys(defaults) as (keyof ProjectDefaults)[]) {
    const target = defaults[component] as Record<string, string | number>
    for (const [prop, value] of Object.entries(next[component] ?? {})) {
      if (target[prop] === value) continue
      target[prop] = value
      changed = true
    }
  }
  if (!changed) return
  version++
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Re-renders the calling component whenever the defaults change, and returns them. A preview
 * that calls it renders its components again, so they read the new values.
 */
export function useProjectDefaults(): ProjectDefaults {
  useSyncExternalStore(
    subscribe,
    () => version,
    () => version,
  )
  return defaults
}
