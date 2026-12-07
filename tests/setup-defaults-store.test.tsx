import { describe, expect, it, vi } from "vitest"

import type { ProjectDefaults } from "../registry/defaults.ts"
import { enumProps, markup, probes } from "./support/defaults.tsx"
import { projectDefaults } from "./support/project-defaults.ts"

/*
 * The showcase points `@/lib/hokusai-defaults` at a store the guided setup changes as the person
 * chooses (apps/showcase/src/defaults-store.ts), so its preview shows a default the way a project
 * gets it. The components were loaded before the change: each must still follow it, drawing as
 * with the new value when the prop is left out, and as it ships before any change.
 */
vi.mock("@/lib/hokusai-defaults", () => import("../apps/showcase/src/defaults-store.ts"))

const { setProjectDefaults } = await import("../apps/showcase/src/defaults-store.ts")

describe("the showcase's defaults store", () => {
  it("starts as the stock module, so every other page shows the components as they ship", () => {
    for (const { component, prop, spec } of enumProps) {
      const probe = probes[component]?.[prop]
      if (!probe) throw new Error(`No probe for ${component}.${prop}`)
      expect(markup(probe, undefined), `${component}.${prop}`).toBe(markup(probe, spec.stock))
    }
  })

  it("is followed by components already loaded, as soon as it changes", () => {
    setProjectDefaults(projectDefaults as unknown as ProjectDefaults)
    for (const { component, prop, spec } of enumProps) {
      const probe = probes[component]?.[prop]
      if (!probe) throw new Error(`No probe for ${component}.${prop}`)
      const value = projectDefaults[component]?.[prop]
      const unset = markup(probe, undefined)
      expect(unset, `${component}.${prop}`).toBe(markup(probe, value))
      expect(unset, `${component}.${prop}`).not.toBe(markup(probe, spec.stock))
    }
  })
})
