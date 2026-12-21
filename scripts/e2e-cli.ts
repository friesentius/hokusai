/**
 * End-to-end test of the Hokusai CLI as npm would publish it: the release check for the CLI.
 *
 * 1. Serve the release build of this registry at the release's own path on a local origin, and
 *    point the CLI at it with HOKUSAI_REGISTRY_ORIGIN.
 * 2. Pack packages/cli into the tarball npm would publish: Hokusai's own install engine, no
 *    shadcn CLI.
 * 3. In a fresh Vite app with Tailwind CSS v4: install the tarball, run the documented
 *    `npx hokusai-ui init` and `npx hokusai-ui add button dialog card`, check every file they
 *    change, check every item and npm dependency came from the release, and build the app.
 * 4. Run init and add again, and add unknown names: nothing changes. Hold init, add and check to
 *    the rules for hokusai.json, change the design system with refresh (a default, then a
 *    preset), and adopt a project set up before hokusai.json, nothing visible changing.
 * 5. In an app with a shadcn/ui setup (made with the shadcn CLI, fetched with npx), another
 *    registry and a changed button: init and add
 *    change nothing without consent; init --force leaves components.json as it is and keeps the
 *    button; a "no" at add's prompt keeps the button while the rest installs; --overwrite
 *    replaces it. Build it.
 *    Set a fresh app up, and refresh one, in the browser (init --open, refresh --open), with
 *    Playwright playing the person.
 * 6. In a fresh Next.js App Router app: init, add every component and block, render a selection
 *    from a Server Component page and build it, which prerenders the page.
 * 7. Check the CLI fetched every registry file from the release, and nothing outside it.
 *
 *   node scripts/e2e-cli.ts [--keep] [--dir <path>] [--release]
 *
 * Needs network access to npm, util-linux `script` to answer a prompt at a terminal, and
 * Playwright's Chromium (npx playwright install chromium) to play a person in the browser.
 * --release runs the CLI against the published release at its git tag instead.
 */
import { execFileSync, spawn } from "node:child_process"
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { parseArgs } from "node:util"

import { chromium, type Page } from "@playwright/test"

import cli from "../packages/cli/package.json" with { type: "json" }
import {
  normalizeConfig,
  recommendedConfig,
  resolveConfig,
  sameValue,
  schemaUrl,
  type HokusaiConfig,
} from "../packages/cli/lib/config.js"
import { defaultsModuleText, stylesheetTokens } from "../packages/cli/lib/project.js"
import { buildCatalogue } from "../registry/catalogue.ts"
import { sourceItems } from "../registry/items.ts"
import { HOKUSAI, VERSION } from "../registry/release.ts"
import {
  assert,
  assertServedFromRelease,
  capture,
  type Registry,
  registry,
  repo,
  run,
  scaffold,
  SHADCN_CLI,
  step,
  withoutUseClientDirective,
} from "./lib/e2e-support.ts"
import { NEXT_PAGE_TSX, nextComponents, scaffoldNext } from "./lib/next-app.ts"
import { buildAll } from "./lib/build.ts"
import { definePreset } from "../tokens/preset.ts"
import { ember, ledger } from "../tokens/presets/index.ts"
import { presetCss, presetThemeItem } from "../tokens/serialize.ts"

const { values } = parseArgs({
  options: {
    keep: { type: "boolean", default: false },
    dir: { type: "string" },
    release: { type: "boolean", default: false },
  },
})

const work = values.dir
  ? path.resolve(values.dir)
  : mkdtempSync(path.join(tmpdir(), "hokusai-ui-e2e-"))

/** The items the documented command adds. */
const added = ["button", "dialog", "card"]

const APP_TSX = `import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export default function App() {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center p-6">
      <Card>
        <CardHeader>
          <CardTitle render={<h1 />}>Proof 3 is ready</CardTitle>
          <CardDescription>96 pages on 120 gsm paper, for the spring catalogue.</CardDescription>
        </CardHeader>
        <CardContent>
          <Dialog>
            <DialogTrigger render={<Button />}>Approve proof</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Approve proof 3?</DialogTitle>
                <DialogDescription>The print run starts tomorrow morning.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>Not yet</DialogClose>
                <DialogClose render={<Button />}>Approve</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </main>
  )
}
`

/** A registry item as the release build publishes it. */
interface PublishedItem {
  dependencies?: string[]
  requires?: string[]
}

function git(app: string, ...args: string[]): string {
  return execFileSync(
    "git",
    ["-c", "user.name=Hokusai e2e", "-c", "user.email=e2e@hokusai.invalid", ...args],
    { cwd: app, encoding: "utf8" },
  )
}

/** Every file that differs from the last commit, new files included, by path. */
function changes(app: string): Map<string, string> {
  const status = git(app, "status", "--porcelain", "--untracked-files=all")
  return new Map(
    status
      .split("\n")
      .filter(Boolean)
      .map((line) => [line.slice(3), line.slice(0, 2).trim()]),
  )
}

function commit(app: string, message: string) {
  git(app, "add", "-A")
  git(app, "commit", "--quiet", "--allow-empty", "-m", message)
}

function assertUnchanged(app: string, what: string) {
  const changed = [...changes(app).keys()]
  assert(changed.length === 0, `${what} changed nothing, but changed ${changed.join(", ")}`)
}

const read = (file: string) => readFileSync(file, "utf8")
const registrySource = (file: string) => read(path.join(repo, "registry/hokusai", file))

/** The documented command, run as an agent or CI runs it: without a terminal. */
async function hokusai(app: string, args: string[], env: NodeJS.ProcessEnv) {
  step(`${HOKUSAI} ${args.join(" ")}`)
  return capture("npx", [cli.name, ...args], app, env)
}

/**
 * The documented command with --open, as an agent runs it for a person: without a terminal and
 * without a browser of its own (BROWSER=none), so it prints the setup's address. Playwright
 * opens that address and plays the person with `drive`; the command's exit code and output come
 * back once it ends.
 */
async function inBrowser(
  app: string,
  args: string[],
  env: NodeJS.ProcessEnv,
  drive: (page: Page) => Promise<void>,
) {
  step(`${HOKUSAI} ${args.join(" ")}, finished in the browser`)
  const child = spawn("npx", [cli.name, ...args], {
    cwd: app,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, CI: "1", npm_config_yes: "true", ...env, BROWSER: "none" },
  })
  let output = ""
  const ended = new Promise<number>((resolve, reject) => {
    child.on("error", reject)
    child.on("close", (code) => resolve(code ?? 1))
  })
  const url = await new Promise<string>((resolve, reject) => {
    const collect = (chunk: Buffer) => {
      output += chunk
      process.stdout.write(chunk)
      const found = /http:\/\/127\.0\.0\.1:\d+\/\S*#session=\S+/.exec(output)
      if (found) resolve(found[0])
    }
    child.stdout.on("data", collect)
    child.stderr.on("data", collect)
    void ended.then(() => reject(new Error(`${args.join(" ")} ended before it served the setup`)))
  })
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.goto(url)
    await drive(page)
    const code = await ended
    assert(errors.length === 0, `the setup page ran without errors: ${errors.join("; ")}`)
    return { code, output }
  } finally {
    await browser.close()
    child.kill()
  }
}

/** Opens a step of the setup from its step rail. */
async function goToStep(page: Page, name: RegExp) {
  await page.getByRole("navigation", { name: "Setup steps" }).getByRole("button", { name }).click()
}

/** Sets a component's default size in the Components step. */
async function chooseSize(page: Page, component: string, size: string) {
  await goToStep(page, /^Components/)
  await page.getByRole("button", { name: new RegExp(`^${component}( |$)`) }).click()
  await page
    .getByRole("complementary")
    .getByLabel("Default size")
    .first()
    .selectOption({ label: size })
}

/**
 * The documented command at a terminal, answering each of its yes or no questions by typing
 * `answer` and Enter. Returns its exit code and how many questions it answered.
 */
function atTerminal(app: string, args: string[], env: NodeJS.ProcessEnv, answer: "n") {
  step(`${HOKUSAI} ${args.join(" ")}, at a terminal, answering no`)
  const command = `stty cols 100 rows 30; exec npx ${cli.name} ${args.join(" ")}`
  return new Promise<{ code: number; prompts: number }>((resolve, reject) => {
    const child = spawn(
      "script",
      ["--quiet", "--flush", "--return", "--command", command, "/dev/null"],
      {
        cwd: app,
        stdio: ["pipe", "pipe", "inherit"],
        env: { ...process.env, ...env },
      },
    )
    let prompts = 0
    let pending = ""
    child.stdout.on("data", (chunk: Buffer) => {
      process.stdout.write(chunk)
      pending += chunk
      if (pending.includes("(y/N)")) {
        pending = ""
        prompts++
        child.stdin.write(`${answer}\r`)
      }
    })
    child.on("error", reject)
    child.on("close", (code) => {
      child.stdin.end()
      resolve({ code: code ?? 1, prompts })
    })
  })
}

/** Installs the packed CLI as a dev dependency and checks it carries no shadcn CLI. */
async function installCli(app: string, tarball: string) {
  const hadShadcn = existsSync(path.join(app, "node_modules/shadcn"))
  await run("npm", ["install", "--save-dev", tarball], app)
  const bundled = path.join(app, "node_modules", cli.name)
  const locked = JSON.parse(read(path.join(repo, "packages/cli/package-lock.json")))
  for (const [where, entry] of Object.entries<{ version?: string }>(locked.packages)) {
    if (!where) continue
    const installed = JSON.parse(read(path.join(bundled, where, "package.json")))
    assert(
      installed.version === entry.version,
      `the CLI bundles ${where} ${entry.version}, not ${installed.version}`,
    )
  }
  assert(!existsSync(path.join(bundled, "node_modules/shadcn")), "the CLI bundles no shadcn")
  assert(
    hadShadcn || !existsSync(path.join(app, "node_modules/shadcn")),
    "installing the CLI brings no shadcn",
  )
  commit(app, `Install ${cli.name}`)
}

/** The release items an init and add install, with every item they pull in. */
function itemsInstalled(names: string[]): Map<string, PublishedItem> {
  const outputs = buildAll({ root: repo })
  const items = new Map<string, PublishedItem>()
  const queue = [...names]
  while (queue.length) {
    const name = queue.shift() ?? ""
    if (items.has(name)) continue
    const content = outputs.get(`public/h/${name}.json`)
    assert(content, `the release publishes ${name}`)
    const item: PublishedItem = JSON.parse(content)
    items.set(name, item)
    queue.push(...(item.requires ?? []))
  }
  return items
}

/**
 * Checks a component or utility file the CLI wrote in a Vite app is Hokusai's, unchanged but for
 * the "use client" directive, which the CLI drops outside a React Server Components app: from
 * every file, never from some files and not others.
 */
function assertHokusaiFile(app: string, file: string) {
  const sources: Record<string, string> = { "src/lib/utils.ts": "lib/utils.ts" }
  const ui = /^src\/components\/ui\/(.+\.tsx?)$/.exec(file)?.[1]
  const source = sources[file] ?? (ui && `ui/${ui}`)
  assert(source, `${file} is a file Hokusai installs`)
  assert(
    read(path.join(app, file)) === withoutUseClientDirective(registrySource(source)),
    `${file} is Hokusai's, unchanged but for "use client"`,
  )
}

const catalogue = buildCatalogue()

/**
 * Checks the stylesheet holds every token value a fresh install of the preset writes, as the
 * registry's own serialiser gives them: an oracle independent of how the CLI resolves
 * hokusai.json.
 */
function assertPresetTokens(app: string, preset: typeof ember) {
  const actual = stylesheetTokens(read(path.join(app, "src/index.css")))
  const { cssVars, css } = presetCss(preset)
  const expected = {
    ":root": {
      ...Object.fromEntries(
        Object.entries(cssVars.light).map(([name, value]) => [`--${name}`, value]),
      ),
      ...(css[":root"] as Record<string, string>),
    },
    ".dark": {
      ...Object.fromEntries(
        Object.entries(cssVars.dark).map(([name, value]) => [`--${name}`, value]),
      ),
      ...(css[".dark"] as Record<string, string>),
    },
  }
  for (const selector of [":root", ".dark"] as const) {
    for (const [name, value] of Object.entries(expected[selector])) {
      const found = actual[selector][name]
      assert(
        found !== undefined && sameValue(found) === sameValue(value),
        `${selector} ${name} is ${preset.name}'s ${value}, not ${found}`,
      )
    }
  }
}

/**
 * Checks the project's hokusai-lock.json records the release it installed from, the project as
 * detected, and no components.json was written for it.
 */
function assertLock(app: string, base: string, rsc: boolean) {
  const lock = JSON.parse(read(path.join(app, "hokusai-lock.json")))
  assert(lock.registry === base, `hokusai-lock.json records the release, not ${lock.registry}`)
  assert(lock.release === VERSION, `hokusai-lock.json records v${VERSION}`)
  assert(lock.project.rsc === rsc, `hokusai-lock.json detects ${rsc ? "an" : "no"} RSC framework`)
}

/** The files that differ from the last commit, sorted. */
const changedFiles = (app: string) => [...changes(app).keys()].toSorted()

/**
 * Checks the project's hokusai.json is the given configuration in its canonical form, pinned to
 * the release, and that the defaults module is the one it generates.
 */
function assertProjectConfig(app: string, config: HokusaiConfig, base: string) {
  const expected = normalizeConfig({ ...config, $schema: schemaUrl(base) }, catalogue)
  assert(
    read(path.join(app, "hokusai.json")) === `${JSON.stringify(expected, null, 2)}\n`,
    `hokusai.json is the ${config.preset} configuration, written out in full`,
  )
  assert(
    read(path.join(app, "src/lib/hokusai-defaults.ts")) ===
      defaultsModuleText(resolveConfig(expected, catalogue), catalogue, true),
    "src/lib/hokusai-defaults.ts is what hokusai.json generates",
  )
}

let published: Registry | undefined
try {
  step(`Working in ${work}`)
  published = await registry(work, values.release)
  const { baseUrl } = published
  const env: NodeJS.ProcessEnv = published.origin
    ? { HOKUSAI_REGISTRY_ORIGIN: published.origin }
    : {}

  step(`Pack ${cli.name} ${cli.version}`)
  assert(cli.version === VERSION, `${cli.name} is released as v${VERSION}`)
  await run("npm", ["pack", path.join(repo, "packages/cli"), "--pack-destination", work], repo)
  const tarball = path.join(work, `${cli.name}-${cli.version}.tgz`)
  const listed = execFileSync("tar", ["-tzf", tarball], { encoding: "utf8" }).split("\n")
  const own = listed.filter((file) => file && !file.startsWith("package/node_modules/")).toSorted()
  const expectedFiles = [
    "package/LICENSE",
    "package/README.md",
    "package/bin/hokusai.js",
    "package/lib/callsites.js",
    "package/lib/check.js",
    "package/lib/cli.js",
    "package/lib/config.js",
    "package/lib/contrast.js",
    "package/lib/engine/css.js",
    "package/lib/engine/diff.js",
    "package/lib/engine/install.js",
    "package/lib/engine/project.js",
    "package/lib/engine/registry.js",
    "package/lib/engine/shadcn-format.js",
    "package/lib/engine/transform.js",
    "package/lib/engine/versions.js",
    "package/lib/hokusai.js",
    "package/lib/project.js",
    "package/lib/questions.js",
    "package/lib/refresh.js",
    "package/lib/serve.js",
    "package/lib/walk.js",
    "package/package.json",
  ]
  // The visual setup, built at packing: its asset names carry content hashes.
  const setup = own.filter((file) => file.startsWith("package/setup/"))
  const others = own.filter((file) => !file.startsWith("package/setup/"))
  assert(
    JSON.stringify(others) === JSON.stringify(expectedFiles),
    `the tarball holds ${others.join(", ")}`,
  )
  for (const file of ["package/setup/index.html", "package/setup/release.json"]) {
    assert(setup.includes(file), `the tarball holds the visual setup's ${file}`)
  }
  assert(
    setup.some((file) => /^package\/setup\/assets\/setup-[\w-]+\.js$/.test(file)),
    "the tarball holds the visual setup's script",
  )
  assert(
    !listed.some((file) => file.startsWith("package/node_modules/shadcn/")),
    "the tarball bundles no shadcn",
  )

  step("Scaffold a fresh Vite app")
  const fresh = await scaffold(work, "fresh")
  git(fresh, "init", "--quiet")
  commit(fresh, "Scaffold")
  await installCli(fresh, tarball)
  // A copy, still without Hokusai, for the visual setup later.
  const visual = path.join(work, "visual")
  cpSync(fresh, visual, { recursive: true, verbatimSymlinks: true })
  const version = await hokusai(fresh, ["--version"], env)
  assert(version.output.includes(`Hokusai v${VERSION}`), "hokusai names its release")

  const init = await hokusai(fresh, ["init"], env)
  assert(init.code === 0, "hokusai init succeeds")
  assertLock(fresh, baseUrl, false)

  const add = await hokusai(fresh, ["add", ...added], env)
  assert(add.code === 0, "hokusai add succeeds")

  step("Every file init and add changed is Hokusai's, and nothing else changed")
  const changed = changes(fresh)
  const expectedChanges = [
    "hokusai-lock.json",
    "hokusai.json",
    "package-lock.json",
    "package.json",
    "src/components/ui/button.tsx",
    "src/components/ui/card-variants.ts",
    "src/components/ui/card.tsx",
    "src/components/ui/dialog.tsx",
    "src/components/ui/spinner.tsx",
    "src/index.css",
    "src/lib/hokusai-defaults.ts",
    "src/lib/utils.ts",
  ]
  assert(
    JSON.stringify([...changed.keys()].toSorted()) === JSON.stringify(expectedChanges),
    `init and add changed ${[...changed.keys()].join(", ")}`,
  )
  for (const file of expectedChanges.filter(
    (each) => /\.tsx?$/.test(each) && each !== "src/lib/hokusai-defaults.ts",
  )) {
    assertHokusaiFile(fresh, file)
  }
  // Without a terminal and with no hokusai.json, init takes the default preset's recommendation.
  assertProjectConfig(fresh, recommendedConfig(catalogue, "sumi"), baseUrl)
  const installed = itemsInstalled(["hokusai", ...added])
  const packageJson = JSON.parse(read(path.join(fresh, "package.json")))
  for (const [name, item] of installed) {
    for (const dependency of item.dependencies ?? []) {
      const bare = dependency.replace(/(.)@.*$/, "$1")
      assert(packageJson.dependencies?.[bare], `${name} installed its dependency ${bare}`)
    }
  }

  step("Build the app")
  writeFileSync(path.join(fresh, "src/App.tsx"), APP_TSX)
  await run("npm", ["run", "build"], fresh)
  commit(fresh, "Install Hokusai")

  const checked = await hokusai(fresh, ["check"], env)
  assert(checked.code === 0, "check passes on a project as init and add leave it")
  assert(checked.output.includes("The project matches hokusai.json."), "check says so")

  step("init and add again change nothing")
  const again = await hokusai(fresh, ["init"], env)
  assert(again.code === 0 && again.output.includes("already set up"), "init again is a no-op")
  assertUnchanged(fresh, "init again")
  const addAgain = await hokusai(fresh, ["add", ...added], env)
  assert(addAgain.code === 0, "add again succeeds")
  assertUnchanged(fresh, "add again")

  step("Unknown names fail and change nothing")
  const unknown = await hokusai(fresh, ["add", "buton", "@shadcn/button"], env)
  assert(unknown.code === 1, "add with unknown names fails")
  assert(unknown.output.includes("Unknown Hokusai item: buton. Did you mean button?"), "suggests")
  assert(
    unknown.output.includes("@shadcn/button is not a Hokusai item"),
    "rejects other registries",
  )
  assertUnchanged(fresh, "an unknown name")

  step("add never replaces the tokens hokusai.json sets")
  const exported = presetThemeItem(
    definePreset({
      ...ember,
      name: "ember-studio",
      label: "Ember studio",
      shared: { ...ember.shared, radius: "1.125rem" },
    }),
  )
  writeFileSync(path.join(fresh, "preset-ember-studio.json"), JSON.stringify(exported, null, 2))
  commit(fresh, "Keep an exported preset")
  const shipped = await hokusai(fresh, ["add", "preset-ember"], env)
  assert(shipped.code === 1, "add of a preset over hokusai.json fails")
  assert(shipped.output.includes("refresh --preset ember"), "and points at refresh")
  const localPreset = await hokusai(fresh, ["add", "./preset-ember-studio.json"], env)
  assert(localPreset.code === 1, "add of an exported preset over hokusai.json fails")
  assert(
    localPreset.output.includes("To change them, run npx hokusai-ui refresh,") &&
      !localPreset.output.includes("--preset"),
    "and points at refresh without a preset name",
  )
  assertUnchanged(fresh, "add of a preset over hokusai.json")

  step("check fails on drift, add never rewrites the defaults module, init --force repairs")
  const stylesheet = path.join(fresh, "src/index.css")
  writeFileSync(stylesheet, read(stylesheet).replace(/--radius: [^;]+;/, "--radius: 1rem;"))
  const module = path.join(fresh, "src/lib/hokusai-defaults.ts")
  const generated = read(module)
  const handEdited = generated.replace('button: { size: "default" }', 'button: { size: "lg" }')
  assert(handEdited !== generated, "the module sets the button size")
  writeFileSync(module, handEdited)
  const drift = await hokusai(fresh, ["check"], env)
  assert(drift.code === 1, "check fails on drift")
  assert(drift.output.includes(":root --radius is 1rem"), "check names the drifted token")
  assert(drift.output.includes("src/lib/hokusai-defaults.ts"), "check names the defaults module")
  const addOnDrift = await hokusai(fresh, ["add", "badge"], env)
  assert(addOnDrift.code === 0, "add succeeds on a drifted project")
  assert(addOnDrift.output.includes("differs from what hokusai.json generates"), "and warns")
  assert(read(module) === handEdited, "add leaves the edited defaults module alone")
  const repaired = await hokusai(fresh, ["init", "--force"], env)
  assert(repaired.code === 0, "init --force succeeds")
  assertProjectConfig(fresh, recommendedConfig(catalogue, "sumi"), baseUrl)
  const clean = await hokusai(fresh, ["check"], env)
  assert(clean.code === 0, "init --force wrote the tokens and module again from hokusai.json")
  commit(fresh, "Repair drift")

  step("add writes a missing defaults module from hokusai.json")
  rmSync(module)
  const recreated = await hokusai(fresh, ["add", "badge"], env)
  assert(recreated.code === 0, "add succeeds without the defaults module")
  assertProjectConfig(fresh, recommendedConfig(catalogue, "sumi"), baseUrl)
  assertUnchanged(fresh, "add with the defaults module missing")

  step("check warns on a call site that overrides a default, and --strict fails on it")
  writeFileSync(
    path.join(fresh, "src/Toolbar.tsx"),
    `import { Button } from "@/components/ui/button"\n\nexport const Toolbar = () => <Button size="sm">Filter</Button>\n`,
  )
  const warned = await hokusai(fresh, ["check"], env)
  assert(warned.code === 0, "an override is a warning")
  assert(warned.output.includes("src/Toolbar.tsx:3"), "check names the call site")
  const strict = await hokusai(fresh, ["check", "--strict"], env)
  assert(strict.code === 1, "check --strict fails on the warning")

  step("refresh shows a default change and where it lands, and writes nothing without --yes")
  writeFileSync(
    path.join(fresh, "src/Toolbar.tsx"),
    `import { Button } from "@/components/ui/button"\n\nexport const Toolbar = () => (\n  <div>\n    <Button>Save</Button>\n    <Button size="lg">Publish</Button>\n  </div>\n)\n`,
  )
  commit(fresh, "A toolbar")
  const preview = await hokusai(fresh, ["refresh", "--set", "button.size=sm"], env)
  assert(preview.code === 0, "refresh without --yes succeeds")
  assert(
    preview.output.includes("Button size (button.size): Default -> Small"),
    "it shows the change",
  )
  // The three Buttons of App.tsx and the toolbar's first leave the size out.
  assert(
    preview.output.includes("4 call sites in 2 files leave it out and change"),
    "and who follows",
  )
  assert(preview.output.includes("src/Toolbar.tsx:6"), "and who pins their own size")
  assert(preview.output.includes("Nothing changed."), "and says it wrote nothing")
  assertUnchanged(fresh, "refresh without --yes")

  step("refresh --yes applies a default change to hokusai.json and the module alone")
  const smaller = await hokusai(fresh, ["refresh", "--set", "button.size=sm", "--yes"], env)
  assert(smaller.code === 0, "refresh --yes succeeds")
  const smallButtons: HokusaiConfig = {
    ...recommendedConfig(catalogue, "sumi"),
    defaults: {
      ...recommendedConfig(catalogue, "sumi").defaults,
      button: { size: "sm" },
    },
  }
  assertProjectConfig(fresh, smallButtons, baseUrl)
  assert(
    changedFiles(fresh).join(" ") === "hokusai.json src/lib/hokusai-defaults.ts",
    `a defaults change writes hokusai.json and the module only, not ${changedFiles(fresh).join(", ")}`,
  )
  assert((await hokusai(fresh, ["check"], env)).code === 0, "check passes after refresh")
  commit(fresh, "Smaller buttons")

  step("refresh --preset moves every token to the preset and keeps the defaults")
  const moved = await hokusai(fresh, ["refresh", "--preset", "ember", "--yes"], env)
  assert(moved.code === 0, "refresh --preset succeeds")
  assert(moved.output.includes("Preset: sumi -> ember"), "it shows the preset change")
  assert(moved.output.includes("ember recommends"), "and the defaults ember recommends")
  assertPresetTokens(fresh, ember)
  assertProjectConfig(fresh, { ...smallButtons, preset: "ember" }, baseUrl)
  const movedPackage = JSON.parse(read(path.join(fresh, "package.json")))
  for (const font of ember.fonts) {
    assert(movedPackage.dependencies?.[font.package], `refresh installs ${font.package}`)
  }
  assert((await hokusai(fresh, ["check"], env)).code === 0, "check passes after a preset change")
  commit(fresh, "Move to Ember")

  step("refresh with what hokusai.json already says changes nothing")
  const same = await hokusai(fresh, ["refresh", "--preset", "ember", "--yes"], env)
  assert(same.code === 0 && same.output.includes("Nothing changed."), "a no-op refresh succeeds")
  assertUnchanged(fresh, "a no-op refresh")

  step("refresh adds a named theme with its own block, the app builds, and refresh takes it out")
  const themed = await hokusai(
    fresh,
    [
      "refresh",
      "--set",
      "themes.midnight.mode=dark",
      "--set",
      "themes.midnight.primary=#7aa2f7",
      "--yes",
    ],
    env,
  )
  assert(themed.code === 0, "refresh --set themes... succeeds")
  assert(themed.output.includes("theme midnight: added, starting from dark"), "it shows the theme")
  assert(
    changedFiles(fresh).join(" ") === "hokusai.json src/index.css",
    `a theme writes hokusai.json and the stylesheet only, not ${changedFiles(fresh).join(", ")}`,
  )
  assert(
    /\[data-theme="midnight"\] \{[^}]*--primary: #7aa2f7;/.test(read(stylesheet)),
    "the stylesheet has the theme's block with its own primary",
  )
  assert((await hokusai(fresh, ["check"], env)).code === 0, "check passes with a theme")
  await run("npm", ["run", "build"], fresh)
  const unthemed = await hokusai(fresh, ["refresh", "--set", "themes.midnight=null", "--yes"], env)
  assert(unthemed.code === 0, "refresh takes the theme out")
  assertUnchanged(fresh, "adding a theme and taking it out")

  step("refresh --open: the person changes the system in the browser, sees where it lands, applies")
  const reviewed = await inBrowser(fresh, ["refresh", "--open"], env, async (page) => {
    await chooseSize(page, "Button", "Large")
    await goToStep(page, /^Changes/)
    // The CLI's own count: the three Buttons of App.tsx and the toolbar's first.
    await page.getByText("4 call sites in 2 files leave it out and change.").waitFor()
    await page.getByText("src/Toolbar.tsx:6").waitFor()
    await page.getByRole("button", { name: "Apply the changes" }).click()
    await page.getByRole("dialog").getByRole("button", { name: "Apply the changes" }).click()
    await page.getByRole("heading", { name: "Back to your terminal" }).waitFor()
  })
  assert(reviewed.code === 0, "refresh --open succeeds")
  assert(
    reviewed.output.includes("Button size (button.size): Small -> Large"),
    "it prints the change",
  )
  // From here on the project has Ember and large buttons.
  const largeButtons: HokusaiConfig = {
    ...smallButtons,
    preset: "ember",
    defaults: { ...smallButtons.defaults, button: { size: "lg" } },
  }
  assertProjectConfig(fresh, largeButtons, baseUrl)
  assert(
    changedFiles(fresh).join(" ") === "hokusai.json src/lib/hokusai-defaults.ts",
    `the browser's default change writes hokusai.json and the module only, not ${changedFiles(fresh).join(", ")}`,
  )
  assert((await hokusai(fresh, ["check"], env)).code === 0, "check passes after refresh --open")
  commit(fresh, "Larger buttons, from the browser")

  // As an agent hands a person its proposal: the page opens on it, over the project as it is.
  const proposedArgs = [
    "refresh",
    "--open",
    "--set",
    "button.size=sm",
    "--set",
    "shared.radius=0.75rem",
  ]
  const cancelled = await inBrowser(fresh, proposedArgs, env, async (page) => {
    await goToStep(page, /^Changes/)
    const list = page.getByRole("region", { name: "Every change" })
    await list.getByText("Button: default size").waitFor()
    await list.getByText("--radius", { exact: true }).waitFor()
    await page.getByText("2 changes to your hokusai.json.").waitFor()
    await page.getByRole("button", { name: "Cancel, writing nothing" }).click()
    await page.getByRole("heading", { name: "Nothing changed" }).waitFor()
  })
  assert(cancelled.code === 0 && cancelled.output.includes("Nothing changed."), "cancel succeeds")
  assertUnchanged(fresh, "refresh --open cancelled in the browser")
  rmSync(path.join(fresh, "src/Toolbar.tsx"))

  // The README's order: components, then patterns, which pull some of those components in again.
  // Untouched components must not read as changed files: the CLI drops the "use client"
  // directive in a Vite app, from every file alike.
  step("Every component, then every pattern, as two adds")
  const uiNames = sourceItems.filter((item) => item.type === "registry:ui").map((item) => item.name)
  const allComponents = await hokusai(fresh, ["add", ...uiNames], env)
  assert(allComponents.code === 0, "add of every component succeeds")
  commit(fresh, "Add every component")
  const patternNames = sourceItems
    .filter((item) => item.type === "registry:block" || item.type === "registry:hook")
    .map((item) => item.name)
  const allPatterns = await hokusai(fresh, ["add", ...patternNames], env)
  assert(allPatterns.code === 0, "add of every pattern after the components succeeds")
  for (const item of sourceItems.filter((candidate) => candidate.type === "registry:ui")) {
    for (const file of item.files) {
      assertHokusaiFile(fresh, `src/components/ui/${path.basename(file.path)}`)
    }
  }
  commit(fresh, "Add every pattern")
  const patternsAgain = await hokusai(fresh, ["add", ...patternNames], env)
  assert(patternsAgain.code === 0, "add of every pattern again succeeds")
  assertUnchanged(fresh, "add of every pattern again")

  step("A project set up before hokusai.json takes an exported preset, with a hint to adopt")
  rmSync(path.join(fresh, "hokusai.json"))
  commit(fresh, "A project from before hokusai.json")
  const legacy = await hokusai(fresh, ["add", "./preset-ember-studio.json"], env)
  assert(legacy.code === 0, "add of a local preset succeeds without hokusai.json")
  assert(read(stylesheet).includes("--radius: 1.125rem;"), "the exported preset sets --radius")
  assert(legacy.output.includes("adopt"), "add suggests adopting the setup")
  const unchecked = await hokusai(fresh, ["check"], env)
  assert(unchecked.code === 1 && unchecked.output.includes("no hokusai.json"), "check asks for one")
  commit(fresh, "Take an exported preset")

  step("refresh adopts the project as it is: the nearest preset, its own values and defaults")
  const adoptPreview = await hokusai(fresh, ["refresh"], env)
  assert(adoptPreview.code === 0, "refresh without --yes succeeds on a project to adopt")
  assert(
    adoptPreview.output.includes("adopts its current setup: the ember preset, 1 token value"),
    "it names the preset and the one value of its own",
  )
  assertUnchanged(fresh, "refresh without --yes on a project to adopt")
  const adopted = await hokusai(fresh, ["refresh", "--yes"], env)
  assert(adopted.code === 0, "refresh --yes adopts the project")
  assert(
    changedFiles(fresh).join(" ") === "hokusai.json",
    `adopting writes hokusai.json alone, not ${changedFiles(fresh).join(", ")}`,
  )
  assertProjectConfig(
    fresh,
    { ...largeButtons, tokens: { shared: { radius: "1.125rem" } } },
    baseUrl,
  )
  assert((await hokusai(fresh, ["check"], env)).code === 0, "check passes on the adopted project")
  commit(fresh, "Adopt")
  const adoptedAgain = await hokusai(fresh, ["refresh", "--yes"], env)
  assert(adoptedAgain.output.includes("Nothing changed."), "refresh after adopting is a no-op")
  assertUnchanged(fresh, "refresh after adopting")

  step("refresh --preset reads an exported preset back as the values it changes")
  const back = await hokusai(
    fresh,
    ["refresh", "--preset", "./preset-ember-studio.json", "--json"],
    env,
  )
  assert(back.code === 0, "refresh --preset with a file succeeds")
  assert(back.output.includes('"applied": false'), "--json reports a plan, not applied")
  assert(back.output.includes('"changes": []'), "the preset the project wears is no change")
  assertUnchanged(fresh, "refresh --json without --yes")

  step("refresh --preset applies another exported preset, printing only JSON with --json")
  const ledgerStudio = definePreset({
    ...ledger,
    name: "ledger-studio",
    label: "Ledger studio",
    shared: { ...ledger.shared, radius: "0.75rem" },
  })
  writeFileSync(
    path.join(fresh, "preset-ledger-studio.json"),
    JSON.stringify(presetThemeItem(ledgerStudio), null, 2),
  )
  commit(fresh, "Keep another exported preset")
  const toLedger = await hokusai(
    fresh,
    ["refresh", "--preset", "./preset-ledger-studio.json", "--yes", "--json"],
    env,
  )
  assert(toLedger.code === 0, "refresh --preset with a file and --yes succeeds")
  const applied = JSON.parse(toLedger.stdout)
  assert(applied.applied === true, "--json --yes prints the applied plan, and nothing else")
  assertPresetTokens(fresh, ledgerStudio)
  assertProjectConfig(
    fresh,
    { ...largeButtons, preset: "ledger", tokens: { shared: { radius: "0.75rem" } } },
    baseUrl,
  )
  const ledgerPackage = JSON.parse(read(path.join(fresh, "package.json")))
  for (const font of ledger.fonts) {
    assert(ledgerPackage.dependencies?.[font.package], `refresh installs ${font.package}`)
  }
  assert((await hokusai(fresh, ["check"], env)).code === 0, "check passes on the new preset")

  step("init --open sets a fresh app up from the visual setup")
  const openedInit = await inBrowser(
    visual,
    ["init", "--open", "--preset", "ledger"],
    env,
    async (page) => {
      await chooseSize(page, "Button", "Small")
      await goToStep(page, /Review/)
      await page.getByRole("button", { name: "Finish setup" }).click()
      await page.getByRole("dialog").getByRole("button", { name: "Set the project up" }).click()
      await page.getByRole("heading", { name: "Back to your terminal" }).waitFor()
    },
  )
  assert(openedInit.code === 0, "init --open succeeds")
  const ledgerSmall = recommendedConfig(catalogue, "ledger")
  assertProjectConfig(
    visual,
    { ...ledgerSmall, defaults: { ...ledgerSmall.defaults, button: { size: "sm" } } },
    baseUrl,
  )
  assertPresetTokens(visual, ledger)
  assert((await hokusai(visual, ["check"], env)).code === 0, "check passes after init --open")

  step("Scaffold a Vite app with a shadcn/ui setup, another registry and a changed button")
  const existing = await scaffold(work, "existing")
  await run("npx", [SHADCN_CLI, "init", "--defaults", "--yes"], existing)
  const existingConfig = JSON.parse(read(path.join(existing, "components.json")))
  existingConfig.registries = { "@acme": "https://acme.example/r/{name}.json" }
  writeFileSync(
    path.join(existing, "components.json"),
    `${JSON.stringify(existingConfig, null, 2)}\n`,
  )
  const buttonFile = path.join(existing, "src/components/ui/button.tsx")
  const customButton = `${read(buttonFile)}\n// Studio: buttons keep the spring catalogue's label case.\n`
  writeFileSync(buttonFile, customButton)
  git(existing, "init", "--quiet")
  commit(existing, "shadcn/ui setup")
  await installCli(existing, tarball)

  step("init and add change nothing without consent")
  const refused = await hokusai(existing, ["init"], env)
  assert(refused.code === 1 && refused.output.includes("--force"), "init asks for --force")
  assertUnchanged(existing, "init without consent")
  const declinedInit = await atTerminal(existing, ["init"], env, "n")
  assert(declinedInit.code === 1 && declinedInit.prompts === 1, "init asks once, and stops at no")
  assertUnchanged(existing, "init declined at the terminal")
  const notSetUp = await hokusai(existing, ["add", "button"], env)
  assert(notSetUp.code === 1 && notSetUp.output.includes("init first"), "add needs init")
  assertUnchanged(existing, "add before init")

  // A configuration from elsewhere, as an agent or a design plan brings it: the preset alone, so
  // every default is the preset's recommendation.
  writeFileSync(path.join(existing, "ledger.json"), JSON.stringify({ preset: "ledger" }))
  const forced = await hokusai(existing, ["init", "--force", "--config", "./ledger.json"], env)
  assert(forced.code === 0, "init --force succeeds")
  assert(
    read(path.join(existing, "components.json")) === `${JSON.stringify(existingConfig, null, 2)}\n`,
    "leaves components.json, and its @acme registry, as they were",
  )
  assertLock(existing, baseUrl, false)
  assert(read(buttonFile) === customButton, "init keeps the changed button")
  assertHokusaiFile(existing, "src/lib/utils.ts")
  assertProjectConfig(existing, recommendedConfig(catalogue, "ledger"), baseUrl)
  commit(existing, "Set Hokusai up")

  const conflict = await hokusai(existing, ["add", ...added], env)
  assert(conflict.code === 1, "add without a terminal stops at the changed button")
  assert(conflict.output.includes("  - src/components/ui/button.tsx"), "add names the button")
  assertUnchanged(existing, "add without consent")

  const declined = await atTerminal(existing, ["add", ...added], env, "n")
  assert(declined.code === 0 && declined.prompts === 1, "add asks once, about the button")
  assert(read(buttonFile) === customButton, `a "no" keeps the changed button`)
  assertHokusaiFile(existing, "src/components/ui/dialog.tsx")
  assertHokusaiFile(existing, "src/components/ui/card.tsx")
  assertHokusaiFile(existing, "src/components/ui/card-variants.ts")
  commit(existing, "Add Hokusai's dialog and card")

  const overwrite = await hokusai(existing, ["add", "button", "--overwrite"], env)
  assert(overwrite.code === 0, "add --overwrite succeeds")
  assertHokusaiFile(existing, "src/components/ui/button.tsx")
  writeFileSync(path.join(existing, "src/App.tsx"), APP_TSX)
  await run("npm", ["run", "build"], existing)
  commit(existing, "Replace the button with Hokusai's")

  const existingAgain = await hokusai(existing, ["init"], env)
  assert(existingAgain.code === 0, "init again succeeds")
  assertUnchanged(existing, "init again")

  step("Scaffold a fresh Next.js App Router app")
  const next = await scaffoldNext(work, "next")
  git(next, "init", "--quiet")
  commit(next, "Scaffold")
  await installCli(next, tarball)
  // A hokusai.json the project already holds, as a clone or a design plan leaves it: init
  // applies it as it is, with the preset's recommendation for the defaults it leaves out.
  const planned: HokusaiConfig = {
    preset: "ember",
    tokens: { light: { primary: "oklch(0.5 0.13 250)" } },
    defaults: { button: { size: "sm" }, badge: { variant: "secondary" } },
  }
  writeFileSync(path.join(next, "hokusai.json"), JSON.stringify(planned))
  const nextInit = await hokusai(next, ["init"], env)
  assert(nextInit.code === 0, "hokusai init succeeds in Next.js")
  assertProjectConfig(next, planned, baseUrl)
  assert(
    read(path.join(next, "src/app/globals.css")).includes("--primary: oklch(0.5 0.13 250);"),
    "the stylesheet takes hokusai.json's primary colour",
  )
  assertLock(next, baseUrl, true)
  const blocks = sourceItems
    .filter((item) => item.type === "registry:block" || item.type === "registry:hook")
    .map((item) => item.name)
  const nextAdd = await hokusai(next, ["add", ...nextComponents, ...blocks], env)
  assert(nextAdd.code === 0, "hokusai add succeeds in Next.js")
  for (const name of nextComponents) {
    const item = sourceItems.find((candidate) => candidate.name === name)
    assert(item, `${name} is a known Hokusai item`)
    for (const file of item?.files ?? []) {
      const target = `src/components/ui/${path.basename(file.path)}`
      assert(
        read(path.join(next, target)) === registrySource(`ui/${path.basename(file.path)}`),
        `${target} is Hokusai's`,
      )
    }
  }

  // The page renders the components from a Server Component, and also calls the server-safe
  // variant helpers (badgeVariants and friends) directly, the usual shadcn Link pattern (FRI-64).
  step("Build a Server Component page with the installed components (prerenders every page)")
  writeFileSync(path.join(next, "src/app/page.tsx"), NEXT_PAGE_TSX)
  await run("npm", ["run", "build"], next)
  const prerendered = read(path.join(next, ".next/server/app/index.html"))
  const tag = (check: string) =>
    new RegExp(`<[a-z]+[^>]*data-check="${check}"[^>]*>`).exec(prerendered)?.[0] ?? ""
  assert(tag("button-default").includes('data-size="sm"'), "a Button takes hokusai.json's size")
  assert(
    tag("badge-default").includes("bg-secondary"),
    "badgeVariants() in a Server Component takes hokusai.json's variant",
  )
  const nextCheck = await hokusai(next, ["check"], env)
  assert(nextCheck.code === 0, "check passes in Next.js")

  if (published.origin) {
    step("The CLI fetched every registry file from the release, and nothing outside it")
    const fetched = assertServedFromRelease(published)
    for (const name of [
      "h/index",
      "config/catalogue",
      ...[...installed.keys()].map((each) => `h/${each}`),
    ]) {
      assert(fetched.has(`${name}.json`), `the CLI fetched ${name} from the release`)
    }
    const knownNames = new Set(sourceItems.map((item) => item.name))
    for (const fetchedFile of fetched) {
      const name = fetchedFile.replace(/\.json$/, "")
      const item = name.replace(/^h\//, "")
      assert(
        name === "config/catalogue" ||
          (name.startsWith("h/") &&
            (item === "index" || item.startsWith("hokusai") || knownNames.has(item))),
        `the CLI fetched ${fetchedFile}, which is not one of Hokusai's own registry files`,
      )
    }
  }

  console.log("\nCLI install test passed.")
  if (values.keep) console.log(`Apps kept at ${fresh}, ${existing} and ${next}`)
} finally {
  published?.close()
  if (!values.keep && !values.dir) rmSync(work, { recursive: true, force: true })
}
