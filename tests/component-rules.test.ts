// @vitest-environment node
import { readFileSync } from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

import { reduced, rules } from "./support/rules.ts"
import {
  compileFor,
  components,
  contextOf,
  parseCss,
  root,
  utilityDeclarations,
} from "./support/tailwind.ts"

describe.each(components.map(({ name, sources, css }) => [name, sources, css] as const))(
  "%s",
  (_name, sources, componentCss) => {
    it.each(rules)("emits no %s", async (_rule, breaks) => {
      const css = parseCss(await compileFor(sources))
      const offending = utilityDeclarations(css)
        .filter(breaks)
        .map((decl) => `${contextOf(decl).join(" ")} { ${decl.prop}: ${decl.value} }`)
      expect(offending).toEqual([])
    })

    it("loops only on its own keyframes, timed from the motion tokens, and only fades or stops under reduced motion", async () => {
      const css = parseCss(await compileFor(sources))
      const animations = utilityDeclarations(css).filter((decl) => decl.prop === "animation")
      const loops = animations.filter((decl) => decl.value !== "none")
      if (loops.length === 0) return
      const own = parseCss(readFileSync(path.join(root, componentCss ?? ""), "utf8"))
      const keyframes = new Map<string, string[]>()
      own.walkAtRules("keyframes", (rule) => {
        const props: string[] = []
        rule.walkDecls((decl) => void props.push(decl.prop))
        keyframes.set(rule.params, props)
      })
      for (const loop of loops) {
        const [name = ""] = loop.value.split(" ")
        expect(keyframes.has(name), `${name} is defined in ${componentCss}`).toBe(true)
        expect(loop.value).toMatch(/calc\(var\(--motion-(?:fast|base|slow)\) ?\* ?[\d.]+\)/)
        expect(loop.value).toMatch(/var\(--motion-ease-(?:standard|enter|exit)\)/)
      }
      const calm = animations.filter(reduced)
      for (const media of ["prefers-reduced-motion", 'data-motion="reduced"']) {
        expect(
          calm.some((decl) => contextOf(decl).some((entry) => entry.includes(media))),
          `a reduced form under ${media}`,
        ).toBe(true)
      }
      for (const decl of calm.filter((each) => each.value !== "none")) {
        const [name = ""] = decl.value.split(" ")
        expect(new Set(keyframes.get(name)), `${name} under reduced motion only fades`).toEqual(
          new Set(["opacity"]),
        )
      }
    })
  },
)
