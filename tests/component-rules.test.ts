import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

/**
 * The rules that keep components themeable: every colour, radius, shadow,
 * duration and curve comes from a token, so a preset reaches all of it.
 */
const dir = path.resolve(import.meta.dirname, "../registry/hokusai/ui")
const sources = readdirSync(dir)
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => [file, readFileSync(path.join(dir, file), "utf8")] as const)

const rules: Array<[string, RegExp]> = [
  ["literal colours", /#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab)\(/i],
  [
    "Tailwind palette colours",
    /\b(?:bg|text|border|ring|outline|fill|stroke|shadow|from|to|via|decoration)-(?:black|white|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})\b/,
  ],
  ["ring-foreground outlines (use border or --ring)", /ring-foreground\//],
  ["numeric durations (use duration-fast/base/slow)", /\bduration-\d+/],
  ["stock easings (use ease-standard/enter/exit)", /\bease-(?:in|out|in-out|linear)\b/],
  ["stock shadows (use role shadows)", /\bshadow-(?:2xs|xs|sm|md|lg|xl|2xl)\b/],
  ["stock radii (use component radius tokens)", /\brounded-(?:xs|sm|md|lg|xl|2xl|3xl|4xl|full)\b/],
  ["dark: variants (tokens carry the mode)", /\bdark:/],
  ["keyframe animations (use transitions on data-starting-style)", /\banimate-(?:in|out)\b/],
]

describe.each(sources)("%s", (_file, source) => {
  it.each(rules)("has no %s", (_rule, pattern) => {
    expect(source).not.toMatch(pattern)
  })
})
