/**
 * Builds every generated artifact in memory: Hokusai's registry (`public/h`), the release's
 * configuration catalogue and schema (`public/config`), the stock defaults module and the
 * skill's token, pattern and defaults references.
 */
import { readFileSync } from "node:fs"
import path from "node:path"

import { generateDefaultsModule } from "../../packages/cli/lib/config.js"
import { buildCatalogue, configSchema } from "../../registry/catalogue.ts"
import { stockDefaults } from "../../registry/defaults.ts"
import { sourceItems } from "../../registry/items.ts"
import { HOKUSAI, VERSION } from "../../registry/release.ts"
import type { Preset } from "../../tokens/preset.ts"
import { defaultPreset, presets } from "../../tokens/presets/index.ts"
import { presetCss } from "../../tokens/serialize.ts"
import {
  baseFragment,
  componentCss,
  HOKUSAI_FORMAT,
  hokusaiItem,
  indexEntry,
  pinDependencies,
  presetFragment,
  type HokusaiIndex,
  type HokusaiItem,
} from "./hokusai-registry.ts"
import { defaultsReference } from "./defaults-reference.ts"
import { patternReference } from "./pattern-reference.ts"
import { tokenReaders } from "./token-readers.ts"
import { tokenReference } from "./token-reference.ts"

const TOKEN_LAYER = "registry/hokusai/styles/hokusai.css"
const TOKEN_REFERENCE = "skills/hokusai/references/tokens.md"
const PATTERN_REFERENCE = "skills/hokusai/references/patterns.md"
const DEFAULTS_REFERENCE = "skills/hokusai/references/defaults.md"
/** The stock defaults module: what a project's components read until it has a hokusai.json. */
export const DEFAULTS_MODULE = "registry/hokusai/lib/hokusai-defaults.ts"
export const CATALOGUE = "public/config/catalogue.json"
export const CONFIG_SCHEMA = "public/config/hokusai.schema.json"

export interface BuildOptions {
  root: string
}

/** Generated file path (relative to the repo root) to its content. */
export type Outputs = Map<string, string>

export function buildAll({ root }: BuildOptions): Outputs {
  const read = (file: string) => readFileSync(path.join(root, file), "utf8")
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

  const content = (file: string) => outputs.get(file) ?? read(file)
  // The versions Hokusai is built and tested on, which every item installs.
  const testedVersions: Record<string, string> = JSON.parse(read("package.json")).dependencies
  const layer = read(TOKEN_LAYER)
  const items: HokusaiItem[] = [
    baseItem(defaultPreset, "hokusai", layer, content),
    ...presets
      .filter((preset) => preset !== defaultPreset)
      .map((preset) => baseItem(preset, `hokusai-${preset.name}`, layer, content)),
    ...presets.map((preset) => themeItem(preset)),
    ...sourceItems.map((item) =>
      hokusaiItem(
        {
          ...item,
          requires: item.registryDependencies,
          files: item.files.map((file) => ({ ...file, content: content(file.path) })),
        },
        item.css ? componentCss(read(item.css), item.css) : undefined,
      ),
    ),
  ].map((item) => pinDependencies(item, testedVersions))
  const index: HokusaiIndex = {
    format: HOKUSAI_FORMAT,
    name: "hokusai",
    version: VERSION,
    items: items.map(indexEntry),
  }
  outputs.set("public/h/index.json", json(index))
  for (const item of items) outputs.set(`public/h/${item.name}.json`, json(item))

  return outputs
}

function json(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`
}

/** A base item: the token layer, motion system and base styles with a preset's values. */
function baseItem(
  preset: Preset,
  name: string,
  layer: string,
  content: (file: string) => string,
): HokusaiItem {
  return hokusaiItem(
    {
      name,
      type: "registry:base",
      title: preset === defaultPreset ? "Hokusai" : `Hokusai: ${preset.label}`,
      description: `Hokusai's token layer, motion system and base styles with the ${preset.label} preset. ${preset.description}`,
      dependencies: presetCss(preset).dependencies,
      requires: ["utils"],
      // The stock defaults module, so the components find it from the start. The Hokusai CLI then
      // writes the project's own from hokusai.json; no component item lists it, so a later add
      // never overwrites it.
      files: [{ path: DEFAULTS_MODULE, type: "registry:lib", content: content(DEFAULTS_MODULE) }],
      docs: `Hokusai is set up with the ${preset.label} preset. Add components with "${HOKUSAI} add button", change the preset or any default with "${HOKUSAI} refresh", which shows every change first, and give your agent the skill with "${HOKUSAI} add skill".`,
    },
    baseFragment(layer, preset),
  )
}

/** A preset's theme item: its token values alone, which switch a project to it. */
function themeItem(preset: Preset): HokusaiItem {
  return hokusaiItem(
    {
      name: `preset-${preset.name}`,
      type: "registry:theme",
      title: `${preset.label} preset`,
      description: preset.description,
      dependencies: presetCss(preset).dependencies,
      files: [],
    },
    presetFragment(preset),
  )
}
