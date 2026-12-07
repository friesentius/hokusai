/**
 * `hokusai init` and `hokusai add`. Both run the shadcn CLI this package depends on, at the exact
 * version Hokusai's install tests run, so the shadcn CLI is never a separate step.
 */
import { spawn } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { createInterface } from "node:readline/promises"
import { parseArgs } from "node:util"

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

export const USAGE = `Usage: hokusai <command> [options]

Commands:
  init               Set up Hokusai: its tokens, motion system, base styles, cn() and a preset.
  add <items...>     Add Hokusai components, patterns, presets or the agent skill by name.

Options:
  -p, --preset <name>  init: the preset to start from: sumi (default), ember or ledger.
  -f, --force          init: go ahead in a project that already has a shadcn or Hokusai setup.
  -o, --overwrite      add: replace existing files that differ from Hokusai's.
  -c, --cwd <dir>      The project directory. Defaults to the current directory.
  -v, --version        Print the version.
  -h, --help           Print this help.

Examples:
  ${COMMAND} init
  ${COMMAND} add button dialog card
  ${COMMAND} add preset-ember`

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

/** @typedef {{ preset?: string, force?: boolean, overwrite?: boolean, cwd?: string }} Options */

/**
 * Sets Hokusai up from this CLI's release. A project that already has a shadcn or Hokusai setup
 * is changed only with consent: an answer at the terminal, or --force.
 * @param {Options} options
 */
async function init(options) {
  const cwd = path.resolve(options.cwd ?? ".")
  const baseUrl = releaseBaseUrl(VERSION, process.env.HOKUSAI_REGISTRY_ORIGIN || undefined)
  const template = registryTemplate(baseUrl)
  const config = readComponentsJson(cwd)
  const current = hokusaiRegistry(config)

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
          `Add components with ${COMMAND} add <name>, or switch preset with ${COMMAND} add preset-<name>.` +
          (current === template
            ? `\nTo set Hokusai up again, which resets your stylesheet's tokens to the default preset (or the one --preset names), replaces cn() and writes the stock default props to src/lib/hokusai-defaults.ts, run ${COMMAND} init --force.`
            : ""),
      )
      return 0
    }
  }

  const index = await fetchIndex(indexUrl(template))
  const presets = presetItems(index)
  const preset = options.preset ?? defaultPreset(index) ?? ""
  const item = presets.get(preset)
  if (!item) {
    throw new UsageError(
      `Unknown preset: ${preset}. Hokusai v${VERSION} has ${[...presets.keys()].join(", ")}.`,
    )
  }

  if (config && !options.force) {
    const change = current
      ? `Hokusai v${VERSION} is already set up here. Setting it up again resets the tokens in your stylesheet to the ${preset} preset, replaces cn() with Hokusai's and writes the stock default props to src/lib/hokusai-defaults.ts.`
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

  const flags = [...(options.overwrite ? ["--overwrite"] : []), "--cwd", cwd]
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
        force: { type: "boolean", short: "f" },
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
    if (command === "init") {
      if (rest.length) throw new UsageError(`init takes no items. To add some, run ${COMMAND} add.`)
      if (values.overwrite) throw new UsageError("--overwrite is an option of add.")
      return await init(values)
    }
    if (command === "add") {
      if (values.preset || values.force) {
        throw new UsageError("--preset and --force are options of init.")
      }
      return await add(rest, values)
    }
    throw new UsageError(`Unknown command: ${command}. Run hokusai --help.`)
  } catch (error) {
    const known = error instanceof UsageError || (error instanceof TypeError && "code" in error)
    console.error(known ? `hokusai: ${error.message}` : error)
    return 1
  }
}
