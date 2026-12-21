// @vitest-environment node
import type { spawnSync as spawnSyncType } from "node:child_process"
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import pkg from "../package.json" with { type: "json" }
import { main } from "../packages/cli/lib/cli.js"
import {
  configFromDeclarations,
  configBaseUrl,
  mergeProposal,
  recommendedConfig,
  resolveConfig,
  themeItem,
  themeItemDeclarations,
  type HokusaiConfig,
} from "../packages/cli/lib/config.js"
import { VERSION } from "../packages/cli/lib/hokusai.js"
import { projectFiles, stylesheetTokens } from "../packages/cli/lib/project.js"
import {
  adoptProject,
  driftOf,
  planChanges,
  readDefaultsModule,
  scanProject,
} from "../packages/cli/lib/refresh.js"
import { configOf, valuesOf, type SetupValues } from "../apps/showcase/src/setup/config.ts"
import { stockDefaults } from "../registry/defaults.ts"
import { buildAll } from "../scripts/lib/build.ts"
import { ember, ledger, presets, sumi } from "../tokens/presets/index.ts"
import { definePreset } from "../tokens/preset.ts"
import { presetThemeItem } from "../tokens/serialize.ts"
import {
  catalogue,
  componentsJson,
  presetStylesheet,
  project,
  setUp,
  setUpStructureOnly,
  STRUCTURE_ONLY_STYLESHEET,
  lockFile,
  registry,
  viteTsconfigs,
} from "./support/cli-project.ts"

/** The versions Hokusai is built and tested on, which its items install. */
const tested: Record<string, string> = pkg.dependencies

/** When set, the package manager the refresh runs to install fonts fails, as offline. */
const installFails = vi.hoisted(() => ({ on: false }))
vi.mock("node:child_process", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:child_process")>()
  const spawnSync = (...args: Parameters<typeof spawnSyncType>) =>
    installFails.on
      ? actual.spawnSync(process.execPath, ["-e", "process.exit(1)"], { stdio: "pipe" })
      : actual.spawnSync(...args)
  return { ...actual, spawnSync }
})

/**
 * When set, stands in for the person at the visual review: the page plans and then applies what
 * `send` returns, the whole hokusai.json the setup page builds from the session it is given.
 */
const browser = vi.hoisted(() => ({
  send: undefined as undefined | ((session: any) => unknown),
  planned: undefined as unknown,
}))
vi.mock("../packages/cli/lib/serve.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../packages/cli/lib/serve.js")>()
  return {
    ...actual,
    readBundle: (...args: Parameters<typeof actual.readBundle>) =>
      browser.send ? new Map() : actual.readBundle(...args),
    openBrowser: (url: string) => (browser.send ? undefined : actual.openBrowser(url)),
    serveSetup: async (...args: Parameters<typeof actual.serveSetup>) => {
      const send = browser.send
      if (!send) return actual.serveSetup(...args)
      const [, handlers] = args
      const body = send(handlers.session)
      browser.planned = await handlers.plan!(body)
      const value = await handlers.accept(body)
      return {
        url: "http://127.0.0.1:0/",
        port: 0,
        token: "",
        outcome: Promise.resolve({ action: "finish" as const, value }),
        close: () => {},
      }
    },
  }
})

/** The defaults module every registry:base item installs: what a legacy project holds. */
const stockModule = readFileSync(
  path.resolve(import.meta.dirname, "../registry/hokusai/lib/hokusai-defaults.ts"),
  "utf8",
)

/** A project set up before hokusai.json: a shipped preset's stylesheet and the stock module. */
function legacy(files: Record<string, string> = {}, preset = sumi) {
  return project({
    ...viteTsconfigs,
    "hokusai-lock.json": lockFile(),
    "src/index.css": presetStylesheet(preset),
    "src/lib/hokusai-defaults.ts": stockModule,
    ...files,
  })
}

const screenWithButtons = `import { Button } from "@/components/ui/button"

export function App() {
  return (
    <main>
      <Button size="lg">Big</Button>
      <Button>Save</Button>
      <Button>Cancel</Button>
    </main>
  )
}
`

const read = (dir: string, file: string) => readFileSync(path.join(dir, file), "utf8")
const generated = (dir: string) =>
  ["hokusai.json", "src/index.css", "src/lib/hokusai-defaults.ts"].map((file) => read(dir, file))

const overrideCount = (config: HokusaiConfig) =>
  Object.values(config.tokens ?? {}).reduce(
    (count, group) => count + Object.keys(group ?? {}).length,
    0,
  )

describe("adopting a project set up before hokusai.json", () => {
  it("reads an untouched install of every preset back as that preset, with nothing of its own", () => {
    for (const preset of presets) {
      const dir = legacy({}, preset)
      const { config, ignored, missing } = adoptProject(
        projectFiles(dir, componentsJson),
        catalogue,
      )
      expect(config.preset, preset.name).toBe(preset.name)
      expect(overrideCount(config), preset.name).toBe(0)
      expect(config.defaults, preset.name).toEqual(stockDefaults())
      expect(ignored).toEqual([])
      expect(missing).toEqual([])
    }
  })

  it("keeps the values a project changed, however its stylesheet is formatted", () => {
    const dir = legacy({
      "src/index.css": presetStylesheet(ember, (root) => {
        root["--primary"] = "oklch( 0.5   0.2 260 )"
        root["--radius"] = "1rem"
        root["--button-radius"] = "initial"
        root["--card-shadow"] = "none"
        // A formatter's spacing on a value the preset has is still the preset's value.
        root["--background"] = (root["--background"] ?? "").replace("(", "( ")
      }),
    })
    const { config } = adoptProject(projectFiles(dir, componentsJson), catalogue)
    expect(config.preset).toBe("ember")
    expect(config.tokens).toEqual({
      light: { primary: "oklch( 0.5   0.2 260 )" },
      dark: {},
      shared: { radius: "1rem" },
      components: { "button-radius": null, "card-shadow": "none" },
    })
    // Ember sets button-radius; initial unsets it, which is an override of its own.
    expect(ember.components["button-radius"]).toBeDefined()
  })

  it("reads the defaults a project's module holds, and drops values the release does not allow", () => {
    const edited = stockModule
      .replace('button: { size: "default" }', 'button: { size: "sm" }')
      .replace("weekStartsOn: 0", "weekStartsOn: 9")
    const { defaults, ignored } = readDefaultsModule(edited, catalogue)
    expect(defaults.button).toEqual({ size: "sm" })
    expect(defaults.calendar).toEqual({ weekStartsOn: 0 })
    expect(ignored).toEqual(["calendar.weekStartsOn = 9"])
  })

  it("refuses to replace a defaults module it cannot read as data", () => {
    const dir = legacy({
      "src/lib/hokusai-defaults.ts": `import { mine } from "./mine"\nexport const defaults = mine()\n`,
    })
    expect(() => adoptProject(projectFiles(dir, componentsJson), catalogue)).toThrow(
      /cannot be read[\s\S]*nothing changed/i,
    )
  })

  it("reads an exported preset back as the shipped preset it came from", () => {
    for (const preset of presets) {
      const { config, missing } = configFromDeclarations(
        catalogue,
        themeItemDeclarations(presetThemeItem(preset)),
        stockDefaults(),
      )
      expect(config.preset).toBe(preset.name)
      expect(overrideCount(config)).toBe(0)
      expect(missing).toEqual([])
    }
  })
})

describe("an exported preset's fonts", () => {
  it("are the ones refresh installs when it reads the preset back", () => {
    // A preset with its own mix of typefaces, as the builder exports it.
    const mixed = definePreset({
      ...ledger,
      name: "ledger-serif",
      label: "Ledger serif",
      shared: { ...ledger.shared, "typeface-heading": ember.shared["typeface-heading"] },
    })
    for (const preset of [...presets, mixed]) {
      const item = presetThemeItem(preset)
      const { config } = configFromDeclarations(
        catalogue,
        themeItemDeclarations(item),
        stockDefaults(),
      )
      const written = themeItem(resolveConfig(config, catalogue), catalogue)
      expect(written.dependencies.toSorted(), preset.name).toEqual(
        item.dependencies.map((name) => `${name}@${tested[name]}`).toSorted(),
      )
      expect(
        Object.keys(written.css)
          .filter((key) => key.startsWith("@import"))
          .toSorted(),
      ).toEqual(
        Object.keys(item.css)
          .filter((key) => key.startsWith("@import"))
          .toSorted(),
      )
    }
  })
})

describe("a proposal", () => {
  it("replaces the configuration when it is a whole one, and changes only what it names otherwise", () => {
    const tinted = mergeProposal(
      recommendedConfig(catalogue, "ember"),
      { tokens: { light: { primary: "red" } } },
      catalogue,
    )
    // A whole hokusai.json on the same preset leaves out the tint: it is gone.
    const whole = mergeProposal(tinted, recommendedConfig(catalogue, "ember"), catalogue)
    expect(resolveConfig(whole, catalogue).light.primary).toBe(ember.light.primary)
    // A partial one keeps it.
    const partial = mergeProposal(tinted, { defaults: { button: { size: "sm" } } }, catalogue)
    expect(resolveConfig(partial, catalogue).light.primary).toBe("red")
  })
})

describe("where a change lands", () => {
  const screen = `
import { Button as UiButton } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Button as Other } from "other-library"

export function Toolbar(props: { size: "sm" | "lg" }) {
  return (
    <Card className="rounded-none p-4">
      <UiButton>Save</UiButton>
      <UiButton size="lg">Publish</UiButton>
      <UiButton size="icon" aria-label="More" />
      <UiButton {...props}>Spread</UiButton>
      <UiButton size={props.size}>Chosen</UiButton>
      <Other size="sm">Not Hokusai's</Other>
    </Card>
  )
}
`

  it("counts the call sites that follow a default and lists the ones that pin their own", () => {
    const dir = setUp(sumi, {
      "src/Toolbar.tsx": screen,
      "src/Other.tsx": `import { Button } from "@/components/ui/button"\nexport const A = () => <Button>A</Button>\n`,
      // Hokusai's own components are not the project's call sites.
      "src/components/ui/date-picker.tsx": `import { Button } from "@/components/ui/button"\nexport const B = () => <Button>B</Button>\n`,
    })
    const files = projectFiles(dir, componentsJson)
    const from = resolveConfig(recommendedConfig(catalogue, "sumi"), catalogue)
    const to = resolveConfig(
      mergeProposal(
        recommendedConfig(catalogue, "sumi"),
        {
          defaults: { button: { size: "sm" } },
          tokens: { components: { "card-radius": "2rem" } },
        },
        catalogue,
      ),
      catalogue,
    )
    const changes = planChanges(from, to, scanProject(dir, files, catalogue), catalogue)
    const size = changes.find((change) => change.kind === "default")
    expect(size?.impact).toEqual({
      follow: 2,
      followFiles: 2,
      // The icon size is a different button, not a pinned default.
      pinned: [{ file: "src/Toolbar.tsx", line: 10, value: "lg" }],
      unknown: [
        { file: "src/Toolbar.tsx", line: 12 },
        { file: "src/Toolbar.tsx", line: 13 },
      ],
    })
    const radius = changes.find((change) => change.kind === "token")
    expect(radius?.impact).toMatchObject({
      shadowed: [{ file: "src/Toolbar.tsx", line: 8, className: "rounded-none" }],
    })
  })

  /** One override of each kind on parts that read a token and on parts beside them that do not. */
  const overrides = `import { AlertDialog, AlertDialogAction } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Menu, MenuContent } from "@/components/ui/menu"
import { Popover, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectTrigger } from "@/components/ui/select"
import { Combobox, ComboboxContent } from "@/components/ui/combobox"
import { Table, TableBody, TableCaption, TableCell, TableRow } from "@/components/ui/table"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"

export function Screen() {
  return (
    <>
      <Card className="rounded-none shadow-none">Card</Card>
      <Button className="rounded-full h-12">Wide</Button>
      <Dialog>
        <DialogTrigger className="rounded-full">Open</DialogTrigger>
        <DialogContent className="rounded-none">
          <DialogTitle className="rounded-sm">Hi</DialogTitle>
        </DialogContent>
      </Dialog>
      <AlertDialog>
        <AlertDialogAction className="rounded-full">Delete</AlertDialogAction>
      </AlertDialog>
      <Menu>
        <MenuContent className="shadow-none rounded-sm">Items</MenuContent>
      </Menu>
      <Combobox>
        <ComboboxContent className="shadow-lg">Options</ComboboxContent>
      </Combobox>
      <Popover>
        <PopoverTrigger className="rounded-full">More</PopoverTrigger>
      </Popover>
      <Select>
        <SelectTrigger className="rounded-full">Pick</SelectTrigger>
      </Select>
      <Tooltip>
        <TooltipTrigger className="rounded-full">?</TooltipTrigger>
      </Tooltip>
      <Table className="h-64">
        <TableCaption className="h-4">Rows</TableCaption>
        <TableBody>
          <TableRow className="h-8 rounded-none">
            <TableCell className="h-6">Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </>
  )
}
`
  const overrideProposal = {
    tokens: {
      shared: { radius: "0" },
      components: {
        "button-radius": "0",
        "card-radius": "0",
        "dialog-radius": "0",
        "popover-radius": "0",
        "popover-shadow": "none",
        "table-row-height": "8",
      },
    },
  }

  /** The overrides a change to each token misses, as "line className", by token. */
  function overridesByToken(
    planCatalogue: typeof catalogue,
    source: string = overrides,
    proposal: Parameters<typeof mergeProposal>[1] = overrideProposal,
  ) {
    const dir = setUp(sumi, { "src/Screen.tsx": source })
    const files = projectFiles(dir, componentsJson)
    const from = resolveConfig(recommendedConfig(planCatalogue, "sumi"), planCatalogue)
    const to = resolveConfig(
      mergeProposal(recommendedConfig(planCatalogue, "sumi"), proposal, planCatalogue),
      planCatalogue,
    )
    const changes = planChanges(from, to, scanProject(dir, files, planCatalogue), planCatalogue)
    return (name: string) => {
      const impact = changes.find(
        (change) => change.kind === "token" && change.name === name,
      )?.impact
      return impact && "shadowed" in impact
        ? impact.shadowed.map(({ line, className }) => `${line} ${className}`)
        : undefined
    }
  }

  it("lists a component token's className overrides only on the parts that read it", () => {
    const shadowed = overridesByToken(catalogue)
    // The card's own surface; not a table row beside it, a dialog or a button.
    expect(shadowed("card-radius")).toEqual(["15 rounded-none"])
    // The dialog's popup; not its trigger or its title.
    expect(shadowed("dialog-radius")).toEqual(["19 rounded-none"])
    // A button, and an alert dialog's action, which is a button.
    expect(shadowed("button-radius")).toEqual(["16 rounded-full", "24 rounded-full"])
    // The popups; not the triggers that open them.
    expect(shadowed("popover-radius")).toEqual(["27 rounded-sm"])
    expect(shadowed("popover-shadow")).toEqual(["27 shadow-none", "30 shadow-lg"])
    // The cells a row height sizes; not the caption, or the table that hands its density down.
    expect(shadowed("table-row-height")).toEqual(["45 h-6"])
    // Every Hokusai element reads the shared radius.
    expect(shadowed("radius")).toHaveLength(11)
  })

  it("follows a className passed on with the rest of a part's props", () => {
    const shadowed = overridesByToken(
      catalogue,
      `import { CarouselNext } from "@/components/ui/carousel"
import { Menu, MenuSub, MenuSubContent } from "@/components/ui/menu"
import { TaskRows } from "@/components/ui/task-rows"

export function Screen() {
  return (
    <>
      <CarouselNext className="rounded-none" />
      <Menu>
        <MenuSub>
          <MenuSubContent className="shadow-none">Items</MenuSubContent>
        </MenuSub>
      </Menu>
      <TaskRows className="rounded-none" />
    </>
  )
}
`,
      {
        tokens: {
          shared: { radius: "0" },
          components: {
            "button-radius": "0",
            "popover-shadow": "none",
            "accordion-radius": "0",
            "slider-radius": "0",
          },
        },
      },
    )
    // Each passes its className on to a Button, a MenuContent and an Accordion.
    expect(shadowed("button-radius")).toEqual(["8 rounded-none"])
    expect(shadowed("popover-shadow")).toEqual(["11 shadow-none"])
    expect(shadowed("accordion-radius")).toEqual(["14 rounded-none"])
    // No part's className joins the slider's radius, so the release names no readers for it.
    expect(shadowed("slider-radius")).toEqual(shadowed("radius"))
  })

  it("lists a component token's overrides on every part when the release names no readers", () => {
    const older = {
      ...catalogue,
      tokenInfo: catalogue.tokenInfo.map(({ elements: _elements, ...token }) => token),
    }
    expect(overridesByToken(older)("card-radius")).toEqual(overridesByToken(catalogue)("radius"))
  })

  it("names the generated files that no longer match hokusai.json", () => {
    const dir = setUp(sumi, {
      "src/index.css": presetStylesheet(sumi, (root) => {
        root["--radius"] = "2rem"
      }),
    })
    const files = projectFiles(dir, componentsJson)
    writeFileSync(files.defaultsModule, stockModule.replace('"default"', '"sm"'))
    const drift = driftOf(
      files,
      resolveConfig(recommendedConfig(catalogue, "sumi"), catalogue),
      catalogue,
    )
    expect(drift).toEqual([
      `:root --radius: 2rem -> ${sumi.shared.radius}`,
      "the defaults module: edited -> written from hokusai.json",
    ])
  })
})

describe("hokusai refresh", () => {
  const root = path.resolve(import.meta.dirname, "..")
  const built = buildAll({ root })
  const served = new Map([
    [`${registry}/index.json`, built.get("public/h/index.json")],
    [`${configBaseUrl(registry)}/catalogue.json`, built.get("public/config/catalogue.json")],
  ])
  const fetch = vi.fn(async (url: string) => {
    const body = served.get(url)
    return body === undefined
      ? new Response("Not found", { status: 404 })
      : new Response(body, { status: 200 })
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
  it("shows a change and writes nothing without --yes where it cannot ask", async () => {
    const dir = setUp(sumi, { "src/App.tsx": screenWithButtons })
    const before = generated(dir)
    expect(await main(["refresh", "--set", "button.size=sm", "--cwd", dir])).toBe(0)
    expect(output()).toContain("Button size (button.size): Default -> Small")
    expect(output()).toContain("2 call sites in 1 file leave it out and change.")
    expect(output()).toContain("src/App.tsx:6")
    expect(output()).toContain("Nothing changed. To apply, run the same command with --yes")
    expect(generated(dir)).toEqual(before)
  })

  it("applies a defaults change with --yes, leaving the stylesheet alone", async () => {
    const dir = setUp(sumi)
    const css = read(dir, "src/index.css")
    expect(
      await main([
        "refresh",
        "--set",
        "button.size=sm",
        "--set",
        "tabs.variant=line",
        "--yes",
        "--cwd",
        dir,
      ]),
    ).toBe(0)
    const config = JSON.parse(read(dir, "hokusai.json"))
    expect(config.defaults.button).toEqual({ size: "sm" })
    expect(config.defaults.tabs).toEqual({ variant: "line" })
    expect(read(dir, "src/lib/hokusai-defaults.ts")).toContain('button: { size: "sm" }')
    expect(read(dir, "src/index.css")).toBe(css)
    expect(output()).toContain("Commit these together")
  })

  it("changes nothing when the proposal is what hokusai.json already says", async () => {
    const dir = setUp(ember)
    const before = generated(dir)
    expect(await main(["refresh", "--preset", "ember", "--yes", "--cwd", dir])).toBe(0)
    expect(output()).toContain("hokusai.json already says this. Nothing changed.")
    expect(generated(dir)).toEqual(before)
  })

  it("prints the plan as JSON only, and never asks", async () => {
    const dir = setUp(sumi)
    expect(await main(["refresh", "--preset", "ledger", "--json", "--cwd", dir])).toBe(0)
    const report = JSON.parse(output())
    expect(report).toMatchObject({ applied: false, adopted: false, config: { preset: "ledger" } })
    expect(report.changes[0]).toMatchObject({ kind: "preset", from: "sumi", to: "ledger" })
    const radius = report.changes.find(
      (change: { kind: string; name?: string }) =>
        change.kind === "token" && change.name === "radius",
    )
    expect(radius).toMatchObject({ from: sumi.shared.radius, to: ledger.shared.radius })
  })

  it("adopts a project without hokusai.json, writing only what describes it", async () => {
    const dir = legacy()
    const css = read(dir, "src/index.css")
    expect(await main(["refresh", "--yes", "--cwd", dir])).toBe(0)
    expect(output()).toContain("adopts its current setup: the sumi preset, 0 token values")
    const config = JSON.parse(read(dir, "hokusai.json"))
    expect(config.preset).toBe("sumi")
    expect(config.defaults).toEqual(stockDefaults())
    expect(read(dir, "src/index.css")).toBe(css)
    expect(await main(["check", "--cwd", dir])).toBe(0)
  })

  it("refuses to change a project whose stylesheet it cannot find", async () => {
    const dir = setUp(sumi)
    rmSync(path.join(dir, "src/index.css"))
    const before = read(dir, "hokusai.json")
    expect(await main(["refresh", "--preset", "ember", "--yes", "--cwd", dir])).toBe(1)
    expect(output()).toContain("cannot write the tokens. Nothing changed.")
    expect(read(dir, "hokusai.json")).toBe(before)
  })

  it("leaves hokusai.json and the defaults module as they were when the tokens cannot be written", async () => {
    const dir = setUp(sumi, { "package.json": "{}" })
    const before = generated(dir)
    installFails.on = true
    try {
      expect(await main(["refresh", "--preset", "ember", "--yes", "--cwd", dir])).toBe(1)
    } finally {
      installFails.on = false
    }
    expect(output()).toContain("Hokusai could not install @fontsource-variable/instrument-sans")
    expect(generated(dir)).toEqual(before)
  })

  it("installs a font a token change needs at the version Hokusai is tested on", async () => {
    const dir = setUp(sumi, { "package.json": "{}" })
    installFails.on = true
    try {
      expect(await main(["refresh", "--preset", "ember", "--yes", "--cwd", dir])).toBe(1)
    } finally {
      installFails.on = false
    }
    expect(output()).toContain(
      `install --no-audit --no-fund @fontsource-variable/instrument-sans@${tested["@fontsource-variable/instrument-sans"]}`,
    )
  })

  it("adds the release's $schema to a hokusai.json written without one", async () => {
    const dir = setUp(sumi, {
      "hokusai.json": JSON.stringify(recommendedConfig(catalogue, "sumi")),
    })
    expect(await main(["refresh", "--cwd", dir])).toBe(0)
    expect(output()).toContain("hokusai.json has no $schema; applying adds this release's")
  })

  it("prints the project's design system with config", async () => {
    const dir = setUp(ember)
    expect(await main(["config", "--json", "--cwd", dir])).toBe(0)
    const shown = JSON.parse(output())
    expect(shown.config.preset).toBe("ember")
    expect(shown.tokens.light.primary).toBe(ember.light.primary)
    expect(shown.defaults.accordion).toEqual(ember.defaults?.accordion ?? { variant: "default" })
  })

  it("changes a structure-only project's defaults, and never a preset or a token value", async () => {
    const dir = setUpStructureOnly(sumi)
    const before = generated(dir)
    for (const proposal of [
      ["--preset", "ember"],
      ["--set", "light.primary=oklch(0.5 0.2 260)"],
      ["--set", "radius=1rem"],
    ]) {
      expect(await main(["refresh", ...proposal, "--yes", "--cwd", dir])).toBe(1)
      expect(output()).toContain("so refresh changes its defaults only")
      expect(generated(dir)).toEqual(before)
    }
    expect(await main(["refresh", "--open", "--cwd", dir])).toBe(1)
    expect(output()).toContain("Change its defaults with --set")
    expect(await main(["refresh", "--set", "button.size=sm", "--yes", "--cwd", dir])).toBe(0)
    expect(read(dir, "src/lib/hokusai-defaults.ts")).toContain('button: { size: "sm" }')
    expect(read(dir, "src/index.css")).toBe(STRUCTURE_ONLY_STYLESHEET)
    expect(output()).not.toContain("  src/index.css")
    expect(await main(["check", "--cwd", dir])).toBe(0)
    expect(await main(["config", "--json", "--cwd", dir])).toBe(0)
    const shown = JSON.parse(output().slice(output().lastIndexOf('{\n  "release"')))
    expect(shown.values).toBe("external")
    expect(shown).not.toHaveProperty("tokens")
  })

  it("refuses a structure-only project without hokusai.json, naming init --force, and changes nothing", async () => {
    const dir = project({
      ...viteTsconfigs,
      "hokusai-lock.json": lockFile(registry, { values: "external" }),
      "src/index.css": STRUCTURE_ONLY_STYLESHEET,
      "src/lib/hokusai-defaults.ts": stockModule,
    })
    expect(await main(["refresh", "--yes", "--cwd", dir])).toBe(1)
    expect(output()).toContain("npx hokusai-ui init --force")
    expect(existsSync(path.join(dir, "hokusai.json"))).toBe(false)
    expect(read(dir, "src/index.css")).toBe(STRUCTURE_ONLY_STYLESHEET)
    expect(read(dir, "src/lib/hokusai-defaults.ts")).toBe(stockModule)
  })

  it("rejects what is not a proposal, before it reads anything", async () => {
    const dir = setUp(sumi)
    expect(await main(["refresh", "ember", "--cwd", dir])).toBe(1)
    expect(output()).toContain("--preset ember")
    expect(await main(["refresh", "--strict", "--cwd", dir])).toBe(1)
    expect(await main(["config", "--yes", "--cwd", dir])).toBe(1)
    expect(fetch).not.toHaveBeenCalled()
    expect(await main(["refresh", "--set", "button.size=huge", "--cwd", dir])).toBe(1)
    expect(output()).toContain('"defaults.button.size" must be one of')
    expect(await main(["refresh", "--preset", "sepia", "--cwd", dir])).toBe(1)
    expect(output()).toContain("Unknown preset: sepia")
  })

  it("takes a shipped preset by its name only, naming it for the registry item's spelling", async () => {
    const dir = setUp(sumi)
    const before = readFileSync(path.join(dir, "hokusai.json"), "utf8")
    expect(await main(["refresh", "--preset", "preset-ember", "--yes", "--cwd", dir])).toBe(1)
    expect(output()).toContain("refresh --preset ember.")
    expect(readFileSync(path.join(dir, "hokusai.json"), "utf8")).toBe(before)
  })

  it("adds a named theme, writing its block after the modes' and leaving them as they were", async () => {
    const dir = setUp(sumi)
    const before = stylesheetTokens(read(dir, "src/index.css"))
    expect(
      await main([
        "refresh",
        "--set",
        "themes.midnight.mode=dark",
        "--set",
        "themes.midnight.primary=oklch(0.7 0.15 250)",
        "--yes",
        "--cwd",
        dir,
      ]),
    ).toBe(0)
    expect(output()).toContain("  Themes\n    theme midnight: added, starting from dark")
    expect(output()).toContain("--primary (theme midnight): unset -> oklch(0.7 0.15 250)")
    expect(JSON.parse(read(dir, "hokusai.json")).themes).toEqual({
      midnight: { mode: "dark", tokens: { primary: "oklch(0.7 0.15 250)" } },
    })
    const css = read(dir, "src/index.css")
    const after = stylesheetTokens(css)
    expect(after[":root"]).toEqual(before[":root"])
    expect(after[".dark"]).toEqual(before[".dark"])
    expect(css.indexOf('[data-theme="midnight"]')).toBeGreaterThan(css.indexOf(".dark {"))
    const block = after['[data-theme="midnight"]']
    expect(block?.["--primary"]).toBe("oklch(0.7 0.15 250)")
    expect(block?.["--background"]).toBe(sumi.dark.background)
    expect(block?.["--elevation-modal"]).toBe(sumi.dark["elevation-modal"])
    expect(await main(["check", "--cwd", dir])).toBe(0)
    expect(output()).toContain("The project matches hokusai.json.")
  })

  it("keeps a project's themes through a change of preset, on the new preset's modes", async () => {
    const dir = setUp(sumi)
    const proposal = path.join(dir, "proposal.json")
    writeFileSync(
      proposal,
      JSON.stringify({
        themes: {
          "nord-light": { mode: "light", tokens: { primary: "#3b5b84", ring: "#3b5b84" } },
          midnight: { mode: "dark" },
        },
      }),
    )
    expect(await main(["refresh", "--config", proposal, "--yes", "--cwd", dir])).toBe(0)
    expect(await main(["refresh", "--preset", "ember", "--yes", "--cwd", dir])).toBe(0)
    const config = JSON.parse(read(dir, "hokusai.json"))
    expect(config.preset).toBe("ember")
    expect(Object.keys(config.themes)).toEqual(["nord-light", "midnight"])
    const blocks = stylesheetTokens(read(dir, "src/index.css"))
    expect(blocks['[data-theme="nord-light"]']?.["--primary"]).toBe("#3b5b84")
    expect(blocks['[data-theme="nord-light"]']?.["--background"]).toBe(ember.light.background)
    expect(blocks['[data-theme="midnight"]']?.["--background"]).toBe(ember.dark.background)
    expect(await main(["check", "--cwd", dir])).toBe(0)

    expect(await main(["config", "--json", "--cwd", dir])).toBe(0)
    const shown = JSON.parse(output().slice(output().lastIndexOf('{\n  "release"')))
    expect(shown.tokens.themes.midnight.mode).toBe("dark")
    expect(shown.tokens.themes.midnight.tokens.primary).toBe(ember.dark.primary)
    expect(shown.tokens.themes["nord-light"].tokens.primary).toBe("#3b5b84")
    printed = []
    expect(await main(["config", "--cwd", dir])).toBe(0)
    expect(output()).toContain('Themes, switched with data-theme="<name>":')
    expect(output()).toContain("  nord-light  starts from light, with 2 values of its own")
  })

  it("writes a theme's block back when it was taken out of the stylesheet by hand", async () => {
    const dir = setUp(sumi)
    expect(
      await main(["refresh", "--set", "themes.midnight.mode=dark", "--yes", "--cwd", dir]),
    ).toBe(0)
    const css = read(dir, "src/index.css")
    writeFileSync(
      path.join(dir, "src/index.css"),
      css.replace(/\n*\[data-theme="midnight"\] \{[^}]*\}\n?/, "\n"),
    )
    expect(await main(["check", "--cwd", dir])).toBe(1)
    printed = []
    expect(await main(["refresh", "--yes", "--cwd", dir])).toBe(0)
    expect(output()).toContain('[data-theme="midnight"]: missing -> written')
    expect(await main(["check", "--cwd", dir])).toBe(0)
  })

  it("takes a theme out with its block, keeping what the project wrote into it", async () => {
    const dir = setUp(sumi)
    expect(
      await main([
        "refresh",
        "--set",
        "themes.midnight.mode=dark",
        "--set",
        "themes.paper.mode=light",
        "--yes",
        "--cwd",
        dir,
      ]),
    ).toBe(0)
    const file = path.join(dir, "src/index.css")
    // A declaration of the project's own, beside the tokens Hokusai writes.
    writeFileSync(
      file,
      read(dir, "src/index.css").replace(
        '[data-theme="paper"] {',
        '[data-theme="paper"] {\n  --brand-glow: oklch(0.9 0.1 90);',
      ),
    )
    expect(
      await main([
        "refresh",
        "--set",
        "themes.midnight=null",
        "--set",
        "themes.paper=",
        "--yes",
        "--cwd",
        dir,
      ]),
    ).toBe(0)
    expect(output()).toContain("theme midnight: removed")
    expect(JSON.parse(read(dir, "hokusai.json"))).not.toHaveProperty("themes")
    const css = read(dir, "src/index.css")
    expect(css).not.toContain('[data-theme="midnight"]')
    expect(stylesheetTokens(css)['[data-theme="paper"]']).toEqual({
      "--brand-glow": "oklch(0.9 0.1 90)",
    })
    expect(await main(["check", "--cwd", dir])).toBe(0)
  })

  it("leaves the stylesheet as it was after adding a theme and taking it out", async () => {
    const dir = setUp(sumi)
    expect(await main(["refresh", "--set", "themes.paper.mode=light", "--yes", "--cwd", dir])).toBe(
      0,
    )
    const before = generated(dir)
    for (const assignment of ["themes.midnight.mode=dark", "themes.midnight=null"]) {
      expect(await main(["refresh", "--set", assignment, "--yes", "--cwd", dir])).toBe(0)
    }
    expect(generated(dir)).toEqual(before)
  })

  /** What the setup page sends: its values, from the session's proposal, through configOf. */
  const pageSends =
    (change: (values: SetupValues) => SetupValues = (values) => values) =>
    (session: { proposal: unknown }) => {
      const { values } = valuesOf(session.proposal)
      if (!values) throw new Error("The page could not read the proposal.")
      return configOf(change(values))
    }

  /** Runs refresh --open with the page sending what `send` gives, and returns the server's plan. */
  async function reviewInBrowser(dir: string, send: (session: any) => unknown, args: string[]) {
    browser.send = send
    try {
      expect(await main(["refresh", "--open", ...args, "--cwd", dir])).toBe(0)
    } finally {
      browser.send = undefined
    }
    return (browser.planned as { changes: { kind: string; description: string }[] }).changes
      .filter((change) => change.kind === "theme")
      .map((change) => change.description)
  }

  it("applies the themes --set proposes through refresh --open, as the page sends them", async () => {
    const dir = setUp(sumi)
    expect(await main(["refresh", "--set", "themes.paper.mode=light", "--yes", "--cwd", dir])).toBe(
      0,
    )
    const planned = await reviewInBrowser(
      dir,
      pageSends((values) => ({ ...values, base: ember, tokens: ember })),
      ["--set", "themes.midnight.mode=dark", "--set", "themes.paper=null"],
    )
    expect(planned).toEqual(["theme paper: removed", "theme midnight: added, starting from dark"])
    const config = JSON.parse(read(dir, "hokusai.json"))
    expect(config.preset).toBe("ember")
    expect(Object.keys(config.themes)).toEqual(["midnight"])
    expect(config.themes.midnight.mode).toBe("dark")
    const blocks = stylesheetTokens(read(dir, "src/index.css"))
    expect(blocks['[data-theme="midnight"]']?.["--background"]).toBe(ember.dark.background)
    expect(blocks).not.toHaveProperty('[data-theme="paper"]')
    expect(await main(["check", "--cwd", dir])).toBe(0)
  })

  it("keeps a project without themes as it was when the page keeps the theme --set proposed", async () => {
    const dir = setUp(sumi)
    const planned = await reviewInBrowser(
      dir,
      pageSends((values) => ({ ...values, themes: {} })),
      ["--set", "themes.midnight.mode=dark"],
    )
    expect(planned).toEqual([])
    expect(JSON.parse(read(dir, "hokusai.json"))).not.toHaveProperty("themes")
    expect(stylesheetTokens(read(dir, "src/index.css"))).not.toHaveProperty(
      '[data-theme="midnight"]',
    )
    expect(await main(["check", "--cwd", dir])).toBe(0)
  })

  it("refuses a theme in a structure-only project, as it does a token value", async () => {
    const dir = setUpStructureOnly(sumi)
    const before = generated(dir)
    expect(
      await main(["refresh", "--set", "themes.midnight.mode=dark", "--yes", "--cwd", dir]),
    ).toBe(1)
    expect(output()).toContain("so refresh changes its defaults only")
    expect(generated(dir)).toEqual(before)
  })

  it("opens the browser only on this release's project, and never with --yes or --json", async () => {
    const dir = setUp(sumi)
    expect(await main(["refresh", "--open", "--yes", "--cwd", dir])).toBe(1)
    expect(output()).toContain("takes neither --json nor --yes")
    expect(await main(["refresh", "--open", "--json", "--cwd", dir])).toBe(1)
    // init leaves a project with a hokusai.json to refresh.
    expect(await main(["init", "--open", "--cwd", dir])).toBe(1)
    expect(output()).toContain("To change it in your browser, run npx hokusai-ui refresh --open.")
    // The page is this CLI's own build, so a project on another release reviews with its own.
    const file = path.join(dir, "hokusai-lock.json")
    writeFileSync(file, readFileSync(file, "utf8").replaceAll(`/v${VERSION}/`, "/v0.0.9/"))
    expect(await main(["refresh", "--open", "--cwd", dir])).toBe(1)
    expect(output()).toContain("npx hokusai-ui@0.0.9 refresh --open")
    expect(fetch).not.toHaveBeenCalled()
  })
})
