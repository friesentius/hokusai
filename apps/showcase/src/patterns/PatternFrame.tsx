import { useEffect, useLayoutEffect, useRef, useState } from "react"

import { Toaster } from "@/components/ui/toast"
import { TooltipProvider } from "@/components/ui/tooltip"

import { defaultPreset, presets } from "../../../../tokens/presets/index.ts"
import { previewStyle } from "../builder.ts"
import { patternNamed } from "./catalogue.tsx"
import type { FrameTheme, FromFrame, ToFrame } from "./frame-protocol.ts"

const post = (message: FromFrame) => {
  if (window.parent !== window) window.parent.postMessage(message, window.location.origin)
}

/** The theme a frame starts in: the preset and mode in its address, as a link or a screenshot. */
function themeFromUrl(): FrameTheme {
  const params = new URLSearchParams(window.location.search)
  return {
    draft: presets.find((preset) => preset.name === params.get("preset")) ?? defaultPreset,
    mode: params.get("mode") === "dark" ? "dark" : "light",
    reducedMotion:
      params.get("motion") === "reduced" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  }
}

/**
 * One pattern on its own page (`?pattern=<id>&state=<state>`), so its media queries see a real
 * viewport. The showcase loads it in a frame at a device's width and sends it the preset being
 * edited; opened directly it wears the preset and mode in its address.
 */
export function PatternFrame() {
  const params = new URLSearchParams(window.location.search)
  const pattern = patternNamed(params.get("pattern"))
  const state = params.get("state") ?? pattern?.states?.[0]?.id
  const [theme, setTheme] = useState(themeFromUrl)
  const content = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onMessage = (event: MessageEvent<ToFrame>) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return
      if (event.data?.type === "hokusai-pattern-theme") setTheme(event.data.theme)
    }
    window.addEventListener("message", onMessage)
    post({ type: "hokusai-pattern-ready" })
    return () => window.removeEventListener("message", onMessage)
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    for (const [name, value] of Object.entries(previewStyle(theme.draft, theme.mode))) {
      root.style.setProperty(name, value)
    }
    root.classList.toggle("dark", theme.mode === "dark")
    root.style.colorScheme = theme.mode
    if (theme.reducedMotion) document.body.dataset.motion = "reduced"
    else delete document.body.dataset.motion
  }, [theme])

  // A section reports its height, so the showcase sizes its frame to fit.
  useEffect(() => {
    const node = content.current
    if (!node || pattern?.kind !== "section") return
    const observer = new ResizeObserver(() =>
      post({ type: "hokusai-pattern-height", height: Math.ceil(node.offsetHeight) }),
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [pattern])

  // The patterns' links go to an app's own routes, which the showcase does not have.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]")
      if (link && !link.getAttribute("href")?.startsWith("#")) event.preventDefault()
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [])

  if (!pattern) {
    return <p className="p-8 text-sm text-muted-foreground">No pattern by that name.</p>
  }
  return (
    <TooltipProvider>
      <div
        ref={content}
        className={
          pattern.kind === "page"
            ? "min-h-svh bg-background font-sans text-foreground"
            : "bg-background font-sans text-foreground"
        }
      >
        {pattern.render(state)}
      </div>
      <Toaster />
    </TooltipProvider>
  )
}
