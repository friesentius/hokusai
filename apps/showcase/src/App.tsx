import { useEffect, useLayoutEffect } from "react"

import type { Mode } from "../../../tokens/preset.ts"
import { defaultPreset } from "../../../tokens/presets/index.ts"
import { previewStyle, useBuilder } from "./builder.ts"
import { Panel } from "./panel/Panel.tsx"
import { Preview } from "./preview/Preview.tsx"

/**
 * The builder's own chrome always wears the default preset, so an edit can
 * never make it unusable. Its tokens are inline on <html>, which outranks the
 * stylesheet's reduced-motion block, so <body> carries the preference instead.
 */
function useChrome(mode: Mode) {
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => {
      if (query.matches) document.body.dataset.motion = "reduced"
      else delete document.body.dataset.motion
    }
    apply()
    query.addEventListener("change", apply)
    return () => query.removeEventListener("change", apply)
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    for (const [name, value] of Object.entries(previewStyle(defaultPreset, mode))) {
      root.style.setProperty(name, value)
    }
    root.classList.toggle("dark", mode === "dark")
    root.style.colorScheme = mode
  }, [mode])
}

export function App() {
  const builder = useBuilder()
  useChrome(builder.mode)

  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      <Panel builder={builder} />
      <Preview builder={builder} />
    </div>
  )
}
