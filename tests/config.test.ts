// @vitest-environment node
import { describe, expect, it } from "vitest"

import {
  applyChanges,
  assertConfig,
  completeDefaults,
  configBaseUrl,
  diffResolved,
  expectedDeclarations,
  generateDefaultsModule,
  mergeProposal,
  normalizeConfig,
  parseAssignment,
  recommendedConfig,
  recommendedDefaults,
  resolveConfig,
  schemaUrl,
  stockDefaults,
  themeItem,
  themeSelector,
  themeTokens,
  tokenOverrides,
  validateConfig,
  type HokusaiConfig,
} from "../packages/cli/lib/config.js"
import pkg from "../package.json" with { type: "json" }
import { buildCatalogue, configSchema } from "../registry/catalogue.ts"
import { componentDefaults } from "../registry/defaults.ts"
import { RELEASE_BASE_URL } from "../registry/release.ts"
import {
  defaultPreset,
  ember,
  ledger,
  presets,
  sumi as sumiPreset,
} from "../tokens/presets/index.ts"
import { presetThemeItem } from "../tokens/serialize.ts"

const catalogue = buildCatalogue()
/** The versions Hokusai is built and tested on, which its items install. */
const tested: Record<string, string> = pkg.dependencies

describe("the catalogue", () => {
  it("lists every preset with its raw tokens and complete recommended defaults", () => {
    expect(catalogue.defaultPreset).toBe(defaultPreset.name)
    expect(catalogue.presets.map((preset) => preset.name)).toEqual(presets.map((each) => each.name))
    for (const preset of catalogue.presets) {
      expect(Object.keys(preset.defaults)).toEqual(Object.keys(componentDefaults))
      expect(validateConfig({ preset: preset.name, defaults: preset.defaults }, catalogue)).toEqual(
        [],
      )
    }
    const emberDefaults = catalogue.presets.find((preset) => preset.name === "ember")?.defaults
    expect(emberDefaults?.accordion).toEqual({ variant: "contained" })
    expect(emberDefaults?.button).toEqual({ size: "default" })
  })

  it("has a stock value among each prop's values, and labels every value", () => {
    for (const entry of Object.values(componentDefaults)) {
      for (const spec of Object.values(entry.props)) {
        if (spec.type === "enum") {
          expect((spec.values as readonly (string | number)[]).includes(spec.stock)).toBe(true)
          for (const value of spec.values) expect(spec.labels).toHaveProperty(String(value))
        } else {
          expect(spec.stock).toBeGreaterThanOrEqual(spec.min)
          expect(spec.stock).toBeLessThanOrEqual(spec.max)
          for (const value of spec.suggested) {
            expect(value >= spec.min && value <= spec.max).toBe(true)
          }
        }
      }
    }
  })

  it("is served beside the release's registry", () => {
    const config = RELEASE_BASE_URL.replace(/\/h$/, "/config")
    expect(config).not.toBe(RELEASE_BASE_URL)
    expect(configBaseUrl(RELEASE_BASE_URL)).toBe(config)
    expect(schemaUrl(RELEASE_BASE_URL)).toBe(`${config}/hokusai.schema.json`)
    // A project still installed through the shadcn CLI records a release's public/r template.
    const shadcn = "https://raw.githubusercontent.com/friesentius/hokusai/refs/tags/v0.2.0/public"
    expect(configBaseUrl(`${shadcn}/r/{name}.json`)).toBe(`${shadcn}/config`)
    expect(configBaseUrl(`${shadcn}/r`)).toBe(`${shadcn}/config`)
  })

  it("gives hokusai.json a schema with every token and default", () => {
    const schema = configSchema() as {
      properties: {
        preset: { enum: string[] }
        defaults: { properties: Record<string, { properties: Record<string, unknown> }> }
        tokens: { properties: { shared: { properties: Record<string, unknown> } } }
      }
    }
    expect(schema.properties.preset.enum).toEqual(presets.map((preset) => preset.name))
    expect(Object.keys(schema.properties.defaults.properties)).toEqual(
      Object.keys(componentDefaults),
    )
    expect(Object.keys(schema.properties.tokens.properties.shared.properties)).toEqual(
      catalogue.tokens.shared,
    )
  })
})

describe("a project's configuration", () => {
  it("resolves a preset alone to that preset's tokens and its recommended defaults", () => {
    for (const preset of presets) {
      const resolved = resolveConfig(recommendedConfig(catalogue, preset.name), catalogue)
      expect(resolved.light).toEqual(preset.light)
      expect(resolved.dark).toEqual(preset.dark)
      expect(resolved.shared).toEqual(preset.shared)
      for (const name of catalogue.tokens.component) {
        expect(resolved.components[name]).toBe(
          preset.components[name as keyof typeof preset.components] ?? null,
        )
      }
    }
    expect(recommendedConfig(catalogue, "ledger").defaults?.tabs).toEqual({ variant: "line" })
  })

  it("takes the preset's recommendation for every default a hand-written config leaves out", () => {
    const resolved = resolveConfig(
      { preset: "ledger", defaults: { button: { size: "lg" } } },
      catalogue,
    )
    expect(resolved.defaults.button).toEqual({ size: "lg" })
    // Ledger recommends underlined tabs (tokens/presets/ledger.ts); the stock style is the track.
    expect(resolved.defaults.tabs).toEqual({ variant: "line" })
    expect(resolveConfig({ preset: "sumi" }, catalogue).defaults.tabs).toEqual({
      variant: "default",
    })
  })

  it("writes the same stylesheet tokens a shipped preset installs", () => {
    for (const preset of presets) {
      const item = themeItem(resolveConfig({ preset: preset.name }, catalogue), catalogue)
      const shipped = presetThemeItem(preset)
      expect(item.cssVars).toEqual(shipped.cssVars)
      expect(item.css).toEqual(shipped.css)
      expect(item.dependencies).toEqual(
        shipped.dependencies.map((name) => `${name}@${tested[name]}`),
      )
      expect(item.type).toBe("registry:theme")
    }
  })

  it("records only the token values that differ from the preset, and resolves back to them", () => {
    const values = resolveConfig({ preset: "ember" }, catalogue)
    values.light.primary = "oklch(0.5 0.13 250)"
    values.shared.radius = "0.5rem"
    values.components["button-radius"] = null
    values.components["card-shadow"] = "none"
    const overrides = tokenOverrides(catalogue, "ember", values)
    expect(overrides).toEqual({
      light: { primary: "oklch(0.5 0.13 250)" },
      dark: {},
      shared: { radius: "0.5rem" },
      components: { "button-radius": null, "card-shadow": "none" },
    })
    const resolved = resolveConfig({ preset: "ember", tokens: overrides }, catalogue)
    expect(resolved).toEqual({ ...values, defaults: recommendedDefaults(catalogue, "ember") })
    expect(themeItem(resolved, catalogue).css[":root"]["--button-radius"]).toBe("initial")
  })

  it("writes every default out, in catalogue order, and normalises idempotently", () => {
    const config = normalizeConfig(
      { preset: "sumi", defaults: { tabs: { variant: "line" } }, $schema: "x" },
      catalogue,
    )
    expect(Object.keys(config)).toEqual(["$schema", "preset", "tokens", "defaults"])
    expect(Object.keys(config.defaults ?? {})).toEqual(Object.keys(componentDefaults))
    expect(config.defaults?.tabs).toEqual({ variant: "line" })
    expect(config.defaults?.button).toEqual({ size: "default" })
    expect(normalizeConfig(config, catalogue)).toEqual(config)
  })

  it("rejects anything the release cannot apply, naming each problem", () => {
    expect(validateConfig(recommendedConfig(catalogue, "sumi"), catalogue)).toEqual([])
    const problems = validateConfig(
      {
        preset: "sepia",
        colour: "blue",
        tokens: {
          light: { primary: "red; } body { display: none", "no-such-token": "1px" },
          shared: { radius: 4 },
          components: { "button-radius": null },
          print: {},
        },
        defaults: {
          button: { size: "xl", variant: "outline" },
          tooltip: { delay: 2.5 },
          toast: { limit: 0 },
          dialog: { size: "sm" },
        },
      },
      catalogue,
    )
    expect(problems).toHaveLength(11)
    expect(problems.join("\n")).toContain(`"preset" must be one of sumi, ember, ledger`)
    expect(problems.join("\n")).toContain(`Unknown key "colour"`)
    expect(problems.join("\n")).toContain(`"tokens.light.primary" must be one CSS value`)
    expect(problems.join("\n")).toContain(`"defaults.button.size" must be one of`)
    expect(problems.join("\n")).toContain(`"defaults.button.variant" is not a configurable default`)
    expect(problems.join("\n")).toContain(`"defaults.dialog" is not a configurable component`)
    for (const broken of [
      "Inter /* x",
      "Inter */",
      "oklch(0.5 0.1 250",
      "oklch(0.5 0.1 250))",
      "var(--a]",
      "'Inter, sans-serif",
      "   ",
    ]) {
      expect(
        validateConfig(
          { preset: "sumi", tokens: { shared: { "typeface-sans": broken } } },
          catalogue,
        ),
      ).toEqual([
        `"tokens.shared.typeface-sans" must be one CSS value: no ; { } < > \\ line breaks or comments, with quotes and brackets closed.`,
      ])
    }
    expect(
      validateConfig(
        {
          preset: "sumi",
          tokens: { shared: { "typeface-sans": `"Inter (Variable)", 'A [b', sans-serif` } },
        },
        catalogue,
      ),
    ).toEqual([])
    expect(() => assertConfig({ preset: "sepia" }, catalogue)).toThrow(/not a valid Hokusai/)
    expect(validateConfig([], catalogue)).toEqual(["hokusai.json must hold an object."])
  })

  it("generates a defaults module that holds every default", () => {
    const defaults = completeDefaults(catalogue, {
      button: { size: "sm" },
      "toggle-group": { size: "lg" },
      calendar: { weekStartsOn: 1 },
    })
    const module = generateDefaultsModule(defaults, catalogue)
    expect(module).toMatch(/^\/\/ Generated by Hokusai from hokusai\.json/)
    expect(module).toContain(`  button: { size: "sm" },\n`)
    expect(module).toContain(`  "toggle-group": { variant: "default", size: "lg" },\n`)
    expect(module).toContain(`  calendar: { weekStartsOn: 1 },\n`)
    expect(module.endsWith("} as const\n")).toBe(true)
    const stock = generateDefaultsModule(stockDefaults(catalogue), catalogue, { header: false })
    expect(stock.startsWith("export const defaults = {\n")).toBe(true)
  })

  it("expects the stylesheet's declarations a theme item writes", () => {
    const expected = expectedDeclarations(resolveConfig({ preset: "ledger" }, catalogue), catalogue)
    expect(expected[":root"]["--primary"]).toBe(ledger.light.primary)
    expect(expected[".dark"]["--primary"]).toBe(ledger.dark.primary)
    expect(expected[":root"]["--radius"]).toBe(ledger.shared.radius)
    expect(expected[":root"]["--sheet-width"]).toBe("initial")
    expect(expected[".dark"]["--elevation-raised"]).toBe(ledger.dark["elevation-raised"])
  })
})

describe("a change to the configuration", () => {
  const current: HokusaiConfig = recommendedConfig(catalogue, "ember")

  it("lists every token and default that changes, per mode", () => {
    const proposal = mergeProposal(
      current,
      {
        tokens: { light: { primary: "oklch(0.5 0.1 250)" } },
        defaults: { button: { size: "sm" } },
      },
      catalogue,
    )
    const changes = diffResolved(
      resolveConfig(current, catalogue),
      resolveConfig(proposal, catalogue),
      catalogue,
    )
    expect(changes).toEqual([
      {
        kind: "token",
        group: "light",
        name: "primary",
        from: ember.light.primary,
        to: "oklch(0.5 0.1 250)",
      },
      { kind: "default", component: "button", prop: "size", from: "default", to: "sm" },
    ])
  })

  it("applies only the changes chosen", () => {
    const from = resolveConfig(current, catalogue)
    const proposal = mergeProposal(
      current,
      {
        tokens: { shared: { radius: "0.25rem" } },
        defaults: { tabs: { variant: "line" }, toast: { timeout: 8000 } },
      },
      catalogue,
    )
    const changes = diffResolved(from, resolveConfig(proposal, catalogue), catalogue)
    expect(changes).toHaveLength(3)
    const chosen = changes.filter((change) => change.kind === "default")
    const applied = applyChanges(from, chosen, catalogue)
    expect(applied.tokens?.shared).toEqual({})
    expect(applied.defaults?.tabs).toEqual({ variant: "line" })
    expect(applied.defaults?.toast).toEqual({ timeout: 8000, limit: 3 })
    expect(applied.defaults?.accordion).toEqual({ variant: "contained" })
  })

  it("drops the old preset's token overrides when a proposal moves to another preset", () => {
    const tinted = mergeProposal(
      current,
      { tokens: { light: { primary: "oklch(0.5 0.1 250)" } } },
      catalogue,
    )
    const moved = mergeProposal(tinted, { preset: "ledger" }, catalogue)
    expect(moved.preset).toBe("ledger")
    expect(moved.tokens).toEqual({})
    expect(moved.defaults).toEqual(current.defaults)
    const changes = diffResolved(
      resolveConfig(tinted, catalogue),
      resolveConfig(moved, catalogue),
      catalogue,
    )
    expect(changes[0]).toEqual({ kind: "preset", from: "ember", to: "ledger" })
    const applied = applyChanges(resolveConfig(tinted, catalogue), changes, catalogue)
    expect(resolveConfig(applied, catalogue)).toEqual(resolveConfig(moved, catalogue))
  })

  it("keeps a token the proposal keeps when it moves to another preset", () => {
    const sumi = mergeProposal(
      recommendedConfig(catalogue, "sumi"),
      { tokens: { light: { primary: "red" } } },
      catalogue,
    )
    const moved = mergeProposal(
      sumi,
      { preset: "ember", tokens: { light: { primary: "red" } } },
      catalogue,
    )
    const from = resolveConfig(sumi, catalogue)
    const changes = diffResolved(from, resolveConfig(moved, catalogue), catalogue)
    const applied = applyChanges(from, changes, catalogue)
    expect(resolveConfig(applied, catalogue).light.primary).toBe("red")
    expect(resolveConfig(applied, catalogue)).toEqual(resolveConfig(moved, catalogue))

    const presetOnly = applyChanges(
      from,
      changes.filter((change) => change.kind === "preset"),
      catalogue,
    )
    expect(presetOnly.preset).toBe("ember")
    expect(resolveConfig(presetOnly, catalogue).light.background).toBe(
      resolveConfig(sumi, catalogue).light.background,
    )
    expect(resolveConfig(presetOnly, catalogue).defaults).toEqual(from.defaults)
  })

  it("reads --set for defaults and tokens", () => {
    expect(parseAssignment("button.size=sm", catalogue)).toEqual({
      defaults: { button: { size: "sm" } },
    })
    expect(parseAssignment("tooltip.delay=300", catalogue)).toEqual({
      defaults: { tooltip: { delay: 300 } },
    })
    expect(parseAssignment("calendar.weekStartsOn=1", catalogue)).toEqual({
      defaults: { calendar: { weekStartsOn: 1 } },
    })
    expect(parseAssignment("shared.radius=0.5rem", catalogue)).toEqual({
      tokens: { shared: { radius: "0.5rem" } },
    })
    expect(parseAssignment("components.button-radius=null", catalogue)).toEqual({
      tokens: { components: { "button-radius": null } },
    })
    expect(() => parseAssignment("button", catalogue)).toThrow(/--set takes/)
    for (const assignment of ["toast.timeout=", "tooltip.delay= ", "calendar.weekStartsOn=one"]) {
      const proposal = parseAssignment(assignment, catalogue)
      const config = mergeProposal(recommendedConfig(catalogue, "sumi"), proposal, catalogue)
      const [problem] = validateConfig(config, catalogue)
      expect(problem).toContain(JSON.stringify(assignment.split("=")[1]))
    }
  })
})

describe("named themes", () => {
  const base: HokusaiConfig = recommendedConfig(catalogue, "sumi")
  const themed: HokusaiConfig = {
    ...base,
    themes: {
      // Written out of token order, as a person might.
      "nord-light": { mode: "light", tokens: { ring: "#5e81ac", primary: "#5e81ac" } },
      "tokyo-night": { mode: "dark", tokens: { background: "#1a1b26" } },
      plain: { mode: "dark" },
    },
  }
  const perMode = [...catalogue.tokens.color, ...catalogue.tokens.elevation]

  it("accepts a theme on either mode, setting any colour or shadow", () => {
    expect(validateConfig(themed, catalogue)).toEqual([])
    expect(
      validateConfig(
        { ...base, themes: { a1: { mode: "light", tokens: { "elevation-raised": "none" } } } },
        catalogue,
      ),
    ).toEqual([])
  })

  it("rejects a theme the stylesheet cannot hold, naming each problem", () => {
    const problems = validateConfig(
      {
        ...base,
        themes: {
          Nord: { mode: "light" },
          "2tone": { mode: "light" },
          nomode: { tokens: {} },
          sepia: { mode: "sepia", label: "Sepia" },
          shared: { mode: "light", tokens: { radius: "1rem", primary: "red; color: blue" } },
          list: [],
        },
      },
      catalogue,
    )
    expect(problems).toEqual([
      expect.stringContaining('"themes.Nord": a theme\'s name is the value data-theme takes'),
      expect.stringContaining('"themes.2tone": a theme\'s name'),
      expect.stringContaining('"themes.nomode.mode" must be "light" or "dark"'),
      'Unknown key "themes.sepia.label". A theme holds mode and tokens.',
      expect.stringContaining(
        '"themes.sepia.mode" must be "light" or "dark", the mode whose tokens the theme starts from, not "sepia"',
      ),
      expect.stringContaining('Unknown token "themes.shared.tokens.radius"'),
      expect.stringContaining('"themes.shared.tokens.primary" must be one CSS value'),
      expect.stringContaining('"themes.list" must be an object'),
    ])
    expect(validateConfig({ ...base, themes: [] }, catalogue)).toEqual([
      '"themes" must be an object of named themes.',
    ])
    expect(validateConfig({ ...base, theme: {} }, catalogue)).toEqual([
      'Unknown key "theme". hokusai.json holds $schema, preset, tokens, themes and defaults.',
    ])
  })

  it("keeps each theme as it is written, in token order, and writes none for a project without", () => {
    const normal = normalizeConfig(themed, catalogue)
    expect(Object.keys(normal)).toEqual(["preset", "tokens", "themes", "defaults"])
    expect(normal.themes).toEqual({
      "nord-light": { mode: "light", tokens: { primary: "#5e81ac", ring: "#5e81ac" } },
      "tokyo-night": { mode: "dark", tokens: { background: "#1a1b26" } },
      plain: { mode: "dark", tokens: {} },
    })
    expect(Object.keys(normal.themes?.["nord-light"]?.tokens ?? {})).toEqual(["primary", "ring"])
    expect(normalizeConfig(normal, catalogue)).toEqual(normal)
    // A value equal to its mode's stays: the theme keeps it when the mode's changes.
    const pinned = normalizeConfig(
      {
        ...base,
        themes: { same: { mode: "light", tokens: { primary: sumiPreset.light.primary } } },
      },
      catalogue,
    )
    expect(pinned.themes?.same?.tokens).toEqual({ primary: sumiPreset.light.primary })
    expect(normalizeConfig(base, catalogue)).not.toHaveProperty("themes")
  })

  it("resolves a theme to its mode's colours and shadows with its own over them", () => {
    const resolved = resolveConfig(themed, catalogue)
    const nord = themeTokens(resolved, "nord-light", catalogue)
    expect(Object.keys(nord)).toEqual(perMode)
    expect(nord.primary).toBe("#5e81ac")
    expect(nord.background).toBe(sumiPreset.light.background)
    const tokyo = themeTokens(resolved, "tokyo-night", catalogue)
    expect(tokyo.background).toBe("#1a1b26")
    expect(tokyo.primary).toBe(sumiPreset.dark.primary)
    expect(tokyo["elevation-raised"]).toBe(sumiPreset.dark["elevation-raised"])
    // A mode's own override reaches the themes that leave the token to it.
    const tinted = resolveConfig(
      { ...themed, tokens: { light: { background: "oklch(0.99 0 0)" } } },
      catalogue,
    )
    expect(themeTokens(tinted, "nord-light", catalogue).background).toBe("oklch(0.99 0 0)")
  })

  it("writes a block per theme after :root and .dark, with every colour and shadow", () => {
    const resolved = resolveConfig(themed, catalogue)
    const item = themeItem(resolved, catalogue)
    expect(Object.keys(item.css).filter((key) => !key.startsWith("@import"))).toEqual([
      ":root",
      ".dark",
      '[data-theme="nord-light"]',
      '[data-theme="tokyo-night"]',
      '[data-theme="plain"]',
    ])
    const expected = expectedDeclarations(resolved, catalogue)
    const plain = expected[themeSelector("plain")]
    expect(Object.keys(plain ?? {})).toEqual(perMode.map((name) => `--${name}`))
    for (const name of perMode) {
      expect(plain?.[`--${name}`], name).toBe(expected[".dark"][`--${name}`])
    }
    expect(expected[themeSelector("nord-light")]?.["--ring"]).toBe("#5e81ac")
    // Shared and component tokens stay on :root: a theme sets none.
    expect(plain).not.toHaveProperty("--radius")
  })

  it("writes a project without themes as it did before", () => {
    for (const preset of presets) {
      const item = themeItem(
        resolveConfig(recommendedConfig(catalogue, preset.name), catalogue),
        catalogue,
      )
      expect(Object.keys(item.css).filter((key) => !key.startsWith("@import"))).toEqual([
        ":root",
        ".dark",
      ])
    }
  })

  it("lists a theme added, moved to the other mode, changed and removed, and applies each", () => {
    const from = resolveConfig(themed, catalogue)
    const next = mergeProposal(
      themed,
      {
        themes: {
          "nord-light": { tokens: { ring: null, accent: "#88c0d0" } },
          "tokyo-night": null,
          plain: { mode: "light" },
          ocean: { mode: "dark", tokens: { primary: "#0af" } },
        },
      } as unknown as Partial<HokusaiConfig>,
      catalogue,
    )
    expect(validateConfig(next, catalogue)).toEqual([])
    const to = resolveConfig(next, catalogue)
    const changes = diffResolved(from, to, catalogue)
    expect(changes).toEqual([
      { kind: "theme-token", theme: "nord-light", name: "accent", from: null, to: "#88c0d0" },
      { kind: "theme-token", theme: "nord-light", name: "ring", from: "#5e81ac", to: null },
      { kind: "theme", theme: "tokyo-night", from: "dark", to: null },
      { kind: "theme", theme: "plain", from: "dark", to: "light" },
      { kind: "theme", theme: "ocean", from: null, to: "dark" },
      { kind: "theme-token", theme: "ocean", name: "primary", from: null, to: "#0af" },
    ])
    expect(resolveConfig(applyChanges(from, changes, catalogue), catalogue)).toEqual(to)
    // Keeping the removal keeps the theme as it was.
    const kept = applyChanges(
      from,
      changes.filter((change) => change.kind !== "theme" || change.to !== null),
      catalogue,
    )
    expect(kept.themes?.["tokyo-night"]).toEqual(themed.themes?.["tokyo-night"])
  })

  it("keeps the project's themes through a change of preset, and through a whole proposal that names none", () => {
    const moved = mergeProposal(themed, { preset: "ember" }, catalogue)
    expect(moved.themes).toEqual(themed.themes)
    const whole = mergeProposal(themed, recommendedConfig(catalogue, "ledger"), catalogue)
    expect(whole.preset).toBe("ledger")
    expect(whole.themes).toEqual(themed.themes)
    const replaced = mergeProposal(
      themed,
      { ...recommendedConfig(catalogue, "ledger"), themes: { only: { mode: "light" } } },
      catalogue,
    )
    expect(replaced.themes).toEqual({ only: { mode: "light" } })
  })

  it("reads --set for a theme's mode and tokens, and for taking one out", () => {
    expect(parseAssignment("themes.ocean.mode=dark", catalogue)).toEqual({
      themes: { ocean: { mode: "dark" } },
    })
    expect(parseAssignment("themes.ocean.primary=oklch(0.6 0.15 230)", catalogue)).toEqual({
      themes: { ocean: { tokens: { primary: "oklch(0.6 0.15 230)" } } },
    })
    expect(parseAssignment("themes.ocean.primary=", catalogue)).toEqual({
      themes: { ocean: { tokens: { primary: null } } },
    })
    expect(parseAssignment("themes.ocean=null", catalogue)).toEqual({ themes: { ocean: null } })
    expect(() => parseAssignment("themes.ocean=dark", catalogue)).toThrow(
      /themes\.ocean\.mode=<light\|dark>/,
    )
    // A new theme needs its mode.
    const tokenOnly = mergeProposal(
      base,
      parseAssignment("themes.ocean.primary=#0af", catalogue),
      catalogue,
    )
    expect(validateConfig(tokenOnly, catalogue)).toEqual([
      expect.stringContaining('"themes.ocean.mode" must be "light" or "dark"'),
    ])
  })

  it("is in hokusai.json's schema, with the tokens a mode sets", () => {
    const schema = configSchema() as {
      properties: {
        themes: {
          propertyNames: { pattern: string }
          additionalProperties: {
            required: string[]
            properties: {
              mode: { enum: string[] }
              tokens: { properties: Record<string, unknown> }
            }
          }
        }
      }
    }
    const theme = schema.properties.themes.additionalProperties
    expect(theme.required).toEqual(["mode"])
    expect(theme.properties.mode.enum).toEqual(["light", "dark"])
    expect(Object.keys(theme.properties.tokens.properties)).toEqual(perMode)
    const pattern = new RegExp(schema.properties.themes.propertyNames.pattern)
    expect(["nord-light", "a", "tokyo-night-2"].every((name) => pattern.test(name))).toBe(true)
    expect(["Nord", "2tone", "a_b", ""].some((name) => pattern.test(name))).toBe(false)
  })
})
