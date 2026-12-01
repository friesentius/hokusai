// The font files of every typeface in tokens/fonts.ts, so the builder can preview any of them.
import "@fontsource-variable/geist"
import "@fontsource-variable/geist-mono"
import "@fontsource-variable/instrument-sans"
import "@fontsource-variable/fraunces"
import "@fontsource-variable/jetbrains-mono"
import "@fontsource-variable/space-grotesk"
import "@fontsource/ibm-plex-sans/400.css"
import "@fontsource/ibm-plex-sans/500.css"
import "@fontsource/ibm-plex-sans/600.css"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"

import { typefaces, type Typeface } from "../../../tokens/fonts.ts"

export interface FontOption {
  label: string
  stack: string
}

const options = (roles: Array<Typeface["role"]>): FontOption[] =>
  typefaces
    .filter((entry) => roles.includes(entry.role))
    .map(({ label, stack }) => ({ label, stack }))

export const sansFonts = options(["sans"])
export const headingFonts = options(["sans", "serif"])
export const monoFonts = options(["mono"])

/** The first family of a font stack, without quotes. */
export function familyOf(stack: string): string {
  return (stack.split(",")[0] ?? stack)
    .replace(/["']/g, "")
    .replace(/ Variable$/, "")
    .trim()
}
