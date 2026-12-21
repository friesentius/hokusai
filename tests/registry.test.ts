import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

import { parse } from "postcss"
import { parseSync } from "rolldown/utils"
import { describe, expect, it } from "vitest"

import { sourceItems, type SourceItem } from "../registry/items.ts"
import { buildAll } from "../scripts/lib/build.ts"
import {
  componentCss,
  pinDependencies,
  sha,
  type HokusaiIndex,
  type HokusaiItem,
} from "../scripts/lib/hokusai-registry.ts"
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
const outputs = buildAll({ root })
const index = JSON.parse(outputs.get("public/h/index.json") ?? "{}") as HokusaiIndex
const items = [...outputs]
  .filter(([file]) => file.startsWith("public/h/") && file !== "public/h/index.json")
  .map(([file, content]) => [file, JSON.parse(content) as HokusaiItem] as const)
const item = (name: string) => items.find(([, value]) => value.name === name)?.[1]

/** The custom properties a rule of an item's CSS sets, by selector. */
function declarations(css: string | undefined, selector: string): string[] {
  const names: string[] = []
  parse(css ?? "").walkRules(selector, (rule) => {
    rule.each((node) => void (node.type === "decl" && names.push(node.prop)))
  })
  return names
}

describe("generated registry", () => {
  it("is committed and up to date", () => {
    for (const [file, content] of outputs) {
      const target = path.join(root, file)
      expect(existsSync(target), `${file} exists`).toBe(true)
      expect(readFileSync(target, "utf8"), `${file} is stale: run npm run generate`).toBe(content)
    }
  })

  it("publishes every item its index lists, with the hashes the index gives", () => {
    expect(index.items.map((entry) => entry.name)).toEqual(items.map(([, value]) => value.name))
    for (const entry of index.items) {
      const published = item(entry.name)
      expect(published, entry.name).toBeDefined()
      expect(entry.files.map((file) => file.sha)).toEqual(
        published?.files.map((file) => sha(file.content)),
      )
      expect(entry.css).toBe(published?.css ? sha(published.css) : undefined)
    }
  })

  it("links Hokusai items by name, each one the release publishes", () => {
    const names = new Set(index.items.map((entry) => entry.name))
    for (const [file, value] of items) {
      for (const name of value.requires ?? []) {
        expect(names.has(name), `${file} requires ${name}`).toBe(true)
      }
    }
  })

  it("pins every package an item installs to the version Hokusai is built and tested on", () => {
    const tested: Record<string, string> = JSON.parse(
      readFileSync(path.join(root, "package.json"), "utf8"),
    ).dependencies
    for (const [file, each] of items) {
      for (const dependency of each.dependencies ?? []) {
        // react-is follows the project's React, so it installs as the project has it.
        if (dependency === "react-is") continue
        const name = dependency.replace(/(?<=.)@.*$/, "")
        expect(dependency, file).toBe(`${name}@${tested[name]}`)
      }
    }
    const entry = index.items.find((each) => each.name === "chart")
    expect(entry?.dependencies).toEqual(item("chart")?.dependencies)
  })

  it("refuses an item that names a version, or a package Hokusai is not built on", () => {
    const bare = item("button")!
    expect(() =>
      pinDependencies({ ...bare, dependencies: ["recharts@^3"] }, { recharts: "3.10.1" }),
    ).toThrow("names recharts@^3 with a version")
    expect(() => pinDependencies({ ...bare, dependencies: ["left-pad"] }, {})).toThrow(
      "needs left-pad, which package.json does not install",
    )
  })

  it("lists source files that exist and inlines their content", () => {
    for (const source of sourceItems) {
      for (const file of source.files) {
        expect(existsSync(path.join(root, file.path)), `${source.name}: ${file.path}`).toBe(true)
      }
    }
    for (const [file, value] of items) {
      for (const each of value.files) expect(each.content, `${file}: ${each.path}`).toBeTruthy()
    }
  })

  it("ships a base item per preset: the token layer, reduced motion and cn()", () => {
    const bases = ["hokusai", ...presets.slice(1).map((preset) => `hokusai-${preset.name}`)]
    for (const name of bases) {
      const base = item(name)
      expect(base?.type, name).toBe("base")
      expect(base?.requires, name).toEqual(["utils"])
      expect(base?.css, name).toContain("@media (prefers-reduced-motion: reduce)")
    }
  })

  it("writes every component token in every preset, so switching never leaves one behind", () => {
    for (const preset of presets) {
      const theme = item(`preset-${preset.name}`)
      expect(theme?.type).toBe("theme")
      const written = declarations(theme?.css, ":root")
      for (const name of componentTokens) expect(written).toContain(`--${name}`)
    }
  })
})

/** An item and every Hokusai item it pulls in, as `add` installs them. */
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
    // Every dependency is pinned, as recharts@3.10.1 is; the package is the name before it.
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

describe("component CSS", () => {
  it("holds @theme inline blocks of tokens and hokusai-* keyframes", () => {
    const css = `@theme inline {
  --radius-progress: var(--progress-radius);
  @keyframes hokusai-fade { 50% { opacity: 0.35; } }
}`
    expect(componentCss(css, "test.css")).toBe(css)
  })

  it("rejects anything else in @theme inline", () => {
    expect(() => componentCss("@theme inline { .a { color: red; } }", "test.css")).toThrow(
      /test\.css:1: @theme inline may only hold custom properties and keyframes/,
    )
  })

  it("rejects keyframes not named hokusai-*, which could clash with the project's", () => {
    expect(() =>
      componentCss("@theme inline { @keyframes fade { to { opacity: 0; } } }", "test.css"),
    ).toThrow(/named hokusai-\*, not fade/)
  })

  it("rejects a rule or another at-rule outside @theme inline", () => {
    for (const css of [":root { --a: 1; }", "@theme { --a: 1; }", "@utility x { opacity: 1; }"]) {
      expect(() => componentCss(css, "test.css"), css).toThrow(/only hold @theme inline blocks/)
    }
  })
})
