/**
 * The project configuration contract: `hokusai.json`, the design system's source of truth in a
 * project. It holds a preset, the token values that differ from it, and every project default
 * (the style and behaviour props a project sets once). The stylesheet's token blocks and the
 * defaults module, `@/lib/hokusai-defaults`, are generated from it.
 *
 * Plain JavaScript with no Node.js imports: the CLI, the visual setup in the browser and the
 * repo's TypeScript all run the same resolve, diff and generate. What a release offers (its
 * presets, tokens and catalogue of defaults) comes in as its `catalogue.json`.
 */

/**
 * @typedef {"light" | "dark"} Mode
 * @typedef {Record<string, Record<string, string | number>>} Defaults
 * @typedef {{
 *   light?: Record<string, string>,
 *   dark?: Record<string, string>,
 *   shared?: Record<string, string>,
 *   components?: Record<string, string | null>,
 * }} TokenOverrides
 * @typedef {{ mode: Mode, tokens?: Record<string, string> }} ThemeConfig A named theme: the mode
 *   whose colours and shadows it starts from, and the ones it sets apart from them.
 * @typedef {{
 *   $schema?: string,
 *   preset: string,
 *   tokens?: TokenOverrides,
 *   themes?: Record<string, ThemeConfig>,
 *   defaults?: Defaults,
 * }} HokusaiConfig
 * @typedef {{
 *   type: "enum",
 *   label: string,
 *   description: string,
 *   values: readonly (string | number)[],
 *   labels: Readonly<Record<string, string>>,
 *   stock: string | number,
 *   elements: readonly string[],
 *   semantic?: readonly string[],
 * } | {
 *   type: "integer",
 *   label: string,
 *   description: string,
 *   min: number,
 *   max: number,
 *   unit?: string,
 *   suggested: readonly number[],
 *   stock: number,
 *   elements: readonly string[],
 * }} DefaultProp
 * @typedef {{
 *   name: string,
 *   label: string,
 *   description: string,
 *   light: Record<string, string>,
 *   dark: Record<string, string>,
 *   shared: Record<string, string>,
 *   components: Record<string, string>,
 *   defaults: Defaults,
 * }} CataloguePreset
 * @typedef {{
 *   label: string,
 *   role: string,
 *   stack: string,
 *   package?: string,
 *   version?: string,
 *   imports?: readonly string[],
 * }} CatalogueFont
 * @typedef {{
 *   name: string,
 *   group: string,
 *   kind: string,
 *   perMode: boolean,
 *   description: string,
 *   fallback?: string,
 *   elements?: readonly string[],
 * }} CatalogueToken
 * @typedef {{
 *   version: string,
 *   defaultPreset: string,
 *   tokens: {
 *     color: readonly string[],
 *     elevation: readonly string[],
 *     shared: readonly string[],
 *     component: readonly string[],
 *   },
 *   tokenInfo: readonly CatalogueToken[],
 *   fonts: readonly CatalogueFont[],
 *   presets: readonly CataloguePreset[],
 *   components: Readonly<Record<string, { label: string, props: Readonly<Record<string, DefaultProp>> }>>,
 *   contrast?: {
 *     text: readonly (readonly [string, string])[],
 *     ui: readonly (readonly [string, string])[],
 *   },
 * }} Catalogue
 * @typedef {{
 *   preset: string,
 *   light: Record<string, string>,
 *   dark: Record<string, string>,
 *   shared: Record<string, string>,
 *   components: Record<string, string | null>,
 *   themes: Record<string, { mode: Mode, tokens: Record<string, string> }>,
 *   defaults: Defaults,
 * }} Resolved
 * @typedef {{ kind: "token", group: "light" | "dark" | "shared" | "components", name: string, from: string | null, to: string | null }} TokenChange
 * @typedef {{ kind: "default", component: string, prop: string, from: string | number, to: string | number }} DefaultChange
 * @typedef {{ kind: "preset", from: string, to: string }} PresetChange
 * @typedef {{ kind: "theme", theme: string, from: Mode | null, to: Mode | null }} ThemeChange A theme
 *   added (from null), removed (to null), or moved to start from the other mode.
 * @typedef {{ kind: "theme-token", theme: string, name: string, from: string | null, to: string | null }} ThemeTokenChange
 *   A value a theme sets apart from its mode; null leaves the token to the mode.
 * @typedef {PresetChange | TokenChange | ThemeChange | ThemeTokenChange | DefaultChange} Change
 */

/** The configuration file, at the project root beside components.json. */
export const CONFIG_FILE = "hokusai.json"

/** The import path of the generated defaults module, under the project's `lib` alias. */
export const DEFAULTS_MODULE = "hokusai-defaults"

/** The groups of `tokens` in hokusai.json. */
export const TOKEN_GROUPS = /** @type {const} */ (["light", "dark", "shared", "components"])

/** The longest token value accepted: generous for a layered shadow or a font stack. */
const MAX_VALUE = 400

/** The attribute that switches a subtree, or the whole page, to a named theme. */
export const THEME_ATTRIBUTE = "data-theme"

/** A theme's name: what the attribute holds, safe in a selector unquoted. */
const THEME_NAME = /^[a-z][a-z0-9-]{0,63}$/

/**
 * The selector of a named theme's token block in the stylesheet.
 * @param {string} name
 */
export function themeSelector(name) {
  return `[${THEME_ATTRIBUTE}="${name}"]`
}

/**
 * The theme a stylesheet selector is the token block of, written in any of the ways CSS allows
 * (quoted either way or not at all), or undefined.
 * @param {string} selector
 */
export function themeOfSelector(selector) {
  const match = /^\[\s*data-theme\s*=\s*(["']?)([a-z][a-z0-9-]*)\1\s*\]$/.exec(selector.trim())
  return match?.[2]
}

/**
 * Where a release's configuration files are served: beside its registry, in `public/config`.
 * @param {string} registry The release's registry: the `public/h` base hokusai-lock.json records,
 *   or, for a project still installed through the shadcn CLI, the `public/r` URL template its
 *   components.json records.
 */
export function configBaseUrl(registry) {
  return registry.replace(/\/[hr](?:\/\{name\}\.json)?\/?$/, "/config")
}

/**
 * The `$schema` a project's hokusai.json points at, for its release.
 * @param {string} registry
 */
export function schemaUrl(registry) {
  return `${configBaseUrl(registry)}/hokusai.schema.json`
}

/**
 * The shipped preset of this name.
 * @param {Catalogue} catalogue
 * @param {string} name
 */
export function presetOf(catalogue, name) {
  const preset = catalogue.presets.find((each) => each.name === name)
  if (!preset) {
    throw new ConfigError(
      `Unknown preset: ${name}. This release has ${catalogue.presets.map((each) => each.name).join(", ")}.`,
    )
  }
  return preset
}

/** A configuration that cannot be used, with every reason. */
export class ConfigError extends Error {
  /**
   * @param {string} message
   * @param {string[]} [problems]
   */
  constructor(message, problems = []) {
    super(
      problems.length ? `${message}\n${problems.map((each) => `  - ${each}`).join("\n")}` : message,
    )
    this.problems = problems
  }
}

/**
 * Every default at the value the components ship with.
 * @param {Catalogue} catalogue
 * @returns {Defaults}
 */
export function stockDefaults(catalogue) {
  /** @type {Defaults} */
  const out = {}
  for (const [component, entry] of Object.entries(catalogue.components)) {
    out[component] = {}
    for (const [prop, spec] of Object.entries(entry.props)) {
      ;/** @type {Record<string, string | number>} */ (out[component])[prop] = spec.stock
    }
  }
  return out
}

/**
 * The defaults a preset recommends: its own picks over the stock values, complete.
 * @param {Catalogue} catalogue
 * @param {string} presetName
 * @returns {Defaults}
 */
export function recommendedDefaults(catalogue, presetName) {
  return completeDefaults(catalogue, presetOf(catalogue, presetName).defaults)
}

/**
 * Every catalogued default: the given ones, and the stock value for the rest, in catalogue order.
 * @param {Catalogue} catalogue
 * @param {Defaults | undefined} defaults
 * @returns {Defaults}
 */
export function completeDefaults(catalogue, defaults) {
  /** @type {Defaults} */
  const out = {}
  for (const [component, entry] of Object.entries(catalogue.components)) {
    /** @type {Record<string, string | number>} */
    const props = {}
    for (const [prop, spec] of Object.entries(entry.props)) {
      props[prop] = defaults?.[component]?.[prop] ?? spec.stock
    }
    out[component] = props
  }
  return out
}

/**
 * A new project's configuration on a preset, taking its recommended defaults.
 * @param {Catalogue} catalogue
 * @param {string} presetName
 * @param {string} [schema] The `$schema` URL to record.
 * @returns {HokusaiConfig}
 */
export function recommendedConfig(catalogue, presetName, schema) {
  return normalizeConfig(
    {
      ...(schema ? { $schema: schema } : {}),
      preset: presetOf(catalogue, presetName).name,
      defaults: recommendedDefaults(catalogue, presetName),
    },
    catalogue,
  )
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/**
 * Which token group a token belongs to in hokusai.json.
 * @param {Catalogue} catalogue
 */
function tokenGroups(catalogue) {
  const perMode = new Set([...catalogue.tokens.color, ...catalogue.tokens.elevation])
  return {
    light: perMode,
    dark: perMode,
    shared: new Set(catalogue.tokens.shared),
    components: new Set(catalogue.tokens.component),
  }
}

/**
 * A token value that can go in a stylesheet as it is: a single declaration value, with no
 * comment and with its quotes and brackets closed.
 * @param {string} value
 */
function safeValue(value) {
  if (value.trim() === "" || value.length > MAX_VALUE) return false
  if (/[;{}<>\\\n\r]|\/\*|\*\//.test(value)) return false
  /** @type {string[]} */
  const open = []
  /** @type {string | null} */
  let quote = null
  for (const char of value) {
    if (quote) {
      if (char === quote) quote = null
    } else if (char === '"' || char === "'") quote = char
    else if (char === "(" || char === "[") open.push(char === "(" ? ")" : "]")
    else if ((char === ")" || char === "]") && open.pop() !== char) return false
  }
  return quote === null && open.length === 0
}

/**
 * Every reason a value is not a valid hokusai.json for the release, or none.
 * @param {unknown} config
 * @param {Catalogue} catalogue
 * @returns {string[]}
 */
export function validateConfig(config, catalogue) {
  /** @type {string[]} */
  const problems = []
  if (!isObject(config)) return ["hokusai.json must hold an object."]
  for (const key of Object.keys(config)) {
    if (!["$schema", "preset", "tokens", "themes", "defaults"].includes(key)) {
      problems.push(
        `Unknown key "${key}". hokusai.json holds $schema, preset, tokens, themes and defaults.`,
      )
    }
  }
  if (config.$schema !== undefined && typeof config.$schema !== "string") {
    problems.push(`"$schema" must be a URL.`)
  }
  const presets = catalogue.presets.map((each) => each.name)
  if (typeof config.preset !== "string" || !presets.includes(config.preset)) {
    problems.push(
      `"preset" must be one of ${presets.join(", ")}${config.preset === undefined ? "" : `, not ${JSON.stringify(config.preset)}`}.`,
    )
  }

  if (config.tokens !== undefined) {
    if (!isObject(config.tokens)) {
      problems.push(`"tokens" must be an object of light, dark, shared and components.`)
    } else {
      const groups = tokenGroups(catalogue)
      for (const [group, values] of Object.entries(config.tokens)) {
        const known = groups[/** @type {keyof typeof groups} */ (group)]
        if (!known) {
          problems.push(
            `Unknown token group "tokens.${group}": use light, dark, shared or components.`,
          )
          continue
        }
        if (!isObject(values)) {
          problems.push(`"tokens.${group}" must be an object of token values.`)
          continue
        }
        for (const [name, value] of Object.entries(values)) {
          const where = `tokens.${group}.${name}`
          if (!known.has(name)) {
            problems.push(`Unknown token "${where}".`)
          } else if (value === null && group === "components") {
            // null unsets a component token the preset sets: the component uses its fallback.
          } else if (typeof value !== "string" || !safeValue(value)) {
            problems.push(
              `"${where}" must be one CSS value: no ; { } < > \\ line breaks or comments, with quotes and brackets closed${group === "components" ? ", or null to unset it" : ""}.`,
            )
          }
        }
      }
    }
  }

  if (config.themes !== undefined) problems.push(...validateThemes(config.themes, catalogue))

  if (config.defaults !== undefined) {
    if (!isObject(config.defaults)) {
      problems.push(`"defaults" must be an object of components.`)
    } else {
      for (const [component, props] of Object.entries(config.defaults)) {
        const entry = catalogue.components[component]
        if (!entry) {
          problems.push(
            `"defaults.${component}" is not a configurable component. Configurable: ${Object.keys(catalogue.components).join(", ")}.`,
          )
          continue
        }
        if (!isObject(props)) {
          problems.push(`"defaults.${component}" must be an object of props.`)
          continue
        }
        for (const [prop, value] of Object.entries(props)) {
          const spec = entry.props[prop]
          const where = `defaults.${component}.${prop}`
          if (!spec) {
            problems.push(
              `"${where}" is not a configurable default. ${entry.label} has ${Object.keys(entry.props).join(", ")}.`,
            )
          } else if (spec.type === "enum") {
            if (!spec.values.some((allowed) => allowed === value)) {
              problems.push(
                `"${where}" must be one of ${spec.values.map((each) => JSON.stringify(each)).join(", ")}, not ${JSON.stringify(value)}.`,
              )
            }
          } else if (
            typeof value !== "number" ||
            !Number.isInteger(value) ||
            value < spec.min ||
            value > spec.max
          ) {
            problems.push(
              `"${where}" must be a whole number from ${spec.min} to ${spec.max}, not ${JSON.stringify(value)}.`,
            )
          }
        }
      }
    }
  }
  return problems
}

/**
 * Every reason a value is not valid as hokusai.json's `themes`, or none.
 * @param {unknown} themes
 * @param {Catalogue} catalogue
 * @returns {string[]}
 */
function validateThemes(themes, catalogue) {
  if (!isObject(themes)) return [`"themes" must be an object of named themes.`]
  /** @type {string[]} */
  const problems = []
  const perMode = tokenGroups(catalogue).light
  for (const [name, theme] of Object.entries(themes)) {
    const where = `themes.${name}`
    if (!THEME_NAME.test(name)) {
      problems.push(
        `"${where}": a theme's name is the value ${THEME_ATTRIBUTE} takes, so it is lowercase letters, digits and hyphens, starting with a letter, up to 64 characters.`,
      )
    }
    if (!isObject(theme)) {
      problems.push(`"${where}" must be an object: the mode it starts from, and its tokens.`)
      continue
    }
    for (const key of Object.keys(theme)) {
      if (key !== "mode" && key !== "tokens") {
        problems.push(`Unknown key "${where}.${key}". A theme holds mode and tokens.`)
      }
    }
    if (theme.mode !== "light" && theme.mode !== "dark") {
      problems.push(
        `"${where}.mode" must be "light" or "dark", the mode whose tokens the theme starts from${theme.mode === undefined ? "" : `, not ${JSON.stringify(theme.mode)}`}.`,
      )
    }
    if (theme.tokens === undefined) continue
    if (!isObject(theme.tokens)) {
      problems.push(`"${where}.tokens" must be an object of token values.`)
      continue
    }
    for (const [token, value] of Object.entries(theme.tokens)) {
      if (!perMode.has(token)) {
        problems.push(
          `Unknown token "${where}.tokens.${token}". A theme sets the colours and shadows a mode sets.`,
        )
      } else if (typeof value !== "string" || !safeValue(value)) {
        problems.push(
          `"${where}.tokens.${token}" must be one CSS value: no ; { } < > \\ line breaks or comments, with quotes and brackets closed.`,
        )
      }
    }
  }
  return problems
}

/**
 * Throws a ConfigError naming every problem, unless the value is a valid hokusai.json.
 * @param {unknown} config
 * @param {Catalogue} catalogue
 * @param {string} [source] Where it came from, for the message.
 * @returns {HokusaiConfig}
 */
export function assertConfig(config, catalogue, source = "hokusai.json") {
  const problems = validateConfig(config, catalogue)
  if (problems.length) {
    throw new ConfigError(`${source} is not a valid Hokusai configuration:`, problems)
  }
  return /** @type {HokusaiConfig} */ (config)
}

/**
 * Every token value and default a configuration sets, with the preset's own values for the rest:
 * its tokens, and the defaults it recommends for any hokusai.json leaves out.
 * @param {HokusaiConfig} config
 * @param {Catalogue} catalogue
 * @returns {Resolved}
 */
export function resolveConfig(config, catalogue) {
  const preset = presetOf(catalogue, config.preset)
  const tokens = config.tokens ?? {}
  /** @type {Record<string, string | null>} */
  const components = {}
  for (const name of catalogue.tokens.component) {
    const override = tokens.components?.[name]
    components[name] = override === undefined ? (preset.components[name] ?? null) : override
  }
  return {
    preset: preset.name,
    light: { ...preset.light, ...tokens.light },
    dark: { ...preset.dark, ...tokens.dark },
    shared: { ...preset.shared, ...tokens.shared },
    components,
    themes: resolveThemes(config.themes, catalogue),
    defaults: completeDefaults(catalogue, mergeDefaults(preset.defaults, config.defaults)),
  }
}

/**
 * A configuration's themes as it sets them, in its order, each one's tokens in token order.
 * @param {HokusaiConfig["themes"]} themes
 * @param {Catalogue} catalogue
 * @returns {Resolved["themes"]}
 */
function resolveThemes(themes, catalogue) {
  /** @type {Resolved["themes"]} */
  const out = {}
  for (const [name, theme] of Object.entries(themes ?? {})) {
    /** @type {Record<string, string>} */
    const tokens = {}
    for (const token of [...catalogue.tokens.color, ...catalogue.tokens.elevation]) {
      const value = theme.tokens?.[token]
      if (value !== undefined) tokens[token] = value
    }
    out[name] = { mode: theme.mode, tokens }
  }
  return out
}

/**
 * Every colour and shadow a named theme resolves to: the ones it sets, and its mode's for the
 * rest.
 * @param {Resolved} resolved
 * @param {string} name
 * @param {Catalogue} catalogue
 * @returns {Record<string, string>}
 */
export function themeTokens(resolved, name, catalogue) {
  const theme = resolved.themes[name]
  if (!theme) throw new ConfigError(`hokusai.json has no theme ${name}.`)
  /** @type {Record<string, string>} */
  const out = {}
  for (const token of [...catalogue.tokens.color, ...catalogue.tokens.elevation]) {
    out[token] = theme.tokens[token] ?? resolved[theme.mode][token] ?? ""
  }
  return out
}

/**
 * Defaults with others laid over them, prop by prop.
 * @param {Defaults | undefined} base
 * @param {Defaults | undefined} over
 * @returns {Defaults}
 */
function mergeDefaults(base, over) {
  /** @type {Defaults} */
  const out = structuredClone(base ?? {})
  for (const [component, props] of Object.entries(over ?? {})) {
    out[component] = { ...out[component], ...props }
  }
  return out
}

/**
 * The token values that differ from a preset's, as hokusai.json records them: the smallest
 * overrides that resolve to `values`.
 * @param {Catalogue} catalogue
 * @param {string} presetName
 * @param {{ light: Record<string, string>, dark: Record<string, string>, shared: Record<string, string>, components: Record<string, string | null | undefined> }} values
 * @returns {Required<TokenOverrides>}
 */
export function tokenOverrides(catalogue, presetName, values) {
  const preset = presetOf(catalogue, presetName)
  /** @type {Required<TokenOverrides>} */
  const out = { light: {}, dark: {}, shared: {}, components: {} }
  for (const mode of /** @type {const} */ (["light", "dark"])) {
    for (const name of [...catalogue.tokens.color, ...catalogue.tokens.elevation]) {
      const value = values[mode][name]
      if (value !== undefined && value !== preset[mode][name]) out[mode][name] = value
    }
  }
  for (const name of catalogue.tokens.shared) {
    const value = values.shared[name]
    if (value !== undefined && value !== preset.shared[name]) out.shared[name] = value
  }
  for (const name of catalogue.tokens.component) {
    const raw = values.components[name]
    const value = raw === undefined || raw === "" ? null : raw
    if (value !== (preset.components[name] ?? null)) out.components[name] = value
  }
  return out
}

/**
 * The configuration in its canonical form, as the CLI writes it: keys in a fixed order, token
 * overrides in token order, each theme's tokens in token order, and every catalogued default
 * written out.
 * @param {HokusaiConfig} config
 * @param {Catalogue} catalogue
 * @returns {HokusaiConfig}
 */
export function normalizeConfig(config, catalogue) {
  const resolved = resolveConfig(config, catalogue)
  return {
    ...(config.$schema ? { $schema: config.$schema } : {}),
    preset: resolved.preset,
    tokens: tokenOverrides(catalogue, resolved.preset, resolved),
    // A project without themes keeps the file it had: no empty "themes".
    ...(Object.keys(resolved.themes).length ? { themes: resolved.themes } : {}),
    defaults: resolved.defaults,
  }
}

/**
 * hokusai.json's text: two-space JSON ending in a newline.
 * @param {HokusaiConfig} config
 */
export function formatConfig(config) {
  return `${JSON.stringify(config, null, 2)}\n`
}

/**
 * A token value as a stylesheet holds it, for comparing: whitespace collapsed, so a stylesheet
 * a formatter rewrote still matches.
 * @param {string} value
 */
export function sameValue(value) {
  return value
    .replace(/\s+/g, " ")
    .replace(/\s*([(),/])\s*/g, "$1")
    .trim()
}

/**
 * @typedef {{ ":root": Record<string, string>, ".dark": Record<string, string> }} Declarations
 */

/**
 * Copies the string values of an object into a set of declarations.
 * @param {Record<string, string>} target
 * @param {unknown} values
 * @param {boolean} prefix Whether the names lack the leading `--`, as a theme item's cssVars do.
 */
function takeDeclarations(target, values, prefix) {
  if (!isObject(values)) return
  for (const [name, value] of Object.entries(values)) {
    if (typeof value === "string") target[prefix ? `--${name}` : name] = value
  }
}

/**
 * Whether two token values are the same, however each is written; null is unset.
 * @param {string | null | undefined} a
 * @param {string | null | undefined} b
 */
function sameToken(a, b) {
  if (a == null || b == null) return (a ?? null) === (b ?? null)
  return sameValue(a) === sameValue(b)
}

/**
 * The custom properties a `registry:theme` item (a shipped or exported preset) declares, as
 * the stylesheet holds them once it is installed.
 * @param {any} item
 * @returns {Declarations}
 */
export function themeItemDeclarations(item) {
  /** @type {Declarations} */
  const out = { ":root": {}, ".dark": {} }
  takeDeclarations(out[":root"], item?.cssVars?.light, true)
  takeDeclarations(out[".dark"], item?.cssVars?.dark, true)
  takeDeclarations(out[":root"], item?.css?.[":root"], false)
  takeDeclarations(out[".dark"], item?.css?.[".dark"], false)
  return out
}

/**
 * The configuration whose tokens are these declarations: the preset that shares the most
 * values with them (the release's default preset on a tie), and every other value as an
 * override. A colour or shared token they leave out keeps the preset's value; a component
 * token they leave out or set to `initial` is unset. So an untouched install of any preset
 * comes back as that preset with no overrides.
 * @param {Catalogue} catalogue
 * @param {Declarations} declarations
 * @param {Defaults} defaults
 * @returns {{ config: HokusaiConfig, missing: string[] }} `missing` names the colour and shared
 *   tokens the declarations leave out.
 */
export function configFromDeclarations(catalogue, declarations, defaults) {
  /** @type {{ light: Record<string, string>, dark: Record<string, string>, shared: Record<string, string>, components: Record<string, string | null> }} */
  const read = { light: {}, dark: {}, shared: {}, components: {} }
  /** @type {string[]} */
  const missing = []
  const root = declarations[":root"]
  const dark = declarations[".dark"]
  for (const name of [...catalogue.tokens.color, ...catalogue.tokens.elevation]) {
    const light = root[`--${name}`]
    const night = dark[`--${name}`]
    if (light === undefined) missing.push(`:root --${name}`)
    else read.light[name] = light.trim()
    if (night === undefined) missing.push(`.dark --${name}`)
    else read.dark[name] = night.trim()
  }
  for (const name of catalogue.tokens.shared) {
    const value = root[`--${name}`]
    if (value === undefined) missing.push(`:root --${name}`)
    else read.shared[name] = value.trim()
  }
  for (const name of catalogue.tokens.component) {
    const value = root[`--${name}`]?.trim()
    read.components[name] =
      value === undefined || value === "" || value === "initial" ? null : value
  }

  const score = (/** @type {CataloguePreset} */ preset) => {
    let count = 0
    for (const mode of /** @type {const} */ (["light", "dark"])) {
      for (const [name, value] of Object.entries(read[mode]))
        if (sameToken(value, preset[mode][name])) count++
    }
    for (const [name, value] of Object.entries(read.shared))
      if (sameToken(value, preset.shared[name])) count++
    for (const [name, value] of Object.entries(read.components)) {
      if (sameToken(value, preset.components[name])) count++
    }
    return count
  }
  const ranked = catalogue.presets.toSorted(
    (a, b) =>
      score(b) - score(a) ||
      Number(b.name === catalogue.defaultPreset) - Number(a.name === catalogue.defaultPreset),
  )
  const preset = /** @type {CataloguePreset} */ (ranked[0])

  // Values equal to the preset's but written differently are the preset's.
  /** @type {Required<TokenOverrides>} */
  const tokens = { light: {}, dark: {}, shared: {}, components: {} }
  for (const mode of /** @type {const} */ (["light", "dark"])) {
    for (const [name, value] of Object.entries(read[mode])) {
      if (!sameToken(value, preset[mode][name])) tokens[mode][name] = value
    }
  }
  for (const [name, value] of Object.entries(read.shared)) {
    if (!sameToken(value, preset.shared[name])) tokens.shared[name] = value
  }
  for (const [name, value] of Object.entries(read.components)) {
    if (!sameToken(value, preset.components[name])) tokens.components[name] = value
  }
  return {
    config: { preset: preset.name, tokens, defaults: completeDefaults(catalogue, defaults) },
    missing,
  }
}

/**
 * Every change from one resolved configuration to another: the preset, each token value (per
 * mode where it has one), each theme and the values it sets, and each default.
 * @param {Resolved} from
 * @param {Resolved} to
 * @param {Catalogue} catalogue
 * @returns {Change[]}
 */
export function diffResolved(from, to, catalogue) {
  /** @type {Change[]} */
  const changes = []
  if (from.preset !== to.preset) changes.push({ kind: "preset", from: from.preset, to: to.preset })
  for (const group of /** @type {const} */ (["light", "dark"])) {
    for (const name of [...catalogue.tokens.color, ...catalogue.tokens.elevation]) {
      const before = from[group][name] ?? null
      const after = to[group][name] ?? null
      if (before !== after) changes.push({ kind: "token", group, name, from: before, to: after })
    }
  }
  for (const name of catalogue.tokens.shared) {
    const before = from.shared[name] ?? null
    const after = to.shared[name] ?? null
    if (before !== after)
      changes.push({ kind: "token", group: "shared", name, from: before, to: after })
  }
  for (const name of catalogue.tokens.component) {
    const before = from.components[name] ?? null
    const after = to.components[name] ?? null
    if (before !== after) {
      changes.push({ kind: "token", group: "components", name, from: before, to: after })
    }
  }
  const themes = new Set([...Object.keys(from.themes ?? {}), ...Object.keys(to.themes ?? {})])
  for (const theme of themes) {
    const before = from.themes?.[theme]
    const after = to.themes?.[theme]
    if ((before?.mode ?? null) !== (after?.mode ?? null)) {
      changes.push({ kind: "theme", theme, from: before?.mode ?? null, to: after?.mode ?? null })
    }
    // A theme taken out is one change: its values go with it.
    if (!after) continue
    for (const name of [...catalogue.tokens.color, ...catalogue.tokens.elevation]) {
      const was = before?.tokens[name] ?? null
      const now = after.tokens[name] ?? null
      if (was !== now) changes.push({ kind: "theme-token", theme, name, from: was, to: now })
    }
  }
  for (const [component, entry] of Object.entries(catalogue.components)) {
    for (const prop of Object.keys(entry.props)) {
      const before = /** @type {string | number} */ (from.defaults[component]?.[prop])
      const after = /** @type {string | number} */ (to.defaults[component]?.[prop])
      if (before !== after)
        changes.push({ kind: "default", component, prop, from: before, to: after })
    }
  }
  return changes
}

/**
 * A configuration with only the chosen changes of a diff applied to `from`. Every token and
 * default not chosen keeps its value in `from`, so applying the whole diff gives its `to`.
 * @param {Resolved} from
 * @param {Change[]} changes
 * @param {Catalogue} catalogue
 * @param {string} [schema]
 * @returns {HokusaiConfig}
 */
export function applyChanges(from, changes, catalogue, schema) {
  const preset = changes.find((change) => change.kind === "preset")
  /** @type {Resolved} */
  const next = structuredClone(from)
  if (preset?.kind === "preset") next.preset = presetOf(catalogue, preset.to).name
  for (const change of changes) {
    if (change.kind === "token") {
      if (change.group === "components") next.components[change.name] = change.to
      else if (change.to === null) delete next[change.group][change.name]
      else next[change.group][change.name] = change.to
    } else if (change.kind === "theme") {
      if (change.to === null) delete next.themes[change.theme]
      else {
        next.themes[change.theme] = {
          mode: change.to,
          tokens: next.themes[change.theme]?.tokens ?? {},
        }
      }
    } else if (change.kind === "theme-token") {
      const theme = next.themes[change.theme]
      if (!theme) continue
      if (change.to === null) delete theme.tokens[change.name]
      else theme.tokens[change.name] = change.to
    } else if (change.kind === "default") {
      ;/** @type {Record<string, string | number>} */ (next.defaults[change.component])[
        change.prop
      ] = change.to
    }
  }
  return normalizeConfig(
    {
      ...(schema ? { $schema: schema } : {}),
      preset: next.preset,
      tokens: tokenOverrides(catalogue, next.preset, next),
      themes: next.themes,
      defaults: next.defaults,
    },
    catalogue,
  )
}

/**
 * Whether a proposal is a whole configuration rather than a few changes: it names a preset and
 * every catalogued default, as a hokusai.json the CLI or the showcase wrote does.
 * @param {Partial<HokusaiConfig>} proposal
 * @param {Catalogue} catalogue
 */
export function isCompleteConfig(proposal, catalogue) {
  if (typeof proposal.preset !== "string") return false
  return Object.entries(catalogue.components).every(([component, entry]) =>
    Object.keys(entry.props).every((prop) => proposal.defaults?.[component]?.[prop] !== undefined),
  )
}

/**
 * A proposal over the current configuration: a complete one replaces it, tokens and all, and a
 * partial one (any of preset, tokens, themes and defaults) changes only what it names. A new
 * preset without its own tokens drops the old token overrides, which belonged to the old preset;
 * the themes stay, as they are the project's own. Either keeps the project's themes unless it
 * names `themes`: a partial one changes the themes it names (null takes one out, and a theme
 * token set to null goes back to its mode's), a complete one replaces them all.
 * @param {HokusaiConfig} current
 * @param {Partial<HokusaiConfig>} proposal
 * @param {Catalogue} catalogue
 * @returns {HokusaiConfig}
 */
export function mergeProposal(current, proposal, catalogue) {
  if (isCompleteConfig(proposal, catalogue)) {
    const { $schema: _ignored, themes, ...whole } = /** @type {HokusaiConfig} */ (proposal)
    const kept = themes === undefined ? current.themes : withoutRemoved(themes)
    return {
      ...(current.$schema ? { $schema: current.$schema } : {}),
      ...structuredClone(whole),
      ...(kept === undefined ? {} : { themes: structuredClone(kept) }),
    }
  }
  const presetChanged = proposal.preset !== undefined && proposal.preset !== current.preset
  /** @type {TokenOverrides} */
  const tokens = presetChanged ? {} : structuredClone(current.tokens ?? {})
  for (const group of TOKEN_GROUPS) {
    const values = proposal.tokens?.[group]
    if (values) tokens[group] = /** @type {any} */ ({ ...tokens[group], ...values })
  }
  /** @type {Defaults} */
  const defaults = structuredClone(current.defaults ?? {})
  for (const [component, props] of Object.entries(proposal.defaults ?? {})) {
    defaults[component] = { ...defaults[component], ...props }
  }
  const themes = mergeThemes(current.themes, proposal.themes)
  return {
    ...(current.$schema ? { $schema: current.$schema } : {}),
    preset: proposal.preset ?? current.preset,
    tokens,
    ...(themes === undefined ? {} : { themes }),
    defaults,
  }
}

/**
 * Themes without the ones a proposal takes out (set to null).
 * @param {unknown} themes
 * @returns {HokusaiConfig["themes"]}
 */
function withoutRemoved(themes) {
  if (!isObject(themes)) return /** @type {any} */ (themes)
  return /** @type {HokusaiConfig["themes"]} */ (
    Object.fromEntries(Object.entries(themes).filter(([, theme]) => theme !== null))
  )
}

/**
 * The project's themes with a partial proposal's over them: a theme it names takes the mode and
 * tokens it gives, over the ones it had; null takes a theme, or one of its tokens, out. Anything
 * that is not a theme is passed on for validation to name.
 * @param {HokusaiConfig["themes"]} current
 * @param {unknown} proposed
 * @returns {HokusaiConfig["themes"]}
 */
function mergeThemes(current, proposed) {
  if (proposed === undefined) return current === undefined ? undefined : structuredClone(current)
  if (!isObject(proposed)) return /** @type {any} */ (proposed)
  /** @type {Record<string, any>} */
  const out = structuredClone(current ?? {})
  for (const [name, theme] of Object.entries(proposed)) {
    if (theme === null) {
      delete out[name]
      continue
    }
    if (!isObject(theme) || (theme.tokens !== undefined && !isObject(theme.tokens))) {
      out[name] = theme
      continue
    }
    const was = isObject(out[name]) ? out[name] : {}
    const tokens = { ...(isObject(was.tokens) ? was.tokens : {}) }
    for (const [token, value] of Object.entries(theme.tokens ?? {})) {
      if (value === null) delete tokens[token]
      else tokens[token] = value
    }
    out[name] = { ...was, ...theme, tokens }
  }
  return out
}

/**
 * Whether a `--set` value unsets what it names: empty, or `null`.
 * @param {string} raw
 */
const unset = (raw) => raw === "" || raw === "null"

/**
 * The partial proposal one `--set` assignment makes: `<component>.<prop>=<value>` for a default,
 * `<light|dark|shared|components>.<token>=<value>` for a token, `themes.<name>.mode=<light|dark>`
 * and `themes.<name>.<token>=<value>` for a theme, and `themes.<name>=null` to take one out.
 * @param {string} assignment
 * @param {Catalogue} catalogue
 * @returns {Partial<HokusaiConfig>}
 */
export function parseAssignment(assignment, catalogue) {
  const theme = /^themes\.([\w-]+)\.([\w-]+)=(.*)$/s.exec(assignment)
  if (theme) {
    const [, name = "", key = "", raw = ""] = theme
    return /** @type {Partial<HokusaiConfig>} */ ({
      themes: {
        [name]: key === "mode" ? { mode: raw } : { tokens: { [key]: unset(raw) ? null : raw } },
      },
    })
  }
  const match = /^([\w-]+)\.([\w-]+)=(.*)$/s.exec(assignment)
  if (!match) {
    throw new ConfigError(
      `--set takes <component>.<prop>=<value>, such as button.size=sm, <light|dark|shared|components>.<token>=<value>, or themes.<name>.<mode|token>=<value>, not ${assignment}.`,
    )
  }
  const [, head = "", name = "", raw = ""] = match
  if (head === "themes") {
    if (unset(raw)) return /** @type {any} */ ({ themes: { [name]: null } })
    throw new ConfigError(
      `--set themes.${name}=null takes the theme out. Set it with themes.${name}.mode=<light|dark> and themes.${name}.<token>=<value>.`,
    )
  }
  if (/** @type {readonly string[]} */ (TOKEN_GROUPS).includes(head)) {
    const value = head === "components" && unset(raw) ? null : raw
    return { tokens: { [head]: { [name]: value } } }
  }
  const spec = catalogue.components[head]?.props[name]
  const value =
    (spec?.type === "integer" || (spec?.type === "enum" && typeof spec.values[0] === "number")) &&
    /^-?\d+$/.test(raw)
      ? Number(raw)
      : raw
  return { defaults: { [head]: { [name]: value } } }
}

/**
 * The defaults module a project imports as `@/lib/hokusai-defaults`.
 * @param {Defaults} defaults Complete, as resolveConfig returns them.
 * @param {Catalogue} catalogue
 * @param {{ header?: boolean }} [options] Without the header, it is the stock file the registry ships.
 */
export function generateDefaultsModule(defaults, catalogue, { header = true } = {}) {
  const lines = []
  if (header) {
    lines.push(
      "// Generated by Hokusai from hokusai.json. Change your defaults with `npx hokusai-ui refresh`,",
      "// never by hand: `npx hokusai-ui check` fails when this file and hokusai.json disagree.",
    )
  }
  lines.push("export const defaults = {")
  for (const [component, entry] of Object.entries(catalogue.components)) {
    const key = /^[a-z][a-zA-Z0-9]*$/.test(component) ? component : JSON.stringify(component)
    const props = Object.keys(entry.props)
      .map(
        (prop) =>
          `${prop}: ${JSON.stringify(defaults[component]?.[prop] ?? entry.props[prop]?.stock)}`,
      )
      .join(", ")
    lines.push(`  ${key}: { ${props} },`)
  }
  lines.push("} as const", "")
  return lines.join("\n")
}

/**
 * The font packages and imports the three typeface stacks need, without duplicates, in order.
 * @param {Catalogue} catalogue
 * @param {Record<string, string>} shared
 */
export function fontsOf(catalogue, shared) {
  /** @type {CatalogueFont[]} */
  const fonts = []
  for (const stack of [
    shared["typeface-sans"],
    shared["typeface-heading"],
    shared["typeface-mono"],
  ]) {
    const font = catalogue.fonts.find((each) => each.stack === stack)
    if (font?.package && !fonts.some((each) => each.package === font.package)) fonts.push(font)
  }
  return fonts
}

/**
 * The project's tokens as a `registry:theme` item, in the form an exported preset takes:
 * colours in cssVars, everything else in :root and .dark, every component token written (unset
 * ones as `initial`), and the fonts' packages and imports. Each named theme follows as a block of
 * its own, `[data-theme="<name>"]`, with every colour and shadow it resolves to, so it holds
 * whether or not `.dark` is set around it.
 * @param {Resolved} resolved
 * @param {Catalogue} catalogue
 */
export function themeItem(resolved, catalogue) {
  /** @param {Mode} mode */
  const colours = (mode) =>
    Object.fromEntries(catalogue.tokens.color.map((name) => [name, resolved[mode][name] ?? ""]))
  /** @type {Record<string, string>} */
  const root = {}
  for (const name of catalogue.tokens.shared) root[`--${name}`] = resolved.shared[name] ?? ""
  for (const name of catalogue.tokens.elevation) root[`--${name}`] = resolved.light[name] ?? ""
  for (const name of catalogue.tokens.component) {
    root[`--${name}`] = resolved.components[name] ?? "initial"
  }
  /** @type {Record<string, string>} */
  const dark = {}
  for (const name of catalogue.tokens.elevation) dark[`--${name}`] = resolved.dark[name] ?? ""
  const fonts = fontsOf(catalogue, resolved.shared)
  /** @type {Record<string, object>} */
  const imports = {}
  for (const font of fonts)
    for (const entry of font.imports ?? []) imports[`@import "${entry}"`] = {}
  /** @type {Record<string, Record<string, string>>} */
  const themes = {}
  for (const name of Object.keys(resolved.themes ?? {})) {
    themes[themeSelector(name)] = Object.fromEntries(
      Object.entries(themeTokens(resolved, name, catalogue)).map(([token, value]) => [
        `--${token}`,
        value,
      ]),
    )
  }
  return {
    name: `hokusai-project-${resolved.preset}`,
    type: "registry:theme",
    title: "Project tokens",
    description: `The project's tokens from hokusai.json, on the ${resolved.preset} preset.`,
    dependencies: fonts.map((font) =>
      font.version ? `${font.package}@${font.version}` : /** @type {string} */ (font.package),
    ),
    files: [],
    cssVars: { light: colours("light"), dark: colours("dark") },
    css: { ...imports, ":root": root, ".dark": dark, ...themes },
  }
}

/**
 * The value each token should have in the stylesheet, by selector and custom property: what
 * `check` compares a project's stylesheet with. `:root` and `.dark` come first, then a block per
 * named theme.
 * @param {Resolved} resolved
 * @param {Catalogue} catalogue
 * @returns {Declarations & Record<string, Record<string, string>>}
 */
export function expectedDeclarations(resolved, catalogue) {
  const item = themeItem(resolved, catalogue)
  /** @type {Record<string, Record<string, string>>} */
  const css = item.css
  /** @type {Declarations & Record<string, Record<string, string>>} */
  const out = { ":root": {}, ".dark": {} }
  for (const [name, value] of Object.entries(item.cssVars.light)) out[":root"][`--${name}`] = value
  for (const [name, value] of Object.entries(item.cssVars.dark)) out[".dark"][`--${name}`] = value
  Object.assign(out[":root"], css[":root"])
  Object.assign(out[".dark"], css[".dark"])
  for (const name of Object.keys(resolved.themes ?? {})) {
    const selector = themeSelector(name)
    out[selector] = { ...css[selector] }
  }
  return out
}

/**
 * A plain-language name for one change, for a diff a person reads.
 * @param {Change} change
 * @param {Catalogue} catalogue
 */
export function describeChange(change, catalogue) {
  if (change.kind === "preset") return `preset: ${change.from} -> ${change.to}`
  if (change.kind === "default") {
    const entry = catalogue.components[change.component]
    const spec = entry?.props[change.prop]
    /** @param {string | number} value */
    const label = (value) =>
      spec?.type === "enum"
        ? (spec.labels[String(value)] ?? String(value))
        : `${value}${spec?.unit ?? ""}`
    return `${entry?.label ?? change.component} ${spec?.label.toLowerCase() ?? change.prop} (${change.component}.${change.prop}): ${label(change.from)} -> ${label(change.to)}`
  }
  if (change.kind === "theme") {
    if (change.from === null) return `theme ${change.theme}: added, starting from ${change.to}`
    if (change.to === null) return `theme ${change.theme}: removed`
    return `theme ${change.theme}: starts from ${change.from} -> ${change.to}`
  }
  if (change.kind === "theme-token") {
    return `--${change.name} (theme ${change.theme}): ${change.from ?? "unset"} -> ${change.to ?? "unset"}`
  }
  const where = change.group === "light" || change.group === "dark" ? ` (${change.group})` : ""
  return `--${change.name}${where}: ${change.from ?? "unset"} -> ${change.to ?? "unset"}`
}
