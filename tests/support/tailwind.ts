import path from "node:path"

import { compile, optimize } from "@tailwindcss/node"
import { Scanner } from "@tailwindcss/oxide"
import { parse, type Declaration, type Root } from "postcss"

export const root = path.resolve(import.meta.dirname, "../..")
export const uiDir = path.join(root, "registry/hokusai/ui")
export const components = ["button", "input", "dialog"] as const

/** The stylesheet a Hokusai project ends up with: Tailwind, the token layer and the component tokens. */
const stylesheet = [
  '@import "tailwindcss";',
  '@import "../styles/hokusai.css";',
  ...components.map((name) => `@import "./${name}.css";`),
].join("\n")

/**
 * Compiles the Hokusai stylesheet with Tailwind for the classes Tailwind finds
 * in the given files (relative to the repository root), as a project build would.
 */
export async function compileFor(files: readonly string[]): Promise<string> {
  const compiler = await compile(stylesheet, { base: uiDir, onDependency: () => {} })
  const scanner = new Scanner({
    sources: files.map((file) => ({ base: root, pattern: file, negated: false })),
  })
  return compiler.build(scanner.scan())
}

/** The CSS parsed, for checks on what was emitted rather than on how it is written. */
export const parseCss = (css: string): Root => parse(css)

/** Nesting resolved, so every rule carries its full selector. */
export const flatten = (css: string): Root => parse(optimize(css).code)

/** Declarations inside @layer utilities: what the components' classes produce. */
export function utilityDeclarations(css: Root): Declaration[] {
  const found: Declaration[] = []
  css.walkAtRules("layer", (layer) => {
    if (layer.params === "utilities") layer.walkDecls((decl) => void found.push(decl))
  })
  return found
}

/** Every selector and at-rule a declaration sits in, outermost first. */
export function contextOf(decl: Declaration): string[] {
  const context: string[] = []
  for (let node = decl.parent; node && node.type !== "root"; node = node.parent) {
    if (node.type === "rule") context.unshift(node.selector)
    if (node.type === "atrule") context.unshift(`@${node.name} ${node.params}`)
  }
  return context
}

/** The fallback of each `var(--name, fallback)` in a value, parentheses balanced. */
export function fallbacksOf(value: string, name: string): string[] {
  const found: string[] = []
  const opening = `var(--${name},`
  for (
    let start = value.indexOf(opening);
    start !== -1;
    start = value.indexOf(opening, start + 1)
  ) {
    let depth = 1
    let end = start + opening.length
    for (; end < value.length && depth > 0; end++) {
      if (value[end] === "(") depth++
      if (value[end] === ")") depth--
    }
    found.push(value.slice(start + opening.length, end - 1).trim())
  }
  return found
}
