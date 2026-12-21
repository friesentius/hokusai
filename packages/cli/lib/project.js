/**
 * A project's Hokusai configuration on disk: hokusai.json, the release catalogue it is checked
 * against, the generated defaults module and the stylesheet's token blocks.
 */
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import { parse } from "postcss"

import {
  CONFIG_FILE,
  ConfigError,
  DEFAULTS_MODULE,
  assertConfig,
  configBaseUrl,
  generateDefaultsModule,
  normalizeConfig,
  themeOfSelector,
  themeSelector,
} from "./config.js"
import { releaseOf, UsageError } from "./hokusai.js"
import { walkFiles } from "./walk.js"

/**
 * @typedef {import("./config.js").Catalogue} Catalogue
 * @typedef {import("./config.js").HokusaiConfig} HokusaiConfig
 * @typedef {import("./config.js").Resolved} Resolved
 * @typedef {{
 *   tsx?: boolean,
 *   tailwind?: { css?: string },
 *   aliases?: { ui?: string, lib?: string, utils?: string, components?: string },
 *   registries?: Record<string, string | { url?: string }>,
 *   values?: string,
 * }} ComponentsJson
 */

/**
 * The project's hokusai.json, or undefined when it has none. Not yet checked against a release.
 * @param {string} cwd
 * @returns {unknown}
 */
export function readConfigFile(cwd) {
  const file = path.join(cwd, CONFIG_FILE)
  if (!existsSync(file)) return undefined
  return readJsonFile(file)
}

/**
 * A JSON file the user gave or the project holds.
 * @param {string} file
 * @returns {unknown}
 */
export function readJsonFile(file) {
  let text
  try {
    text = readFileSync(file, "utf8")
  } catch (error) {
    throw new UsageError(
      `Could not read ${file}: ${error instanceof Error ? error.message : error}`,
    )
  }
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new UsageError(
      `${file} is not valid JSON: ${error instanceof Error ? error.message : error}`,
    )
  }
}

/**
 * Writes hokusai.json in its canonical form.
 * @param {string} cwd
 * @param {HokusaiConfig} config
 * @param {Catalogue} catalogue
 */
export function writeConfigFile(cwd, config, catalogue) {
  const text = `${JSON.stringify(normalizeConfig(config, catalogue), null, 2)}\n`
  writeFileSync(path.join(cwd, CONFIG_FILE), text)
}

/**
 * A configuration checked against the release, as a ConfigError becomes a UsageError.
 * @param {unknown} config
 * @param {Catalogue} catalogue
 * @param {string} source
 */
export function checkedConfig(config, catalogue, source) {
  try {
    return assertConfig(config, catalogue, source)
  } catch (error) {
    if (error instanceof ConfigError) throw new UsageError(error.message)
    throw error
  }
}

/**
 * The release's configuration catalogue: its presets, tokens and defaults. Fetched once per
 * release and kept in the project's node_modules cache, so `check` then works offline.
 * @param {string} registry The release's registry, as hokusai-lock.json records it.
 * @param {string} cwd
 * @returns {Promise<Catalogue>}
 */
export async function fetchCatalogue(registry, cwd) {
  const url = `${configBaseUrl(registry)}/catalogue.json`
  const release = releaseOf(registry)
  const cacheDir = path.join(cwd, "node_modules/.cache/hokusai")
  const key = createHash("sha256").update(url).digest("hex").slice(0, 12)
  const cached = release ? path.join(cacheDir, `catalogue-${release}-${key}.json`) : undefined
  if (cached && existsSync(cached)) {
    const catalogue = parseCatalogue(readFileSync(cached, "utf8"))
    if (catalogue) return catalogue
  }
  if (!/^https?:\/\//.test(url)) {
    // A registry in a local directory (HOKUSAI_REGISTRY): its config/ sits beside it.
    const local = url.replace(/^file:\/\//, "")
    const catalogue = existsSync(local) ? parseCatalogue(readFileSync(local, "utf8")) : undefined
    if (!catalogue) throw new UsageError(`No Hokusai catalogue at ${local}.`)
    return catalogue
  }
  let response
  try {
    response = await fetch(url)
  } catch (error) {
    const reason = error instanceof Error ? (error.cause ?? error).toString() : String(error)
    throw new UsageError(`Could not reach the Hokusai catalogue at ${url}: ${reason}`)
  }
  if (!response.ok) {
    throw new UsageError(
      `Could not read the Hokusai catalogue at ${url}: HTTP ${response.status}. Project configuration needs a release that publishes it.`,
    )
  }
  const text = await response.text()
  const catalogue = parseCatalogue(text)
  if (!catalogue) throw new UsageError(`${url} is not a Hokusai catalogue.`)
  if (cached && existsSync(path.join(cwd, "node_modules"))) {
    mkdirSync(cacheDir, { recursive: true })
    writeFileSync(cached, text)
  }
  return catalogue
}

/**
 * A catalogue's text read as one, or undefined when it is not JSON with components and presets.
 * @param {string} text
 * @returns {Catalogue | undefined}
 */
function parseCatalogue(text) {
  try {
    const catalogue = JSON.parse(text)
    return catalogue?.components && Array.isArray(catalogue.presets) ? catalogue : undefined
  } catch {
    return undefined
  }
}

/**
 * A tsconfig or jsconfig, which may hold comments and trailing commas.
 * @param {string} file
 * @returns {{ compilerOptions?: { baseUrl?: string, paths?: Record<string, string[]> }, references?: { path: string }[] } | undefined}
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
 * The directory an import alias such as `@/lib` points at, from the project's tsconfig paths
 * (following the references a Vite app keeps them in), as the shadcn CLI resolves it.
 * @param {string} cwd
 * @param {string} alias
 */
export function aliasDirectory(cwd, alias) {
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
    const paths = tsconfig.compilerOptions?.paths ?? {}
    const base = path.resolve(path.dirname(file), tsconfig.compilerOptions?.baseUrl ?? ".")
    for (const [pattern, targets] of Object.entries(paths)) {
      const prefix = pattern.replace(/\*$/, "")
      const target = targets[0]?.replace(/\*$/, "")
      if (target === undefined || !`${alias}/`.startsWith(prefix)) continue
      return path.resolve(base, target, `${alias}/`.slice(prefix.length))
    }
  }
  const rest = alias.replace(/^[@~#]\//, "")
  return path.join(cwd, existsSync(path.join(cwd, "src")) ? "src" : "", rest)
}

/**
 * Where the project keeps what Hokusai generates: the defaults module and the stylesheet.
 * @param {string} cwd
 * @param {ComponentsJson} componentsJson
 */
export function projectFiles(cwd, componentsJson) {
  const lib = componentsJson.aliases?.lib ?? "@/lib"
  const extension = componentsJson.tsx === false ? "js" : "ts"
  const css = componentsJson.tailwind?.css
  const ui = componentsJson.aliases?.ui ?? "@/components/ui"
  const components = componentsJson.aliases?.components ?? "@/components"
  return {
    defaultsModule: path.join(aliasDirectory(cwd, lib), `${DEFAULTS_MODULE}.${extension}`),
    stylesheet: css ? path.resolve(cwd, css) : undefined,
    /** Whether the project's own CSS holds its token values: a structure-only install. */
    externalValues: componentsJson.values === "external",
    typescript: extension === "ts",
    /** The import alias of the ui components, which call sites import them from. */
    ui,
    /** Where Hokusai installs its components and pattern blocks. */
    installed: [aliasDirectory(cwd, ui), path.join(aliasDirectory(cwd, components), "blocks")],
  }
}

/**
 * The defaults module's text for a project, in TypeScript or plain JavaScript.
 * @param {Resolved} resolved
 * @param {Catalogue} catalogue
 * @param {boolean} typescript
 */
export function defaultsModuleText(resolved, catalogue, typescript) {
  const text = generateDefaultsModule(resolved.defaults, catalogue)
  return typescript ? text : text.replace(/\} as const\n$/, "}\n")
}

/**
 * The custom properties of the stylesheet's top-level `:root` and `.dark` rules, and of each
 * named theme's `[data-theme="<name>"]` rule (by that selector, however it is quoted), the last
 * declaration of each winning, as the browser reads them.
 * @param {string} css
 * @returns {Record<string, Record<string, string>> & { ":root": Record<string, string>, ".dark": Record<string, string> }}
 */
export function stylesheetTokens(css) {
  /** @type {Record<string, Record<string, string>> & { ":root": Record<string, string>, ".dark": Record<string, string> }} */
  const found = { ":root": {}, ".dark": {} }
  parse(css).walkRules((rule) => {
    if (rule.parent?.type !== "root") return
    const theme = themeOfSelector(rule.selector)
    const selector = theme === undefined ? rule.selector : themeSelector(theme)
    if (selector !== ":root" && selector !== ".dark" && theme === undefined) return
    const block = (found[selector] ??= {})
    rule.walkDecls((decl) => {
      if (decl.prop.startsWith("--")) block[decl.prop] = decl.value
    })
  })
  return found
}

/**
 * The project's source files, outside build output, dependencies, what git ignores and the given
 * directories.
 * @param {string} cwd
 * @param {string[]} skip Absolute directories to leave out.
 */
export function sourceFiles(cwd, skip) {
  return [...walkFiles(cwd, { skip })].filter((file) => {
    const name = path.basename(file)
    return /\.[jt]sx?$/.test(name) && !name.endsWith(".d.ts")
  })
}
