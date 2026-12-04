/**
 * The release this checkout builds, the Hokusai CLI that installs it, and the shadcn CLI version
 * both install tests run.
 *
 * Every registry URL is built from the release's git tag, so an install made from one release
 * stays on it: the item a user inits, every item it pulls in, and every later `add`
 * (components.json records the same tag-pinned base).
 */
import cli from "../packages/cli/package.json" with { type: "json" }
import pkg from "../package.json" with { type: "json" }

export const REPOSITORY = "friesentius/hokusai"

/** The version of this checkout. It is released as the git tag `v<version>`. */
export const VERSION: string = pkg.version
export const RELEASE_TAG = `v${VERSION}`

/** Where a release's registry is served: its `public/r` files at the release's git tag. */
export function releaseBaseUrl(
  version: string,
  origin = "https://raw.githubusercontent.com",
): string {
  return `${origin}/${REPOSITORY}/refs/tags/v${version}/public/r`
}

export const RELEASE_BASE_URL = releaseBaseUrl(VERSION)

/**
 * The npm package of the Hokusai CLI, released with the registry's version. The `hokusai` name
 * on npm belongs to another project, so the package is `hokusai-cli`; its command is `hokusai`.
 */
export const CLI_PACKAGE: string = cli.name

/** How the docs run the Hokusai CLI: with npx, without installing it. */
export const HOKUSAI = `npx ${CLI_PACKAGE}`

/**
 * The shadcn CLI version the install tests run: the Hokusai CLI bundles it, and the shadcn
 * install path pins it in every documented command.
 */
export const SHADCN_VERSION: string = pkg.devDependencies.shadcn
export const SHADCN = `npx shadcn@${SHADCN_VERSION}`
