/**
 * Which Hokusai elements read each component token, read from the registry's own sources: a ui
 * module reads a token when its component, its stylesheet or a variants helper it imports names
 * the token, or uses a Tailwind utility whose theme variable is set from it. Refresh lists a
 * token change's `className` overrides on these elements only.
 */
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import { componentTokens } from "../tokens/schema.ts"

const REGISTRY = path.resolve(import.meta.dirname, "hokusai")
const UI = path.join(REGISTRY, "ui")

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

/** The capitalised names a ui module exports: its elements. */
function elementsOf(source: string): string[] {
  const out: string[] = []
  for (const [, list = ""] of source.matchAll(/^export\s*\{([^}]*)\}/gm)) {
    for (const entry of list.split(",")) {
      const name = entry.trim()
      if (/^[A-Z]\w*$/.test(name)) out.push(name)
    }
  }
  for (const [, name = ""] of source.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm)) {
    out.push(name)
  }
  return out
}

/** The Hokusai elements that read each component token, by token. */
export function tokenReaders(): Record<string, string[]> {
  const read = (file: string) => readFileSync(path.join(UI, file), "utf8")
  const files = readdirSync(UI)
  const stylesheets = [
    ...files.filter((file) => file.endsWith(".css")).map(read),
    ...readdirSync(path.join(REGISTRY, "styles"))
      .filter((file) => file.endsWith(".css"))
      .map((file) => readFileSync(path.join(REGISTRY, "styles", file), "utf8")),
  ]

  /** Each utility pattern a theme variable makes, with the component tokens it is set from. */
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

  const readers: Record<string, Set<string>> = Object.fromEntries(
    componentTokens.map((token) => [token, new Set<string>()]),
  )
  for (const file of files.filter((each) => each.endsWith(".tsx"))) {
    const base = file.replace(/\.tsx$/, "")
    const source = read(file)
    const helpers = [...source.matchAll(/import \{([^}]*)\} from "@\/components\/ui\/([\w-]+)"/g)]
      .filter(([, imported = ""]) => /\w+Variants\b/.test(imported))
      .map(([, , module = ""]) => module)
    const sources = [base, ...helpers].flatMap((module) =>
      [`${module}.tsx`, `${module}.ts`, `${module}.css`]
        .filter((each) => files.includes(each))
        .map(read),
    )
    const reads = new Set<string>()
    for (const text of sources) {
      for (const token of componentTokens) if (names(text, `--${token}`)) reads.add(token)
      for (const { pattern, tokens } of utilities) {
        if (pattern.test(text)) for (const token of tokens) reads.add(token)
      }
    }
    for (const token of reads) {
      for (const element of elementsOf(source)) readers[token]?.add(element)
    }
  }
  return Object.fromEntries(
    Object.entries(readers).map(([token, elements]) => [token, [...elements].toSorted()]),
  )
}
