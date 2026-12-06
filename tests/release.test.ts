import { readFileSync } from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

import cli from "../packages/cli/package.json" with { type: "json" }
import pkg from "../package.json" with { type: "json" }
import {
  CLI_PACKAGE,
  HOKUSAI,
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
  ...["README.md", "docs/shadcn.md", "packages/cli/README.md", "skills/hokusai/SKILL.md"].map(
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
      for (const [command] of text.matchAll(/npx hokusai-ui@[^\s`"']+/g)) {
        expect(command, `${file} runs ${command}`).toBe(`${HOKUSAI}@${VERSION}`)
      }
    }
  })

  it("documents the Hokusai CLI as the way to install, and shadcn's in its own doc", () => {
    for (const file of ["README.md", "packages/cli/README.md", "skills/hokusai/SKILL.md"]) {
      expect(documents.get(file), file).toContain(`${HOKUSAI} init\n`)
      expect(documents.get(file), file).toMatch(new RegExp(`${HOKUSAI} add button `))
      expect(documents.get(file), file).not.toContain("npx shadcn")
    }
    expect(documents.get("README.md")).toContain("(docs/shadcn.md)")
    expect(documents.get("docs/shadcn.md")).toContain(
      `${SHADCN} init ${RELEASE_BASE_URL}/hokusai.json`,
    )
  })

  it("never documents npx hokusai, which runs another project's package", () => {
    for (const [file, text] of documents) {
      expect(text, file).not.toMatch(/npx hokusai(?!-ui\b)/)
    }
  })
})

describe("the Hokusai CLI", () => {
  const lock = JSON.parse(readFileSync(path.join(root, "packages/cli/package-lock.json"), "utf8"))

  it("is a public package released with the registry's version, its command hokusai", () => {
    expect(pkg.private).toBe(true)
    expect(CLI_PACKAGE).toBe("hokusai-ui")
    expect(cli.version).toBe(VERSION)
    expect(cli.bin).toEqual({ hokusai: "bin/hokusai.js" })
    expect(cli).not.toHaveProperty("private")
  })

  it("bundles the exact shadcn CLI the install tests run, from its own lockfile", () => {
    expect(cli.dependencies.shadcn).toBe(SHADCN_VERSION)
    expect(cli.bundleDependencies.toSorted()).toEqual(Object.keys(cli.dependencies).toSorted())
    expect(lock.name).toBe(cli.name)
    expect(lock.version).toBe(cli.version)
    expect(lock.packages[""].dependencies).toEqual(cli.dependencies)
    expect(lock.packages["node_modules/shadcn"].version).toBe(SHADCN_VERSION)
  })

  it("depends otherwise only on packages the shadcn CLI already bundles, at the same version", () => {
    for (const [name, version] of Object.entries<string>(cli.dependencies)) {
      if (name === "shadcn") continue
      // One copy in the tree, the one shadcn's own dependencies resolve to: nothing is added.
      const copies = Object.keys(lock.packages).filter((where) =>
        where.endsWith(`node_modules/${name}`),
      )
      expect(copies, name).toEqual([`node_modules/${name}`])
      expect(lock.packages[`node_modules/${name}`].version, name).toBe(version)
    }
  })

  it("ships the repository's licence", () => {
    expect(readFileSync(path.join(root, "packages/cli/LICENSE"), "utf8")).toBe(
      readFileSync(path.join(root, "LICENSE"), "utf8"),
    )
  })
})
