import { afterEach, describe, expect, it, vi } from "vitest"

import { componentDefaults, type DefaultsComponent } from "../registry/defaults.ts"
import {
  enumProps,
  markup,
  probes,
  timedProps,
  toastShowingAfter,
  toastsInView,
  tooltipOpenAfter,
  type Value,
} from "./support/defaults.tsx"

/*
 * The defaults catalogue describes the components as they ship, with the stock defaults module
 * every project starts from: each catalogued value is one the component takes and draws
 * differently, and each stock value is what the component does when the prop is left out.
 * Rendering is the oracle, so the catalogue cannot drift from the code.
 */

describe("the defaults catalogue", () => {
  it("has a probe for every catalogued prop", () => {
    for (const { component, prop } of enumProps) {
      expect(probes[component]?.[prop], `${component}.${prop}`).toBeDefined()
    }
    for (const key of timedProps) {
      const [component = "", prop = ""] = key.split(".")
      expect(componentDefaults[component as DefaultsComponent].props, key).toHaveProperty(prop)
    }
  })

  for (const { component, prop, spec } of enumProps) {
    const key = `${component}.${prop}`
    it(`${key}: the stock value is what the component does unset, and every value draws differently`, () => {
      const probe = probes[component]?.[prop]
      if (!probe) throw new Error(`No probe for ${key}`)
      expect(markup(probe, undefined)).toBe(markup(probe, spec.stock))
      const drawn = (spec.values as readonly Value[]).map((value) => markup(probe, value))
      expect(new Set(drawn).size, `${key} values ${spec.values.join(", ")}`).toBe(
        spec.values.length,
      )
    })
  }
})

describe("the timed defaults", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("tooltip.delay: a tooltip opens after the stock delay, with or without a provider", () => {
    const { stock } = componentDefaults.tooltip.props.delay
    vi.useFakeTimers()
    for (const inProvider of [true, false]) {
      expect(tooltipOpenAfter(stock - 50, { inProvider }), `in provider: ${inProvider}`).toBe(false)
      expect(tooltipOpenAfter(stock + 50, { inProvider }), `in provider: ${inProvider}`).toBe(true)
    }
  })

  it("toast.timeout: a toast closes itself after the stock timeout", () => {
    const { stock } = componentDefaults.toast.props.timeout
    vi.useFakeTimers()
    expect(toastShowingAfter(stock - 50)).toBe(true)
    expect(toastShowingAfter(stock + 1000)).toBe(false)
  })

  it("toast.limit: the stack keeps the stock number of toasts in view", () => {
    const { stock } = componentDefaults.toast.props.limit
    expect(toastsInView(stock + 2)).toBe(stock)
  })
})
