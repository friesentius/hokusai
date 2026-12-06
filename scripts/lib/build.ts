/**
 * Builds every generated artifact in memory: the shadcn registry manifest,
 * the published registry items and the skill's token and pattern references.
 */
import { readFileSync } from "node:fs"
import path from "node:path"

import { generateDefaultsModule } from "../../packages/cli/lib/config.js"
import { buildCatalogue, configSchema } from "../../registry/catalogue.ts"
import { stockDefaults } from "../../registry/defaults.ts"
import { sourceItems, type SourceItem } from "../../registry/items.ts"
import { HOKUSAI, REPOSITORY } from "../../registry/release.ts"
import type { Preset } from "../../tokens/preset.ts"
import { defaultPreset, presets } from "../../tokens/presets/index.ts"
import { AUTHOR, ITEM_SCHEMA, presetCss, presetThemeItem } from "../../tokens/serialize.ts"
import { cssToRegistry, type CssObject } from "./css-to-registry.ts"
import { defaultsReference } from "./defaults-reference.ts"
import { patternReference } from "./pattern-reference.ts"
import { tokenReaders } from "./token-readers.ts"
import { tokenReference } from "./token-reference.ts"

export const HOMEPAGE = `https://github.com/${REPOSITORY}`

const REGISTRY_SCHEMA = "https://ui.shadcn.com/schema/registry.json"
const TOKEN_LAYER = "registry/hokusai/styles/hokusai.css"
const TOKEN_REFERENCE = "skills/hokusai/references/tokens.md"
const PATTERN_REFERENCE = "skills/hokusai/references/patterns.md"
const DEFAULTS_REFERENCE = "skills/hokusai/references/defaults.md"
/** The stock defaults module: what a project's components read until it has a hokusai.json. */
export const DEFAULTS_MODULE = "registry/hokusai/lib/hokusai-defaults.ts"
export const CATALOGUE = "public/config/catalogue.json"
export const CONFIG_SCHEMA = "public/config/hokusai.schema.json"

interface ItemFile {
  path: string
  type: string
  target?: string
  content?: string
}

export interface RegistryItem {
  $schema?: string
  name: string
  type: string
  extends?: string
  title: string
  description: string
  author: string
  dependencies?: string[]
  registryDependencies?: string[]
  categories?: string[]
  config?: Record<string, unknown>
  files: ItemFile[]
  cssVars?: {
    theme?: Record<string, string>
    light?: Record<string, string>
    dark?: Record<string, string>
  }
  css?: CssObject
  docs?: string
}

export interface BuildOptions {
  root: string
  /** Where the registry is served. Every item URL, dependencies included, is built from it. */
  baseUrl: string
}

/** Generated file path (relative to the repo root) to its content. */
export type Outputs = Map<string, string>

export function buildAll({ root, baseUrl }: BuildOptions): Outputs {
  const read = (file: string) => readFileSync(path.join(root, file), "utf8")
  const url = (name: string) => `${baseUrl.replace(/\/$/, "")}/${name}.json`
  const outputs: Outputs = new Map()

  const catalogue = buildCatalogue(tokenReaders(root))
  outputs.set(TOKEN_REFERENCE, tokenReference(presets))
  outputs.set(PATTERN_REFERENCE, patternReference(sourceItems, read))
  outputs.set(DEFAULTS_REFERENCE, defaultsReference(presets, catalogue))
  outputs.set(
    DEFAULTS_MODULE,
    generateDefaultsModule(stockDefaults(), catalogue, { header: false }),
  )
  outputs.set(CATALOGUE, json(catalogue))
  outputs.set(CONFIG_SCHEMA, json(configSchema()))

  const items: RegistryItem[] = [
    baseItem(defaultPreset, "hokusai", read, url),
    ...presets
      .filter((preset) => preset !== defaultPreset)
      .map((preset) => baseItem(preset, `hokusai-${preset.name}`, read, url)),
    ...presets.map((preset) => presetThemeItem(preset)),
    ...sourceItems.map((item) => sourceItem(item, read, url)),
  ]

  const manifest = {
    $schema: REGISTRY_SCHEMA,
    name: "hokusai",
    homepage: HOMEPAGE,
    items: items.map(({ $schema: _schema, ...item }) => item),
  }
  outputs.set("registry.json", json(manifest))
  outputs.set("public/r/registry.json", json(manifest))

  for (const item of items) {
    const files = item.files.map((file) => ({
      ...file,
      content: outputs.get(file.path) ?? read(file.path),
    }))
    outputs.set(`public/r/${item.name}.json`, json({ ...item, files }))
  }

  return outputs
}

function json(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`
}

function baseItem(
  preset: Preset,
  name: string,
  read: (file: string) => string,
  url: (name: string) => string,
): RegistryItem {
  const layer = cssToRegistry(read(TOKEN_LAYER), TOKEN_LAYER)
  const values = presetCss(preset)
  return {
    $schema: ITEM_SCHEMA,
    name,
    type: "registry:base",
    extends: "none",
    title: preset === defaultPreset ? "Hokusai" : `Hokusai: ${preset.label}`,
    description: `Hokusai's token layer, motion system and base styles with the ${preset.label} preset. ${preset.description}`,
    author: AUTHOR,
    dependencies: values.dependencies,
    registryDependencies: [url("utils")],
    config: {
      style: "base-nova",
      iconLibrary: "lucide",
      tailwind: { baseColor: "neutral", cssVariables: true },
      registries: { "@hokusai": url("{name}") },
    },
    // The stock defaults module, so components installed by any means find it. The Hokusai CLI
    // then writes the project's own from hokusai.json; no component item lists it, so a later
    // add never overwrites it.
    files: [{ path: DEFAULTS_MODULE, type: "registry:lib" }],
    cssVars: { theme: layer.theme, ...values.cssVars },
    css: { ...values.css, ...layer.css },
    docs: `Hokusai is set up with the ${preset.label} preset. Add components with "${HOKUSAI} add button", change the preset or any default with "${HOKUSAI} refresh", which shows every change first, and give your agent the skill with "${HOKUSAI} add skill".`,
  }
}

function sourceItem(
  item: SourceItem,
  read: (file: string) => string,
  url: (name: string) => string,
): RegistryItem {
  const out: RegistryItem = {
    $schema: ITEM_SCHEMA,
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    author: AUTHOR,
    files: item.files.map((file) => ({ ...file })),
  }
  if (item.dependencies) out.dependencies = item.dependencies
  if (item.registryDependencies) out.registryDependencies = item.registryDependencies.map(url)
  if (item.categories) out.categories = item.categories
  if (item.css) {
    const { theme, css } = cssToRegistry(read(item.css), item.css)
    // Besides tokens, a component may ship the keyframes of its loop, named hokusai-*, in its theme.
    if (Object.keys(css).some((key) => !key.startsWith("@keyframes hokusai-"))) {
      throw new Error(
        `${item.css}: component CSS may only hold @theme inline tokens and @keyframes hokusai-* in it`,
      )
    }
    out.cssVars = { theme }
    if (Object.keys(css).length > 0) out.css = css
  }
  if (item.docs) out.docs = item.docs
  return out
}
