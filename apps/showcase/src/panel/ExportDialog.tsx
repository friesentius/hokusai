import { useMemo } from "react"
import { DownloadIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { recommendedDefaults } from "../../../../packages/cli/lib/config.js"
import type { ProjectDefaults } from "../../../../registry/defaults.ts"
import { HOKUSAI } from "../../../../registry/release.ts"
import { fontsFor } from "../../../../tokens/fonts.ts"
import type { Preset } from "../../../../tokens/preset.ts"
import { presetFontSetup, presetStylesheet, presetThemeItem } from "../../../../tokens/serialize.ts"
import type { Builder } from "../builder.ts"
import { catalogue, configText, download } from "../setup/config.ts"
import { CopyButton } from "./CopyButton.tsx"

/**
 * The draft as a preset of its own: renamed when edited, so it never shadows a
 * shipped one, and with the font packages of the typefaces actually chosen.
 */
function exported(builder: Builder): Preset {
  const { shared } = builder.draft
  const fonts = fontsFor([
    shared["typeface-sans"],
    shared["typeface-heading"],
    shared["typeface-mono"],
  ])
  if (!builder.edited) return builder.draft
  return {
    ...builder.draft,
    fonts,
    name: `${builder.base.name}-custom`,
    label: `${builder.base.label} custom`,
    description: `Based on ${builder.base.label}. ${builder.base.description}`,
  }
}

const code = "font-mono text-[0.8125rem] text-foreground"
/** Long commands and comments wrap inside the box, so nothing runs off its edge unseen. */
const pre =
  "rounded-lg border bg-muted px-3.5 py-3 font-mono text-xs leading-relaxed wrap-break-word whitespace-pre-wrap text-foreground"

export function ExportDialog({ builder }: { builder: Builder }) {
  const preset = useMemo(() => exported(builder), [builder])
  const css = useMemo(() => presetStylesheet(preset), [preset])
  const fonts = useMemo(() => presetFontSetup(preset), [preset])
  const item = useMemo(() => `${JSON.stringify(presetThemeItem(preset), null, 2)}\n`, [preset])
  const file = `preset-${preset.name}.json`
  // A new project's hokusai.json: the shipped preset the draft starts from, the tokens changed
  // from it, and that preset's recommended component defaults.
  const config = useMemo(
    () =>
      configText({
        base: builder.base,
        tokens: builder.draft,
        defaults: recommendedDefaults(catalogue, builder.base.name) as unknown as ProjectDefaults,
      }),
    [builder.base, builder.draft],
  )

  return (
    <Dialog>
      <DialogTrigger render={<Button size="sm" className="ml-auto" />}>Export preset</DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Export {preset.label}</DialogTitle>
          <DialogDescription>
            Move a project to it with the Hokusai CLI, which shows every change first and also sets
            up its fonts, or start a new project from its hokusai.json. Or set it up by hand:
            install the fonts, put their <code className={code}>@import</code> lines at the top of
            your stylesheet right after <code className={code}>@import "tailwindcss"</code>, and
            paste the CSS over the <code className={code}>:root</code> and{" "}
            <code className={code}>.dark</code> blocks.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[0.8125rem] font-medium">Registry item</h3>
            <Button variant="outline" size="sm" onClick={() => download(item, file)}>
              <DownloadIcon aria-hidden />
              Download {file}
            </Button>
          </div>
          <pre className={pre}>
            {HOKUSAI} refresh --preset ./{file}
          </pre>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[0.8125rem] font-medium">hokusai.json</h3>
            <Button variant="outline" size="sm" onClick={() => download(config, "hokusai.json")}>
              <DownloadIcon aria-hidden />
              Download hokusai.json
            </Button>
          </div>
          <pre className={pre}>{HOKUSAI} init --config ./hokusai.json</pre>
        </div>

        {fonts && (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[0.8125rem] font-medium">Fonts</h3>
              <CopyButton text={fonts.imports} label="Copy imports" />
            </div>
            <pre className={pre}>{fonts.install}</pre>
            <pre className={pre}>{fonts.imports}</pre>
          </div>
        )}

        <div className="flex min-h-0 flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[0.8125rem] font-medium">CSS</h3>
            <CopyButton text={css} label="Copy CSS" />
          </div>
          <pre className={`${pre} max-h-72 overflow-y-auto`}>{css}</pre>
        </div>
      </DialogContent>
    </Dialog>
  )
}
