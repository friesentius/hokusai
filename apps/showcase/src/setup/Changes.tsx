import { useEffect, useState } from "react"
import { ChevronDownIcon, DownloadIcon, PencilIcon, SendIcon, Undo2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"

import type { Change, HokusaiConfig } from "../../../../packages/cli/lib/config.js"
import type { PlannedChange } from "../../../../packages/cli/lib/refresh.js"
import { HOKUSAI } from "../../../../registry/release.ts"
import type { Preset } from "../../../../tokens/preset.ts"
import { tokenByName, type TokenName } from "../../../../tokens/schema.ts"
import type { Builder } from "../builder.ts"
import { CopyButton } from "../panel/CopyButton.tsx"
import type { Cli } from "./cli.ts"
import { ComparePreview } from "./ComparePreview.tsx"
import { changesBetween, configText, download, PROPOSAL_FILE, type SetupValues } from "./config.ts"
import { componentDefaults, type DefaultsComponent } from "../../../../registry/defaults.ts"
import {
  defaultLabel,
  formatDefault,
  stepTokens,
  type DefaultKey,
  type Setup,
  type StepId,
} from "./state.ts"

const heading = "text-[0.9375rem] font-semibold tracking-tight"
const row = "flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 border-b py-2 last:border-b-0"
const pre =
  "max-h-96 overflow-auto rounded-lg border bg-muted px-3.5 py-3 font-mono text-xs leading-relaxed whitespace-pre text-foreground"

function Value({ value, colour }: { value: string; colour: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      {colour && value !== "unset" ? (
        <span
          aria-hidden
          className="size-3.5 shrink-0 rounded-sm border"
          style={{ background: value }}
        />
      ) : null}
      <span className="min-w-0 truncate" title={value}>
        {value}
      </span>
    </span>
  )
}

/** A change's identity, the same in this page's list and in the CLI's plan. */
function keyOf(change: Change): string {
  if (change.kind === "token") return `token.${change.group}.${change.name}`
  if (change.kind === "default") return `default.${change.component}.${change.prop}`
  if (change.kind === "theme") return `theme.${change.theme}`
  if (change.kind === "theme-token") return `theme.${change.theme}.${change.name}`
  return "preset"
}

/** Up to three places, as `file:line`, and how many more. */
function places(list: { file: string; line: number }[]): string {
  const shown = list.slice(0, 3).map((place) => `${place.file}:${place.line}`)
  return list.length > 3 ? `${shown.join(", ")} and ${list.length - 3} more` : shown.join(", ")
}

/** Where a change lands in the project's code, as the CLI found it. */
function impactOf(planned: PlannedChange | undefined): string | undefined {
  const impact = planned?.impact
  if (!impact) return undefined
  if ("follow" in impact) {
    const parts = [
      impact.follow === 0
        ? "No call site leaves it out."
        : `${impact.follow} call site${impact.follow === 1 ? "" : "s"} in ${impact.followFiles} file${impact.followFiles === 1 ? "" : "s"} leave${impact.follow === 1 ? "s" : ""} it out and change${impact.follow === 1 ? "s" : ""}.`,
    ]
    if (impact.pinned.length) {
      parts.push(
        `${impact.pinned.length} pass${impact.pinned.length === 1 ? "es" : ""} a value of ${impact.pinned.length === 1 ? "its" : "their"} own and stay${impact.pinned.length === 1 ? "s" : ""}: ${places(impact.pinned)}.`,
      )
    }
    if (impact.unknown.length) {
      parts.push(
        `${impact.unknown.length} may pass one as the app runs: ${places(impact.unknown)}.`,
      )
    }
    return parts.join(" ")
  }
  if (impact.shadowed.length) {
    return `${impact.shadowed.length} className override${impact.shadowed.length === 1 ? " replaces" : "s replace"} it: ${places(impact.shadowed)}.`
  }
  return undefined
}

/** One change as a row: what it is, its value now and proposed, and a way to keep it as it is. */
function ChangeRow({
  change,
  impact,
  onKeep,
}: {
  change: Change
  impact?: string
  onKeep: () => void
}) {
  let label: string
  let detail: string
  let from: string
  let to: string
  let colour = false
  if (change.kind === "preset") {
    label = "Preset"
    detail = "Every token moves to the new preset's value, unless changed below"
    from = change.from
    to = change.to
  } else if (change.kind === "default") {
    const key: DefaultKey = { component: change.component as DefaultsComponent, prop: change.prop }
    label = `${componentDefaults[key.component].label}: ${defaultLabel(key).toLowerCase()}`
    detail = `defaults.${change.component}.${change.prop}`
    from = formatDefault(key, change.from)
    to = formatDefault(key, change.to)
  } else if (change.kind === "theme") {
    label = `Theme ${change.theme}`
    detail = `data-theme="${change.theme}"`
    from = change.from ?? "none"
    to = change.to ?? "removed"
  } else if (change.kind === "theme-token") {
    label = `--${change.name}`
    detail = `Theme ${change.theme}`
    from = change.from ?? "unset"
    to = change.to ?? "unset"
    colour = tokenByName.get(change.name as never)?.kind === "color"
  } else {
    label = `--${change.name}`
    detail =
      change.group === "light" || change.group === "dark"
        ? `${change.group === "light" ? "Light" : "Dark"} mode`
        : (tokenByName.get(change.name as never)?.description ?? "")
    from = change.from ?? "unset"
    to = change.to ?? "unset"
    colour = tokenByName.get(change.name as never)?.kind === "color"
  }
  return (
    <li className={row}>
      <span className="flex min-w-0 basis-full flex-col sm:flex-1 sm:basis-auto">
        <span className="truncate text-sm font-medium">{label}</span>
        <span className="truncate text-xs text-muted-foreground">{detail}</span>
      </span>
      <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-sm sm:w-80 sm:flex-none">
        <span className="text-muted-foreground line-through decoration-muted-foreground/60">
          <Value value={from} colour={colour} />
        </span>
        <span aria-label="becomes" className="text-muted-foreground">
          {"->"}
        </span>
        <Value value={to} colour={colour} />
      </span>
      <Button
        variant="ghost"
        size="sm"
        className="shrink-0"
        aria-label={`Keep ${label} as it is`}
        onClick={onKeep}
      >
        <Undo2Icon aria-hidden />
        Keep
      </Button>
      {impact ? (
        <p className="basis-full pb-1 text-xs text-pretty text-muted-foreground">{impact}</p>
      ) : null}
    </li>
  )
}

/**
 * A refresh's review: every change the proposal makes to the project's hokusai.json, its
 * components as they are now beside the proposal, and the file to hand to `refresh`.
 */
export function Changes({
  builder,
  setup,
  project,
  themes,
  onThemes,
  cli,
  adopted = false,
  onApply,
}: {
  builder: Builder
  setup: Setup
  project: SetupValues
  /** The named themes the proposal ends with: the project's, with any change it was run with. */
  themes: SetupValues["themes"]
  onThemes: (themes: SetupValues["themes"]) => void
  /** The CLI that opened the page: it says where each change lands, and applies the proposal. */
  cli?: Cli
  /** Whether the project has no hokusai.json yet, so applying adopts it. */
  adopted?: boolean
  onApply: () => void
}) {
  const proposal: SetupValues = {
    base: builder.base,
    tokens: builder.draft,
    defaults: setup.defaults,
    themes,
  }
  const changes = changesBetween(project, proposal)
  const text = configText(proposal)
  const tokensOf = (step: StepId) =>
    changes.filter(
      (each) => each.kind === "token" && stepTokens[step].includes(each.name as TokenName),
    )
  const all: { title: string; step?: StepId; rows: Change[] }[] = [
    { title: "Preset", step: "preset", rows: changes.filter((each) => each.kind === "preset") },
    {
      title: "Defaults",
      step: "components",
      rows: changes.filter((each) => each.kind === "default"),
    },
    { title: "Colour", step: "colour", rows: tokensOf("colour") },
    { title: "Shape", step: "shape", rows: tokensOf("shape") },
    { title: "Type", step: "type", rows: tokensOf("type") },
    { title: "Motion", step: "motion", rows: tokensOf("motion") },
    { title: "Component tokens", step: "components", rows: tokensOf("components") },
    // No step edits a theme: they come from hokusai.json and the proposal refresh was run with.
    {
      title: "Themes",
      rows: changes.filter((each) => each.kind === "theme" || each.kind === "theme-token"),
    },
  ]
  // Keeping a change puts its value back to what the project has now, so the proposal drops it.
  const keep = (change: Change) => {
    if (change.kind === "preset") builder.returnToPreset(change.from)
    else if (change.kind === "default") {
      setup.setDefault(
        { component: change.component as DefaultsComponent, prop: change.prop },
        change.from,
      )
    } else if (change.kind === "token") {
      builder.setTokenIn(change.group, change.name as TokenName, change.from)
    } else {
      const next = structuredClone(themes ?? {})
      const was = project.themes?.[change.theme]
      if (change.kind === "theme") {
        // A theme added goes; one taken out comes back; one in another mode goes back to its own.
        if (!was) delete next[change.theme]
        else next[change.theme] = { ...(next[change.theme] ?? was), mode: was.mode }
      } else {
        const theme = next[change.theme]
        if (theme) {
          const tokens = { ...theme.tokens }
          if (change.from === null) delete tokens[change.name]
          else tokens[change.name] = change.from
          next[change.theme] = { ...theme, tokens }
        }
      }
      onThemes(next)
    }
  }
  const groups = all.filter((group) => group.rows.length > 0)

  // With a new preset most tokens just move to its values: those fold away under their group,
  // and the tokens set apart from it stay in view.
  const presetChange = changes.find((each) => each.kind === "preset")
  const follows = (change: Change) => {
    if (!presetChange || change.kind !== "token") return false
    const own =
      change.group === "components"
        ? (builder.base.components[change.name as keyof Preset["components"]] ?? null)
        : (builder.base[change.group] as Record<string, string>)[change.name]
    return change.to === own
  }
  const [unfolded, setUnfolded] = useState<ReadonlySet<string>>(new Set())
  const unfold = (title: string) =>
    setUnfolded((current) => {
      const next = new Set(current)
      if (next.has(title)) next.delete(title)
      else next.add(title)
      return next
    })
  const command = `${HOKUSAI} refresh --config ./${PROPOSAL_FILE}`

  // Where each change lands, from the CLI that opened the page, for the proposal as it stands.
  const [plan, setPlan] = useState<{ text: string; changes: Map<string, PlannedChange> }>()
  useEffect(() => {
    if (!cli) return
    let live = true
    const timer = window.setTimeout(() => {
      cli.plan(JSON.parse(text) as HokusaiConfig).then(
        (planned) =>
          live && setPlan({ text, changes: new Map(planned.map((each) => [keyOf(each), each])) }),
        () => live && setPlan(undefined),
      )
    }, 200)
    return () => {
      live = false
      window.clearTimeout(timer)
    }
  }, [cli, text])
  const planned = plan?.text === text ? plan.changes : undefined

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10 px-5 pt-10 pb-20 sm:px-10">
      <div className="flex max-w-3xl flex-col gap-2">
        <p className="text-[0.8125rem] font-medium text-muted-foreground">Nothing is written yet</p>
        <h1 className="text-3xl leading-tight font-semibold tracking-tight">Review the changes</h1>
        <p className="text-[0.9375rem] text-pretty text-muted-foreground">
          {changes.length === 0
            ? "The proposal is what your hokusai.json already says. Go back to any step to change something."
            : `${changes.length} change${changes.length === 1 ? "" : "s"} to your hokusai.json. ${cli ? "Each one says where it lands in your code." : "Running the refresh shows where each one lands in your code before it writes anything."}`}
          {adopted
            ? " Your project has no hokusai.json yet: applying writes one, read back from the project as it is."
            : ""}
        </p>
      </div>

      <section aria-labelledby="changes-list" className="flex flex-col gap-5">
        <h2 id="changes-list" className={heading}>
          Every change
        </h2>
        {groups.length === 0 ? (
          <p className="text-sm text-muted-foreground">No changes yet.</p>
        ) : (
          groups.map((group) => (
            <div key={group.title} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[0.8125rem] font-medium">
                  {group.title}{" "}
                  <span className="text-muted-foreground tabular-nums">{group.rows.length}</span>
                </h3>
                {group.step ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => group.step && setup.setStep(group.step)}
                  >
                    <PencilIcon aria-hidden />
                    Edit
                  </Button>
                ) : null}
              </div>
              {group.rows.some((change) => !follows(change) || unfolded.has(group.title)) ? (
                <ul className="flex flex-col rounded-lg border bg-card px-4">
                  {group.rows
                    .filter((change) => !follows(change) || unfolded.has(group.title))
                    .map((change) => (
                      <ChangeRow
                        key={keyOf(change)}
                        change={change}
                        impact={impactOf(planned?.get(keyOf(change)))}
                        onKeep={() => keep(change)}
                      />
                    ))}
                </ul>
              ) : null}
              {group.rows.some(follows) ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="-ms-2.5 self-start"
                  aria-expanded={unfolded.has(group.title)}
                  onClick={() => unfold(group.title)}
                >
                  <ChevronDownIcon
                    aria-hidden
                    className={unfolded.has(group.title) ? "rotate-180" : undefined}
                  />
                  {unfolded.has(group.title)
                    ? `Fold the ${group.rows.filter(follows).length} that follow ${builder.base.label}`
                    : `Show ${group.rows.filter(follows).length} that follow ${builder.base.label}`}
                </Button>
              ) : null}
            </div>
          ))
        )}
      </section>

      <section aria-labelledby="changes-compare" className="flex flex-col gap-4">
        <h2 id="changes-compare" className={heading}>
          Before and after
        </h2>
        <div className="grid gap-5 lg:grid-cols-2">
          <ComparePreview
            label="Now"
            tokens={project.tokens}
            mode={builder.mode}
            pinned={project.defaults}
          />
          <ComparePreview label="Proposed" tokens={builder.draft} mode={builder.mode} />
        </div>
      </section>

      <section aria-labelledby="changes-apply" className="flex max-w-3xl flex-col gap-3">
        <h2 id="changes-apply" className={heading}>
          Apply it
        </h2>
        {cli ? (
          <>
            <p className="text-sm text-pretty text-muted-foreground">
              The Hokusai CLI that opened this page writes hokusai.json, the stylesheet&apos;s
              tokens and the defaults module together, and lists them to commit. Call sites that
              pass a value of their own keep it: review them after.
            </p>
            <Button
              className="self-start"
              onClick={onApply}
              disabled={changes.length === 0 && !adopted}
            >
              <SendIcon aria-hidden />
              Apply the changes
            </Button>
          </>
        ) : (
          <>
            <p className="text-sm text-pretty text-muted-foreground">
              Download the proposal into your project and run the refresh there. It lists every
              change again with the call sites that follow it and the ones that keep their own
              value, and writes hokusai.json, the stylesheet&apos;s tokens and the defaults module
              together only when you say yes.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => download(text, PROPOSAL_FILE)} disabled={changes.length === 0}>
                <DownloadIcon aria-hidden />
                Download {PROPOSAL_FILE}
              </Button>
              <CopyButton text={command} label="Copy command" />
            </div>
            <pre className={pre}>{command}</pre>
          </>
        )}
        <h3 className="mt-2 text-[0.8125rem] font-medium">
          {cli ? "hokusai.json" : PROPOSAL_FILE}
        </h3>
        <pre className={pre}>{text}</pre>
      </section>
    </div>
  )
}
