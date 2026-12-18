import { existsSync, readFileSync } from "node:fs"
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
  VERSION,
} from "../registry/release.ts"
import { buildAll } from "../scripts/lib/build.ts"

const root = path.resolve(import.meta.dirname, "..")
const outputs = buildAll({ root })
const notes = `docs/releases/${RELEASE_TAG}.md`

const read = (file: string) => [file, readFileSync(path.join(root, file), "utf8")] as const

/** Every text a user reads an install command or registry URL from. */
const documents = new Map<string, string>([
  ...outputs,
  ...["README.md", "packages/cli/README.md", "skills/hokusai/SKILL.md"].map(read),
])

/** Every document, the configuration guide and this release's note included. */
const prose = new Map<string, string>([
  ...documents,
  ...["docs/configuration.md", ...(existsSync(path.join(root, notes)) ? [notes] : [])].map(read),
])

describe("the release", () => {
  it("is a plain version, published under its own git tag", () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/)
    expect(RELEASE_BASE_URL).toBe(
      `https://raw.githubusercontent.com/friesentius/hokusai/refs/tags/v${VERSION}/public/h`,
    )
  })

  it("names its version in the registry's index, which a project's lock records", () => {
    expect(JSON.parse(outputs.get("public/h/index.json") ?? "{}").version).toBe(VERSION)
  })

  it("points every documented URL and install command at the release", () => {
    const repoUrl = new RegExp(
      `raw\\.githubusercontent\\.com/${REPOSITORY}/(\\S*?)/public/(?:h|r|config)\\b`,
      "g",
    )
    for (const [file, text] of documents) {
      for (const [, ref] of text.matchAll(repoUrl)) {
        expect(ref, `${file} links the registry at ${ref}`).toBe(`refs/tags/${RELEASE_TAG}`)
      }
      for (const [command] of text.matchAll(/npx hokusai-ui@[^\s`"']+/g)) {
        expect(command, `${file} runs ${command}`).toBe(`${HOKUSAI}@${VERSION}`)
      }
    }
  })

  it("documents the Hokusai CLI as the way to install, and migrate as the way off shadcn", () => {
    for (const file of ["README.md", "packages/cli/README.md", "skills/hokusai/SKILL.md"]) {
      expect(documents.get(file), file).toContain(`${HOKUSAI} init\n`)
      expect(documents.get(file), file).toMatch(new RegExp(`${HOKUSAI} add button `))
      expect(documents.get(file), file).toContain(`${HOKUSAI} migrate`)
      expect(documents.get(file), file).toContain("hokusai-lock.json")
    }
    for (const [file, text] of prose) {
      expect(text, file).not.toMatch(/npx shadcn/)
      expect(text, file).not.toContain("components.json records")
    }
  })

  it("never documents npx hokusai, which runs another project's package", () => {
    for (const [file, text] of prose) {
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

  it("installs with its own engine: no shadcn, two bundled packages, from its own lockfile", () => {
    expect(Object.keys(cli.dependencies).toSorted()).toEqual(["@babel/parser", "postcss"])
    expect(cli.bundleDependencies.toSorted()).toEqual(Object.keys(cli.dependencies).toSorted())
    expect(lock.name).toBe(cli.name)
    expect(lock.version).toBe(cli.version)
    expect(lock.packages[""].dependencies).toEqual(cli.dependencies)
    expect(Object.keys(lock.packages).filter((where) => where.includes("shadcn"))).toEqual([])
    for (const [name, version] of Object.entries<string>(cli.dependencies)) {
      expect(lock.packages[`node_modules/${name}`].version, name).toBe(version)
    }
  })

  it("ships the repository's licence", () => {
    expect(readFileSync(path.join(root, "packages/cli/LICENSE"), "utf8")).toBe(
      readFileSync(path.join(root, "LICENSE"), "utf8"),
    )
  })
})
