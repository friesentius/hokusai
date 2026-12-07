// @vitest-environment node
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

import { scanSource } from "../packages/cli/lib/callsites.js"
import { buildCatalogue } from "../registry/catalogue.ts"
import { sourceItems } from "../registry/items.ts"

const catalogue = buildCatalogue()
const root = path.resolve(import.meta.dirname, "..")

describe("the call-site scan", () => {
  it("finds catalogued props on Hokusai components, with literal or dynamic values", () => {
    const source = `
      import { Button as Action } from "@/components/ui/button"
      import { TooltipProvider } from "@/components/ui/tooltip"
      import { Tabs, TabsList } from "@/components/ui/tabs"

      export function Toolbar({ dense }: { dense: boolean }) {
        return (
          <TooltipProvider delay={200}>
            <Action size="sm" variant="outline">Proof</Action>
            <Action size={dense ? "sm" : "lg"}>Print</Action>
            <Tabs defaultValue="run"><TabsList variant={\`line\`} /></Tabs>
          </TooltipProvider>
        )
      }
    `
    const { props } = scanSource(source, catalogue, { filename: "toolbar.tsx" })
    expect(
      props.map(({ component, prop, value, dynamic, line }) => [
        component,
        prop,
        value,
        dynamic,
        line,
      ]),
    ).toEqual([
      ["tooltip", "delay", 200, false, 8],
      ["button", "size", "sm", false, 9],
      ["button", "size", null, true, 10],
      ["tabs", "variant", "line", false, 11],
    ])
  })

  it("reads a .ts file as TypeScript, where <T> is a type and not an element", () => {
    const source = `import { buttonVariants } from "@/components/ui/button"
export const id = <T>(value: T) => value
export const label = <string>"Save"
export const classes = buttonVariants({ size: "sm" })
`
    expect(scanSource(source, catalogue, { filename: "helpers.ts" })).toEqual({
      elements: [],
      props: [],
      classNames: [],
    })
    // The same text as TSX is not valid: the extension decides.
    expect(() => scanSource(source, catalogue, { filename: "helpers.tsx" })).toThrow(SyntaxError)
  })

  it("ignores elements that are not Hokusai's, and props that are not catalogued", () => {
    const source = `
      import { Button } from "some-other-kit"
      import { Badge } from "@/components/ui/badge"
      const a = <Button size="lg" />
      const b = <Badge variant="success">Shipped</Badge>
    `
    const { props } = scanSource(source, catalogue)
    // Badge's variant is catalogued; that a status variant is a semantic choice is check's call.
    expect(props.map(({ element, prop, value }) => [element, prop, value])).toEqual([
      ["Badge", "variant", "success"],
    ])
  })

  it("reads the project's own ui alias, and lists className on Hokusai components", () => {
    const source = `
      import { Card } from "~/ui/card"
      import { Button } from "@/components/ui/button"
      const a = <Card size="sm" className="rounded-none shadow-lg">Proof</Card>
      const b = <Button className={cn("h-12")}>Print</Button>
    `
    const { props, classNames } = scanSource(source, catalogue, { uiAlias: "~/ui" })
    expect(props.map(({ element, prop, value }) => [element, prop, value])).toEqual([
      ["Card", "size", "sm"],
    ])
    expect(classNames.map(({ element, className }) => [element, className])).toEqual([
      ["Card", "rounded-none shadow-lg"],
    ])
  })
})

describe("the blocks", () => {
  const files = sourceItems
    .filter((item) => item.type === "registry:block")
    .flatMap((item) => item.files.map((file) => file.path))
    .filter((file) => /\.[jt]sx$/.test(file))

  /**
   * Values a block pins on purpose although they equal the stock default, so they stay put when a
   * project changes the default: each with its reason.
   */
  const pinned = new Map([
    [
      "registry/hokusai/blocks/site-header.tsx SheetContent side",
      "the menu slides in from the edge its trigger sits on",
    ],
  ])

  it("never restate a project default, so a project's defaults reach them", () => {
    const restated = files.flatMap((file) =>
      scanSource(readFileSync(path.join(root, file), "utf8"), catalogue, { filename: file })
        .props.filter(
          (site) =>
            !site.dynamic &&
            catalogue.components[site.component]?.props[site.prop]?.stock === site.value &&
            !pinned.has(`${file} ${site.element} ${site.prop}`),
        )
        .map((site) => `${file}:${site.line} ${site.element} ${site.prop}=${String(site.value)}`),
    )
    expect(files.length).toBeGreaterThan(10)
    expect(restated).toEqual([])
  })
})
