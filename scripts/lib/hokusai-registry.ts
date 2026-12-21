/**
 * Hokusai's registry format, which the Hokusai CLI installs from: `public/h/index.json`, the
 * release's item list with every file's hash, and `public/h/<name>.json`, one item each, with
 * its files' content and its CSS as the CSS the repo holds.
 */
import { createHash } from "node:crypto"

import { parse, type ChildNode } from "postcss"

import type { Preset } from "../../tokens/preset.ts"
import { presetCss, type CssObject } from "../../tokens/serialize.ts"

export const HOKUSAI_FORMAT = 1

export type ItemKind = "base" | "theme" | "lib" | "ui" | "block" | "hook" | "item"
export type FileRoot = "ui" | "lib" | "hooks" | "components" | "project"

export interface HokusaiFile {
  root: FileRoot
  path: string
  content: string
}

export interface HokusaiItem {
  format: number
  name: string
  type: ItemKind
  title: string
  description: string
  dependencies?: string[]
  requires?: string[]
  categories?: string[]
  files: HokusaiFile[]
  css?: string
  docs?: string
}

export interface IndexEntry extends Omit<HokusaiItem, "files" | "css" | "format"> {
  files: { root: FileRoot; path: string; sha: string }[]
  css?: string
}

export interface HokusaiIndex {
  format: number
  name: "hokusai"
  version: string
  items: IndexEntry[]
}

export const sha = (text: string) => createHash("sha256").update(text).digest("hex").slice(0, 16)

/** An item's kind by the type its source metadata gives it. */
const KINDS: Record<string, ItemKind> = {
  "registry:base": "base",
  "registry:theme": "theme",
  "registry:lib": "lib",
  "registry:ui": "ui",
  "registry:block": "block",
  "registry:hook": "hook",
  "registry:item": "item",
}

/** Where a source file lands, as one of the project's roots and a path under it. */
export function fileTarget(file: { path: string; type: string; target?: string }): {
  root: FileRoot
  path: string
} {
  const base = file.path.split("/").pop() ?? file.path
  if (file.target?.startsWith("@components/")) {
    return { root: "components", path: file.target.slice("@components/".length) }
  }
  if (file.target?.startsWith("~/")) return { root: "project", path: file.target.slice(2) }
  if (file.target) throw new Error(`Unsupported target ${file.target}`)
  if (file.type === "registry:ui") return { root: "ui", path: base }
  if (file.type === "registry:lib") return { root: "lib", path: base }
  if (file.type === "registry:hook") return { root: "hooks", path: base }
  throw new Error(`No target for ${file.path} (${file.type})`)
}

/** A rule's custom properties as CSS text. */
function block(selector: string, values: Record<string, string | CssObject>) {
  const body = Object.entries(values)
    .filter((entry): entry is [string, string] => typeof entry[1] === "string")
    .map(([name, value]) => `  ${name.startsWith("--") ? name : `--${name}`}: ${value};`)
  return `${selector} {\n${body.join("\n")}\n}\n`
}

/** A preset's tokens as CSS: its font imports, then :root and .dark. */
export function presetFragment(preset: Preset): string {
  const { cssVars, css } = presetCss(preset)
  const imports = Object.keys(css)
    .filter((key) => key.startsWith("@import "))
    .map((key) => `${key};\n`)
  return [
    ...imports,
    imports.length ? "\n" : "",
    block(":root", { ...cssVars.light, ...(css[":root"] as CssObject) }),
    "\n",
    block(".dark", { ...cssVars.dark, ...(css[".dark"] as CssObject) }),
  ].join("")
}

/**
 * The base's CSS: the token layer, with the preset's imports first and its values right after
 * the layer's `@theme inline`.
 */
export function baseFragment(layer: string, preset: Preset): string {
  const root = parse(layer)
  const presetRoot = parse(presetFragment(preset))
  const imports = presetRoot.nodes.filter(
    (node) => node.type === "atrule" && node.name === "import",
  )
  const rules = presetRoot.nodes.filter((node) => node.type === "rule")
  const theme = root.nodes.find((node) => node.type === "atrule" && node.name === "theme")
  if (!theme) throw new Error("The token layer has no @theme")
  for (const rule of rules.toReversed()) {
    rule.raws.before = "\n\n"
    root.insertAfter(theme, rule)
  }
  for (const node of imports.toReversed()) {
    node.raws.before = "\n"
    root.prepend(node)
  }
  if (root.nodes[imports.length]) root.nodes[imports.length]!.raws.before = "\n\n"
  if (root.nodes[0]) root.nodes[0].raws.before = ""
  return `${root.toString().trim()}\n`
}

/** An item as the build assembles it, before it takes Hokusai's format. */
export interface SourceLikeItem {
  name: string
  type: string
  title: string
  description: string
  dependencies?: string[]
  /** Other Hokusai items it needs, by name. */
  requires?: string[]
  categories?: string[]
  files: { path: string; type: string; target?: string; content: string }[]
  docs?: string
}

/** One item in Hokusai's format. */
export function hokusaiItem(item: SourceLikeItem, css: string | undefined): HokusaiItem {
  const kind = KINDS[item.type]
  if (!kind) throw new Error(`Unknown item type ${item.type}`)
  const out: HokusaiItem = {
    format: HOKUSAI_FORMAT,
    name: item.name,
    type: kind,
    title: item.title,
    description: item.description,
    files: item.files.map((file) => ({ ...fileTarget(file), content: file.content })),
  }
  if (item.dependencies?.length) out.dependencies = item.dependencies
  if (item.requires?.length) out.requires = item.requires
  if (item.categories) out.categories = item.categories
  if (css) out.css = css
  if (item.docs) out.docs = item.docs
  return out
}

/**
 * Packages whose version follows the project's React rather than Hokusai's: react-is reads
 * elements as the React beside it makes them.
 */
const FOLLOWS_REACT = new Set(["react-is"])

/**
 * An item with every package it needs pinned to the version Hokusai is built and tested on, the
 * one the repository's package.json installs, so a project gets that version rather than
 * whatever is latest. Items name their packages bare; the build pins them, all but the ones that
 * must match the project's own React.
 */
export function pinDependencies(item: HokusaiItem, versions: Record<string, string>): HokusaiItem {
  if (!item.dependencies) return item
  const dependencies = item.dependencies.map((name) => {
    if (FOLLOWS_REACT.has(name)) return name
    if (/(?<=.)@/.test(name)) {
      throw new Error(
        `${item.name} names ${name} with a version. Name the package alone: the build pins it to the version package.json installs.`,
      )
    }
    const version = versions[name]
    if (!version) {
      throw new Error(
        `${item.name} needs ${name}, which package.json does not install, so Hokusai is built and tested on no version of it. Add it to package.json's dependencies.`,
      )
    }
    return `${name}@${version}`
  })
  return { ...item, dependencies }
}

/**
 * A component's CSS, checked: only `@theme inline` blocks, holding the component's tokens
 * (custom properties) and the keyframes of its loops, named `hokusai-*`. That is what the CLI
 * merges into a project's `@theme inline` and takes back out on remove; anything else would
 * land in the person's stylesheet with nothing to own it.
 */
export function componentCss(source: string, from: string): string {
  const root = parse(source, { from })
  const fail = (node: ChildNode, what: string) => {
    const line = node.source?.start?.line
    throw new Error(`${from}${line ? `:${line}` : ""}: ${what}`)
  }
  for (const node of root.nodes) {
    if (node.type === "comment") continue
    if (node.type !== "atrule" || node.name !== "theme" || node.params !== "inline") {
      fail(node, "component CSS may only hold @theme inline blocks")
      continue
    }
    for (const child of node.nodes ?? []) {
      if (child.type === "comment") continue
      if (child.type === "decl" && child.prop.startsWith("--")) continue
      if (child.type === "atrule" && child.name === "keyframes") {
        if (!child.params.startsWith("hokusai-")) {
          fail(child, `keyframes in component CSS are named hokusai-*, not ${child.params}`)
        }
        continue
      }
      fail(child, "@theme inline may only hold custom properties and keyframes")
    }
  }
  return source
}

/** The index entry of an item: everything but its content, with hashes in its place. */
export function indexEntry(item: HokusaiItem): IndexEntry {
  const { files, css, format: _format, ...rest } = item
  return {
    ...rest,
    files: files.map((file) => ({ root: file.root, path: file.path, sha: sha(file.content) })),
    ...(css ? { css: sha(css) } : {}),
  }
}
