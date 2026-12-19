/**
 * Hokusai's registry as the install engine reads it: a release's `index.json` and its items, in
 * Hokusai's own format, from the release's git tag (or a local directory), checked against the
 * hashes the index gives and kept in a cache under node_modules, so a release's items are
 * fetched once and an update can read the release a project was installed from.
 */
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import { ORIGIN, releaseBaseUrl, UsageError } from "../hokusai.js"
import { fromShadcnIndex, fromShadcnItem } from "./shadcn-format.js"

/** The registry format this engine reads. */
export const FORMAT = 1

/**
 * @typedef {"base" | "theme" | "lib" | "ui" | "block" | "hook" | "item"} ItemKind
 * @typedef {"ui" | "lib" | "hooks" | "components" | "project"} FileRoot
 * @typedef {{ root: FileRoot, path: string, content: string }} ItemFile
 * @typedef {{ format: number, name: string, type: ItemKind, title: string, description: string,
 *   dependencies?: string[], requires?: string[], categories?: string[], files: ItemFile[],
 *   css?: string, docs?: string }} Item
 * @typedef {{ name: string, type: ItemKind, title: string, description: string,
 *   dependencies?: string[], requires?: string[], files: { root: FileRoot, path: string, sha: string }[],
 *   css?: string }} IndexEntry
 * @typedef {{ format: number, name: string, version: string, items: IndexEntry[] }} Index
 */

/** @param {string} text */
export const sha = (text) => createHash("sha256").update(text).digest("hex").slice(0, 16)

/**
 * Where a release's registry is served. HOKUSAI_REGISTRY_ORIGIN replaces the host, for tests;
 * HOKUSAI_REGISTRY points at a directory (or URL) holding one release's files.
 * @param {string} version
 */
export function registryBase(version) {
  if (process.env.HOKUSAI_REGISTRY) return process.env.HOKUSAI_REGISTRY.replace(/\/$/, "")
  return releaseBaseUrl(version, process.env.HOKUSAI_REGISTRY_ORIGIN || ORIGIN)
}

/**
 * Reads a registry file from a URL or a directory.
 * @param {string} base
 * @param {string} file
 * @returns {Promise<string>}
 */
async function read(base, file) {
  return /** @type {string} */ (await readMaybe(base, file, { optional: false }))
}

/**
 * Reads a registry file from a URL or a directory; undefined when `optional` and it is not there.
 * @param {string} base
 * @param {string} file
 * @param {{ optional?: boolean }} [options]
 * @returns {Promise<string | undefined>}
 */
async function readMaybe(base, file, { optional = false } = {}) {
  if (!/^https?:\/\//.test(base)) {
    const local = path.join(base.replace(/^file:\/\//, ""), file)
    if (!existsSync(local)) {
      if (optional) return undefined
      throw new UsageError(`No ${file} in the Hokusai registry at ${base}.`)
    }
    return readFileSync(local, "utf8")
  }
  const url = `${base}/${file}`
  let response
  try {
    response = await fetch(url)
  } catch (error) {
    const reason = error instanceof Error ? (error.cause ?? error).toString() : String(error)
    throw new UsageError(`Could not reach the Hokusai registry at ${url}: ${reason}`)
  }
  if (optional && response.status === 404) return undefined
  if (!response.ok) {
    throw new UsageError(`Could not read ${url}: HTTP ${response.status}.`)
  }
  return response.text()
}

/**
 * A release's registry, from the base of its shadcn registry (`.../public/r`) or its own
 * (`.../public/h`): Hokusai's format where the release publishes it, else its shadcn items,
 * read into Hokusai's form.
 * @param {string} base
 * @param {{ cacheDir?: string }} [options]
 * @returns {Promise<Registry>}
 */
export async function openRelease(base, options = {}) {
  const own = base.replace(/\/r$/, "/h")
  if (own === base || (await readMaybe(own, "index.json", { optional: true })) !== undefined) {
    return openRegistry(own, options)
  }
  return openRegistry(base, { ...options, format: "shadcn" })
}

/**
 * @typedef {{ base: string, index: Index, entries: Map<string, IndexEntry>,
 *   item: (name: string) => Promise<Item>, closure: (names: string[]) => string[],
 *   format: "hokusai" | "shadcn" }} Registry
 */

/**
 * A registry: its index, and its items on demand, cached per release.
 * @param {string} base
 * @param {{ cacheDir?: string, format?: "hokusai" | "shadcn" }} [options]
 * @returns {Promise<Registry>}
 */
export async function openRegistry(
  base,
  { cacheDir, format = base.endsWith("/r") ? "shadcn" : "hokusai" } = {},
) {
  if (format === "shadcn") return openShadcnRegistry(base)
  const cacheKey = sha(base)
  const cacheFile = (/** @type {string} */ name) =>
    cacheDir ? path.join(cacheDir, cacheKey, `${name}.json`) : undefined
  const cached = (/** @type {string} */ name) => {
    const file = cacheFile(name)
    return file && existsSync(file) ? readFileSync(file, "utf8") : undefined
  }
  const keep = (/** @type {string} */ name, /** @type {string} */ text) => {
    const file = cacheFile(name)
    if (!file || !cacheDir || !existsSync(path.dirname(cacheDir))) return
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, text)
  }
  // A tagged release never changes, so its cached index stands; anything else is read again.
  const tagged = /\/refs\/tags\/v[^/]+\//.test(`${base}/`)
  const indexText = (tagged && cached("index")) || (await read(base, "index.json"))
  /** @type {Index} */
  const index = JSON.parse(indexText)
  if (index.format !== FORMAT || !Array.isArray(index.items)) {
    throw new UsageError(`${base}/index.json is not a Hokusai registry this CLI reads.`)
  }
  if (tagged) keep("index", indexText)
  const entries = new Map(index.items.map((entry) => [entry.name, entry]))
  /** @type {Map<string, Item>} */
  const loaded = new Map()

  /**
   * An item, checked against the index's hashes.
   * @param {string} name
   * @returns {Promise<Item>}
   */
  async function item(name) {
    const done = loaded.get(name)
    if (done) return done
    const entry = entries.get(name)
    if (!entry) throw new UsageError(`Unknown Hokusai item: ${name}.`)
    const fromCache = cached(name)
    let text = fromCache ?? (await read(base, `${name}.json`))
    /** @type {Item} */
    let parsed = JSON.parse(text)
    if (!matchesIndex(parsed, entry)) {
      if (!fromCache)
        throw new UsageError(`${base}/${name}.json does not match the release's index.`)
      text = await read(base, `${name}.json`)
      parsed = JSON.parse(text)
      if (!matchesIndex(parsed, entry)) {
        throw new UsageError(`${base}/${name}.json does not match the release's index.`)
      }
    }
    if (!fromCache) keep(name, text)
    loaded.set(name, parsed)
    return parsed
  }

  /**
   * Every item the names need, each after the items it requires.
   * @param {string[]} names
   */
  function closure(names) {
    /** @type {string[]} */
    const order = []
    const seen = new Set()
    /** @param {string} name @param {string[]} stack */
    const visit = (name, stack) => {
      if (seen.has(name)) return
      if (stack.includes(name)) throw new UsageError(`${[...stack, name].join(" -> ")} is a cycle.`)
      const entry = entries.get(name)
      if (!entry) throw new UsageError(`Unknown Hokusai item: ${name}.`)
      for (const required of entry.requires ?? []) visit(required, [...stack, name])
      seen.add(name)
      order.push(name)
    }
    for (const name of names) visit(name, [])
    return order
  }

  return { base, index, entries, item, closure, format: /** @type {const} */ ("hokusai") }
}

/**
 * Whether an item's content is what the index says it is.
 * @param {Item} item
 * @param {IndexEntry} entry
 */
function matchesIndex(item, entry) {
  if (item.name !== entry.name || item.files.length !== entry.files.length) return false
  if ((item.css ? sha(item.css) : undefined) !== entry.css) return false
  return item.files.every(
    (file, index) =>
      file.root === entry.files[index]?.root &&
      file.path === entry.files[index]?.path &&
      sha(file.content) === entry.files[index]?.sha,
  )
}

/**
 * A release published only in the shadcn format, read into Hokusai's form. Its items carry no
 * hashes to check, so they are read as they are served.
 * @param {string} base
 */
async function openShadcnRegistry(base) {
  const text = await read(base, "registry.json")
  const registry = JSON.parse(text)
  const version = /\/refs\/tags\/v([^/]+)\//.exec(`${base}/`)?.[1] ?? "unreleased"
  const index = fromShadcnIndex(registry, version)
  const entries = new Map(index.items.map((entry) => [entry.name, entry]))
  /** @type {Map<string, Item>} */
  const loaded = new Map()
  /** @param {string} name */
  async function item(name) {
    const done = loaded.get(name)
    if (done) return done
    if (!entries.has(name)) throw new UsageError(`Unknown Hokusai item: ${name}.`)
    const parsed = fromShadcnItem(JSON.parse(await read(base, `${name}.json`)))
    loaded.set(name, parsed)
    return parsed
  }
  /** @param {string[]} names */
  function closure(names) {
    /** @type {string[]} */
    const order = []
    const seen = new Set()
    /** @param {string} name @param {string[]} stack */
    const visit = (name, stack) => {
      if (seen.has(name)) return
      if (stack.includes(name)) throw new UsageError(`${[...stack, name].join(" -> ")} is a cycle.`)
      const entry = entries.get(name)
      if (!entry) throw new UsageError(`Unknown Hokusai item: ${name}.`)
      for (const required of entry.requires ?? []) visit(required, [...stack, name])
      seen.add(name)
      order.push(name)
    }
    for (const name of names) visit(name, [])
    return order
  }
  return { base, index, entries, item, closure, format: /** @type {const} */ ("shadcn") }
}
