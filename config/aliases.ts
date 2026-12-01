import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")

/**
 * Registry sources import "@/lib/utils" and "@/components/ui/*", the paths
 * they get in a user's project. Inside this repo those resolve to registry/.
 */
export const aliases = [
  { find: /^@\/lib\//, replacement: `${path.join(root, "registry/hokusai/lib")}/` },
  { find: /^@\/components\/ui\//, replacement: `${path.join(root, "registry/hokusai/ui")}/` },
  { find: /^~\//, replacement: `${path.join(root, "apps/showcase/src")}/` },
]
