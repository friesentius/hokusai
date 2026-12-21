// @vitest-environment node
import { mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import path from "node:path"

import { afterEach, describe, expect, it, vi } from "vitest"

import { checkProject } from "../packages/cli/lib/check.js"
import { recommendedConfig, schemaUrl } from "../packages/cli/lib/config.js"
import { releaseBaseUrl } from "../packages/cli/lib/hokusai.js"
import { aliasDirectory, fetchCatalogue, sourceFiles } from "../packages/cli/lib/project.js"
import { askSetup } from "../packages/cli/lib/questions.js"
import { RELEASE_BASE_URL } from "../registry/release.ts"
import { ember, sumi } from "../tokens/presets/index.ts"
import {
  catalogue,
  componentsJson,
  lockFile,
  presetStylesheet,
  project,
  setUp,
  setUpStructureOnly,
  registry,
  structureOnlyJson,
  viteTsconfigs,
} from "./support/cli-project.ts"

/** The source files check reads in a directory, relative to it. */
const sources = (dir: string) => sourceFiles(dir, []).map((file) => path.relative(dir, file))

describe("the project's files", () => {
  it("resolves an alias through the tsconfig a Vite app references", () => {
    const dir = project(viteTsconfigs)
    expect(aliasDirectory(dir, "@/lib")).toBe(path.join(dir, "src/lib"))
  })

  it("resolves an alias from a jsconfig, and falls back to src when there is none", () => {
    const js = project({ "jsconfig.json": `{"compilerOptions":{"paths":{"~/*":["./app/*"]}}}` })
    expect(aliasDirectory(js, "~/lib")).toBe(path.join(js, "app/lib"))
    const bare = project({ "src/main.tsx": "" })
    expect(aliasDirectory(bare, "@/lib")).toBe(path.join(bare, "src/lib"))
  })

  it("lists the source files check reads, past links that lead nowhere and outside what git ignores", () => {
    const dir = project({
      ".gitignore": "# generated\n/generated/\n*.gen.ts\n!keep.gen.ts\nvendor/\n",
      "src/app.tsx": "",
      "src/types.d.ts": "",
      "src/api.gen.ts": "",
      "src/keep.gen.ts": "",
      "src/vendor/lib.ts": "",
      "src/nested/.gitignore": "local.ts\n",
      "src/nested/local.ts": "",
      "src/nested/shared.ts": "",
      "generated/client.ts": "",
      "lib/generated/kept.ts": "",
      "node_modules/pkg/index.js": "",
      "packages/ui/node_modules/pkg/index.js": "",
      "skipped/file.ts": "",
    })
    symlinkSync(path.join(dir, "missing.ts"), path.join(dir, "src/dangling.ts"))
    symlinkSync(path.join(dir, "missing"), path.join(dir, "SingletonCookie"))
    // A link back up the tree is walked once.
    symlinkSync(dir, path.join(dir, "src/loop"))
    expect(
      sourceFiles(dir, [path.join(dir, "skipped")]).map((file) => path.relative(dir, file)),
    ).toEqual(["lib/generated/kept.ts", "src/app.tsx", "src/keep.gen.ts", "src/nested/shared.ts"])
  })

  it("lists a folder linked from inside the project under its own path, so skipping it skips it", () => {
    const dir = project({ "src/components/ui/button.tsx": "", "src/app.tsx": "" })
    symlinkSync(path.join(dir, "src/components"), path.join(dir, "components"))
    expect(sources(dir)).toEqual(["src/app.tsx", "src/components/ui/button.tsx"])
    expect(
      sourceFiles(dir, [path.join(dir, "src/components/ui")]).map((file) =>
        path.relative(dir, file),
      ),
    ).toEqual(["src/app.tsx"])
  })

  it("follows the .gitignore files of the repository above the project, unless it leaves the project out", () => {
    const repo = project({
      ".gitignore": "*.log.ts\napps/legacy/\n",
      "apps/web/src/app.tsx": "",
      "apps/web/src/debug.log.ts": "",
      "apps/legacy/src/app.tsx": "",
    })
    mkdirSync(path.join(repo, ".git"))
    expect(sources(path.join(repo, "apps/web"))).toEqual(["src/app.tsx"])
    // A repository that ignores the project, as a dotfiles one in a home directory may, says
    // nothing about the project's own files.
    expect(sources(path.join(repo, "apps/legacy"))).toEqual(["src/app.tsx"])
  })
})

describe("the release's catalogue", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("is fetched again when its cached copy is not a catalogue, or is another origin's", async () => {
    const fetch = vi.fn(async (url: string) =>
      Response.json(
        url.startsWith("http://127.0.0.1") ? { ...catalogue, version: "local" } : catalogue,
      ),
    )
    vi.stubGlobal("fetch", fetch)
    const dir = project({ "node_modules/.keep": "" })
    const cacheDir = path.join(dir, "node_modules/.cache/hokusai")

    expect(await fetchCatalogue(registry, dir)).toEqual(catalogue)
    expect(await fetchCatalogue(registry, dir)).toEqual(catalogue)
    expect(fetch).toHaveBeenCalledTimes(1)

    for (const file of readdirSync(cacheDir)) {
      writeFileSync(path.join(cacheDir, file), JSON.stringify({ components: {} }))
    }
    expect(await fetchCatalogue(registry, dir)).toEqual(catalogue)
    expect(fetch).toHaveBeenCalledTimes(2)

    const local = releaseBaseUrl(catalogue.version, "http://127.0.0.1:4000")
    expect((await fetchCatalogue(local, dir)).version).toBe("local")
    expect(fetch).toHaveBeenCalledTimes(3)
    expect(await fetchCatalogue(registry, dir)).toEqual(catalogue)
    expect(fetch).toHaveBeenCalledTimes(3)
  })
})

describe("hokusai check", () => {
  it("passes a project as init leaves it", () => {
    for (const preset of [sumi, ember]) {
      const report = checkProject(setUp(preset), componentsJson, registry, catalogue)
      expect(report, preset.name).toEqual({ errors: [], warnings: [] })
    }
  })

  it("fails on a stylesheet token that drifted from hokusai.json", () => {
    const dir = setUp(sumi, {
      "src/index.css": presetStylesheet(sumi, (root) => {
        root["--radius"] = "1rem"
      }),
    })
    const { errors } = checkProject(dir, componentsJson, registry, catalogue)
    expect(errors.map((each) => each.message)).toEqual([
      `:root --radius is 1rem, but hokusai.json gives it ${sumi.shared.radius}.`,
    ])
  })

  it("fails on a defaults module edited by hand, or missing", () => {
    const edited = setUp(sumi)
    const module = path.join(edited, "src/lib/hokusai-defaults.ts")
    writeFileSync(module, readFileSync(module, "utf8").replace('size: "default"', 'size: "sm"'))
    expect(checkProject(edited, componentsJson, registry, catalogue).errors).toHaveLength(1)
    const missing = setUp(sumi)
    rmSync(path.join(missing, "src/lib/hokusai-defaults.ts"))
    expect(checkProject(missing, componentsJson, registry, catalogue).errors[0]?.message).toContain(
      "missing",
    )
  })

  it("fails on an invalid hokusai.json, naming every problem, and on another release's schema", () => {
    const invalid = setUp(sumi, {
      "hokusai.json": JSON.stringify({ preset: "sepia", defaults: { button: { size: "xl" } } }),
    })
    const { errors } = checkProject(invalid, componentsJson, registry, catalogue)
    expect(errors.map((each) => each.message).join("\n")).toMatch(/preset[\s\S]*button\.size/)

    const other = setUp(sumi, {
      "hokusai.json": JSON.stringify({
        ...recommendedConfig(catalogue, "sumi"),
        $schema: schemaUrl(RELEASE_BASE_URL.replace(/v[\d.]+/, "v0.0.9")),
      }),
    })
    const [schema] = checkProject(other, componentsJson, registry, catalogue).errors
    expect(schema?.message).toContain("release v0.0.9's")
  })

  it("warns on call sites that restate or override a default, or restyle a component", () => {
    const dir = setUp(sumi, {
      "src/App.tsx": `import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export function App() {
  return (
    <>
      <Button size="default">Save</Button>
      <Button size="sm">Filter</Button>
      <Badge variant="success">Shipped</Badge>
      <Button className="rounded-none h-12 w-full">Print</Button>
    </>
  )
}
`,
      // Hokusai's own components are not the project's call sites.
      "src/components/ui/calendar.tsx": `import { Button } from "@/components/ui/button"
export const Day = () => <Button size="sm" />
`,
    })
    const { errors, warnings } = checkProject(dir, componentsJson, registry, catalogue)
    expect(errors).toEqual([])
    expect(
      warnings.map(
        ({ file, line, message }) => `${file}:${line} ${message.split(";")[0]?.split(".")[0]}`,
      ),
    ).toEqual([
      'src/App.tsx:7 <Button size="default"> restates the project default',
      'src/App.tsx:8 <Button size="sm"> overrides the project default ("default")',
      'src/App.tsx:10 <Button className="rounded-none"> restyles its corners (a radius token)',
      'src/App.tsx:10 <Button className="h-12"> restyles its height (its size default)',
    ])
  })

  it("reads TypeScript files as TypeScript, and names a file it cannot parse", () => {
    const dir = setUp(sumi, {
      "src/helpers.ts": `import { buttonVariants } from "@/components/ui/button"\nexport const id = <T>(value: T) => value\n`,
      "src/Broken.tsx": `import { Button } from "@/components/ui/button"\nexport const A = () => <Button size="sm">\n`,
    })
    const { errors, warnings } = checkProject(dir, componentsJson, registry, catalogue)
    expect(errors).toEqual([])
    expect(warnings.map((each) => each.file)).toEqual(["src/Broken.tsx"])
    expect(warnings[0]?.message).toContain("Could not be parsed")
  })

  it("leaves a structure-only project's values to its own CSS, and fails on values in hokusai.json", () => {
    const dir = setUpStructureOnly(sumi)
    expect(checkProject(dir, structureOnlyJson, registry, catalogue)).toEqual({
      errors: [],
      warnings: [],
    })
    // The same stylesheet in a project Hokusai writes the values into is missing every one.
    expect(checkProject(dir, componentsJson, registry, catalogue).errors.length).toBeGreaterThan(50)
    const config = JSON.parse(readFileSync(path.join(dir, "hokusai.json"), "utf8"))
    config.tokens = { shared: { radius: "1rem" } }
    writeFileSync(path.join(dir, "hokusai.json"), JSON.stringify(config))
    expect(
      checkProject(dir, structureOnlyJson, registry, catalogue).errors.map((each) => each.message),
    ).toEqual([
      'hokusai.json sets token values ("tokens"), which a structure-only install never writes. Set them in your own CSS, and take "tokens" out of hokusai.json.',
    ])
  })

  it("asks for a hokusai.json in a project without one", () => {
    const dir = project({ "hokusai-lock.json": lockFile() })
    const { errors } = checkProject(dir, componentsJson, registry, catalogue)
    expect(errors[0]?.message).toContain("There is no hokusai.json")
  })
})

describe("hokusai check on a project with named themes", () => {
  const perMode = [...catalogue.tokens.color, ...catalogue.tokens.elevation] as const
  /** A theme's block as the stylesheet holds it: its mode's values, written from the preset. */
  const themeBlock = (
    selector: string,
    values: Record<string, string>,
    own: Record<string, string> = {},
  ) =>
    `\n${selector} {\n${perMode
      .map((name) => `  --${name}: ${own[name] ?? values[name]};`)
      .join("\n")}\n}\n`
  const nord = { primary: "#3b5b84", "primary-foreground": "#ffffff", ring: "#3b5b84" }
  const config = {
    $schema: schemaUrl(registry),
    ...recommendedConfig(catalogue, "sumi"),
    themes: {
      "nord-light": { mode: "light", tokens: nord },
      midnight: { mode: "dark", tokens: {} },
    },
  }
  const themed = (
    stylesheet: (css: string) => string = (css) => css,
    nordSelector = `[data-theme="nord-light"]`,
  ) =>
    setUp(sumi, {
      "hokusai.json": JSON.stringify(config),
      "src/index.css": stylesheet(
        presetStylesheet(sumi) +
          themeBlock(nordSelector, sumi.light, nord) +
          themeBlock(`[data-theme="midnight"]`, sumi.dark),
      ),
    })

  it("passes when each theme's block holds what hokusai.json gives it", () => {
    expect(checkProject(themed(), componentsJson, registry, catalogue)).toEqual({
      errors: [],
      warnings: [],
    })
  })

  it("fails on a theme's value that drifted, and once on a theme's block that is missing", () => {
    const dir = themed((css) =>
      css
        .replace("--primary: #3b5b84;", "--primary: #000000;")
        .replace(/\n\[data-theme="midnight"\] \{[^}]*\}\n/, ""),
    )
    expect(
      checkProject(dir, componentsJson, registry, catalogue).errors.map((each) => each.message),
    ).toEqual([
      '[data-theme="nord-light"] --primary is #000000, but hokusai.json gives it #3b5b84.',
      'There is no [data-theme="midnight"] block; hokusai.json names the theme midnight. Run init --force to write it from hokusai.json.',
    ])
  })

  it("takes a theme's block only as refresh writes it, so a block quoted otherwise is missing", () => {
    for (const nordSelector of [`[data-theme='nord-light']`, `[data-theme=nord-light]`]) {
      expect(
        checkProject(
          themed(undefined, nordSelector),
          componentsJson,
          registry,
          catalogue,
        ).errors.map((each) => each.message),
      ).toEqual([
        'There is no [data-theme="nord-light"] block; hokusai.json names the theme nord-light. Run init --force to write it from hokusai.json.',
      ])
    }
  })

  it("warns where a theme's text or controls fall short of the contrast presets are tested on", () => {
    const pale = { ...nord, primary: "#88c0d0", ring: "#88c0d0" }
    const dir = setUp(sumi, {
      "hokusai.json": JSON.stringify({
        ...config,
        themes: {
          "nord-light": { mode: "light", tokens: pale },
          // A var() is not a colour check can read, so it is not measured.
          bridged: { mode: "light", tokens: { primary: "var(--color-indigo-600)" } },
        },
      }),
      "src/index.css":
        presetStylesheet(sumi) +
        themeBlock(`[data-theme="nord-light"]`, sumi.light, pale) +
        themeBlock(`[data-theme="bridged"]`, sumi.light, { primary: "var(--color-indigo-600)" }),
    })
    const { errors, warnings } = checkProject(dir, componentsJson, registry, catalogue)
    expect(errors).toEqual([])
    expect(warnings.map((each) => `${each.file} ${each.message.split(":1")[0]}`)).toEqual([
      'hokusai.json Theme nord-light (data-theme="nord-light"): --primary-foreground on --primary is 2.00',
      'hokusai.json Theme nord-light (data-theme="nord-light"): --ring on --background is 1.94',
      'hokusai.json Theme nord-light (data-theme="nord-light"): --ring on --card is 2.00',
      'hokusai.json Theme nord-light (data-theme="nord-light"): --ring on --popover is 2.00',
    ])
    expect(warnings[0]?.message).toContain(
      "under the 4.5:1 text needs. Change the theme with refresh.",
    )
    expect(warnings[1]?.message).toContain(
      "under the 3:1 a focus ring, control outline or chart series needs.",
    )
  })

  it("fails on themes in a structure-only project's hokusai.json", () => {
    const dir = setUpStructureOnly(sumi, {
      "hokusai.json": JSON.stringify({ ...config, themes: { midnight: { mode: "dark" } } }),
    })
    expect(
      checkProject(dir, structureOnlyJson, registry, catalogue).errors.map((each) => each.message),
    ).toEqual([
      'hokusai.json sets themes ("themes"), whose values a structure-only install never writes. Set them in your own CSS, and take "themes" out of hokusai.json.',
    ])
  })
})

/** A person typing `answers` in turn. */
const typing = (answers: string[]) => {
  const asked: string[] = []
  return {
    asked,
    io: {
      question: async (query: string) => {
        asked.push(query)
        return answers.shift() ?? ""
      },
      write: () => {},
    },
  }
}

describe("the terminal setup", () => {
  it("takes the preset's recommended setup with Enter", async () => {
    const { io } = typing([""])
    expect(await askSetup(io, catalogue, "ember")).toEqual({
      preset: "ember",
      defaults: recommendedConfig(catalogue, "ember").defaults,
    })
  })

  it("sets every control to its nearest size from one answer, and asks again on a bad one", async () => {
    // Questions, then preset 3 (ledger), Large, then Enter for the rest, with one typo.
    const { io, asked } = typing(["2", "3", "9", "3", "", "", ""])
    const answered = await askSetup(io, catalogue, "sumi")
    if (answered === "visual") throw new Error("the visual setup was not offered")
    const { preset, defaults } = answered
    expect(preset).toBe("ledger")
    expect(defaults.button?.size).toBe("lg")
    expect(defaults.input?.size).toBe("lg")
    expect(defaults["toggle-group"]?.size).toBe("lg")
    // Select and Switch have no Large.
    expect(defaults.select?.size).toBe("default")
    expect(defaults.switch?.size).toBe("default")
    expect(defaults.tabs?.variant).toBe(
      recommendedConfig(catalogue, "ledger").defaults?.tabs?.variant,
    )
    expect(asked).toHaveLength(7)
  })

  it("offers the visual setup first when the CLI has it, and Enter takes it", async () => {
    expect(await askSetup(typing([""]).io, catalogue, "ember", { visual: true })).toBe("visual")
    // The other two follow it: the questions, then the recommended setup.
    expect(await askSetup(typing(["3"]).io, catalogue, "ember", { visual: true })).toEqual({
      preset: "ember",
      defaults: recommendedConfig(catalogue, "ember").defaults,
    })
    const { io, asked } = typing(["2", "", "", "", "", ""])
    const answered = await askSetup(io, catalogue, "ember", { visual: true })
    expect(answered).not.toBe("visual")
    expect(asked).toHaveLength(6)
  })
})
