import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  DownloadIcon,
  FileUpIcon,
  MoonIcon,
  SendIcon,
  RotateCcwIcon,
  SunIcon,
  XIcon,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Toaster } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

import { HOKUSAI } from "../../../../registry/release.ts"
import { defaultPreset, presets } from "../../../../tokens/presets/index.ts"
import { useChrome } from "../chrome.ts"
import { previewStyle, tokenChanges, useBuilder, type Builder } from "../builder.ts"
import { setProjectDefaults } from "../defaults-store.ts"
import { Logo } from "../Logo.tsx"
import { CopyButton } from "../panel/CopyButton.tsx"
import { TypographyControls } from "../panel/Panel.tsx"
import { Segmented } from "../panel/controls.tsx"
import { PresetPicker } from "../panel/PresetPicker.tsx"
import { PortalContext } from "../preview/portal.ts"
import { Changes } from "./Changes.tsx"
import { CliError, useCli, type Cli } from "./cli.ts"
import { ComponentsStep } from "./ComponentsStep.tsx"
import {
  configOf,
  configText,
  download,
  PROPOSAL_FILE,
  readConfig,
  valuesOf,
  type SetupValues,
} from "./config.ts"
import { Review } from "./Review.tsx"
import { SetupPreview } from "./SetupPreview.tsx"
import {
  controlSizeKeys,
  stepIndex,
  steps,
  stepTokens,
  useSetup,
  type Setup,
  type StepId,
} from "./state.ts"
import { ColourStep, MotionStep, ShapeStep } from "./SystemSteps.tsx"

/** The header's height, which a scrolled-to part of the preview clears. */
const headerHeight = 56

/** Where the preview shows a component: the element tagged with its slug in data-preview. */
function previewOf(id: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`#setup-preview [data-preview~="${id}"]`)
}

/** Scrolls the page to a part of the preview, under the header, and marks it for a moment. */
function reveal(element: HTMLElement, smooth: boolean) {
  const top = element.getBoundingClientRect().top + window.scrollY - headerHeight - 24
  window.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "instant" })
  element.dataset.followed = ""
  window.setTimeout(() => delete element.dataset.followed, 1600)
}

/** How many choices a step holds that differ from the recommendation. */
function editedIn(step: StepId, builder: Builder, setup: Setup, project?: SetupValues): number {
  if (step === "preset") return builder.base.name === startingPreset(project).name ? 0 : 1
  const names = new Set(stepTokens[step])
  const tokens = new Set(
    tokenChanges(builder.baseline, builder.draft)
      .filter((change) => names.has(change.name))
      .map((change) => change.name),
  ).size
  if (step === "components") return tokens + setup.chosenCount
  // The control size is set on Shape, and is five components' default size.
  if (step === "shape") return tokens + controlSizeKeys.filter(setup.isChosen).length
  return tokens
}

/** The preset a step's reset goes back to: the project's own, or the recommended one. */
function startingPreset(project?: SetupValues) {
  return project?.base ?? defaultPreset
}

/** Keeps the current step in view in a rail that scrolls, as on a phone. */
function scrollIntoView(element: HTMLButtonElement | null) {
  element?.scrollIntoView({ block: "nearest", inline: "nearest" })
}

/** How far a scrolling rail fades at an edge that has more steps beyond it: a step's scroll-mx-6. */
const RAIL_FADE = "1.5rem"

/**
 * Which ends of a scrolling rail hide steps, kept current as it scrolls and resizes, so the rail
 * fades there instead of cutting a step's label off at its edge.
 */
function useHiddenEnds() {
  const [ends, setEnds] = useState({ start: false, end: false })
  const ref = useCallback((rail: HTMLElement | null) => {
    if (!rail) return
    const measure = () => {
      const start = rail.scrollLeft > 1
      const end = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 1
      setEnds((was) => (was.start === start && was.end === end ? was : { start, end }))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(rail)
    if (rail.firstElementChild) observer.observe(rail.firstElementChild)
    rail.addEventListener("scroll", measure, { passive: true })
    return () => {
      observer.disconnect()
      rail.removeEventListener("scroll", measure)
    }
  }, [])
  const mask =
    ends.start || ends.end
      ? `linear-gradient(to right, ${ends.start ? `transparent, #000 ${RAIL_FADE}` : "#000"}, ${ends.end ? `#000 calc(100% - ${RAIL_FADE}), transparent` : "#000"})`
      : undefined
  return { ref, style: mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined }
}

function StepRail({
  builder,
  setup,
  project,
}: {
  builder: Builder
  setup: Setup
  project?: SetupValues
}) {
  const current = stepIndex(setup.step)
  const rail = useHiddenEnds()
  return (
    <nav
      ref={rail.ref}
      aria-label="Setup steps"
      className="min-w-0 flex-1 overflow-x-auto"
      style={rail.style}
    >
      <ol className="flex w-max items-center gap-0.5 md:gap-1 md:px-1 lg:mx-auto">
        {steps.map((step, index) => {
          const done = index < current
          const edited = editedIn(step.id, builder, setup, project) > 0
          return (
            <li
              key={step.id}
              className={cn(
                "flex items-center",
                // A rule before the steps that open a new part: the system, then components.
                (step.id === "colour" || step.id === "components" || step.id === "review") &&
                  "md:before:mx-1.5 md:before:h-4 md:before:w-px md:before:bg-border lg:before:mx-2.5",
              )}
            >
              <button
                type="button"
                ref={index === current ? scrollIntoView : undefined}
                aria-current={index === current ? "step" : undefined}
                onClick={() => setup.setStep(step.id)}
                className={cn(
                  "flex h-9 cursor-pointer scroll-mx-6 items-center rounded-md px-1 text-[0.8125rem] font-medium whitespace-nowrap text-muted-foreground focus-ring outline-none select-none md:px-2",
                  "transition-[color,background-color] duration-fast ease-standard hover:bg-accent hover:text-accent-foreground",
                  "aria-[current=step]:bg-accent aria-[current=step]:text-foreground",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border text-[0.6875rem] tabular-nums",
                    index === current && "border-foreground bg-foreground text-background",
                    done && "border-transparent bg-secondary text-secondary-foreground",
                  )}
                >
                  {done ? <CheckIcon className="size-3" /> : index + 1}
                </span>
                <span className={cn("ms-2", index !== current && "sr-only md:not-sr-only")}>
                  {step.id === "review" && project ? "Changes" : step.label}
                </span>
                {edited ? (
                  <span
                    aria-label="edited"
                    className={cn(
                      "ms-1.5 size-1.5 shrink-0 rounded-full bg-ring",
                      index !== current && "hidden md:block",
                    )}
                    title="Edited"
                  />
                ) : null}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** The controls of one step. */
function StepControls({
  builder,
  setup,
  onFollow,
}: {
  builder: Builder
  setup: Setup
  onFollow: (id: string) => void
}) {
  switch (setup.step) {
    case "preset":
      return (
        <PresetPicker
          presets={presets}
          selected={builder.base.name}
          mode={builder.mode}
          onSelect={builder.selectPreset}
        />
      )
    case "colour":
      return <ColourStep builder={builder} />
    case "shape":
      return <ShapeStep builder={builder} setup={setup} />
    case "type":
      return <TypographyControls builder={builder} />
    case "motion":
      return <MotionStep builder={builder} />
    case "components":
      return <ComponentsStep builder={builder} setup={setup} onFollow={onFollow} />
    case "review":
      return null
  }
}

function recommendationFor(builder: Builder, setup: Setup, project?: SetupValues) {
  const step = setup.step
  const edited = editedIn(step, builder, setup, project)
  if (step === "review") return undefined
  const start = startingPreset(project)
  return {
    disabled: edited === 0,
    label: project
      ? step === "preset"
        ? `Back to ${start.label}`
        : "Back to the project's values"
      : step === "preset"
        ? `Reset to recommended (${start.label})`
        : "Reset to recommended",
    unchanged: project
      ? step === "preset"
        ? `${start.label} is the project's preset`
        : "As the project has it"
      : step === "preset"
        ? `${start.label} is the recommended preset`
        : "As recommended for this preset",
    apply: () => {
      if (step === "preset") builder.selectPreset(start.name)
      else builder.resetTokens(stepTokens[step])
      if (step === "components") setup.resetDefaults()
      if (step === "shape") setup.resetDefaultKeys(controlSizeKeys)
    },
  }
}

function FinishDialog({
  open,
  onOpenChange,
  values,
  project,
  cli,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** What the setup ends with. */
  values: SetupValues
  project?: SetupValues
  /** The CLI that opened the page, which takes the result instead of a download. */
  cli?: Cli
}) {
  const [problems, setProblems] = useState<string[]>([])
  const [sending, setSending] = useState(false)
  const text = configText(values)
  const file = project ? PROPOSAL_FILE : "hokusai.json"
  const command = project ? `${HOKUSAI} refresh --config ./${PROPOSAL_FILE}` : `${HOKUSAI} init`
  const title = project ? "Your refresh is ready" : "Your setup is ready"

  if (cli) {
    const send = async () => {
      setSending(true)
      try {
        await cli.finish(configOf(values))
      } catch (error) {
        setProblems(error instanceof CliError ? error.problems : [String(error)])
      } finally {
        setSending(false)
      }
    }
    return (
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setProblems([])
          onOpenChange(next)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              {project
                ? "The Hokusai CLI that opened this page writes hokusai.json, the stylesheet's tokens and the defaults module together, and lists them to commit."
                : "The Hokusai CLI that opened this page sets your project up from it: it writes hokusai.json, the stylesheet's tokens and the defaults module, and lists them to commit."}
            </DialogDescription>
          </DialogHeader>
          <Problems problems={problems} title="The CLI did not take it:" />
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Not yet
            </Button>
            <Button onClick={send} disabled={sending}>
              <SendIcon aria-hidden />
              {project ? "Apply the changes" : "Set the project up"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {project
              ? `Download ${file} into your project and run the refresh there. It shows every change and where it lands, and writes nothing until you say yes.`
              : `Download ${file} to your project's root, beside package.json, and run init there. It sets the project up from the file and lists what to commit.`}
          </DialogDescription>
        </DialogHeader>
        <pre className="rounded-lg border bg-muted px-3.5 py-3 font-mono text-xs leading-relaxed wrap-break-word whitespace-pre-wrap text-foreground">
          {command}
        </pre>
        <DialogFooter>
          <CopyButton text={command} label="Copy command" />
          <Button onClick={() => download(text, file)}>
            <DownloadIcon aria-hidden />
            Download {file}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Reasons something could not be used, announced as they appear. */
function Problems({ problems, title }: { problems: string[]; title: string }) {
  if (!problems.length) return null
  return (
    <div role="alert" className="flex flex-col gap-1 text-[0.8125rem] text-destructive">
      <p className="font-medium">{title}</p>
      <ul className="list-disc ps-5">
        {problems.map((problem) => (
          <li key={problem}>{problem}</li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Opens a project's hokusai.json: a button that reads the file, and the reasons it cannot be
 * used when it is not one this release can apply.
 */
function OpenConfig({
  onOpen,
  variant = "outline",
}: {
  onOpen: (values: SetupValues) => void
  variant?: "outline" | "default"
}) {
  const input = useRef<HTMLInputElement>(null)
  const [problems, setProblems] = useState<string[]>([])
  return (
    <div className="flex flex-col gap-3">
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={async (event) => {
          const file = event.target.files?.[0]
          event.target.value = ""
          if (!file) return
          const read = readConfig(await file.text())
          if (read.problems) setProblems(read.problems)
          else {
            setProblems([])
            onOpen(read.values)
          }
        }}
      />
      <Button variant={variant} className="self-start" onClick={() => input.current?.click()}>
        <FileUpIcon aria-hidden />
        Open hokusai.json
      </Button>
      <Problems problems={problems} title="That file is not a hokusai.json this release can use:" />
    </div>
  )
}

/**
 * A page of its own instead of the steps: the header, and a message with what to do next.
 */
function Notice({
  builder,
  title,
  eyebrow,
  heading,
  children,
}: {
  builder: Builder
  title: string
  eyebrow: string
  heading: string
  children: ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2.5 border-b bg-card px-3 sm:px-5">
        <Logo className="size-7" />
        <span className="flex flex-col">
          <span className="text-sm leading-tight font-semibold tracking-tight">Hokusai</span>
          <span className="text-xs leading-tight text-muted-foreground">{title}</span>
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          className="ms-auto shrink-0"
          aria-label={builder.mode === "dark" ? "Light mode" : "Dark mode"}
          onClick={() => builder.setMode(builder.mode === "dark" ? "light" : "dark")}
        >
          {builder.mode === "dark" ? <SunIcon aria-hidden /> : <MoonIcon aria-hidden />}
        </Button>
      </header>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-5 pt-10 pb-16 sm:pt-16 lg:justify-center lg:py-16">
        <div className="flex flex-col gap-2">
          <p className="text-[0.8125rem] font-medium text-muted-foreground">{eyebrow}</p>
          <h1 className="text-3xl leading-tight font-semibold tracking-tight text-balance">
            {heading}
          </h1>
        </div>
        {children}
      </main>
    </div>
  )
}

const noticeText = "text-[0.9375rem] text-pretty text-muted-foreground"

/**
 * The page when the CLI opened it and the steps are not the thing to show: while it connects,
 * once it is done, and when the CLI is gone.
 */
function CliNotice({ builder, cli, title }: { builder: Builder; cli: Cli; title: string }) {
  const { state } = cli
  if (state.status === "finished") {
    const refresh = state.session.mode === "refresh"
    return (
      <Notice builder={builder} title={title} eyebrow="Done" heading="Back to your terminal">
        <p className={noticeText}>
          {refresh
            ? "The Hokusai CLI is writing hokusai.json, the stylesheet's tokens and the defaults module, and lists the files to commit together. You can close this tab."
            : "The Hokusai CLI is setting your project up: it writes hokusai.json, the stylesheet's tokens and the defaults module, and lists the files to commit together. You can close this tab."}
        </p>
      </Notice>
    )
  }
  if (state.status === "cancelled") {
    return (
      <Notice builder={builder} title={title} eyebrow="Cancelled" heading="Nothing changed">
        <p className={noticeText}>
          The Hokusai CLI stopped without writing anything. You can close this tab.
        </p>
      </Notice>
    )
  }
  if (state.status === "failed") {
    return (
      <Notice
        builder={builder}
        title={title}
        eyebrow="Not connected"
        heading="This page has lost the Hokusai CLI"
      >
        <p className={noticeText}>
          Each run of the CLI opens its own page, which works only while that run waits for it. Run
          the command again, and use the page it opens.
        </p>
        <Problems problems={state.problems} title="The CLI said:" />
      </Notice>
    )
  }
  return (
    <Notice builder={builder} title={title} eyebrow="Connecting" heading="Reading your project">
      <p className={noticeText}>Asking the Hokusai CLI for your project&apos;s design system.</p>
    </Notice>
  )
}

/** The refresh before a project is open: what it is for, and the way to open one. */
function OpenProject({
  builder,
  title,
  onOpen,
}: {
  builder: Builder
  title: string
  onOpen: (values: SetupValues) => void
}) {
  return (
    <Notice builder={builder} title={title} eyebrow="Refresh" heading="Change your design system">
      <p className={noticeText}>
        Open your project&apos;s hokusai.json. Every step starts from what it says; change what you
        like, then review each change beside how the components look now.
      </p>
      <OpenConfig onOpen={onOpen} variant="default" />
    </Notice>
  )
}

/**
 * The guided setup: the preset builder as a series of steps beside a live preview of real
 * components, ending in a review of every choice. Opened with ?setup in the address. With
 * ?refresh it changes a project's design system instead: it opens the project's hokusai.json,
 * every step starts from what it says, and the review lists each change beside the components as
 * they are now.
 */
export function SetupApp() {
  const builder = useBuilder()
  const setup = useSetup(builder)
  const [refreshing] = useState(() => new URLSearchParams(window.location.search).has("refresh"))
  // The project's hokusai.json, once one is open: what a refresh changes.
  const [project, setProject] = useState<SetupValues>()
  // The named themes the setup ends with: the project's, with any change the proposal makes.
  const [themes, setThemes] = useState<SetupValues["themes"]>()
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const [finished, setFinished] = useState(false)
  // The component the preview last went to, which the phone's Preview link goes to.
  const [followed, setFollowed] = useState<string>()
  const smooth =
    !builder.reducedMotion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches

  // Beside the panel the preview goes to the component whose row opened; on a phone, where
  // the preview is under the panel, the page stays and the Preview link goes there instead.
  const follow = useCallback(
    (id: string) => {
      setFollowed(id)
      const element = previewOf(id)
      if (element && window.matchMedia("(min-width: 48rem)").matches) reveal(element, smooth)
    },
    [smooth],
  )
  useChrome(builder.mode)

  // Every component reads its defaults from the project's defaults module, which here holds the
  // setup's choices: set before the browser paints, and the preview renders again to read them.
  useLayoutEffect(() => setProjectDefaults(setup.defaults), [setup.defaults])

  // A refresh starts from the project's values, with any proposal it was run with; the setup
  // takes a file's values as choices over its preset's recommendation.
  const open = (values: SetupValues, proposal?: SetupValues) => {
    if (refreshing) {
      builder.load(values.base, values.tokens, proposal)
      setup.load(values.defaults, proposal?.defaults)
      setProject(values)
      setThemes(proposal?.themes ?? values.themes)
    } else {
      builder.open(values.base, values.tokens)
      setup.open(values.base, values.defaults)
      setThemes(values.themes)
    }
  }

  // The CLI that opened the page (init --open, refresh --open), if one did. A refresh it opened
  // starts from the project as it is, with the proposal it was run with.
  const cli = useCli((handed) => {
    if (handed.mode === "setup") {
      builder.selectPreset(handed.preset)
      return
    }
    const current = valuesOf(handed.current)
    const proposal = valuesOf(handed.proposal)
    if (current.values && proposal.values) open(current.values, proposal.values)
    else return [...(current.problems ?? []), ...(proposal.problems ?? [])]
  })
  const session =
    cli?.state.status === "ready" || cli?.state.status === "finished"
      ? cli.state.session
      : undefined

  const index = stepIndex(setup.step)
  const step = steps[index] ?? steps[0]
  const previous = steps[index - 1]
  const next = steps[index + 1]
  const recommended = recommendationFor(builder, setup, project)
  const values: SetupValues = {
    base: builder.base,
    tokens: builder.draft,
    defaults: setup.defaults,
    themes,
  }
  const title = refreshing ? "Refresh" : "Project setup"

  if (cli && (cli.state.status !== "ready" || (refreshing && !project))) {
    return <CliNotice builder={builder} cli={cli} title={title} />
  }
  if (refreshing && !project) {
    return <OpenProject builder={builder} title={title} onOpen={open} />
  }

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-card px-3 sm:gap-3 sm:px-5">
        <div className="hidden shrink-0 items-center gap-2.5 md:flex">
          <Logo className="size-7" />
          <span className="hidden flex-col xl:flex">
            <span className="text-sm leading-tight font-semibold tracking-tight">Hokusai</span>
            <span className="text-xs leading-tight text-muted-foreground">{title}</span>
          </span>
        </div>
        <StepRail builder={builder} setup={setup} project={project} />
        <Button
          variant="ghost"
          size="icon-sm"
          className="shrink-0"
          aria-label={builder.mode === "dark" ? "Light mode" : "Dark mode"}
          onClick={() => builder.setMode(builder.mode === "dark" ? "light" : "dark")}
        >
          {builder.mode === "dark" ? <SunIcon aria-hidden /> : <MoonIcon aria-hidden />}
        </Button>
        {cli ? (
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0 max-sm:px-2"
            aria-label="Cancel, writing nothing"
            onClick={() => void cli.cancel()}
          >
            <XIcon aria-hidden />
            <span className="max-sm:hidden">Cancel</span>
          </Button>
        ) : null}
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <aside
          aria-label={`${project && step?.id === "review" ? "Changes" : step?.label} settings`}
          className="flex w-full shrink-0 flex-col border-b bg-card md:sticky md:top-14 md:h-[calc(100svh-3.5rem)] md:w-[20rem] md:border-r md:border-b-0 lg:w-[24rem]"
        >
          <div className="flex flex-col gap-5 px-5 pt-6 pb-6 md:flex-1 md:overflow-y-auto">
            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                Step {index + 1} of {steps.length}
              </p>
              <h1 className="text-xl leading-tight font-semibold tracking-tight">
                {project && step?.id === "review" ? "Changes" : step?.title}
              </h1>
              <p className="text-[0.8125rem]/relaxed text-pretty text-muted-foreground">
                {project && step?.id === "review"
                  ? "Every change to your project's hokusai.json, beside how it looks now."
                  : step?.intro}
              </p>
            </div>
            {recommended ? (
              recommended.disabled ? (
                <p className="flex h-8 items-center gap-1.5 text-[0.8125rem] text-muted-foreground">
                  <CheckIcon aria-hidden className="size-3.5" />
                  {recommended.unchanged}
                </p>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="self-start"
                  onClick={recommended.apply}
                >
                  <RotateCcwIcon aria-hidden />
                  {recommended.label}
                </Button>
              )
            ) : null}

            <div className="flex flex-col gap-4">
              {setup.step === "review" ? (
                project ? (
                  <p className="text-sm/relaxed text-pretty text-muted-foreground">
                    {cli
                      ? "Every change is listed beside the components as they are now, with where it lands in your code. Finish to apply it to your project."
                      : "Every change is listed beside the components as they are now. Finish to download the proposal and the command that applies it."}
                  </p>
                ) : (
                  <>
                    <p className="text-sm/relaxed text-pretty text-muted-foreground">
                      {cli
                        ? "Every choice is listed in the review, with the hokusai.json the setup writes. Finish to set your project up from it."
                        : "Every choice is listed in the review, with the hokusai.json the setup writes. Finish to download it and the command that sets your project up from it."}
                    </p>
                    <p className="text-sm/relaxed text-pretty text-muted-foreground">
                      Starting from a hokusai.json you already have? Open it, and every step takes
                      its values.
                    </p>
                    <OpenConfig onOpen={open} />
                  </>
                )
              ) : (
                <StepControls builder={builder} setup={setup} onFollow={follow} />
              )}
            </div>
          </div>
          <footer className="sticky bottom-0 flex items-center gap-2 border-t bg-card px-5 py-4">
            {previous ? (
              <Button variant="ghost" size="sm" onClick={() => setup.setStep(previous.id)}>
                <ArrowLeftIcon aria-hidden />
                {previous.label}
              </Button>
            ) : null}
            {setup.step === "review" ? null : (
              <a
                href="#setup-preview"
                aria-label="Show the preview"
                className={buttonVariants({ variant: "ghost", size: "sm", className: "md:hidden" })}
                onClick={(event) => {
                  const element = followed ? previewOf(followed) : null
                  if (!element) return
                  event.preventDefault()
                  reveal(element, smooth)
                }}
              >
                Preview
              </a>
            )}
            {next ? (
              <Button size="sm" className="ml-auto" onClick={() => setup.setStep(next.id)}>
                {next.id === "review" ? (project ? "Changes" : "Review") : `Next: ${next.label}`}
                <ArrowRightIcon aria-hidden />
              </Button>
            ) : (
              <Button size="sm" className="ml-auto" onClick={() => setFinished(true)}>
                <CheckIcon aria-hidden />
                {project ? "Finish refresh" : "Finish setup"}
              </Button>
            )}
          </footer>
        </aside>

        {setup.step === "review" ? (
          <main aria-label={project ? "Changes" : "Review"} className="min-w-0 flex-1">
            {project ? (
              <Changes
                builder={builder}
                setup={setup}
                project={project}
                themes={themes}
                onThemes={setThemes}
                cli={cli}
                adopted={session?.mode === "refresh" && session.adopted}
                onApply={() => setFinished(true)}
              />
            ) : (
              <Review builder={builder} setup={setup} />
            )}
          </main>
        ) : (
          <main
            id="setup-preview"
            aria-label="Preview"
            className="min-w-0 flex-1 scroll-mt-14 bg-background font-sans text-foreground [&_[data-followed]]:outline-2 [&_[data-followed]]:outline-offset-4 [&_[data-followed]]:outline-ring"
            style={previewStyle(builder.draft, builder.mode)}
          >
            <div ref={setContainer} data-motion={builder.reducedMotion ? "reduced" : undefined}>
              <PortalContext value={container}>
                <div className="mx-auto max-w-5xl px-5 pt-8 pb-20 sm:px-10 sm:pt-10">
                  <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <p className="me-auto text-[0.8125rem] font-medium text-muted-foreground">
                      Live preview: {builder.draft.label}, {builder.mode} mode
                    </p>
                    <div className="w-64">
                      <Segmented
                        label="Preview motion"
                        value={builder.reducedMotion ? "reduced" : "full"}
                        onChange={(value) => builder.setReducedMotion(value === "reduced")}
                        options={[
                          { value: "full", label: "Full motion" },
                          { value: "reduced", label: "Reduced motion" },
                        ]}
                      />
                    </div>
                  </div>
                  <SetupPreview />
                </div>
                <Toaster container={container} />
              </PortalContext>
            </div>
          </main>
        )}
      </div>
      <FinishDialog
        open={finished}
        onOpenChange={setFinished}
        values={values}
        project={project}
        cli={cli}
      />
    </div>
  )
}
