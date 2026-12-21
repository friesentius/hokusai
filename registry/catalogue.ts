/**
 * What a release offers a project's configuration, as data: its presets with their raw token
 * values and recommended defaults, the token lists, the font table and the catalogue of project
 * defaults. Published as `public/config/catalogue.json` at the release's tag, where the CLI reads
 * it, and imported directly by the showcase's setup. The JSON Schema of hokusai.json is built
 * from the same lists.
 */
import type { Catalogue } from "../packages/cli/lib/config.js"
import pkg from "../package.json" with { type: "json" }
import { typefaces } from "../tokens/fonts.ts"
import { defaultPreset, presets } from "../tokens/presets/index.ts"
import {
  colorTokens,
  componentTokens,
  contrastPairs,
  elevationTokens,
  sharedTokens,
  tokens,
  uiContrastPairs,
} from "../tokens/schema.ts"
import { componentDefaults, stockDefaults } from "./defaults.ts"
import { REPOSITORY, VERSION } from "./release.ts"

/**
 * The release's catalogue. `readers` names the elements that read each component token, which
 * the build reads from the registry's sources (scripts/lib/token-readers.ts).
 */
export function buildCatalogue(readers: Record<string, string[]> = {}): Catalogue {
  const stock = stockDefaults() as Record<string, Record<string, string | number>>
  return {
    version: VERSION,
    defaultPreset: defaultPreset.name,
    tokens: {
      color: colorTokens,
      elevation: elevationTokens,
      shared: sharedTokens,
      component: componentTokens,
    },
    tokenInfo: tokens.map((token) => ({
      ...token,
      ...(readers[token.name]?.length ? { elements: readers[token.name] } : {}),
    })),
    fonts: typefaces.map(({ label, role, stack, font }) => ({
      label,
      role,
      stack,
      ...(font
        ? { package: font.package, version: fontVersion(font.package), imports: font.imports }
        : {}),
    })),
    presets: presets.map((preset) => ({
      name: preset.name,
      label: preset.label,
      description: preset.description,
      light: { ...preset.light },
      dark: { ...preset.dark },
      shared: { ...preset.shared },
      components: { ...preset.components } as Record<string, string>,
      defaults: Object.fromEntries(
        Object.entries(stock).map(([component, props]) => [
          component,
          {
            ...props,
            ...(preset.defaults?.[component as keyof typeof preset.defaults] as
              Record<string, string | number> | undefined),
          },
        ]),
      ),
    })),
    components: componentDefaults,
    // The pairs every preset is tested on, which `check` measures in a project's own themes.
    contrast: { text: contrastPairs, ui: uiContrastPairs },
  }
}

const string = { type: "string" } as const
const value = {
  type: "string",
  minLength: 1,
  maxLength: 400,
  pattern: "^(?!\\s*$)(?!.*/\\*)(?!.*\\*/)[^;{}<>\\\\\\n\\r]+$",
}

/** An object schema's properties: each name with the same schema. */
const props = (names: readonly string[], schema: object) =>
  Object.fromEntries(names.map((name) => [name, schema]))

/** hokusai.json's JSON Schema, for editors and anyone writing the file by hand. */
export function configSchema(): object {
  const perMode = props([...colorTokens, ...elevationTokens], value)
  const theme = {
    type: "object",
    additionalProperties: false,
    required: ["mode"],
    properties: {
      mode: {
        description: "The mode whose colours and shadows the theme starts from.",
        enum: ["light", "dark"],
      },
      tokens: {
        description:
          "The colours and shadows the theme sets apart from its mode's. A token it leaves out takes its mode's value.",
        type: "object",
        additionalProperties: false,
        properties: perMode,
      },
    },
  }
  const defaults = Object.fromEntries(
    Object.entries(componentDefaults).map(([component, entry]) => [
      component,
      {
        type: "object",
        description: entry.label,
        additionalProperties: false,
        properties: Object.fromEntries(
          Object.entries(entry.props).map(([prop, spec]) => [
            prop,
            spec.type === "enum"
              ? { description: spec.description, enum: spec.values, default: spec.stock }
              : {
                  description: spec.description,
                  type: "integer",
                  minimum: spec.min,
                  maximum: spec.max,
                  default: spec.stock,
                },
          ]),
        ),
      },
    ]),
  )
  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: `https://raw.githubusercontent.com/${REPOSITORY}/refs/tags/v${VERSION}/public/config/hokusai.schema.json`,
    title: "Hokusai project configuration",
    description:
      "The design system's source of truth in a project: a preset, the token values that differ from it, any named themes, and the project defaults. Change it with `npx hokusai-ui refresh`.",
    type: "object",
    additionalProperties: false,
    required: ["preset"],
    properties: {
      $schema: string,
      preset: {
        description: "The shipped preset the tokens start from.",
        enum: presets.map((preset) => preset.name),
      },
      tokens: {
        description: "Token values that differ from the preset's.",
        type: "object",
        additionalProperties: false,
        properties: {
          light: { type: "object", additionalProperties: false, properties: perMode },
          dark: { type: "object", additionalProperties: false, properties: perMode },
          shared: {
            type: "object",
            additionalProperties: false,
            properties: props(sharedTokens, value),
          },
          components: {
            description: "Component tokens. null unsets one the preset sets.",
            type: "object",
            additionalProperties: false,
            properties: props(componentTokens, { oneOf: [value, { type: "null" }] }),
          },
        },
      },
      themes: {
        description:
          'Named themes, each a palette switched on with data-theme="<name>" on the page or on any element.',
        type: "object",
        propertyNames: { pattern: "^[a-z][a-z0-9-]{0,63}$" },
        additionalProperties: theme,
      },
      defaults: {
        description:
          "The project's default style and behaviour props, which every instance that does not pass the prop follows.",
        type: "object",
        additionalProperties: false,
        properties: defaults,
      },
    },
  }
}

/** The version of a font package Hokusai is built and tested on, which the CLI installs. */
function fontVersion(name: string): string {
  const version = (pkg.dependencies as Record<string, string>)[name]
  if (!version) {
    throw new Error(
      `The font package ${name} is not in package.json's dependencies, so Hokusai is built and tested on no version of it. Add it there.`,
    )
  }
  return version
}
