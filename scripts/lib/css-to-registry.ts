/**
 * Converts a Hokusai CSS source file into the two CSS fields of a shadcn
 * registry item: `cssVars.theme` (the declarations of `@theme inline`) and
 * `css` (every other rule, in the nested object form the shadcn CLI writes
 * back into a project's stylesheet).
 */
import { parse, type AtRule, type ChildNode, type Container, type Rule } from "postcss"

export type CssObject = { [key: string]: string | CssObject }

export interface RegistryCss {
  theme: Record<string, string>
  css: CssObject
}

export function cssToRegistry(source: string, from: string): RegistryCss {
  const root = parse(source, { from })
  const theme: Record<string, string> = {}
  const css: CssObject = {}

  for (const node of root.nodes) {
    if (node.type === "comment") continue
    if (node.type === "atrule" && node.name === "theme") {
      if (node.params !== "inline") {
        throw new Error(`${from}: only "@theme inline" is supported, found "@theme ${node.params}"`)
      }
      for (const child of node.nodes ?? []) {
        if (child.type === "comment") continue
        // Keyframes in the theme are emitted only where an animation uses them; the
        // shadcn CLI puts css keyframes back inside @theme inline when it installs them.
        if (child.type === "atrule" && child.name === "keyframes") {
          assign(css, keyOf(child, from), valueOf(child, from), from)
          continue
        }
        if (child.type !== "decl" || !child.prop.startsWith("--")) {
          throw new Error(`${from}: @theme inline may only hold custom properties and keyframes`)
        }
        theme[child.prop.slice(2)] = child.value
      }
      continue
    }
    assign(css, keyOf(node, from), valueOf(node, from), from)
  }

  return { theme, css }
}

function keyOf(node: ChildNode, from: string): string {
  if (node.type === "rule") return selectorOf(node)
  if (node.type === "atrule") return `@${node.name}${node.params ? ` ${node.params}` : ""}`
  if (node.type === "decl") return node.prop
  throw new Error(`${from}: unsupported node type "${node.type}"`)
}

function valueOf(node: ChildNode, from: string): string | CssObject {
  if (node.type === "decl") return node.value
  if (node.type === "rule") return block(node, from)
  if (node.type === "atrule") return node.nodes ? block(node, from) : {}
  throw new Error(`${from}: unsupported node type "${node.type}"`)
}

function block(container: Container | Rule | AtRule, from: string): CssObject {
  const out: CssObject = {}
  for (const child of container.nodes ?? []) {
    if (child.type === "comment") continue
    assign(out, keyOf(child, from), valueOf(child, from), from)
  }
  return out
}

function selectorOf(rule: Rule): string {
  return rule.selectors.map((selector) => selector.trim()).join(", ")
}

function assign(target: CssObject, key: string, value: string | CssObject, from: string) {
  if (key in target) throw new Error(`${from}: "${key}" appears twice at the same level`)
  target[key] = value
}
