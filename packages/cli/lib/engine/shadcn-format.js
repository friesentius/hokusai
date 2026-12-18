/**
 * Reads a release published only in the shadcn registry format (`public/r`), as every Hokusai
 * release before the install engine was: its items turned into Hokusai's own form, CSS and all.
 * The engine needs this to move a project off shadcn (the project's release has no `public/h`)
 * and to update from such a release.
 */

/**
 * @typedef {import("./registry.js").Item} Item
 * @typedef {import("./registry.js").IndexEntry} IndexEntry
 * @typedef {{ name: string, type: string, title?: string, description?: string,
 *   dependencies?: string[], registryDependencies?: string[], categories?: string[],
 *   files?: { path: string, type: string, target?: string, content?: string }[],
 *   cssVars?: { theme?: Record<string, string>, light?: Record<string, string>, dark?: Record<string, string> },
 *   css?: Record<string, any>, docs?: string }} ShadcnItem
 */

/**
 * The item types Hokusai's shadcn releases (v0.1.0 and v0.2.0) published, and nothing else.
 * @type {Record<string, import("./registry.js").ItemKind>}
 */
const KINDS = {
  "registry:base": "base",
  "registry:theme": "theme",
  "registry:lib": "lib",
  "registry:ui": "ui",
  "registry:block": "block",
  "registry:hook": "hook",
  "registry:item": "item",
}

/**
 * An item's kind, for the item types Hokusai published.
 * @param {ShadcnItem} item
 */
function kindOf(item) {
  const kind = KINDS[item.type]
  if (!kind) {
    throw new Error(`${item.name} has type ${item.type}, which no Hokusai release published`)
  }
  return kind
}

/**
 * Where a shadcn registry file lands, as one of the project's roots and a path under it: what
 * the shadcn CLI does for the targets and types Hokusai's releases published, and nothing else.
 * @param {{ path: string, type: string, target?: string }} file
 * @returns {{ root: import("./registry.js").FileRoot, path: string }}
 */
export function fileTarget(file) {
  const base = file.path.split("/").pop() ?? file.path
  if (file.type === "registry:component" && file.target?.startsWith("@components/")) {
    return { root: "components", path: file.target.slice("@components/".length) }
  }
  if (file.type === "registry:file" && file.target?.startsWith("~/")) {
    return { root: "project", path: file.target.slice(2) }
  }
  if (!file.target) {
    if (file.type === "registry:ui") return { root: "ui", path: base }
    if (file.type === "registry:lib") return { root: "lib", path: base }
    if (file.type === "registry:hook") return { root: "hooks", path: base }
  }
  throw new Error(
    `${file.path} is a ${file.type} file${file.target ? ` with target ${file.target}` : ""}, which no Hokusai release published`,
  )
}

/** @param {string} dependency */
export const dependencyName = (dependency) =>
  dependency
    .split("/")
    .pop()
    ?.replace(/\.json$/, "")
    .replace(/^@[^/]+\//, "") ?? dependency

/**
 * A css object's entry as CSS text.
 * @param {string} key
 * @param {any} value
 * @param {number} depth
 * @returns {string[]}
 */
function serialize(key, value, depth) {
  const pad = "  ".repeat(depth)
  if (typeof value === "string") return [`${pad}${key}: ${value};`]
  if (key.startsWith("@") && value && typeof value === "object" && !Object.keys(value).length) {
    return [`${pad}${key};`]
  }
  return [
    `${pad}${key} {`,
    ...Object.entries(value ?? {}).flatMap(([child, inner]) => serialize(child, inner, depth + 1)),
    `${pad}}`,
  ]
}

/**
 * An item's CSS as the stylesheet text the shadcn CLI would merge in: imports, `@theme inline`
 * with the keyframes it moves there, `:root` and `.dark`, then the rest in the item's order.
 * @param {ShadcnItem} item
 */
export function cssOf(item) {
  const css = { ...item.css }
  const blocks = []
  const imports = Object.keys(css).filter((key) => key.startsWith("@import "))
  for (const key of imports) delete css[key]
  if (imports.length) blocks.push(imports.map((key) => `${key};`).join("\n"))
  const keyframes = Object.keys(css).filter((key) => key.startsWith("@keyframes "))
  const theme = Object.entries(item.cssVars?.theme ?? {}).map(
    ([name, value]) => `--${name}: ${value};`,
  )
  if (theme.length || keyframes.length) {
    blocks.push(
      [
        "@theme inline {",
        ...theme.map((line) => `  ${line}`),
        ...keyframes.flatMap((key) => serialize(key, css[key], 1)),
        "}",
      ].join("\n"),
    )
  }
  for (const key of keyframes) delete css[key]
  for (const [selector, mode] of /** @type {const} */ ([
    [":root", "light"],
    [".dark", "dark"],
  ])) {
    const values = {
      ...Object.fromEntries(
        Object.entries(item.cssVars?.[mode] ?? {}).map(([name, value]) => [`--${name}`, value]),
      ),
      ...css[selector],
    }
    delete css[selector]
    if (Object.keys(values).length) blocks.push(serialize(selector, values, 0).join("\n"))
  }
  for (const [key, value] of Object.entries(css)) blocks.push(serialize(key, value, 0).join("\n"))
  return blocks.length ? `${blocks.join("\n\n")}\n` : undefined
}

/**
 * A shadcn registry item in Hokusai's form.
 * @param {ShadcnItem} item
 * @returns {Item}
 */
export function fromShadcnItem(item) {
  const kind = kindOf(item)
  /** @type {Item} */
  const out = {
    format: 1,
    name: item.name,
    type: kind,
    title: item.title ?? item.name,
    description: item.description ?? "",
    files: (item.files ?? []).map((file) => ({ ...fileTarget(file), content: file.content ?? "" })),
  }
  if (item.dependencies?.length) out.dependencies = item.dependencies
  if (item.registryDependencies?.length)
    out.requires = item.registryDependencies.map(dependencyName)
  const css = cssOf(item)
  if (css) out.css = css
  if (item.docs) out.docs = item.docs
  return out
}

/**
 * A shadcn registry index (registry.json) as the engine's index, without hashes.
 * @param {{ name?: string, items: ShadcnItem[] }} registry
 * @param {string} version
 * @returns {import("./registry.js").Index}
 */
export function fromShadcnIndex(registry, version) {
  return {
    format: 1,
    name: registry.name ?? "hokusai",
    version,
    items: registry.items.map((item) => ({
      name: item.name,
      type: kindOf(item),
      title: item.title ?? item.name,
      description: item.description ?? "",
      ...(item.dependencies?.length ? { dependencies: item.dependencies } : {}),
      ...(item.registryDependencies?.length
        ? { requires: item.registryDependencies.map(dependencyName) }
        : {}),
      files: (item.files ?? []).map((file) => ({ ...fileTarget(file), sha: "" })),
    })),
  }
}
