import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

import { catalogue, latest } from "../apps/showcase/src/preview/catalogue.ts"
import { hrefOf, parseRoute, type Route } from "../apps/showcase/src/routes.ts"
import { sourceItems } from "../registry/items.ts"

const root = path.resolve(import.meta.dirname, "..")

describe("showcase pages", () => {
  it.each<[string, Route]>([
    ["", { page: "overview" }],
    ["#/", { page: "overview" }],
    ["#/components", { page: "components" }],
    ["#/components/toggle-group", { page: "component", slug: "toggle-group" }],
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

  it("lists the newest batch on the New page", () => {
    expect(latest.map((entry) => entry.slug)).toEqual([
      "separator",
      "aspect-ratio",
      "breadcrumb",
      "context-menu",
      "hover-card",
      "menubar",
      "navigation-menu",
      "one-time-code-input",
      "drawer",
      "calendar",
      "date-picker",
      "command-palette",
      "sidebar",
      "pagination",
      "collapsible",
      "empty-state",
      "scroll-area",
      "resizable",
      "carousel",
      "spinner",
      "kbd",
    ])
  })

  it("imports every component's own stylesheet into the showcase, so its tokens are live in the preview", () => {
    const indexCss = readFileSync(path.join(root, "apps/showcase/src/index.css"), "utf8")
    for (const item of sourceItems) {
      if (!item.css) continue
      const importLine = `@import "../../../${item.css}";`
      expect(indexCss, `${item.name}'s stylesheet (${item.css})`).toContain(importLine)
    }
  })
})
