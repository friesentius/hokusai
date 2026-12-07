// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { request as httpRequest } from "node:http"
import { tmpdir } from "node:os"
import path from "node:path"

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { UsageError, VERSION } from "../packages/cli/lib/hokusai.js"
import { MAX_BODY, openBrowser, readBundle, serveSetup } from "../packages/cli/lib/serve.js"

const spawned = vi.hoisted(() => [] as unknown[][])
vi.mock("node:child_process", async (original) => ({
  ...(await original<typeof import("node:child_process")>()),
  spawn: (...args: unknown[]) => {
    spawned.push(args)
    return { on: () => {}, unref: () => {} }
  },
}))

/**
 * The CLI's local server for the visual setup, over real HTTP on a free port: what it serves,
 * and every request it must refuse. The oracle is the threat each check stands against: another
 * page in the browser (no session key, its own Origin), a page reached through another host name
 * (DNS rebinding: the Host header), a path out of the bundle, a body too large to hold, and a
 * second answer after the first was taken.
 */

let dir: string

/** A setup bundle as `npm run cli:setup` lays it out. */
function bundle(version = VERSION) {
  mkdirSync(path.join(dir, "assets"), { recursive: true })
  writeFileSync(path.join(dir, "index.html"), "<!doctype html><title>Setup</title>")
  writeFileSync(path.join(dir, "assets/app.js"), "console.log('setup')")
  writeFileSync(path.join(dir, "release.json"), JSON.stringify({ version }))
}

interface Reply {
  status: number
  type: string | undefined
  body: string
  headers: Record<string, string | string[] | undefined>
}

/** One HTTP request, with any Host header, which fetch does not allow. */
function send(
  port: number,
  options: { method?: string; path: string; headers?: Record<string, string>; body?: string },
): Promise<Reply> {
  return new Promise((resolve, reject) => {
    const request = httpRequest(
      {
        host: "127.0.0.1",
        port,
        method: options.method ?? "GET",
        path: options.path,
        headers: { host: `127.0.0.1:${port}`, ...options.headers },
      },
      (response) => {
        let body = ""
        response.on("data", (chunk) => (body += chunk))
        response.on("end", () =>
          resolve({
            status: response.statusCode ?? 0,
            type: response.headers["content-type"],
            body,
            headers: response.headers,
          }),
        )
      },
    )
    request.on("error", reject)
    if (options.body !== undefined) request.write(options.body)
    request.end()
  })
}

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "hokusai-serve-"))
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

describe("the setup bundle", () => {
  it("is refused when the package has none, or one built for another release", () => {
    expect(() => readBundle(dir)).toThrow(UsageError)
    bundle("0.0.1")
    expect(() => readBundle(dir)).toThrow(/built for v0\.0\.1/)
  })

  it("holds every file by its path, and the page at the root", () => {
    bundle()
    const { files } = readBundle(dir)
    expect([...files.keys()].toSorted()).toEqual([
      "/",
      "/assets/app.js",
      "/index.html",
      "/release.json",
    ])
  })
})

describe("the setup server", () => {
  const session = { mode: "setup", release: VERSION, preset: "ember" }
  const accepted: unknown[] = []

  async function serve() {
    bundle()
    accepted.length = 0
    const served = await serveSetup(
      readBundle(dir),
      {
        session,
        plan: (body) => ({ planned: body }),
        accept: (body) => {
          if ((body as { preset?: string }).preset !== "ember") {
            throw new UsageError("The preset is not one of this release's.")
          }
          accepted.push(body)
          return { checked: body }
        },
      },
      { path: "/?setup", interrupt: false },
    )
    const api = (method: string, route: string, body?: unknown, headers = {}) =>
      send(served.port, {
        method,
        path: route,
        headers: {
          "x-hokusai-session": served.token,
          ...(body === undefined ? {} : { "content-type": "application/json" }),
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    return { served, api }
  }

  it("listens on 127.0.0.1 only, with the key in the address's fragment", async () => {
    const { served } = await serve()
    expect(served.url).toBe(`http://127.0.0.1:${served.port}/?setup#session=${served.token}`)
    expect(served.token.length).toBeGreaterThanOrEqual(32)
    served.close()
  })

  it("serves the page and its files, and nothing outside them", async () => {
    const { served } = await serve()
    const page = await send(served.port, { path: "/?setup" })
    expect(page.status).toBe(200)
    expect(page.type).toMatch(/^text\/html/)
    expect(page.headers["content-security-policy"]).toContain("frame-ancestors 'none'")
    expect((await send(served.port, { path: "/assets/app.js" })).type).toMatch(/^text\/javascript/)
    for (const route of [
      "/../package.json",
      "/assets/../../package.json",
      "/%2e%2e/package.json",
      "/assets/missing.js",
    ]) {
      expect((await send(served.port, { path: route })).status, route).toBe(404)
    }
    served.close()
  })

  it("answers only at its own address, so another host name that resolves here is refused", async () => {
    const { served } = await serve()
    const rebound = await send(served.port, {
      path: "/",
      headers: { host: `attacker.example:${served.port}` },
    })
    expect(rebound.status).toBe(421)
    const local = await send(served.port, {
      path: "/",
      headers: { host: `localhost:${served.port}` },
    })
    expect(local.status).toBe(421)
    served.close()
  })

  it("hands the session only to a caller with the key, from its own origin", async () => {
    const { served, api } = await serve()
    expect((await send(served.port, { path: "/api/session" })).status).toBe(403)
    expect(
      (await api("GET", "/api/session", undefined, { "x-hokusai-session": "guess" })).status,
    ).toBe(403)
    expect(
      (await api("GET", "/api/session", undefined, { origin: "https://attacker.example" })).status,
    ).toBe(403)
    const answer = await api("GET", "/api/session")
    expect(answer.status).toBe(200)
    expect(JSON.parse(answer.body)).toEqual(session)
    served.close()
  })

  it("plans, refuses a body that is not JSON or too large, and keeps waiting", async () => {
    const { served, api } = await serve()
    expect(JSON.parse((await api("POST", "/api/plan", { preset: "ledger" })).body)).toEqual({
      planned: { preset: "ledger" },
    })
    const text = await send(served.port, {
      method: "POST",
      path: "/api/finish",
      headers: { "x-hokusai-session": served.token, "content-type": "text/plain" },
      body: "{}",
    })
    expect(text.status).toBe(415)
    const large = await api("POST", "/api/finish", { preset: "x".repeat(MAX_BODY) })
    expect(large.status).toBe(413)
    expect(accepted).toEqual([])
    served.close()
  })

  it("answers a result the CLI cannot use with its problems, and takes the next", async () => {
    const { served, api } = await serve()
    const refused = await api("POST", "/api/finish", { preset: "nope" })
    expect(refused.status).toBe(422)
    expect(JSON.parse(refused.body).problems).toEqual(["The preset is not one of this release's."])

    const taken = await api("POST", "/api/finish", { preset: "ember" })
    expect(taken.status).toBe(200)
    await expect(served.outcome).resolves.toEqual({
      action: "finish",
      value: { checked: { preset: "ember" } },
    })
    // The key is spent, and the server is gone: a second answer cannot land.
    await expect(api("POST", "/api/finish", { preset: "ember" })).rejects.toThrow()
    expect(accepted).toHaveLength(1)
  })

  it("ends with a cancel from the page, having taken nothing", async () => {
    const { served, api } = await serve()
    expect((await api("POST", "/api/cancel", {})).status).toBe(200)
    await expect(served.outcome).resolves.toEqual({ action: "cancel" })
    expect(accepted).toEqual([])
  })
})

describe("openBrowser", () => {
  const platform = process.platform
  const browser = process.env.BROWSER

  beforeEach(() => {
    spawned.length = 0
    delete process.env.BROWSER
  })

  afterEach(() => {
    Object.defineProperty(process, "platform", { value: platform })
    if (browser === undefined) delete process.env.BROWSER
    else process.env.BROWSER = browser
  })

  // cmd.exe does not undo the quoting Node applies to each argument, so `start` would read
  // `"\"\""` as its window title; verbatim arguments hand it the empty title "" as written.
  it("on Windows, hands cmd's start an empty title and the address verbatim", () => {
    Object.defineProperty(process, "platform", { value: "win32" })
    const url = "http://127.0.0.1:4000/?refresh#session=abc"
    openBrowser(url)
    expect(spawned).toHaveLength(1)
    const [command, args, options] = spawned[0] as [
      string,
      string[],
      { windowsVerbatimArguments?: boolean },
    ]
    expect(command).toBe("cmd")
    expect(args).toEqual(["/c", "start", '""', url])
    expect(options.windowsVerbatimArguments).toBe(true)
  })

  it("elsewhere, and with $BROWSER, passes the address as one quoted argument", () => {
    Object.defineProperty(process, "platform", { value: "linux" })
    openBrowser("http://127.0.0.1:4000/?setup#session=abc")
    process.env.BROWSER = "firefox"
    openBrowser("http://127.0.0.1:4000/?setup#session=abc")
    expect(
      spawned.map(([command, , options]) => [
        command,
        (options as { windowsVerbatimArguments?: boolean }).windowsVerbatimArguments,
      ]),
    ).toEqual([
      ["xdg-open", false],
      ["firefox", false],
    ])
  })

  it("opens nothing with BROWSER=none", () => {
    process.env.BROWSER = "none"
    openBrowser("http://127.0.0.1:4000/?setup#session=abc")
    expect(spawned).toEqual([])
  })
})
