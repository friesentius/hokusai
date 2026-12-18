// @vitest-environment node
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { main, USAGE } from "../packages/cli/lib/cli.js"
import {
  defaultPreset as releaseDefaultPreset,
  hokusaiRegistry,
  presetItems,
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
const built = buildAll({ root })
const indexJson = built.get("public/h/index.json")
const catalogueJson = built.get("public/config/catalogue.json")
if (!indexJson || !catalogueJson) throw new Error("The build publishes no registry or catalogue")
/** The release's item list, as the CLI reads it for names and presets. */
const index = {
  items: (JSON.parse(indexJson).items as { name: string; type: string }[]).map((item) => ({
    name: item.name,
    type: `registry:${item.type}`,
  })),
}
/** The `@hokusai` entry the shadcn CLI recorded in components.json, for a release before v0.3.0. */
const shadcnTemplate =
  "https://raw.githubusercontent.com/friesentius/hokusai/refs/tags/v0.2.0/public/r/{name}.json"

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

/** A project Hokusai's engine set up from a release, as its lock records it. */
function locked(version = VERSION): string {
  const dir = project()
  const lock = {
    lockfileVersion: 1,
    release: version,
    registry: releaseBaseUrl(version),
    project: {
      framework: "vite",
      rsc: false,
      tsx: true,
      stylesheet: "src/index.css",
      aliases: {
        components: "@/components",
        ui: "@/components/ui",
        lib: "@/lib",
        utils: "@/lib/utils",
        hooks: "@/hooks",
      },
    },
    items: { hokusai: { requested: true }, utils: { requested: false } },
    files: {},
  }
  writeFileSync(path.join(dir, "hokusai-lock.json"), JSON.stringify(lock))
  return dir
}

describe("the CLI's release", () => {
  it("is the registry release of the same version, at the same URL", () => {
    expect(releaseBaseUrl(VERSION)).toBe(RELEASE_BASE_URL)
    expect(releaseBaseUrl(VERSION, "http://127.0.0.1:4000/")).toBe(
      checkoutBaseUrl(VERSION, "http://127.0.0.1:4000"),
    )
    expect(RELEASE_BASE_URL).toMatch(/\/public\/h$/)
    expect(releaseOf(RELEASE_BASE_URL)).toBe(VERSION)
    expect(releaseOf(shadcnTemplate)).toBe("0.2.0")
    expect(releaseOf("https://example.com/h")).toBeUndefined()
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

describe("components.json of a project installed through the shadcn CLI", () => {
  it("records the release as a URL template, in either form, read as its registry", () => {
    const registry = shadcnTemplate.replace("/{name}.json", "")
    expect(hokusaiRegistry({ registries: { "@hokusai": shadcnTemplate } })).toBe(registry)
    expect(hokusaiRegistry({ registries: { "@hokusai": { url: shadcnTemplate } } })).toBe(registry)
    expect(hokusaiRegistry({ registries: { "@acme": shadcnTemplate } })).toBeUndefined()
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

describe("hokusai", () => {
  const fetch = vi.fn(async (url: string) => {
    const file = built.get(`public/${url.split("/public/")[1]}`)
    return file === undefined ? new Response("", { status: 404 }) : new Response(file)
  })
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

  it("sends a project installed through the shadcn CLI to migrate", async () => {
    const dir = project({ registries: { "@hokusai": shadcnTemplate } })
    expect(await main(["add", "button", "--cwd", dir])).toBe(1)
    expect(output()).toContain("npx hokusai-ui migrate")
    expect(await main(["init", "--cwd", dir])).toBe(1)
    expect(fetch).not.toHaveBeenCalled()
  })

  it("rejects unknown names against the project's release before it runs anything", async () => {
    const dir = locked()
    expect(await main(["add", "button", "buton", "--cwd", dir])).toBe(1)
    expect(fetch).toHaveBeenCalledWith(`${releaseBaseUrl(VERSION)}/index.json`)
    expect(output()).toContain("Unknown Hokusai item: buton. Did you mean button?")
    expect(output()).toContain("Nothing changed.")
  })

  it("leaves a project that is set up alone", async () => {
    const dir = locked()
    expect(await main(["init", "--cwd", dir])).toBe(0)
    expect(output()).toContain(`Hokusai v${VERSION} is already set up`)
    expect(output()).toContain("init --force")
    expect(fetch).not.toHaveBeenCalled()
  })

  it("never moves a project to another release", async () => {
    const dir = locked("0.0.9")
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
    expect(output()).toContain("leaves components.json and your other registries as they are")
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
    const dir = locked()
    writeFileSync(path.join(dir, "hokusai.json"), JSON.stringify({ preset: "sumi" }))
    expect(await main(["init", "--preset", "ember", "--cwd", dir])).toBe(1)
    expect(output()).toContain("npx hokusai-ui refresh --preset ember")
    expect(await main(["init", "--config", "other.json", "--cwd", dir])).toBe(1)
    expect(output()).toContain("npx hokusai-ui refresh --config other.json")
    expect(readFileSync(path.join(dir, "hokusai.json"), "utf8")).toBe('{"preset":"sumi"}')
    expect(fetch).not.toHaveBeenCalled()
  })

  it("refuses to add a preset over a project's hokusai.json, pointing at refresh", async () => {
    const dir = locked()
    writeFileSync(path.join(dir, "hokusai.json"), JSON.stringify({ preset: "sumi" }))
    expect(await main(["add", "button", "preset-ember", "--cwd", dir])).toBe(1)
    expect(output()).toContain("npx hokusai-ui refresh --preset ember")
    expect(output()).toContain("Nothing changed.")
    // Only the release's item list was read: nothing ran.
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it("writes no preset's tokens on add --dry-run", async () => {
    const dir = locked()
    const sheet = '@import "tailwindcss";\n'
    mkdirSync(path.join(dir, "src"))
    writeFileSync(path.join(dir, "src/index.css"), sheet)
    const preset = path.join(dir, "preset-mine.json")
    const item = {
      name: "preset-mine",
      type: "registry:theme",
      cssVars: { light: { brand: "red" } },
    }
    writeFileSync(preset, JSON.stringify(item))
    expect(await main(["add", preset, "--dry-run", "--cwd", dir])).toBe(0)
    expect(output()).toContain("Would write")
    expect(readFileSync(path.join(dir, "src/index.css"), "utf8")).toBe(sheet)
  })

  it("adds nothing when the project's hokusai.json is not valid for its release", async () => {
    const dir = locked()
    const invalid = JSON.stringify({ preset: "sumi", defaults: { button: { size: "huge" } } })
    writeFileSync(path.join(dir, "hokusai.json"), invalid)
    expect(await main(["add", "dialog", "--cwd", dir])).toBe(1)
    expect(output()).toContain("is not a valid Hokusai configuration")
    expect(readdirSync(dir).toSorted()).toEqual(["hokusai-lock.json", "hokusai.json"])
    expect(readFileSync(path.join(dir, "hokusai.json"), "utf8")).toBe(invalid)
  })

  it("chooses a structure-only install at the first init only, and never with --open", async () => {
    const dir = locked()
    const lock = readFileSync(path.join(dir, "hokusai-lock.json"), "utf8")
    expect(await main(["init", "--no-values", "--force", "--cwd", dir])).toBe(1)
    expect(output()).toContain(
      "a structure-only install (--no-values) is chosen only at a project's first init",
    )
    expect(readFileSync(path.join(dir, "hokusai-lock.json"), "utf8")).toBe(lock)
    expect(await main(["init", "--no-values", "--open", "--cwd", project()])).toBe(1)
    expect(output()).toContain("a structure-only install leaves every value to your own CSS")
    expect(await main(["add", "button", "--no-values", "--cwd", dir])).toBe(1)
    expect(output()).toContain("add does not take --no-values")
    expect(fetch).not.toHaveBeenCalled()
  })

  it("refuses to add a preset to a structure-only project", async () => {
    const dir = locked()
    const file = path.join(dir, "hokusai-lock.json")
    const lock = JSON.parse(readFileSync(file, "utf8"))
    writeFileSync(
      file,
      JSON.stringify({ ...lock, project: { ...lock.project, values: "external" } }),
    )
    expect(await main(["add", "preset-ember", "--cwd", dir])).toBe(1)
    expect(output()).toContain("Hokusai writes no preset's values: preset-ember. Nothing changed.")
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it("checks nothing where Hokusai is not set up", async () => {
    expect(await main(["check", "--cwd", project({ registries: {} })])).toBe(1)
    expect(output()).toContain("Hokusai is not set up")
    expect(fetch).not.toHaveBeenCalled()
  })
})
