/**
 * Writes every generated file: Hokusai's registry in public/h, the release's
 * configuration catalogue and schema in public/config, the stock defaults
 * module and the skill's token, pattern and defaults references.
 *
 *   node scripts/generate.ts                 write the files
 *   node scripts/generate.ts --check         fail if any generated file is stale
 *   node scripts/generate.ts --out <dir>     write them under another directory
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"
import { parseArgs } from "node:util"

import { buildAll } from "./lib/build.ts"

const root = path.resolve(import.meta.dirname, "..")
const { values } = parseArgs({
  options: {
    check: { type: "boolean", default: false },
    out: { type: "string" },
  },
})

const outDir = values.out ? path.resolve(values.out) : root
const outputs = buildAll({ root })

if (values.check) {
  const stale: string[] = []
  for (const [file, content] of outputs) {
    const target = path.join(outDir, file)
    if (!existsSync(target) || readFileSync(target, "utf8") !== content) stale.push(file)
  }
  for (const dir of ["public/h", "public/config"]) {
    const publishedDir = path.join(outDir, dir)
    if (!existsSync(publishedDir)) continue
    for (const file of readdirSync(publishedDir)) {
      if (!outputs.has(`${dir}/${file}`)) stale.push(`${dir}/${file} (no longer generated)`)
    }
  }
  if (stale.length > 0) {
    console.error(
      `Generated files are out of date. Run "npm run generate".\n  ${stale.join("\n  ")}`,
    )
    process.exit(1)
  }
  console.log(`All ${outputs.size} generated files are up to date.`)
} else {
  rmSync(path.join(outDir, "public/config"), { recursive: true, force: true })
  rmSync(path.join(outDir, "public/h"), { recursive: true, force: true })
  for (const [file, content] of outputs) {
    const target = path.join(outDir, file)
    mkdirSync(path.dirname(target), { recursive: true })
    writeFileSync(target, content)
  }
  console.log(`Wrote ${outputs.size} files to ${path.relative(process.cwd(), outDir) || "."}`)
}
