// @vitest-environment node
import { describe, expect, it } from "vitest"

import { sourceItems } from "../registry/items.ts"
import { rules } from "./support/rules.ts"
import { compileFor, contextOf, parseCss, utilityDeclarations } from "./support/tailwind.ts"

/**
 * The blocks keep to the components' rules, so a preset reaches every colour, shadow, duration
 * and curve in them too. One exception: a block may round a surface with the preset's own radius
 * scale (rounded-sm to rounded-xl, rounded-pill), since a block's surfaces are not components with a radius
 * token of their own.
 */
const presetRadius = (value: string) =>
  /^(?:var\(--radius\)|calc\(var\(--radius\) \* [\d.]+\))$/.test(value)

const blockRules = rules.map(
  ([name, breaks]) =>
    [
      name,
      name.startsWith("stock radii")
        ? (decl: Parameters<typeof breaks>[0]) => breaks(decl) && !presetRadius(decl.value)
        : breaks,
    ] as const,
)

const blocks = sourceItems.filter(
  (item) => item.type === "registry:block" || item.type === "registry:hook",
)

describe.each(blocks.map((item) => [item.name, item.files.map((file) => file.path)] as const))(
  "the %s block",
  (_name, sources) => {
    it.each(blockRules)("emits no %s", async (_rule, breaks) => {
      const css = parseCss(await compileFor(sources))
      const offending = utilityDeclarations(css)
        .filter(breaks)
        .map((decl) => `${contextOf(decl).join(" ")} { ${decl.prop}: ${decl.value} }`)
      expect(offending).toEqual([])
    })
  },
)
