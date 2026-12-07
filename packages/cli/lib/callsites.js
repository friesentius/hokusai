/**
 * Finds where a project's source uses a Hokusai component with one of the catalogued project
 * default props, so `check` can flag a call site that restates or overrides a default and
 * `refresh` can say which call sites follow a change and which pin their own value.
 *
 * Only elements imported from the project's ui alias count: a `Button` from another library is
 * not Hokusai's. A prop given as a literal reports its value; one given as an expression is
 * reported as dynamic, since the value is only known at run time.
 */
import { parse } from "@babel/parser"

/**
 * @typedef {import("./config.js").Catalogue} Catalogue
 * @typedef {{
 *   component: string,
 *   prop: string,
 *   element: string,
 *   value: string | number | boolean | null,
 *   dynamic: boolean,
 *   line: number,
 *   column: number,
 * }} CallSite
 * @typedef {{
 *   element: string,
 *   className: string,
 *   line: number,
 *   column: number,
 * }} ClassNameSite
 */

/**
 * The catalogued props each JSX element takes, by the element's exported name.
 * @param {Catalogue} catalogue
 * @returns {Map<string, { component: string, prop: string }[]>}
 */
function propsByElement(catalogue) {
  /** @type {Map<string, { component: string, prop: string }[]>} */
  const out = new Map()
  for (const [component, entry] of Object.entries(catalogue.components)) {
    for (const [prop, spec] of Object.entries(entry.props)) {
      for (const element of spec.elements) {
        out.set(element, [...(out.get(element) ?? []), { component, prop }])
      }
    }
  }
  return out
}

/**
 * @param {any} node
 * @param {(node: any) => void} visit
 */
function walk(node, visit) {
  if (!node || typeof node.type !== "string") return
  visit(node)
  for (const key of Object.keys(node)) {
    if (key === "loc" || key === "start" || key === "end") continue
    const child = node[key]
    if (Array.isArray(child)) for (const each of child) walk(each, visit)
    else if (child && typeof child === "object") walk(child, visit)
  }
}

/**
 * The value of a JSX attribute when it is a literal, or undefined when it is an expression.
 * @param {any} value
 * @returns {{ value: string | number | boolean | null, dynamic: boolean }}
 */
function literalOf(value) {
  if (value === null || value === undefined) return { value: true, dynamic: false }
  if (value.type === "StringLiteral") return { value: value.value, dynamic: false }
  if (value.type === "JSXExpressionContainer") {
    const expression = value.expression
    if (expression.type === "StringLiteral" || expression.type === "NumericLiteral") {
      return { value: expression.value, dynamic: false }
    }
    if (expression.type === "TemplateLiteral" && expression.expressions.length === 0) {
      return { value: expression.quasis[0]?.value.cooked ?? "", dynamic: false }
    }
  }
  return { value: null, dynamic: true }
}

/**
 * Every use of a catalogued prop on a Hokusai component in one source file, and every
 * `className` given to a Hokusai component.
 * @param {string} source The file's text (TSX, JSX, TS or JS).
 * @param {Catalogue} catalogue
 * @param {{ uiAlias?: string, filename?: string }} [options] `uiAlias` is components.json's
 *   `aliases.ui`, `@/components/ui` by default.
 * @returns {{ props: CallSite[], classNames: ClassNameSite[] }}
 */
export function scanSource(source, catalogue, { uiAlias = "@/components/ui", filename } = {}) {
  const ast = parse(source, {
    sourceType: "module",
    sourceFilename: filename,
    plugins: ["jsx", "typescript"],
    errorRecovery: true,
  })
  const prefix = `${uiAlias.replace(/\/$/, "")}/`
  /** Local names bound to an export of a Hokusai ui module, mapped to the exported name. */
  /** @type {Map<string, string>} */
  const hokusai = new Map()
  for (const statement of ast.program.body) {
    if (statement.type !== "ImportDeclaration") continue
    if (!statement.source.value.startsWith(prefix)) continue
    for (const specifier of statement.specifiers) {
      if (specifier.type !== "ImportSpecifier") continue
      const imported =
        specifier.imported.type === "Identifier"
          ? specifier.imported.name
          : specifier.imported.value
      hokusai.set(specifier.local.name, imported)
    }
  }

  const byElement = propsByElement(catalogue)
  /** @type {CallSite[]} */
  const props = []
  /** @type {ClassNameSite[]} */
  const classNames = []
  walk(ast.program, (node) => {
    if (node.type !== "JSXOpeningElement" || node.name.type !== "JSXIdentifier") return
    const element = hokusai.get(node.name.name)
    if (!element) return
    const catalogued = byElement.get(element) ?? []
    for (const attribute of node.attributes) {
      if (attribute.type !== "JSXAttribute" || attribute.name.type !== "JSXIdentifier") continue
      const name = attribute.name.name
      const where = { line: attribute.loc.start.line, column: attribute.loc.start.column + 1 }
      if (name === "className") {
        const { value, dynamic } = literalOf(attribute.value)
        classNames.push({ element, className: dynamic ? "" : String(value), ...where })
        continue
      }
      for (const { component, prop } of catalogued) {
        if (prop !== name) continue
        props.push({ component, prop, element, ...literalOf(attribute.value), ...where })
      }
    }
  })
  return { props, classNames }
}
