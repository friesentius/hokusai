import { readFileSync } from "node:fs"
import path from "node:path"

import { defineConfig, mergeConfig, type Plugin } from "vite"

import { VERSION } from "../../registry/release.ts"
import showcase from "./vite.config.ts"

const cli = path.resolve(import.meta.dirname, "../../packages/cli")

/** The CLI serves the setup it was packed with, so both must be the same release. */
function sameRelease(): Plugin {
  return {
    name: "hokusai-setup-release",
    // After the HTML plugin, so the page is in the bundle to rename.
    enforce: "post",
    buildStart() {
      const { version } = JSON.parse(readFileSync(path.join(cli, "package.json"), "utf8"))
      if (version !== VERSION) {
        this.error(`The CLI is v${version} and the registry v${VERSION}: release them together.`)
      }
    },
    generateBundle(_, bundle) {
      // The page is the server's index, and release.json is what the CLI checks before serving it.
      const page = bundle["setup.html"]
      if (page) page.fileName = "index.html"
      this.emitFile({
        type: "asset",
        fileName: "release.json",
        source: `${JSON.stringify({ version: VERSION })}\n`,
      })
    },
  }
}

/**
 * The guided setup on its own, built into the CLI package (packages/cli/setup) when the package
 * is packed, for `hokusai init --open` and `hokusai refresh --open` to serve.
 */
export default mergeConfig(
  showcase,
  defineConfig({
    plugins: [sameRelease()],
    build: {
      outDir: path.join(cli, "setup"),
      emptyOutDir: true,
      rolldownOptions: { input: path.join(import.meta.dirname, "setup.html") },
    },
  }),
)
