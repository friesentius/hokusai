/**
 * End-to-end test of `hokusai-ui migrate`: a project Hokusai v0.2.0 was installed in through the
 * shadcn CLI, the way v0.2.0 documented, moved to Hokusai's own install and then updated to this
 * release.
 *
 * 1. Serve this checkout's release build at its own path on a local origin, and beside it the
 *    v0.2.0 release as its git tag holds it: the shadcn registry (public/r) that release
 *    published, with its links pointed at the local origin. Pack the CLI (no shadcn in it).
 * 2. In a fresh Vite app (and a Next.js App Router app): install the shadcn CLI as a dev
 *    dependency, as a shadcn project has it, run `shadcn init` with v0.2.0's base and
 *    `shadcn add` every v0.2.0 item: the project as the shadcn CLI leaves it. Change one
 *    component and one stylesheet value, as a person would.
 * 3. Install the CLI tarball and run `hokusai-ui migrate --dry-run` (nothing changes), then
 *    `hokusai-ui migrate`. Afterwards: no components.json, no shadcn in package.json or
 *    node_modules, a hokusai-lock.json on v0.2.0; the person's changes are where they were; `add`
 *    of every item changes no file.
 * 4. `hokusai-ui update --yes` moves the project to this release, reading v0.2.0 from its shadcn
 *    registry and this release from Hokusai's own; the person's changes stay, and a second update
 *    changes nothing. The app type-checks and builds.
 *
 *   node scripts/e2e-migrate.ts [--dir <path>] [--apps vite,next]
 *
 * Needs network access to npm, and the v0.2.0 tag in this checkout (git fetch --tags).
 */
import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { parseArgs } from "node:util"

import { releaseBaseUrl, VERSION } from "../registry/release.ts"
import {
  assert,
  capture,
  packCli,
  registry,
  repo,
  run,
  scaffold,
  SHADCN_CLI,
  step,
} from "./lib/e2e-support.ts"
import { scaffoldNext } from "./lib/next-app.ts"

/** The last release published in the shadcn registry format, which projects migrate from. */
const FROM = "0.2.0"

const { values } = parseArgs({
  options: { dir: { type: "string" }, apps: { type: "string", default: "vite,next" } },
})
const work = values.dir
  ? path.resolve(values.dir)
  : mkdtempSync(path.join(tmpdir(), "hokusai-migrate-e2e-"))
const git = (app: string, ...args: string[]) =>
  execFileSync("git", ["-c", "user.name=e2e", "-c", "user.email=e2e@hokusai.invalid", ...args], {
    cwd: app,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  })
const commit = (app: string, message: string) => {
  git(app, "add", "-A")
  git(app, "commit", "--quiet", "--allow-empty", "-m", message)
}
const changed = (app: string) =>
  git(app, "status", "--porcelain", "--untracked-files=all").split("\n").filter(Boolean)
const readJson = (file: string) => JSON.parse(readFileSync(file, "utf8"))

const tag = `v${FROM}`
try {
  git(repo, "rev-parse", "--verify", "--quiet", `${tag}^{commit}`)
} catch {
  throw new Error(
    `This test installs ${tag} from its git tag, which this checkout lacks. Run git fetch --tags.`,
  )
}
/** v0.2.0's shadcn registry: its item list, as the shadcn CLI reads it. */
const fromIndex = JSON.parse(git(repo, "show", `${tag}:public/r/registry.json`)) as {
  items: { name: string; type: string }[]
}
const itemsOf = (...types: string[]) =>
  fromIndex.items.filter((item) => types.includes(item.type)).map((item) => item.name)
const added = itemsOf("registry:ui", "registry:block", "registry:hook", "registry:item")

const served = await registry(work, false)
assert(served.origin && served.dir, "the registry is served on a local origin")
const origin = served.origin
const env = { HOKUSAI_REGISTRY_ORIGIN: origin }

step(
  `Serve ${tag}'s shadcn registry from its tag at ${releaseBaseUrl(FROM, origin).replace(/\/h$/, "/r")}`,
)
const published = git(repo, "ls-tree", "-r", "--name-only", tag, "public/r", "public/config")
  .split("\n")
  .filter(Boolean)
for (const file of published) {
  const target = path.join(served.dir, "friesentius/hokusai/refs/tags", tag, file)
  mkdirSync(path.dirname(target), { recursive: true })
  // The release links its items at raw.githubusercontent.com: the local origin stands in for it.
  writeFileSync(
    target,
    git(repo, "show", `${tag}:${file}`).replaceAll("https://raw.githubusercontent.com", origin),
  )
}
const fromBase = `${origin}/friesentius/hokusai/refs/tags/${tag}/public/r`

const results: Record<string, unknown> = {}
try {
  const { tarball } = await packCli(work)
  for (const name of values.apps.split(",")) {
    const app =
      name === "next"
        ? await scaffoldNext(work, `${name}-app`)
        : await scaffold(work, `${name}-app`)
    git(app, "init", "--quiet")
    step(`${name}: install Hokusai ${tag} through the shadcn CLI, as ${tag} documented`)
    await run("npm", ["install", "--save-dev", SHADCN_CLI], app)
    await run("npx", ["shadcn", "init", `${fromBase}/hokusai.json`, "--yes"], app)
    await run(
      "npx",
      ["shadcn", "add", ...added.map((item) => `@hokusai/${item}`), "--yes", "--overwrite"],
      app,
    )
    assert(existsSync(path.join(app, "components.json")), "shadcn wrote components.json")
    commit(app, "hokusai through shadcn")

    step(`${name}: the person's own changes`)
    const button = path.join(app, "src/components/ui/button.tsx")
    writeFileSync(button, `${readFileSync(button, "utf8")}\nexport const local = "mine"\n`)
    const css =
      name === "next" ? path.join(app, "src/app/globals.css") : path.join(app, "src/index.css")
    writeFileSync(
      css,
      readFileSync(css, "utf8").replace(/--radius-button: [^;]+;/, "--radius-button: 2px;"),
    )
    commit(app, "local changes")
    const keptChanges = () => {
      assert(
        readFileSync(button, "utf8").includes('export const local = "mine"'),
        "the changed button kept its change",
      )
      assert(
        readFileSync(css, "utf8").includes("--radius-button: 2px;"),
        "the stylesheet kept its value",
      )
    }

    await run("npm", ["install", "--save-dev", tarball], app)
    commit(app, "cli")
    step(`${name}: hokusai-ui migrate --dry-run changes nothing`)
    const dry = await capture("npx", ["hokusai-ui", "migrate", "--dry-run"], app, env)
    assert(dry.code === 0, "migrate --dry-run exits 0")
    assert(
      changed(app).length === 0,
      `migrate --dry-run changed nothing, but changed ${changed(app).join(", ")}`,
    )

    step(`${name}: hokusai-ui migrate`)
    const migrated = await capture("npx", ["hokusai-ui", "migrate"], app, env)
    assert(migrated.code === 0, "migrate exits 0")
    const migrateChanged = changed(app)
    commit(app, "migrate")
    assert(!existsSync(path.join(app, "components.json")), "components.json is gone")
    const pkg = readJson(path.join(app, "package.json"))
    assert(
      !pkg.devDependencies?.shadcn && !pkg.dependencies?.shadcn,
      "package.json declares no shadcn",
    )
    assert(!existsSync(path.join(app, "node_modules/shadcn")), "node_modules holds no shadcn")
    const migratedLock = readJson(path.join(app, "hokusai-lock.json"))
    assert(migratedLock.release === FROM, `the lock records ${tag}, not ${migratedLock.release}`)
    assert(migratedLock.registry === fromBase, `the lock reads ${tag}'s shadcn registry`)
    keptChanges()

    step(`${name}: add every item changes no file after the migration`)
    // The shadcn CLI never recorded which items the person asked for, so migrate counts the
    // items nothing else needs as asked for and the rest as brought in. Adding every item by
    // name records those as asked for too: the lock's request flags may change, nothing else.
    const added1 = await capture("npx", ["hokusai-ui", "add", ...added], app, env)
    assert(added1.code === 0, "add exits 0")
    const lockAfter = readJson(path.join(app, "hokusai-lock.json"))
    const flipped = Object.keys(lockAfter.items).filter(
      (item) => lockAfter.items[item].requested !== migratedLock.items[item]?.requested,
    )
    assert(
      changed(app).every((line) => line.endsWith("hokusai-lock.json")) &&
        JSON.stringify(lockAfter.files) === JSON.stringify(migratedLock.files) &&
        JSON.stringify(Object.keys(lockAfter.items)) ===
          JSON.stringify(Object.keys(migratedLock.items)),
      `add changed only the lock's request flags, but changed ${changed(app).join(", ")}`,
    )
    commit(app, "add every item")
    const added2 = await capture("npx", ["hokusai-ui", "add", ...added], app, env)
    assert(added2.code === 0, "add again exits 0")
    assert(changed(app).length === 0, `add again changed ${changed(app).join(", ")}`)

    step(`${name}: hokusai-ui update --yes moves the project from ${tag} to v${VERSION}`)
    const updated = await capture("npx", ["hokusai-ui", "update", "--yes"], app, env)
    assert(updated.code === 0, "update exits 0")
    const updateChanged = changed(app)
    commit(app, "update")
    const updatedLock = readJson(path.join(app, "hokusai-lock.json"))
    assert(updatedLock.release === VERSION, `the lock records v${VERSION}`)
    assert(updatedLock.registry === served.baseUrl, "the lock reads this release's own registry")
    keptChanges()
    const again = await capture("npx", ["hokusai-ui", "update", "--yes"], app, env)
    assert(again.code === 0, "update again exits 0")
    assert(changed(app).length === 0, `update again changed ${changed(app).join(", ")}`)

    step(`${name}: type-check and build`)
    await run("npx", ["tsc", ...(name === "next" ? ["--noEmit"] : ["-b"])], app)
    await run("npm", ["run", "build"], app)
    results[name] = {
      migrateChanged,
      requestFlagsSetByAdd: flipped.length,
      updateChanged,
      items: Object.keys(updatedLock.items).length,
      files: Object.keys(updatedLock.files).length,
      migrate: migrated.stdout.trim().split("\n").slice(-12),
      update: updated.stdout.trim().split("\n").slice(-12),
    }
  }
  writeFileSync(path.join(work, "migrate-results.json"), `${JSON.stringify(results, null, 2)}\n`)
  console.log(JSON.stringify(results, null, 2))
  console.log("\nPassed.")
} finally {
  served.close()
  if (!values.dir) rmSync(work, { recursive: true, force: true })
}
