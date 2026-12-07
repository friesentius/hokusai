/**
 * Which Hokusai elements read each component token, read from the registry's own sources. An
 * element reads a token when the class list its `className` prop joins names the token, or uses a
 * Tailwind utility whose theme variable is set from it, or when it hands its `className` to
 * another Hokusai component that reads it. Those are the elements where a `className` override
 * replaces the token, so refresh lists a token change's overrides on them only.
 */
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import { parse } from "@babel/parser"

import { componentTokens } from "../../tokens/schema.ts"

const UI_IMPORT = "@/components/ui/"

/** The utilities each Tailwind theme namespace makes from a theme variable's name. */
const UTILITIES: Record<string, string> = {
  radius: "rounded(?:-(?:t|r|b|l|s|e|tl|tr|br|bl|ss|se|es|ee))?",
  shadow: "shadow",
  container: "(?:max-|min-)?w",
  color:
    "(?:bg|text|border(?:-[trblxyse])?|ring|ring-offset|outline|fill|stroke|from|via|to|accent|caret|decoration|divide|placeholder|shadow)",
  spacing: "-?[a-z]+(?:-[trblxyse])?",
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

/** Whether a source names a custom property itself, not a longer one it is the start of. */
const names = (source: string, property: string) =>
  new RegExp(`${escape(property)}(?![\\w-])`).test(source)

/**
 * Whether a class list reads a custom property, as `var(--x)` or `(--x)` does. A class that sets
 * it, such as Table's `[--table-row-height:...]` for its density, hands a value down to the
 * parts that read it: a `className` on the setter does not replace the token there.
 */
const reads = (source: string, property: string) =>
  new RegExp(`${escape(property)}(?![\\w-])(?!\\s*:)`).test(source)

type Node = { type: string; start: number; end: number; [key: string]: any }

/** Every node under `node`, itself included. */
function* nodes(node: unknown): Generator<Node> {
  if (!node || typeof node !== "object") return
  if (Array.isArray(node)) {
    for (const each of node) yield* nodes(each)
    return
  }
  const current = node as Node
  if (typeof current.type !== "string") return
  yield current
  for (const [key, child] of Object.entries(current)) {
    if (key !== "loc" && child && typeof child === "object") yield* nodes(child)
  }
}

/** A ui module: its top-level declarations, what it imports from other ui modules, its exports. */
interface Module {
  source: string
  declarations: Map<string, Node>
  imports: Map<string, { module: string; name: string }>
  exports: string[]
}

function readModule(file: string): Module {
  const source = readFileSync(file, "utf8")
  const ast = parse(source, {
    sourceType: "module",
    plugins: file.endsWith(".tsx") ? ["jsx", "typescript"] : ["typescript"],
  })
  const declarations = new Map<string, Node>()
  const imports = new Map<string, { module: string; name: string }>()
  const exports: string[] = []
  for (const statement of ast.program.body as Node[]) {
    const declaration =
      statement.type === "ExportNamedDeclaration" ? statement.declaration : statement
    if (statement.type === "ImportDeclaration" && statement.source.value.startsWith(UI_IMPORT)) {
      for (const specifier of statement.specifiers) {
        if (specifier.type !== "ImportSpecifier") continue
        imports.set(specifier.local.name, {
          module: statement.source.value.slice(UI_IMPORT.length),
          name: specifier.imported.name ?? specifier.imported.value,
        })
      }
    }
    if (statement.type === "ExportNamedDeclaration" && !statement.declaration) {
      for (const specifier of statement.specifiers) exports.push(specifier.exported.name)
    }
    if (declaration?.type === "FunctionDeclaration" && declaration.id) {
      declarations.set(declaration.id.name, declaration)
      if (declaration !== statement) exports.push(declaration.id.name)
    }
    if (declaration?.type === "VariableDeclaration") {
      for (const declarator of declaration.declarations) {
        if (declarator.id.type !== "Identifier" || !declarator.init) continue
        declarations.set(declarator.id.name, declarator.init)
        if (declaration !== statement) exports.push(declarator.id.name)
      }
    }
  }
  return { source, declarations, imports, exports }
}

const isFunction = (node: Node | undefined) =>
  node?.type === "FunctionDeclaration" ||
  node?.type === "ArrowFunctionExpression" ||
  node?.type === "FunctionExpression"

/** The Hokusai elements that read each component token, by token, in the repository at `root`. */
export function tokenReaders(root: string): Record<string, string[]> {
  const registry = path.join(root, "registry/hokusai")
  const ui = path.join(registry, "ui")
  const files = readdirSync(ui)
  const stylesheets = [
    ...files.filter((file) => file.endsWith(".css")).map((file) => path.join(ui, file)),
    ...readdirSync(path.join(registry, "styles"))
      .filter((file) => file.endsWith(".css"))
      .map((file) => path.join(registry, "styles", file)),
  ].map((file) => readFileSync(file, "utf8"))

  /** Each utility a theme variable makes, with the component tokens the variable is set from. */
  const utilities: { pattern: RegExp; tokens: string[] }[] = []
  for (const css of stylesheets) {
    for (const [, namespace = "", name = "", value = ""] of css.matchAll(
      /--([a-z]+)-([a-z0-9-]+):([^;]*);/g,
    )) {
      const utility = UTILITIES[namespace]
      const tokens = componentTokens.filter((token) => names(value, `--${token}`))
      if (!utility || !tokens.length) continue
      utilities.push({
        pattern: new RegExp(`(?<![\\w-])${utility}-${escape(name)}(?![\\w-])`),
        tokens,
      })
    }
  }
  const tokensIn = (text: string) => {
    const out = new Set<string>()
    for (const token of componentTokens) if (reads(text, `--${token}`)) out.add(token)
    for (const { pattern, tokens } of utilities) {
      if (pattern.test(text)) for (const token of tokens) out.add(token)
    }
    return out
  }

  const modules = new Map<string, Module>()
  const moduleNamed = (name: string): Module | undefined => {
    const file = [`${name}.tsx`, `${name}.ts`].find((each) => files.includes(each))
    if (!file) return undefined
    if (!modules.has(name)) modules.set(name, readModule(path.join(ui, file)))
    return modules.get(name)
  }

  /** A declaration in a module, following an import from another ui module. */
  const resolve = (module: Module, name: string): { module: Module; node: Node } | undefined => {
    const node = module.declarations.get(name)
    if (node) return { module, node }
    const imported = module.imports.get(name)
    const from = imported && moduleNamed(imported.module)
    return from && imported ? resolve(from, imported.name) : undefined
  }

  /** The tokens an expression's classes read, following the names it uses to their values. */
  const expressionTokens = (
    module: Module,
    expression: Node,
    locals: Map<string, Node>,
    seen: Set<Node>,
  ): Set<string> => {
    const out = tokensIn(module.source.slice(expression.start, expression.end))
    for (const node of nodes(expression)) {
      if (node.type !== "Identifier") continue
      const local = locals.get(node.name)
      const target = local ? { module, node: local } : resolve(module, node.name)
      if (!target || seen.has(target.node) || isFunction(target.node)) continue
      seen.add(target.node)
      const targetLocals = target.module === module ? locals : new Map<string, Node>()
      for (const token of expressionTokens(target.module, target.node, targetLocals, seen)) {
        out.add(token)
      }
    }
    return out
  }

  /** Whether an expression carries the element's own `className`. */
  const carriesClassName = (
    expression: Node,
    locals: Map<string, Node>,
    seen = new Set<Node>(),
  ) => {
    for (const node of nodes(expression)) {
      if (node.type !== "Identifier") continue
      if (node.name === "className") return true
      const local = locals.get(node.name)
      if (local && !seen.has(local)) {
        seen.add(local)
        if (carriesClassName(local, locals, seen)) return true
      }
    }
    return false
  }

  const cache = new Map<Node, Set<string>>()
  /** The tokens an element reads where its `className` lands. */
  const elementTokens = (module: Module, name: string): Set<string> => {
    const target = resolve(module, name)
    if (!target || !isFunction(target.node)) return new Set()
    const { module: home, node: fn } = target
    const cached = cache.get(fn)
    if (cached) return cached
    const out = new Set<string>()
    cache.set(fn, out)
    const locals = new Map<string, Node>()
    for (const node of nodes(fn.body)) {
      if (node.type === "VariableDeclarator" && node.id.type === "Identifier" && node.init) {
        locals.set(node.id.name, node.init)
      }
    }
    const [param] = fn.params
    const forwards = new Set<string>()
    if (param?.type === "Identifier") forwards.add(param.name)
    if (
      param?.type === "ObjectPattern" &&
      !param.properties.some((each: Node) => each.key?.name === "className")
    ) {
      const rest = param.properties.find((each: Node) => each.type === "RestElement")
      if (rest?.argument.type === "Identifier") forwards.add(rest.argument.name)
    }
    for (const node of nodes(fn.body)) {
      if (
        node.type === "JSXOpeningElement" &&
        node.name.type === "JSXIdentifier" &&
        node.attributes.some(
          (each: Node) =>
            each.type === "JSXSpreadAttribute" &&
            each.argument.type === "Identifier" &&
            forwards.has(each.argument.name),
        )
      ) {
        for (const token of elementTokens(home, node.name.name)) out.add(token)
      }
      const value =
        node.type === "JSXOpeningElement"
          ? node.attributes.find(
              (each: Node) => each.type === "JSXAttribute" && each.name.name === "className",
            )?.value?.expression
          : node.type === "ObjectProperty" && (node.key.name ?? node.key.value) === "className"
            ? node.value
            : undefined
      if (!value || !carriesClassName(value, locals)) continue
      for (const token of expressionTokens(home, value, locals, new Set())) out.add(token)
      if (node.type === "JSXOpeningElement" && node.name.type === "JSXIdentifier") {
        for (const token of elementTokens(home, node.name.name)) out.add(token)
      }
    }
    return out
  }

  const readers: Record<string, string[]> = Object.fromEntries(
    componentTokens.map((token) => [token, []]),
  )
  for (const file of files.filter((each) => each.endsWith(".tsx")).toSorted()) {
    const module = moduleNamed(file.replace(/\.tsx$/, ""))
    if (!module) continue
    for (const element of module.exports.filter((each) => /^[A-Z]/.test(each))) {
      for (const token of elementTokens(module, element)) readers[token]?.push(element)
    }
  }
  return Object.fromEntries(
    Object.entries(readers).map(([token, elements]) => [token, elements.toSorted()]),
  )
}
