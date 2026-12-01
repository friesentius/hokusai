import type { PresetFont } from "./preset.ts"

/** A typeface a preset can use: its CSS stack and the package that ships it. */
export interface Typeface {
  label: string
  stack: string
  role: "sans" | "serif" | "mono"
  /** Undefined for system stacks, which need no package. */
  font?: PresetFont
}

const variable = (name: string): PresetFont => ({
  package: `@fontsource-variable/${name}`,
  imports: [`@fontsource-variable/${name}`],
})

const sans = "ui-sans-serif, system-ui, sans-serif"
const mono = "ui-monospace, SFMono-Regular, monospace"

/** Every typeface the presets and the preset builder offer. */
export const typefaces: readonly Typeface[] = [
  { label: "Geist", role: "sans", stack: `"Geist Variable", ${sans}`, font: variable("geist") },
  {
    label: "Instrument Sans",
    role: "sans",
    stack: `"Instrument Sans Variable", ${sans}`,
    font: variable("instrument-sans"),
  },
  {
    label: "IBM Plex Sans",
    role: "sans",
    stack: `"IBM Plex Sans", ${sans}`,
    font: {
      package: "@fontsource/ibm-plex-sans",
      imports: [
        "@fontsource/ibm-plex-sans/400.css",
        "@fontsource/ibm-plex-sans/500.css",
        "@fontsource/ibm-plex-sans/600.css",
      ],
    },
  },
  {
    label: "Space Grotesk",
    role: "sans",
    stack: `"Space Grotesk Variable", ${sans}`,
    font: variable("space-grotesk"),
  },
  { label: "System UI", role: "sans", stack: sans },
  {
    label: "Fraunces",
    role: "serif",
    stack: '"Fraunces Variable", ui-serif, Georgia, serif',
    font: variable("fraunces"),
  },
  { label: "System serif", role: "serif", stack: "ui-serif, Georgia, serif" },
  {
    label: "Geist Mono",
    role: "mono",
    stack: `"Geist Mono Variable", ${mono}`,
    font: variable("geist-mono"),
  },
  {
    label: "JetBrains Mono",
    role: "mono",
    stack: `"JetBrains Mono Variable", ${mono}`,
    font: variable("jetbrains-mono"),
  },
  {
    label: "IBM Plex Mono",
    role: "mono",
    stack: `"IBM Plex Mono", ${mono}`,
    font: {
      package: "@fontsource/ibm-plex-mono",
      imports: ["@fontsource/ibm-plex-mono/400.css", "@fontsource/ibm-plex-mono/500.css"],
    },
  },
  { label: "System mono", role: "mono", stack: mono },
]

/** The typeface with exactly this stack. */
export function typeface(stack: string): Typeface {
  const found = typefaces.find((entry) => entry.stack === stack)
  if (!found) throw new Error(`Unknown typeface stack: ${stack}`)
  return found
}

/** The font packages a set of stacks needs, without duplicates, in order. */
export function fontsFor(stacks: readonly string[]): PresetFont[] {
  const fonts: PresetFont[] = []
  for (const stack of stacks) {
    const font = typefaces.find((entry) => entry.stack === stack)?.font
    if (font && !fonts.some((existing) => existing.package === font.package)) fonts.push(font)
  }
  return fonts
}
