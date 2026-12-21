/**
 * The project as the install engine sees it: where its stylesheet and import aliases are, which
 * framework it is, and `hokusai-lock.json`, the record of what Hokusai installed, from which
 * release, and the hash of every file as Hokusai wrote it. That record replaces components.json:
 * it is how `add` knows a file is Hokusai's, how `update` tells the person's edits from
 * Hokusai's changes, and how `remove` knows what is safe to take away.
 */
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs"
import path from "node:path"

import { UsageError } from "../hokusai.js"
import { aliasDirectory } from "../project.js"
import { walkFiles } from "../walk.js"

export const LOCK_FILE = "hokusai-lock.json"
export const LOCK_VERSION = 1

/**
 * A lock's `project.values` in a structure-only install: the project's token values live in its
 * own CSS, so Hokusai writes the token mapping, motion and utilities and never a value.
 */
export const EXTERNAL = "external"

/**
 * @typedef {import("./transform.js").Aliases} Aliases
 * @typedef {{ framework: "next" | "vite" | "astro" | "react", rsc: boolean, tsx: boolean,
 *   stylesheet: string, aliases: Aliases, values?: typeof EXTERNAL }} ProjectSettings
 * @typedef {{ lockfileVersion: number, release: string, registry: string,
 *   project: ProjectSettings,
 *   items: Record<string, { requested: boolean }>,
 *   files: Record<string, { item: string, sha: string, generated?: boolean, registry?: string }> }} Lock
 */

/**
 * The project's package.json, or an empty one.
 * @param {string} cwd
 */
export function packageJson(cwd) {
  const file = path.join(cwd, "package.json")
  if (!existsSync(file)) return {}
  return JSON.parse(readFileSync(file, "utf8"))
}

/**
 * A tsconfig or jsconfig, which may hold comments and trailing commas.
 * @param {string} file
 */
function readTsconfig(file) {
  if (!existsSync(file)) return undefined
  const text = readFileSync(file, "utf8")
    .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, string) => string ?? "")
    .replace(/,(\s*[}\]])/g, "$1")
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

/**
 * The prefix of the project's `<prefix>/*` path alias onto its source root, such as `@` for
 * `"@/*": ["./src/*"]`, following the references a Vite app keeps its paths in. An alias onto
 * the project's root or its `src` folder wins; else an `@/*`, `~/*` or `#/*` alias onto another
 * folder of the project, such as `"@/*": ["./client/*"]`, where the components then go.
 * @param {string} cwd
 */
function aliasPrefix(cwd) {
  /** @type {string | undefined} */
  let folder
  const files = ["tsconfig.json", "jsconfig.json"]
  for (let index = 0; index < files.length; index++) {
    const file = path.join(cwd, files[index] ?? "")
    const tsconfig = readTsconfig(file)
    if (!tsconfig) continue
    for (const reference of tsconfig.references ?? []) {
      const referenced = path.join(path.dirname(file), reference.path)
      files.push(
        path.relative(
          cwd,
          referenced.endsWith(".json") ? referenced : path.join(referenced, "tsconfig.json"),
        ),
      )
    }
    const base = path.resolve(path.dirname(file), tsconfig.compilerOptions?.baseUrl ?? ".")
    for (const [pattern, targets] of Object.entries(tsconfig.compilerOptions?.paths ?? {})) {
      const target = /** @type {string[]} */ (targets)[0] ?? ""
      if (!pattern.endsWith("/*")) continue
      const prefix = pattern.slice(0, -2)
      if (/^(\.\/)?(src\/)?\*$/.test(target)) return prefix
      if (!folder && /^[@~#]$/.test(prefix) && sourceFolder(cwd, prefix, base, target)) {
        folder = prefix
      }
    }
  }
  return folder
}

/**
 * Whether a `<prefix>/*` alias's target is a folder of the project that the alias resolves to:
 * a directory inside it, outside its dependencies, where Hokusai's files would land.
 * @param {string} cwd
 * @param {string} prefix
 * @param {string} base the directory the tsconfig's paths are relative to
 * @param {string} target such as `./client/*`
 */
function sourceFolder(cwd, prefix, base, target) {
  if (!target.endsWith("/*") || path.isAbsolute(target)) return false
  const folder = path.resolve(base, target.slice(0, -2))
  const relative = path.relative(cwd, folder)
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) return false
  if (relative.split(path.sep).includes("node_modules")) return false
  if (!statSync(folder, { throwIfNoEntry: false })?.isDirectory()) return false
  return aliasDirectory(cwd, `${prefix}/components`) === path.join(folder, "components")
}

/**
 * Whether a CSS file imports Tailwind CSS.
 * @param {string} file
 */
const imports = (file) => /@import\s+["']tailwindcss["']/.test(readFileSync(file, "utf8"))

/**
 * The stylesheet Tailwind starts from: the first CSS file of the usual places that imports
 * tailwindcss, or else any such file outside dependencies, build output and what git ignores.
 * @param {string} cwd
 */
function findStylesheet(cwd) {
  const usual = [
    "src/index.css",
    "src/app/globals.css",
    "app/globals.css",
    "src/styles/globals.css",
    "styles/globals.css",
    "src/styles/global.css",
    "src/main.css",
    "src/styles.css",
    "src/App.css",
  ]
  for (const file of usual)
    if (existsSync(path.join(cwd, file)) && imports(path.join(cwd, file))) return file
  for (const file of walkFiles(cwd)) {
    if (file.endsWith(".css") && imports(file)) return path.relative(cwd, file)
  }
  return undefined
}

/** The names an Astro project's configuration file can have. */
const ASTRO_CONFIGS = ["mjs", "js", "ts", "mts", "cjs", "cts"].map((ext) => `astro.config.${ext}`)

/**
 * Refuses an Astro project that cannot render Hokusai's components: they are React components,
 * which Astro renders only through its React integration, installed and registered in its config.
 * @param {string} cwd
 * @param {Record<string, string>} deps
 */
function assertAstroReact(cwd, deps) {
  const add = `Nothing changed. Add it with npx astro add react, then run init again.`
  if (!deps["@astrojs/react"]) {
    throw new UsageError(
      `${cwd} is an Astro project without its React integration (@astrojs/react), and Hokusai's components are React components. ${add}`,
    )
  }
  const config = ASTRO_CONFIGS.map((file) => path.join(cwd, file)).find((file) => existsSync(file))
  if (config && !readFileSync(config, "utf8").includes("@astrojs/react")) {
    throw new UsageError(
      `${path.basename(config)} does not use the React integration (@astrojs/react), so Astro cannot render Hokusai's components, which are React components. ${add}`,
    )
  }
}

/**
 * What a project is, read from its files: the settings a lock records at init.
 * @param {string} cwd
 * @returns {ProjectSettings}
 */
export function detectProject(cwd) {
  const pkg = packageJson(cwd)
  const deps = { ...pkg.dependencies, ...pkg.devDependencies }
  const appRouter = existsSync(path.join(cwd, "src/app")) || existsSync(path.join(cwd, "app"))
  /** @type {ProjectSettings["framework"]} */
  const framework = deps.next ? "next" : deps.astro ? "astro" : deps.vite ? "vite" : "react"
  if (framework === "astro") assertAstroReact(cwd, deps)
  const stylesheet = findStylesheet(cwd)
  if (!stylesheet) {
    throw new UsageError(
      `Found no stylesheet that imports tailwindcss in ${cwd}. Hokusai needs Tailwind CSS v4: add @import "tailwindcss"; to your main stylesheet.` +
        (framework === "astro" ? " In an Astro project, npx astro add tailwind sets it up." : ""),
    )
  }
  const prefix = aliasPrefix(cwd)
  if (!prefix) {
    throw new UsageError(
      `Found no import alias such as "@/*": ["./src/*"] in ${cwd}'s tsconfig.json. Hokusai's components import each other through one.` +
        (framework === "astro"
          ? ` Add "paths": { "@/*": ["./src/*"] } to its compilerOptions: Astro resolves the alias from there too.`
          : ""),
    )
  }
  return {
    framework,
    rsc: framework === "next" && appRouter,
    tsx: existsSync(path.join(cwd, "tsconfig.json")),
    stylesheet,
    aliases: {
      components: `${prefix}/components`,
      ui: `${prefix}/components/ui`,
      lib: `${prefix}/lib`,
      utils: `${prefix}/lib/utils`,
      hooks: `${prefix}/hooks`,
    },
  }
}

/**
 * The directory each of an item's file roots lands in.
 * @param {string} cwd
 * @param {ProjectSettings} project
 * @returns {Record<import("./registry.js").FileRoot, string>}
 */
export function rootDirectories(cwd, project) {
  return {
    ui: aliasDirectory(cwd, project.aliases.ui),
    lib: aliasDirectory(cwd, project.aliases.lib),
    hooks: aliasDirectory(cwd, project.aliases.hooks),
    components: aliasDirectory(cwd, project.aliases.components),
    project: cwd,
  }
}

/**
 * The project's lock, or undefined when Hokusai's engine has not set it up.
 * @param {string} cwd
 * @returns {Lock | undefined}
 */
export function readLock(cwd) {
  const file = path.join(cwd, LOCK_FILE)
  if (!existsSync(file)) return undefined
  /** @type {Lock} */
  const lock = JSON.parse(readFileSync(file, "utf8"))
  if (lock.lockfileVersion !== LOCK_VERSION) {
    throw new UsageError(
      `${LOCK_FILE} is version ${lock.lockfileVersion}; this CLI reads ${LOCK_VERSION}.`,
    )
  }
  return lock
}

/**
 * A record with its keys in order.
 * @param {Record<string, any>} record
 */
const sorted = (record) =>
  Object.fromEntries(Object.entries(record).toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))

/**
 * Writes the lock in its canonical form: keys sorted, so it diffs cleanly.
 * @param {string} cwd
 * @param {Lock} lock
 */
export function writeLock(cwd, lock) {
  const text = `${JSON.stringify(
    {
      lockfileVersion: LOCK_VERSION,
      release: lock.release,
      registry: lock.registry,
      project: lock.project,
      items: sorted(lock.items),
      files: sorted(lock.files),
    },
    null,
    2,
  )}\n`
  writeFileSync(path.join(cwd, LOCK_FILE), text)
}

/**
 * The package manager the project uses, from its lockfile here or in a workspace above.
 * @param {string} cwd
 * @returns {"npm" | "pnpm" | "yarn" | "bun"}
 */
export function packageManager(cwd) {
  for (let dir = cwd; ; dir = path.dirname(dir)) {
    const field = packageJson(dir).packageManager
    if (typeof field === "string") {
      const name = field.split("@")[0]
      if (name === "pnpm" || name === "yarn" || name === "bun" || name === "npm") return name
    }
    if (
      existsSync(path.join(dir, "pnpm-lock.yaml")) ||
      existsSync(path.join(dir, "pnpm-workspace.yaml"))
    )
      return "pnpm"
    if (existsSync(path.join(dir, "yarn.lock"))) return "yarn"
    if (existsSync(path.join(dir, "bun.lock")) || existsSync(path.join(dir, "bun.lockb")))
      return "bun"
    if (existsSync(path.join(dir, "package-lock.json"))) return "npm"
    if (path.dirname(dir) === dir) return "npm"
  }
}
