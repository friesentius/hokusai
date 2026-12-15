/**
 * End-to-end install test: what a user does, in a brand-new Next.js App Router app.
 *
 * 1. Scaffold a fresh Next.js + TypeScript app (App Router, Tailwind v4, src dir).
 * 2. Serve a build of this registry over HTTP.
 * 3. `shadcn init <registry>/hokusai.json`, then add the components, the blocks and the agent skill.
 * 4. Check the installed files are Hokusai's, render a selection of them from a Server Component
 *    page and run a production build. Next only bundles and prerenders what that page imports, so
 *    the build catches a missing "use client" in those components and blocks (and whatever they
 *    import); the rest are installed and type-checked but not rendered.
 *
 *   node scripts/e2e-install-next.ts [--keep] [--dir <path>]
 *
 * Needs network access to the npm registry. --keep leaves the app on disk and prints its path.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import type { Server } from "node:http"
import { tmpdir } from "node:os"
import path from "node:path"
import { parseArgs } from "node:util"

import { completeDefaults, generateDefaultsModule } from "../packages/cli/lib/config.js"
import { buildCatalogue } from "../registry/catalogue.ts"
import { sourceItems } from "../registry/items.ts"
import { buildAll } from "./lib/build.ts"
import { assert, repo, run, serve, step } from "./lib/e2e-support.ts"
import { NEXT_PAGE_TSX, nextComponents as components, scaffoldNext } from "./lib/next-app.ts"

const shadcn = path.join(repo, "node_modules/.bin/shadcn")
const { values } = parseArgs({
  options: { keep: { type: "boolean", default: false }, dir: { type: "string" } },
})

const work = values.dir
  ? path.resolve(values.dir)
  : mkdtempSync(path.join(tmpdir(), "hokusai-e2e-next-"))

let server: Server | undefined
try {
  step(`Working in ${work}`)
  const registryDir = path.join(work, "registry")
  const started = await serve(registryDir, [])
  server = started.server
  const baseUrl = `${started.url}/r`
  for (const [file, content] of buildAll({ root: repo, baseUrl })) {
    if (!file.startsWith("public/r/")) continue
    const target = path.join(registryDir, "r", file.slice("public/r/".length))
    mkdirSync(path.dirname(target), { recursive: true })
    writeFileSync(target, content)
  }

  step("Scaffold a fresh Next.js app")
  const app = await scaffoldNext(work, "app")

  step("shadcn init <registry>/hokusai.json")
  await run(shadcn, ["init", `${baseUrl}/hokusai.json`, "--yes"], app)
  const config = JSON.parse(readFileSync(path.join(app, "components.json"), "utf8"))
  assert(
    config.registries?.["@hokusai"] === `${baseUrl}/{name}.json`,
    "components.json gains the @hokusai registry",
  )
  assert(config.rsc === true, "components.json detects Next.js as an RSC framework")
  const defaultsModule = path.join(app, "src/lib/hokusai-defaults.ts")
  assert(
    readFileSync(defaultsModule, "utf8") ===
      readFileSync(path.join(repo, "registry/hokusai/lib/hokusai-defaults.ts"), "utf8"),
    "shadcn init installs the stock defaults module, src/lib/hokusai-defaults.ts",
  )

  step(`shadcn add ${components.map((name) => `@hokusai/${name}`).join(" ")}`)
  await run(shadcn, ["add", ...components.map((name) => `@hokusai/${name}`), "--yes"], app)

  for (const name of components) {
    const item = sourceItems.find((candidate) => candidate.name === name)
    if (!item) throw new Error(`Unknown nextComponents entry: ${name}`)
    for (const file of item.files) {
      const target = `src/components/ui/${path.basename(file.path)}`
      const installed = readFileSync(path.join(app, target), "utf8")
      const source = readFileSync(path.join(repo, file.path), "utf8")
      assert(installed === source, `${target} is Hokusai's ${name}, unchanged`)
    }
  }

  step("shadcn add every block and hook")
  const blocks = sourceItems.filter(
    (item) => item.type === "registry:block" || item.type === "registry:hook",
  )
  await run(shadcn, ["add", ...blocks.map((item) => `@hokusai/${item.name}`), "--yes"], app)
  for (const item of blocks) {
    for (const file of item.files) {
      const target = file.target
        ? file.target.replace(/^@components\//, "src/components/")
        : `src/hooks/${path.basename(file.path)}`
      const installed = readFileSync(path.join(app, target), "utf8")
      const source = readFileSync(path.join(repo, file.path), "utf8")
      assert(installed === source, `${target} is Hokusai's ${item.name} block, unchanged`)
    }
  }

  step("shadcn add @hokusai/skill")
  await run(shadcn, ["add", "@hokusai/skill", "--yes"], app)
  for (const file of [
    "SKILL.md",
    "references/tokens.md",
    "references/patterns.md",
    "references/defaults.md",
    "references/components.md",
    "references/setup.md",
    "references/customising.md",
  ]) {
    const installed = readFileSync(path.join(app, ".claude/skills/hokusai", file), "utf8")
    const source = readFileSync(path.join(repo, "skills/hokusai", file), "utf8")
    assert(installed === source, `.claude/skills/hokusai/${file} is the Hokusai skill`)
  }

  step("Give the project its own defaults, as the Hokusai CLI writes them")
  const catalogue = buildCatalogue()
  writeFileSync(
    defaultsModule,
    generateDefaultsModule(
      completeDefaults(catalogue, { button: { size: "sm" }, badge: { variant: "secondary" } }),
      catalogue,
    ),
  )

  step("Build an ordinary Server Component page with the installed components")
  writeFileSync(path.join(app, "src/app/page.tsx"), NEXT_PAGE_TSX)

  step("Build the app with the installed components (prerenders every page)")
  await run("npm", ["run", "build"], app)

  step("The prerendered page wears the project's defaults")
  const html = readFileSync(path.join(app, ".next/server/app/index.html"), "utf8")
  const tag = (check: string) =>
    new RegExp(`<[a-z]+[^>]*data-check="${check}"[^>]*>`).exec(html)?.[0] ?? ""
  assert(
    tag("button-default").includes('data-size="sm"'),
    "a Button with no size takes the project's size, sm",
  )
  assert(
    tag("badge-default").includes("bg-secondary"),
    "badgeVariants() called by a Server Component takes the project's variant, secondary",
  )

  console.log("\nNext.js install test passed.")
  if (values.keep) console.log(`App kept at ${app}`)
} finally {
  server?.close()
  if (!values.keep && !values.dir) rmSync(work, { recursive: true, force: true })
}
