import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")

/**
 * A project Hokusai's install engine set up, whose installed components the showcase runs instead
 * of the registry's sources: how the install test puts the browser tests on installed files.
 */
export const installed = process.env.HOKUSAI_SHOWCASE_INSTALLED
  ? path.resolve(process.env.HOKUSAI_SHOWCASE_INSTALLED)
  : undefined

/**
 * Registry sources import "@/lib/utils", "@/components/ui/*", "@/components/blocks/*" and
 * "@/hooks/*", the paths they get in a user's project. Inside this repo those resolve to registry/.
 */
export const aliases = installed
  ? [
      { find: /^@\/lib\//, replacement: `${path.join(installed, "src/lib")}/` },
      {
        find: /^@\/components\/ui\//,
        replacement: `${path.join(installed, "src/components/ui")}/`,
      },
      {
        find: /^@\/components\/blocks\//,
        replacement: `${path.join(installed, "src/components/blocks")}/`,
      },
      { find: /^@\/hooks\//, replacement: `${path.join(installed, "src/hooks")}/` },
    ]
  : [
      { find: /^@\/lib\//, replacement: `${path.join(root, "registry/hokusai/lib")}/` },
      { find: /^@\/components\/ui\//, replacement: `${path.join(root, "registry/hokusai/ui")}/` },
      {
        find: /^@\/components\/blocks\//,
        replacement: `${path.join(root, "registry/hokusai/blocks")}/`,
      },
      { find: /^@\/hooks\//, replacement: `${path.join(root, "registry/hokusai/hooks")}/` },
    ]
