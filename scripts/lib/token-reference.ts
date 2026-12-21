/** Renders the skill's token reference from the token schema and the presets. */
import type { Preset } from "../../tokens/preset.ts"
import { tokens, type TokenDefinition, type TokenGroup } from "../../tokens/schema.ts"

const groups: Array<{ group: TokenGroup; title: string; intro: string }> = [
  {
    group: "color",
    title: "Colour",
    intro:
      "Set per mode in `:root` and `.dark`, and per named theme in its `[data-theme]` block. Use them through Tailwind colour utilities (`bg-card`, `text-muted-foreground`, `border-input`, `bg-primary/90`). Never use Tailwind's palette (`bg-zinc-900`) or literal colours in components.",
  },
  {
    group: "elevation",
    title: "Elevation",
    intro:
      "Shadows by role, set per mode and per named theme. Pick by what the surface is, not by how big the shadow looks.",
  },
  { group: "radius", title: "Radius", intro: "One base radius; the scale derives from it." },
  {
    group: "density",
    title: "Density",
    intro:
      "Tailwind's spacing unit. Keep using the normal spacing scale (`p-4`, `gap-3`, `h-9`); the preset scales all of it.",
  },
  { group: "typography", title: "Typography", intro: "Typefaces and the heading voice." },
  {
    group: "motion",
    title: "Motion",
    intro:
      "Durations, curves and the distances of the shared enter, exit and press patterns. Reduced motion zeroes the distances and keeps the fades.",
  },
  {
    group: "focus",
    title: "Focus",
    intro: "One keyboard focus treatment for every interactive part.",
  },
  {
    group: "component",
    title: "Component tokens",
    intro:
      "Optional per-component overrides. Unset (or `initial`), each falls back to the global token shown. Set them on `:root` for the whole project, or on any element for one subtree or one instance.",
  },
]

const usage: Partial<Record<string, string>> = {
  "elevation-control": "`shadow-control`",
  "elevation-raised": "`shadow-raised`",
  "elevation-overlay": "`shadow-overlay`",
  "elevation-modal": "`shadow-modal`",
  radius: "`rounded-sm` `rounded-md` `rounded-lg` `rounded-xl` ... `rounded-4xl`, `rounded-pill`",
  spacing: "every spacing utility",
  "typeface-sans": "`font-sans` (default)",
  "typeface-heading": "`font-heading`, `type-heading`",
  "typeface-mono": "`font-mono`",
  "heading-weight": "`type-heading`",
  "heading-tracking": "`type-heading`",
  "motion-fast": "`duration-fast`",
  "motion-base": "`duration-base`",
  "motion-slow": "`duration-slow`",
  "motion-ease-standard": "`ease-standard`",
  "motion-ease-enter": "`ease-enter`",
  "motion-ease-exit": "`ease-exit`",
  "motion-pop-scale": "`motion-pop`",
  "motion-distance": "`motion-rise`",
  "motion-press-scale": "`motion-press`",
  "motion-press-offset": "`motion-press`",
  "focus-width": "`focus-ring`",
  "focus-offset": "`focus-ring`",
  "button-radius": "`rounded-button`",
  "button-shadow": "`shadow-button`",
  "button-border": "`border-button-border`",
  "input-radius": "`rounded-input` `rounded-combobox-inset`",
  "input-background": "`bg-input-background`",
  "input-shadow": "`shadow-input`",
  "checkbox-radius": "`rounded-checkbox`",
  "radio-radius": "`rounded-radio`",
  "switch-radius": "`rounded-switch`",
  "switch-press-thumb": "`Switch` press",
  "popover-radius":
    "`rounded-popover` `rounded-popover-item` `rounded-tooltip` `rounded-toast-mark`",
  "popover-shadow": "`shadow-popover`",
  "select-radius": "`rounded-select` `rounded-select-item`",
  "select-shadow": "`shadow-select`",
  "tabs-radius": "`rounded-tabs` `rounded-tabs-item`",
  "dialog-radius": "`rounded-dialog` `rounded-alert-dialog-media`",
  "dialog-shadow": "`shadow-dialog`",
  "dialog-width": "`max-w-dialog`",
  "sheet-width": "`max-w-sheet`",
  "sheet-radius": "`rounded-sheet` `rounded-sheet-edge`",
  "sheet-inset": "`inset-sheet-inset` `rounded-sheet-edge`",
  "card-radius": "`rounded-card`",
  "card-shadow": "`shadow-card`",
  "badge-radius": "`rounded-badge`",
  "avatar-radius": "`rounded-avatar`",
  "accordion-radius": "`rounded-accordion` `rounded-accordion-trigger`",
  "slider-radius": "`rounded-slider`",
  "progress-radius": "`rounded-progress`",
  "skeleton-radius": "`rounded-skeleton`",
  "skeleton-sweep": "`Skeleton` band, `sweep`",
  "table-sort-motion": "`TableRow` re-sort glide, `Table` `sortMotion`",
  "calendar-month-motion": "`Calendar` month slide, `Calendar` and `DatePicker` `monthMotion`",
  "calendar-month-motion-axis":
    "`Calendar` month slide axis, `Calendar` and `DatePicker` `monthMotionAxis`",
  "carousel-nav-hover-motion":
    "`CarouselPrevious` and `CarouselNext` hover motion, their own `hoverMotion`",
  "carousel-nav-press-motion":
    "`CarouselPrevious` and `CarouselNext` press motion, their own `pressMotion`",
  "alert-radius": "`rounded-alert`",
  "stepper-radius": "`rounded-stepper`",
  "chip-radius": "`rounded-chip` `rounded-chip-remove`",
  "file-drop-zone-radius": "`rounded-file-drop-zone`",
  "sortable-list-radius": "`rounded-sortable-item` `rounded-sortable-handle`",
  "composer-radius": "`rounded-composer`",
  "chart-radius": "`rounded-chart-bar` `rounded-chart-swatch`",
  "chart-bar-shadow": "`shadow-chart-bar`, drawn on `Chart` bars as one SVG filter",
  "table-row-height": "`h-table-row` `h-table-head`, `Table` `density`",
  "toggle-group-radius":
    "`rounded-toggle-group` `rounded-toggle-group-item` `rounded-toggle-group-column`",
}

function usageOf(token: TokenDefinition): string {
  if (token.group === "color")
    return `\`bg-${token.name}\` \`text-${token.name}\` \`border-${token.name}\``
  return usage[token.name] ?? ""
}

function family(stack: string): string {
  return stack.split(",")[0]?.replace(/"/g, "") ?? stack
}

function cell(text: string): string {
  return text.replace(/\|/g, "\\|")
}

export function tokenReference(presets: readonly Preset[]): string {
  const lines: string[] = [
    "<!-- Generated by scripts/generate.ts from tokens/. Do not edit by hand. -->",
    "",
    "# Hokusai token reference",
    "",
    "Every token is a CSS custom property (`--name`). Override any of them on `:root` for the whole project, on any element for a subtree, or inline for one instance.",
    "",
  ]

  for (const { group, title, intro } of groups) {
    const members = tokens.filter((token) => token.group === group)
    lines.push(`## ${title}`, "", intro, "")
    if (group === "component") {
      lines.push("| Token | Use | Falls back to | Meaning |", "| --- | --- | --- | --- |")
      for (const token of members) {
        lines.push(
          `| \`--${token.name}\` | ${usageOf(token)} | \`${cell(token.fallback ?? "")}\` | ${cell(token.description)} |`,
        )
      }
    } else {
      lines.push("| Token | Use | Meaning |", "| --- | --- | --- |")
      for (const token of members) {
        lines.push(`| \`--${token.name}\` | ${usageOf(token)} | ${cell(token.description)} |`)
      }
    }
    lines.push("")
  }

  lines.push(
    "## Presets",
    "",
    "| Preset | Character | Radius | Density | Sans | Heading |",
    "| --- | --- | --- | --- | --- | --- |",
  )
  for (const preset of presets) {
    lines.push(
      `| \`${preset.name}\` | ${cell(preset.description)} | \`${preset.shared.radius}\` | \`${preset.shared.spacing}\` | ${family(preset.shared["typeface-sans"])} | ${family(preset.shared["typeface-heading"])} |`,
    )
  }
  lines.push("")

  return lines.join("\n")
}
