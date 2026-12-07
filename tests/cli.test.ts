// @vitest-environment node
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { main, USAGE } from "../packages/cli/lib/cli.js"
import {
  defaultPreset as releaseDefaultPreset,
  dryRunOverwrites,
  hokusaiRegistry,
  indexUrl,
  presetItems,
  registryTemplate,
  releaseBaseUrl,
  releaseOf,
  resolveItems,
  suggestions,
  VERSION,
} from "../packages/cli/lib/hokusai.js"
import { RELEASE_BASE_URL, releaseBaseUrl as checkoutBaseUrl } from "../registry/release.ts"
import { buildAll } from "../scripts/lib/build.ts"
import { defaultPreset, presets } from "../tokens/presets/index.ts"

const root = path.resolve(import.meta.dirname, "..")
const built = buildAll({ root, baseUrl: RELEASE_BASE_URL })
const registryJson = built.get("public/r/registry.json")
const catalogueJson = built.get("public/config/catalogue.json")
if (!registryJson || !catalogueJson) throw new Error("The build publishes no registry or catalogue")
const index = JSON.parse(registryJson)
const template = registryTemplate(RELEASE_BASE_URL)

const projects: string[] = []
afterAll(() => {
  for (const dir of projects) rmSync(dir, { recursive: true, force: true })
})

/** A project directory holding the given components.json, or none. */
function project(config?: object): string {
  const dir = mkdtempSync(path.join(tmpdir(), "hokusai-ui-test-"))
  projects.push(dir)
  if (config) writeFileSync(path.join(dir, "components.json"), JSON.stringify(config))
  return dir
}

describe("the CLI's release", () => {
  it("is the registry release of the same version, at the same URL", () => {
    expect(releaseBaseUrl(VERSION)).toBe(RELEASE_BASE_URL)
    expect(releaseBaseUrl(VERSION, "http://127.0.0.1:4000/")).toBe(
      checkoutBaseUrl(VERSION, "http://127.0.0.1:4000"),
    )
    expect(indexUrl(template)).toBe(`${RELEASE_BASE_URL}/registry.json`)
    expect(releaseOf(template)).toBe(VERSION)
    expect(releaseOf("https://example.com/r/{name}.json")).toBeUndefined()
  })

  it("initialises every preset with an item the release publishes", () => {
    const names = new Set(index.items.map((item: { name: string }) => item.name))
    const items = presetItems(index)
    expect([...items.keys()].toSorted()).toEqual(presets.map((preset) => preset.name).toSorted())
    for (const item of items.values()) expect(names.has(item)).toBe(true)
    expect(items.get(defaultPreset.name)).toBe("hokusai")
    expect(releaseDefaultPreset(index)).toBe(defaultPreset.name)
  })

  it("names every preset in its help", () => {
    for (const preset of presets) expect(USAGE).toContain(preset.name)
  })
})

describe("components.json", () => {
  it("records the release as a URL template, in either form", () => {
    expect(hokusaiRegistry({ registries: { "@hokusai": template } })).toBe(template)
    expect(hokusaiRegistry({ registries: { "@hokusai": { url: template } } })).toBe(template)
    expect(hokusaiRegistry({ registries: { "@acme": template } })).toBeUndefined()
    expect(hokusaiRegistry(undefined)).toBeUndefined()
  })
})

describe("add's names", () => {
  it("maps bare names to the release's items, once each", () => {
    expect(resolveItems(["button", "dialog", "button", "preset-ember"], index, root)).toEqual({
      items: ["@hokusai/button", "@hokusai/dialog", "@hokusai/preset-ember"],
      errors: [],
    })
  })

  it("rejects unknown names with suggestions, and never passes one on", () => {
    const { items, errors } = resolveItems(["buton", "zzzzzz"], index, root)
    expect(items).toEqual([])
    expect(errors).toEqual([
      "Unknown Hokusai item: buton. Did you mean button?",
      "Unknown Hokusai item: zzzzzz.",
    ])
  })

  it("rejects other registries, URLs and the init items", () => {
    const { items, errors } = resolveItems(
      ["@shadcn/button", "@hokusai/button", "https://example.com/r/button.json", "hokusai-ember"],
      index,
      root,
    )
    expect(items).toEqual([])
    expect(errors).toEqual([
      "@shadcn/button is not a Hokusai item: npx hokusai-ui add installs Hokusai's items only.",
      "@hokusai/button is not a Hokusai item: npx hokusai-ui add installs Hokusai's items only.",
      "https://example.com/r/button.json is not a Hokusai item: npx hokusai-ui add installs Hokusai's items only.",
      "hokusai-ember sets Hokusai up: run npx hokusai-ui init instead.",
    ])
  })

  it("passes on a local item file, such as a preset exported from the showcase", () => {
    const dir = project()
    writeFileSync(path.join(dir, "preset-studio.json"), "{}")
    expect(resolveItems(["./preset-studio.json", "./missing.json"], index, dir)).toEqual({
      items: [path.join(dir, "preset-studio.json")],
      errors: ["./missing.json: no such file."],
    })
  })

  it("suggests the closest names first", () => {
    expect(suggestions("sheet", ["bottom-sheet", "card", "sheets"])).toEqual([
      "sheets",
      "bottom-sheet",
    ])
  })
})

/** A shadcn dry run report listing `files`, with its overwrite `warning`. */
const report = (files: string, warning = "") => `- Resolving items.
┌ shadcn add @hokusai/dialog (dry run)
│
${files}│
├ CSS
│ + 6 CSS variables added to src/index.css
│
${warning}│ 3 files, 5 deps, 6 CSS vars
│
│ Run with --diff to view changes.
│ Run with --view to view file contents.
└ Run without --dry-run to apply.
`

describe("the dry run report", () => {
  it("lists the files an add would overwrite", () => {
    const files = `├ Files (3) +1 new, ~1 overwrite, =1 skip
│ = src/lib/utils.ts              skip (identical)
│ ~ src/components/ui/button.tsx  overwrite
│ + src/components/ui/dialog.tsx  create
`
    expect(dryRunOverwrites(report(files, "⚠ 1 file will be overwritten.\n│\n"))).toEqual([
      "src/components/ui/button.tsx",
    ])
  })

  it("lists none when nothing would be overwritten", () => {
    expect(dryRunOverwrites(report(""))).toEqual([])
  })

  it("throws rather than read an unexpected report as no conflicts", () => {
    expect(() => dryRunOverwrites("Something else entirely")).toThrow("dry run report")
    expect(() => dryRunOverwrites(report("", "⚠ 2 files will be overwritten.\n"))).toThrow(
      "dry run report",
    )
  })
})

describe("hokusai", () => {
  const fetch = vi.fn(
    async (url: string) =>
      new Response(url.endsWith("/catalogue.json") ? catalogueJson : registryJson, { status: 200 }),
  )
  let printed: string[]

  beforeEach(() => {
    vi.stubGlobal("fetch", fetch)
    vi.stubEnv("HOKUSAI_REGISTRY_ORIGIN", "")
    printed = []
    const collect = (...args: unknown[]) => void printed.push(args.join(" "))
    vi.spyOn(console, "log").mockImplementation(collect)
    vi.spyOn(console, "error").mockImplementation(collect)
  })

  afterEach(() => {
    fetch.mockClear()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  const output = () => printed.join("\n")

  it("prints its help", async () => {
    expect(await main(["--help"])).toBe(0)
    expect(output()).toBe(USAGE)
  })

  it("rejects unknown commands and options", async () => {
    expect(await main(["frobnicate"])).toBe(1)
    expect(await main(["--bogus"])).toBe(1)
    expect(await main(["init", "button"])).toBe(1)
    expect(await main(["add", "button", "--force"])).toBe(1)
    expect(await main(["init", "--overwrite"])).toBe(1)
    expect(fetch).not.toHaveBeenCalled()
  })

  it("adds nothing where Hokusai is not set up", async () => {
    const dir = project({ registries: {} })
    expect(await main(["add", "button", "--cwd", dir])).toBe(1)
    expect(output()).toContain("Hokusai is not set up")
    expect(fetch).not.toHaveBeenCalled()
  })

  it("rejects unknown names against the project's release before it runs anything", async () => {
    const dir = project({ registries: { "@hokusai": template } })
    expect(await main(["add", "button", "buton", "--cwd", dir])).toBe(1)
    expect(fetch).toHaveBeenCalledWith(`${RELEASE_BASE_URL}/registry.json`)
    expect(output()).toContain("Unknown Hokusai item: buton. Did you mean button?")
    expect(output()).toContain("Nothing changed.")
  })

  it("leaves a project that is set up alone", async () => {
    const dir = project({ registries: { "@hokusai": template } })
    expect(await main(["init", "--cwd", dir])).toBe(0)
    expect(output()).toContain(`Hokusai v${VERSION} is already set up`)
    expect(output()).toContain("init --force")
    expect(fetch).not.toHaveBeenCalled()
  })

  it("never moves a project to another release", async () => {
    const other = registryTemplate(releaseBaseUrl("0.0.9"))
    const dir = project({ registries: { "@hokusai": other } })
    expect(await main(["init", "--cwd", dir])).toBe(0)
    expect(output()).toContain("Hokusai v0.0.9 is already set up")
    expect(await main(["init", "--force", "--cwd", dir])).toBe(1)
    expect(output()).toContain("npx hokusai-ui@0.0.9 init --force")
    expect(fetch).not.toHaveBeenCalled()
  })

  it("asks for --force before it changes a shadcn/ui setup", async () => {
    const config = {
      style: "new-york",
      registries: { "@acme": "https://acme.example/r/{name}.json" },
    }
    const dir = project(config)
    expect(await main(["init", "--cwd", dir])).toBe(1)
    expect(output()).toContain("keeping your other registries")
    expect(output()).toContain("npx hokusai-ui init --force")
    expect(JSON.parse(readFileSync(path.join(dir, "components.json"), "utf8"))).toEqual(config)
  })

  it("rejects an unknown preset", async () => {
    expect(await main(["init", "--preset", "sepia", "--cwd", project()])).toBe(1)
    expect(output()).toContain("Unknown preset: sepia")
  })

  it("rejects options of another command, before it reads anything", async () => {
    expect(await main(["check", "--yes"])).toBe(1)
    expect(await main(["add", "button", "--strict"])).toBe(1)
    expect(await main(["init", "--json"])).toBe(1)
    expect(await main(["init", "--yes", "--config", "hokusai.json", "--cwd", project()])).toBe(1)
    expect(
      await main(["init", "--preset", "ember", "--config", "x.json", "--cwd", project()]),
    ).toBe(1)
    expect(output()).toContain("--config and --preset each choose the setup")
    expect(fetch).not.toHaveBeenCalled()
  })

  it("never lets init change a project's hokusai.json, pointing at refresh", async () => {
    const dir = project({ registries: { "@hokusai": template } })
    writeFileSync(path.join(dir, "hokusai.json"), JSON.stringify({ preset: "sumi" }))
    expect(await main(["init", "--preset", "ember", "--cwd", dir])).toBe(1)
    expect(output()).toContain("npx hokusai-ui refresh --preset ember")
    expect(await main(["init", "--config", "other.json", "--cwd", dir])).toBe(1)
    expect(output()).toContain("npx hokusai-ui refresh --config other.json")
    expect(readFileSync(path.join(dir, "hokusai.json"), "utf8")).toBe('{"preset":"sumi"}')
    expect(fetch).not.toHaveBeenCalled()
  })

  it("refuses to add a preset over a project's hokusai.json, pointing at refresh", async () => {
    const dir = project({ registries: { "@hokusai": template } })
    writeFileSync(path.join(dir, "hokusai.json"), JSON.stringify({ preset: "sumi" }))
    expect(await main(["add", "button", "preset-ember", "--cwd", dir])).toBe(1)
    expect(output()).toContain("npx hokusai-ui refresh --preset ember")
    expect(output()).toContain("Nothing changed.")
    // Only the release's item list was read: nothing ran.
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it("adds nothing when the project's hokusai.json is not valid for its release", async () => {
    const dir = project({ registries: { "@hokusai": template } })
    const invalid = JSON.stringify({ preset: "sumi", defaults: { button: { size: "huge" } } })
    writeFileSync(path.join(dir, "hokusai.json"), invalid)
    expect(await main(["add", "dialog", "--cwd", dir])).toBe(1)
    expect(output()).toContain("is not a valid Hokusai configuration")
    expect(readdirSync(dir).toSorted()).toEqual(["components.json", "hokusai.json"])
    expect(readFileSync(path.join(dir, "hokusai.json"), "utf8")).toBe(invalid)
  })

  it("checks nothing where Hokusai is not set up", async () => {
    expect(await main(["check", "--cwd", project({ registries: {} })])).toBe(1)
    expect(output()).toContain("Hokusai is not set up")
    expect(fetch).not.toHaveBeenCalled()
  })
})
