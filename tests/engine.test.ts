// @vitest-environment node
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

import { afterAll, describe, expect, it, vi } from "vitest"

import { main } from "../packages/cli/lib/cli.js"
import {
  applyLeaves,
  cssDifferences,
  installCss,
  mergeCss,
  policyFor,
  removeCss,
} from "../packages/cli/lib/engine/css.js"
import { merge3, unifiedDiff } from "../packages/cli/lib/engine/diff.js"
import {
  addItems,
  describeInstall,
  migrateProject,
  removeItems,
  setUp,
  updateProject,
  verifyProject,
} from "../packages/cli/lib/engine/install.js"
import { readLock } from "../packages/cli/lib/engine/project.js"
import { sha } from "../packages/cli/lib/engine/registry.js"
import { cssOf, fromShadcnIndex, fromShadcnItem } from "../packages/cli/lib/engine/shadcn-format.js"
import { transformSource } from "../packages/cli/lib/engine/transform.js"
import { lowestVersion, meets, olderMajor } from "../packages/cli/lib/engine/versions.js"
import { VERSION } from "../registry/release.ts"
import { buildAll } from "../scripts/lib/build.ts"

const root = path.resolve(import.meta.dirname, "..")
const dirs: string[] = []
afterAll(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true })
})
const temp = (name: string) => {
  const dir = mkdtempSync(path.join(tmpdir(), `hokusai-engine-${name}-`))
  dirs.push(dir)
  return dir
}

/** This checkout's registry on disk, in Hokusai's format. */
const registryDir = temp("registry")
for (const [file, content] of buildAll({ root })) {
  if (!file.startsWith("public/")) continue
  const target = path.join(registryDir, file.slice("public/".length))
  mkdirSync(path.dirname(target), { recursive: true })
  writeFileSync(target, content)
}
const H = path.join(registryDir, "h")

/** The versions Hokusai is built and tested on, which its items pin. */
const tested: Record<string, string> = JSON.parse(
  readFileSync(path.join(root, "package.json"), "utf8"),
).dependencies

/**
 * A fresh Vite app as `npm create vite` and the Tailwind setup leave it, with the given files
 * changed (null deletes one).
 */
function viteApp(change: Record<string, string | null> = {}) {
  const dir = temp("app")
  const files: Record<string, string | null> = {
    "package.json": JSON.stringify({ name: "app", dependencies: { react: "^19.0.0" } }),
    "tsconfig.json": JSON.stringify({ files: [], references: [{ path: "./tsconfig.app.json" }] }),
    "tsconfig.app.json": JSON.stringify({ compilerOptions: { paths: { "@/*": ["./src/*"] } } }),
    "src/index.css": '@import "tailwindcss";\n',
    "src/App.tsx": "export function App() {\n  return null\n}\n",
    ...change,
  }
  for (const [file, content] of Object.entries(files)) {
    if (content === null) continue
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
    writeFileSync(path.join(dir, file), content)
  }
  return dir
}

const quiet = { log: () => {}, install: false }

/** A fresh Vite app, changed as given, with Hokusai set up. */
async function viteAppWithHokusai(change: Record<string, string | null> = {}) {
  const dir = viteApp(change)
  await setUp(dir, { registry: H, base: "hokusai" }, quiet)
  return dir
}
const read = (dir: string, file: string) => readFileSync(path.join(dir, file), "utf8")

/** Hokusai v0.2.0 as the shadcn CLI installed it in a Vite app, and the registry it came from. */
const shadcnFixture = JSON.parse(
  readFileSync(path.join(root, "tests/fixtures/shadcn-v0.2.0-vite.json"), "utf8"),
) as { registry: Record<string, string>; project: Record<string, string> }

/**
 * A project the shadcn CLI set Hokusai v0.2.0 up in and added the button to, its components.json
 * pointed at the v0.2.0 shadcn registry on disk.
 */
function shadcnInstall(): string {
  const registry = path.join(temp("shadcn-registry"), "r")
  const dir = temp("shadcn-project")
  for (const [where, files] of [
    [registry, shadcnFixture.registry],
    [dir, shadcnFixture.project],
  ] as const) {
    for (const [file, content] of Object.entries(files)) {
      mkdirSync(path.dirname(path.join(where, file)), { recursive: true })
      writeFileSync(path.join(where, file), content)
    }
  }
  const componentsJson = JSON.parse(read(dir, "components.json"))
  componentsJson.registries["@hokusai"] = `${registry}/{name}.json`
  writeFileSync(path.join(dir, "components.json"), JSON.stringify(componentsJson))
  return dir
}

/** The v0.2.0 shadcn install with shadcn declared, as `npx shadcn init` leaves package.json. */
function shadcnInstallDeclared(): string {
  const dir = shadcnInstall()
  const pkg = JSON.parse(read(dir, "package.json"))
  pkg.devDependencies = { ...pkg.devDependencies, shadcn: "^4.23.1" }
  writeFileSync(path.join(dir, "package.json"), JSON.stringify(pkg, null, 2))
  return dir
}

describe("the stylesheet merge", () => {
  const sheet = `@import "tailwindcss";

/* The person's own comment stays. */
@theme inline {
  --color-brand: var(--brand);
}

:root {
  --brand: red;
}
`

  it("adds what is missing and keeps every untouched node's text", () => {
    const { css, added } = installCss(
      sheet,
      `@import "@fontsource-variable/geist";\n@theme inline {\n  --radius-button: var(--button-radius);\n}\n`,
      policyFor("component"),
    )
    expect(added).toEqual([
      '@import "@fontsource-variable/geist"',
      "@theme inline > --radius-button",
    ])
    expect(css).toContain('@import "tailwindcss";\n@import "@fontsource-variable/geist";')
    expect(css).toContain("/* The person's own comment stays. */")
    expect(css).toContain(
      "  --color-brand: var(--brand);\n  --radius-button: var(--button-radius);\n}",
    )
  })

  it("keeps a component's theme value the person set, and a preset replaces it", () => {
    const fragment =
      "@theme inline {\n  --color-brand: var(--other);\n}\n:root {\n  --brand: blue;\n}\n"
    const component = installCss(sheet, fragment, policyFor("component"))
    expect(component.kept).toEqual(["@theme inline > --color-brand"])
    expect(component.css).toContain("--brand: blue;")
    const theme = installCss(sheet, fragment, policyFor("theme"))
    expect(theme.css).toContain("--color-brand: var(--other);")
  })

  it("changes nothing the second time", () => {
    const fragment = "@utility x {\n  color: red;\n  &:hover {\n    color: blue;\n  }\n}\n"
    const once = installCss(sheet, fragment, policyFor("component")).css
    expect(installCss(once, fragment, policyFor("component")).css).toBe(once)
  })

  it("merges an update value by value, keeping the person's", () => {
    const base = ":root {\n  --a: 1;\n  --b: 1;\n  --c: 1;\n}\n"
    const theirs = ":root {\n  --a: 2;\n  --b: 2;\n  --d: 2;\n}\n"
    const ours = ":root {\n  --a: 1;\n  --b: 9;\n  --c: 1;\n}\n"
    const merged = mergeCss(ours, base, theirs)
    expect(merged.css).toContain("--a: 2;")
    expect(merged.css).toContain("--b: 9;")
    expect(merged.css).not.toContain("--c:")
    expect(merged.css).toContain("--d: 2;")
    expect(merged.conflicts).toEqual([{ id: ":root > --b", ours: "9", base: "1", theirs: "2" }])
  })

  it("removes only the values no other item shares and the person never changed", () => {
    const css = ":root {\n  --a: 1;\n  --b: 9;\n  --shared: 1;\n}\n"
    const result = removeCss(css, ":root {\n  --a: 1;\n  --b: 1;\n  --shared: 1;\n}\n", [
      ":root {\n  --shared: 1;\n}\n",
    ])
    expect(result.removed).toEqual([":root > --a"])
    expect(result.kept).toEqual([":root > --b"])
    expect(applyLeaves(result.css, [])).toBe(":root {\n  --b: 9;\n  --shared: 1;\n}\n")
  })

  it("compares meaning, not formatting", () => {
    expect(cssDifferences(":root{--a:1}", ":root {\n    --a: 1;\n}\n")).toEqual({
      onlyA: [],
      onlyB: [],
      changed: [],
    })
  })

  it("reads a shadcn item's CSS objects as the CSS the shadcn CLI writes", () => {
    const css = cssOf({
      name: "x",
      type: "registry:ui",
      cssVars: { theme: { "radius-x": "1px" }, light: { brand: "red" } },
      css: { '@import "a"': {}, "@keyframes spin": { to: { rotate: "1turn" } } },
    })
    expect(css).toBe(
      '@import "a";\n\n@theme inline {\n  --radius-x: 1px;\n  @keyframes spin {\n    to {\n      rotate: 1turn;\n    }\n  }\n}\n\n:root {\n  --brand: red;\n}\n',
    )
  })
})

describe("the three-way file merge", () => {
  const base = "a\nb\nc\nd\ne\n"
  it("keeps both sides' changes to different lines", () => {
    expect(merge3(base, "a\nB\nc\nd\ne\n", "a\nb\nc\nD\ne\n")).toEqual({
      text: "a\nB\nc\nD\ne\n",
      conflicts: 0,
    })
  })

  it("marks both sides' different changes to the same line", () => {
    const { text, conflicts } = merge3(base, "a\nX\nc\nd\ne\n", "a\nY\nc\nd\ne\n")
    expect(conflicts).toBe(1)
    expect(text).toContain("<<<<<<< yours\nX\n||||||| base\nb\n=======\nY\n>>>>>>> hokusai\n")
  })

  it("shows a change as a unified diff", () => {
    expect(unifiedDiff("a\nb\n", "a\nc\n", "f.ts")).toBe(
      "--- a/f.ts\n+++ b/f.ts\n@@ -1,2 +1,2 @@\n a\n-b\n+c\n",
    )
  })
})

describe("the source transform", () => {
  const source = `"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
export { useThing } from "@/hooks/use-thing"
const lazy = () => import("@/components/blocks/x")
const label = "@/lib/utils is just text"
`
  const aliases = {
    components: "~/c",
    ui: "~/ui",
    lib: "~/l",
    utils: "~/l/cn",
    hooks: "~/h",
  }

  it("rewrites imports to the project's aliases and nothing else", () => {
    const out = transformSource(source, { filename: "x.tsx", aliases, rsc: true })
    expect(out).toContain('import { cn } from "~/l/cn"')
    expect(out).toContain('import { Button } from "~/ui/button"')
    expect(out).toContain('export { useThing } from "~/h/use-thing"')
    expect(out).toContain('import("~/c/blocks/x")')
    expect(out).toContain('"@/lib/utils is just text"')
    expect(out.startsWith('"use client"\n\nimport')).toBe(true)
  })

  it("drops the use client directive from every file outside a server components app", () => {
    const out = transformSource(source, { filename: "x.tsx", aliases, rsc: false })
    expect(out.startsWith('import * as React from "react"')).toBe(true)
  })
})

describe("package versions", () => {
  it("reads the lowest version a range allows, and nothing from what is no version", () => {
    expect(lowestVersion("3.10.1")).toEqual([3, 10, 1])
    expect(lowestVersion("^2.10.3")).toEqual([2, 10, 3])
    expect(lowestVersion("~1.2")).toEqual([1, 2, 0])
    expect(lowestVersion(">=4")).toEqual([4, 0, 0])
    expect(lowestVersion("1.x")).toEqual([1, 0, 0])
    expect(lowestVersion("19.0.0-rc.1")).toEqual([19, 0, 0])
    for (const range of ["*", "latest", "workspace:*", "file:../x", "^1 || ^2", ""])
      expect(lowestVersion(range), range).toBeUndefined()
  })

  it("meets a pinned version with any later one of the same major, as a caret range does", () => {
    expect(meets([3, 10, 1], [3, 10, 1])).toBe(true)
    expect(meets([3, 11, 0], [3, 10, 1])).toBe(true)
    expect(meets([3, 10, 0], [3, 10, 1])).toBe(false)
    expect(meets([2, 15, 4], [3, 10, 1])).toBe(false)
    expect(meets([4, 0, 0], [3, 10, 1])).toBe(false)
    expect(meets([0, 7, 9], [0, 7, 1])).toBe(true)
    expect(meets([0, 8, 0], [0, 7, 1])).toBe(false)
  })

  it("reads an earlier major as a caret range does: under 1.0.0 the minor, under 0.1.0 the patch", () => {
    expect(olderMajor([2, 15, 4], [3, 10, 1])).toBe(true)
    expect(olderMajor([3, 0, 0], [3, 10, 1])).toBe(false)
    expect(olderMajor([4, 0, 0], [3, 10, 1])).toBe(false)
    expect(olderMajor([0, 6, 9], [0, 7, 1])).toBe(true)
    expect(olderMajor([0, 7, 0], [0, 7, 1])).toBe(false)
    expect(olderMajor([1, 0, 0], [0, 7, 1])).toBe(false)
    expect(olderMajor([0, 0, 2], [0, 0, 3])).toBe(true)
  })
})

describe("the install engine", () => {
  it("sets up a fresh app, adds items and changes nothing when run again", async () => {
    const dir = viteApp()
    const init = await setUp(dir, { registry: H, base: "hokusai" }, quiet)
    expect(init.created.toSorted()).toEqual(["src/lib/hokusai-defaults.ts", "src/lib/utils.ts"])
    expect(init.packages).toContain(
      `@fontsource-variable/geist@${tested["@fontsource-variable/geist"]}`,
    )
    expect(read(dir, "src/index.css")).toContain("@custom-variant dark (&:is(.dark *));")
    const lock = readLock(dir)
    expect(lock?.items).toEqual({ hokusai: { requested: true }, utils: { requested: false } })

    const added = await addItems(dir, ["button", "progress"], quiet)
    expect(added.created.toSorted()).toEqual([
      "src/components/ui/button.tsx",
      "src/components/ui/progress.tsx",
      // Button's loading state brings the Spinner with it.
      "src/components/ui/spinner.tsx",
    ])
    expect(read(dir, "src/index.css")).toContain("@keyframes hokusai-progress-sweep")
    const css = read(dir, "src/index.css")

    const again = await addItems(dir, ["button", "progress"], quiet)
    expect(again.created).toEqual([])
    expect(again.replaced).toEqual([])
    expect(again.cssChanged).toBe(false)
    expect(read(dir, "src/index.css")).toBe(css)
    expect(await setUp(dir, { registry: H, base: "hokusai" }, quiet)).toMatchObject({
      created: [],
      replaced: [],
      cssChanged: false,
    })
  })

  it("never replaces a file the person changed without consent; a no keeps it", async () => {
    const dir = viteApp()
    await setUp(dir, { registry: H, base: "hokusai" }, quiet)
    mkdirSync(path.join(dir, "src/components/ui"), { recursive: true })
    writeFileSync(path.join(dir, "src/components/ui/button.tsx"), "export const Button = 1\n")
    await expect(addItems(dir, ["button"], quiet)).rejects.toThrow("Nothing changed")
    expect(read(dir, "src/components/ui/button.tsx")).toBe("export const Button = 1\n")
    // A "no" at the terminal keeps the person's file and installs the rest.
    const shown: string[] = []
    const declined = await addItems(dir, ["button", "progress"], {
      ...quiet,
      log: (text: string) => shown.push(text),
      ask: async () => false,
    })
    expect(shown.join("\n")).toContain("-export const Button = 1")
    expect(declined.kept).toEqual(["src/components/ui/button.tsx"])
    expect(declined.created.toSorted()).toEqual([
      "src/components/ui/progress.tsx",
      "src/components/ui/spinner.tsx",
    ])
    expect(read(dir, "src/components/ui/button.tsx")).toBe("export const Button = 1\n")
    await addItems(dir, ["button"], { ...quiet, overwrite: true })
    expect(read(dir, "src/components/ui/button.tsx")).toContain("buttonVariants")
  })

  it("refuses to write beside a file whose name differs only in case", async () => {
    const dir = viteApp()
    await setUp(dir, { registry: H, base: "hokusai" }, quiet)
    mkdirSync(path.join(dir, "src/components/ui"), { recursive: true })
    writeFileSync(path.join(dir, "src/components/ui/Button.tsx"), "export default 1\n")
    await expect(addItems(dir, ["button"], { ...quiet, overwrite: true })).rejects.toThrow(
      "src/components/ui/Button.tsx (Hokusai's is src/components/ui/button.tsx)",
    )
    expect(existsSync(path.join(dir, "src/components/ui/button.tsx"))).toBe(false)
  })

  it("refuses to write beside a module an import of Hokusai's could reach instead", async () => {
    const dir = viteApp()
    await setUp(dir, { registry: H, base: "hokusai" }, quiet)
    mkdirSync(path.join(dir, "src/components/ui"), { recursive: true })
    // Bundlers try .jsx before .tsx, and macOS and Windows read Button as button.
    for (const twin of ["Button.jsx", "button.js"]) {
      writeFileSync(path.join(dir, "src/components/ui", twin), "export default 1\n")
      await expect(addItems(dir, ["button"], { ...quiet, overwrite: true })).rejects.toThrow(
        `src/components/ui/${twin} (Hokusai's is src/components/ui/button.tsx)`,
      )
      expect(existsSync(path.join(dir, "src/components/ui/button.tsx"))).toBe(false)
      rmSync(path.join(dir, "src/components/ui", twin))
    }
    // A file no import of a module reaches, such as a stylesheet, is no twin.
    writeFileSync(path.join(dir, "src/components/ui/Button.css"), "a {}\n")
    // Button brings its loading Spinner with it.
    expect((await addItems(dir, ["button"], quiet)).created).toEqual([
      "src/components/ui/spinner.tsx",
      "src/components/ui/button.tsx",
    ])
  })

  it("installs where an @/* alias onto a folder other than src points", async () => {
    const dir = viteApp({
      "tsconfig.app.json": JSON.stringify({
        compilerOptions: { paths: { "@/*": ["./client/*"] } },
      }),
      "src/index.css": null,
      "src/App.tsx": null,
      "client/index.css": '@import "tailwindcss";\n',
      "client/App.tsx": "export function App() {\n  return null\n}\n",
    })
    const init = await setUp(dir, { registry: H, base: "hokusai" }, quiet)
    expect(init.created.toSorted()).toEqual([
      "client/lib/hokusai-defaults.ts",
      "client/lib/utils.ts",
    ])
    expect(readLock(dir)?.project).toMatchObject({
      stylesheet: "client/index.css",
      aliases: { ui: "@/components/ui", lib: "@/lib" },
    })
    expect((await addItems(dir, ["button"], quiet)).created).toEqual([
      "client/components/ui/spinner.tsx",
      "client/components/ui/button.tsx",
    ])
  })

  it("refuses an alias that is not onto a folder of the project, and changes nothing", async () => {
    for (const paths of [
      { "@ui/*": ["./src/components/ui/*"] },
      { "@/*": ["./missing/*"] },
      { "@/*": ["../elsewhere/*"] },
      { "@/*": ["./node_modules/pkg/*"] },
      { "~/*": ["./client/*"] },
    ]) {
      const dir = viteApp({ "tsconfig.app.json": JSON.stringify({ compilerOptions: { paths } }) })
      mkdirSync(path.join(dir, "node_modules/pkg"), { recursive: true })
      mkdirSync(path.join(dir, "client"), { recursive: true })
      await expect(setUp(dir, { registry: H, base: "hokusai" }, quiet)).rejects.toThrow(
        "Found no import alias",
      )
      expect(readLock(dir)).toBeUndefined()
    }
  })

  it("finds the stylesheet past a link that leads nowhere and outside what git ignores", async () => {
    const dir = viteApp({
      "src/index.css": null,
      ".gitignore": "/generated/\n*.local.css\n",
      "generated/app.css": '@import "tailwindcss";\n',
      "src/a.local.css": '@import "tailwindcss";\n',
      "src/styles/app.css": '@import "tailwindcss";\n',
    })
    // A dangling link, as a browser profile's SingletonCookie, sorts ahead of everything.
    symlinkSync(path.join(dir, "missing"), path.join(dir, "SingletonCookie"))
    await setUp(dir, { registry: H, base: "hokusai" }, quiet)
    expect(readLock(dir)?.project.stylesheet).toBe("src/styles/app.css")
  })

  it("pins every package to the version Hokusai is built on", async () => {
    const dir = viteApp()
    await setUp(dir, { registry: H, base: "hokusai" }, quiet)
    const added = await addItems(dir, ["button", "chart"], quiet)
    expect(added.packages.toSorted()).toEqual(
      [
        `@base-ui/react@${tested["@base-ui/react"]}`,
        `class-variance-authority@${tested["class-variance-authority"]}`,
        // From the Spinner Button brings with it.
        `lucide-react@${tested["lucide-react"]}`,
        `recharts@${tested.recharts}`,
        // react-is follows the project's React, not Hokusai's.
        "react-is",
      ].toSorted(),
    )
  })

  it("asks before moving a package on an earlier major forward, and never reports a kept one as done", async () => {
    // recharts 2 is declared and installed; the chart is built on recharts 3.
    const recharts2 = {
      "package.json": JSON.stringify({
        name: "app",
        dependencies: { react: "^19.0.0", recharts: "^2.10.3" },
      }),
      "node_modules/recharts/package.json": JSON.stringify({ version: "2.15.4" }),
    }
    const dir = viteApp(recharts2)
    await setUp(dir, { registry: H, base: "hokusai" }, quiet)
    const shown: string[] = []
    await expect(
      addItems(dir, ["chart"], { ...quiet, log: (text: string) => shown.push(text) }),
    ).rejects.toThrow(`recharts: you have 2.15.4, Hokusai's items need recharts@${tested.recharts}`)
    expect(shown.join("\n")).toContain(
      "going ahead moves them forward to the versions the items need",
    )
    expect(existsSync(path.join(dir, "src/components/ui/chart.tsx"))).toBe(false)

    const dryRun = await addItems(dir, ["chart"], { ...quiet, dryRun: true })
    expect(dryRun.undecidedPackages).toEqual([`recharts@${tested.recharts}`])
    expect(describeInstall(dryRun, "src/index.css")).toContain(
      `Would ask before moving forward to recharts@${tested.recharts}`,
    )

    // A "no" at the terminal keeps the version and says so.
    const declined = await addItems(dir, ["chart"], { ...quiet, ask: async () => false })
    expect(declined.upgraded).toEqual([])
    expect(describeInstall(declined, "src/index.css")).toContain(
      "Kept recharts 2.15.4, an earlier major than Hokusai's items are built for",
    )

    const upgraded = await addItems(await viteAppWithHokusai(recharts2), ["chart"], {
      ...quiet,
      overwrite: true,
    })
    expect(upgraded.upgraded).toEqual([`recharts@${tested.recharts}`])
    expect(describeInstall(upgraded, "src/index.css")).toContain(
      `Moved forward to the versions Hokusai's items need: recharts@${tested.recharts}`,
    )
  })

  it("keeps a package the project has on the major an item is built for, or a later one, and never moves it back", async () => {
    const [major, minor] = tested.recharts!.split(".").map(Number)
    for (const [version, note] of [
      [`${major}.${minor! + 1}.3`, false],
      [`${major}.0.2`, true],
      [`${major! + 1}.0.0`, true],
    ] as const) {
      const dir = await viteAppWithHokusai({
        "package.json": JSON.stringify({
          name: "app",
          dependencies: { react: "^19.0.0", recharts: `^${version}` },
        }),
        "node_modules/recharts/package.json": JSON.stringify({ version }),
      })
      const shown: string[] = []
      // Neither asking nor --overwrite: a project that cannot be asked goes ahead.
      const added = await addItems(dir, ["chart"], { ...quiet, log: (text) => shown.push(text) })
      expect(added.upgraded, version).toEqual([])
      expect(added.undecidedPackages, version).toEqual([])
      expect(
        added.packages.some((spec) => spec.startsWith("recharts")),
        version,
      ).toBe(false)
      expect(added.created, version).toContain("src/components/ui/chart.tsx")
      expect(JSON.parse(read(dir, "package.json")).dependencies.recharts, version).toBe(
        `^${version}`,
      )
      expect(
        shown.join("\n").includes(`recharts: you have ${version}, Hokusai is tested on`),
        version,
      ).toBe(note)
    }
  })

  it("says update moves a package on an earlier major forward only once it has, never on a dry run or without consent", async () => {
    // The chart went in on recharts 3; the project has since gone back to recharts 2, and its
    // lock names an earlier release, so update has a release to move to.
    const dir = await viteAppWithHokusai()
    await addItems(dir, ["chart"], quiet)
    writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ name: "app", dependencies: { react: "^19.0.0", recharts: "^2.10.3" } }),
    )
    mkdirSync(path.join(dir, "node_modules/recharts"), { recursive: true })
    writeFileSync(
      path.join(dir, "node_modules/recharts/package.json"),
      JSON.stringify({ version: "2.15.4" }),
    )
    const lockPath = path.join(dir, "hokusai-lock.json")
    writeFileSync(
      lockPath,
      JSON.stringify({ ...JSON.parse(readFileSync(lockPath, "utf8")), release: "0.0.1" }),
    )
    const lockBefore = readFileSync(lockPath, "utf8")

    const printed: string[] = []
    vi.stubEnv("HOKUSAI_REGISTRY", H)
    vi.spyOn(console, "log").mockImplementation((...args) => void printed.push(args.join(" ")))
    vi.spyOn(console, "warn").mockImplementation(() => {})
    try {
      // A dry run, then a run where it cannot ask (no terminal, no --yes): neither installs.
      for (const args of [["--dry-run"], []]) {
        printed.length = 0
        expect(await main(["update", ...args, "--cwd", dir]), args.join(" ")).toBe(0)
        const output = printed.join("\n")
        expect(output, args.join(" ")).toContain(
          `packages applying the update moves forward to the versions the release needs: recharts@${tested.recharts}`,
        )
        expect(output, args.join(" ")).not.toContain("packages moved forward")
        expect(output, args.join(" ")).toContain("Nothing changed.")
        expect(readFileSync(lockPath, "utf8"), args.join(" ")).toBe(lockBefore)
        expect(JSON.parse(read(dir, "package.json")).dependencies.recharts).toBe("^2.10.3")
      }
    } finally {
      vi.unstubAllEnvs()
      vi.restoreAllMocks()
    }
  })

  it("leaves the versions of packages a project has alone at init, even with --force", async () => {
    // tailwind-merge 2 is an earlier major than cn() is built on.
    const change = {
      "package.json": JSON.stringify({
        name: "app",
        dependencies: { react: "^19.0.0", "tailwind-merge": "^2.6.0" },
      }),
      "node_modules/tailwind-merge/package.json": JSON.stringify({ version: "2.6.0" }),
    }
    for (const force of [false, true]) {
      const shown: string[] = []
      const init = await setUp(
        viteApp(change),
        { registry: H, base: "hokusai" },
        {
          ...quiet,
          force,
          log: (text: string) => shown.push(text),
        },
      )
      expect(init.upgraded).toEqual([])
      expect(init.keptPackages).toEqual([])
      expect(init.packages.some((spec) => spec.startsWith("tailwind-merge"))).toBe(false)
      expect(describeInstall(init, "src/index.css")).not.toContain("--overwrite")
      expect(shown.join("\n")).not.toContain("tailwind-merge")
    }
  })

  it("leaves a hand-copied token layer alone: init refuses without --force, migrate explains", async () => {
    const dir = viteApp()
    const copy =
      "@theme {\n  --ease-standard: var(--motion-ease-standard);\n}\n@utility motion-fade {\n  opacity: 1;\n}\n"
    writeFileSync(path.join(dir, "src/hokusai.css"), copy)
    await expect(setUp(dir, { registry: H, base: "hokusai" }, quiet)).rejects.toThrow(
      "its own copy of Hokusai's token layer (src/hokusai.css)",
    )
    await expect(migrateProject(dir, quiet)).rejects.toThrow("which npx hokusai-ui does not manage")
    expect(readLock(dir)).toBeUndefined()
    expect(read(dir, "src/hokusai.css")).toBe(copy)
  })

  it("refuses a JavaScript project, whether it inits or migrates, and changes nothing", async () => {
    const dir = viteApp()
    rmSync(path.join(dir, "tsconfig.json"))
    rmSync(path.join(dir, "tsconfig.app.json"))
    writeFileSync(
      path.join(dir, "jsconfig.json"),
      JSON.stringify({ compilerOptions: { paths: { "@/*": ["./src/*"] } } }),
    )
    await expect(setUp(dir, { registry: H, base: "hokusai" }, quiet)).rejects.toThrow(
      "is a JavaScript project (it has no tsconfig.json), and Hokusai installs into TypeScript projects only",
    )
    expect(readLock(dir)).toBeUndefined()
    expect(read(dir, "src/index.css")).toBe('@import "tailwindcss";\n')

    const installed = shadcnInstall()
    const componentsJson = JSON.parse(read(installed, "components.json"))
    writeFileSync(
      path.join(installed, "components.json"),
      JSON.stringify({ ...componentsJson, tsx: false }),
    )
    await expect(migrateProject(installed, quiet)).rejects.toThrow(
      'its components.json sets "tsx": false',
    )
    expect(readLock(installed)).toBeUndefined()
    expect(existsSync(path.join(installed, "components.json"))).toBe(true)
  })

  it("removes an item's files and CSS, keeping what the person changed", async () => {
    const dir = viteApp()
    await setUp(dir, { registry: H, base: "hokusai" }, quiet)
    const bare = read(dir, "src/index.css")
    await addItems(dir, ["progress", "button"], quiet)
    writeFileSync(
      path.join(dir, "src/App.tsx"),
      'import { Button } from "@/components/ui/button"\nexport const App = () => Button\n',
    )
    await expect(removeItems(dir, ["button"], quiet)).rejects.toThrow(
      "src/App.tsx imports @/components/ui/button",
    )
    const removed = await removeItems(dir, ["progress"], quiet)
    expect(removed.deleted).toEqual(["src/components/ui/progress.tsx"])
    expect(existsSync(path.join(dir, "src/components/ui/progress.tsx"))).toBe(false)
    expect(read(dir, "src/index.css")).not.toContain("hokusai-progress-sweep")
    writeFileSync(path.join(dir, "src/App.tsx"), "export const App = () => null\n")
    await removeItems(dir, ["button"], quiet)
    expect(read(dir, "src/index.css")).toBe(bare)
    expect(Object.keys(readLock(dir)?.items ?? {}).toSorted()).toEqual(["hokusai", "utils"])
  })

  it("updates three ways: the person's edits stay, Hokusai's changes arrive", async () => {
    // An older release, in which the button's file and CSS differ from this checkout's.
    const old = temp("old")
    cpSync(H, old, { recursive: true })
    const item = JSON.parse(readFileSync(path.join(old, "button.json"), "utf8"))
    const current = item.files[0].content as string
    item.files[0].content = current.replace("function Button(", "function Button(/* v1 */ ")
    item.css = item.css.replace("--radius-button:", "--radius-button-old: 1px;\n  --radius-button:")
    writeFileSync(path.join(old, "button.json"), JSON.stringify(item))
    const index = JSON.parse(readFileSync(path.join(old, "index.json"), "utf8"))
    index.version = "0.1.9"
    const entry = index.items.find((each: { name: string }) => each.name === "button")
    entry.files[0].sha = sha(item.files[0].content)
    entry.css = sha(item.css)
    writeFileSync(path.join(old, "index.json"), JSON.stringify(index))

    const dir = viteApp()
    await setUp(dir, { registry: old, base: "hokusai" }, quiet)
    await addItems(dir, ["button", "badge"], quiet)
    const file = path.join(dir, "src/components/ui/button.tsx")
    // The person's change, far from Hokusai's.
    writeFileSync(file, `${read(dir, "src/components/ui/button.tsx")}\nexport const mine = true\n`)

    const summary = await updateProject(dir, H, { ...quiet, yes: true })
    expect(summary.merged).toEqual(["src/components/ui/button.tsx"])
    const merged = read(dir, "src/components/ui/button.tsx")
    expect(merged).toContain("export const mine = true")
    expect(merged).not.toContain("/* v1 */")
    expect(read(dir, "src/index.css")).not.toContain("--radius-button-old")
    expect(readLock(dir)?.release).toBe(VERSION)
    // Running it again changes nothing.
    expect((await updateProject(dir, H, { ...quiet, yes: true })).nothing).toBe(true)
  })

  it("keeps the person's file where both changed the same lines, and tries again next time", async () => {
    const old = temp("old2")
    cpSync(H, old, { recursive: true })
    const item = JSON.parse(readFileSync(path.join(old, "button.json"), "utf8"))
    item.files[0].content = item.files[0].content.replace(
      "function Button(",
      "function Button(/* v1 */ ",
    )
    writeFileSync(path.join(old, "button.json"), JSON.stringify(item))
    const index = JSON.parse(readFileSync(path.join(old, "index.json"), "utf8"))
    index.items.find((each: { name: string }) => each.name === "button").files[0].sha = sha(
      item.files[0].content,
    )
    writeFileSync(path.join(old, "index.json"), JSON.stringify(index))

    const dir = viteApp()
    await setUp(dir, { registry: old, base: "hokusai" }, quiet)
    await addItems(dir, ["button"], quiet)
    const file = path.join(dir, "src/components/ui/button.tsx")
    const mine = read(dir, "src/components/ui/button.tsx").replace("/* v1 */", "/* mine */")
    writeFileSync(file, mine)
    const summary = await updateProject(dir, H, { ...quiet, yes: true })
    expect(summary.conflicts.map((each) => each.path)).toEqual(["src/components/ui/button.tsx"])
    expect(read(dir, "src/components/ui/button.tsx")).toBe(mine)
    expect(readLock(dir)?.files["src/components/ui/button.tsx"]?.registry).toBe(old)
  })

  it("migrates a project the shadcn CLI installed, from the release's shadcn registry", async () => {
    // What the shadcn CLI wrote for Hokusai v0.2.0's base and button, and the v0.2.0 registry
    // it read, which publishes no `h` beside its `r`.
    const dir = shadcnInstall()
    const summary = await migrateProject(dir, { ...quiet })
    expect(summary).toMatchObject({ format: "shadcn", componentsJson: "deleted", edited: [] })
    expect(existsSync(path.join(dir, "components.json"))).toBe(false)
    const verified = await verifyProject(dir)
    expect(verified.files).toEqual([])
    expect(verified.missingCss).toEqual([])
    // What Hokusai's own install would add now is nothing.
    const again = await addItems(dir, ["button"], quiet)
    expect(again.created).toEqual([])
    expect(again.cssChanged).toBe(false)
  })

  it("plans an add over a file the person changed without asking or writing, on --dry-run", async () => {
    const dir = viteApp()
    await setUp(dir, { registry: H, base: "hokusai" }, quiet)
    const mine = "export const Badge = () => null\n"
    mkdirSync(path.join(dir, "src/components/ui"), { recursive: true })
    writeFileSync(path.join(dir, "src/components/ui/badge.tsx"), mine)
    const lockBefore = read(dir, "hokusai-lock.json")
    let asked = 0
    const ask = async () => {
      asked += 1
      return true
    }
    for (const options of [
      { ...quiet, dryRun: true },
      { ...quiet, dryRun: true, ask },
    ]) {
      const summary = await addItems(dir, ["badge"], options)
      expect(summary.undecided).toEqual(["src/components/ui/badge.tsx"])
    }
    // With --overwrite the real run replaces it without asking, and the plan says so.
    const overwriting = await addItems(dir, ["badge"], {
      ...quiet,
      dryRun: true,
      overwrite: true,
      ask,
    })
    expect(overwriting.undecided).toEqual([])
    expect(overwriting.replaced).toEqual(["src/components/ui/badge.tsx"])
    expect(asked).toBe(0)
    expect(read(dir, "src/components/ui/badge.tsx")).toBe(mine)
    expect(read(dir, "hokusai-lock.json")).toBe(lockBefore)
  })

  it("removes components.json and the shadcn package when Hokusai was all shadcn served", async () => {
    const dir = shadcnInstallDeclared()
    const summary = await migrateProject(dir, quiet)
    expect(summary).toMatchObject({ shadcnPackage: "removed", shadcnKept: [] })
    expect(existsSync(path.join(dir, "components.json"))).toBe(false)
    expect(JSON.parse(read(dir, "package.json")).devDependencies.shadcn).toBeUndefined()
  })

  it.each([
    {
      use: "another registry in components.json",
      change: (dir: string) => {
        const json = JSON.parse(read(dir, "components.json"))
        json.registries["@acme"] = "https://acme.example/r/{name}.json"
        writeFileSync(path.join(dir, "components.json"), JSON.stringify(json))
      },
      reason: "components.json lists @acme",
    },
    {
      use: "a stylesheet importing from the shadcn package",
      change: (dir: string) =>
        writeFileSync(
          path.join(dir, "src/index.css"),
          `@import "shadcn/tailwind.css";\n${read(dir, "src/index.css")}`,
        ),
      reason: "src/index.css import from the shadcn package",
    },
    {
      use: "a source file importing from the shadcn package",
      change: (dir: string) =>
        writeFileSync(path.join(dir, "src/registry.ts"), 'export { x } from "shadcn/schema"\n'),
      reason: "src/registry.ts import from the shadcn package",
    },
    {
      use: "a shadcn/ui component of the person's own in the ui directory",
      change: (dir: string) =>
        writeFileSync(
          path.join(dir, "src/components/ui/dropdown-menu.tsx"),
          "export const DropdownMenu = () => null\n",
        ),
      reason:
        "src/components/ui holds files that are not Hokusai's: src/components/ui/dropdown-menu.tsx",
    },
  ])("keeps components.json and the shadcn package for $use", async ({ change, reason }) => {
    const dir = shadcnInstallDeclared()
    change(dir)
    const summary = await migrateProject(dir, quiet)
    expect(summary).toMatchObject({ shadcnPackage: "kept", shadcnKept: [reason] })
    const componentsJson = JSON.parse(read(dir, "components.json"))
    expect(componentsJson.registries["@hokusai"]).toBeUndefined()
    expect(JSON.parse(read(dir, "package.json")).devDependencies.shadcn).toBe("^4.23.1")
    expect(readLock(dir)?.items.button).toBeDefined()
  })
})

describe("the reader of Hokusai's shadcn releases", () => {
  /** The item lists of v0.1.0 and v0.2.0 as their tags published them in public/r/registry.json. */
  const releases = JSON.parse(
    readFileSync(path.join(root, "tests/fixtures/shadcn-releases.json"), "utf8"),
  ).releases as Record<string, { name: string; items: Parameters<typeof fromShadcnItem>[0][] }>

  it.each(Object.entries(releases))(
    "reads every item of v%s where the shadcn CLI put it",
    (version, registry) => {
      const index = fromShadcnIndex(registry, version)
      expect(index.items).toHaveLength(141)
      const items = registry.items.map((each) => fromShadcnItem(each))
      const where = (name: string) =>
        items
          .find((each) => each.name === name)
          ?.files.map((file) => ({ root: file.root, path: file.path }))
      // Where shadcn 4.23.1 writes them: ui files under the ui alias, blocks under the components
      // alias at their target, skill files at their path from the project root.
      expect(where("button")).toEqual([{ root: "ui", path: "button.tsx" }])
      expect(where("hero")).toEqual([{ root: "components", path: "blocks/hero.tsx" }])
      expect(where("use-media-query")).toEqual([{ root: "hooks", path: "use-media-query.ts" }])
      expect(where("skill")).toContainEqual({
        root: "project",
        path: ".claude/skills/hokusai/SKILL.md",
      })
      expect(items.find((each) => each.name === "hokusai")?.css).toContain("--motion-base")
    },
  )

  it("refuses an item type or file target no Hokusai release published", () => {
    const item = { name: "x", type: "registry:ui", files: [] }
    expect(() => fromShadcnItem({ ...item, type: "registry:style" })).toThrow(
      "which no Hokusai release published",
    )
    for (const file of [
      { path: "x.tsx", type: "registry:component" },
      { path: "x.tsx", type: "registry:file", target: "src/x.tsx" },
      { path: "x.tsx", type: "registry:ui", target: "~/src/x.tsx" },
    ]) {
      expect(() => fromShadcnItem({ ...item, files: [file] })).toThrow(
        "which no Hokusai release published",
      )
    }
  })
})

/** A literal colour, as a stylesheet that keeps colours in a theme file of its own forbids. */
const LITERAL_COLOUR =
  /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(\s*[\d.#-]/i

describe("a structure-only install", () => {
  it("writes the token mapping, motion and utilities, and no value a preset sets", async () => {
    const dir = viteApp()
    const init = await setUp(
      dir,
      { registry: H, base: "hokusai-ember" },
      { ...quiet, values: "external" },
    )
    expect(readLock(dir)?.project.values).toBe("external")
    const css = read(dir, "src/index.css")
    expect(css).toContain("--color-background: var(--background);")
    expect(css).toContain("--ease-standard: var(--motion-ease-standard);")
    expect(css).toContain("@utility motion-fade")
    expect(css).toContain("@layer base")
    // Reduced motion is structure: it turns travel off whatever the values are.
    expect(css).toContain("@media (prefers-reduced-motion: reduce)")
    expect(css).not.toMatch(LITERAL_COLOUR)
    expect(css).not.toMatch(/^(:root|\.dark) \{/m)
    // A preset's typefaces are values too: no font imports and no font packages.
    expect(css).not.toContain("@fontsource")
    expect(init.packages.filter((spec) => spec.startsWith("@fontsource"))).toEqual([])

    await addItems(dir, ["button", "progress", "card"], quiet)
    const added = read(dir, "src/index.css")
    expect(added).toContain("--radius-button:")
    expect(added).not.toMatch(LITERAL_COLOUR)
    expect((await verifyProject(dir)).missingCss).toEqual([])
    // Running init and add again changes nothing, with or without the flag.
    expect((await addItems(dir, ["button", "progress", "card"], quiet)).cssChanged).toBe(false)
    for (const options of [quiet, { ...quiet, values: "external" as const }]) {
      expect(await setUp(dir, { registry: H, base: "hokusai-ember" }, options)).toMatchObject({
        created: [],
        replaced: [],
        cssChanged: false,
      })
    }
    expect(read(dir, "src/index.css")).toBe(added)
  })

  it("adds no preset, and never turns a project with Hokusai's values structure-only", async () => {
    const external = viteApp()
    await setUp(external, { registry: H, base: "hokusai" }, { ...quiet, values: "external" })
    const css = read(external, "src/index.css")
    await expect(addItems(external, ["preset-ember"], quiet)).rejects.toThrow(
      "Hokusai writes no preset's values: preset-ember. Nothing changed.",
    )
    expect(read(external, "src/index.css")).toBe(css)

    const managed = viteApp()
    await setUp(managed, { registry: H, base: "hokusai" }, quiet)
    const lock = read(managed, "hokusai-lock.json")
    await expect(
      setUp(
        managed,
        { registry: H, base: "hokusai" },
        { ...quiet, values: "external", force: true },
      ),
    ).rejects.toThrow("is chosen only at a project's first init")
    expect(read(managed, "hokusai-lock.json")).toBe(lock)
  })

  it("updates the structure three ways and still writes no value", async () => {
    // An older release whose base maps one more colour role and sets other values.
    const old = temp("old-structure")
    cpSync(H, old, { recursive: true })
    const item = JSON.parse(readFileSync(path.join(old, "hokusai.json"), "utf8"))
    item.css = item.css
      .replace(
        "--color-background: var(--background);",
        "--color-background: var(--background);\n  --color-legacy: var(--legacy);",
      )
      .replace(/--background: oklch\([^)]*\);/, "--background: #fff;")
    writeFileSync(path.join(old, "hokusai.json"), JSON.stringify(item))
    const index = JSON.parse(readFileSync(path.join(old, "index.json"), "utf8"))
    index.version = "0.1.9"
    index.items.find((each: { name: string }) => each.name === "hokusai").css = sha(item.css)
    writeFileSync(path.join(old, "index.json"), JSON.stringify(index))

    const dir = viteApp()
    await setUp(dir, { registry: old, base: "hokusai" }, { ...quiet, values: "external" })
    expect(read(dir, "src/index.css")).toContain("--color-legacy: var(--legacy);")
    const summary = await updateProject(dir, H, { ...quiet, yes: true })
    expect(summary.css.changed).toBe(true)
    expect(summary.packages.filter((spec) => spec.startsWith("@fontsource"))).toEqual([])
    const css = read(dir, "src/index.css")
    expect(css).not.toContain("--color-legacy")
    expect(css).not.toMatch(LITERAL_COLOUR)
    expect(readLock(dir)?.project.values).toBe("external")
  })
})

/** A fresh Astro app with its React and Tailwind integrations and the @ alias. */
function astroApp(change: Record<string, string | null> = {}) {
  const dir = temp("astro")
  const files: Record<string, string | null> = {
    "package.json": JSON.stringify({
      name: "site",
      dependencies: { astro: "^7.5.2", "@astrojs/react": "^7.1.10", react: "^19.3.1" },
    }),
    "astro.config.mjs":
      'import { defineConfig } from "astro/config"\nimport react from "@astrojs/react"\n\nexport default defineConfig({ integrations: [react()] })\n',
    "tsconfig.json": `{
  // As create-astro and astro add react leave it, with the alias added.
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "react",
    "paths": { "@/*": ["./src/*"] },
  },
}`,
    "src/styles/global.css": '@import "tailwindcss";\n',
    "src/pages/index.astro": "---\nimport '../styles/global.css'\n---\n<h1>Hi</h1>\n",
    ...change,
  }
  for (const [file, content] of Object.entries(files)) {
    if (content === null) continue
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
    writeFileSync(path.join(dir, file), content)
  }
  return dir
}

describe("an Astro project", () => {
  it("installs into its global stylesheet and alias, without the use client directive", async () => {
    const dir = astroApp()
    await setUp(dir, { registry: H, base: "hokusai" }, quiet)
    expect(readLock(dir)?.project).toMatchObject({
      framework: "astro",
      rsc: false,
      stylesheet: "src/styles/global.css",
    })
    expect(read(dir, "src/styles/global.css")).toContain("@utility motion-fade")
    // Astro hydrates islands through its client directives: the directive marks nothing there.
    const avatar = JSON.parse(readFileSync(path.join(H, "avatar.json"), "utf8"))
    expect(avatar.files[0].content).toMatch(/^"use client"/)
    await addItems(dir, ["avatar"], quiet)
    expect(read(dir, "src/components/ui/avatar.tsx")).toMatch(/^import /)
  })

  it("refuses an Astro project without its React integration, or the alias, and changes nothing", async () => {
    const cases: [Record<string, string | null>, string][] = [
      [
        { "package.json": JSON.stringify({ dependencies: { astro: "^7.5.2" } }) },
        "an Astro project without its React integration (@astrojs/react)",
      ],
      [
        {
          "astro.config.mjs":
            'import { defineConfig } from "astro/config"\nexport default defineConfig({})\n',
        },
        "astro.config.mjs does not use the React integration",
      ],
      [
        { "tsconfig.json": '{ "extends": "astro/tsconfigs/strict" }' },
        'Add "paths": { "@/*": ["./src/*"] } to its compilerOptions: Astro resolves the alias from there too.',
      ],
    ]
    for (const [change, message] of cases) {
      const dir = astroApp(change)
      await expect(setUp(dir, { registry: H, base: "hokusai" }, quiet)).rejects.toThrow(message)
      expect(readLock(dir)).toBeUndefined()
      expect(read(dir, "src/styles/global.css")).toBe('@import "tailwindcss";\n')
    }
    await expect(
      setUp(
        astroApp({
          "astro.config.mjs": null,
          "package.json": JSON.stringify({ dependencies: { astro: "^7.5.2" } }),
        }),
        { registry: H, base: "hokusai" },
        quiet,
      ),
    ).rejects.toThrow("npx astro add react")
  })

  it("installs structure only into an Astro site whose colours live in a theme file of its own", async () => {
    const dir = astroApp({ "public/themes/site.css": ":root {\n  --background: #10151c;\n}\n" })
    await setUp(dir, { registry: H, base: "hokusai" }, { ...quiet, values: "external" })
    await addItems(dir, ["button", "switch", "tooltip"], quiet)
    expect(read(dir, "src/styles/global.css")).not.toMatch(LITERAL_COLOUR)
    expect(read(dir, "public/themes/site.css")).toBe(":root {\n  --background: #10151c;\n}\n")
  })
})
