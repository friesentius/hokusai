import { useEffect, useState } from "react"
import { SearchIcon } from "lucide-react"

import { Input } from "@/components/ui/input"

import { componentDefaults } from "../../../../registry/defaults.ts"
import { tokenByName } from "../../../../tokens/schema.ts"
import type { Builder } from "../builder.ts"
import { Section, Sections, TextRow } from "../panel/controls.tsx"
import { groups } from "../preview/catalogue.ts"
import { componentEntries, type ComponentEntry } from "./components.ts"
import { DefaultRow } from "./DefaultRow.tsx"
import type { DefaultKey, Setup } from "./state.ts"

const help = "text-xs/relaxed text-muted-foreground"

function defaultKeysOf(entry: ComponentEntry): DefaultKey[] {
  const component = entry.defaults
  if (!component) return []
  return Object.keys(componentDefaults[component].props).map((prop) => ({ component, prop }))
}

/** How many of a component's settings differ from the recommendation. */
function editedIn(entry: ComponentEntry, builder: Builder, setup: Setup): number {
  return (
    entry.tokens.filter((name) => builder.changed.has(name)).length +
    defaultKeysOf(entry).filter(setup.isChosen).length
  )
}

/** The words a token's name stands for, so a search for "corners" finds the radius tokens. */
const tokenWords: Record<string, string> = {
  radius: "corners corner radius",
  shadow: "shadow",
  width: "width size",
  inset: "edge inset floating",
  motion: "motion animation",
  size: "size",
  row: "row height",
  border: "border colour color",
  background: "fill background colour color",
}

/** What the find field matches: the component, its group and note, its settings and tokens. */
function haystack(entry: ComponentEntry): string {
  const defaults = entry.defaults
    ? Object.values(componentDefaults[entry.defaults].props).map((spec) => spec.label)
    : []
  const words = entry.tokens.flatMap((name) =>
    name.split("-").map((part) => tokenWords[part] ?? ""),
  )
  return [entry.title, entry.group, entry.note ?? "", ...entry.tokens, ...defaults, ...words]
    .join(" ")
    .toLowerCase()
}

/** A search as matched: any case, and a token searched by its CSS name, --dialog-width. */
function needleOf(query: string): string {
  return query.trim().toLowerCase().replace(/^-+/, "")
}

function Row({ entry, builder, setup }: { entry: ComponentEntry; builder: Builder; setup: Setup }) {
  const { Controls } = entry
  return (
    <>
      {entry.note ? <p className={help}>{entry.note}</p> : null}
      {defaultKeysOf(entry).map((key) => (
        <DefaultRow key={key.prop} setup={setup} entry={key} />
      ))}
      {Controls ? <Controls builder={builder} /> : null}
      {entry.tokens.length > 0 ? (
        <Sections open={[]}>
          <Section value="tokens" title="Token values">
            <p className={help}>
              The same settings as CSS values, for a value the controls above do not offer. Empty
              means the component follows the system.
            </p>
            {entry.tokens.map((name) => (
              <TextRow
                key={name}
                label={`--${name}`}
                value={builder.valueOf(name)}
                placeholder={tokenByName.get(name)?.fallback}
                changed={builder.changed.has(name)}
                onChange={(value) => builder.setToken(name, value)}
              />
            ))}
          </Section>
        </Sections>
      ) : null}
    </>
  )
}

/** The component a link opens the step at, as ?component=<slug>. */
function linkedComponent(): string | undefined {
  const id = new URLSearchParams(window.location.search).get("component")
  return componentEntries.some((entry) => entry.id === id) ? (id ?? undefined) : undefined
}

/**
 * The Components step: every component that has a setting, in the showcase's groups, each a
 * row holding all of that component's settings. A find field filters the rows; opening one
 * brings its component into view in the preview, through `onFollow`.
 */
export function ComponentsStep({
  builder,
  setup,
  onFollow,
}: {
  builder: Builder
  setup: Setup
  /** Called with a component's slug when its row opens, or a link opens the step at it. */
  onFollow: (id: string) => void
}) {
  const [linked] = useState(linkedComponent)
  const [open, setOpen] = useState<string[]>(linked ? [linked] : [])
  const [query, setQuery] = useState("")
  const needle = needleOf(query)
  const shown = componentEntries.filter((entry) => !needle || haystack(entry).includes(needle))

  // A link to a component opens its row, and the preview goes to it once it has rendered.
  useEffect(() => {
    if (!linked) return
    const frame = requestAnimationFrame(() => onFollow(linked))
    return () => cancelAnimationFrame(frame)
  }, [linked, onFollow])

  const find = (value: string) => {
    setQuery(value)
    const next = needleOf(value)
    const matches = componentEntries.filter((entry) => next && haystack(entry).includes(next))
    // A few matches open, so a search lands on the settings; the preview stays put while typing.
    if (matches.length > 0 && matches.length <= 3) setOpen(matches.map((entry) => entry.id))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="relative">
        <SearchIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          aria-label="Find a component or setting"
          placeholder="Find a component or setting"
          value={query}
          onChange={(event) => find(event.target.value)}
          className="h-8 pl-8 text-[0.8125rem] md:text-[0.8125rem]"
        />
      </div>

      {groups.map((group) => {
        const entries = shown.filter((entry) => entry.group === group)
        if (entries.length === 0) return null
        return (
          <section key={group} aria-labelledby={`group-${group}`} className="flex flex-col">
            <h2
              id={`group-${group}`}
              className="flex items-center gap-2 border-b pb-2 text-xs font-medium text-muted-foreground"
            >
              {group}
              <span className="ms-auto tabular-nums">{entries.length}</span>
            </h2>
            <Sections
              value={open}
              onValueChange={(value) => {
                const opened = value.find((id) => !open.includes(id))
                const ids = new Set(entries.map((entry) => entry.id))
                setOpen([
                  ...open.filter((id) => !ids.has(id)),
                  ...value.filter((id) => ids.has(id)),
                ])
                if (opened) onFollow(opened)
              }}
            >
              {entries.map((entry) => (
                <Section
                  key={entry.id}
                  value={entry.id}
                  title={entry.title}
                  count={editedIn(entry, builder, setup)}
                >
                  <Row entry={entry} builder={builder} setup={setup} />
                </Section>
              ))}
            </Sections>
          </section>
        )
      })}
      {shown.length === 0 ? (
        <p className={help}>
          Nothing matches. Colours, type and the system&apos;s corners, spacing and motion are in
          their own steps.
        </p>
      ) : null}

      <p className={`border-t pt-5 ${help}`}>
        Not set here, and always chosen per instance: a button&apos;s role (one primary per region),
        status badges, alert kinds, destructive actions, field orientation, icon sizes and where
        menus and popovers open. Content, handlers, disabled and loading states and accessibility
        attributes stay free too.
      </p>
    </div>
  )
}
