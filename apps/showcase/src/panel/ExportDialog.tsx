import { useEffect, useMemo, useState } from "react"
import { CheckIcon, CopyIcon, DownloadIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { fontsFor } from "../../../../tokens/fonts.ts"
import type { Preset } from "../../../../tokens/preset.ts"
import { presetStylesheet, presetThemeItem } from "../../../../tokens/serialize.ts"
import type { Builder } from "../builder.ts"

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
  const edited = JSON.stringify(builder.draft) !== JSON.stringify(builder.base)
  if (!edited) return builder.draft
  return {
    ...builder.draft,
    fonts,
    name: `${builder.base.name}-custom`,
    label: `${builder.base.label} custom`,
    description: `Based on ${builder.base.label}. ${builder.base.description}`,
  }
}

function useCopied(): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(timer)
  }, [copied])
  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text).then(() => setCopied(true))
  }
  return [copied, copy]
}

export function ExportDialog({ builder }: { builder: Builder }) {
  const preset = useMemo(() => exported(builder), [builder])
  const css = useMemo(() => presetStylesheet(preset), [preset])
  const item = useMemo(() => `${JSON.stringify(presetThemeItem(preset), null, 2)}\n`, [preset])
  const file = `preset-${preset.name}.json`
  const [copied, copy] = useCopied()

  const download = () => {
    const url = URL.createObjectURL(new Blob([item], { type: "application/json" }))
    const link = document.createElement("a")
    link.href = url
    link.download = file
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Dialog>
      <DialogTrigger render={<Button size="sm" className="ml-auto" />}>Export preset</DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Export {preset.label}</DialogTitle>
          <DialogDescription>
            Install it as a registry item with the shadcn CLI, or paste the CSS over the{" "}
            <code className="font-mono text-[0.8125rem] text-foreground">:root</code> and{" "}
            <code className="font-mono text-[0.8125rem] text-foreground">.dark</code> blocks of your
            stylesheet.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="text-[0.8125rem] font-medium">Registry item</h3>
            <Button variant="outline" size="sm" onClick={download}>
              <DownloadIcon aria-hidden />
              Download {file}
            </Button>
          </div>
          <pre className="overflow-x-auto rounded-lg border bg-muted px-3.5 py-3 font-mono text-xs leading-relaxed text-foreground">
            npx shadcn@latest add ./{file}
          </pre>
        </div>

        <div className="flex min-h-0 flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="text-[0.8125rem] font-medium">CSS</h3>
            <Button variant="outline" size="sm" onClick={() => copy(css)}>
              {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
              {copied ? "Copied" : "Copy CSS"}
            </Button>
          </div>
          <pre className="max-h-72 overflow-auto rounded-lg border bg-muted px-3.5 py-3 font-mono text-xs leading-relaxed text-foreground">
            {css}
          </pre>
        </div>
      </DialogContent>
    </Dialog>
  )
}
