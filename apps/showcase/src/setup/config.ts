/*
 * The setup's side of hokusai.json, through the same contract the CLI uses
 * (packages/cli/lib/config.js) and the release's own catalogue: what the setup writes is what
 * `npx hokusai-ui init --config` and `refresh --config` read, and a hokusai.json from a project
 * opens here as the CLI would apply it.
 */
import {
  diffResolved,
  normalizeConfig,
  resolveConfig,
  schemaUrl,
  tokenOverrides,
  validateConfig,
  type Change,
  type HokusaiConfig,
  type Resolved,
} from "../../../../packages/cli/lib/config.js"
import { buildCatalogue } from "../../../../registry/catalogue.ts"
import type { ProjectDefaults } from "../../../../registry/defaults.ts"
import { RELEASE_BASE_URL } from "../../../../registry/release.ts"
import { definePreset, type Preset } from "../../../../tokens/preset.ts"
import { presets } from "../../../../tokens/presets/index.ts"
import type { ComponentToken } from "../../../../tokens/schema.ts"

/** This release's catalogue: presets, tokens and the project defaults. */
export const catalogue = buildCatalogue()

/** The `$schema` a hokusai.json from this release points at. */
export const schema = schemaUrl(RELEASE_BASE_URL)

/** A project's tokens and defaults, as the setup holds them. */
export interface SetupValues {
  /** The shipped preset the tokens start from. */
  base: Preset
  /** Every token value, the preset's own and the ones changed. */
  tokens: Preset
  defaults: ProjectDefaults
  /** hokusai.json's named themes: the setup edits none, and passes them through as they are. */
  themes?: HokusaiConfig["themes"]
}

/** The hokusai.json for these values, in the canonical form the CLI writes. */
export function configOf({ base, tokens, defaults, themes }: SetupValues): HokusaiConfig {
  const components: Record<string, string | null> = {}
  for (const name of catalogue.tokens.component) {
    components[name] = tokens.components[name as ComponentToken] ?? null
  }
  return normalizeConfig(
    {
      $schema: schema,
      preset: base.name,
      tokens: tokenOverrides(catalogue, base.name, {
        light: tokens.light,
        dark: tokens.dark,
        shared: tokens.shared,
        components,
      }),
      ...(themes ? { themes } : {}),
      defaults: defaults as unknown as HokusaiConfig["defaults"],
    },
    catalogue,
  )
}

/** hokusai.json's text, as the CLI writes it. */
export function configText(values: SetupValues): string {
  return `${JSON.stringify(configOf(values), null, 2)}\n`
}

/** Every token value and default the configuration resolves to. */
export function resolvedOf(values: SetupValues): Resolved {
  return resolveConfig(configOf(values), catalogue)
}

/** Every change from one configuration to another, as `refresh` lists them. */
export function changesBetween(from: SetupValues, to: SetupValues): Change[] {
  return diffResolved(resolvedOf(from), resolvedOf(to), catalogue)
}

/**
 * A project's hokusai.json as the setup's values, or every reason it is not one this release
 * can apply.
 */
export function readConfig(
  text: string,
): { values: SetupValues; problems?: undefined } | { values?: undefined; problems: string[] } {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch (error) {
    return { problems: [`It is not JSON: ${error instanceof Error ? error.message : error}`] }
  }
  return valuesOf(parsed)
}

/** A hokusai.json object as the setup's values, or every reason this release cannot apply it. */
export function valuesOf(
  config: unknown,
): { values: SetupValues; problems?: undefined } | { values?: undefined; problems: string[] } {
  const problems = validateConfig(config, catalogue)
  if (problems.length) return { problems }
  const resolved = resolveConfig(config as HokusaiConfig, catalogue)
  const base = presets.find((preset) => preset.name === resolved.preset)
  if (!base) return { problems: [`"preset" ${resolved.preset} is not one of this release's.`] }
  const components: Preset["components"] = {}
  for (const [name, value] of Object.entries(resolved.components)) {
    if (value !== null) components[name as ComponentToken] = value
  }
  const tokens = definePreset({
    ...base,
    light: resolved.light as Preset["light"],
    dark: resolved.dark as Preset["dark"],
    shared: resolved.shared as Preset["shared"],
    components,
  })
  return {
    values: {
      base,
      tokens,
      defaults: resolved.defaults as unknown as ProjectDefaults,
      themes: resolved.themes,
    },
  }
}

/** The proposal's file name: kept apart from the project's own hokusai.json until applied. */
export const PROPOSAL_FILE = "hokusai.proposal.json"

/** Downloads text as a file. */
export function download(text: string, file: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }))
  const link = document.createElement("a")
  link.href = url
  link.download = file
  link.click()
  URL.revokeObjectURL(url)
}
