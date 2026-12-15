// @vitest-environment node
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"

import { afterEach, describe, expect, it, vi } from "vitest"

import { checkProject } from "../packages/cli/lib/check.js"
import { recommendedConfig, schemaUrl } from "../packages/cli/lib/config.js"
import { registryTemplate, releaseBaseUrl } from "../packages/cli/lib/hokusai.js"
import { aliasDirectory, fetchCatalogue } from "../packages/cli/lib/project.js"
import { askSetup } from "../packages/cli/lib/questions.js"
import { RELEASE_BASE_URL } from "../registry/release.ts"
import { ember, sumi } from "../tokens/presets/index.ts"
import {
  catalogue,
  componentsJson,
  presetStylesheet,
  project,
  setUp,
  template,
  viteTsconfigs,
} from "./support/cli-project.ts"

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

    expect(await fetchCatalogue(template, dir)).toEqual(catalogue)
    expect(await fetchCatalogue(template, dir)).toEqual(catalogue)
    expect(fetch).toHaveBeenCalledTimes(1)

    for (const file of readdirSync(cacheDir)) {
      writeFileSync(path.join(cacheDir, file), JSON.stringify({ components: {} }))
    }
    expect(await fetchCatalogue(template, dir)).toEqual(catalogue)
    expect(fetch).toHaveBeenCalledTimes(2)

    const local = registryTemplate(releaseBaseUrl(catalogue.version, "http://127.0.0.1:4000"))
    expect((await fetchCatalogue(local, dir)).version).toBe("local")
    expect(fetch).toHaveBeenCalledTimes(3)
    expect(await fetchCatalogue(template, dir)).toEqual(catalogue)
    expect(fetch).toHaveBeenCalledTimes(3)
  })
})

describe("hokusai check", () => {
  it("passes a project as init leaves it", () => {
    for (const preset of [sumi, ember]) {
      const report = checkProject(setUp(preset), componentsJson, template, catalogue)
      expect(report, preset.name).toEqual({ errors: [], warnings: [] })
    }
  })

  it("fails on a stylesheet token that drifted from hokusai.json", () => {
    const dir = setUp(sumi, {
      "src/index.css": presetStylesheet(sumi, (root) => {
        root["--radius"] = "1rem"
      }),
    })
    const { errors } = checkProject(dir, componentsJson, template, catalogue)
    expect(errors.map((each) => each.message)).toEqual([
      `:root --radius is 1rem, but hokusai.json gives it ${sumi.shared.radius}.`,
    ])
  })

  it("fails on a defaults module edited by hand, or missing", () => {
    const edited = setUp(sumi)
    const module = path.join(edited, "src/lib/hokusai-defaults.ts")
    writeFileSync(module, readFileSync(module, "utf8").replace('size: "default"', 'size: "sm"'))
    expect(checkProject(edited, componentsJson, template, catalogue).errors).toHaveLength(1)
    const missing = setUp(sumi)
    rmSync(path.join(missing, "src/lib/hokusai-defaults.ts"))
    expect(checkProject(missing, componentsJson, template, catalogue).errors[0]?.message).toContain(
      "missing",
    )
  })

  it("fails on an invalid hokusai.json, naming every problem, and on another release's schema", () => {
    const invalid = setUp(sumi, {
      "hokusai.json": JSON.stringify({ preset: "sepia", defaults: { button: { size: "xl" } } }),
    })
    const { errors } = checkProject(invalid, componentsJson, template, catalogue)
    expect(errors.map((each) => each.message).join("\n")).toMatch(/preset[\s\S]*button\.size/)

    const other = setUp(sumi, {
      "hokusai.json": JSON.stringify({
        ...recommendedConfig(catalogue, "sumi"),
        $schema: schemaUrl(registryTemplate(RELEASE_BASE_URL.replace(/v[\d.]+/, "v0.0.9"))),
      }),
    })
    const [schema] = checkProject(other, componentsJson, template, catalogue).errors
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
    const { errors, warnings } = checkProject(dir, componentsJson, template, catalogue)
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
    const { errors, warnings } = checkProject(dir, componentsJson, template, catalogue)
    expect(errors).toEqual([])
    expect(warnings.map((each) => each.file)).toEqual(["src/Broken.tsx"])
    expect(warnings[0]?.message).toContain("Could not be parsed")
  })

  it("leaves generated folders unscanned, whatever framework wrote them", () => {
    const source = `import { Button } from "@/components/ui/button"\nexport const A = () => <Button size="sm" />\n`
    const dir = setUp(sumi, {
      "src/App.tsx": source,
      ".next/server/page.tsx": source,
      ".output/server/chunk.tsx": source,
      ".svelte-kit/generated/root.tsx": source,
      "storybook-static/main.tsx": source,
    })
    const { warnings } = checkProject(dir, componentsJson, template, catalogue)
    expect(warnings.map((each) => each.file)).toEqual(["src/App.tsx"])
  })

  it("asks for a hokusai.json in a project without one", () => {
    const dir = project({ "components.json": JSON.stringify(componentsJson) })
    const { errors } = checkProject(dir, componentsJson, template, catalogue)
    expect(errors[0]?.message).toContain("There is no hokusai.json")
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
