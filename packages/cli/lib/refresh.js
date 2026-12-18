/**
 * `hokusai refresh`: the one way to change a project's design system. It works out every change
 * a proposal makes to hokusai.json, where each lands in the project's code, and what applying it
 * would also put back, so a person sees the whole effect before anything is written. A project
 * set up before hokusai.json is adopted first: its stylesheet and defaults module are read back
 * into a hokusai.json, so nothing visible changes.
 */
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

import { parse } from "@babel/parser"

import { scanSource } from "./callsites.js"
import {
  ConfigError,
  completeDefaults,
  configFromDeclarations,
  describeChange,
  diffResolved,
  expectedDeclarations,
  normalizeConfig,
  sameValue,
  stockDefaults,
} from "./config.js"
import { UsageError } from "./hokusai.js"
import { defaultsModuleText, sourceFiles, stylesheetTokens } from "./project.js"

/**
 * @typedef {import("./config.js").Catalogue} Catalogue
 * @typedef {import("./config.js").Change} Change
 * @typedef {import("./config.js").Defaults} Defaults
 * @typedef {import("./config.js").HokusaiConfig} HokusaiConfig
 * @typedef {import("./config.js").Resolved} Resolved
 * @typedef {import("./callsites.js").ElementSite} ElementSite
 * @typedef {import("./callsites.js").ClassNameSite} ClassNameSite
 * @typedef {ReturnType<typeof import("./project.js").projectFiles>} ProjectFiles
 * @typedef {{ file: string, line: number }} Place
 * @typedef {Place & { value: string | number | boolean | null }} PinnedPlace
 * @typedef {{
 *   follow: number,
 *   followFiles: number,
 *   pinned: PinnedPlace[],
 *   unknown: Place[],
 * }} DefaultImpact Call sites of a default: how many follow it (and in how many files), which
 *   pin their own value and which may pass one at run time, through an expression or a spread.
 * @typedef {{ description?: string, shadowed: (Place & { className: string })[] }} TokenImpact
 *   What a token styles, and the `className` overrides that replace it where they are.
 * @typedef {Change & { description: string, impact?: DefaultImpact | TokenImpact }} PlannedChange
 * @typedef {{ file: string, elements: ElementSite[], props: import("./callsites.js").CallSite[], classNames: ClassNameSite[] }} ScannedFile
 */

/**
 * The value of a literal in the defaults module, or a reason it cannot be read.
 * @param {any} node
 * @returns {unknown}
 */
function literal(node) {
  if (node?.type === "TSAsExpression" || node?.type === "TSSatisfiesExpression") {
    return literal(node.expression)
  }
  if (node?.type === "StringLiteral" || node?.type === "NumericLiteral") return node.value
  if (node?.type === "ObjectExpression") {
    /** @type {Record<string, unknown>} */
    const out = {}
    for (const property of node.properties) {
      if (property.type !== "ObjectProperty" || property.computed) throw new Error("not data")
      const key =
        property.key.type === "Identifier"
          ? property.key.name
          : property.key.type === "StringLiteral"
            ? property.key.value
            : undefined
      if (key === undefined) throw new Error("not data")
      out[key] = literal(property.value)
    }
    return out
  }
  throw new Error("not data")
}

/**
 * The defaults a project's defaults module holds, read as data (never run), for adopting a
 * project set up before hokusai.json. A value the release does not allow is left out, so the
 * stock value takes its place, and named in `ignored`.
 * @param {string} text The module's source.
 * @param {Catalogue} catalogue
 * @returns {{ defaults: Defaults, ignored: string[] }}
 * @throws {ConfigError} When the module is not the plain data Hokusai writes.
 */
export function readDefaultsModule(text, catalogue) {
  /** @type {unknown} */
  let value
  try {
    const ast = parse(text, { sourceType: "module", plugins: ["typescript"] })
    const declaration = ast.program.body.find(
      (statement) =>
        statement.type === "ExportNamedDeclaration" &&
        statement.declaration?.type === "VariableDeclaration" &&
        statement.declaration.declarations.some(
          (each) => each.id.type === "Identifier" && each.id.name === "defaults",
        ),
    )
    if (declaration?.type !== "ExportNamedDeclaration") throw new Error("no defaults export")
    const declarator = /** @type {import("@babel/types").VariableDeclaration} */ (
      declaration.declaration
    ).declarations.find((each) => each.id.type === "Identifier" && each.id.name === "defaults")
    value = literal(declarator?.init)
  } catch {
    throw new ConfigError(
      "The defaults module is not the plain data Hokusai writes (export const defaults = { ... }), so its defaults cannot be read.",
    )
  }
  const read = /** @type {Record<string, Record<string, unknown>>} */ (value)
  /** @type {Defaults} */
  const defaults = {}
  /** @type {string[]} */
  const ignored = []
  for (const [component, entry] of Object.entries(catalogue.components)) {
    for (const [prop, spec] of Object.entries(entry.props)) {
      const found = read?.[component]?.[prop]
      if (found === undefined) continue
      const allowed =
        spec.type === "enum"
          ? spec.values.some((each) => each === found)
          : typeof found === "number" &&
            Number.isInteger(found) &&
            found >= spec.min &&
            found <= spec.max
      if (!allowed) {
        ignored.push(`${component}.${prop} = ${JSON.stringify(found)}`)
        continue
      }
      defaults[component] = {
        ...defaults[component],
        [prop]: /** @type {string | number} */ (found),
      }
    }
  }
  return { defaults: completeDefaults(catalogue, defaults), ignored }
}

/**
 * The hokusai.json that describes a project set up before there was one, read back from its
 * stylesheet and defaults module. Only what the project already does is recorded. A
 * structure-only project's stylesheet holds no values of Hokusai's, so it records the preset the
 * project was set up on and no token values.
 * @param {ProjectFiles} files
 * @param {Catalogue} catalogue
 * @param {{ preset?: string }} [installed] The preset the project was set up on.
 * @returns {{ config: HokusaiConfig, ignored: string[], missing: string[] }}
 */
export function adoptProject(files, catalogue, installed = {}) {
  if (!files.externalValues && (!files.stylesheet || !existsSync(files.stylesheet))) {
    throw new UsageError(
      "components.json names no stylesheet Hokusai can read (tailwind.css), so there are no tokens to adopt.",
    )
  }
  let defaults = stockDefaults(catalogue)
  /** @type {string[]} */
  let ignored = []
  if (existsSync(files.defaultsModule)) {
    try {
      ;({ defaults, ignored } = readDefaultsModule(
        readFileSync(files.defaultsModule, "utf8"),
        catalogue,
      ))
    } catch (error) {
      if (!(error instanceof ConfigError)) throw error
      throw new UsageError(
        `${error.message} Adopting would replace it, so nothing changed. Restore the module Hokusai installed, or delete it to adopt the stock defaults.`,
      )
    }
  }
  if (files.externalValues || !files.stylesheet) {
    const preset = installed.preset ?? catalogue.defaultPreset
    return { config: normalizeConfig({ preset, defaults }, catalogue), ignored, missing: [] }
  }
  const declarations = stylesheetTokens(readFileSync(files.stylesheet, "utf8"))
  const { config, missing } = configFromDeclarations(catalogue, declarations, defaults)
  return { config, ignored, missing }
}

/**
 * Every Hokusai element, catalogued prop and `className` in the project's own code: its screens
 * and the pattern blocks it installed, not the components themselves.
 * @param {string} cwd
 * @param {ProjectFiles} files
 * @param {Catalogue} catalogue
 * @returns {ScannedFile[]}
 */
export function scanProject(cwd, files, catalogue) {
  const [ui = ""] = files.installed
  /** @type {ScannedFile[]} */
  const out = []
  for (const file of sourceFiles(cwd, [ui])) {
    const source = readFileSync(file, "utf8")
    if (!source.includes(files.ui)) continue
    let found
    try {
      found = scanSource(source, catalogue, { uiAlias: files.ui, filename: file })
    } catch {
      // A file that does not parse has no call sites to count; check reports it.
      continue
    }
    if (found.elements.length) out.push({ file: path.relative(cwd, file), ...found })
  }
  return out
}

/** Utilities that replace what a kind of token sets, for the overrides a token change misses. */
const SHADOWING = [
  {
    token: (/** @type {string} */ name) => name === "radius" || name.endsWith("-radius"),
    utility: /^(?:[\w-]+:)*rounded(?:-[\w[\]./()-]+)?$/,
  },
  {
    token: (/** @type {string} */ name) =>
      name.startsWith("elevation-") || name.endsWith("-shadow"),
    utility: /^(?:[\w-]+:)*shadow(?:-[\w[\]./()-]+)?$/,
  },
  {
    token: (/** @type {string} */ name) => name.endsWith("-height"),
    utility: /^(?:[\w-]+:)*h-[\w[\]./()-]+$/,
  },
]

/**
 * Where a default change lands: the call sites that leave the prop out follow it, the ones that
 * pass a value of their own stay. Values the release marks as semantic (an icon button's size)
 * are a different thing, not a pinned default, so they are not listed.
 * @param {import("./config.js").DefaultChange} change
 * @param {ScannedFile[]} scanned
 * @param {Catalogue} catalogue
 * @returns {DefaultImpact}
 */
function defaultImpact(change, scanned, catalogue) {
  const spec = catalogue.components[change.component]?.props[change.prop]
  const elements = new Set(spec?.elements ?? [])
  const semantic = spec?.type === "enum" ? (spec.semantic ?? []) : []
  /** @type {DefaultImpact} */
  const impact = { follow: 0, followFiles: 0, pinned: [], unknown: [] }
  for (const file of scanned) {
    let follows = false
    for (const site of file.elements) {
      if (!elements.has(site.element)) continue
      const place = { file: file.file, line: site.line }
      if (!site.props.includes(change.prop)) {
        if (site.spread) impact.unknown.push(place)
        else {
          impact.follow++
          follows = true
        }
        continue
      }
      const given = site.given[change.prop]
      if (!given || given.dynamic) impact.unknown.push(place)
      else if (!semantic.includes(String(given.value))) {
        impact.pinned.push({ file: file.file, line: given.line, value: given.value })
      }
    }
    if (follows) impact.followFiles++
  }
  return impact
}

/**
 * What a token change styles, and the `className` overrides that replace it at a call site: on
 * the elements the release says read it, or on every Hokusai element for a shared token or one
 * the release lists no readers for.
 * @param {import("./config.js").TokenChange} change
 * @param {ScannedFile[]} scanned
 * @param {Catalogue} catalogue
 * @returns {TokenImpact}
 */
function tokenImpact(change, scanned, catalogue) {
  const info = catalogue.tokenInfo.find((each) => each.name === change.name)
  const description = info?.description
  const readers =
    change.group === "components" && info?.elements ? new Set(info.elements) : undefined
  const rule = SHADOWING.find((each) => each.token(change.name))
  /** @type {TokenImpact["shadowed"]} */
  const shadowed = []
  if (rule) {
    for (const file of scanned) {
      for (const site of file.classNames) {
        if (readers && !readers.has(site.element)) continue
        for (const utility of site.className.split(/\s+/)) {
          if (rule.utility.test(utility)) {
            shadowed.push({ file: file.file, line: site.line, className: utility })
          }
        }
      }
    }
  }
  return { ...(description ? { description } : {}), shadowed }
}

/**
 * Every change from one configuration to another, each with where it lands in the project.
 * @param {Resolved} from
 * @param {Resolved} to
 * @param {ScannedFile[]} scanned
 * @param {Catalogue} catalogue
 * @returns {PlannedChange[]}
 */
export function planChanges(from, to, scanned, catalogue) {
  return diffResolved(from, to, catalogue).map((change) => ({
    ...change,
    description: describeChange(change, catalogue),
    ...(change.kind === "default"
      ? { impact: defaultImpact(change, scanned, catalogue) }
      : change.kind === "token"
        ? { impact: tokenImpact(change, scanned, catalogue) }
        : {}),
  }))
}

/**
 * What applying would also put back because the generated files no longer match hokusai.json:
 * stylesheet tokens and the defaults module edited by hand, or missing. Only for a project that
 * has a hokusai.json; an adopted one is read from those files.
 * @param {ProjectFiles} files
 * @param {Resolved} current
 * @param {Catalogue} catalogue
 * @returns {string[]}
 */
export function driftOf(files, current, catalogue) {
  /** @type {string[]} */
  const out = []
  // A structure-only project's own CSS holds its token values: there are none of Hokusai's.
  if (!files.externalValues && files.stylesheet && existsSync(files.stylesheet)) {
    const actual = stylesheetTokens(readFileSync(files.stylesheet, "utf8"))
    const expected = expectedDeclarations(current, catalogue)
    for (const selector of /** @type {const} */ ([":root", ".dark"])) {
      for (const [name, value] of Object.entries(expected[selector])) {
        const found = actual[selector][name]
        if (found === undefined) out.push(`${selector} ${name}: missing -> ${value}`)
        else if (sameValue(found) !== sameValue(value)) {
          out.push(`${selector} ${name}: ${found} -> ${value}`)
        }
      }
    }
  }
  if (!existsSync(files.defaultsModule)) out.push("the defaults module: missing -> written")
  else if (
    readFileSync(files.defaultsModule, "utf8") !==
    defaultsModuleText(current, catalogue, files.typescript)
  ) {
    out.push("the defaults module: edited -> written from hokusai.json")
  }
  return out
}

/**
 * A list of places, as a person reads it: the first few, then how many more.
 * @param {Place[]} places
 * @param {(place: any) => string} [extra]
 */
function placeList(places, extra = () => "") {
  const shown = places
    .slice(0, 8)
    .map((place) => `        ${place.file}:${place.line}${extra(place)}`)
  if (places.length > 8) shown.push(`        and ${places.length - 8} more`)
  return shown
}

/**
 * The plan as a person reads it at the terminal.
 * @param {PlannedChange[]} changes
 * @param {{ adopted?: { preset: string, overrides: number, ignored: string[], missing: string[] }, drift: string[], hints: string[] }} context
 */
export function formatPlan(changes, { adopted, drift, hints }) {
  const lines = []
  if (adopted) {
    lines.push(
      `This project has no hokusai.json, so refresh first adopts its current setup: the ${adopted.preset} preset, ${adopted.overrides} token value${adopted.overrides === 1 ? "" : "s"} of its own and the defaults its defaults module holds. Nothing visible changes.`,
    )
    for (const each of adopted.ignored) {
      lines.push(`  The release does not allow ${each}, so the stock value takes its place.`)
    }
    for (const each of adopted.missing) {
      lines.push(`  The stylesheet has no ${each}, so the preset's value is written.`)
    }
  }
  const preset = changes.find((change) => change.kind === "preset")
  const defaults = changes.filter((change) => change.kind === "default")
  const tokens = changes.filter((change) => change.kind === "token")
  if (changes.length) {
    lines.push(
      `${adopted ? "\n" : ""}${changes.length} change${changes.length === 1 ? "" : "s"} to hokusai.json:`,
    )
  }
  if (preset) lines.push("", `  Preset: ${preset.description.replace(/^preset: /, "")}`)
  if (defaults.length) lines.push("", "  Defaults")
  for (const change of defaults) {
    const impact = /** @type {DefaultImpact} */ (change.impact)
    lines.push(`    ${change.description}`)
    lines.push(
      `      ${impact.follow} call site${impact.follow === 1 ? "" : "s"} in ${impact.followFiles} file${impact.followFiles === 1 ? "" : "s"} ${impact.follow === 1 ? "leaves it out and changes" : "leave it out and change"}.`,
    )
    if (impact.pinned.length) {
      lines.push(
        `      ${impact.pinned.length} ${impact.pinned.length === 1 ? "passes a value of its own and stays; review it" : "pass a value of their own and stay; review them"}:`,
      )
      lines.push(...placeList(impact.pinned, (place) => `  ${JSON.stringify(place.value)}`))
    }
    if (impact.unknown.length) {
      lines.push(
        `      ${impact.unknown.length} decide${impact.unknown.length === 1 ? "s" : ""} at run time, through an expression or a spread:`,
      )
      lines.push(...placeList(impact.unknown))
    }
  }
  if (tokens.length) lines.push("", "  Tokens")
  for (const change of tokens) {
    const impact = /** @type {TokenImpact} */ (change.impact)
    lines.push(`    ${change.description}`)
    // A few token changes say what each styles; a preset's worth would bury the list.
    if (impact.description && tokens.length <= 12) lines.push(`      ${impact.description}`)
    if (impact.shadowed.length) {
      lines.push(
        `      ${impact.shadowed.length} className override${impact.shadowed.length === 1 ? "" : "s"} replace${impact.shadowed.length === 1 ? "s" : ""} it and stay${impact.shadowed.length === 1 ? "s" : ""}:`,
      )
      lines.push(...placeList(impact.shadowed, (place) => `  ${place.className}`))
    }
  }
  if (drift.length) {
    lines.push(
      "",
      "The generated files no longer match hokusai.json. Applying also writes them from it, undoing these edits:",
    )
    lines.push(...drift.slice(0, 12).map((each) => `  ${each}`))
    if (drift.length > 12) lines.push(`  and ${drift.length - 12} more`)
  }
  if (hints.length) lines.push("", ...hints)
  return lines.join("\n")
}
