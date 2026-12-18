/**
 * End-to-end test of Hokusai's own install engine, as npm would publish the CLI: no shadcn.
 *
 * 1. Serve this checkout's release build at the release's own path on a local origin, and pack
 *    packages/cli into the tarball npm would publish. The tarball holds no shadcn.
 * 2. In a fresh Vite app and a fresh Next.js App Router app: install the tarball, run
 *    `hokusai-ui init --yes` and add every item. Neither app has shadcn anywhere in its
 *    dependency tree, nor a components.json. Both type-check and build. init and add run again
 *    change nothing.
 * 3. Run the repo's browser tests (Playwright, e2e/) against the Vite app's installed
 *    components instead of the registry's sources.
 *
 *   node scripts/e2e-engine.ts [--dir <path>] [--keep] [--skip-browser] [--apps vite,next]
 *
 * Needs network access to npm and Playwright's Chromium.
 */
import { execFileSync } from "node:child_process"
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { parseArgs } from "node:util"

import cli from "../packages/cli/package.json" with { type: "json" }
import {
  assert,
  assertServedFromRelease,
  packCli,
  capture,
  registry,
  repo,
  run,
  scaffold,
  step,
} from "./lib/e2e-support.ts"
import { NEXT_PAGE_TSX, scaffoldNext } from "./lib/next-app.ts"

const { values } = parseArgs({
  options: {
    dir: { type: "string" },
    keep: { type: "boolean", default: false },
    "skip-browser": { type: "boolean", default: false },
    apps: { type: "string", default: "vite,next" },
  },
})
const work = values.dir
  ? path.resolve(values.dir)
  : mkdtempSync(path.join(tmpdir(), "hokusai-engine-e2e-"))
const apps = values.apps.split(",")

function git(app: string, ...args: string[]) {
  return execFileSync(
    "git",
    ["-c", "user.name=e2e", "-c", "user.email=e2e@hokusai.invalid", ...args],
    {
      cwd: app,
      encoding: "utf8",
    },
  )
}
const commit = (app: string, message: string) => {
  git(app, "add", "-A")
  git(app, "commit", "--quiet", "--allow-empty", "-m", message)
}
const changed = (app: string) =>
  git(app, "status", "--porcelain", "--untracked-files=all").split("\n").filter(Boolean)

const index = JSON.parse(readFileSync(path.join(repo, "public/h/index.json"), "utf8")) as {
  items: { name: string; type: string }[]
}
const of = (...types: string[]) =>
  index.items.filter((item) => types.includes(item.type)).map((item) => item.name)

/** No shadcn anywhere in the app's installed tree, and no components.json. */
function assertStandalone(app: string) {
  assert(!existsSync(path.join(app, "components.json")), `${app} has no components.json`)
  const lock = readFileSync(path.join(app, "package-lock.json"), "utf8")
  assert(!/"node_modules\/(?:[^"]*\/)?shadcn"/.test(lock), "package-lock.json installs no shadcn")
  assert(!/"node_modules\/@shadcn\//.test(lock), "package-lock.json installs no @shadcn package")
  assert(!existsSync(path.join(app, "node_modules/shadcn")), "node_modules holds no shadcn")
  const found = execFileSync(
    "find",
    [path.join(app, "node_modules"), "-type", "d", "-name", "shadcn"],
    { encoding: "utf8" },
  )
  assert(found.trim() === "", `no shadcn directory anywhere in node_modules: ${found}`)
}

/**
 * Every package the installed files import is one the app declares. The apps live inside this
 * repo's directory, where Node would otherwise find an undeclared package in the repo's own
 * node_modules: this is what proves the install brought each one.
 */
function assertDeclared(app: string) {
  const pkg = JSON.parse(readFileSync(path.join(app, "package.json"), "utf8"))
  const declared = new Set([
    ...Object.keys(pkg.dependencies ?? {}),
    ...Object.keys(pkg.devDependencies ?? {}),
  ])
  const lock = JSON.parse(readFileSync(path.join(app, "hokusai-lock.json"), "utf8")) as {
    files: Record<string, unknown>
  }
  const missing = new Set<string>()
  for (const file of Object.keys(lock.files).filter((each) => /\.(tsx?|jsx?)$/.test(each))) {
    const text = readFileSync(path.join(app, file), "utf8")
    for (const [, specifier] of text.matchAll(
      /(?:from|import)\s*\(?\s*["']([^"'.@/][^"']*|@[^/"']+\/[^"']+)["']/g,
    )) {
      if (!specifier || specifier.startsWith("@/")) continue
      const name = specifier.startsWith("@")
        ? specifier.split("/").slice(0, 2).join("/")
        : specifier.split("/")[0]
      if (name && !declared.has(name)) missing.add(`${name} (${file})`)
    }
  }
  assert(
    missing.size === 0,
    `the app declares every package its Hokusai files import: ${[...missing].join(", ")}`,
  )
}

const served = await registry(work, false)
const env = { HOKUSAI_REGISTRY_ORIGIN: served.origin ?? "" }
const started = Date.now()
const timings: Record<string, number> = {}
const time = async <T>(name: string, task: () => Promise<T>) => {
  const start = Date.now()
  const result = await task()
  timings[name] = Date.now() - start
  return result
}

try {
  const { tarball, files, size, unpackedSize } = await packCli(work)
  assert(
    !files.some((file) => /(^|\/)shadcn(\/|$)|shadcn-fixes/.test(file)),
    "the tarball holds no shadcn",
  )
  assert(files.includes("lib/engine/install.js"), "the tarball holds the install engine")
  console.log(
    `${path.basename(tarball)}: ${files.length} files, ${size} bytes packed, ${unpackedSize} unpacked`,
  )

  for (const name of apps) {
    const app = await time(`${name}: scaffold`, () =>
      name === "next" ? scaffoldNext(work, `${name}-app`) : scaffold(work, `${name}-app`),
    )
    git(app, "init", "--quiet")
    commit(app, "scaffold")
    await time(`${name}: install the CLI tarball`, () =>
      run("npm", ["install", "--save-dev", tarball], app),
    )
    commit(app, "cli")

    const hokusai = async (...args: string[]) => {
      step(`hokusai-ui ${args.join(" ")}`)
      const result = await capture("npx", [cli.name, ...args], app, env)
      assert(result.code === 0, `hokusai-ui ${args.join(" ")} exits 0`)
      return result
    }
    await time(`${name}: init`, () => hokusai("init", "--yes"))
    commit(app, "init")
    await time(`${name}: add ui`, () => hokusai("add", ...of("ui")))
    await time(`${name}: add blocks and hooks`, () => hokusai("add", ...of("block", "hook")))
    await time(`${name}: add skill`, () => hokusai("add", ...of("item")))
    commit(app, "add everything")
    assertStandalone(app)
    assertDeclared(app)
    const installed = readdirSync(path.join(app, "src/components/ui")).length
    console.log(`${name}: ${installed} files in src/components/ui`)

    step(`${name}: running init and add again changes nothing`)
    await hokusai("init", "--yes")
    await hokusai("add", ...of("ui", "block", "hook", "item"))
    const after = changed(app)
    assert(
      after.length === 0,
      `init and add again changed nothing, but changed ${after.join(", ")}`,
    )

    if (name === "next") {
      // A Server Component page rendering a selection of components: the build prerenders it,
      // which fails if a client component lost its "use client".
      writeFileSync(path.join(app, "src/app/page.tsx"), NEXT_PAGE_TSX)
    }
    step(`${name}: type-check and build`)
    await time(`${name}: typecheck`, () =>
      run("npx", ["tsc", ...(name === "next" ? ["--noEmit"] : ["-b"])], app),
    )
    await time(`${name}: build`, () => run("npm", ["run", "build"], app))
    assertStandalone(app)
    console.log(
      `${name}: npm ls shadcn -> ${(await capture("npm", ["ls", "--all", "shadcn"], app)).stdout.trim()}`,
    )

    if (name === "vite" && !values["skip-browser"]) {
      step("The repo's browser tests, on the Vite app's installed components")
      await time("vite: browser tests", () =>
        run("npx", ["playwright", "test"], repo, { HOKUSAI_SHOWCASE_INSTALLED: app }),
      )
    }
  }

  const requested = assertServedFromRelease(served)
  assert(
    [...requested].every((file) => file.startsWith("h/") || file.startsWith("config/")),
    `the CLI read only Hokusai's own registry and catalogue: ${[...requested].filter((file) => !file.startsWith("h/") && !file.startsWith("config/")).join(", ")}`,
  )
  console.log(`\nRegistry files read: ${requested.size}`)
  console.log(`Timings (ms): ${JSON.stringify(timings)}`)
  console.log(`\nPassed in ${Math.round((Date.now() - started) / 1000)} s.`)
} finally {
  served.close()
  if (!values.keep && !values.dir) rmSync(work, { recursive: true, force: true })
}
