/**
 * The visual setup, served from this package to the person's browser. A local server, bound to
 * 127.0.0.1 on a free port, serves the setup page built into the package and a small API the
 * page calls with a one-time session key: it reads what the CLI hands it, asks the CLI where a
 * change lands, and hands back the hokusai.json it ends with. Nothing is written to the project
 * until that last call; the CLI writes it, as it would from a file.
 */
import { spawn } from "node:child_process"
import { randomBytes, timingSafeEqual } from "node:crypto"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { createServer } from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { UsageError, VERSION } from "./hokusai.js"

/** Where the package keeps the setup page, built when the package is packed. */
export const SETUP_DIR = fileURLToPath(new URL("../setup", import.meta.url))

/** The header the page sends its session key in. A page on another origin cannot send it. */
export const SESSION_HEADER = "x-hokusai-session"

/** The largest request body the API reads: a hokusai.json is a few kilobytes. */
export const MAX_BODY = 1024 * 1024

/** @type {Record<string, string>} */
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
}

/** What every response carries: never cached, never framed, never sniffed, never referred. */
const SECURITY_HEADERS = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "content-security-policy":
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
}

/**
 * @typedef {{ body: Buffer, type: string }} StaticFile
 * @typedef {{ files: Map<string, StaticFile> }} Bundle
 * @typedef {{ action: "finish", value: unknown } | { action: "cancel" } | { action: "interrupt" }} Outcome
 * @typedef {{
 *   session: object,
 *   accept: (body: unknown) => unknown,
 *   plan?: (body: unknown) => unknown,
 * }} Handlers What the page is handed, and what the CLI does with what it sends: `accept` checks
 *   the final hokusai.json and returns the value the CLI goes on with, or throws a UsageError
 *   the page shows; `plan` works out where a proposal's changes land.
 */

/**
 * Every file of the setup page, read once into memory and served by its exact path, so a request
 * never reaches the file system. Refused when the package has no setup page, or one built for
 * another release.
 * @param {string} [dir]
 * @returns {Bundle}
 */
export function readBundle(dir = SETUP_DIR) {
  const manifest = path.join(dir, "release.json")
  if (!existsSync(path.join(dir, "index.html")) || !existsSync(manifest)) {
    throw new UsageError(
      "This copy of the Hokusai CLI has no visual setup: it is built into the package when the package is packed. Run the command without --open.",
    )
  }
  /** @type {{ version?: unknown }} */
  const { version } = JSON.parse(readFileSync(manifest, "utf8"))
  if (version !== VERSION) {
    throw new UsageError(
      `This CLI is Hokusai v${VERSION}, but its visual setup was built for v${String(version)}. Reinstall the CLI.`,
    )
  }
  /** @type {Map<string, StaticFile>} */
  const files = new Map()
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue
    const file = path.join(entry.parentPath, entry.name)
    const type = TYPES[path.extname(file)]
    if (!type) continue
    const route = `/${path.relative(dir, file).split(path.sep).join("/")}`
    files.set(route, { body: readFileSync(file), type })
  }
  const index = files.get("/index.html")
  if (index) files.set("/", index)
  return { files }
}

/**
 * Reads a request's JSON body, up to MAX_BODY.
 * @param {import("node:http").IncomingMessage} request
 * @returns {Promise<unknown>}
 */
function readJson(request) {
  return new Promise((resolve, reject) => {
    if (Number(request.headers["content-length"] ?? 0) > MAX_BODY) {
      reject(new HttpError(413, "The request is too large."))
      request.resume()
      return
    }
    /** @type {Buffer[]} */
    const chunks = []
    let size = 0
    request.on("data", (/** @type {Buffer} */ chunk) => {
      size += chunk.length
      // Read to the end, so the answer reaches the page, but keep nothing past the limit.
      if (size <= MAX_BODY) chunks.push(chunk)
    })
    request.on("end", () => {
      if (size > MAX_BODY) {
        reject(new HttpError(413, "The request is too large."))
        return
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")))
      } catch {
        reject(new HttpError(400, "The request is not JSON."))
      }
    })
    request.on("error", reject)
  })
}

class HttpError extends Error {
  /**
   * @param {number} status
   * @param {string} message
   */
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

/** Does nothing: what a callback is before it is set. */
const noop = () => {}

/**
 * Whether two strings are the same, in time that does not depend on where they differ.
 * @param {string} a
 * @param {string} b
 */
function same(a, b) {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

/**
 * Serves the setup page and its API until the page finishes or cancels, or Ctrl+C. The session
 * key is spent by the first finish or cancel the CLI accepts.
 * @param {Bundle} bundle
 * @param {Handlers} handlers
 * @param {{ path: string, interrupt?: boolean }} page The page's address, such as `/?setup`, and
 *   whether Ctrl+C ends the wait.
 * @returns {Promise<{ url: string, port: number, token: string, outcome: Promise<Outcome>, close: () => void }>}
 */
export async function serveSetup(bundle, handlers, page) {
  const token = randomBytes(24).toString("base64url")
  let spent = false
  let settle = /** @type {(outcome: Outcome) => void} */ (noop)
  /** @type {Promise<Outcome>} */
  const outcome = new Promise((resolve) => (settle = resolve))
  let port = 0

  const server = createServer(async (request, response) => {
    /**
     * @param {number} status
     * @param {unknown} body
     */
    const json = (status, body) => {
      response.writeHead(status, {
        ...SECURITY_HEADERS,
        "content-type": "application/json; charset=utf-8",
      })
      response.end(JSON.stringify(body))
    }
    try {
      // Only this address: a page on another name that resolves here (DNS rebinding) is refused.
      if (request.headers.host !== `127.0.0.1:${port}`) {
        throw new HttpError(421, "This server answers only at its own address.")
      }
      const url = new URL(request.url ?? "/", `http://127.0.0.1:${port}`)
      if (!url.pathname.startsWith("/api/")) {
        const file = request.method === "GET" ? bundle.files.get(url.pathname) : undefined
        if (!file) throw new HttpError(404, "Not found.")
        response.writeHead(200, { ...SECURITY_HEADERS, "content-type": file.type })
        response.end(file.body)
        return
      }

      const key = request.headers[SESSION_HEADER]
      if (typeof key !== "string" || !same(key, token)) {
        throw new HttpError(403, "This page was opened by another run of the CLI.")
      }
      if (spent) throw new HttpError(410, "This session has ended. Run the command again.")
      const origin = request.headers.origin
      if (origin !== undefined && origin !== `http://127.0.0.1:${port}`) {
        throw new HttpError(403, "Requests come only from the setup page.")
      }

      if (request.method === "GET" && url.pathname === "/api/session") {
        json(200, handlers.session)
        return
      }
      if (request.method !== "POST") throw new HttpError(405, "Not allowed.")
      if (!/^application\/json\b/.test(request.headers["content-type"] ?? "")) {
        throw new HttpError(415, "Send JSON.")
      }
      const body = await readJson(request)
      // Another answer may have arrived while this body was read: only the first one counts.
      if (spent) throw new HttpError(410, "This session has ended. Run the command again.")
      if (url.pathname === "/api/plan" && handlers.plan) {
        json(200, handlers.plan(body))
        return
      }
      if (url.pathname === "/api/finish") {
        const value = handlers.accept(body)
        spent = true
        response.on("finish", () => settle({ action: "finish", value }))
        json(200, { ok: true })
        return
      }
      if (url.pathname === "/api/cancel") {
        spent = true
        response.on("finish", () => settle({ action: "cancel" }))
        json(200, { ok: true })
        return
      }
      throw new HttpError(404, "Not found.")
    } catch (error) {
      if (error instanceof HttpError) json(error.status, { problems: [error.message] })
      else if (error instanceof UsageError) json(422, { problems: [error.message] })
      else json(500, { problems: [error instanceof Error ? error.message : String(error)] })
    }
  })

  await new Promise((resolve, reject) => {
    server.once("error", reject)
    server.listen(0, "127.0.0.1", () => resolve(undefined))
  })
  const address = server.address()
  port = typeof address === "object" && address ? address.port : 0

  const interrupt = () => settle({ action: "interrupt" })
  if (page.interrupt !== false) process.once("SIGINT", interrupt)
  const close = () => {
    process.off("SIGINT", interrupt)
    server.close()
    server.closeAllConnections()
  }
  void outcome.then(close)

  return {
    url: `http://127.0.0.1:${port}${page.path}#session=${token}`,
    port,
    token,
    outcome,
    close,
  }
}

/**
 * Opens an address in the person's browser: the one $BROWSER names, or the system's. With
 * BROWSER=none it opens nothing, for a test or a machine without one; the CLI prints the address
 * either way.
 * @param {string} url
 */
export function openBrowser(url) {
  const chosen = process.env.BROWSER
  if (chosen === "none") return
  const windows = !chosen && process.platform === "win32"
  const [command, args] = chosen
    ? [chosen, [url]]
    : process.platform === "darwin"
      ? ["open", [url]]
      : windows
        ? ["cmd", ["/c", "start", '""', url]]
        : ["xdg-open", [url]]
  try {
    const child = spawn(command, args, {
      detached: true,
      stdio: "ignore",
      windowsVerbatimArguments: windows,
    })
    child.on("error", () => {})
    child.unref()
  } catch {
    // The address is printed; the person opens it.
  }
}
