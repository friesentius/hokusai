/**
 * The release this checkout builds, and the shadcn CLI version its install test runs.
 *
 * Every registry URL is built from the release's git tag, so an install made from one release
 * stays on it: the item a user inits, every item it pulls in, and every later
 * `add @hokusai/<name>` (components.json records the same tag-pinned base).
 */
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

/** The shadcn CLI version the install test runs, pinned in every documented command. */
export const SHADCN_VERSION: string = pkg.devDependencies.shadcn
export const SHADCN = `npx shadcn@${SHADCN_VERSION}`
