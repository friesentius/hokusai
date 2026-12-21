/**
 * A project's files as its repository sees them: outside dependencies and build output, outside
 * what its .gitignore files leave out, and past links that lead nowhere.
 */
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs"
import path from "node:path"

/** Directories never walked: dependencies, version control and build output. */
export const SKIPPED = new Set([
  "node_modules",
  ".git",
  ".next",
  ".astro",
  "dist",
  "build",
  "out",
  "coverage",
])

/**
 * @typedef {{ base: string, pattern: RegExp, negate: boolean, dirOnly: boolean,
 *   anchored: boolean }} IgnoreRule
 */

/**
 * A gitignore glob as a regular expression over a slash-separated path.
 * @param {string} glob
 */
function globPattern(glob) {
  let out = ""
  for (let at = 0; at < glob.length; at++) {
    const character = /** @type {string} */ (glob[at])
    if (character === "*" && glob[at + 1] === "*") {
      // `**/` is any number of directories, a trailing `**` everything inside.
      if (glob[at + 2] === "/") {
        out += "(?:.*/)?"
        at += 2
      } else {
        out += ".*"
        at += 1
      }
    } else if (character === "*") out += "[^/]*"
    else if (character === "?") out += "[^/]"
    else if (character === "[" && glob.indexOf("]", at + 2) > at) {
      const end = glob.indexOf("]", at + 2)
      const set = glob.slice(at + 1, end).replaceAll("\\", "\\\\")
      out += `[${set.startsWith("!") ? `^${set.slice(1)}` : set}]`
      at = end
    } else if (character === "\\" && at + 1 < glob.length) {
      out += (glob[++at] ?? "").replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")
    } else out += character.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")
  }
  return new RegExp(`^${out}$`)
}

/**
 * The rules of the .gitignore in a directory, if it has one.
 * @param {string} dir
 * @returns {IgnoreRule[]}
 */
function ignoreRules(dir) {
  let text
  try {
    text = readFileSync(path.join(dir, ".gitignore"), "utf8")
  } catch {
    return []
  }
  /** @type {IgnoreRule[]} */
  const rules = []
  for (const raw of text.split(/\r?\n/)) {
    let line = raw.replace(/(?<!\\)\s+$/, "")
    if (!line || line.startsWith("#")) continue
    const negate = line.startsWith("!")
    if (negate) line = line.slice(1)
    else if (line.startsWith("\\!") || line.startsWith("\\#")) line = line.slice(1)
    const dirOnly = line.endsWith("/")
    if (dirOnly) line = line.slice(0, -1)
    // A slash anywhere but at the end ties the pattern to the .gitignore's directory.
    const anchored = line.includes("/")
    if (line.startsWith("/")) line = line.slice(1)
    if (!line) continue
    rules.push({ base: dir, pattern: globPattern(line), negate, dirOnly, anchored })
  }
  return rules
}

/**
 * Whether the rules leave a path out: the last rule that matches it decides.
 * @param {string} full
 * @param {boolean} isDirectory
 * @param {IgnoreRule[]} rules
 */
function ignored(full, isDirectory, rules) {
  let out = false
  for (const rule of rules) {
    if (rule.dirOnly && !isDirectory) continue
    const relative = path.relative(rule.base, full).split(path.sep).join("/")
    if (relative.startsWith("..")) continue
    const subject = rule.anchored ? relative : path.basename(full)
    if (rule.pattern.test(subject)) out = !rule.negate
  }
  return out
}

/**
 * The .gitignore rules that reach a directory from above it: those of every directory from the
 * repository's root down to its parent. None outside a repository, and none when the repository
 * leaves the directory itself out, as a dotfiles repository in a home directory may: it says
 * nothing then about the project's own files.
 * @param {string} dir
 */
function inheritedRules(dir) {
  if (existsSync(path.join(dir, ".git"))) return []
  /** @type {string[]} */
  const above = []
  for (let at = path.dirname(dir); !existsSync(path.join(at, ".git")); at = path.dirname(at)) {
    if (path.dirname(at) === at) return []
    above.unshift(at)
  }
  above.unshift(path.dirname(above[0] ?? dir))
  /** @type {IgnoreRule[]} */
  const rules = []
  for (const [place, at] of above.entries()) {
    rules.push(...ignoreRules(at))
    const next = above[place + 1] ?? dir
    if (ignored(next, true, rules)) return []
  }
  return rules
}

/**
 * Every file under a directory, as an absolute path: outside the skipped directory names and the
 * given absolute directories, and outside what the repository's .gitignore files leave out. A
 * link that leads nowhere, or an entry that cannot be read, is passed over; a linked directory
 * is walked once, and one inside the walked directory only under its real path.
 * @param {string} dir
 * @param {{ names?: Set<string>, skip?: string[] }} [options]
 * @returns {Generator<string>}
 */
export function* walkFiles(dir, { names = SKIPPED, skip = [] } = {}) {
  const seen = new Set()
  /** @type {string} */
  let root
  try {
    root = realpathSync(dir)
  } catch {
    return
  }
  /**
   * @param {string} at
   * @param {IgnoreRule[]} rules
   * @param {boolean} linked
   * @returns {Generator<string>}
   */
  function* visit(at, rules, linked) {
    let real
    let entries
    try {
      real = realpathSync(at)
      entries = readdirSync(at).toSorted()
    } catch {
      return
    }
    const inside = path.relative(root, real)
    const within =
      inside !== ".." && !inside.startsWith(`..${path.sep}`) && !path.isAbsolute(inside)
    if (linked && within) return
    if (seen.has(real)) return
    seen.add(real)
    const here = [...rules, ...ignoreRules(at)]
    for (const name of entries) {
      if (names.has(name)) continue
      const full = path.join(at, name)
      if (skip.includes(full)) continue
      let stat
      try {
        stat = statSync(full, { throwIfNoEntry: false })
      } catch {
        stat = undefined
      }
      if (!stat) continue
      const isDirectory = stat.isDirectory()
      if (ignored(full, isDirectory, here)) continue
      if (isDirectory) yield* visit(full, here, lstatSync(full).isSymbolicLink())
      else if (stat.isFile()) yield full
    }
  }
  yield* visit(dir, inheritedRules(dir), false)
}
