/**
 * `hokusai check`: whether a project still matches its hokusai.json. Drift fails: an invalid
 * hokusai.json, a stylesheet token or a defaults module that disagrees with it, or a `$schema`
 * from another release. Call sites that restate or override a design default, or restyle a
 * Hokusai component through `className`, are warnings, which `--strict` makes errors.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

import { scanSource } from "./callsites.js"
import {
  CONFIG_FILE,
  expectedDeclarations,
  resolveConfig,
  schemaUrl,
  validateConfig,
} from "./config.js"
import { releaseOf } from "./hokusai.js"
import {
  defaultsModuleText,
  projectFiles,
  readConfigFile,
  sameValue,
  stylesheetTokens,
} from "./project.js"

/**
 * @typedef {import("./config.js").Catalogue} Catalogue
 * @typedef {import("./project.js").ComponentsJson} ComponentsJson
 * @typedef {{ file: string, line?: number, message: string }} Problem
 * @typedef {{ errors: Problem[], warnings: Problem[] }} Report
 */

/** Directories never scanned for call sites. */
const SKIPPED = new Set(["node_modules", ".git", ".next", "dist", "build", "out", "coverage"])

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
 * The project's source files, outside the folders Hokusai installs into and build output.
 * @param {string} cwd
 * @param {string[]} skip Absolute directories to leave out.
 */
function sourceFiles(cwd, skip) {
  /** @type {string[]} */
  const files = []
  /** @param {string} dir */
  const visit = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name)
      if (SKIPPED.has(name) || skip.includes(full)) continue
      const stat = statSync(full)
      if (stat.isDirectory()) visit(full)
      else if (/\.[jt]sx?$/.test(name) && !name.endsWith(".d.ts")) files.push(full)
    }
  }
  visit(cwd)
  return files
}

/**
 * Checks a project against its hokusai.json.
 * @param {string} cwd
 * @param {ComponentsJson} componentsJson
 * @param {string} template The `@hokusai` URL template components.json records.
 * @param {Catalogue} catalogue The catalogue of that release.
 * @returns {Report}
 */
export function checkProject(cwd, componentsJson, template, catalogue) {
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

  const expectedSchema = schemaUrl(template)
  if (valid.$schema !== undefined && valid.$schema !== expectedSchema) {
    const theirs = releaseOf(valid.$schema)
    report.errors.push({
      file: CONFIG_FILE,
      message: `"$schema" is ${theirs ? `release v${theirs}'s` : valid.$schema}, but components.json installs from ${releaseOf(template) ? `v${releaseOf(template)}` : template}. Point it at ${expectedSchema}.`,
    })
  }

  const resolved = resolveConfig(valid, catalogue)
  const files = projectFiles(cwd, componentsJson)
  const relative = (/** @type {string} */ file) => path.relative(cwd, file)

  // The stylesheet's tokens.
  if (!files.stylesheet || !existsSync(files.stylesheet)) {
    report.errors.push({
      file: "components.json",
      message: `components.json names no stylesheet Hokusai can read (tailwind.css).`,
    })
  } else {
    const actual = stylesheetTokens(readFileSync(files.stylesheet, "utf8"))
    const expected = expectedDeclarations(resolved, catalogue)
    for (const selector of /** @type {const} */ ([":root", ".dark"])) {
      for (const [name, value] of Object.entries(expected[selector])) {
        const found = actual[selector][name]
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

  // Call sites.
  // Hokusai's own components and blocks pin their props on purpose, so only the project's code.
  for (const file of sourceFiles(cwd, files.installed)) {
    const source = readFileSync(file, "utf8")
    if (!source.includes(files.ui)) continue
    const { props, classNames } = scanSource(source, catalogue, {
      uiAlias: files.ui,
      filename: file,
    })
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
