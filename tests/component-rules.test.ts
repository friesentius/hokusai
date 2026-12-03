// @vitest-environment node
import { readFileSync } from "node:fs"
import path from "node:path"

import type { Declaration } from "postcss"
import { describe, expect, it } from "vitest"

import {
  compileFor,
  components,
  contextOf,
  parseCss,
  root,
  utilityDeclarations,
} from "./support/tailwind.ts"

/**
 * The rules that keep components themeable: every colour, radius, shadow,
 * duration and curve the components' classes emit comes from a token, so a
 * preset reaches all of it. Checked on the CSS Tailwind generates for each
 * component, which is what ships.
 */
const palette =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
const timing = /^(?:transition-duration|animation-duration|--tw-duration|transition|animation)$/
const easing = /^(?:transition-timing-function|animation-timing-function|--tw-ease)$/
const radius = /^border(?:-[a-z]+)*-radius$/
/** What shadow-none emits: no shadow at all, so nothing for a preset to reach. */
const noShadow = (prop: string, value: string) => prop === "--tw-shadow" && value === "0 0 #0000"

type Rule = (decl: Declaration) => boolean

const rules: Array<[string, Rule]> = [
  [
    "literal colours",
    ({ prop, value }) =>
      !noShadow(prop, value) &&
      /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/i.test(value),
  ],
  [
    "Tailwind palette colours",
    ({ value }) =>
      new RegExp(`var\\(--color-(?:black|white|(?:${palette})-\\d{2,3})\\)`).test(value),
  ],
  [
    "ring-foreground outlines (use border or --ring)",
    // The control role falls back to the foreground where a project's tokens predate it.
    ({ prop, value }) =>
      prop === "--tw-ring-color" &&
      value.includes("var(--foreground)") &&
      !value.startsWith("var(--control,"),
  ],
  [
    "numeric durations (use duration-fast/base/slow)",
    ({ prop, value }) => timing.test(prop) && /(?:^|[\s,(])\d*\.?\d+m?s\b/.test(value),
  ],
  [
    "stock easings (use ease-standard/enter/exit)",
    ({ prop, value }) =>
      easing.test(prop) &&
      /var\(--ease-(?:in|out|in-out)\)|^(?:linear|ease|ease-in|ease-out|ease-in-out)$|cubic-bezier\(|steps\(/.test(
        value,
      ),
  ],
  [
    "stock shadows (use role shadows)",
    ({ prop, value }) =>
      prop === "--tw-shadow" && !noShadow(prop, value) && !/^var\(--[\w-]+(?:,.*)?\)$/.test(value),
  ],
  [
    "stock radii (use component radius tokens)",
    // A radius may derive from a component token, as an inner corner does from its container's,
    // or match its container's outright: a layer drawn over its own component's shape.
    ({ prop, value }) =>
      radius.test(prop) && value !== "inherit" && !/var\(--[\w-]+-radius[,)]/.test(value),
  ],
  [
    "dark: variants (tokens carry the mode)",
    (decl) =>
      contextOf(decl).some(
        (entry) => /(?:^|[^\w-])\.dark\b/.test(entry) || entry.includes("prefers-color-scheme"),
      ),
  ],
  [
    "physical sides (use logical ps-, pe-, ms-, me-, start-, end- so RTL mirrors)",
    ({ prop }) =>
      /^(?:padding|margin)-(?:left|right)$|^(?:left|right)$|^border-(?:left|right)-width$/.test(
        prop,
      ),
  ],
  [
    "keyframe animations other than a component's own hokusai-* loop (use transitions on data-starting-style)",
    ({ prop, value }) =>
      prop.startsWith("animation") &&
      !(prop === "animation" && (value === "none" || /^hokusai-[\w-]+ /.test(value))),
  ],
]

/** Whether a declaration applies only under reduced motion, from the OS or a data-motion subtree. */
const reduced = (decl: Declaration) =>
  contextOf(decl).some(
    (entry) => entry.includes("prefers-reduced-motion") || entry.includes('data-motion="reduced"'),
  )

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
