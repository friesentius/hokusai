/**
 * What the install engine changes in a component's source on its way into a project: its import
 * aliases, rewritten to the project's, and outside a React Server Components app its
 * "use client" directive, dropped from every file the same way. Nothing else: the file is
 * Hokusai's, byte for byte, so a later update can tell the person's changes from Hokusai's.
 */
import { parse } from "@babel/parser"

/**
 * @typedef {{ components: string, ui: string, lib: string, utils: string, hooks: string }} Aliases
 */

/** The aliases Hokusai's sources are written with, and that a default project uses. */
export const DEFAULT_ALIASES = Object.freeze({
  components: "@/components",
  ui: "@/components/ui",
  lib: "@/lib",
  utils: "@/lib/utils",
  hooks: "@/hooks",
})

/**
 * The project's form of an import the source writes with Hokusai's own aliases. The most
 * specific alias wins: `@/lib/utils` before `@/lib`, `@/components/ui` before `@/components`.
 * @param {string} specifier
 * @param {Aliases} aliases
 */
export function rewriteSpecifier(specifier, aliases) {
  if (specifier === "@/lib/utils") return aliases.utils
  /** @type {[string, string][]} */
  const prefixes = [
    ["@/components/ui", aliases.ui],
    ["@/components", aliases.components],
    ["@/hooks", aliases.hooks],
    ["@/lib", aliases.lib],
  ]
  for (const [from, to] of prefixes) {
    if (specifier === from || specifier.startsWith(`${from}/`))
      return to + specifier.slice(from.length)
  }
  return specifier
}

/**
 * The module specifiers of a source file: static imports and exports, `import()` calls and
 * `import("...")` types, with their offsets.
 * @param {string} code
 * @param {string} filename
 */
function specifiers(code, filename) {
  const ast = parse(code, {
    sourceType: "module",
    errorRecovery: true,
    plugins: /\.tsx?$/.test(filename)
      ? ["typescript", ...(filename.endsWith(".tsx") ? /** @type {const} */ (["jsx"]) : [])]
      : ["jsx"],
  })
  /** @type {{ start: number, end: number, value: string }[]} */
  const found = []
  /** @param {any} node */
  const literal = (node) => {
    if (node?.type === "StringLiteral" && node.start != null && node.end != null) {
      found.push({ start: node.start, end: node.end, value: node.value })
    }
  }
  /** @param {any} node */
  const visit = (node) => {
    if (!node || typeof node.type !== "string") return
    if (
      node.type === "ImportDeclaration" ||
      node.type === "ExportAllDeclaration" ||
      node.type === "ExportNamedDeclaration"
    ) {
      literal(node.source)
    } else if (node.type === "CallExpression" && node.callee?.type === "Import") {
      literal(node.arguments?.[0])
    } else if (node.type === "ImportExpression") {
      literal(node.source)
    } else if (node.type === "TSImportType") {
      literal(node.argument?.type === "TSLiteralType" ? node.argument.literal : node.argument)
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === "loc" || key === "start" || key === "end" || key === "extra") continue
      if (Array.isArray(value)) for (const child of value) visit(child)
      else if (value && typeof value === "object") visit(value)
    }
  }
  visit(ast.program)
  return { ast, found }
}

/**
 * A source file as it is written into a project.
 * @param {string} code
 * @param {{ filename: string, aliases: Aliases, rsc: boolean }} options
 */
export function transformSource(code, { filename, aliases, rsc }) {
  if (!/\.[cm]?[jt]sx?$/.test(filename)) return code
  const { ast, found } = specifiers(code, filename)
  let out = code
  for (const { start, end, value } of found.toSorted((a, b) => b.start - a.start)) {
    const rewritten = rewriteSpecifier(value, aliases)
    if (rewritten === value) continue
    const quote = code[start] ?? '"'
    out = `${out.slice(0, start)}${quote}${rewritten}${quote}${out.slice(end)}`
  }
  if (!rsc) {
    const directive = ast.program.directives?.[0]
    if (directive?.value.value === "use client" && directive.start === 0 && directive.end != null) {
      // The directive, its line break and the blank line after it: the file then starts at its
      // first import, as it does in every Hokusai source without the directive.
      out = out.slice(directive.end).replace(/^;?[ \t]*\r?\n(?:[ \t]*\r?\n)?/, "")
    }
  }
  return out
}
