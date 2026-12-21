/**
 * `hokusai check`: whether a project still matches its hokusai.json. Drift fails: an invalid
 * hokusai.json, a stylesheet token (in `:root`, `.dark` or a named theme's block) or a defaults
 * module that disagrees with it, or a `$schema` from another release. A named theme whose text
 * or controls fall short of the contrast the release's presets are tested on, call sites that
 * restate or override a design default, and ones that restyle a Hokusai component through
 * `className` are warnings, which `--strict` makes errors.
 */
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

import { scanSource } from "./callsites.js"
import {
  CONFIG_FILE,
  expectedDeclarations,
  resolveConfig,
  sameValue,
  schemaUrl,
  THEME_ATTRIBUTE,
  themeOfSelector,
  themeTokens,
  validateConfig,
} from "./config.js"
import { contrastShortfalls } from "./contrast.js"
import { releaseOf } from "./hokusai.js"
import {
  defaultsModuleText,
  projectFiles,
  readConfigFile,
  sourceFiles,
  stylesheetTokens,
} from "./project.js"

/**
 * @typedef {import("./config.js").Catalogue} Catalogue
 * @typedef {import("./project.js").ComponentsJson} ComponentsJson
 * @typedef {{ file: string, line?: number, message: string }} Problem
 * @typedef {{ errors: Problem[], warnings: Problem[] }} Report
 */

/** Utilities that restyle what a component token or a default sets. */
const RESTYLES = [
  { pattern: /^(?:[\w-]+:)*rounded(?:-[\w[\]./()-]+)?$/, what: "its corners (a radius token)" },
  { pattern: /^(?:[\w-]+:)*shadow(?:-[\w[\]./()-]+)?$/, what: "its shadow (a shadow token)" },
]

/** Controls whose height is their size default, so an `h-*` replaces it. */
const SIZED = new Set([
  "Button",
  "Input",
  "SelectTrigger",
  "Switch",
  "ToggleGroup",
  "Chip",
  "Avatar",
])

/**
 * Checks a project against its hokusai.json.
 * @param {string} cwd
 * @param {ComponentsJson} componentsJson
 * @param {string} registry The release's registry the project installs from.
 * @param {Catalogue} catalogue The catalogue of that release.
 * @returns {Report}
 */
export function checkProject(cwd, componentsJson, registry, catalogue) {
  /** @type {Report} */
  const report = { errors: [], warnings: [] }
  const config = readConfigFile(cwd)
  if (config === undefined) {
    report.errors.push({
      file: CONFIG_FILE,
      message: `There is no ${CONFIG_FILE}, so there is nothing to check against. Set the project up with init, or adopt its current setup with refresh.`,
    })
    return report
  }
  const problems = validateConfig(config, catalogue)
  for (const message of problems) report.errors.push({ file: CONFIG_FILE, message })
  if (problems.length) return report
  const valid = /** @type {import("./config.js").HokusaiConfig} */ (config)

  const expectedSchema = schemaUrl(registry)
  if (valid.$schema !== undefined && valid.$schema !== expectedSchema) {
    const theirs = releaseOf(valid.$schema)
    report.errors.push({
      file: CONFIG_FILE,
      message: `"$schema" is ${theirs ? `release v${theirs}'s` : valid.$schema}, but the project installs from ${releaseOf(registry) ? `v${releaseOf(registry)}` : registry}. Point it at ${expectedSchema}.`,
    })
  }

  const resolved = resolveConfig(valid, catalogue)
  const files = projectFiles(cwd, componentsJson)
  const relative = (/** @type {string} */ file) => path.relative(cwd, file)

  // The stylesheet's tokens. A structure-only project's own CSS holds them, so there is nothing
  // of Hokusai's to compare, and hokusai.json records none.
  if (files.externalValues) {
    if (Object.values(valid.tokens ?? {}).some((group) => Object.keys(group ?? {}).length)) {
      report.errors.push({
        file: CONFIG_FILE,
        message: `${CONFIG_FILE} sets token values ("tokens"), which a structure-only install never writes. Set them in your own CSS, and take "tokens" out of ${CONFIG_FILE}.`,
      })
    }
    if (Object.keys(valid.themes ?? {}).length) {
      report.errors.push({
        file: CONFIG_FILE,
        message: `${CONFIG_FILE} sets themes ("themes"), whose values a structure-only install never writes. Set them in your own CSS, and take "themes" out of ${CONFIG_FILE}.`,
      })
    }
  } else if (!files.stylesheet || !existsSync(files.stylesheet)) {
    report.errors.push({
      file: "hokusai-lock.json",
      message: `hokusai-lock.json names no stylesheet Hokusai can read (project.stylesheet).`,
    })
  } else {
    const actual = stylesheetTokens(readFileSync(files.stylesheet, "utf8"))
    const expected = expectedDeclarations(resolved, catalogue)
    for (const [selector, values] of Object.entries(expected)) {
      const block = actual[selector]
      if (!block) {
        // A theme's block is missing whole: one error, not one per token.
        report.errors.push({
          file: relative(files.stylesheet),
          message: `There is no ${selector} block; hokusai.json names the theme ${themeOfSelector(selector)}. Run init --force to write it from hokusai.json.`,
        })
        continue
      }
      for (const [name, value] of Object.entries(values)) {
        const found = block[name]
        if (found === undefined) {
          report.errors.push({
            file: relative(files.stylesheet),
            message: `${selector} has no ${name}; hokusai.json gives it ${value}.`,
          })
        } else if (sameValue(found) !== sameValue(value)) {
          report.errors.push({
            file: relative(files.stylesheet),
            message: `${selector} ${name} is ${found}, but hokusai.json gives it ${value}.`,
          })
        }
      }
    }
  }

  // The defaults module.
  const expectedModule = defaultsModuleText(resolved, catalogue, files.typescript)
  if (!existsSync(files.defaultsModule)) {
    report.errors.push({
      file: relative(files.defaultsModule),
      message: `The defaults module is missing. Run init --force to write it from hokusai.json.`,
    })
  } else if (readFileSync(files.defaultsModule, "utf8") !== expectedModule) {
    report.errors.push({
      file: relative(files.defaultsModule),
      message: `The defaults module differs from what hokusai.json generates. Change defaults with refresh, never by hand; init --force writes it again from hokusai.json.`,
    })
  }

  // Each named theme's contrast, on the pairs every shipped preset is tested on. A preset's own
  // modes are tested in the release; a theme is the project's, so it is measured here.
  if (catalogue.contrast && !files.externalValues) {
    for (const name of Object.keys(resolved.themes)) {
      const palette = themeTokens(resolved, name, catalogue)
      for (const short of contrastShortfalls(palette, catalogue.contrast)) {
        const ratio = Math.floor(short.ratio * 100) / 100
        report.warnings.push({
          file: CONFIG_FILE,
          message: `Theme ${name} (${THEME_ATTRIBUTE}="${name}"): --${short.foreground} on --${short.background} is ${ratio.toFixed(2)}:1, under the ${short.needed}:1 ${short.needed === 4.5 ? "text" : "a focus ring, control outline or chart series"} needs. Change the theme with refresh.`,
        })
      }
    }
  }

  // Call sites.
  // Hokusai's own components and blocks pin their props on purpose, so only the project's code.
  for (const file of sourceFiles(cwd, files.installed)) {
    const source = readFileSync(file, "utf8")
    if (!source.includes(files.ui)) continue
    let scanned
    try {
      scanned = scanSource(source, catalogue, { uiAlias: files.ui, filename: file })
    } catch (error) {
      report.warnings.push({
        file: relative(file),
        message: `Could not be parsed (${error instanceof Error ? error.message : error}), so its call sites were not checked.`,
      })
      continue
    }
    const { props, classNames } = scanned
    for (const site of props) {
      if (site.dynamic) continue
      const spec = catalogue.components[site.component]?.props[site.prop]
      if (spec?.type === "enum" && spec.semantic?.includes(String(site.value))) continue
      const projectValue = resolved.defaults[site.component]?.[site.prop]
      const where = { file: relative(file), line: site.line }
      if (site.value === projectValue) {
        report.warnings.push({
          ...where,
          message: `<${site.element} ${site.prop}=${JSON.stringify(site.value)}> restates the project default; leave the prop out so it follows hokusai.json.`,
        })
      } else {
        report.warnings.push({
          ...where,
          message: `<${site.element} ${site.prop}=${JSON.stringify(site.value)}> overrides the project default (${JSON.stringify(projectValue)}). Keep it only for a reason this instance has; a change for every instance is a refresh.`,
        })
      }
    }
    for (const site of classNames) {
      for (const utility of site.className.split(/\s+/).filter(Boolean)) {
        const restyle = RESTYLES.find(({ pattern }) => pattern.test(utility))
        const height = SIZED.has(site.element) && /^(?:[\w-]+:)*h-[\w[\]./()-]+$/.test(utility)
        if (!restyle && !height) continue
        report.warnings.push({
          file: relative(file),
          line: site.line,
          message: `<${site.element} className="${utility}"> restyles ${restyle ? restyle.what : "its height (its size default)"}. Change the system with refresh, or keep it for a reason this instance has.`,
        })
      }
    }
  }
  return report
}

/**
 * Where a problem is, as `file:line`.
 * @param {Problem} problem
 */
const place = (problem) => `${problem.file}${problem.line ? `:${problem.line}` : ""}`

/**
 * A report as a person reads it.
 * @param {Report} report
 * @param {boolean} strict
 */
export function formatReport(report, strict) {
  const lines = []
  for (const problem of report.errors) lines.push(`error    ${place(problem)}  ${problem.message}`)
  for (const problem of report.warnings) {
    lines.push(`${strict ? "error  " : "warning"}  ${place(problem)}  ${problem.message}`)
  }
  const errors = report.errors.length + (strict ? report.warnings.length : 0)
  const warnings = strict ? 0 : report.warnings.length
  lines.push(
    errors === 0 && warnings === 0
      ? "The project matches hokusai.json."
      : `${errors} error${errors === 1 ? "" : "s"}, ${warnings} warning${warnings === 1 ? "" : "s"}.`,
  )
  return lines.join("\n")
}
