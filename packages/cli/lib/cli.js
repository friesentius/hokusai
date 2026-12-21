/**
 * The `hokusai` command. init, add, update, remove and migrate run Hokusai's own install engine
 * (./engine): no shadcn CLI, no components.json.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { createInterface } from "node:readline/promises"
import { parseArgs } from "node:util"

import { parse } from "postcss"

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
  themeOfSelector,
  themeSelector,
  themeTokens,
} from "./config.js"

import {
  COMMAND,
  defaultPreset,
  hokusaiRegistry,
  presetItems,
  readComponentsJson,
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
import { applyLeaves, installCss, leaves, policyFor } from "./engine/css.js"
import {
  addItems as installItems,
  describeInstall,
  ensurePackages,
  migrateProject,
  noPresetValues,
  removeItems,
  requireLock,
  setUp,
  structureOnlyAtFirstInit,
  updateProject,
  verifyProject,
} from "./engine/install.js"
import { EXTERNAL, LOCK_FILE, readLock } from "./engine/project.js"
import { openRegistry, registryBase } from "./engine/registry.js"
import { cssOf } from "./engine/shadcn-format.js"
import { askSetup } from "./questions.js"
import { adoptProject, driftOf, formatPlan, planChanges, scanProject } from "./refresh.js"
import { openBrowser, readBundle, serveSetup } from "./serve.js"

export const USAGE = `Usage: hokusai <command> [options]

Commands:
  init               Set up Hokusai from hokusai.json, or create it: tokens, motion system, base
                     styles, cn(), a preset and the project's default props.
  add <items...>     Add Hokusai components, patterns or the agent skill by name.
  update             Move the project to this CLI's release, merging Hokusai's changes into
                     the files you changed. Shows those first.
  remove <items...>  Remove items: the files you did not change and their CSS.
  migrate            Move a project installed through the shadcn CLI (components.json) to
                     Hokusai's own install: records what is installed, then removes
                     components.json's Hokusai entry and the shadcn package.
  check              Check the project still matches hokusai.json.
  refresh            Change the design system: show every change and where it lands, then
                     write hokusai.json, the stylesheet's tokens and the defaults module.
                     A project without hokusai.json is adopted first, as it is.
  config             Print the project's design system: hokusai.json and what it resolves to.

Options:
  -p, --preset <name>  init: the preset to start from: sumi (default), ember or ledger.
                       refresh: move to this preset, or to an exported preset file.
      --no-values      init: install structure only: the token mapping, motion and
                       utilities, and no token values, which your own CSS defines.
                       hokusai-lock.json records it, and every later command keeps to it.
  -y, --yes            init: take the preset's recommended setup without asking.
                       refresh, update: apply without asking.
      --config <file>  init: set the project up from this hokusai.json.
                       refresh: propose this hokusai.json, whole or in part.
      --set <a=b>      refresh: propose one value, such as button.size=sm,
                       light.primary=oklch(0.55 0.2 260) or themes.midnight.mode=dark (a
                       named theme, switched with data-theme). Repeat it for more.
      --open           init: set the project up in your browser, with a live preview.
                       refresh: review and change the proposal in your browser, beside how
                       the components look now; applying there writes it.
  -f, --force          init: go ahead in a project that already has a shadcn or Hokusai setup.
                       remove: remove files you changed, and items your code imports.
  -o, --overwrite      add: replace existing files that differ from Hokusai's, and move
                       packages on an earlier major forward to the versions items need.
                       update: take Hokusai's file where your changes conflict with it.
      --dry-run        add, update, remove, migrate: show what would change; change nothing.
      --strict         check: fail on warnings too.
      --json           check, refresh, config, update: print JSON. refresh --json never
                       asks.
  -c, --cwd <dir>      The project directory. Defaults to the current directory.
  -v, --version        Print the version.
  -h, --help           Print this help.

Examples:
  ${COMMAND} init
  ${COMMAND} init --yes --preset ember
  ${COMMAND} init --yes --no-values
  ${COMMAND} add button dialog card
  ${COMMAND} update
  ${COMMAND} check
  ${COMMAND} refresh --set button.size=sm
  ${COMMAND} refresh --open
  ${COMMAND} refresh --preset ember --yes`

/** Whether a person can answer prompts. */
const interactive = () => Boolean(process.stdin.isTTY)

/** The registry of this CLI's release, in Hokusai's own format. */
const ownRegistry = () => registryBase(VERSION)

/**
 * A registry's item list in the shape the name and preset helpers read: shadcn's item types.
 * @param {import("./engine/registry.js").Registry} registry
 * @returns {import("./hokusai.js").RegistryIndex}
 */
const indexOf = (registry) => ({
  items: registry.index.items.map((entry) => ({
    name: entry.name,
    type: `registry:${entry.type}`,
  })),
})

/**
 * Where a project's Hokusai comes from: its lock, or for a project still installed through the
 * shadcn CLI, its components.json; as the registry and paths the project commands read.
 * @param {string} cwd
 * @returns {{ lock?: import("./engine/project.js").Lock, registry: string,
 *   componentsJson: import("./project.js").ComponentsJson } | undefined}
 */
function setupOf(cwd) {
  const lock = readLock(cwd)
  if (lock) {
    return {
      lock,
      registry: lock.registry,
      componentsJson: {
        tsx: lock.project.tsx,
        tailwind: { css: lock.project.stylesheet },
        aliases: lock.project.aliases,
        values: lock.project.values,
      },
    }
  }
  const componentsJson = readComponentsJson(cwd)
  const registry = hokusaiRegistry(componentsJson)
  return componentsJson && registry ? { registry, componentsJson } : undefined
}

/**
 * The project's setup, or a usage error saying to run init.
 * @param {string} cwd
 */
function requireSetup(cwd) {
  const setup = setupOf(cwd)
  if (!setup) throw new UsageError(`Hokusai is not set up in ${cwd}. Run ${COMMAND} init first.`)
  return setup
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
 *   open?: boolean,
 *   dryRun?: boolean,
 *   noValues?: boolean,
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
 * Writes a theme's tokens into the project's stylesheet, merged by PostCSS: its font packages
 * first, so a failed install leaves the stylesheet as it was.
 * @param {string} cwd
 * @param {ReturnType<typeof themeItem>} item
 */
function writeTheme(cwd, item) {
  const { componentsJson } = requireSetup(cwd)
  const css = componentsJson.tailwind?.css
  const stylesheet = css ? path.resolve(cwd, css) : undefined
  if (!stylesheet || !existsSync(stylesheet)) {
    throw new UsageError(`Found no stylesheet to write the tokens to (${css ?? "none named"}).`)
  }
  // Progress goes to stderr: refresh --json prints only its JSON on stdout.
  ensurePackages(cwd, item.dependencies ?? [], { log: (text) => console.error(text) })
  const before = readFileSync(stylesheet, "utf8")
  const after = installCss(before, cssOf(/** @type {any} */ (item)) ?? "", policyFor("theme")).css
  if (after !== before) writeFileSync(stylesheet, after)
}

/**
 * Writes the project's tokens into its stylesheet: a theme made from hokusai.json, the way an
 * exported preset installs, with a block for each named theme. The blocks of themes hokusai.json
 * no longer names (`removed`) lose the tokens Hokusai wrote into them, and go when nothing else
 * is left in them.
 * @param {string} cwd
 * @param {HokusaiConfig} config
 * @param {Catalogue} catalogue
 * @param {string[]} [removed] The themes a refresh took out.
 */
async function applyTokens(cwd, config, catalogue, removed = []) {
  writeTheme(cwd, themeItem(resolveConfig(config, catalogue), catalogue))
  if (!removed.length) return
  const stylesheet = path.resolve(cwd, requireSetup(cwd).componentsJson.tailwind?.css ?? "")
  const before = readFileSync(stylesheet, "utf8")
  const owned = new Set(
    [...catalogue.tokens.color, ...catalogue.tokens.elevation].map((name) => `--${name}`),
  )
  const gone = [...leaves(parse(before)).values()]
    .filter(
      (leaf) =>
        leaf.path.length === 1 &&
        removed.includes(themeOfSelector(leaf.path[0] ?? "") ?? "") &&
        owned.has(leaf.key),
    )
    .map((leaf) => ({ id: [...leaf.path, leaf.key].join(" > ") }))
  const after = gone.length ? applyLeaves(before, gone) : before
  if (after !== before) writeFileSync(stylesheet, after)
}

/**
 * Writes the project's defaults module from hokusai.json.
 * @param {string} cwd
 * @param {HokusaiConfig} config
 * @param {Catalogue} catalogue
 */
function writeDefaultsModule(cwd, config, catalogue) {
  const files = projectFiles(cwd, setupOf(cwd)?.componentsJson ?? {})
  mkdirSync(path.dirname(files.defaultsModule), { recursive: true })
  writeFileSync(
    files.defaultsModule,
    defaultsModuleText(resolveConfig(config, catalogue), catalogue, files.typescript),
  )
  return files
}

/**
 * Whether a configuration sets any token away from its preset, or names a theme, so the
 * stylesheet needs more than the preset's own values.
 * @param {HokusaiConfig} config
 * @param {Catalogue} catalogue
 */
function overridesTokens(config, catalogue) {
  const { tokens, themes } = normalizeConfig(config, catalogue)
  return (
    Object.values(tokens ?? {}).some((group) => Object.keys(group ?? {}).length > 0) ||
    Object.keys(themes ?? {}).length > 0
  )
}

/**
 * A hokusai.json the browser sent, as an object for the release's checks.
 * @param {unknown} body
 * @returns {Partial<HokusaiConfig>}
 */
function sentConfig(body) {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new UsageError("The setup sent something that is not a hokusai.json object.")
  }
  return /** @type {Partial<HokusaiConfig>} */ (body)
}

/**
 * Whether this copy of the CLI can serve the visual setup: its page is built in, for this
 * release. Only then is it offered at the terminal.
 */
function canServeSetup() {
  try {
    readBundle()
    return true
  } catch (error) {
    if (error instanceof UsageError) return false
    throw error
  }
}

/**
 * Serves the visual setup, opens it in the browser and waits for the person to finish there.
 * @param {Parameters<typeof serveSetup>[1]} handlers
 * @param {string} page The page's address on the server, such as `/?setup`.
 * @param {string} what What the page is, for the message.
 */
async function inBrowser(handlers, page, what) {
  const served = await serveSetup(readBundle(), handlers, { path: page })
  console.log(
    `\nOpening the ${what} in your browser. If it does not open, go to:\n  ${served.url}\n` +
      "Nothing is written until you finish there. Press Ctrl+C to stop.",
  )
  openBrowser(served.url)
  const outcome = await served.outcome
  if (outcome.action === "cancel") console.log("Cancelled in the browser. Nothing changed.")
  if (outcome.action === "interrupt") console.log("\nStopped. Nothing changed.")
  return outcome
}

/**
 * Sets Hokusai up from this CLI's release, as hokusai.json says, or as a new hokusai.json says:
 * one the person brings with --config, the preset's recommended setup (--yes, or no terminal),
 * the visual setup in the browser (--open, or chosen at the terminal), or the answers to a few
 * questions at the terminal. A project that already has a shadcn or
 * Hokusai setup is changed only with consent: an answer at the terminal, or --force. An existing
 * hokusai.json is applied, never replaced: changing it is refresh's job.
 * @param {Options} options
 */
async function init(options) {
  const cwd = path.resolve(options.cwd ?? ".")
  const registryUrl = ownRegistry()
  const config = readComponentsJson(cwd)
  const lock = readLock(cwd)
  const current = lock?.registry
  const existing = readConfigFile(cwd)

  if (options.noValues && lock && lock.project.values !== EXTERNAL) {
    throw new UsageError(structureOnlyAtFirstInit)
  }
  // A structure-only install: chosen now, or recorded by the init that set the project up.
  const external = options.noValues === true || lock?.project.values === EXTERNAL
  if (external && options.open) {
    throw new UsageError(
      `The visual setup (--open) chooses token values, and a structure-only install leaves every value to your own CSS. Run init without --open.`,
    )
  }
  if (existing !== undefined && (options.preset || options.config)) {
    throw new UsageError(
      `This project's design system is set in ${CONFIG_FILE}, so init applies it as it is. To change it, run ${COMMAND} refresh ${options.preset ? `--preset ${options.preset}` : `--config ${options.config}`}.`,
    )
  }
  if (existing !== undefined && options.open) {
    throw new UsageError(
      `This project's design system is set in ${CONFIG_FILE}, so init applies it as it is. To change it in your browser, run ${COMMAND} refresh --open.`,
    )
  }
  if ([options.config, options.yes, options.open].filter(Boolean).length > 1) {
    throw new UsageError("--config, --yes and --open each choose the setup: pass one.")
  }
  if (options.config && options.preset) {
    throw new UsageError("--config and --preset each choose the setup: pass one.")
  }
  if (!lock && hokusaiRegistry(config)) {
    throw new UsageError(
      `This project was set up through the shadcn CLI (components.json). Run ${COMMAND} migrate once to move it to Hokusai's own install; then init, add and update work here.`,
    )
  }
  if (options.open) readBundle()

  if (current) {
    const release = releaseOf(current)
    const on = release ? `Hokusai v${release}` : `Hokusai from ${current}`
    if (current !== registryUrl && options.force) {
      throw new UsageError(
        `This project is on ${on}, and this CLI installs v${VERSION}. hokusai init does not move a project to another release.` +
          (release
            ? ` To set it up again on its own release, run ${COMMAND}@${release} init --force.`
            : ""),
      )
    }
    if (current !== registryUrl || (!options.force && !interactive())) {
      console.log(
        `${on} is already set up in ${cwd}. Nothing changed.\n` +
          `Add components with ${COMMAND} add <name>.` +
          (current === registryUrl
            ? existing === undefined
              ? `\nTo set Hokusai up again, which resets your stylesheet's tokens to the default preset (or the one --preset names), replaces cn(), writes the default props it recommends to the defaults module and writes ${CONFIG_FILE}, run ${COMMAND} init --force.`
              : `\nTo write your stylesheet's tokens and defaults module again from ${CONFIG_FILE}, run ${COMMAND} init --force.`
            : ""),
      )
      return 0
    }
  }

  const registry = await openRegistry(registryUrl)
  const index = indexOf(registry)
  const presets = presetItems(index)
  const named = options.preset ?? defaultPreset(index) ?? ""
  if (!existing && !options.config && !presets.has(named)) {
    throw new UsageError(
      `Unknown preset: ${named}. Hokusai v${VERSION} has ${[...presets.keys()].join(", ")}.`,
    )
  }

  if ((current || config) && !options.force) {
    const change = current
      ? external
        ? `Hokusai v${VERSION} is already set up here, structure only. Setting it up again writes the structure to your stylesheet, replaces cn() with Hokusai's, writes the defaults ${existing === undefined ? "you choose" : `from ${CONFIG_FILE}`} to the defaults module${existing === undefined ? ` and writes ${CONFIG_FILE}` : ""}. Your token values stay as they are.`
        : existing === undefined
          ? `Hokusai v${VERSION} is already set up here. Setting it up again resets the tokens in your stylesheet to the ${named} preset, replaces cn() with Hokusai's, writes the defaults you choose to the defaults module and writes ${CONFIG_FILE}.`
          : `Hokusai v${VERSION} is already set up here. Setting it up again writes your stylesheet's tokens and the defaults module from ${CONFIG_FILE}, and replaces cn() with Hokusai's.`
      : `This project already has a shadcn/ui setup. Setting Hokusai up leaves components.json and your other registries as they are; replaces cn() with Hokusai's; and replaces the theme variables in your stylesheet with Hokusai's tokens.`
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

  const catalogue = await fetchCatalogue(registryUrl, cwd)
  /** @type {HokusaiConfig} */
  let project
  if (existing !== undefined) {
    project = checkedConfig(existing, catalogue, path.join(cwd, CONFIG_FILE))
  } else if (options.config) {
    const file = path.resolve(process.cwd(), options.config)
    project = checkedConfig(readJsonFile(file), catalogue, file)
  } else {
    /** @type {Awaited<ReturnType<typeof askSetup>> | undefined} */
    let chosen = options.open ? "visual" : undefined
    if (chosen === undefined && interactive() && !options.yes) {
      const { io, close } = terminalIo()
      try {
        chosen = await askSetup(io, catalogue, named, {
          visual: canServeSetup() && !external,
        })
      } finally {
        close()
      }
    }
    if (chosen === "visual") {
      const outcome = await inBrowser(
        {
          session: { mode: "setup", release: VERSION, preset: named },
          accept: (body) =>
            checkedConfig(
              { ...sentConfig(body), $schema: schemaUrl(registryUrl) },
              catalogue,
              "The setup",
            ),
        },
        // The preset travels in the session, not the address: on Windows, `start` cuts an
        // address at its first "&", which would lose the session key after it.
        "/?setup",
        "visual setup",
      )
      if (outcome.action !== "finish") return outcome.action === "interrupt" ? 130 : 1
      project = /** @type {HokusaiConfig} */ (outcome.value)
    } else {
      project = chosen ?? recommendedConfig(catalogue, named)
    }
  }
  project = { ...project, $schema: schemaUrl(registryUrl) }
  const item = presets.get(project.preset)
  if (!item) throw new UsageError(`Unknown preset in ${CONFIG_FILE}: ${project.preset}.`)
  if (external && overridesTokens(project, catalogue)) {
    throw new UsageError(
      `${options.config ?? CONFIG_FILE} sets token values ("tokens" or "themes"), and a structure-only install leaves every value to your own CSS. Nothing changed. Set those values in your CSS, and take them out of ${options.config ?? CONFIG_FILE}.`,
    )
  }

  const installed = await setUp(
    cwd,
    { registry: registryUrl, base: item },
    {
      force: Boolean(options.force || current || config),
      values: external ? EXTERNAL : undefined,
      log: (text) => console.log(text),
      ask: interactive() ? confirm : undefined,
    },
  )
  console.log(describeInstall(installed, componentsOf(cwd)))
  if (!external && overridesTokens(project, catalogue)) await applyTokens(cwd, project, catalogue)
  const files = writeDefaultsModule(cwd, project, catalogue)
  writeConfigFile(cwd, project, catalogue)

  const written = [CONFIG_FILE, files.stylesheet, files.defaultsModule]
    .filter((file) => file !== undefined)
    .map((file) => path.relative(cwd, path.resolve(cwd, file)))
  // A structure-only project's stylesheet holds no value hokusai.json gives.
  const generated = written.slice(external ? 2 : 1)
  console.log(
    `\nHokusai is set up on the ${project.preset} preset${external ? ", structure only" : ""}${existing === undefined ? "" : `, as ${CONFIG_FILE} says`}.\n` +
      `${CONFIG_FILE} is your design system's source of truth; ${generated.join(" and ")} ${generated.length === 1 ? "is" : "are"} generated from it. ${LOCK_FILE} records what Hokusai installed. Commit them together:\n` +
      [...written, LOCK_FILE].map((file) => `  ${file}`).join("\n"),
  )
  if (external) console.log(`\n${structureOnlyNote(componentsOf(cwd))}`)
  return 0
}

/**
 * What a structure-only project's own CSS has to do, after init.
 * @param {string} stylesheet
 */
const structureOnlyNote = (stylesheet) =>
  `${stylesheet} has Hokusai's token mapping, motion and utilities, and no token values: your own CSS defines them, every custom property a preset sets on :root (and .dark, for a dark mode), and loads the typefaces they name. ${COMMAND} check leaves them to you. The tokens are listed at https://github.com/${REPOSITORY}/blob/v${VERSION}/docs/configuration.md#structure-only-installs`

/**
 * The stylesheet a project's lock names, for messages.
 * @param {string} cwd
 */
const componentsOf = (cwd) => readLock(cwd)?.project.stylesheet ?? "the stylesheet"

/**
 * Adds Hokusai items by name from the release the project is set up with. Files that differ
 * from Hokusai's are replaced only with consent: an answer at the terminal, or --overwrite.
 * @param {string[]} names
 * @param {Options} options
 */
async function add(names, options) {
  if (names.length === 0) throw new UsageError(`Name the items to add: ${COMMAND} add button`)
  const cwd = path.resolve(options.cwd ?? ".")
  const lock = requireLock(cwd)
  const registry = await openRegistry(lock.registry)
  const index = indexOf(registry)
  const { items, errors } = resolveItems(names, index, process.cwd())
  if (errors.length) {
    const release = releaseOf(lock.registry)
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
  if (lock.project.values === EXTERNAL && presetArgs.length) {
    throw new UsageError(noPresetValues(presetArgs))
  }
  if (project !== undefined && presetArgs.length) {
    const [shipped] = shippedPresets
    const change = shipped
      ? `To move the project to ${shipped}, run ${COMMAND} refresh --preset ${shipped.replace(/^preset-/, "")}`
      : `To change them, run ${COMMAND} refresh`
    throw new UsageError(
      `This project's tokens come from ${CONFIG_FILE}, so add does not replace them. ${change}, which shows every change before it writes any.\nNothing changed.`,
    )
  }

  const catalogue = project !== undefined ? await fetchCatalogue(lock.registry, cwd) : undefined
  const config = catalogue && checkedConfig(project, catalogue, path.join(cwd, CONFIG_FILE))

  const files = items.filter((each) => !each.startsWith("@hokusai/"))
  const named = items.filter((each) => each.startsWith("@hokusai/")).map((each) => each.slice(9))
  for (const file of files) {
    const item = JSON.parse(readFileSync(path.resolve(process.cwd(), file), "utf8"))
    if (item?.type !== "registry:theme") {
      throw new UsageError(
        `${file} is not an exported preset (a registry:theme item). Nothing changed.`,
      )
    }
    if (options.dryRun) {
      console.log(`Would write ${file}'s tokens to ${lock.project.stylesheet}.`)
      continue
    }
    writeTheme(cwd, item)
    console.log(`Wrote ${file}'s tokens to ${lock.project.stylesheet}.`)
  }
  if (named.length) {
    const summary = await installItems(cwd, named, {
      overwrite: options.overwrite,
      dryRun: options.dryRun,
      log: (text) => console.log(text),
      ask: interactive() ? confirm : undefined,
    })
    console.log(describeInstall(summary, lock.project.stylesheet))
    if (lock.project.framework === "astro" && summary.created.length && !options.dryRun) {
      console.log(`\n${ASTRO_ISLANDS}`)
    }
  }
  if (options.dryRun) return 0
  if (catalogue && config) keepDefaultsModule(cwd, config, catalogue)
  else if (presetArgs.length) {
    console.log(
      `\nThis project has no ${CONFIG_FILE}. Run ${COMMAND} refresh to adopt its current setup, so later changes come with a preview.`,
    )
  }
  return 0
}

/** How an Astro project renders Hokusai's components, said after an add. */
const ASTRO_ISLANDS =
  "In an .astro file these render as static HTML. Give an interactive one a client directive, such as <Switch client:load />, so it hydrates. Each component an .astro file renders is its own island, so compose compound components (a Dialog and its parts, Tabs, a Select) inside a React component and render that one with the directive."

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
  const files = projectFiles(cwd, setupOf(cwd)?.componentsJson ?? {})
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
 * Moves the project to this CLI's release, merging Hokusai's changes into the person's.
 * @param {Options} options
 */
async function update(options) {
  const cwd = path.resolve(options.cwd ?? ".")
  const lock = requireLock(cwd)
  const target = ownRegistry()
  const tokensOwned = readConfigFile(cwd) !== undefined
  const summary = await updateProject(cwd, target, {
    yes: options.yes,
    overwrite: options.overwrite,
    dryRun: options.dryRun,
    tokensOwned,
    log: (text) => console.log(text),
    ask: interactive() ? confirm : undefined,
  })
  if (options.json) {
    console.log(JSON.stringify(summary, null, 2))
    return 0
  }
  if (summary.nothing) {
    console.log(
      `Hokusai v${lock.release} is already this CLI's release, and every file is as it installed it. Nothing changed.`,
    )
    return 0
  }
  const lines = [
    `Hokusai v${summary.from} -> v${summary.to}:`,
    `  ${summary.replaced.length} file${summary.replaced.length === 1 ? "" : "s"} you did not change take the new release's text`,
    `  ${summary.merged.length} file${summary.merged.length === 1 ? "" : "s"} you changed get Hokusai's changes merged in${summary.merged.length ? `: ${summary.merged.join(", ")}` : ""}`,
  ]
  if (summary.created.length) lines.push(`  new: ${summary.created.join(", ")}`)
  if (summary.newItems.length)
    lines.push(`  items the release now requires: ${summary.newItems.join(", ")}`)
  if (summary.conflicts.length) {
    lines.push(
      `  ${summary.conflicts.length} file${summary.conflicts.length === 1 ? "" : "s"} where your change and Hokusai's touch the same lines stay as you have them${options.overwrite ? " (--overwrite: taking Hokusai's)" : ""}: ${summary.conflicts.map((each) => each.path).join(", ")}`,
    )
  }
  if (summary.deleted.length)
    lines.push(`  removed (Hokusai no longer ships them): ${summary.deleted.join(", ")}`)
  if (summary.gone.length)
    lines.push(`  items the release no longer has: ${summary.gone.join(", ")}`)
  if (summary.keptDropped.length)
    lines.push(
      `  kept, as you changed them, though Hokusai no longer ships them: ${summary.keptDropped.join(", ")}`,
    )
  if (summary.keptDeleted.length)
    lines.push(`  you deleted, so stay deleted: ${summary.keptDeleted.join(", ")}`)
  if (summary.css.changed) lines.push(`  ${lock.project.stylesheet}: merged`)
  if (summary.packages.length) lines.push(`  packages: ${summary.packages.join(", ")}`)
  if (summary.upgrades.length)
    lines.push(
      `  packages ${summary.applied ? "moved" : "applying the update moves"} forward to the versions the release needs: ${summary.upgrades.map((each) => each.to).join(", ")}`,
    )
  console.log(lines.join("\n"))
  if (!summary.applied) {
    console.log(
      `\nNothing changed.${options.dryRun ? "" : ` To apply, run ${COMMAND} update --yes${interactive() ? ", or answer yes" : ""}.`}`,
    )
    return 0
  }
  if (tokensOwned) {
    // The release's presets may have moved: write the tokens hokusai.json resolves to now,
    // unless the project's own CSS holds its values.
    const catalogue = await fetchCatalogue(target, cwd)
    const config = checkedConfig(readConfigFile(cwd), catalogue, path.join(cwd, CONFIG_FILE))
    if (lock.project.values !== EXTERNAL)
      await applyTokens(cwd, { ...config, $schema: schemaUrl(target) }, catalogue)
    writeDefaultsModule(cwd, config, catalogue)
    writeConfigFile(cwd, { ...config, $schema: schemaUrl(target) }, catalogue)
  }
  console.log("\nUpdated. Commit the changes with hokusai-lock.json.")
  return 0
}

/**
 * Removes items the project no longer uses.
 * @param {string[]} names
 * @param {Options} options
 */
async function remove(names, options) {
  if (names.length === 0) throw new UsageError(`Name the items to remove: ${COMMAND} remove button`)
  const cwd = path.resolve(options.cwd ?? ".")
  const summary = await removeItems(
    cwd,
    names.map((name) => name.replace(/^@hokusai\//, "")),
    { force: options.force, dryRun: options.dryRun },
  )
  const lines = [`${options.dryRun ? "Would remove" : "Removed"} ${summary.items.join(", ")}.`]
  if (summary.deleted.length) lines.push(`  deleted: ${summary.deleted.join(", ")}`)
  if (summary.kept.length)
    lines.push(`  kept, as you changed them: ${summary.kept.join(", ")} (--force deletes them)`)
  if (summary.cssChanged)
    lines.push(
      `  their CSS is out of the stylesheet${summary.cssKept.length ? `, but for ${summary.cssKept.length} value(s) you changed` : ""}`,
    )
  if (summary.unusedPackages.length) {
    lines.push(
      `  no Hokusai item uses ${summary.unusedPackages.join(", ")} now; uninstall them if your code does not either`,
    )
  }
  console.log(lines.join("\n"))
  return 0
}

/**
 * Moves a project installed through the shadcn CLI to Hokusai's own install, then checks that
 * the result needs nothing from a fresh install.
 * @param {Options} options
 */
async function migrate(options) {
  const cwd = path.resolve(options.cwd ?? ".")
  const summary = await migrateProject(cwd, { dryRun: options.dryRun })
  if ("already" in summary) {
    console.log(`This project already installs Hokusai with ${LOCK_FILE}. Nothing changed.`)
    return 0
  }
  const lines = [
    `${options.dryRun ? "Would record" : "Recorded"} Hokusai v${summary.release} (${summary.items.length} items) in ${LOCK_FILE}${summary.format === "shadcn" ? ", reading the release's shadcn registry" : ""}.`,
  ]
  if (summary.normalized.length) {
    lines.push(
      `  ${summary.normalized.length} file${summary.normalized.length === 1 ? "" : "s"} kept a "use client" line the shadcn CLI strips from the others in this project: ${options.dryRun ? "would drop" : "dropped"} it, as Hokusai's install does`,
    )
  }
  if (summary.edited.length) {
    lines.push(
      `  ${summary.edited.length} file${summary.edited.length === 1 ? "" : "s"} you changed, recorded as your changes (update merges into them): ${summary.edited.join(", ")}`,
    )
  }
  if (summary.partial.length)
    lines.push(
      `  partly installed, ${COMMAND} add restores the rest: ${summary.partial.join(", ")}`,
    )
  lines.push(`  components.json: ${options.dryRun ? "would be " : ""}${summary.componentsJson}`)
  lines.push(`  the shadcn package: ${summary.shadcnPackage}`)
  if (summary.shadcnKept.length) {
    lines.push(
      `  shadcn stays, as this project still uses it beyond Hokusai:\n${summary.shadcnKept.map((why) => `    - ${why}`).join("\n")}`,
    )
  }
  console.log(lines.join("\n"))
  if (options.dryRun) return 0
  const verified = await verifyProject(cwd)
  const missing = verified.files.filter((file) => file.state === "missing")
  console.log(
    `\nChecked: ${verified.items} items, ${missing.length} missing file(s), ${verified.missingCss.length} missing stylesheet value(s).`,
  )
  return 0
}

/**
 * Checks the project against its hokusai.json: drift is an error, call-site overrides warnings.
 * @param {Options} options
 */
async function check(options) {
  const cwd = path.resolve(options.cwd ?? ".")
  const { componentsJson, registry } = requireSetup(cwd)
  const catalogue = await fetchCatalogue(registry, cwd)
  const report = checkProject(cwd, componentsJson, registry, catalogue)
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
 * at the terminal or with --yes. Without either it changes nothing. With --open the person
 * reviews and changes the proposal in the browser, and applying it there is the yes. A project
 * set up before hokusai.json is adopted first, read back from its stylesheet and defaults module.
 * @param {Options} options
 */
async function refresh(options) {
  const cwd = path.resolve(options.cwd ?? ".")
  const { componentsJson, registry, lock } = requireSetup(cwd)
  const external = lock?.project.values === EXTERNAL
  if (external && options.open) {
    throw new UsageError(
      `The visual review (--open) changes token values, and this project keeps them in its own CSS (a structure-only install). Change its defaults with --set, such as --set button.size=sm.`,
    )
  }
  if (options.open) {
    if (options.json || options.yes) {
      throw new UsageError(
        `--open applies the proposal when the person applies it in the browser, so it takes neither --json nor --yes.`,
      )
    }
    // The page is this CLI's own build: it shows only this release's presets and defaults.
    if (registry !== ownRegistry()) {
      const release = releaseOf(registry)
      throw new UsageError(
        `This project is on ${release ? `Hokusai v${release}` : `Hokusai from ${registry}`}, and this CLI's visual review is v${VERSION}'s.` +
          (release ? ` Run ${COMMAND}@${release} refresh --open.` : ""),
      )
    }
    readBundle()
  }
  const catalogue = await fetchCatalogue(registry, cwd)
  const files = projectFiles(cwd, componentsJson)
  const existing = readConfigFile(cwd)

  /** @type {HokusaiConfig} */
  let current
  /** @type {Parameters<typeof formatPlan>[1]["adopted"]} */
  let adopted
  if (existing === undefined) {
    if (external) {
      throw new UsageError(
        `This project is a structure-only install with no ${CONFIG_FILE}, so refresh has no preset or defaults to start from. Run ${COMMAND} init --force to write ${CONFIG_FILE} again. Nothing changed.`,
      )
    }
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
  /** @param {Partial<HokusaiConfig>} proposal */
  const finished = (proposal, source = "The proposal") =>
    normalizeConfig(
      { ...checkedConfig(proposal, catalogue, source), $schema: schemaUrl(registry) },
      catalogue,
    )
  next = finished(next)
  if (external && (next.preset !== current.preset || overridesTokens(next, catalogue))) {
    throw new UsageError(
      `This project keeps its token values in its own CSS (a structure-only install, "values": "external" in ${LOCK_FILE}), so refresh changes its defaults only: a preset and token values are yours to set there. Nothing changed.`,
    )
  }

  if (!files.stylesheet || !existsSync(files.stylesheet)) {
    throw new UsageError(
      `Found no stylesheet to write the tokens to${files.stylesheet ? ` (${path.relative(cwd, files.stylesheet)})` : ""}, so refresh cannot write the tokens. Nothing changed.`,
    )
  }
  const from = resolveConfig(current, catalogue)
  const scanned = scanProject(cwd, files, catalogue)

  let approved = false
  if (options.open) {
    /** @param {unknown} body */
    const sent = (body) => {
      const config = sentConfig(body)
      return finished(
        mergeProposal(current, { ...config, themes: config.themes ?? {} }, catalogue),
        "The browser's proposal",
      )
    }
    const outcome = await inBrowser(
      {
        session: {
          mode: "refresh",
          release: VERSION,
          current,
          proposal: next,
          adopted: adopted !== undefined,
        },
        plan: (body) => ({
          changes: planChanges(from, resolveConfig(sent(body), catalogue), scanned, catalogue),
        }),
        accept: sent,
      },
      "/?refresh",
      "refresh",
    )
    if (outcome.action !== "finish") return outcome.action === "interrupt" ? 130 : 0
    next = /** @type {HokusaiConfig} */ (outcome.value)
    approved = true
  }

  const to = resolveConfig(next, catalogue)
  const changes = planChanges(from, to, scanned, catalogue)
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
  const written = [CONFIG_FILE, ...(external ? [] : [files.stylesheet]), files.defaultsModule]
    .filter((file) => file !== undefined)
    .map((file) => path.relative(cwd, path.resolve(cwd, /** @type {string} */ (file))))

  /** @param {boolean} applied */
  const report = (applied) => ({
    release: releaseOf(registry) ?? registry,
    adopted: adopted !== undefined,
    applied,
    changes,
    drift,
    ...(applied ? { files: written } : {}),
    config: next,
  })

  if (!work) {
    if (options.json) console.log(JSON.stringify(report(false), null, 2))
    else {
      const proposed = options.config || options.preset || options.set?.length
      console.log(
        `hokusai.json already says this. Nothing changed.` +
          (proposed
            ? ""
            : `\nTo change the system, propose a change with --set, --preset or --config, or review and change it in your browser with ${COMMAND} refresh --open.`),
      )
    }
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

  let apply = options.yes === true || approved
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

  // Themes the proposal takes out leave the stylesheet with them.
  const removed = Object.keys(current.themes ?? {}).filter((name) => !next.themes?.[name])
  if (
    !external &&
    (removed.length ||
      driftOf(files, to, catalogue).some((each) => !each.startsWith("the defaults module")))
  ) {
    await applyTokens(cwd, next, catalogue, removed)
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
  const { registry, lock } = requireSetup(cwd)
  const external = lock?.project.values === EXTERNAL
  const existing = readConfigFile(cwd)
  if (existing === undefined) {
    throw new UsageError(
      `This project has no ${CONFIG_FILE}. Run ${COMMAND} refresh to adopt its current setup.`,
    )
  }
  const catalogue = await fetchCatalogue(registry, cwd)
  const config = checkedConfig(existing, catalogue, path.join(cwd, CONFIG_FILE))
  const resolved = resolveConfig(config, catalogue)
  const { defaults, themes, ...tokens } = resolved
  if (options.json) {
    // A structure-only project's token values are its own CSS's, not the preset's. Each theme
    // shows every colour and shadow it resolves to.
    const named = Object.entries(themes).map(([name, theme]) => [
      name,
      { mode: theme.mode, tokens: themeTokens(resolved, name, catalogue) },
    ])
    const values = external
      ? { values: EXTERNAL }
      : { tokens: { ...tokens, ...(named.length ? { themes: Object.fromEntries(named) } : {}) } }
    console.log(
      JSON.stringify(
        { release: releaseOf(registry) ?? registry, config, ...values, defaults },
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
    external
      ? `Hokusai v${releaseOf(registry) ?? "?"}, structure only: the project's own CSS sets every token value.`
      : `Hokusai v${releaseOf(registry) ?? "?"}, the ${config.preset} preset with ${overrides} token value${overrides === 1 ? "" : "s"} of its own.`,
    "",
  ]
  if (!external && Object.keys(themes).length) {
    lines.push(`Themes, switched with ${themeSelector("<name>").slice(1, -1)}:`)
    for (const [name, theme] of Object.entries(themes)) {
      const count = Object.keys(theme.tokens).length
      lines.push(
        `  ${name}  starts from ${theme.mode}, with ${count} value${count === 1 ? "" : "s"} of its own`,
      )
    }
    lines.push("")
  }
  lines.push("Defaults:")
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
        open: { type: "boolean" },
        overwrite: { type: "boolean", short: "o" },
        "dry-run": { type: "boolean" },
        "no-values": { type: "boolean" },
        cwd: { type: "string", short: "c" },
        version: { type: "boolean", short: "v" },
        help: { type: "boolean", short: "h" },
      },
    })
    const [command, ...rest] = positionals
    if (values.version) {
      console.log(`hokusai ${VERSION} (Hokusai v${VERSION})`)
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
        "open",
        "dry-run",
        "no-values",
      ]).filter((option) => values[option] !== undefined && !allowed.includes(option))
      if (others.length) {
        throw new UsageError(
          `${name} does not take ${others.map((option) => `--${option}`).join(" or ")}. Run hokusai --help.`,
        )
      }
    }
    if (command === "init") {
      if (rest.length) throw new UsageError(`init takes no items. To add some, run ${COMMAND} add.`)
      only("init", ["preset", "yes", "config", "force", "open", "no-values"])
      return await init({ ...values, noValues: values["no-values"] })
    }
    const options = { ...values, dryRun: values["dry-run"] }
    if (command === "add") {
      only("add", ["overwrite", "dry-run"])
      return await add(rest, options)
    }
    if (command === "update") {
      if (rest.length)
        throw new UsageError("update takes no items: it updates everything Hokusai installed.")
      only("update", ["yes", "overwrite", "dry-run", "json"])
      return await update(options)
    }
    if (command === "remove") {
      only("remove", ["force", "dry-run"])
      return await remove(rest, options)
    }
    if (command === "migrate") {
      if (rest.length) throw new UsageError("migrate takes no arguments.")
      only("migrate", ["dry-run"])
      return await migrate(options)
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
      only("refresh", ["preset", "config", "set", "json", "yes", "open"])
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
