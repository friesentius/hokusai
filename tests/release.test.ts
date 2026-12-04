import { readFileSync } from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

import {
  RELEASE_BASE_URL,
  RELEASE_TAG,
  REPOSITORY,
  SHADCN,
  SHADCN_VERSION,
  VERSION,
} from "../registry/release.ts"
import { buildAll } from "../scripts/lib/build.ts"

const root = path.resolve(import.meta.dirname, "..")
const outputs = buildAll({ root, baseUrl: RELEASE_BASE_URL })
const published = new Map(
  [...outputs]
    .filter(([file]) => file.startsWith("public/r/"))
    .map(([file, content]) => [`${RELEASE_BASE_URL}/${file.slice("public/r/".length)}`, content]),
)

/** Every text a user reads an install command or registry URL from. */
const documents = new Map<string, string>([
  ...outputs,
  ...["README.md", "skills/hokusai/SKILL.md"].map(
    (file) => [file, readFileSync(path.join(root, file), "utf8")] as const,
  ),
])

describe("the release", () => {
  it("is a plain version, published under its own git tag", () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/)
    expect(RELEASE_BASE_URL).toBe(
      `https://raw.githubusercontent.com/friesentius/hokusai/refs/tags/v${VERSION}/public/r`,
    )
  })

  it("pins the shadcn CLI to the exact version the lockfile installs", () => {
    const lock = JSON.parse(readFileSync(path.join(root, "package-lock.json"), "utf8"))
    expect(SHADCN_VERSION).toMatch(/^\d+\.\d+\.\d+$/)
    expect(lock.packages["node_modules/shadcn"].version).toBe(SHADCN_VERSION)
  })

  it("keeps every item an install pulls in, and every later add, on the release", () => {
    for (const [url, content] of published) {
      if (url.endsWith("/registry.json")) continue
      const item = JSON.parse(content)
      const links: string[] = [...(item.registryDependencies ?? [])]
      const namespace = item.config?.registries?.["@hokusai"]
      if (namespace) {
        expect(namespace, url).toBe(`${RELEASE_BASE_URL}/{name}.json`)
        links.push(namespace.replace("{name}", "button"))
      }
      for (const link of links) expect(published.has(link), `${url} links ${link}`).toBe(true)
    }
  })

  it("points every documented URL and install command at the release", () => {
    const repoUrl = new RegExp(
      `raw\\.githubusercontent\\.com/${REPOSITORY}/(\\S*?)/public/r\\b`,
      "g",
    )
    for (const [file, text] of documents) {
      for (const [, ref] of text.matchAll(repoUrl)) {
        expect(ref, `${file} links the registry at ${ref}`).toBe(`refs/tags/${RELEASE_TAG}`)
      }
      for (const [command] of text.matchAll(/npx shadcn@[^\s`"']+/g)) {
        expect(command, `${file} runs ${command}`).toBe(SHADCN)
      }
    }
  })

  it("documents the release install command in the README and the skill", () => {
    for (const file of ["README.md", "skills/hokusai/SKILL.md"]) {
      expect(documents.get(file), file).toContain(`${SHADCN} init ${RELEASE_BASE_URL}/hokusai.json`)
    }
  })
})
