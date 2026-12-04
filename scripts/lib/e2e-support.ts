/** Shared helpers for the registry's end-to-end consumer install tests. */
import { existsSync, readFileSync } from "node:fs"
import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"
import path from "node:path"
import { spawn } from "node:child_process"

/** Runs a command without blocking the event loop, so the registry server keeps answering. */
export function run(command: string, args: string[], cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: ["ignore", "inherit", "inherit"],
      env: {
        ...process.env,
        CI: "1",
        npm_config_yes: "true",
        npm_config_fund: "false",
        npm_config_audit: "false",
      },
    })
    child.on("error", reject)
    child.on("exit", (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`${command} ${args.join(" ")} exited with ${code}`)),
    )
  })
}

export function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`Assertion failed: ${message}`)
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
