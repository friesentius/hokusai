/**
 * Projects on disk for the CLI's tests: a Vite-style app set up as init leaves it, with the
 * stylesheet a shipped preset installs written by the registry's own serialiser.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

import { afterAll } from "vitest"

import { recommendedConfig, resolveConfig, schemaUrl } from "../../packages/cli/lib/config.js"
import { defaultsModuleText } from "../../packages/cli/lib/project.js"
import { buildCatalogue } from "../../registry/catalogue.ts"
import { RELEASE_BASE_URL, VERSION } from "../../registry/release.ts"
import { tokenReaders } from "../../scripts/lib/token-readers.ts"
import type { Preset } from "../../tokens/preset.ts"
import { presetCss } from "../../tokens/serialize.ts"

export const catalogue = buildCatalogue(tokenReaders(path.resolve(import.meta.dirname, "../..")))
/** The release's registry, as hokusai-lock.json records it. */
export const registry = RELEASE_BASE_URL

const dirs: string[] = []
afterAll(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true })
})

/** A project directory with the given files. */
export function project(files: Record<string, string>): string {
  const dir = mkdtempSync(path.join(tmpdir(), "hokusai-config-test-"))
  dirs.push(dir)
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
    writeFileSync(path.join(dir, file), content)
  }
  return dir
}

/** A CSS rule with the given custom properties. */
const block = (selector: string, values: Record<string, string>) =>
  `${selector} {\n${Object.entries(values)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n")}\n}\n`

/**
 * The stylesheet a shipped preset installs, as the registry's own serialiser writes it: an
 * oracle independent of how the CLI resolves hokusai.json.
 */
export function presetStylesheet(
  preset: Preset,
  change: (root: Record<string, string>) => void = () => {},
) {
  const { cssVars, css } = presetCss(preset)
  const root: Record<string, string> = {
    ...cssVars.light,
    ...(css[":root"] as Record<string, string>),
  }
  const dark: Record<string, string> = {
    ...cssVars.dark,
    ...(css[".dark"] as Record<string, string>),
  }
  for (const name of Object.keys(cssVars.light)) {
    root[`--${name}`] = root[name] ?? ""
    delete root[name]
  }
  for (const name of Object.keys(cssVars.dark)) {
    dark[`--${name}`] = dark[name] ?? ""
    delete dark[name]
  }
  change(root)
  return `@import "tailwindcss";\n\n${block(":root", root)}\n${block(".dark", dark)}`
}

/** The project settings the CLI reads from the lock, in the shape its project commands take. */
export const componentsJson = {
  tsx: true,
  tailwind: { css: "src/index.css" },
  aliases: { ui: "@/components/ui", lib: "@/lib", components: "@/components" },
}

/**
 * The hokusai-lock.json init writes in a Vite app, on the release `registry` names; structure
 * only with `values: "external"`.
 */
export const lockFile = (base = registry, { values }: { values?: "external" } = {}) =>
  JSON.stringify({
    lockfileVersion: 1,
    release: /\/v([^/]+)\//.exec(base)?.[1] ?? VERSION,
    registry: base,
    project: {
      framework: "vite",
      rsc: false,
      tsx: true,
      stylesheet: "src/index.css",
      aliases: {
        components: "@/components",
        ui: "@/components/ui",
        lib: "@/lib",
        utils: "@/lib/utils",
        hooks: "@/hooks",
      },
      ...(values ? { values } : {}),
    },
    items: { hokusai: { requested: true }, utils: { requested: false } },
    files: {},
  })

export const viteTsconfigs = {
  "tsconfig.json": `{
    // A Vite app keeps its paths in the referenced app config.
    "files": [],
    "references": [{ "path": "./tsconfig.app.json" }, { "path": "./tsconfig.node.json" }],
  }`,
  "tsconfig.app.json": `{ "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["./src/*"] } } }`,
}

/** A project set up on a preset's recommended configuration, as init leaves it. */
export function setUp(preset: Preset, files: Record<string, string> = {}) {
  const config = { $schema: schemaUrl(registry), ...recommendedConfig(catalogue, preset.name) }
  return project({
    ...viteTsconfigs,
    "hokusai-lock.json": lockFile(),
    "hokusai.json": JSON.stringify(config),
    "src/index.css": presetStylesheet(preset),
    "src/lib/hokusai-defaults.ts": defaultsModuleText(
      resolveConfig(config, catalogue),
      catalogue,
      true,
    ),
    ...files,
  })
}

/**
 * A structure-only project, as init --no-values leaves it: its stylesheet holds the token layer's
 * structure and no value of Hokusai's, which its own CSS sets.
 */
export function setUpStructureOnly(preset: Preset, files: Record<string, string> = {}) {
  return setUp(preset, {
    "hokusai-lock.json": lockFile(registry, { values: "external" }),
    "src/index.css": STRUCTURE_ONLY_STYLESHEET,
    ...files,
  })
}

/** A stylesheet with Hokusai's token mapping and none of its values. */
export const STRUCTURE_ONLY_STYLESHEET = `@import "tailwindcss";

@theme inline {
  --color-background: var(--background);
  --color-primary: var(--primary);
}
`

/** The project settings the CLI reads from a structure-only project's lock. */
export const structureOnlyJson = { ...componentsJson, values: "external" }
