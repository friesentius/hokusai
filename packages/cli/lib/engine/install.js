/**
 * Hokusai's install engine: init, add, update, remove and migrate, with no shadcn anywhere.
 *
 * Every command works out its whole plan first, shows what it would change in a file the
 * person changed, and writes nothing unless the plan stands: a file the person changed is
 * replaced only with consent, and an update merges three ways (the release the project has,
 * the person's file, the release it moves to), so the person's edits stay. Running a command
 * again changes nothing. `hokusai-lock.json` records what is installed, from which release, and
 * each file as Hokusai wrote it.
 */
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"

import { parse } from "postcss"

import { DEFAULTS_MODULE } from "../config.js"
import { COMMAND, hokusaiRegistry, readComponentsJson, releaseOf, UsageError } from "../hokusai.js"
import { SKIPPED as WALK_SKIPPED, walkFiles } from "../walk.js"
import { cssDifferences, installCss, leaves, mergeCss, policyFor, removeCss } from "./css.js"
import { merge3, unifiedDiff } from "./diff.js"
import {
  detectProject,
  EXTERNAL,
  LOCK_FILE,
  packageJson,
  packageManager,
  readLock,
  rootDirectories,
  writeLock,
} from "./project.js"
import { openRegistry, openRelease, sha } from "./registry.js"
import { transformSource } from "./transform.js"
import { installedVersion, lowestVersion, meets, olderMajor } from "./versions.js"

/**
 * @typedef {import("./project.js").Lock} Lock
 * @typedef {import("./project.js").ProjectSettings} ProjectSettings
 * @typedef {import("./registry.js").Registry} Registry
 * @typedef {import("./registry.js").Item} Item
 * @typedef {{ log?: (text: string) => void, ask?: (question: string) => Promise<boolean>,
 *   install?: boolean, overwrite?: boolean, force?: boolean, yes?: boolean, dryRun?: boolean,
 *   values?: typeof EXTERNAL }} Options
 * @typedef {{ path: string, item: string, action: "create" | "replace" | "merge" | "conflict" |
 *   "keep" | "same" | "delete" | "missing", before?: string, after?: string, base?: string,
 *   generated?: boolean, note?: string }} FileStep
 */

const posix = (/** @type {string} */ file) => file.split(path.sep).join("/")

/** @param {string} cwd */
const cacheDirOf = (cwd) => path.join(cwd, "node_modules/.cache/hokusai/registry")

/** @param {string} file */
const readIfAny = (file) => (existsSync(file) ? readFileSync(file, "utf8") : undefined)

/**
 * The package name of a dependency spec such as `recharts@^3.10.1` or `@base-ui/react`.
 * @param {string} spec
 */
export const packageName = (spec) => /^(@?[^@]+)/.exec(spec)?.[1] ?? spec

/**
 * Whether a file is the defaults module, which hokusai.json generates: the engine creates it
 * when it is missing and otherwise leaves it to `refresh`.
 * @param {string} file
 */
const isGenerated = (file) => path.basename(file).startsWith(`${DEFAULTS_MODULE}.`)

/**
 * An item's files as the project gets them: where each lands and its text with the project's
 * aliases.
 * @param {Item} item
 * @param {string} cwd
 * @param {ProjectSettings} project
 */
export function renderItem(item, cwd, project) {
  const roots = rootDirectories(cwd, project)
  return item.files.map((file) => ({
    path: posix(path.relative(cwd, path.join(roots[file.root], file.path))),
    content: transformSource(file.content, {
      filename: file.path,
      aliases: project.aliases,
      rsc: project.rsc,
    }),
  }))
}

/** @param {string} kind */
const policyKind = (kind) => (kind === "base" || kind === "theme" ? "theme" : "component")

/**
 * The CSS a stylesheet gets from a list of items, each over the last.
 * @param {string} css
 * @param {{ item: Item, keepAll?: boolean }[]} items
 */
function cssPlan(css, items) {
  let out = css
  const added = []
  const replaced = []
  const kept = []
  for (const { item, keepAll } of items) {
    if (!item.css) continue
    const policy = keepAll ? () => /** @type {const} */ ("keep") : policyFor(policyKind(item.type))
    const result = installCss(out, item.css, policy)
    out = result.css
    added.push(...result.added.map((id) => `${item.name}: ${id}`))
    replaced.push(...result.replaced.map((id) => ({ item: item.name, id, kind: item.type })))
    kept.push(...result.kept.map((id) => `${item.name}: ${id}`))
  }
  return { css: out, added, replaced, kept }
}

/**
 * Runs the project's package manager, its report on stderr so stdout carries only Hokusai's own
 * output, and returns whether it succeeded. On Windows the managers are .cmd shims, which only a
 * shell runs.
 * @param {string} cwd
 * @param {string} manager
 * @param {string[]} args
 */
function runManager(cwd, manager, args) {
  const run = spawnSync(manager, args, {
    cwd,
    stdio: ["inherit", 2, "inherit"],
    shell: process.platform === "win32",
  })
  return run.status === 0
}

/**
 * Installs packages with the project's package manager.
 * @param {string} cwd
 * @param {string[]} specs
 * @param {Options} options
 */
function installPackages(cwd, specs, options) {
  if (!specs.length || options.install === false) return
  if (!existsSync(path.join(cwd, "package.json"))) {
    options.log?.(`${cwd} has no package.json: install ${specs.join(", ")} yourself.`)
    return
  }
  const manager = packageManager(cwd)
  const args = {
    npm: ["install", "--no-audit", "--no-fund", ...specs],
    pnpm: ["add", ...specs],
    yarn: ["add", ...specs],
    bun: ["add", ...specs],
  }[manager]
  options.log?.(`Installing ${specs.join(", ")} with ${manager}.`)
  if (!runManager(cwd, manager, args)) {
    throw new UsageError(
      `${manager} ${args.join(" ")} failed, so Hokusai could not install ${specs.join(", ")}.`,
    )
  }
}

/**
 * Installs the packages of a list of specs that package.json does not declare yet.
 * @param {string} cwd
 * @param {string[]} specs
 * @param {Options} options
 */
export function ensurePackages(cwd, specs, options = {}) {
  const missing = missingPackages(cwd, [
    {
      dependencies: specs,
      name: "",
      type: "item",
      files: [],
      format: 1,
      title: "",
      description: "",
    },
  ])
  installPackages(cwd, missing, options)
  return missing
}

/**
 * The packages a set of items needs that package.json does not declare.
 * @param {string} cwd
 * @param {Item[]} items
 */
function missingPackages(cwd, items) {
  const pkg = packageJson(cwd)
  const declared = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies }
  /** @type {Map<string, string>} */
  const wanted = new Map()
  for (const item of items) {
    for (const spec of item.dependencies ?? []) {
      const name = packageName(spec)
      if (!(name in declared)) wanted.set(name, spec)
    }
  }
  return [...wanted.values()]
}

/**
 * How the packages a set of items needs that package.json declares stand to the versions the
 * items pin, by the version installed, or before an install the lowest its range allows:
 * `outdated` are on an earlier major than the items are built for, each with the spec that moves
 * it forward to that major; `untested` meet the items' major, or are past it, but not the version
 * Hokusai is tested on, and stay as they are.
 * @param {string} cwd
 * @param {Item[]} items
 */
function packageVersions(cwd, items) {
  const pkg = packageJson(cwd)
  const declared = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies }
  /** @type {Map<string, { name: string, spec: string, have: string }>} */
  const outdated = new Map()
  /** @type {Map<string, { name: string, spec: string, have: string }>} */
  const untested = new Map()
  for (const item of items) {
    for (const spec of item.dependencies ?? []) {
      const name = packageName(spec)
      const range = declared[name]
      if (typeof range !== "string" || outdated.has(name) || untested.has(name)) continue
      const wanted = lowestVersion(spec.slice(name.length + 1))
      if (!wanted) continue
      const have = installedVersion(cwd, name) ?? range
      const version = lowestVersion(have)
      if (!version || meets(version, wanted)) continue
      ;(olderMajor(version, wanted) ? outdated : untested).set(name, { name, spec, have })
    }
  }
  return { outdated: [...outdated.values()], untested: [...untested.values()] }
}

/**
 * Notes the packages the project has at a version Hokusai is not tested on but its items work
 * with, which stay as they are.
 * @param {ReturnType<typeof packageVersions>["untested"]} untested
 * @param {Options} options
 */
function noteUntested(untested, options) {
  if (!untested.length) return
  options.log?.(
    `These packages stay at your versions, which Hokusai's items work with though it is tested on others:\n${untested.map((each) => `  - ${each.name}: you have ${each.have}, Hokusai is tested on ${each.spec}`).join("\n")}`,
  )
}

/**
 * Asks before moving packages on an earlier major forward to the major the items are built on:
 * yes with --overwrite, an answer at a terminal, or a usage error that changes nothing. Returns
 * the ones to install, the ones the person keeps, and on a dry run the ones it would ask about.
 * @param {ReturnType<typeof packageVersions>["outdated"]} outdated
 * @param {Options} options
 * @returns {Promise<Record<"upgrade" | "kept" | "undecided", ReturnType<typeof packageVersions>["outdated"]>>}
 */
async function upgradeConsent(outdated, options) {
  const none = { upgrade: outdated, kept: [], undecided: [] }
  if (!outdated.length) return none
  const list = outdated
    .map((each) => `  - ${each.name}: you have ${each.have}, Hokusai's items need ${each.spec}`)
    .join("\n")
  options.log?.(
    `These packages are on an earlier major than Hokusai's items are built for, and ${options.dryRun ? "this would move" : "going ahead moves"} them forward to the versions the items need:\n${list}`,
  )
  if (options.overwrite) return none
  if (options.dryRun) return { upgrade: [], kept: [], undecided: outdated }
  if (options.ask) {
    // A "no" at the terminal keeps the person's versions; the rest installs.
    if (await options.ask("Move them forward?")) return none
    return { upgrade: [], kept: outdated, undecided: [] }
  }
  throw new UsageError(
    `${list}\nare on an earlier major than Hokusai's items are built for. Nothing changed. Run the command at a terminal to choose, or add --overwrite to move them forward to the versions the items need.`,
  )
}

/**
 * Shows a plan's changes to files, as diffs.
 * @param {FileStep[]} steps
 * @param {Options} options
 */
function showChanges(steps, options) {
  for (const step of steps) {
    options.log?.(unifiedDiff(step.before ?? "", step.after ?? "", step.path).trimEnd())
  }
}

/**
 * Shows a plan's changes to files the person changed, and returns whether to go ahead with
 * them: yes with --overwrite (or --yes for an update's clean merges), an answer at a terminal,
 * or no.
 * @param {FileStep[]} steps
 * @param {Options} options
 * @param {string} question
 */
async function consent(steps, options, question) {
  if (!steps.length) return true
  showChanges(steps, options)
  if (options.overwrite || options.force) return true
  if (options.ask) return options.ask(question)
  return false
}

/**
 * Writes a plan's file steps.
 * @param {string} cwd
 * @param {FileStep[]} steps
 */
function writeSteps(cwd, steps) {
  for (const step of steps) {
    const file = path.join(cwd, step.path)
    if (step.action === "delete") rmSync(file, { force: true })
    else if (
      (step.action === "create" || step.action === "replace" || step.action === "merge") &&
      step.after !== undefined
    ) {
      mkdirSync(path.dirname(file), { recursive: true })
      writeFileSync(file, step.after)
    }
  }
}

/**
 * The plan for installing items: their files, CSS and packages. An item already installed
 * gets back only what is missing: its files and CSS leaves the project lacks.
 * @param {string} cwd
 * @param {Lock} lock
 * @param {Registry} registry
 * @param {string[]} names
 * @param {{ requested: string[], keepCss?: boolean }} how
 */
async function planInstall(cwd, lock, registry, names, how) {
  const order = registry.closure(names)
  /** @type {FileStep[]} */
  const steps = []
  /** @type {{ item: Item, keepAll?: boolean }[]} */
  const cssItems = []
  /** @type {Item[]} */
  const items = []
  /** @type {string[]} */
  const twins = []
  for (const name of order) {
    const installed = name in lock.items
    if (installed && !how.requested.includes(name)) continue
    const item = await registry.item(name)
    items.push(item)
    if (item.type !== "theme") cssItems.push({ item, keepAll: installed || how.keepCss })
    else cssItems.push({ item })
    for (const file of renderItem(item, cwd, lock.project)) {
      const twin = caseTwin(cwd, file.path, lock)
      if (twin) twins.push(`${twin} (Hokusai's is ${file.path})`)
      const current = readIfAny(path.join(cwd, file.path))
      const generated = item.type === "base" && isGenerated(file.path)
      /** @type {FileStep} */
      const step = {
        path: file.path,
        item: name,
        before: current,
        after: file.content,
        generated,
        action: "same",
      }
      if (current === undefined) step.action = "create"
      else if (current === file.content || generated) step.action = "same"
      else if (lock.files[file.path]?.sha === sha(current) && lock.files[file.path]?.item !== name)
        step.action = "replace"
      else step.action = installed ? "keep" : "conflict"
      steps.push(step)
    }
  }
  if (twins.length) {
    throw new UsageError(
      `These files have the name of Hokusai's but for case or extension: ${twins.join(", ")}. An import of Hokusai's could reach yours instead: bundlers try .js and .jsx before .ts and .tsx, macOS and Windows take names that differ only in case for one file, and TypeScript refuses both in one program. Nothing changed. Rename or move yours first.`,
    )
  }
  return { order, steps, cssItems, items }
}

/** The extensions of the modules an import without one resolves to. */
const MODULE = /\.[cm]?[jt]sx?$/

/**
 * A module's name without its extension, in lower case.
 * @param {string} name
 */
const stem = (name) => name.replace(MODULE, "").toLowerCase()

/**
 * The file in `file`'s directory that an import of it could reach instead, if there is one: a
 * file whose name differs from it only in case, or a module whose name without its extension
 * does, such as `Button.jsx` beside Hokusai's `button.tsx`. Files Hokusai installed are its own.
 * @param {string} cwd
 * @param {string} file
 * @param {Lock} lock
 */
function caseTwin(cwd, file, lock) {
  const dir = path.dirname(path.join(cwd, file))
  const name = path.basename(file)
  const twin = readdirSafe(dir)
    .map((entry) => entry.name)
    .find(
      (each) =>
        each !== name &&
        (each.toLowerCase() === name.toLowerCase() ||
          (MODULE.test(name) && MODULE.test(each) && stem(each) === stem(name))) &&
        !(posix(path.relative(cwd, path.join(dir, each))) in lock.files),
    )
  return twin && posix(path.relative(cwd, path.join(dir, twin)))
}

/**
 * Records installed items and their files in the lock.
 * @param {Lock} lock
 * @param {Item[]} items
 * @param {FileStep[]} steps
 * @param {string[]} requested
 */
function recordInstall(lock, items, steps, requested) {
  for (const item of items) {
    if (item.type === "theme") continue
    lock.items[item.name] = {
      requested: lock.items[item.name]?.requested === true || requested.includes(item.name),
    }
  }
  for (const step of steps) {
    if (step.action === "missing") continue
    lock.files[step.path] = step.generated
      ? { item: step.item, sha: "", generated: true }
      : { item: step.item, sha: sha(step.after ?? "") }
  }
}

/**
 * Applies an install plan: asks before replacing what the person changed, then writes the
 * files, the stylesheet, the packages and the lock.
 * @param {string} cwd
 * @param {Lock} lock
 * @param {Awaited<ReturnType<typeof planInstall>>} plan
 * @param {string[]} requested
 * @param {Options & { replaceCssNeedsConsent?: boolean, keepVersions?: boolean }} options
 */
async function applyInstall(cwd, lock, plan, requested, options) {
  const stylesheet = path.join(cwd, lock.project.stylesheet)
  const cssBefore = readFileSync(stylesheet, "utf8")
  let css = cssPlan(cssBefore, plan.cssItems)
  const conflicts = plan.steps.filter((step) => step.action === "conflict")
  // Replacing a value the person set in their stylesheet needs consent too, unless the person
  // asked for exactly that by naming a preset.
  const cssConsent = css.replaced.filter(
    (each) => each.kind !== "theme" && (options.replaceCssNeedsConsent ?? true),
  )
  const asked = [
    ...conflicts,
    ...(cssConsent.length
      ? [
          {
            path: lock.project.stylesheet,
            item: "",
            action: /** @type {const} */ ("replace"),
            before: cssBefore,
            after: css.css,
          },
        ]
      : []),
  ]
  /** @type {string[]} */
  let undecided = []
  if (asked.length) {
    options.log?.(
      `These files differ from Hokusai's, and ${options.dryRun ? "this would replace" : "going ahead replaces"} them:`,
    )
    if (options.dryRun && !options.overwrite && !options.force) {
      showChanges(asked, options)
      undecided = asked.map((step) => step.path)
    } else if (await consent(asked, options, "Replace them?")) {
      for (const step of conflicts) step.action = "replace"
    } else if (options.ask) {
      // A "no" at the terminal keeps the person's files and values; the rest installs.
      for (const step of conflicts) step.action = "keep"
      if (cssConsent.length) {
        css = cssPlan(
          cssBefore,
          plan.cssItems.map((each) =>
            each.item.type === "theme" ? each : { ...each, keepAll: true },
          ),
        )
      }
    } else {
      throw new UsageError(
        `${asked.map((step) => `  - ${step.path}`).join("\n")}\ndiffer from Hokusai's. Nothing changed. Run the command at a terminal to choose, or add --overwrite to replace them.`,
      )
    }
  }
  const packages = missingPackages(cwd, plan.items)
  const { outdated, untested } = options.keepVersions
    ? { outdated: [], untested: [] }
    : packageVersions(cwd, plan.items)
  noteUntested(untested, options)
  const versions = await upgradeConsent(outdated, options)
  const summary = {
    created: plan.steps.filter((step) => step.action === "create").map((step) => step.path),
    replaced: plan.steps.filter((step) => step.action === "replace").map((step) => step.path),
    kept: plan.steps.filter((step) => step.action === "keep").map((step) => step.path),
    unchanged: plan.steps.filter((step) => step.action === "same").length,
    css: { added: css.added.length, replaced: css.replaced.length, kept: css.kept.length },
    cssChanged: css.css !== cssBefore,
    packages,
    upgraded: versions.upgrade.map((each) => each.spec),
    keptPackages: versions.kept.map((each) => `${each.name} ${each.have}`),
    undecided,
    undecidedPackages: versions.undecided.map((each) => each.spec),
  }
  if (options.dryRun) return summary
  writeSteps(cwd, plan.steps)
  if (css.css !== cssBefore) writeFileSync(stylesheet, css.css)
  recordInstall(lock, plan.items, plan.steps, requested)
  writeLock(cwd, lock)
  installPackages(cwd, [...packages, ...summary.upgraded], options)
  return summary
}

/**
 * The summary a person reads after an install.
 * @param {Awaited<ReturnType<typeof applyInstall>>} summary
 * @param {string} stylesheet
 */
export function describeInstall(summary, stylesheet) {
  const lines = []
  if (summary.created.length)
    lines.push(`Created ${summary.created.length}: ${summary.created.join(", ")}`)
  if (summary.replaced.length)
    lines.push(`Replaced ${summary.replaced.length}: ${summary.replaced.join(", ")}`)
  if (summary.kept.length) {
    lines.push(
      `Kept ${summary.kept.length} you changed: ${summary.kept.join(", ")} (${COMMAND} update merges Hokusai's changes into them; add --overwrite replaces them)`,
    )
  }
  if (summary.undecided.length) {
    lines.push(
      `Would ask before replacing ${summary.undecided.length} you changed: ${summary.undecided.join(", ")} (add --overwrite replaces them)`,
    )
  }
  if (summary.cssChanged) {
    lines.push(
      `Updated ${stylesheet}: ${summary.css.added} added, ${summary.css.replaced} replaced${summary.css.kept ? `, ${summary.css.kept} of your values kept` : ""}`,
    )
  }
  if (summary.packages.length) lines.push(`Packages: ${summary.packages.join(", ")}`)
  if (summary.upgraded.length) {
    lines.push(`Moved forward to the versions Hokusai's items need: ${summary.upgraded.join(", ")}`)
  }
  if (summary.keptPackages.length) {
    lines.push(
      `Kept ${summary.keptPackages.join(", ")}, an earlier major than Hokusai's items are built for: they may not type-check or work until you move forward (add --overwrite installs the versions they need)`,
    )
  }
  if (summary.undecidedPackages.length) {
    lines.push(
      `Would ask before moving forward to ${summary.undecidedPackages.join(", ")} (add --overwrite installs them)`,
    )
  }
  if (!lines.length) lines.push("Nothing to change: it is all installed.")
  return lines.join("\n")
}

/**
 * The scoped or bare package name an import specifier such as `@fontsource/ibm-plex-sans/400.css`
 * reaches.
 * @param {string} specifier
 */
const importedPackage = (specifier) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/")

/**
 * An item as a structure-only project gets it: a base or a preset without the values a preset
 * sets, which are the token values in :root and .dark and its typefaces (the fonts it imports,
 * and their packages). What stays is structure: the token mapping, motion, utilities and base
 * styles, every one of them reading a token the project defines itself.
 * @param {Item} item
 * @returns {Item}
 */
export function withoutValues(item) {
  if ((item.type !== "base" && item.type !== "theme") || !item.css) return item
  const root = parse(item.css)
  const fonts = new Set()
  for (const [id, leaf] of leaves(root)) {
    if (tokenLeaf(id)) leaf.node.remove()
    else if (!leaf.path.length && leaf.node.type === "atrule" && leaf.node.name === "import") {
      fonts.add(importedPackage(leaf.node.params.trim().replace(/^["']|["']$/g, "")))
      leaf.node.remove()
    }
  }
  root.walkRules((rule) => {
    if (!rule.nodes.length) rule.remove()
  })
  const css = root.toString().trim()
  const dependencies = item.dependencies?.filter((spec) => !fonts.has(packageName(spec)))
  return { ...item, css: css ? `${css}\n` : undefined, dependencies }
}

/**
 * A registry as a project reads it: in a structure-only project (`values: "external"` in its
 * lock), every item comes without the values a preset sets.
 * @param {Registry} registry
 * @param {ProjectSettings} project
 * @returns {Registry}
 */
function forProject(registry, project) {
  if (project.values !== EXTERNAL) return registry
  return { ...registry, item: async (name) => withoutValues(await registry.item(name)) }
}

/**
 * Opens the registry a project's lock installs from.
 * @param {string} cwd
 * @param {Lock} lock
 */
const lockRegistry = async (cwd, lock) =>
  forProject(await openRegistry(lock.registry, { cacheDir: cacheDirOf(cwd) }), lock.project)

/**
 * Why a JavaScript-only project is refused: Hokusai's components are TypeScript, and the engine
 * installs them as they are rather than transpile them.
 * @param {string} cwd
 * @param {string} why what shows it is JavaScript
 */
const javaScriptOnly = (cwd, why) =>
  `${cwd} is a JavaScript project (${why}), and Hokusai installs into TypeScript projects only: its components are .tsx files. Nothing changed. Set the project up with TypeScript first, as Vite's react-ts template and create-next-app do, with an "@/*" import alias.`

/**
 * Sets Hokusai up in a project: the base item (token layer, base styles, cn(), the defaults
 * module) from a release, and the lock. A project already set up from the same release keeps
 * what it has; `force` installs the base again over it, as init --force does. `values: "external"`
 * sets a new project up structure-only, its token values left to its own CSS, and the lock
 * records it so every later command does the same.
 * @param {string} cwd
 * @param {{ registry: string, base: string }} source the release's registry and its base item
 * @param {Options} options
 */
export async function setUp(cwd, source, options = {}) {
  const existing = readLock(cwd)
  const copies = existing ? [] : vendoredLayers(cwd)
  if (copies.length && !options.force) {
    throw new UsageError(
      `This project carries its own copy of Hokusai's token layer (${copies.join(", ")}). Setting Hokusai up would add a second one beside it. Nothing changed. Remove the copy first, or pass --force to install beside it.`,
    )
  }
  if (existing && options.values === EXTERNAL && existing.project.values !== EXTERNAL) {
    throw new UsageError(structureOnlyAtFirstInit)
  }
  const project = existing?.project ?? {
    ...detectProject(cwd),
    ...(options.values === EXTERNAL ? { values: EXTERNAL } : {}),
  }
  if (!project.tsx) throw new UsageError(javaScriptOnly(cwd, "it has no tsconfig.json"))
  const registry = forProject(
    await openRegistry(source.registry, { cacheDir: cacheDirOf(cwd) }),
    project,
  )
  /** @type {Lock} */
  const lock = existing ?? {
    lockfileVersion: 1,
    release: registry.index.version,
    registry: registry.base,
    project,
    items: {},
    files: {},
  }
  if (existing && existing.release !== registry.index.version) {
    throw new UsageError(
      `This project is on Hokusai v${existing.release}. To move it to v${registry.index.version}, run ${COMMAND} update.`,
    )
  }
  const bases = Object.keys(lock.items).filter(
    (name) => registry.entries.get(name)?.type === "base",
  )
  // Moving to another base (another preset's) replaces the old one in the lock.
  for (const name of bases) if (name !== source.base && options.force) delete lock.items[name]
  const plan = await planInstall(cwd, lock, registry, [source.base], {
    requested: options.force ? [source.base, ...registry.closure([source.base])] : [source.base],
  })
  if (options.force) {
    for (const step of plan.steps) if (step.action === "keep") step.action = "conflict"
    for (const entry of plan.cssItems) entry.keepAll = false
  }
  return applyInstall(cwd, lock, plan, [source.base], {
    ...options,
    replaceCssNeedsConsent: !options.force,
    keepVersions: true,
  })
}

/** Why a project Hokusai writes token values into does not become structure-only. */
export const structureOnlyAtFirstInit = `This project was set up with Hokusai's token values, as ${LOCK_FILE} records, and a structure-only install (--no-values) is chosen only at a project's first init. Nothing changed.`

/**
 * Why a structure-only project gets no preset: a preset is nothing but values.
 * @param {string[]} names
 */
export const noPresetValues = (names) =>
  `This project keeps its token values in its own CSS (a structure-only install, "values": "external" in ${LOCK_FILE}), so Hokusai writes no preset's values: ${names.join(", ")}. Nothing changed. Set the values in your own CSS.`

/**
 * Adds items by name, with every item they require.
 * @param {string} cwd
 * @param {string[]} names
 * @param {Options} options
 */
export async function addItems(cwd, names, options = {}) {
  const lock = requireLock(cwd)
  const registry = await lockRegistry(cwd, lock)
  for (const name of names) {
    if (!registry.entries.has(name)) {
      throw new UsageError(`Unknown Hokusai item: ${name}. Nothing changed.`)
    }
  }
  const presets = names.filter((name) => registry.entries.get(name)?.type === "theme")
  if (lock.project.values === EXTERNAL && presets.length) {
    throw new UsageError(noPresetValues(presets))
  }
  const plan = await planInstall(cwd, lock, registry, names, { requested: names })
  if (options.overwrite)
    for (const step of plan.steps) if (step.action === "keep") step.action = "conflict"
  return applyInstall(cwd, lock, plan, names, options)
}

/**
 * The project's lock, or a usage error that says how to get one.
 * @param {string} cwd
 */
export function requireLock(cwd) {
  const lock = readLock(cwd)
  if (lock) return lock
  if (hokusaiRegistry(readComponentsJson(cwd))) {
    throw new UsageError(
      `This project was set up through the shadcn CLI (components.json). Run ${COMMAND} migrate once to move it to Hokusai's own install.`,
    )
  }
  throw new UsageError(`Hokusai is not set up in ${cwd}. Run ${COMMAND} init first.`)
}

/**
 * The base content of a locked file: Hokusai's text as the project installed it.
 * @param {string} cwd
 * @param {Lock} lock
 * @param {Map<string, Registry>} registries
 * @param {string} item
 */
async function lockedItem(cwd, lock, registries, item, base = lock.registry) {
  let registry = registries.get(base)
  if (!registry) {
    registry = forProject(await openRegistry(base, { cacheDir: cacheDirOf(cwd) }), lock.project)
    registries.set(base, registry)
  }
  return registry.entries.has(item) ? registry.item(item) : undefined
}

/**
 * Leaves of a base or theme item that hokusai.json owns: the token values in :root and .dark,
 * which refresh writes. An update leaves them to it.
 * @param {string} id
 */
const tokenLeaf = (id) => /^(:root|\.dark) > --/.test(id)

/**
 * An item's CSS without the token values hokusai.json owns.
 * @param {string | undefined} css
 */
function withoutTokens(css) {
  if (!css) return ""
  const root = parse(css)
  for (const [id, leaf] of leaves(root)) if (tokenLeaf(id)) leaf.node.remove()
  root.walkRules((rule) => {
    if (!rule.nodes.length) rule.remove()
  })
  return root.toString()
}

/**
 * Moves a project to another release: every file Hokusai installed, and the stylesheet, merged
 * three ways so the person's edits stay. Files the person did not change take the new release's
 * text; files they changed get it merged in and are shown first; where both changed the same
 * lines, the person's file stays as it is and the conflict is shown.
 * @param {string} cwd
 * @param {string} target the registry of the release to move to
 * @param {Options & { tokensOwned?: boolean }} options
 */
export async function updateProject(cwd, target, options = {}) {
  const lock = requireLock(cwd)
  const next = forProject(await openRegistry(target, { cacheDir: cacheDirOf(cwd) }), lock.project)
  /** @type {Map<string, Registry>} */
  const registries = new Map()
  const installed = Object.keys(lock.items)
  const gone = installed.filter((name) => !next.entries.has(name))
  const requested = installed.filter(
    (name) => lock.items[name]?.requested && next.entries.has(name),
  )
  const order = next.closure([
    ...new Set([...installed.filter((name) => next.entries.has(name)), ...requested]),
  ])
  /** @type {FileStep[]} */
  const steps = []
  /** @type {{ base: string, theirs: string, item: string }[]} */
  const cssMerges = []
  /** @type {Item[]} */
  const newItems = []
  /** @type {Item[]} */
  const nextItems = []
  for (const name of order) {
    const theirs = await next.item(name)
    nextItems.push(theirs)
    const was = name in lock.items
    const before = was ? await lockedItem(cwd, lock, registries, name) : undefined
    if (!was) newItems.push(theirs)
    const baseFiles = new Map(
      before ? renderItem(before, cwd, lock.project).map((file) => [file.path, file.content]) : [],
    )
    const theirFiles = new Map(
      renderItem(theirs, cwd, lock.project).map((file) => [file.path, file.content]),
    )
    for (const file of new Set([...baseFiles.keys(), ...theirFiles.keys()])) {
      const locked = lock.files[file]
      let base = baseFiles.get(file)
      if (locked?.registry && locked.registry !== lock.registry) {
        const older = await lockedItem(cwd, lock, registries, name, locked.registry)
        base =
          older && renderItem(older, cwd, lock.project).find((each) => each.path === file)?.content
      }
      const after = theirFiles.get(file)
      const ours = readIfAny(path.join(cwd, file))
      /** @type {FileStep} */
      const step = { path: file, item: name, before: ours, after, base, action: "same" }
      if ((theirs.type === "base" && isGenerated(file)) || locked?.generated) {
        step.action = ours === undefined ? "create" : "same"
        step.generated = true
        step.after = ours ?? after
      } else if (after === undefined) {
        step.action = ours === undefined ? "same" : ours === base ? "delete" : "keep"
        step.note = "Hokusai no longer ships it"
      } else if (ours === undefined) {
        step.action = base === undefined ? "create" : "missing"
      } else if (ours === after || (base !== undefined && after === base)) {
        // Hokusai did not change it, or it already reads as the new release: the file stays.
        step.action = "same"
        step.after = ours
      } else if (base !== undefined && ours === base) step.action = "replace"
      else if (base === undefined) step.action = "conflict"
      else {
        const merged = merge3(base, ours, after, {
          ours: "yours",
          theirs: `hokusai v${next.index.version}`,
        })
        step.after = merged.text
        step.action = merged.conflicts ? "conflict" : "merge"
        step.note = merged.conflicts
          ? `${merged.conflicts} conflicting change${merged.conflicts === 1 ? "" : "s"}`
          : undefined
      }
      steps.push(step)
    }
    if (before?.css || theirs.css) {
      const tokens = options.tokensOwned && (theirs.type === "base" || theirs.type === "theme")
      cssMerges.push({
        item: name,
        base: tokens ? withoutTokens(before?.css) : (before?.css ?? ""),
        theirs: tokens ? withoutTokens(theirs.css) : (theirs.css ?? ""),
      })
    }
  }

  const stylesheet = path.join(cwd, lock.project.stylesheet)
  const cssBefore = readFileSync(stylesheet, "utf8")
  let css = cssBefore
  const cssConflicts = []
  for (const merge of cssMerges) {
    const result = mergeCss(css, merge.base, merge.theirs)
    css = result.css
    cssConflicts.push(...result.conflicts.map((conflict) => ({ item: merge.item, ...conflict })))
  }
  const packages = missingPackages(cwd, nextItems)
  const { outdated: upgrades, untested } = packageVersions(cwd, nextItems)

  const changed = steps.filter((step) => step.action !== "same")
  const merges = steps.filter((step) => step.action === "merge")
  const conflicts = steps.filter((step) => step.action === "conflict")
  const summary = {
    from: lock.release,
    to: next.index.version,
    replaced: steps.filter((step) => step.action === "replace").map((step) => step.path),
    created: steps.filter((step) => step.action === "create").map((step) => step.path),
    merged: merges.map((step) => step.path),
    conflicts: conflicts.map((step) => ({ path: step.path, note: step.note })),
    deleted: steps.filter((step) => step.action === "delete").map((step) => step.path),
    keptDeleted: steps.filter((step) => step.action === "missing").map((step) => step.path),
    keptDropped: steps.filter((step) => step.action === "keep").map((step) => step.path),
    css: { changed: css !== cssBefore, conflicts: cssConflicts },
    newItems: newItems.map((item) => item.name),
    gone,
    packages,
    upgrades: upgrades.map((each) => ({ name: each.name, from: each.have, to: each.spec })),
  }
  if (
    !changed.length &&
    css === cssBefore &&
    lock.release === next.index.version &&
    lock.registry === next.base
  ) {
    return { ...summary, applied: false, nothing: true }
  }
  if (merges.length || conflicts.length) {
    options.log?.("Your changes, merged with Hokusai's (the person's edits stay):")
    for (const step of [...merges, ...conflicts]) {
      options.log?.(unifiedDiff(step.before ?? "", step.after ?? "", step.path).trimEnd())
    }
  }
  if (cssConflicts.length) {
    options.log?.(
      `In ${lock.project.stylesheet} you changed values Hokusai changes too; yours stay:\n` +
        cssConflicts
          .map(
            (each) =>
              `  ${each.id}: yours ${each.ours ?? "(removed)"}, Hokusai's ${each.base ?? "(none)"} -> ${each.theirs ?? "(removed)"}`,
          )
          .join("\n"),
    )
  }
  if (upgrades.length) {
    options.log?.(
      `These packages are on an earlier major than the release is built for, and applying it moves them forward to the versions it needs:\n${upgrades.map((each) => `  - ${each.name}: you have ${each.have}, the release needs ${each.spec}`).join("\n")}`,
    )
  }
  noteUntested(untested, options)
  let go = options.yes === true
  if (!go && options.ask && !options.dryRun) go = await options.ask("Apply the update?")
  if (!go || options.dryRun) return { ...summary, applied: false, nothing: false }

  for (const step of conflicts) {
    // A conflict is never written with markers: the person's file stays, and the lock keeps the
    // release it was based on, so the next update merges from there. --overwrite takes Hokusai's.
    if (options.overwrite && step.after !== undefined) {
      step.after = /** @type {string} */ (
        renderItemFile(nextItems, step.item, cwd, lock.project, step.path)
      )
      step.action = "replace"
    }
  }
  writeSteps(cwd, steps)
  if (css !== cssBefore) writeFileSync(stylesheet, css)
  const previous = { release: lock.release, registry: lock.registry, files: lock.files }
  lock.release = next.index.version
  lock.registry = next.base
  lock.files = {}
  for (const name of gone) delete lock.items[name]
  recordInstall(lock, nextItems, [], requested)
  for (const step of steps) {
    if (step.action === "delete") continue
    if (step.generated) {
      lock.files[step.path] = { item: step.item, sha: "", generated: true }
      continue
    }
    if (step.action === "conflict" || step.action === "keep") {
      const old = previous.files[step.path]
      if (old) lock.files[step.path] = { ...old, registry: old.registry ?? previous.registry }
      continue
    }
    const content = renderItemFile(nextItems, step.item, cwd, lock.project, step.path)
    if (content !== undefined) lock.files[step.path] = { item: step.item, sha: sha(content) }
  }
  writeLock(cwd, lock)
  installPackages(cwd, [...packages, ...upgrades.map((each) => each.spec)], options)
  return { ...summary, applied: true, nothing: false }
}

/**
 * One rendered file of an item in a list.
 * @param {Item[]} items
 * @param {string} name
 * @param {string} cwd
 * @param {ProjectSettings} project
 * @param {string} file
 */
function renderItemFile(items, name, cwd, project, file) {
  const item = items.find((each) => each.name === name)
  return item && renderItem(item, cwd, project).find((each) => each.path === file)?.content
}

/**
 * Removes items: their files the person did not change, their CSS no other item shares, and
 * the items only they required. Refuses while another item or the project's own code imports
 * one of them.
 * @param {string} cwd
 * @param {string[]} names
 * @param {Options} options
 */
export async function removeItems(cwd, names, options = {}) {
  const lock = requireLock(cwd)
  const registry = await lockRegistry(cwd, lock)
  for (const name of names) {
    if (!(name in lock.items)) throw new UsageError(`${name} is not installed. Nothing changed.`)
    if (registry.entries.get(name)?.type === "base") {
      throw new UsageError(
        `${name} is Hokusai's base: it stays while Hokusai is set up. Nothing changed.`,
      )
    }
  }
  // What stays: every requested item not being removed, with what it requires.
  const keepRequested = Object.keys(lock.items).filter(
    (name) => lock.items[name]?.requested && !names.includes(name),
  )
  const keep = new Set(registry.closure(keepRequested.filter((name) => registry.entries.has(name))))
  const blocked = names.filter((name) => keep.has(name))
  if (blocked.length) {
    const needs = blocked.map((name) => {
      const by = keepRequested.filter(
        (each) => registry.closure([each]).includes(name) && each !== name,
      )
      return `${name} (needed by ${by.join(", ")})`
    })
    throw new UsageError(`${needs.join("; ")}. Remove those too, or keep it. Nothing changed.`)
  }
  const removing = Object.keys(lock.items).filter((name) => !keep.has(name))
  const removedFiles = Object.entries(lock.files).filter(([, entry]) =>
    removing.includes(entry.item),
  )

  // The project's own code must not import what goes.
  const importers = []
  const gone = new Set(removedFiles.map(([file]) => file.replace(/\.(tsx?|jsx?)$/, "")))
  for (const file of projectSources(cwd)) {
    if (lock.files[file] && !removing.includes(lock.files[file].item)) continue
    if (removedFiles.some(([each]) => each === file)) continue
    const text = readFileSync(path.join(cwd, file), "utf8")
    for (const target of gone) {
      const specifier = aliasSpecifier(cwd, lock.project, target)
      if (specifier && new RegExp(`["']${escape(specifier)}["']`).test(text))
        importers.push(`${file} imports ${specifier}`)
    }
  }
  if (importers.length && !options.force) {
    throw new UsageError(
      `${importers.join("\n")}\nRemove those imports first, or pass --force. Nothing changed.`,
    )
  }

  /** @type {FileStep[]} */
  const steps = []
  for (const [file, entry] of removedFiles) {
    const ours = readIfAny(path.join(cwd, file))
    if (ours === undefined) continue
    const changed = entry.generated || sha(ours) !== entry.sha
    steps.push({
      path: file,
      item: entry.item,
      before: ours,
      action: changed && !options.force ? "keep" : "delete",
    })
  }
  const stylesheet = path.join(cwd, lock.project.stylesheet)
  const cssBefore = readFileSync(stylesheet, "utf8")
  const others = []
  for (const name of keep) {
    const item = await registry.item(name)
    if (item.css) others.push(item.css)
  }
  let css = cssBefore
  const cssKept = []
  for (const name of removing) {
    const item = registry.entries.has(name) ? await registry.item(name) : undefined
    if (!item?.css) continue
    const result = removeCss(css, item.css, others)
    css = result.css
    cssKept.push(...result.kept)
  }
  const stillNeeded = new Set()
  for (const name of keep) {
    for (const spec of (await registry.item(name)).dependencies ?? [])
      stillNeeded.add(packageName(spec))
  }
  const unused = new Set()
  for (const name of removing) {
    if (!registry.entries.has(name)) continue
    for (const spec of (await registry.item(name)).dependencies ?? []) {
      if (!stillNeeded.has(packageName(spec))) unused.add(packageName(spec))
    }
  }
  const summary = {
    items: removing,
    deleted: steps.filter((step) => step.action === "delete").map((step) => step.path),
    kept: steps.filter((step) => step.action === "keep").map((step) => step.path),
    cssChanged: css !== cssBefore,
    cssKept,
    unusedPackages: [...unused],
  }
  if (options.dryRun) return summary
  writeSteps(cwd, steps)
  if (css !== cssBefore) writeFileSync(stylesheet, css)
  for (const name of removing) delete lock.items[name]
  for (const [file] of removedFiles) delete lock.files[file]
  writeLock(cwd, lock)
  return summary
}

/** @param {string} text */
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

/**
 * The import specifier that reaches a project file through the project's aliases.
 * @param {string} cwd
 * @param {ProjectSettings} project
 * @param {string} file without extension
 */
function aliasSpecifier(cwd, project, file) {
  const roots = rootDirectories(cwd, project)
  const absolute = path.join(cwd, file)
  for (const [root, alias] of /** @type {const} */ ([
    ["ui", project.aliases.ui],
    ["hooks", project.aliases.hooks],
    ["lib", project.aliases.lib],
    ["components", project.aliases.components],
  ])) {
    const relative = path.relative(roots[root], absolute)
    if (!relative.startsWith("..") && !path.isAbsolute(relative))
      return `${alias}/${posix(relative)}`
  }
  return undefined
}

/**
 * The project's source files, outside dependencies and build output.
 * @param {string} cwd
 */
function projectSources(cwd) {
  return projectFiles(cwd).filter((file) => /\.(tsx?|jsx?|mdx|astro|vue|svelte)$/.test(file))
}

/** @param {string} dir */
function readdirSafe(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true })
  } catch {
    return []
  }
}

/**
 * Moves a project Hokusai was installed in through the shadcn CLI to Hokusai's own install:
 * records every Hokusai file it finds against the release it came from (so a later update tells
 * the person's edits from Hokusai's), makes the "use client" directives consistent where the
 * shadcn CLI left them half stripped, and takes Hokusai out of components.json, deleting it when
 * Hokusai was all it served, and the shadcn package out of package.json.
 * @param {string} cwd
 * @param {Options & { preset?: string }} options
 */
export async function migrateProject(cwd, options = {}) {
  if (readLock(cwd)) {
    return { already: true }
  }
  const componentsJson = /** @type {any} */ (readComponentsJson(cwd))
  if (!componentsJson) {
    const copies = vendoredLayers(cwd)
    throw new UsageError(
      `${cwd} has no components.json, so it was not installed through the shadcn CLI and there is nothing to migrate.` +
        (copies.length
          ? ` It carries its own copy of Hokusai's token layer (${copies.join(", ")}), which ${COMMAND} does not manage: it stays as it is.`
          : ` To install Hokusai here, run ${COMMAND} init.`) +
        " Nothing changed.",
    )
  }
  const rBase = hokusaiRegistry(componentsJson)
  if (!rBase) {
    throw new UsageError(
      `components.json has no @hokusai registry, so Hokusai is not installed through it. Nothing changed.`,
    )
  }
  if (componentsJson.tsx === false) {
    throw new UsageError(javaScriptOnly(cwd, 'its components.json sets "tsx": false'))
  }
  const registry = await openRelease(rBase, { cacheDir: cacheDirOf(cwd) })
  const detected = (() => {
    try {
      return detectProject(cwd)
    } catch {
      return undefined
    }
  })()
  const aliases = componentsJson.aliases ?? {}
  /** @type {ProjectSettings} */
  const project = {
    framework: detected?.framework ?? "react",
    rsc: componentsJson.rsc === true,
    tsx: componentsJson.tsx !== false,
    stylesheet: componentsJson.tailwind?.css ?? detected?.stylesheet ?? "",
    aliases: {
      components: aliases.components ?? "@/components",
      ui: aliases.ui ?? `${aliases.components ?? "@/components"}/ui`,
      lib: aliases.lib ?? "@/lib",
      utils: aliases.utils ?? `${aliases.lib ?? "@/lib"}/utils`,
      hooks: aliases.hooks ?? "@/hooks",
    },
  }
  if (!project.stylesheet || !existsSync(path.join(cwd, project.stylesheet))) {
    throw new UsageError(
      `components.json names no stylesheet Hokusai can find (tailwind.css). Nothing changed.`,
    )
  }
  /** @type {Lock} */
  const lock = {
    lockfileVersion: 1,
    release: registry.index.version,
    registry: registry.base,
    project,
    items: {},
    files: {},
  }
  const preset = options.preset ?? readPreset(cwd)
  const baseName =
    [...registry.entries.values()].find(
      (entry) => entry.type === "base" && entry.name === `hokusai-${preset}`,
    )?.name ?? "hokusai"
  /** @type {FileStep[]} */
  const normalized = []
  const edited = []
  const partial = []
  for (const entry of registry.entries.values()) {
    if (entry.type === "theme") continue
    if (entry.type === "base" && entry.name !== baseName) continue
    const item = await registry.item(entry.name)
    const files = renderItem(item, cwd, project)
    const present = files.filter((file) => existsSync(path.join(cwd, file.path)))
    if (entry.type !== "base" && (!files.length || !present.length)) continue
    if (present.length < files.length) partial.push(entry.name)
    lock.items[entry.name] = { requested: false }
    for (const file of present) {
      const current = readFileSync(path.join(cwd, file.path), "utf8")
      const generated = item.type === "base" && isGenerated(file.path)
      lock.files[file.path] = generated
        ? { item: entry.name, sha: "", generated: true }
        : { item: entry.name, sha: sha(file.content) }
      if (generated || current === file.content) continue
      const kept = transformSource(
        item.files.find((each) => file.path.endsWith(each.path))?.content ?? "",
        { filename: file.path, aliases: project.aliases, rsc: true },
      )
      if (!project.rsc && current === kept) {
        normalized.push({
          path: file.path,
          item: entry.name,
          action: "replace",
          before: current,
          after: file.content,
        })
      } else edited.push(file.path)
    }
  }
  const installed = Object.keys(lock.items)
  for (const name of installed) {
    const neededByOther = installed.some(
      (other) => other !== name && registry.closure([other]).includes(name),
    )
    lock.items[name] = { requested: !neededByOther }
  }
  const shadcnUses = shadcnStillUsed(cwd, componentsJson, project, lock)
  const pkg = packageJson(cwd)
  const shadcnDeclared = Boolean(pkg.dependencies?.shadcn || pkg.devDependencies?.shadcn)
  const removeShadcn = !shadcnUses.length
  const summary = {
    release: lock.release,
    format: registry.format,
    items: installed,
    normalized: normalized.map((step) => step.path),
    edited,
    partial,
    componentsJson: removeShadcn ? "deleted" : "kept, without its @hokusai entry",
    shadcnPackage: !shadcnDeclared ? "not declared" : removeShadcn ? "removed" : "kept",
    shadcnKept: shadcnUses,
  }
  if (options.dryRun) return summary
  // The uninstall goes first: if it fails, nothing has changed and migrate can run again.
  if (shadcnDeclared && removeShadcn) {
    if (options.install === false) {
      const file = path.join(cwd, "package.json")
      const json = JSON.parse(readFileSync(file, "utf8"))
      delete json.dependencies?.shadcn
      delete json.devDependencies?.shadcn
      writeFileSync(file, `${JSON.stringify(json, null, 2)}\n`)
    } else {
      const manager = packageManager(cwd)
      if (!runManager(cwd, manager, [manager === "npm" ? "uninstall" : "remove", "shadcn"])) {
        throw new UsageError(
          `${manager} could not remove shadcn, so nothing changed. Remove it yourself, then run ${COMMAND} migrate again.`,
        )
      }
    }
  }
  writeSteps(cwd, normalized)
  writeLock(cwd, lock)
  if (removeShadcn) {
    rmSync(path.join(cwd, "components.json"))
  } else {
    delete componentsJson.registries["@hokusai"]
    writeFileSync(path.join(cwd, "components.json"), `${JSON.stringify(componentsJson, null, 2)}\n`)
  }
  return summary
}

/**
 * What in a project still uses shadcn once Hokusai no longer does: other registries in
 * components.json, imports from the shadcn package, and files in the ui directory that are not
 * Hokusai's. Empty when components.json and the shadcn package can go.
 * @param {string} cwd
 * @param {any} componentsJson
 * @param {ProjectSettings} project
 * @param {Lock} lock
 */
function shadcnStillUsed(cwd, componentsJson, project, lock) {
  const reasons = []
  const others = Object.keys(componentsJson.registries ?? {}).filter((key) => key !== "@hokusai")
  if (others.length) reasons.push(`components.json lists ${others.join(", ")}`)
  const importsShadcn =
    /(?:\bfrom\s*|\bimport\s*\(?\s*|@import\s+(?:url\(\s*)?|\brequire\s*\(\s*)["']shadcn(?:\/[^"']*)?["']/
  const importers = projectFiles(cwd)
    .filter((file) => /\.(?:css|[cm]?[jt]sx?)$/.test(file))
    .filter((file) => importsShadcn.test(readFileSync(path.join(cwd, file), "utf8")))
  if (importers.length) reasons.push(`${importers.join(", ")} import from the shadcn package`)
  const ui = rootDirectories(cwd, project).ui
  const foreign = projectFiles(cwd, ui).filter((file) => !(file in lock.files))
  if (foreign.length) {
    reasons.push(
      `${posix(path.relative(cwd, ui))} holds files that are not Hokusai's: ${foreign.join(", ")}`,
    )
  }
  return reasons
}

/**
 * The files under a directory of the project, relative to the project, outside dependencies,
 * build output and what git ignores.
 * @param {string} cwd
 * @param {string} [dir]
 * @returns {string[]}
 */
function projectFiles(cwd, dir = cwd) {
  return [...walkFiles(dir, { names: SKIPPED })].map((file) => posix(path.relative(cwd, file)))
}

const SKIPPED = new Set([...WALK_SKIPPED, ".claude"])

/**
 * Stylesheets that hold a copy of Hokusai's token layer someone put in by hand: its mapping of
 * the motion tokens and its motion utilities, outside dependencies and build output.
 * @param {string} cwd
 */
export function vendoredLayers(cwd) {
  return projectFiles(cwd)
    .filter((file) => file.endsWith(".css"))
    .filter((file) => {
      const text = readFileSync(path.join(cwd, file), "utf8")
      return (
        /--ease-standard:\s*var\(--motion-ease-standard\)/.test(text) &&
        /@utility\s+motion-fade/.test(text)
      )
    })
}

/**
 * The preset hokusai.json names, if the project has one.
 * @param {string} cwd
 */
function readPreset(cwd) {
  const text = readIfAny(path.join(cwd, "hokusai.json"))
  if (!text) return undefined
  try {
    return JSON.parse(text).preset
  } catch {
    return undefined
  }
}

/**
 * What a project's Hokusai install differs in from a fresh install of the same items: for
 * `verify`, and for the migration's proof.
 * @param {string} cwd
 */
export async function verifyProject(cwd) {
  const lock = requireLock(cwd)
  const registry = await lockRegistry(cwd, lock)
  const files = []
  for (const [file, entry] of Object.entries(lock.files)) {
    if (entry.generated) continue
    const current = readIfAny(path.join(cwd, file))
    if (current === undefined) files.push({ path: file, state: "missing" })
    else if (sha(current) !== entry.sha) files.push({ path: file, state: "changed" })
  }
  const css = readFileSync(path.join(cwd, lock.project.stylesheet), "utf8")
  const missingCss = []
  for (const name of Object.keys(lock.items)) {
    const item = registry.entries.has(name) ? await registry.item(name) : undefined
    if (!item?.css) continue
    const present = leaves(parse(css))
    for (const id of leaves(parse(item.css)).keys()) {
      if (!present.has(id) && !(item.type === "base" && tokenLeaf(id)))
        missingCss.push(`${name}: ${id}`)
    }
  }
  return { release: lock.release, items: Object.keys(lock.items).length, files, missingCss }
}

export { cssDifferences, LOCK_FILE, releaseOf }
