/**
 * What the CLI knows about Hokusai's registry: where a release is served, how a project records
 * the release it is on, and how bare item names map to that release's items.
 */
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { stripVTControlCharacters } from "node:util"

/** @type {{ name: string, version: string }} */
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))

export const REPOSITORY = "friesentius/hokusai"

/** An error the user can act on: printed as its message, without a stack trace. */
export class UsageError extends Error {}

/** The command that runs this CLI without installing it. */
export const COMMAND = `npx ${pkg.name}`

/** The release this CLI installs. The CLI is published with the same version as the registry. */
export const VERSION = pkg.version

/** The host every release is served from. HOKUSAI_REGISTRY_ORIGIN replaces it, for testing. */
export const ORIGIN = "https://raw.githubusercontent.com"

/**
 * Where a release's registry is served: its `public/r` files at the release's git tag.
 * @param {string} version
 * @param {string} [origin]
 */
export function releaseBaseUrl(version, origin = ORIGIN) {
  return `${origin.replace(/\/$/, "")}/${REPOSITORY}/refs/tags/v${version}/public/r`
}

/**
 * The `@hokusai` entry components.json records for a release.
 * @param {string} baseUrl
 */
export function registryTemplate(baseUrl) {
  return `${baseUrl}/{name}.json`
}

/**
 * The release's item list, which sits next to its items.
 * @param {string} template
 */
export function indexUrl(template) {
  return template.replace("{name}", "registry")
}

/**
 * The version of the release a registry URL is pinned to, if it is pinned to one.
 * @param {string} url
 */
export function releaseOf(url) {
  return /\/refs\/tags\/v(\d+\.\d+\.\d+[^/]*)\//.exec(url)?.[1]
}

/**
 * @typedef {{ registries?: Record<string, string | { url?: string }> }} ComponentsJson
 * @typedef {{ name: string, type: string }} IndexItem
 * @typedef {{ items: IndexItem[] }} RegistryIndex
 */

/**
 * The project's components.json, or undefined when it has none.
 * @param {string} cwd
 * @returns {ComponentsJson | undefined}
 */
export function readComponentsJson(cwd) {
  const file = path.join(cwd, "components.json")
  if (!existsSync(file)) return undefined
  try {
    return JSON.parse(readFileSync(file, "utf8"))
  } catch (error) {
    throw new UsageError(
      `Could not read ${file}: ${error instanceof Error ? error.message : error}`,
      {
        cause: error,
      },
    )
  }
}

/**
 * The URL template of the `@hokusai` registry a project is set up with, if any.
 * @param {ComponentsJson | undefined} config
 */
export function hokusaiRegistry(config) {
  const entry = config?.registries?.["@hokusai"]
  return typeof entry === "string" ? entry : entry?.url
}

/**
 * The init item of each preset. Every preset has a theme item, `preset-<name>`; it is initialised
 * with `hokusai-<name>`, or with `hokusai` for the default preset, which has no item of its own.
 * @param {RegistryIndex} index
 * @returns {Map<string, string>}
 */
export function presetItems(index) {
  const names = new Set(index.items.map((item) => item.name))
  const presets = new Map()
  for (const item of index.items) {
    if (item.type !== "registry:theme" || !item.name.startsWith("preset-")) continue
    const preset = item.name.slice("preset-".length)
    presets.set(preset, names.has(`hokusai-${preset}`) ? `hokusai-${preset}` : "hokusai")
  }
  return presets
}

/**
 * The default preset: the one `hokusai` initialises.
 * @param {RegistryIndex} index
 */
export function defaultPreset(index) {
  return [...presetItems(index)].find(([, item]) => item === "hokusai")?.[0]
}

/**
 * What `add` does with each argument: a release item, a local registry item file (a preset
 * exported from the showcase), or an error. Nothing is passed on that is not one of the two, so
 * a bare name never reaches another registry.
 * @param {string[]} args
 * @param {RegistryIndex} index
 * @param {string} cwd
 */
export function resolveItems(args, index, cwd) {
  const types = new Map(index.items.map((item) => [item.name, item.type]))
  /** @type {string[]} */
  const items = []
  /** @type {string[]} */
  const errors = []
  for (const arg of args) {
    if (arg.includes("://")) {
      errors.push(`${arg} is not a Hokusai item: ${COMMAND} add installs Hokusai's items only.`)
      continue
    }
    if (/^\.{0,2}\//.test(arg) || arg.endsWith(".json")) {
      const file = path.resolve(cwd, arg)
      if (existsSync(file)) items.push(file)
      else errors.push(`${arg}: no such file.`)
      continue
    }
    const name = arg.replace(/^@hokusai\//, "")
    const type = types.get(name)
    if (/[@/:]/.test(name)) {
      errors.push(`${arg} is not a Hokusai item: ${COMMAND} add installs Hokusai's items only.`)
    } else if (type === "registry:base") {
      errors.push(`${arg} sets Hokusai up: run ${COMMAND} init instead.`)
    } else if (!type) {
      const close = suggestions(name, [...types.keys()])
      errors.push(
        `Unknown Hokusai item: ${arg}.${close.length ? ` Did you mean ${close.join(" or ")}?` : ""}`,
      )
    } else if (!items.includes(`@hokusai/${name}`)) {
      items.push(`@hokusai/${name}`)
    }
  }
  return { items, errors }
}

/**
 * Up to three names within a couple of typos of `name`, or that contain it.
 * @param {string} name
 * @param {string[]} names
 */
export function suggestions(name, names) {
  return names
    .map((candidate) => ({ candidate, distance: editDistance(name, candidate) }))
    .filter(({ candidate, distance }) => distance <= 2 || candidate.includes(name))
    .toSorted((a, b) => a.distance - b.distance)
    .slice(0, 3)
    .map(({ candidate }) => candidate)
}

/**
 * Levenshtein distance.
 * @param {string} a
 * @param {string} b
 */
function editDistance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        (previous[j] ?? 0) + 1,
        (current[j - 1] ?? 0) + 1,
        (previous[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    }
    previous = current
  }
  return previous[b.length] ?? 0
}

/**
 * The existing files a `shadcn add --dry-run` report says the add would overwrite. Throws when
 * the output is not a report it can read, so a change in the report never reads as "no conflicts".
 * @param {string} output
 */
export function dryRunOverwrites(output) {
  const text = stripVTControlCharacters(output)
  if (!text.includes("(dry run)") || !text.includes("Run without --dry-run to apply.")) {
    throw new UsageError("Could not read the shadcn CLI's dry run report.")
  }
  const files = [...text.matchAll(/^\W*~\s+(.+?)\s+overwrite\s*$/gm)].map((match) => match[1] ?? "")
  const counted = Number(/(\d+) files? will be overwritten/.exec(text)?.[1] ?? 0)
  if (files.length !== counted) {
    throw new UsageError("Could not read the shadcn CLI's dry run report.")
  }
  return files
}
