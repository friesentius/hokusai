import { describe, expect, it } from "vitest"

import { componentEntries } from "../apps/showcase/src/setup/components.ts"
import { stepTokens } from "../apps/showcase/src/setup/state.ts"
import { catalogue, groups } from "../apps/showcase/src/preview/catalogue.ts"
import { componentDefaults } from "../registry/defaults.ts"
import { componentTokens, tokenByName } from "../tokens/schema.ts"

/** Values that occur more than once. */
function repeats<T>(values: readonly T[]): T[] {
  return values.filter((value, index) => values.indexOf(value) !== index)
}

describe("the setup's Components step", () => {
  it("gives every component token exactly one component", () => {
    const tokens = componentEntries.flatMap((entry) => entry.tokens)
    expect(repeats(tokens)).toEqual([])
    expect(tokens.toSorted()).toEqual([...componentTokens].toSorted())
  })

  it("gives every configurable default exactly one component", () => {
    const defaults = componentEntries.flatMap((entry) => (entry.defaults ? [entry.defaults] : []))
    expect(repeats(defaults)).toEqual([])
    expect(defaults.toSorted()).toEqual(Object.keys(componentDefaults).toSorted())
  })

  it("has a control for every token, so none is only a text field", () => {
    for (const entry of componentEntries) {
      if (entry.tokens.length > 0) expect(entry.Controls, entry.id).toBeDefined()
    }
  })

  it("names each component and its group as the showcase catalogue does", () => {
    const ids = componentEntries.map((entry) => entry.id)
    expect(repeats(ids)).toEqual([])
    for (const entry of componentEntries) {
      const shown = catalogue.find((item) => item.slug === entry.id)
      expect(shown, entry.id).toBeDefined()
      expect(entry.group, entry.id).toBe(shown?.group)
    }
    // Entries run through the catalogue's groups in its order.
    const order = componentEntries.map((entry) => groups.indexOf(entry.group))
    expect(order).toEqual(order.toSorted((a, b) => a - b))
  })

  it("leaves the whole-system steps only whole-system tokens", () => {
    for (const step of ["colour", "shape", "type", "motion"] as const) {
      for (const name of stepTokens[step]) {
        expect(tokenByName.get(name)?.group, `${step}: ${name}`).not.toBe("component")
      }
    }
    expect([...stepTokens.components].toSorted()).toEqual([...componentTokens].toSorted())
  })
})
