/**
 * What the end-to-end install tests share: running commands, serving the release build of the
 * registry at the release's own path, and scaffolding fresh Vite and Next.js apps the way a user
 * does.
 */
import { spawn } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"
import path from "node:path"

import { RELEASE_BASE_URL, releaseBaseUrl, VERSION } from "../../registry/release.ts"
import { buildAll, type Outputs } from "./build.ts"

export const repo = path.resolve(import.meta.dirname, "../..")

export const step = (message: string) => console.log(`\n> ${message}`)

export function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`Assertion failed: ${message}`)
}

/** The environment every command runs in: non-interactive npm without its nags. */
function environment(extra: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  return {
    ...process.env,
    CI: "1",
    npm_config_yes: "true",
    npm_config_fund: "false",
    npm_config_audit: "false",
    ...extra,
  }
}

/** Runs a command without blocking the event loop, so the registry server keeps answering. */
export function run(
  command: string,
  args: string[],
  cwd: string,
  env?: NodeJS.ProcessEnv,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: ["ignore", "inherit", "inherit"],
      env: environment(env),
    })
    child.on("error", reject)
    child.on("exit", (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`${command} ${args.join(" ")} exited with ${code}`)),
    )
  })
}

/** Runs a command without a terminal and returns its exit code and everything it printed. */
export function capture(
  command: string,
  args: string[],
  cwd: string,
  env?: NodeJS.ProcessEnv,
): Promise<{ code: number; output: string; stdout: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: ["ignore", "pipe", "pipe"],
      env: environment(env),
    })
    let output = ""
    let stdout = ""
    const collect = (chunk: Buffer) => {
      output += chunk
      process.stdout.write(chunk)
    }
    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk
      collect(chunk)
    })
    child.stderr.on("data", collect)
    child.on("error", reject)
    child.on("close", (code) => resolve({ code: code ?? 1, output, stdout }))
  })
}

/** A registry request the local server answered: its URL path and status. */
export interface Served {
  path: string
  status: number
}

/**
 * Serves a directory of built registry files over HTTP, as raw.githubusercontent.com would,
 * recording each request in `served`.
 */
export async function serve(
  dir: string,
  served: Served[],
): Promise<{ server: Server; url: string }> {
  const server = createServer((request, response) => {
    const requested = decodeURIComponent(new URL(request.url ?? "/", "http://x").pathname)
    const file = path.join(dir, requested)
    if (!file.startsWith(dir) || !existsSync(file)) {
      served.push({ path: requested, status: 404 })
      response.writeHead(404).end()
      return
    }
    served.push({ path: requested, status: 200 })
    // raw.githubusercontent.com, where the README points, serves JSON as text/plain.
    response.writeHead(200, { "content-type": "text/plain; charset=utf-8" }).end(readFileSync(file))
  })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const { port } = server.address() as AddressInfo
  return { server, url: `http://127.0.0.1:${port}` }
}

/** The registry files of a build, by the URL they are served at. */
function published(outputs: Outputs, baseUrl: string): Map<string, string> {
  const files = new Map<string, string>()
  const configUrl = baseUrl.replace(/\/r$/, "/config")
  for (const [file, content] of outputs) {
    if (file.startsWith("public/r/")) {
      files.set(`${baseUrl}/${file.slice("public/r/".length)}`, content)
    } else if (file.startsWith("public/config/")) {
      files.set(`${configUrl}/${file.slice("public/config/".length)}`, content)
    }
  }
  return files
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url)
  assert(response.ok, `${url} answers ${response.status}`)
  return response.text()
}

/** The registry an install test installs from. */
export interface Registry {
  /** The release's base URL, on the local origin unless the test runs against the release. */
  baseUrl: string
  /** The local origin, which the Hokusai CLI reads from HOKUSAI_REGISTRY_ORIGIN. */
  origin?: string
  /** Every request the local origin answered. */
  served: Served[]
  close(): void
}

/**
 * The published release at its git tag, after checking it is this checkout's release build byte
 * for byte, or else that build served at the release's own path on a local origin, so only the
 * host differs from the release.
 */
export async function registry(work: string, release: boolean): Promise<Registry> {
  const served: Served[] = []
  if (release) {
    const baseUrl = RELEASE_BASE_URL
    step(`The registry at ${baseUrl} is this checkout's release build`)
    for (const [url, content] of published(buildAll({ root: repo, baseUrl }), baseUrl)) {
      assert((await fetchText(url)) === content, `${url} matches the release build of v${VERSION}`)
    }
    return { baseUrl, served, close: () => {} }
  }
  const registryDir = path.join(work, "registry")
  const { server, url } = await serve(registryDir, served)
  const baseUrl = releaseBaseUrl(VERSION, url)
  step(`Serve the v${VERSION} registry at ${baseUrl}`)
  for (const [fileUrl, content] of published(buildAll({ root: repo, baseUrl }), baseUrl)) {
    const target = path.join(registryDir, new URL(fileUrl).pathname)
    mkdirSync(path.dirname(target), { recursive: true })
    writeFileSync(target, content)
  }
  return { baseUrl, origin: url, served, close: () => server.close() }
}

/**
 * Checks every request the local origin answered was for a release file it has: a registry item,
 * or the configuration catalogue beside them. Returns the registry files asked for by name, and
 * the configuration files as `config/<name>`.
 */
export function assertServedFromRelease({ baseUrl, served }: Registry): Set<string> {
  const basePath = new URL(baseUrl).pathname
  const configPath = basePath.replace(/\/r$/, "/config")
  const missing = served.filter((request) => request.status !== 200)
  assert(missing.length === 0, `the CLI asked for ${missing.map((each) => each.path).join(", ")}`)
  const outside = served.filter(
    (request) =>
      !request.path.startsWith(`${basePath}/`) && !request.path.startsWith(`${configPath}/`),
  )
  assert(outside.length === 0, `the CLI asked for ${outside.map((each) => each.path).join(", ")}`)
  return new Set(
    served.map((request) =>
      request.path.startsWith(`${configPath}/`)
        ? `config/${request.path.slice(configPath.length + 1)}`
        : request.path.slice(basePath.length + 1),
    ),
  )
}

/** Scaffolds a fresh Vite React app with Tailwind v4 and the @ alias, as the shadcn Vite guide does. */
export async function scaffold(work: string, name: string): Promise<string> {
  const app = path.join(work, name)
  await run(
    "npm",
    ["create", "vite@latest", name, "--", "--template", "react-ts", "--no-interactive"],
    work,
  )
  await run("npm", ["install"], app)
  await run("npm", ["install", "tailwindcss", "@tailwindcss/vite"], app)
  writeFileSync(
    path.join(app, "vite.config.ts"),
    `import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
})
`,
  )
  writeFileSync(path.join(app, "src/index.css"), '@import "tailwindcss";\n')
  const paths = '"paths": { "@/*": ["./src/*"] }'
  const rootConfig = readFileSync(path.join(app, "tsconfig.json"), "utf8")
  writeFileSync(
    path.join(app, "tsconfig.json"),
    rootConfig.replace(/\n}\s*$/, `,\n  "compilerOptions": { ${paths} }\n}\n`),
  )
  const appConfig = readFileSync(path.join(app, "tsconfig.app.json"), "utf8")
  writeFileSync(
    path.join(app, "tsconfig.app.json"),
    appConfig.replace('"compilerOptions": {', `"compilerOptions": {\n    ${paths},`),
  )
  return app
}

/**
 * A file, with any leading "use client" directive removed. A Vite `components.json` sets
 * `rsc: false`, and shadcn strips that directive for a non-RSC framework, since Vite has no
 * server/client component split for it to mark; it does so inconsistently across files in the
 * same install, so both sides of the comparison are normalized rather than only the source.
 * The Next.js tests keep exact equality, since Next does need the directive and shadcn there
 * preserves it.
 */
export function withoutUseClientDirective(source: string): string {
  return source.replace(/^"use client"\n\n/, "")
}
