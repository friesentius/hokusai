/**
 * A fresh Astro app with React and Tailwind v4, and the page the Astro install test builds: static
 * components Astro renders to HTML on the server, and islands it hydrates in the browser.
 */
import { readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import { assert, run } from "./e2e-support.ts"
import { NEXT_PAGE_TSX } from "./next-app.ts"

/**
 * Scaffolds a fresh Astro app as a user sets one up: create-astro's minimal template, then
 * `astro add react tailwind`, the `@/*` alias in tsconfig.json, and `astro check`'s packages.
 */
export async function scaffoldAstro(work: string, name: string): Promise<string> {
  await run(
    "npm",
    [
      "create",
      "astro@latest",
      name,
      "--",
      "--template",
      "minimal",
      "--install",
      "--no-git",
      "--skip-houston",
      "--yes",
    ],
    work,
  )
  const app = path.join(work, name)
  await run("npx", ["astro", "add", "react", "tailwind", "--yes"], app)
  await run("npm", ["install", "--save-dev", "@astrojs/check", "typescript"], app)
  const file = path.join(app, "tsconfig.json")
  const tsconfig = JSON.parse(readFileSync(file, "utf8"))
  tsconfig.compilerOptions = { ...tsconfig.compilerOptions, paths: { "@/*": ["./src/*"] } }
  writeFileSync(file, `${JSON.stringify(tsconfig, null, 2)}\n`)
  return app
}

/**
 * Every component the Next.js page renders, as one React component an Astro page hydrates as an
 * island: the same page, with an anchor for Next's Link. Compound components (a Dialog and its
 * parts) share React context, so they render inside one island rather than as islands of their
 * own in the .astro file.
 */
export const ASTRO_SHOWCASE_TSX = (() => {
  const source = NEXT_PAGE_TSX.replace('import Link from "next/link"\n\n', "")
    .replaceAll("<Link ", "<a ")
    .replaceAll("</Link>", "</a>")
    .replace("export default function Home()", "export function Showcase()")
  assert(!/next\/|<Link\b|function Home\b/.test(source), "the showcase is the Next.js page")
  return source
})()

/**
 * The page: Hokusai's stylesheet, a Button and a Badge rendered as static HTML (no client
 * directive), a Switch hydrated as an island of its own, and every component in the showcase
 * island.
 */
export const ASTRO_PAGE = `---
import "../styles/global.css"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Showcase } from "@/components/showcase"
---

<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Hokusai Astro install check</title>
  </head>
  <body>
    <Button data-check="static-button">Rendered on the server</Button>
    <Badge data-check="static-badge">Static</Badge>
    <Switch client:load aria-label="Notify me" />
    <Showcase client:load />
  </body>
</html>
`
