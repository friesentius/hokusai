/**
 * `hokusai init` and `hokusai add`. Both run the shadcn CLI this package depends on, at the exact
 * version Hokusai's install tests run, so the shadcn CLI is never a separate step.
 */
import { spawn } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import path from "node:path"
import { createInterface } from "node:readline/promises"
import { parseArgs } from "node:util"

import { checkProject, formatReport } from "./check.js"
import {
  CONFIG_FILE,
  ConfigError,
  configFromDeclarations,
  mergeProposal,
  normalizeConfig,
  parseAssignment,
  presetOf,
  recommendedConfig,
  resolveConfig,
  schemaUrl,
  themeItem,
  themeItemDeclarations,
} from "./config.js"

import {
  COMMAND,
  defaultPreset,
  dryRunOverwrites,
  hokusaiRegistry,
  indexUrl,
  presetItems,
  readComponentsJson,
  registryTemplate,
  releaseBaseUrl,
  releaseOf,
  REPOSITORY,
  resolveItems,
  UsageError,
  VERSION,
} from "./hokusai.js"
import {
  checkedConfig,
  defaultsModuleText,
  fetchCatalogue,
  projectFiles,
  readConfigFile,
  readJsonFile,
  writeConfigFile,
} from "./project.js"
import { askSetup } from "./questions.js"
import { adoptProject, driftOf, formatPlan, planChanges, scanProject } from "./refresh.js"

export const USAGE = `Usage: hokusai <command> [options]

Commands:
  init               Set up Hokusai from hokusai.json, or create it: tokens, motion system, base
                     styles, cn(), a preset and the project's default props.
  add <items...>     Add Hokusai components, patterns or the agent skill by name.
  check              Check the project still matches hokusai.json.
  refresh            Change the design system: show every change and where it lands, then
                     write hokusai.json, the stylesheet's tokens and the defaults module.
                     A project without hokusai.json is adopted first, as it is.
  config             Print the project's design system: hokusai.json and what it resolves to.

Options:
  -p, --preset <name>  init: the preset to start from: sumi (default), ember or ledger.
                       refresh: move to this preset, or to an exported preset file.
  -y, --yes            init: take the preset's recommended setup without asking.
                       refresh: apply without asking.
      --config <file>  init: set the project up from this hokusai.json.
                       refresh: propose this hokusai.json, whole or in part.
      --set <a=b>      refresh: propose one value, such as button.size=sm or
                       light.primary=oklch(0.55 0.2 260). Repeat it for more.
  -f, --force          init: go ahead in a project that already has a shadcn or Hokusai setup.
  -o, --overwrite      add: replace existing files that differ from Hokusai's.
      --strict         check: fail on warnings too.
      --json           check, refresh, config: print JSON. refresh --json never asks.
  -c, --cwd <dir>      The project directory. Defaults to the current directory.
  -v, --version        Print the version.
  -h, --help           Print this help.

Examples:
  ${COMMAND} init
  ${COMMAND} init --yes --preset ember
  ${COMMAND} add button dialog card
  ${COMMAND} check
  ${COMMAND} refresh --set button.size=sm
  ${COMMAND} refresh --preset ember --yes`

/** Whether a person can answer prompts: the shadcn CLI's and this CLI's own. */
const interactive = () => Boolean(process.stdin.isTTY)

/** The shadcn CLI this package depends on: its executable and version. */
function shadcnCli() {
  const entry = createRequire(import.meta.url).resolve("shadcn")
  let dir = path.dirname(entry)
  while (!existsSync(path.join(dir, "package.json"))) dir = path.dirname(dir)
  /** @type {{ name: string, version: string, bin: string }} */
  const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"))
  if (pkg.name !== "shadcn") throw new Error(`Found ${pkg.name} where the shadcn CLI should be`)
  return { bin: path.join(dir, pkg.bin), version: pkg.version }
}

/**
 * Runs the shadcn CLI. Its output goes to the terminal unless `capture` is set, and a person at a
 * terminal answers its prompts.
 * @param {string[]} args
 * @param {{ capture?: boolean }} [options]
 * @returns {Promise<{ code: number, stdout: string, output: string }>}
 */
function shadcn(args, { capture = false } = {}) {
  return new Promise((resolve, reject) => {
    const fixes = new URL("./shadcn-fixes.js", import.meta.url).href
    const child = spawn(process.execPath, ["--import", fixes, shadcnCli().bin, ...args], {
      stdio: ["inherit", capture ? "pipe" : "inherit", capture ? "pipe" : "inherit"],
    })
    let stdout = ""
    let output = ""
    child.stdout?.on("data", (chunk) => {
      stdout += chunk
      output += chunk
    })
    child.stderr?.on("data", (chunk) => (output += chunk))
    child.on("error", reject)
    child.on("close", (code) => resolve({ code: code ?? 1, stdout, output }))
  })
}

/**
 * A release's item list.
 * @param {string} url
 * @returns {Promise<import("./hokusai.js").RegistryIndex>}
 */
async function fetchIndex(url) {
  let response
  try {
    response = await fetch(url)
  } catch (error) {
    const reason = error instanceof Error ? (error.cause ?? error).toString() : String(error)
    throw new UsageError(`Could not reach the Hokusai registry at ${url}: ${reason}`)
  }
  if (!response.ok) {
    throw new UsageError(`Could not read the Hokusai registry at ${url}: HTTP ${response.status}.`)
  }
  const index = JSON.parse(await response.text())
  if (!Array.isArray(index?.items)) {
    throw new UsageError(`${url} is not a registry: it lists no items.`)
  }
  return index
}

/**
 * Asks a yes or no question; no is the default.
 * @param {string} question
 */
async function confirm(question) {
  const prompt = createInterface({ input: process.stdin, output: process.stdout })
  try {
    return /^y(es)?$/i.test((await prompt.question(`${question} (y/N) `)).trim())
  } finally {
    prompt.close()
  }
}

/**
 * @typedef {{
 *   preset?: string,
 *   yes?: boolean,
 *   config?: string,
 *   force?: boolean,
 *   overwrite?: boolean,
 *   strict?: boolean,
 *   json?: boolean,
 *   set?: string[],
 *   cwd?: string,
 * }} Options
 * @typedef {import("./config.js").Catalogue} Catalogue
 * @typedef {import("./config.js").HokusaiConfig} HokusaiConfig
 */

/** Asks questions at the terminal, for the terminal setup. */
function terminalIo() {
  const prompt = createInterface({ input: process.stdin, output: process.stdout })
  return {
    io: {
      question: (/** @type {string} */ query) => prompt.question(query),
      write: (/** @type {string} */ text) => void process.stdout.write(text),
    },
    close: () => prompt.close(),
  }
}

/**
 * Writes the project's tokens into its stylesheet: a registry:theme item made from hokusai.json,
 * added as a local file, the way an exported preset installs.
 * @param {string} cwd
 * @param {HokusaiConfig} config
 * @param {Catalogue} catalogue
 */
async function applyTokens(cwd, config, catalogue) {
  const dir = mkdtempSync(path.join(tmpdir(), "hokusai-tokens-"))
  try {
    const file = path.join(dir, "hokusai-project.json")
    writeFileSync(file, JSON.stringify(themeItem(resolveConfig(config, catalogue), catalogue)))
    const { code, output } = await shadcn(["add", file, "--yes", "--cwd", cwd], { capture: true })
    if (code !== 0) {
      process.stderr.write(output)
      throw new UsageError("The shadcn CLI could not write the project's tokens.")
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

/**
 * Writes the project's defaults module from hokusai.json.
 * @param {string} cwd
 * @param {HokusaiConfig} config
 * @param {Catalogue} catalogue
 */
function writeDefaultsModule(cwd, config, catalogue) {
  const files = projectFiles(cwd, readComponentsJson(cwd) ?? {})
  mkdirSync(path.dirname(files.defaultsModule), { recursive: true })
  writeFileSync(
    files.defaultsModule,
    defaultsModuleText(resolveConfig(config, catalogue), catalogue, files.typescript),
  )
  return files
}

/**
 * Whether a configuration sets any token away from its preset, so the stylesheet needs more
 * than the preset's own values.
 * @param {HokusaiConfig} config
 * @param {Catalogue} catalogue
 */
function overridesTokens(config, catalogue) {
  const { tokens } = normalizeConfig(config, catalogue)
  return Object.values(tokens ?? {}).some((group) => Object.keys(group ?? {}).length > 0)
}

/**
 * Sets Hokusai up from this CLI's release, as hokusai.json says, or as a new hokusai.json says:
 * one the person brings with --config, the preset's recommended setup (--yes, or no terminal),
 * or the answers to a few questions at the terminal. A project that already has a shadcn or
 * Hokusai setup is changed only with consent: an answer at the terminal, or --force. An existing
 * hokusai.json is applied, never replaced: changing it is refresh's job.
 * @param {Options} options
 */
async function init(options) {
  const cwd = path.resolve(options.cwd ?? ".")
  const baseUrl = releaseBaseUrl(VERSION, process.env.HOKUSAI_REGISTRY_ORIGIN || undefined)
  const template = registryTemplate(baseUrl)
  const config = readComponentsJson(cwd)
  const current = hokusaiRegistry(config)
  const existing = readConfigFile(cwd)

  if (existing !== undefined && (options.preset || options.config)) {
    throw new UsageError(
      `This project's design system is set in ${CONFIG_FILE}, so init applies it as it is. To change it, run ${COMMAND} refresh ${options.preset ? `--preset ${options.preset}` : `--config ${options.config}`}.`,
    )
  }
  if (options.config && (options.yes || options.preset)) {
    throw new UsageError(
      `--config and ${options.yes ? "--yes" : "--preset"} each choose the setup: pass one.`,
    )
  }

  if (current) {
    const release = releaseOf(current)
    const on = release ? `Hokusai v${release}` : `Hokusai from ${current}`
    if (current !== template && options.force) {
      throw new UsageError(
        `This project is on ${on}, and this CLI installs v${VERSION}. hokusai init does not move a project to another release.` +
          (release
            ? ` To set it up again on its own release, run ${COMMAND}@${release} init --force.`
            : ""),
      )
    }
    if (current !== template || (!options.force && !interactive())) {
      console.log(
        `${on} is already set up in ${cwd}. Nothing changed.\n` +
          `Add components with ${COMMAND} add <name>.` +
          (current === template
            ? existing === undefined
              ? `\nTo set Hokusai up again, which resets your stylesheet's tokens to the default preset (or the one --preset names), replaces cn(), writes the default props it recommends to the defaults module and writes ${CONFIG_FILE}, run ${COMMAND} init --force.`
              : `\nTo write your stylesheet's tokens and defaults module again from ${CONFIG_FILE}, run ${COMMAND} init --force.`
            : ""),
      )
      return 0
    }
  }

  const index = await fetchIndex(indexUrl(template))
  const presets = presetItems(index)
  const named = options.preset ?? defaultPreset(index) ?? ""
  if (!existing && !options.config && !presets.has(named)) {
    throw new UsageError(
      `Unknown preset: ${named}. Hokusai v${VERSION} has ${[...presets.keys()].join(", ")}.`,
    )
  }

  if (config && !options.force) {
    const change = current
      ? existing === undefined
        ? `Hokusai v${VERSION} is already set up here. Setting it up again resets the tokens in your stylesheet to the ${named} preset, replaces cn() with Hokusai's, writes the defaults you choose to the defaults module and writes ${CONFIG_FILE}.`
        : `Hokusai v${VERSION} is already set up here. Setting it up again writes your stylesheet's tokens and the defaults module from ${CONFIG_FILE}, and replaces cn() with Hokusai's.`
      : `This project already has a shadcn/ui setup. Setting Hokusai up points components.json at Hokusai's style and adds the @hokusai registry, keeping your other registries; replaces cn() with Hokusai's; and replaces the theme variables in your stylesheet with Hokusai's tokens.`
    const keep = "Your components stay as they are."
    if (!interactive()) {
      throw new UsageError(
        `${change} ${keep}\nNothing changed. To go ahead, run ${COMMAND} init --force.`,
      )
    }
    if (!(await confirm(`${change} ${keep}\nContinue?`))) {
      console.log("Nothing changed.")
      return current ? 0 : 1
    }
  }

  const catalogue = await fetchCatalogue(template, cwd)
  /** @type {HokusaiConfig} */
  let project
  if (existing !== undefined) {
    project = checkedConfig(existing, catalogue, path.join(cwd, CONFIG_FILE))
  } else if (options.config) {
    const file = path.resolve(process.cwd(), options.config)
    project = checkedConfig(readJsonFile(file), catalogue, file)
  } else if (interactive() && !options.yes) {
    const { io, close } = terminalIo()
    try {
      project = await askSetup(io, catalogue, named)
    } finally {
      close()
    }
  } else {
    project = recommendedConfig(catalogue, named)
  }
  project = { ...project, $schema: schemaUrl(template) }
  const item = presets.get(project.preset)
  if (!item) throw new UsageError(`Unknown preset in ${CONFIG_FILE}: ${project.preset}.`)

  const { code } = await shadcn([
    "init",
    `${baseUrl}/${item}.json`,
    "--yes",
    "--no-reinstall",
    ...(config ? ["--force"] : []),
    "--cwd",
    cwd,
  ])
  if (code !== 0) return code
  if (hokusaiRegistry(readComponentsJson(cwd)) !== template) {
    throw new UsageError("The shadcn CLI stopped before it recorded Hokusai in components.json.")
  }
  if (overridesTokens(project, catalogue)) await applyTokens(cwd, project, catalogue)
  const files = writeDefaultsModule(cwd, project, catalogue)
  writeConfigFile(cwd, project, catalogue)

  const written = [CONFIG_FILE, files.stylesheet, files.defaultsModule]
    .filter((file) => file !== undefined)
    .map((file) => path.relative(cwd, path.resolve(cwd, file)))
  console.log(
    `\nHokusai is set up on the ${project.preset} preset${existing === undefined ? "" : `, as ${CONFIG_FILE} says`}.\n` +
      `${CONFIG_FILE} is your design system's source of truth; ${written.slice(1).join(" and ")} are generated from it. Commit them together:\n` +
      written.map((file) => `  ${file}`).join("\n"),
  )
  return 0
}

/**
 * Adds Hokusai items by name from the release the project is set up with. Files that differ
 * from Hokusai's are replaced only with consent: an answer at the terminal, or --overwrite.
 * @param {string[]} names
 * @param {Options} options
 */
async function add(names, options) {
  if (names.length === 0) throw new UsageError(`Name the items to add: ${COMMAND} add button`)
  const cwd = path.resolve(options.cwd ?? ".")
  const template = hokusaiRegistry(readComponentsJson(cwd))
  if (!template) {
    throw new UsageError(`Hokusai is not set up in ${cwd}. Run ${COMMAND} init first.`)
  }
  const index = await fetchIndex(indexUrl(template))
  const { items, errors } = resolveItems(names, index, process.cwd())
  if (errors.length) {
    const release = releaseOf(template)
    const list = `https://github.com/${REPOSITORY}/blob/${release ? `v${release}` : "main"}/README.md`
    throw new UsageError(
      `${errors.join("\n")}\nNothing changed. Hokusai's items are listed at ${list}`,
    )
  }

  const project = readConfigFile(cwd)
  const shippedPresets = names.filter((name) =>
    index.items.some((each) => each.type === "registry:theme" && each.name === name),
  )
  const presetArgs = [
    ...shippedPresets,
    ...names.filter(
      (name) =>
        !shippedPresets.includes(name) &&
        (/^\.{0,2}\//.test(name) || name.endsWith(".json")) &&
        isThemeFile(path.resolve(process.cwd(), name)),
    ),
  ]
  if (project !== undefined && presetArgs.length) {
    const [shipped] = shippedPresets
    const change = shipped
      ? `To move the project to ${shipped}, run ${COMMAND} refresh --preset ${shipped.replace(/^preset-/, "")}`
      : `To change them, run ${COMMAND} refresh`
    throw new UsageError(
      `This project's tokens come from ${CONFIG_FILE}, so add does not replace them. ${change}, which shows every change before it writes any.\nNothing changed.`,
    )
  }

  const catalogue = project !== undefined ? await fetchCatalogue(template, cwd) : undefined
  const config = catalogue && checkedConfig(project, catalogue, path.join(cwd, CONFIG_FILE))

  const flags = [...(options.overwrite ? ["--overwrite"] : []), "--cwd", cwd]
  const code = await addItems(items, flags, options)
  if (code !== 0) return code
  if (catalogue && config) keepDefaultsModule(cwd, config, catalogue)
  else if (presetArgs.length) {
    console.log(
      `\nThis project has no ${CONFIG_FILE}. Run ${COMMAND} refresh to adopt its current setup, so later changes come with a preview.`,
    )
  }
  return 0
}

/**
 * Whether a local registry item file is a theme: an exported preset.
 * @param {string} file
 */
function isThemeFile(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"))?.type === "registry:theme"
  } catch {
    return false
  }
}

/**
 * After an add, the project's defaults module is still the one hokusai.json generates: created
 * if it is missing, and never rewritten; a module that drifted is reported, for refresh or
 * init --force to fix.
 * @param {string} cwd
 * @param {HokusaiConfig} config
 * @param {Catalogue} catalogue
 */
function keepDefaultsModule(cwd, config, catalogue) {
  const files = projectFiles(cwd, readComponentsJson(cwd) ?? {})
  const expected = defaultsModuleText(resolveConfig(config, catalogue), catalogue, files.typescript)
  const where = path.relative(cwd, files.defaultsModule)
  if (!existsSync(files.defaultsModule)) {
    writeDefaultsModule(cwd, config, catalogue)
    console.log(`Wrote ${where} from ${CONFIG_FILE}. Commit it with ${CONFIG_FILE}.`)
  } else if (readFileSync(files.defaultsModule, "utf8") !== expected) {
    console.warn(
      `hokusai: ${where} differs from what ${CONFIG_FILE} generates, so components follow defaults ${CONFIG_FILE} does not record. Run ${COMMAND} check for details.`,
    )
  }
}

/**
 * Runs the shadcn CLI's add, asking before it overwrites a changed file at a terminal and
 * refusing to overwrite one without a terminal unless --overwrite says so.
 * @param {string[]} items
 * @param {string[]} flags
 * @param {Options} options
 */
async function addItems(items, flags, options) {
  if (interactive()) return (await shadcn(["add", ...items, ...flags])).code

  // Without a terminal the shadcn CLI cannot ask before it overwrites a file, and quits at the
  // question having written nothing. So check first, and change nothing if a file would be lost.
  if (!options.overwrite) {
    const dryRun = await shadcn(["add", ...items, "--dry-run", "--yes", ...flags], {
      capture: true,
    })
    if (dryRun.code !== 0) {
      process.stderr.write(dryRun.output)
      return dryRun.code
    }
    const overwrites = dryRunOverwrites(dryRun.stdout)
    if (overwrites.length) {
      throw new UsageError(
        `These files differ from Hokusai's, and adding would overwrite them:\n` +
          overwrites.map((file) => `  - ${file}`).join("\n") +
          `\nNothing changed. Run the command in a terminal to choose file by file, or add --overwrite to replace them.`,
      )
    }
  }
  return (await shadcn(["add", ...items, "--yes", ...flags])).code
}

/**
 * Checks the project against its hokusai.json: drift is an error, call-site overrides warnings.
 * @param {Options} options
 */
async function check(options) {
  const cwd = path.resolve(options.cwd ?? ".")
  const componentsJson = readComponentsJson(cwd)
  const template = hokusaiRegistry(componentsJson)
  if (!componentsJson || !template) {
    throw new UsageError(`Hokusai is not set up in ${cwd}. Run ${COMMAND} init first.`)
  }
  const catalogue = await fetchCatalogue(template, cwd)
  const report = checkProject(cwd, componentsJson, template, catalogue)
  const failed = report.errors.length > 0 || (options.strict === true && report.warnings.length > 0)
  if (options.json) console.log(JSON.stringify({ ok: !failed, ...report }, null, 2))
  else console.log(formatReport(report, options.strict === true))
  return failed ? 1 : 0
}

/**
 * Whether a --preset value names a file rather than a preset.
 * @param {string} value
 */
const isPresetFile = (value) => /^\.{0,2}\//.test(value) || value.endsWith(".json")

/**
 * The proposal a --preset value makes: a shipped preset by its name, or an exported preset file,
 * read back into the shipped preset nearest it and the values that differ, keeping the project's
 * defaults.
 * @param {string} value
 * @param {HokusaiConfig} current
 * @param {Catalogue} catalogue
 * @returns {Partial<HokusaiConfig>}
 */
function presetProposal(value, current, catalogue) {
  if (!isPresetFile(value)) {
    const named = value.replace(/^preset-/, "")
    if (named !== value && catalogue.presets.some((each) => each.name === named)) {
      throw new UsageError(
        `--preset takes the preset's name, not its registry item: run ${COMMAND} refresh --preset ${named}.`,
      )
    }
    try {
      return { preset: presetOf(catalogue, value).name }
    } catch (error) {
      if (error instanceof ConfigError) throw new UsageError(error.message)
      throw error
    }
  }
  const file = path.resolve(process.cwd(), value)
  const item = /** @type {any} */ (readJsonFile(file))
  if (item?.type !== "registry:theme") {
    throw new UsageError(`${value} is not an exported preset (a registry:theme item).`)
  }
  const { config, missing } = configFromDeclarations(
    catalogue,
    themeItemDeclarations(item),
    resolveConfig(current, catalogue).defaults,
  )
  if (missing.length) {
    throw new UsageError(
      `${value} leaves out ${missing.length} token${missing.length === 1 ? "" : "s"} a preset sets (${missing.slice(0, 3).join(", ")}${missing.length > 3 ? ", ..." : ""}), so it is not a whole preset. Export it again from the showcase.`,
    )
  }
  return config
}

/**
 * Changes the design system: works out a proposal's every change and where it lands, shows them,
 * and writes hokusai.json, the stylesheet's tokens and the defaults module together, after a yes
 * at the terminal or with --yes. Without either it changes nothing. A project set up before
 * hokusai.json is adopted first, read back from its stylesheet and defaults module.
 * @param {Options} options
 */
async function refresh(options) {
  const cwd = path.resolve(options.cwd ?? ".")
  const componentsJson = readComponentsJson(cwd)
  const template = hokusaiRegistry(componentsJson)
  if (!componentsJson || !template) {
    throw new UsageError(`Hokusai is not set up in ${cwd}. Run ${COMMAND} init first.`)
  }
  const catalogue = await fetchCatalogue(template, cwd)
  const files = projectFiles(cwd, componentsJson)
  const existing = readConfigFile(cwd)

  /** @type {HokusaiConfig} */
  let current
  /** @type {Parameters<typeof formatPlan>[1]["adopted"]} */
  let adopted
  if (existing === undefined) {
    const adoption = adoptProject(files, catalogue)
    current = adoption.config
    adopted = {
      preset: current.preset,
      overrides: Object.values(current.tokens ?? {}).reduce(
        (count, group) => count + Object.keys(group ?? {}).length,
        0,
      ),
      ignored: adoption.ignored,
      missing: adoption.missing,
    }
  } else {
    current = checkedConfig(existing, catalogue, path.join(cwd, CONFIG_FILE))
  }

  let next = current
  if (options.config) {
    const file = path.resolve(process.cwd(), options.config)
    const proposal = readJsonFile(file)
    if (typeof proposal !== "object" || proposal === null || Array.isArray(proposal)) {
      throw new UsageError(`${options.config} must hold a hokusai.json object.`)
    }
    next = checkedConfig(
      mergeProposal(next, /** @type {Partial<HokusaiConfig>} */ (proposal), catalogue),
      catalogue,
      options.config,
    )
  }
  if (options.preset) {
    next = mergeProposal(next, presetProposal(options.preset, next, catalogue), catalogue)
  }
  for (const assignment of options.set ?? []) {
    try {
      next = mergeProposal(next, parseAssignment(assignment, catalogue), catalogue)
    } catch (error) {
      if (error instanceof ConfigError) throw new UsageError(error.message)
      throw error
    }
  }
  next = normalizeConfig(
    { ...checkedConfig(next, catalogue, "The proposal"), $schema: schemaUrl(template) },
    catalogue,
  )

  const from = resolveConfig(current, catalogue)
  const to = resolveConfig(next, catalogue)
  if (!files.stylesheet || !existsSync(files.stylesheet)) {
    throw new UsageError(
      `components.json names no stylesheet Hokusai can find (tailwind.css${files.stylesheet ? `: ${path.relative(cwd, files.stylesheet)}` : ""}), so refresh cannot write the tokens. Nothing changed.`,
    )
  }
  const changes = planChanges(from, to, scanProject(cwd, files, catalogue), catalogue)
  const drift = adopted ? [] : driftOf(files, from, catalogue)
  const schemaChanged = existing !== undefined && current.$schema !== next.$schema
  const hints = []
  const presetChange = changes.find((change) => change.kind === "preset")
  if (presetChange?.kind === "preset") {
    const recommended = recommendedConfig(catalogue, presetChange.to).defaults ?? {}
    const differ = []
    for (const [component, props] of Object.entries(recommended)) {
      for (const [prop, value] of Object.entries(props)) {
        if (to.defaults[component]?.[prop] !== value) differ.push(`${component}.${prop}=${value}`)
      }
    }
    if (differ.length) {
      hints.push(
        `Defaults stay as they are. ${presetChange.to} recommends ${differ.join(", ")}; to take ${differ.length === 1 ? "it" : "them"}, add ${differ.map((each) => `--set ${each}`).join(" ")}.`,
      )
    }
  }
  const work = adopted !== undefined || changes.length > 0 || drift.length > 0 || schemaChanged
  const written = [CONFIG_FILE, files.stylesheet, files.defaultsModule]
    .filter((file) => file !== undefined)
    .map((file) => path.relative(cwd, path.resolve(cwd, /** @type {string} */ (file))))

  /** @param {boolean} applied */
  const report = (applied) => ({
    release: releaseOf(template) ?? template,
    adopted: adopted !== undefined,
    applied,
    changes,
    drift,
    ...(applied ? { files: written } : {}),
    config: next,
  })

  if (!work) {
    if (options.json) console.log(JSON.stringify(report(false), null, 2))
    else console.log(`hokusai.json already says this. Nothing changed.`)
    return 0
  }
  if (!options.json) {
    console.log(
      formatPlan(changes, {
        adopted,
        drift,
        hints,
      }) ||
        (current.$schema === undefined
          ? `hokusai.json has no $schema; applying adds this release's, ${next.$schema}.`
          : `hokusai.json's $schema is ${current.$schema}; applying points it at this release's, ${next.$schema}.`),
    )
  }

  let apply = options.yes === true
  if (!apply && !options.json && interactive()) {
    apply = await confirm(adopted && !changes.length ? "\nAdopt?" : "\nApply?")
  }
  if (!apply) {
    if (options.json) console.log(JSON.stringify(report(false), null, 2))
    else {
      console.log(
        `\nNothing changed.${interactive() ? "" : ` To apply, run the same command with --yes, after the person who owns the design system has seen this.`}`,
      )
    }
    return 0
  }

  if (driftOf(files, to, catalogue).some((each) => !each.startsWith("the defaults module"))) {
    await applyTokens(cwd, next, catalogue)
  }
  const module = defaultsModuleText(to, catalogue, files.typescript)
  if (!existsSync(files.defaultsModule) || readFileSync(files.defaultsModule, "utf8") !== module) {
    writeDefaultsModule(cwd, next, catalogue)
  }
  writeConfigFile(cwd, next, catalogue)
  if (options.json) console.log(JSON.stringify(report(true), null, 2))
  else {
    console.log(
      `\n${adopted ? "Adopted" : "Applied"}. Commit these together:\n` +
        written.map((file) => `  ${file}`).join("\n"),
    )
  }
  return 0
}

/**
 * Prints the project's design system: the release, hokusai.json and what it resolves to, the
 * tokens per mode and every default. With --json, for a script or an agent.
 * @param {Options} options
 */
async function showConfig(options) {
  const cwd = path.resolve(options.cwd ?? ".")
  const componentsJson = readComponentsJson(cwd)
  const template = hokusaiRegistry(componentsJson)
  if (!componentsJson || !template) {
    throw new UsageError(`Hokusai is not set up in ${cwd}. Run ${COMMAND} init first.`)
  }
  const existing = readConfigFile(cwd)
  if (existing === undefined) {
    throw new UsageError(
      `This project has no ${CONFIG_FILE}. Run ${COMMAND} refresh to adopt its current setup.`,
    )
  }
  const catalogue = await fetchCatalogue(template, cwd)
  const config = checkedConfig(existing, catalogue, path.join(cwd, CONFIG_FILE))
  const { defaults, ...tokens } = resolveConfig(config, catalogue)
  if (options.json) {
    console.log(
      JSON.stringify(
        { release: releaseOf(template) ?? template, config, tokens, defaults },
        null,
        2,
      ),
    )
    return 0
  }
  const overrides = Object.values(config.tokens ?? {}).reduce(
    (count, group) => count + Object.keys(group ?? {}).length,
    0,
  )
  const lines = [
    `Hokusai v${releaseOf(template) ?? "?"}, the ${config.preset} preset with ${overrides} token value${overrides === 1 ? "" : "s"} of its own.`,
    "",
    "Defaults:",
  ]
  for (const [component, entry] of Object.entries(catalogue.components)) {
    for (const [prop, spec] of Object.entries(entry.props)) {
      const value = defaults[component]?.[prop]
      const label =
        spec.type === "enum"
          ? (spec.labels[String(value)] ?? String(value))
          : `${value}${spec.unit ?? ""}`
      lines.push(`  ${component}.${prop}  ${label}`)
    }
  }
  console.log(lines.join("\n"))
  return 0
}

/**
 * Runs the CLI and returns its exit code.
 * @param {string[]} argv
 */
export async function main(argv) {
  try {
    const { values, positionals } = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        preset: { type: "string", short: "p" },
        yes: { type: "boolean", short: "y" },
        config: { type: "string" },
        force: { type: "boolean", short: "f" },
        strict: { type: "boolean" },
        json: { type: "boolean" },
        set: { type: "string", multiple: true },
        overwrite: { type: "boolean", short: "o" },
        cwd: { type: "string", short: "c" },
        version: { type: "boolean", short: "v" },
        help: { type: "boolean", short: "h" },
      },
    })
    const [command, ...rest] = positionals
    if (values.version) {
      console.log(`hokusai ${VERSION} (Hokusai v${VERSION}, shadcn ${shadcnCli().version})`)
      return 0
    }
    if (values.help || !command || command === "help") {
      console.log(USAGE)
      return 0
    }
    const only = (/** @type {string} */ name, /** @type {(keyof typeof values)[]} */ allowed) => {
      const others = /** @type {(keyof typeof values)[]} */ ([
        "preset",
        "yes",
        "config",
        "force",
        "overwrite",
        "strict",
        "json",
        "set",
      ]).filter((option) => values[option] !== undefined && !allowed.includes(option))
      if (others.length) {
        throw new UsageError(
          `${name} does not take ${others.map((option) => `--${option}`).join(" or ")}. Run hokusai --help.`,
        )
      }
    }
    if (command === "init") {
      if (rest.length) throw new UsageError(`init takes no items. To add some, run ${COMMAND} add.`)
      only("init", ["preset", "yes", "config", "force"])
      return await init(values)
    }
    if (command === "add") {
      only("add", ["overwrite"])
      return await add(rest, values)
    }
    if (command === "check") {
      if (rest.length) throw new UsageError("check takes no arguments.")
      only("check", ["strict", "json"])
      return await check(values)
    }
    if (command === "refresh") {
      if (rest.length) {
        throw new UsageError(
          `refresh takes its proposal as options, such as --preset ${rest[0]} or --set ${rest[0]}. Run hokusai --help.`,
        )
      }
      only("refresh", ["preset", "config", "set", "json", "yes"])
      return await refresh(values)
    }
    if (command === "config") {
      if (rest.length) throw new UsageError("config takes no arguments.")
      only("config", ["json"])
      return await showConfig(values)
    }
    throw new UsageError(`Unknown command: ${command}. Run hokusai --help.`)
  } catch (error) {
    const known = error instanceof UsageError || (error instanceof TypeError && "code" in error)
    console.error(known ? `hokusai: ${error.message}` : error)
    return 1
  }
}
