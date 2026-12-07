/**
 * Decides what the release workflow does for the commit it runs on.
 *
 *   node scripts/release-plan.ts
 *
 * The plan is one of:
 *
 * - release: no tag `v<version>` exists yet. Run every check, tag this commit, check the release
 *   from its tag, publish the CLI to npm and create the GitHub release.
 * - resume: `v<version>` already tags this commit, but the CLI is not on npm or the tag has no
 *   GitHub release, so an earlier run stopped after tagging. Check the release from its tag
 *   again, then publish what is missing. The tag is never moved or deleted.
 * - skip: nothing to do. The version is released, the tag is on another commit (ship the fix as
 *   the next patch version), or the run is not on main.
 *
 * It reads GITHUB_REF and GITHUB_SHA (the current branch and commit outside Actions), and
 * GITHUB_TOKEN when set. It writes the plan to GITHUB_OUTPUT and GITHUB_STEP_SUMMARY when set, and
 * to stdout. Any lookup it cannot answer fails the run rather than guessing.
 */
import { appendFileSync } from "node:fs"
import { spawnSync } from "node:child_process"

import cli from "../packages/cli/package.json" with { type: "json" }
import { CLI_PACKAGE, RELEASE_TAG, REPOSITORY, VERSION } from "../registry/release.ts"

const RELEASE_REF = "refs/heads/main"

type Mode = "release" | "resume" | "skip"

function git(...args: string[]): { status: number | null; stdout: string } {
  const result = spawnSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] })
  if (result.error) throw result.error
  return { status: result.status, stdout: result.stdout.trim() }
}

/** The commit the remote's release tag points at, or undefined when the remote has no such tag. */
function remoteTagCommit(tag: string): string | undefined {
  const { status, stdout } = git(
    "ls-remote",
    "--tags",
    "--exit-code",
    "origin",
    `refs/tags/${tag}`,
    `refs/tags/${tag}^{}`,
  )
  // --exit-code: 2 means no matching ref; anything else but 0 is a failed lookup.
  if (status === 2) return undefined
  if (status !== 0) throw new Error(`git ls-remote failed (exit ${status}) looking up ${tag}`)
  const refs = new Map(
    stdout.split("\n").map((line) => {
      const [commit = "", ref = ""] = line.split("\t")
      return [ref, commit] as const
    }),
  )
  // An annotated tag lists the commit it tags as `<tag>^{}`; a lightweight tag is the commit.
  const commit = refs.get(`refs/tags/${tag}^{}`) ?? refs.get(`refs/tags/${tag}`)
  if (!commit) throw new Error(`git ls-remote answered without ${tag}:\n${stdout}`)
  return commit
}

/** Whether a GET answers 200 (true) or 404 (false). Any other answer fails the run. */
async function exists(url: string, headers: Record<string, string> = {}): Promise<boolean> {
  const response = await fetch(url, { headers })
  if (response.status === 200) return true
  if (response.status === 404) return false
  throw new Error(`GET ${url} answered ${response.status} ${response.statusText}`)
}

interface Plan {
  mode: Mode
  reason: string
  /** Whether npm already has this version of the CLI. */
  published: boolean
  /** Whether the tag already has a GitHub release. */
  released: boolean
}

async function decide(): Promise<Plan> {
  if (cli.version !== VERSION) {
    throw new Error(
      `package.json is ${VERSION} but packages/cli/package.json is ${cli.version}: release both as one version`,
    )
  }
  const ref = process.env.GITHUB_REF ?? `refs/heads/${git("branch", "--show-current").stdout}`
  const sha = process.env.GITHUB_SHA ?? git("rev-parse", "HEAD").stdout
  const repository = process.env.GITHUB_REPOSITORY ?? REPOSITORY
  const token = process.env.GITHUB_TOKEN

  const tagged = remoteTagCommit(RELEASE_TAG)
  const published = await exists(`https://registry.npmjs.org/${CLI_PACKAGE}/${VERSION}`)
  const released = await exists(
    `https://api.github.com/repos/${repository}/releases/tags/${RELEASE_TAG}`,
    {
      accept: "application/vnd.github+json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  )
  console.log(`version ${VERSION}, run on ${ref} at ${sha}`)
  console.log(`tag ${RELEASE_TAG}: ${tagged ? `at ${tagged}` : "none"}`)
  console.log(`npm ${CLI_PACKAGE}@${VERSION}: ${published ? "published" : "not published"}`)
  console.log(`GitHub release ${RELEASE_TAG}: ${released ? "exists" : "none"}`)

  const missing = published ? "has no GitHub release" : `is not on npm`
  let mode: Mode
  let reason: string
  if (!tagged) {
    mode = "release"
    reason = `${RELEASE_TAG} is not tagged yet`
  } else if (published && released) {
    mode = "skip"
    reason = `${RELEASE_TAG} is already released`
  } else if (tagged === sha) {
    mode = "resume"
    reason = `${RELEASE_TAG} tags this commit but ${missing}`
  } else {
    console.log(
      `::warning::${RELEASE_TAG} tags ${tagged}, not this commit, and ${missing}. A release tag is never moved: bump the version to release the fix as the next patch.`,
    )
    mode = "skip"
    reason = `${RELEASE_TAG} tags another commit and ${missing}`
  }

  if (mode !== "skip" && ref !== RELEASE_REF) {
    reason = `would ${mode} (${reason}), but releases run only on ${RELEASE_REF}, not ${ref}`
    mode = "skip"
  }
  return { mode, reason, published, released }
}

const { mode, reason, published, released } = await decide()
console.log(`plan: ${mode} - ${reason}`)
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `mode=${mode}\nversion=${VERSION}\npublished=${published}\nreleased=${released}\n`,
  )
}
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `**Release plan: ${mode}.** ${reason}.\n`)
}
