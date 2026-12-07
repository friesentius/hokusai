import { act, renderHook, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useCli } from "../apps/showcase/src/setup/cli"

/**
 * The page's link to the CLI that opened it. The oracle is the page's contract with the person:
 * when the CLI is gone or the session spent, every call to it, the header's Cancel included,
 * ends on "This page has lost the Hokusai CLI" (the failed state) with what went wrong, rather
 * than leaving the person on steps that can no longer reach it.
 */

const session = { mode: "setup", release: "0.1.0", preset: "sumi" }

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  })
}

let cancelAnswer: () => Promise<Response>

beforeEach(() => {
  window.location.hash = "#session=key"
  vi.stubGlobal(
    "fetch",
    vi.fn((path: string) =>
      path === "/api/session" ? Promise.resolve(json(200, session)) : cancelAnswer(),
    ),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  window.location.hash = ""
})

async function connected() {
  const { result } = renderHook(() => useCli(() => undefined))
  await waitFor(() => expect(result.current?.state.status).toBe("ready"))
  return result
}

describe("useCli cancel", () => {
  it("ends on cancelled when the CLI takes it", async () => {
    cancelAnswer = () => Promise.resolve(json(200, {}))
    const result = await connected()
    await act(() => result.current!.cancel())
    expect(result.current?.state).toEqual({ status: "cancelled" })
  })

  it("ends on failed with the CLI's problems when the session is spent", async () => {
    cancelAnswer = () => Promise.resolve(json(403, { problems: ["This session is over."] }))
    const result = await connected()
    await act(() => result.current!.cancel())
    expect(result.current?.state).toEqual({ status: "failed", problems: ["This session is over."] })
  })

  it("ends on failed when the CLI has stopped answering", async () => {
    cancelAnswer = () => Promise.reject(new TypeError("Failed to fetch"))
    const result = await connected()
    await act(() => result.current!.cancel())
    expect(result.current?.state.status).toBe("failed")
    expect(result.current?.state).toMatchObject({
      problems: [expect.stringContaining("not answering")],
    })
  })
})
