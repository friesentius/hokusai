// @vitest-environment node
import { describe, expect, it } from "vitest"

import {
  changesBetween,
  configText,
  readConfig,
  valuesOf,
  schema,
  type SetupValues,
} from "../apps/showcase/src/setup/config.ts"
import { recommendedFor } from "../apps/showcase/src/setup/state.ts"
import {
  normalizeConfig,
  recommendedConfig,
  schemaUrl,
  type HokusaiConfig,
} from "../packages/cli/lib/config.js"
import { buildCatalogue } from "../registry/catalogue.ts"
import { RELEASE_BASE_URL } from "../registry/release.ts"
import { definePreset } from "../tokens/preset.ts"
import { ember, presets } from "../tokens/presets/index.ts"

const catalogue = buildCatalogue()

/** What the setup holds for a preset taken as recommended. */
const recommended = (preset: (typeof presets)[number]): SetupValues => ({
  base: preset,
  tokens: preset,
  defaults: recommendedFor(preset),
})

describe("the setup's hokusai.json", () => {
  it("is the file init writes for the same choices", () => {
    for (const preset of presets) {
      // What `init --yes --preset <name>` writes, through the CLI's own path.
      const init = normalizeConfig(
        {
          ...recommendedConfig(catalogue, preset.name),
          $schema: schemaUrl(RELEASE_BASE_URL),
        },
        catalogue,
      )
      expect(configText(recommended(preset)), preset.name).toBe(
        `${JSON.stringify(init, null, 2)}\n`,
      )
    }
    expect(schema).toBe(schemaUrl(RELEASE_BASE_URL))
  })

  it("is already in the CLI's canonical form, and opens back as the same choices", () => {
    const tinted = definePreset({
      ...ember,
      light: { ...ember.light, primary: "oklch(0.55 0.2 260)" },
      shared: { ...ember.shared, radius: "0.75rem" },
      components: { ...ember.components, "card-shadow": "none", "button-radius": undefined },
    })
    const values: SetupValues = {
      base: ember,
      tokens: tinted,
      defaults: {
        ...recommendedFor(ember),
        button: { size: "sm" },
        tooltip: { delay: 300, side: "top" },
      },
    }
    const text = configText(values)
    const config = JSON.parse(text) as HokusaiConfig
    expect(`${JSON.stringify(normalizeConfig(config, catalogue), null, 2)}\n`).toBe(text)
    expect(config.tokens).toEqual({
      light: { primary: "oklch(0.55 0.2 260)" },
      dark: {},
      shared: { radius: "0.75rem" },
      components: { "button-radius": null, "card-shadow": "none" },
    })
    const opened = readConfig(text)
    if (!opened.values) throw new Error(opened.problems.join("\n"))
    expect(opened.values.base.name).toBe("ember")
    expect(configText(opened.values)).toBe(text)
  })

  it("names every reason a file cannot be opened", () => {
    expect(readConfig("{ nope")).toMatchObject({ problems: [expect.stringContaining("not JSON")] })
    const { problems } = readConfig(
      JSON.stringify({ preset: "sepia", defaults: { button: { size: "xl" } } }),
    )
    expect(problems?.join("\n")).toMatch(/"preset"[\s\S]*button\.size/)
  })

  it("carries a refresh's proposed themes, so the review lists them and applies them", () => {
    // `refresh --open --set themes.forest.mode=dark --set themes.forest.primary=#2f855a`: the
    // CLI hands the page the project as it is and the proposal with the theme added.
    const project = recommendedConfig(catalogue, "ember")
    const proposal = {
      ...project,
      themes: { forest: { mode: "dark" as const, tokens: { primary: "#2f855a" } } },
    }
    const now = valuesOf(project)
    const next = valuesOf(proposal)
    if (!now.values || !next.values) throw new Error("the configurations do not open")
    expect(changesBetween(now.values, next.values)).toEqual([
      { kind: "theme", theme: "forest", from: null, to: "dark" },
      { kind: "theme-token", theme: "forest", name: "primary", from: null, to: "#2f855a" },
    ])
    expect((JSON.parse(configText(next.values)) as HokusaiConfig).themes).toEqual(
      proposal.themes,
    )
    // A project without themes keeps the file it had: no empty "themes".
    expect(JSON.parse(configText(now.values))).not.toHaveProperty("themes")
  })
})
