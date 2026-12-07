import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

import { parseSync } from "rolldown/utils"
import { registryItemSchema, registrySchema } from "shadcn/schema"
import { describe, expect, it } from "vitest"

import { sourceItems, type SourceItem } from "../registry/items.ts"
import { RELEASE_BASE_URL } from "../registry/release.ts"
import { buildAll } from "../scripts/lib/build.ts"
import { cssToRegistry } from "../scripts/lib/css-to-registry.ts"
import { presets } from "../tokens/presets/index.ts"
import { componentTokens } from "../tokens/schema.ts"
import {
  compileFor,
  contextOf,
  parseCss,
  tokenLayer,
  utilityDeclarations,
} from "./support/tailwind.ts"

const root = path.resolve(import.meta.dirname, "..")
const outputs = buildAll({ root, baseUrl: RELEASE_BASE_URL })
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
        expect(dependency.startsWith(`${RELEASE_BASE_URL}/`), `${file}: ${dependency}`).toBe(true)
        expect(dependency.slice(RELEASE_BASE_URL.length), file).toMatch(/^\/[a-z-]+\.json$/)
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
      expect(base?.config.registries["@hokusai"]).toBe(`${RELEASE_BASE_URL}/{name}.json`)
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

/** An item and every Hokusai item it pulls in, as `shadcn add` installs them. */
function installedWith(source: SourceItem): SourceItem[] {
  const found = new Map<string, SourceItem>()
  const visit = (name: string) => {
    const entry = sourceItems.find((candidate) => candidate.name === name)
    if (!entry || found.has(name)) return
    found.set(name, entry)
    for (const dependency of entry.registryDependencies ?? []) visit(dependency)
  }
  visit(source.name)
  return [...found.values()]
}

describe.each(
  sourceItems
    .filter((entry) => ["registry:ui", "registry:block", "registry:hook"].includes(entry.type))
    .map((entry) => [entry.name, entry]),
)("the %s item installed on its own", (_name, entry) => {
  const sources = entry.files.map((file) => file.path)
  const installed = installedWith(entry)

  it("declares every package and Hokusai item its files import", () => {
    // A dependency may pin a range, as recharts@^3 does; the package is the name before it.
    const packages = new Set(
      installed.flatMap((each) =>
        (each.dependencies ?? []).map((dependency) => dependency.replace(/(?<=.)@.*$/, "")),
      ),
    )
    // A local import may also name a sibling file published in the same item, such as a
    // component's own server-safe variants module, rather than another Hokusai item.
    const names = new Set(
      installed.flatMap((each) => [
        each.name,
        ...each.files.map((file) => path.basename(file.path).replace(/\.[^.]+$/, "")),
      ]),
    )
    // The project defaults module comes with the base item every project is set up from, and
    // the CLI then writes the project's own. No item lists it, so an add never overwrites it.
    names.add("hokusai-defaults")
    for (const source of sources) {
      const { module, errors } = parseSync(source, readFileSync(path.join(root, source), "utf8"))
      expect(errors, source).toEqual([])
      const specifiers = [
        ...module.staticImports.map((each) => each.moduleRequest.value),
        ...module.staticExports.flatMap((each) =>
          each.entries.flatMap((binding) =>
            binding.moduleRequest ? [binding.moduleRequest.value] : [],
          ),
        ),
      ]
      for (const specifier of specifiers) {
        if (specifier === "react") continue
        const local = /^@\/(?:components\/(?:ui|blocks)|lib|hooks)\/(.+)$/.exec(specifier)
        if (local) {
          expect(names, `${source} imports ${specifier}`).toContain(local[1])
          continue
        }
        const pkg = specifier.startsWith("@")
          ? specifier.split("/").slice(0, 2).join("/")
          : specifier.split("/")[0]
        expect(packages, `${source} imports ${specifier}`).toContain(pkg)
      }
    }
  })

  it("brings the component tokens its classes use", async () => {
    const own = installed.flatMap((each) => (each.css ? [each.css] : []))
    expect(await compileFor(sources, own)).toBe(await compileFor(sources))
  })
})

describe("the blocks", () => {
  const blocks = sourceItems.filter((entry) => entry.type === "registry:block")

  it("install into the components alias's blocks folder, under their own names", () => {
    for (const block of blocks) {
      for (const file of block.files) {
        expect(file.type, block.name).toBe("registry:component")
        expect(file.path, block.name).toMatch(/^registry\/hokusai\/blocks\/[a-z-]+\.tsx?$/)
        expect(file.target, block.name).toBe(`@components/blocks/${path.basename(file.path)}`)
      }
    }
  })

  it("give each pattern exactly one category", () => {
    const patterns = blocks.filter((block) => block.categories)
    for (const pattern of patterns) expect(pattern.categories, pattern.name).toHaveLength(1)
    expect(patterns.length).toBeGreaterThan(0)
  })
})

describe.each(["checkbox", "radio-group", "switch"])(
  "the %s item in a project whose tokens predate the control colour",
  (name) => {
    const mapping = "  --color-control: var(--control);\n"
    const entry = sourceItems.find((candidate) => candidate.name === name)
    const installed = entry ? installedWith(entry) : []

    it("outlines the control in the foreground at 55%", async () => {
      expect(tokenLayer).toContain(mapping)
      const css = await compileFor(
        installed.flatMap((each) => each.files.map((file) => file.path)),
        installed.flatMap((each) => (each.css ? [each.css] : [])),
        tokenLayer.replace(mapping, ""),
      )
      const outline = utilityDeclarations(parseCss(css)).filter((decl) =>
        contextOf(decl).includes(".border-control"),
      )
      expect(outline.map((decl) => `${decl.prop}: ${decl.value}`)).toEqual([
        "border-color: var(--control, var(--foreground))",
        "border-color: var(--control, color-mix(in oklab, var(--foreground) 55%, transparent))",
      ])
    })
  },
)

describe("the slider item in a project whose tokens predate the control colour", () => {
  const mapping = "  --color-control: var(--control);\n"
  const entry = sourceItems.find((candidate) => candidate.name === "slider")
  const installed = entry ? installedWith(entry) : []

  it("outlines the rail in the foreground at 55%", async () => {
    expect(tokenLayer).toContain(mapping)
    const css = await compileFor(
      installed.flatMap((each) => each.files.map((file) => file.path)),
      installed.flatMap((each) => (each.css ? [each.css] : [])),
      tokenLayer.replace(mapping, ""),
    )
    const outline = utilityDeclarations(parseCss(css)).filter(
      (decl) => contextOf(decl).includes(".ring-control") && decl.prop === "--tw-ring-color",
    )
    expect(outline.map((decl) => decl.value)).toEqual([
      "var(--control, var(--foreground))",
      "var(--control, color-mix(in oklab, var(--foreground) 55%, transparent))",
    ])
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

  it("lifts keyframes out of @theme inline into css, where the shadcn CLI puts them back", () => {
    const { theme, css } = cssToRegistry(
      `@theme inline {
  --radius-progress: var(--progress-radius);
  @keyframes hokusai-fade { 50% { opacity: 0.35; } }
}`,
      "test.css",
    )
    expect(theme).toEqual({ "radius-progress": "var(--progress-radius)" })
    expect(css).toEqual({ "@keyframes hokusai-fade": { "50%": { opacity: "0.35" } } })
  })

  it("rejects anything else in @theme inline", () => {
    expect(() => cssToRegistry("@theme inline { .a { color: red; } }", "test.css")).toThrow(
      /custom properties and keyframes/,
    )
  })

  it("rejects a rule that appears twice, which a JSON object cannot hold", () => {
    expect(() => cssToRegistry(":root { --a: 1; } :root { --b: 2; }", "test.css")).toThrow(/twice/)
  })
})
