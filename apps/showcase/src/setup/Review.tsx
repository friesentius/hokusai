import { DownloadIcon, PencilIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

import { componentDefaults, type DefaultsComponent } from "../../../../registry/defaults.ts"
import { defaultPreset } from "../../../../tokens/presets/index.ts"
import { tokenByName } from "../../../../tokens/schema.ts"
import { tokenChanges, type Builder } from "../builder.ts"
import { brandTokens } from "../themes.ts"
import { headingFonts, monoFonts, sansFonts } from "../fonts.ts"
import { Section, Sections } from "../panel/controls.tsx"
import { CopyButton } from "../panel/CopyButton.tsx"
import { download } from "./config.ts"
import { easingOptions } from "../panel/tokenValues.ts"
import { componentEntries } from "./components.ts"
import {
  configPreview,
  defaultKeys,
  defaultLabel,
  formatDefault,
  stepTokens,
  steps,
  valueOf,
  type Setup,
  type StepId,
} from "./state.ts"

function Source({ chosen }: { chosen: boolean }) {
  return chosen ? (
    <Badge className="shrink-0">Your choice</Badge>
  ) : (
    <Badge variant="outline" className="shrink-0">
      Recommended
    </Badge>
  )
}

interface Row {
  key: string
  label: string
  detail: string
  value: string
  swatch?: boolean
  /** A colour to show beside a value that is not itself one. */
  fill?: string
}

interface Group {
  step: string
  title: string
  rows: Row[]
  edit: () => void
}

/** The whole-system tokens by the names their controls give them. */
const tokenNames: Partial<Record<string, string>> = {
  radius: "Corner radius",
  spacing: "Density",
  "focus-width": "Focus ring width",
  "focus-offset": "Focus ring offset",
  "elevation-control": "Control shadow",
  "elevation-raised": "Raised shadow",
  "elevation-overlay": "Overlay shadow",
  "elevation-modal": "Modal shadow",
  "typeface-sans": "Interface typeface",
  "typeface-heading": "Headings typeface",
  "typeface-mono": "Code typeface",
  "heading-weight": "Heading weight",
  "heading-tracking": "Heading tracking",
  "motion-fast": "Fast",
  "motion-base": "Base",
  "motion-slow": "Slow",
  "motion-ease-enter": "Enter curve",
  "motion-ease-exit": "Exit curve",
  "motion-ease-standard": "Standard curve",
  "motion-pop-scale": "Pop scale",
  "motion-distance": "Rise distance",
  "motion-press-scale": "Press scale",
  "motion-press-offset": "Press offset",
}

/** A value by the name a control gives it: a typeface by its family, a curve by its name. */
function valueName(value: string): string {
  const named = [...sansFonts, ...headingFonts, ...monoFonts].find((font) => font.stack === value)
  if (named) return named.label
  return easingOptions.find((option) => option.value === value)?.label ?? value
}

const files = [
  {
    path: "hokusai.json",
    note: "The source of truth: the preset, the tokens you changed and every default. Agents read it first.",
  },
  {
    path: "src/index.css",
    note: "The :root and .dark token blocks, generated from hokusai.json.",
  },
  {
    path: "src/lib/hokusai-defaults.ts",
    note: "The defaults every component reads, generated from hokusai.json. Components you add later read it too.",
  },
]

const heading = "text-[0.9375rem] font-semibold tracking-tight"
const row = "flex min-h-11 items-center gap-3 border-b py-2 last:border-b-0"
const pre =
  "max-h-96 overflow-auto rounded-lg border bg-muted px-3.5 py-3 font-mono text-xs leading-relaxed whitespace-pre text-foreground"

/** Every choice of the setup, whether it is the user's or the recommendation, and what it writes. */
export function Review({ builder, setup }: { builder: Builder; setup: Setup }) {
  const changes = tokenChanges(builder.base, builder.draft)
  const text = configPreview(builder, setup)
  const presetChosen = builder.base.name !== defaultPreset.name

  const edit = (step: StepId, component?: string) => () => {
    const params = new URLSearchParams(window.location.search)
    if (component) params.set("component", component)
    else params.delete("component")
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${params}${window.location.hash}`,
    )
    setup.setStep(step)
  }
  const tokenRow = (change: (typeof changes)[number]): Row => ({
    key: `${change.name}-${change.mode ?? "both"}`,
    label: tokenNames[change.name] ?? `--${change.name}`,
    detail: [
      tokenNames[change.name] ? `--${change.name}` : "",
      change.mode ? `${change.mode === "light" ? "Light" : "Dark"} mode` : "",
    ]
      .filter(Boolean)
      .join(", "),
    value: valueName(change.to),
    swatch: tokenByName.get(change.name)?.kind === "color",
  })
  const groups: Group[] = []
  for (const step of ["colour", "shape", "type", "motion"] as const) {
    const names = new Set(stepTokens[step])
    const rows = changes
      .filter((change) => names.has(change.name))
      // A brand colour pick is one choice, not the ten values it recolours.
      .filter(
        (change) => !(builder.theme && (brandTokens as readonly string[]).includes(change.name)),
      )
      .map(tokenRow)
    if (step === "colour" && builder.theme) {
      rows.unshift({
        key: "theme",
        label: "Brand colour",
        detail: "Primary, focus ring and accent, in light and dark",
        value: builder.theme.label ?? builder.theme.name,
        fill: builder.draft[builder.mode].primary,
      })
    }
    const label = steps.find((each) => each.id === step)?.label ?? step
    if (rows.length > 0) groups.push({ step: label, title: label, rows, edit: edit(step) })
  }
  for (const entry of componentEntries) {
    const rows = changes
      .filter((change) => (entry.tokens as readonly string[]).includes(change.name))
      .map(tokenRow)
    if (entry.defaults) {
      const component = entry.defaults
      for (const prop of Object.keys(componentDefaults[component].props)) {
        const key = { component, prop }
        if (!setup.isChosen(key)) continue
        rows.push({
          key: `${component}.${prop}`,
          label: defaultLabel(key),
          detail: `defaults.${component}.${prop}`,
          value: formatDefault(key, valueOf(setup.defaults, key)),
        })
      }
    }
    if (rows.length > 0)
      groups.push({
        step: "Components",
        title: entry.title,
        rows,
        edit: edit("components", entry.id),
      })
  }
  const settingCount =
    componentEntries.reduce((sum, entry) => sum + entry.tokens.length, 0) + defaultKeys.length
  const systemCount = groups
    .filter((group) => group.step !== "Components")
    .reduce((sum, group) => sum + group.rows.length, 0)
  const componentCount = groups
    .filter((group) => group.step === "Components")
    .reduce((sum, group) => sum + group.rows.length, 0)

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-10 px-5 pt-10 pb-20 sm:px-10">
      <div className="flex flex-col gap-2">
        <p className="text-[0.8125rem] font-medium text-muted-foreground">Nothing is written yet</p>
        <h1 className="text-3xl leading-tight font-semibold tracking-tight">Review your setup</h1>
        <p className="text-[0.9375rem] text-pretty text-muted-foreground">
          Every choice below is yours or the recommendation. Go back to any step to change one;
          later, change them on purpose with a refresh, which shows what each change touches before
          it writes anything.
        </p>
      </div>

      <dl className="grid gap-3 sm:grid-cols-3">
        {[
          ["Preset", builder.base.label, presetChosen ? "Your choice" : "Recommended"],
          [
            "Whole system",
            systemCount === 0 ? "As the preset" : `${systemCount} changed`,
            "Colour, shape, type and motion",
          ],
          [
            "Components",
            componentCount === 0 ? "As recommended" : `${componentCount} changed`,
            `of ${settingCount} settings in ${componentEntries.length} components`,
          ],
        ].map(([term, value, note]) => (
          <div key={term} className="flex flex-col gap-1 rounded-lg border bg-card px-4 py-3">
            <dt className="text-xs text-muted-foreground">{term}</dt>
            <dd className="text-[0.9375rem] font-medium">{value}</dd>
            <dd className="text-xs text-muted-foreground">{note}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="review-choices" className="flex flex-col gap-5">
        <h2 id="review-choices" className={heading}>
          Your choices
        </h2>
        {groups.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nothing changed: every setting is {builder.base.label}&apos;s own recommendation, in
            light and dark.
          </p>
        ) : (
          groups.map((group) => (
            <div key={group.title} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[0.8125rem] font-medium">
                  <span className="text-muted-foreground">{group.step}</span>
                  {group.step === group.title ? null : ` / ${group.title}`}
                </h3>
                <Button variant="ghost" size="sm" onClick={group.edit}>
                  <PencilIcon aria-hidden />
                  Edit
                </Button>
              </div>
              <ul className="flex flex-col rounded-lg border bg-card px-4">
                {group.rows.map((item) => (
                  <li key={item.key} className={`${row} flex-wrap sm:flex-nowrap`}>
                    <span className="flex min-w-0 basis-full flex-col sm:flex-1 sm:basis-auto">
                      <span className="truncate text-sm font-medium">{item.label}</span>
                      <span className="truncate text-xs text-muted-foreground">{item.detail}</span>
                    </span>
                    <span className="flex min-w-0 flex-1 items-center gap-2 sm:justify-end">
                      {item.swatch || item.fill ? (
                        <span
                          aria-hidden
                          className="size-3.5 shrink-0 rounded-sm border"
                          style={{ background: item.fill ?? item.value }}
                        />
                      ) : null}
                      <span className="min-w-0 truncate text-end text-sm" title={item.value}>
                        {item.value || "unset"}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      <Sections open={[]}>
        <Section value="defaults" title={`All ${defaultKeys.length} component defaults`}>
          <ul className="flex flex-col rounded-lg border bg-card px-4">
            {defaultKeys.map((key) => (
              <li key={`${key.component}.${key.prop}`} className={row}>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-medium">
                    {componentDefaults[key.component as DefaultsComponent].label}
                  </span>
                  <span className="text-xs text-muted-foreground">{defaultLabel(key)}</span>
                </span>
                <span className="text-end text-sm">
                  {formatDefault(key, valueOf(setup.defaults, key))}
                </span>
                <Source chosen={setup.isChosen(key)} />
              </li>
            ))}
          </ul>
        </Section>
      </Sections>

      <section aria-labelledby="review-files" className="flex flex-col gap-3">
        <h2 id="review-files" className={heading}>
          What setup writes
        </h2>
        <p className="text-sm text-pretty text-muted-foreground">
          Commit these files together. Components you add later read the same defaults, and adding
          them never changes these files: change the system with a refresh, which shows what each
          change touches before it writes anything.
        </p>
        <ul className="flex flex-col rounded-lg border bg-card px-4">
          {files.map((file) => (
            <li key={file.path} className="flex flex-col gap-0.5 border-b py-3 last:border-b-0">
              <code className="font-mono text-[0.8125rem] font-medium">{file.path}</code>
              <span className="text-xs/relaxed text-muted-foreground">{file.note}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[0.8125rem] font-medium">hokusai.json</h3>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={text} label="Copy" />
            <Button variant="outline" size="sm" onClick={() => download(text, "hokusai.json")}>
              <DownloadIcon aria-hidden />
              Download
            </Button>
          </div>
        </div>
        <pre className={pre}>{text}</pre>
      </section>
    </div>
  )
}
