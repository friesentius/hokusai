/**
 * Package versions, as far as the install needs them: whether the version of a package a
 * project has meets what an item asks for. Hokusai's items pin each package to the version
 * Hokusai is tested on, such as `recharts@3.10.1`; a project meets that with any later version
 * of the same major, as a caret range reads it, so a project ahead of Hokusai is never moved back.
 */
import { readFileSync } from "node:fs"
import path from "node:path"

/** @typedef {[number, number, number]} Version */

/**
 * A part of a version, a wildcard counting as 0.
 * @param {string | undefined} value
 */
const part = (value) => (value === undefined || value === "x" || value === "*" ? 0 : Number(value))

/**
 * The version at the start of a spec or range such as `3.10.1`, `^2.10.3`, `~1.2`, `>=4` or
 * `1.x`, the lowest it allows; undefined for anything else, such as `*`, `latest`, a tag, a
 * workspace, file or git spec, or a range of several parts.
 * @param {string} range
 * @returns {Version | undefined}
 */
export function lowestVersion(range) {
  const match =
    /^\s*(?:[\^~]|>=|=)?\s*v?(\d+)(?:\.(\d+|[x*]))?(?:\.(\d+|[x*]))?(?:[-+][\w.-]*)?\s*$/.exec(
      range,
    )
  if (!match) return undefined
  return [part(match[1]), part(match[2]), part(match[3])]
}

/**
 * Whether a version meets what an item asks for, read as a caret range: the same major and no
 * earlier (under 1.0.0, the same minor; under 0.1.0, the same patch).
 * @param {Version} version
 * @param {Version} wanted
 */
export function meets(version, wanted) {
  const [major, minor, patch] = version
  const [wantedMajor, wantedMinor, wantedPatch] = wanted
  if (major !== wantedMajor) return false
  if (wantedMajor === 0 && minor !== wantedMinor) return false
  if (wantedMajor === 0 && wantedMinor === 0 && patch !== wantedPatch) return false
  if (minor !== wantedMinor) return minor > wantedMinor
  return patch >= wantedPatch
}

/**
 * The version of a package the project has installed, from its node_modules or a workspace's
 * above it; undefined when it is not installed.
 * @param {string} cwd
 * @param {string} name
 */
export function installedVersion(cwd, name) {
  for (let dir = cwd; ; dir = path.dirname(dir)) {
    try {
      const file = path.join(dir, "node_modules", name, "package.json")
      const version = JSON.parse(readFileSync(file, "utf8")).version
      if (typeof version === "string") return version
    } catch {
      // Not installed here; a workspace above may hold it.
    }
    if (path.dirname(dir) === dir) return undefined
  }
}
