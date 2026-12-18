/**
 * The project's stylesheet as the install engine changes it: parsed with PostCSS, never pasted.
 *
 * A stylesheet is read as a set of leaves, each at a path of containers: a declaration at
 * `@theme inline > --radius-button`, an import at `@import "@fontsource-variable/geist"`, a whole
 * keyframes block at `@theme inline > @keyframes hokusai-progress-sweep`. An item's CSS is a
 * fragment read the same way. Installing a fragment adds the leaves the stylesheet lacks and,
 * where the policy says so, replaces the ones it has; an update merges three ways, leaf by leaf,
 * so a value the person changed stays theirs; removing an item takes away only the leaves no other
 * item shares and the person never changed. Every node the engine does not touch keeps its text,
 * comments and formatting.
 */
import { parse, rule as newRule } from "postcss"

/** @typedef {import("postcss").Root} Root */
/** @typedef {import("postcss").ChildNode} ChildNode */
/** @typedef {import("postcss").Container} Container */
/** @typedef {{ path: string[], key: string, value: string, node: ChildNode }} Leaf */

/** At-rules installed and compared whole, never merged inside. */
const WHOLE = new Set([
  "keyframes",
  "import",
  "custom-variant",
  "plugin",
  "source",
  "config",
  "apply",
])

/** @param {string} text */
const squash = (text) => text.replace(/\s+/g, " ").trim()

/** @param {string} selector */
const normalSelector = (selector) =>
  newRule({ selector })
    .selectors.map((each) => squash(each))
    .join(", ")

/** @param {string} params */
const normalImport = (params) => squash(params).replace(/^'(.*)'$/, '"$1"')

/**
 * The key a node has among its siblings: what makes two nodes "the same" across stylesheets.
 * @param {ChildNode} node
 */
export function keyOf(node) {
  if (node.type === "decl") return node.prop
  if (node.type === "rule") return normalSelector(node.selector)
  if (node.type === "atrule") {
    if (node.name === "import") return `@import ${normalImport(node.params)}`
    if (node.name === "custom-variant")
      return `@custom-variant ${node.params.trim().split(/\s/)[0]}`
    return `@${node.name}${node.params ? ` ${squash(node.params)}` : ""}`
  }
  return undefined
}

/**
 * A node's text with comments and spacing normalised, for comparing whole nodes.
 * @param {ChildNode} node
 */
function canonical(node) {
  if (node.type === "decl") return squash(`${node.value}${node.important ? " !important" : ""}`)
  const clone = node.clone()
  if ("walkComments" in clone) clone.walkComments((comment) => void comment.remove())
  clone.cleanRaws()
  return squash(clone.toString())
}

/** @param {ChildNode} node */
const isLeaf = (node) =>
  node.type === "decl" ||
  (node.type === "atrule" && (WHOLE.has(node.name) || node.nodes === undefined))

/**
 * Every leaf of a stylesheet, in document order. A later leaf with the same path and key wins,
 * as the browser's cascade does for one rule.
 * @param {Root | Container} root
 * @returns {Map<string, Leaf>}
 */
export function leaves(root) {
  /** @type {Map<string, Leaf>} */
  const found = new Map()
  /** @param {Container} container @param {string[]} path */
  const visit = (container, path) => {
    for (const node of container.nodes ?? []) {
      const key = keyOf(node)
      if (key === undefined) continue
      if (isLeaf(node)) {
        const id = [...path, key].join(" > ")
        found.delete(id)
        found.set(id, { path, key, value: canonical(node), node })
      } else if ("nodes" in node) {
        visit(/** @type {Container} */ (node), [...path, key])
      }
    }
  }
  visit(root, [])
  return found
}

/**
 * The indentation the stylesheet uses for one level, from its first indented declaration.
 * @param {Root} root
 */
function indentOf(root) {
  let unit = "  "
  root.walkDecls((decl) => {
    const before = decl.raws.before ?? ""
    const match = /\n([ \t]+)$/.exec(before)
    if (match && decl.parent?.parent?.type === "root") {
      unit = match[1] ?? unit
      return false
    }
    return undefined
  })
  return unit
}

/** @param {ChildNode | Container} node */
function depthOf(node) {
  let depth = 0
  for (let parent = node.parent; parent && parent.type !== "root"; parent = parent.parent) depth++
  return depth
}

/**
 * A copy of a fragment node, formatted for where it goes: one indent per level, as the rest of
 * the stylesheet is.
 * @param {ChildNode} node
 * @param {number} depth
 * @param {string} unit
 */
function formatted(node, depth, unit) {
  const clone = node.clone()
  if ("walkComments" in clone) clone.walkComments((comment) => void comment.remove())
  /** @param {ChildNode} each @param {number} level */
  const style = (each, level) => {
    const pad = unit.repeat(level)
    each.raws.before = level === 0 ? "\n\n" : `\n${pad}`
    if (each.type === "decl") each.raws.between = ": "
    if ("nodes" in each && each.nodes) {
      each.raws.between = " "
      if (each.type === "atrule") each.raws.afterName = each.params ? " " : ""
      each.raws.after = `\n${pad}`
      each.raws.semicolon = true
      for (const child of each.nodes) style(child, level + 1)
    } else if (each.type === "atrule") {
      each.raws.afterName = each.params ? " " : ""
      each.raws.between = ""
    }
  }
  style(clone, depth)
  return clone
}

/**
 * The container at a path, created where it is missing.
 * @param {Root} root
 * @param {string[]} path
 * @param {Map<string, ChildNode>} fragmentContainers the fragment's container at each path
 * @param {string} unit
 */
function containerAt(root, path, fragmentContainers, unit) {
  /** @type {Container} */
  let container = root
  for (let depth = 0; depth < path.length; depth++) {
    const key = path[depth]
    let next = /** @type {Container | undefined} */ (
      [...(container.nodes ?? [])].toReversed().find((node) => !isLeaf(node) && keyOf(node) === key)
    )
    if (!next) {
      const source = fragmentContainers.get(path.slice(0, depth + 1).join(" > "))
      if (!source || !("nodes" in source)) throw new Error(`No container for ${path.join(" > ")}`)
      const empty = /** @type {Container} */ (formatted(source, depth, unit))
      empty.removeAll()
      empty.raws.after = `\n${unit.repeat(depth)}`
      container.append(empty)
      next = empty
    }
    container = next
  }
  return container
}

/**
 * Where a new top-level at-rule goes: an import after the last import, a variant or plugin after
 * the imports, variants and plugins; anything else at the end.
 * @param {Root} root
 * @param {ChildNode} node
 */
function insertTopLevel(root, node) {
  const name = node.type === "atrule" ? node.name : ""
  const after = (/** @type {string[]} */ names) =>
    root.nodes.toReversed().find((each) => each.type === "atrule" && names.includes(each.name))
  if (name === "import") {
    const last = after(["import"])
    if (last) {
      node.raws.before = "\n"
      root.insertAfter(last, node)
    } else {
      node.raws.before = ""
      root.prepend(node)
      const next = root.nodes[1]
      if (next && !(next.raws.before ?? "").includes("\n")) next.raws.before = "\n"
    }
    return
  }
  if (name === "custom-variant" || name === "plugin" || name === "source" || name === "config") {
    const last = after(["import", "custom-variant", "plugin", "source", "config"])
    if (last) {
      node.raws.before = last.type === "atrule" && last.name === "import" ? "\n\n" : "\n"
      root.insertAfter(last, node)
      return
    }
  }
  root.append(node)
}

/**
 * Puts a node at the end of a container's own kind: a declaration after the container's last
 * declaration, before any nested block, so declarations stay together.
 * @param {Container} container
 * @param {ChildNode} node
 */
function appendInto(container, node) {
  if (node.type === "decl") {
    const block = container.nodes?.find((each) => each.type !== "decl" && each.type !== "comment")
    if (block) {
      container.insertBefore(block, node)
      return
    }
    container.raws.semicolon = true
  }
  container.append(node)
}

/**
 * How a fragment's leaf is installed over one the stylesheet already has: kept (the person's
 * value stays) or replaced.
 * @typedef {(leaf: Leaf) => "keep" | "replace"} Policy
 */

/**
 * Hokusai's policy, the one the shadcn CLI follows for the same items: a component's theme
 * values never replace the person's; a preset's and the base's replace everything; keyframes are
 * always replaced.
 * @param {"component" | "theme"} kind
 * @returns {Policy}
 */
export function policyFor(kind) {
  return (leaf) => {
    if (kind === "theme") return "replace"
    if (leaf.node.type === "atrule" && leaf.node.name === "keyframes") return "replace"
    return leaf.path[0]?.startsWith("@theme") ? "keep" : "replace"
  }
}

/**
 * Installs a fragment's leaves into a stylesheet.
 * @param {string} css the project's stylesheet
 * @param {string} fragment the item's CSS
 * @param {Policy} policy
 * @returns {{ css: string, added: string[], replaced: string[], kept: string[] }}
 */
export function installCss(css, fragment, policy) {
  const root = parse(css)
  const frag = parse(fragment)
  const unit = indentOf(root)
  const theirs = leaves(frag)
  const ours = leaves(root)
  /** @type {Map<string, ChildNode>} */
  const containers = new Map()
  /** @param {Container} container @param {string[]} path */
  const index = (container, path) => {
    for (const node of container.nodes ?? []) {
      const key = keyOf(node)
      if (key === undefined || isLeaf(node) || !("nodes" in node)) continue
      const id = [...path, key].join(" > ")
      if (!containers.has(id)) containers.set(id, node)
      index(/** @type {Container} */ (node), [...path, key])
    }
  }
  index(frag, [])
  const added = []
  const replaced = []
  const kept = []
  for (const [id, leaf] of theirs) {
    const existing = ours.get(id)
    if (existing) {
      if (existing.value === leaf.value) continue
      if (policy(leaf) === "keep") {
        kept.push(id)
        continue
      }
      const depth = depthOf(existing.node)
      const replacement = formatted(leaf.node, depth, unit)
      replacement.raws.before = existing.node.raws.before
      existing.node.replaceWith(replacement)
      replaced.push(id)
      continue
    }
    const container = containerAt(root, leaf.path, containers, unit)
    const node = formatted(leaf.node, leaf.path.length, unit)
    if (container.type === "root") insertTopLevel(root, node)
    else appendInto(container, node)
    added.push(id)
  }
  return { css: finish(root, css), added, replaced, kept }
}

/**
 * The stylesheet's text, ending as the original did.
 * @param {Root} root
 * @param {string} original
 */
function finish(root, original) {
  const text = root.toString()
  if (original.endsWith("\n") && !text.endsWith("\n")) return `${text}\n`
  return text
}

/**
 * Sets, replaces or deletes single leaves: what a three-way update or a removal decided.
 * @param {string} css
 * @param {{ id: string, leaf?: Leaf }[]} changes `leaf` undefined deletes
 * @param {string} fragment a fragment that holds every container a new leaf needs
 */
export function applyLeaves(css, changes, fragment = "") {
  const root = parse(css)
  const frag = parse(fragment)
  const unit = indentOf(root)
  /** @type {Map<string, ChildNode>} */
  const containers = new Map()
  /** @param {Container} container @param {string[]} path */
  const index = (container, path) => {
    for (const node of container.nodes ?? []) {
      const key = keyOf(node)
      if (key === undefined || isLeaf(node) || !("nodes" in node)) continue
      const id = [...path, key].join(" > ")
      if (!containers.has(id)) containers.set(id, node)
      index(/** @type {Container} */ (node), [...path, key])
    }
  }
  index(frag, [])
  for (const { id, leaf } of changes) {
    const existing = leaves(root).get(id)
    if (!leaf) {
      if (!existing) continue
      const parent = existing.node.parent
      existing.node.remove()
      if (parent && parent.type !== "root" && parent.nodes?.length) {
        // The container's last node may now be a declaration: it ends with a semicolon and
        // the container closes on its own line, as it did before.
        if (parent.last?.type === "decl") parent.raws.semicolon = true
        if (!/\n/.test(parent.raws.after ?? ""))
          parent.raws.after = `\n${unit.repeat(depthOf(parent))}`
      }
      // A container the removal emptied goes too.
      /** @type {any} */
      let each = parent
      while (each && each.type !== "root" && each.nodes?.length === 0) {
        const up = each.parent
        each.remove()
        each = up
      }
      continue
    }
    if (existing) {
      const replacement = formatted(leaf.node, depthOf(existing.node), unit)
      replacement.raws.before = existing.node.raws.before
      existing.node.replaceWith(replacement)
      continue
    }
    const container = containerAt(root, leaf.path, containers, unit)
    const node = formatted(leaf.node, leaf.path.length, unit)
    if (container.type === "root") insertTopLevel(root, node)
    else appendInto(container, node)
  }
  return finish(root, css)
}

/**
 * Three-way merge of an item's CSS: what changed between the release the project installed
 * (`base`) and the one it moves to (`theirs`) is applied, leaf by leaf, unless the person changed
 * that leaf too. A leaf both changed differently is a conflict: the person's value stays.
 * @param {string} css
 * @param {string} base
 * @param {string} theirs
 */
export function mergeCss(css, base, theirs) {
  const b = leaves(parse(base))
  const t = leaves(parse(theirs))
  const o = leaves(parse(css))
  /** @type {{ id: string, leaf?: Leaf }[]} */
  const changes = []
  const conflicts = []
  for (const id of new Set([...b.keys(), ...t.keys()])) {
    const bv = b.get(id)?.value
    const tv = t.get(id)?.value
    const ov = o.get(id)?.value
    if (bv === tv) continue
    if (ov === tv) continue
    if (ov === bv) changes.push({ id, leaf: t.get(id) })
    else conflicts.push({ id, ours: ov, base: bv, theirs: tv })
  }
  return { css: changes.length ? applyLeaves(css, changes, theirs) : css, changes, conflicts }
}

/**
 * Removes the leaves of an item's CSS that the person never changed and no other installed item
 * contributes.
 * @param {string} css
 * @param {string} fragment
 * @param {string[]} others the CSS of every other installed item
 */
export function removeCss(css, fragment, others) {
  const mine = leaves(parse(fragment))
  const shared = new Set(others.flatMap((other) => [...leaves(parse(other)).keys()]))
  const ours = leaves(parse(css))
  const removed = []
  const kept = []
  for (const [id, leaf] of mine) {
    if (shared.has(id) || !ours.has(id)) continue
    if (ours.get(id)?.value === leaf.value) removed.push({ id })
    else kept.push(id)
  }
  return {
    css: removed.length ? applyLeaves(css, removed) : css,
    removed: removed.map((each) => each.id),
    kept,
  }
}

/**
 * The leaf ids of one stylesheet another lacks.
 * @param {Map<string, Leaf>} p
 * @param {Map<string, Leaf>} q
 */
const only = (p, q) => [...p.keys()].filter((id) => !q.has(id))

/**
 * Whether two stylesheets mean the same: every leaf at the same path with the same value.
 * Formatting, comments and the order of different leaves are not compared.
 * @param {string} a
 * @param {string} b
 */
export function cssDifferences(a, b) {
  const x = leaves(parse(a))
  const y = leaves(parse(b))
  return {
    onlyA: only(x, y),
    onlyB: only(y, x),
    changed: [...x.keys()].filter((id) => y.has(id) && x.get(id)?.value !== y.get(id)?.value),
  }
}
