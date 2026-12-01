import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

import { registryItemSchema, registrySchema } from "shadcn/schema"
import { describe, expect, it } from "vitest"

import { buildAll, DEFAULT_BASE_URL } from "../scripts/lib/build.ts"
import { cssToRegistry } from "../scripts/lib/css-to-registry.ts"
import { presets } from "../tokens/presets/index.ts"
import { componentTokens } from "../tokens/schema.ts"

const root = path.resolve(import.meta.dirname, "..")
const outputs = buildAll({ root, baseUrl: DEFAULT_BASE_URL })
const items = [...outputs]
  .filter(([file]) => file.startsWith("public/r/") && file !== "public/r/registry.json")
  .map(([file, content]) => [file, JSON.parse(content)] as const)
const item = (name: string) => items.find(([, value]) => value.name === name)?.[1]

describe("generated registry", () => {
  it("is committed and up to date", () => {
    for (const [file, content] of outputs) {
      const target = path.join(root, file)
      expect(existsSync(target), `${file} exists`).toBe(true)
      expect(readFileSync(target, "utf8"), `${file} is stale: run npm run generate`).toBe(content)
    }
  })

  it("matches the shadcn registry schema", () => {
    const manifest = JSON.parse(outputs.get("registry.json") ?? "{}")
    expect(registrySchema.safeParse(manifest).error).toBeUndefined()
    for (const [file, value] of items) {
      expect(registryItemSchema.safeParse(value).error, file).toBeUndefined()
    }
  })

  it("links Hokusai items by URL, so a dependency never resolves to shadcn/ui", () => {
    for (const [file, value] of items) {
      for (const dependency of value.registryDependencies ?? []) {
        expect(dependency, file).toMatch(new RegExp(`^${DEFAULT_BASE_URL}/[a-z-]+\\.json$`))
      }
    }
  })

  it("lists source files that exist and inlines their content", () => {
    for (const [file, value] of items) {
      for (const source of value.files) {
        expect(existsSync(path.join(root, source.path)), `${file}: ${source.path}`).toBe(true)
        expect(source.content, `${file}: ${source.path}`).toBeTruthy()
      }
    }
  })

  it("ships a base item per preset that configures the @hokusai namespace", () => {
    const bases = ["hokusai", ...presets.slice(1).map((preset) => `hokusai-${preset.name}`)]
    for (const name of bases) {
      const base = item(name)
      expect(base?.type, name).toBe("registry:base")
      expect(base?.config.registries["@hokusai"]).toBe(`${DEFAULT_BASE_URL}/{name}.json`)
      expect(Object.keys(base?.css ?? {})).toContain("@media (prefers-reduced-motion: reduce)")
    }
  })

  it("writes every component token in every preset, so switching never leaves one behind", () => {
    for (const preset of presets) {
      const theme = item(`preset-${preset.name}`)
      expect(theme?.type).toBe("registry:theme")
      for (const name of componentTokens) expect(theme?.css[":root"]).toHaveProperty(`--${name}`)
    }
  })

  it("keeps every colour in cssVars and nothing else there", () => {
    // The shadcn CLI maps each cssVars key into @theme; a non-colour key would map onto itself.
    const value = item("preset-sumi")
    for (const mode of ["light", "dark"] as const) {
      for (const entry of Object.values<string>(value?.cssVars[mode] ?? {})) {
        expect(entry).toMatch(/^(oklch|#|rgb|hsl)/)
      }
    }
  })
})

describe("cssToRegistry", () => {
  it("splits @theme inline from the rest and keeps nesting", () => {
    const { theme, css } = cssToRegistry(
      `@custom-variant dark (&:is(.dark *));
@theme inline { --color-card: var(--card); }
@utility motion-fade {
  opacity: 1;
  &[data-starting-style],
  &[data-ending-style] { opacity: 0; }
}
@layer base { body { color: var(--foreground); } }`,
      "test.css",
    )
    expect(theme).toEqual({ "color-card": "var(--card)" })
    expect(css).toEqual({
      "@custom-variant dark (&:is(.dark *))": {},
      "@utility motion-fade": {
        opacity: "1",
        "&[data-starting-style], &[data-ending-style]": { opacity: "0" },
      },
      "@layer base": { body: { color: "var(--foreground)" } },
    })
  })

  it("rejects a rule that appears twice, which a JSON object cannot hold", () => {
    expect(() => cssToRegistry(":root { --a: 1; } :root { --b: 2; }", "test.css")).toThrow(/twice/)
  })
})
