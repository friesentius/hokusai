import { readFileSync } from "node:fs"
import path from "node:path"
import { compile } from "@tailwindcss/node"
import { Scanner } from "@tailwindcss/oxide"
import { parse } from "postcss"
import { describe, expect, it } from "vitest"

import { categories, patterns } from "../apps/showcase/src/patterns/catalogue.tsx"
import { frameHref } from "../apps/showcase/src/patterns/frame-protocol.ts"
import { catalogue, latest } from "../apps/showcase/src/preview/catalogue.ts"
import { hrefOf, parseRoute, type Route } from "../apps/showcase/src/routes.ts"
import { sourceItems } from "../registry/items.ts"

const root = path.resolve(import.meta.dirname, "..")

/** A CSS value with its whitespace dropped, so formatting never decides a match. */
const squash = (value: string) => value.replace(/\s+/g, "")

describe("showcase pages", () => {
  it.each<[string, Route]>([
    ["", { page: "overview" }],
    ["#/", { page: "overview" }],
    ["#/components", { page: "components" }],
    ["#/components/toggle-group", { page: "component", slug: "toggle-group" }],
    ["#/patterns", { page: "patterns" }],
    ["#/patterns/sign-in", { page: "pattern", slug: "sign-in" }],
    ["#/new", { page: "new" }],
    ["#/foundations", { page: "foundations" }],
    ["#/nowhere", { page: "overview" }],
  ])("reads %j as a page and links back to it", (hash, route) => {
    expect(parseRoute(hash)).toEqual(route)
    expect(parseRoute(hrefOf(route))).toEqual(route)
  })

  it("shows every registry component on its own page, tagged with its batch", () => {
    const components = sourceItems
      .filter((item) => item.type === "registry:ui")
      .map((item) => item.name)
    expect(catalogue.map((entry) => entry.slug).toSorted()).toEqual(components.toSorted())
    expect(new Set(catalogue.map((entry) => entry.slug)).size).toBe(catalogue.length)
  })

  it("shows every pattern block on the Patterns page, in a category it lists", () => {
    const blocks = sourceItems.filter((item) => item.type === "registry:block" && item.categories)
    expect(patterns.map((pattern) => pattern.id).toSorted()).toEqual(
      blocks.map((item) => item.name).toSorted(),
    )
    const listed = new Set<string>(categories.map((category) => category.id))
    for (const block of blocks) expect(listed, block.name).toContain(block.categories?.[0])
  })

  it("gives each pattern state its own address, for frames and screenshots", () => {
    expect(frameHref({ id: "sign-in", state: "error", preset: "ember", mode: "dark" })).toBe(
      "./?pattern=sign-in&state=error&preset=ember&mode=dark",
    )
    for (const pattern of patterns) {
      const states = pattern.states?.map((state) => state.id) ?? []
      expect(new Set(states).size, pattern.id).toBe(states.length)
    }
  })

  it("lists the newest batch on the New page", () => {
    expect(latest.map((entry) => entry.slug)).toEqual([
      "alert",
      "input-group",
      "stepper",
      "chip",
      "file-drop-zone",
      "sortable-list",
      "composer",
      "chart",
    ])
  })

  it("compiles every component's keyframes and theme tokens into the showcase's stylesheet", async () => {
    const entry = path.join(root, "apps/showcase/src/index.css")
    const compiler = await compile(readFileSync(entry, "utf8"), {
      base: path.dirname(entry),
      onDependency: () => {},
    })
    const scanner = new Scanner({
      sources: sourceItems.flatMap((item) =>
        item.files.map((file) => ({ base: root, pattern: file.path, negated: false })),
      ),
    })
    const compiled = parse(compiler.build(scanner.scan()))
    const keyframes = new Set<string>()
    const values = new Set<string>()
    compiled.walkAtRules("keyframes", (rule) => void keyframes.add(rule.params))
    compiled.walkDecls((decl) => void values.add(squash(decl.value)))
    for (const item of sourceItems) {
      if (!item.css) continue
      const own = parse(readFileSync(path.join(root, item.css), "utf8"))
      own.walkAtRules("keyframes", (rule) => {
        expect(keyframes, `${item.name}: @keyframes ${rule.params}`).toContain(rule.params)
      })
      own.walkAtRules("theme", (theme) =>
        theme.each((node) => {
          if (node.type !== "decl") return
          expect(values, `${item.name}: ${node.prop}`).toContain(squash(node.value))
        }),
      )
    }
  })
})
