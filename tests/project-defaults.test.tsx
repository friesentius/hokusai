import { afterEach, describe, expect, it, vi } from "vitest"

import { avatarVariants } from "@/components/ui/avatar-variants"
import { badgeVariants } from "@/components/ui/badge-variants"
import { cardVariants } from "@/components/ui/card-variants"
import { chipVariants } from "@/components/ui/chip-variants"
import { sheetVariants } from "@/components/ui/sheet-variants"
import { toggleGroupItemVariants, toggleGroupVariants } from "@/components/ui/toggle-group-variants"

import {
  enumProps,
  markup,
  probes,
  toastShowingAfter,
  toastsInView,
  tooltipOpenAfter,
} from "./support/defaults.tsx"
import { projectDefaults } from "./support/project-defaults.ts"

/*
 * A project's components read its defaults from `@/lib/hokusai-defaults`, the module the CLI
 * generates from hokusai.json. Here it holds a project whose every default differs from stock,
 * and each component left without the prop must draw exactly as with the project's value.
 */
vi.mock("@/lib/hokusai-defaults", async () => {
  const fixture = await import("./support/project-defaults.ts")
  return { defaults: fixture.projectDefaults }
})

const project = (component: string, prop: string) => {
  const value = projectDefaults[component]?.[prop]
  if (value === undefined) throw new Error(`No project default for ${component}.${prop}`)
  return value
}

describe("components with a project's defaults", () => {
  for (const { component, prop, spec } of enumProps) {
    const key = `${component}.${prop}`
    it(`${key}: unset, it follows the project`, () => {
      const probe = probes[component]?.[prop]
      if (!probe) throw new Error(`No probe for ${key}`)
      const unset = markup(probe, undefined)
      expect(unset).toBe(markup(probe, project(component, prop)))
      expect(unset).not.toBe(markup(probe, spec.stock))
    })
  }

  describe("over time", () => {
    afterEach(() => {
      vi.useRealTimers()
    })

    it("tooltip.delay: a tooltip opens after the project's delay, with or without a provider", () => {
      const delay = Number(project("tooltip", "delay"))
      vi.useFakeTimers()
      for (const inProvider of [true, false]) {
        expect(tooltipOpenAfter(delay - 50, { inProvider }), `in provider: ${inProvider}`).toBe(
          false,
        )
        expect(tooltipOpenAfter(delay + 50, { inProvider }), `in provider: ${inProvider}`).toBe(
          true,
        )
      }
    })

    it("toast.timeout: a toast closes itself after the project's timeout", () => {
      const timeout = Number(project("toast", "timeout"))
      vi.useFakeTimers()
      expect(toastShowingAfter(timeout - 50)).toBe(true)
      expect(toastShowingAfter(timeout + 1000)).toBe(false)
    })

    it("toast.limit: the stack keeps the project's number of toasts in view", () => {
      const limit = Number(project("toast", "limit"))
      expect(toastsInView(limit + 2)).toBe(limit)
    })
  })

  it("gives the server-safe class helpers the project's defaults when called without them", () => {
    // These helpers are what Server Components call, where no React context can reach.
    const helpers = [
      ["avatar", avatarVariants, ["size"]],
      ["badge", badgeVariants, ["variant"]],
      ["card", cardVariants, ["size"]],
      ["chip", chipVariants, ["variant", "size"]],
      ["sheet", sheetVariants, ["side"]],
      ["toggle-group", toggleGroupVariants, ["variant"]],
      ["toggle-group", toggleGroupItemVariants, ["variant", "size"]],
    ] as const
    for (const [component, helper, props] of helpers) {
      const chosen = Object.fromEntries(props.map((prop) => [prop, project(component, prop)]))
      expect(helper(), `${component} ${props.join(", ")}`).toBe(helper(chosen as never))
    }
  })
})
