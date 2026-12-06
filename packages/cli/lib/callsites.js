/**
 * Finds where a project's source uses a Hokusai component, and which of the catalogued project
 * default props it passes, so `check` can flag a call site that restates or overrides a default
 * and `refresh` can say which call sites follow a change and which pin their own value.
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
 * @typedef {{
 *   element: string,
 *   props: string[],
 *   given: Record<string, CallSite>,
 *   spread: boolean,
 *   line: number,
 *   column: number,
 * }} ElementSite An element: the props it names, the catalogued ones among them by name, and
 *   whether a spread may pass others.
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
 * The parser plugins a file's extension calls for. A `.ts` file is never JSX, which is what lets
 * it hold a type assertion such as `<T>(x: T) => x`; a `.js` file may be.
 * @param {string | undefined} filename
 * @returns {import("@babel/parser").ParserPlugin[]}
 */
function pluginsFor(filename) {
  if (/\.[mc]?ts$/.test(filename ?? "")) return ["typescript"]
  if (/\.[mc]?jsx?$/.test(filename ?? "")) return ["jsx"]
  return ["jsx", "typescript"]
}

/**
 * Every Hokusai element in one source file, every use of a catalogued prop on one, and every
 * `className` given to one.
 * @param {string} source The file's text (TSX, JSX, TS or JS, as the filename's extension says;
 *   TSX without one).
 * @param {Catalogue} catalogue
 * @param {{ uiAlias?: string, filename?: string }} [options] `uiAlias` is components.json's
 *   `aliases.ui`, `@/components/ui` by default.
 * @returns {{ elements: ElementSite[], props: CallSite[], classNames: ClassNameSite[] }}
 * @throws {SyntaxError} When the file cannot be parsed.
 */
export function scanSource(source, catalogue, { uiAlias = "@/components/ui", filename } = {}) {
  const ast = parse(source, {
    sourceType: "module",
    sourceFilename: filename,
    plugins: pluginsFor(filename),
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
  /** @type {ElementSite[]} */
  const elements = []
  walk(ast.program, (node) => {
    if (node.type !== "JSXOpeningElement" || node.name.type !== "JSXIdentifier") return
    const element = hokusai.get(node.name.name)
    if (!element) return
    const catalogued = byElement.get(element) ?? []
    /** @type {ElementSite} */
    const site = {
      element,
      props: [],
      given: {},
      spread: false,
      line: node.loc.start.line,
      column: node.loc.start.column + 1,
    }
    elements.push(site)
    for (const attribute of node.attributes) {
      if (attribute.type === "JSXSpreadAttribute") site.spread = true
      if (attribute.type !== "JSXAttribute" || attribute.name.type !== "JSXIdentifier") continue
      site.props.push(attribute.name.name)
      const name = attribute.name.name
      const where = { line: attribute.loc.start.line, column: attribute.loc.start.column + 1 }
      if (name === "className") {
        const { value, dynamic } = literalOf(attribute.value)
        classNames.push({ element, className: dynamic ? "" : String(value), ...where })
        continue
      }
      for (const { component, prop } of catalogued) {
        if (prop !== name) continue
        const given = { component, prop, element, ...literalOf(attribute.value), ...where }
        props.push(given)
        site.given[prop] = given
      }
    }
  })
  return { elements, props, classNames }
}
