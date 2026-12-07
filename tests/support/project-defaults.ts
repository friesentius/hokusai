import { componentDefaults } from "../../registry/defaults.ts"

/*
 * A project whose every default differs from the stock value: for a choice, the first catalogued
 * value that is not stock; for a number, a value in range that is not stock. Tests mock
 * `@/lib/hokusai-defaults` with it to see every component follow a project's defaults.
 */

const numbers: Record<string, number> = {
  "tooltip.delay": 200,
  "toast.timeout": 3000,
  "toast.limit": 2,
}

export const projectDefaults = Object.fromEntries(
  Object.entries(componentDefaults).map(([component, entry]) => [
    component,
    Object.fromEntries(
      Object.entries(entry.props).map(([prop, spec]) => {
        const key = `${component}.${prop}`
        if (spec.type === "integer") {
          const value = numbers[key]
          if (value === undefined || value === spec.stock) throw new Error(`No project ${key}`)
          return [prop, value]
        }
        const value = (spec.values as readonly (string | number)[]).find(
          (each) => each !== spec.stock,
        )
        return [prop, value]
      }),
    ),
  ]),
) as Record<string, Record<string, string | number>>
