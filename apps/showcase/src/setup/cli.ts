/*
 * The setup as the Hokusai CLI serves it (`init --open`, `refresh --open`): the CLI opens the
 * page with a one-time session key in the address's fragment, which never leaves the browser
 * except in the header of the page's own calls back to the CLI.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

import type { HokusaiConfig } from "../../../../packages/cli/lib/config.js"
import type { PlannedChange } from "../../../../packages/cli/lib/refresh.js"

/** What the CLI hands the page. */
export type CliSession =
  | { mode: "setup"; release: string; preset: string }
  | {
      mode: "refresh"
      release: string
      /** The project's hokusai.json now, or what refresh read back from a project without one. */
      current: HokusaiConfig
      /** What the person ran refresh with: the current one, or a proposal they passed. */
      proposal: HokusaiConfig
      /** Whether the project had no hokusai.json, so refresh adopts it as it applies. */
      adopted: boolean
    }

/** Where the page stands with the CLI. */
export type CliState =
  | { status: "loading" }
  | { status: "ready"; session: CliSession }
  /** The CLI took the result and is writing it: the page's work is done. */
  | { status: "finished"; session: CliSession }
  | { status: "cancelled" }
  /** The CLI is gone, or the key is not its own: run the command again. */
  | { status: "failed"; problems: string[] }

/** The session key in the address, when the CLI opened the page. */
export function sessionKey(): string | undefined {
  return new URLSearchParams(window.location.hash.slice(1)).get("session") ?? undefined
}

/** A call to the CLI, and the problems it answers with when it refuses. */
async function call<T>(key: string, path: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        "x-hokusai-session": key,
        ...(body === undefined ? {} : { "content-type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new CliError([
      "The Hokusai CLI is not answering. It may have stopped: run the command again.",
    ])
  }
  const answer = (await response.json().catch(() => ({}))) as { problems?: string[] }
  if (!response.ok) {
    throw new CliError(answer.problems ?? [`The Hokusai CLI answered ${response.status}.`])
  }
  return answer as T
}

export class CliError extends Error {
  readonly problems: string[]
  constructor(problems: string[]) {
    super(problems.join(" "))
    this.problems = problems
  }
}

export interface Cli {
  state: CliState
  /** Where each change of a proposal lands in the project, as `refresh` lists it. */
  plan: (config: HokusaiConfig) => Promise<PlannedChange[]>
  /** Hands the CLI the result. Throws the problems the CLI found with it. */
  finish: (config: HokusaiConfig) => Promise<void>
  /** Tells the CLI to stop, writing nothing. When the CLI is gone, the page says so. */
  cancel: () => Promise<void>
}

/**
 * The page's link to the CLI that opened it, or undefined when no CLI did. `onSession` takes
 * what the CLI hands the page, before the page shows it, and returns the reasons it cannot
 * use it, if any.
 */
export function useCli(onSession: (session: CliSession) => string[] | void): Cli | undefined {
  const [key] = useState(sessionKey)
  const [state, setState] = useState<CliState>({ status: "loading" })
  const handOver = useRef(onSession)
  useLayoutEffect(() => {
    handOver.current = onSession
  })

  useEffect(() => {
    if (!key) return
    let live = true
    call<CliSession>(key, "/api/session").then(
      (session) => {
        if (!live) return
        const problems = handOver.current(session)
        setState(problems?.length ? { status: "failed", problems } : { status: "ready", session })
      },
      (error: unknown) =>
        live &&
        setState({
          status: "failed",
          problems: error instanceof CliError ? error.problems : [String(error)],
        }),
    )
    return () => {
      live = false
    }
  }, [key])

  const plan = useCallback(
    async (config: HokusaiConfig) =>
      key ? (await call<{ changes: PlannedChange[] }>(key, "/api/plan", config)).changes : [],
    [key],
  )
  const finish = useCallback(
    async (config: HokusaiConfig) => {
      if (!key) return
      await call(key, "/api/finish", config)
      setState((current) =>
        current.status === "ready" ? { status: "finished", session: current.session } : current,
      )
    },
    [key],
  )
  const cancel = useCallback(async () => {
    if (!key) return
    try {
      await call(key, "/api/cancel", {})
      setState({ status: "cancelled" })
    } catch (error) {
      setState({
        status: "failed",
        problems: error instanceof CliError ? error.problems : [String(error)],
      })
    }
  }, [key])

  return key ? { state, plan, finish, cancel } : undefined
}
