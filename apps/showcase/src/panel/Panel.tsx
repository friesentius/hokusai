import { MoonIcon, RotateCcwIcon, SunIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { presets } from "../../../../tokens/presets/index.ts"
import { tokenByName, type ColorToken, type TokenName } from "../../../../tokens/schema.ts"
import type { Builder } from "../builder.ts"
import { headingFonts, monoFonts, sansFonts } from "../fonts.ts"
import { Logo } from "../Logo.tsx"
import { ColorRow, Section, Segmented, Select, Slider, TextRow } from "./controls.tsx"
import { ExportDialog } from "./ExportDialog.tsx"
import { PresetPicker } from "./PresetPicker.tsx"

const colorGroups: Array<{ title: string; tokens: ColorToken[] }> = [
  {
    title: "Surfaces",
    tokens: [
      "background",
      "foreground",
      "card",
      "card-foreground",
      "popover",
      "popover-foreground",
      "muted",
      "muted-foreground",
    ],
  },
  {
    title: "Actions",
    tokens: [
      "primary",
      "primary-foreground",
      "secondary",
      "secondary-foreground",
      "accent",
      "accent-foreground",
    ],
  },
  {
    title: "Status",
    tokens: [
      "destructive",
      "destructive-foreground",
      "success",
      "success-foreground",
      "warning",
      "warning-foreground",
    ],
  },
  { title: "Lines and overlay", tokens: ["border", "input", "ring", "overlay"] },
]

const easings = [
  { label: "Expo out", value: "cubic-bezier(0.16, 1, 0.3, 1)" },
  { label: "Standard", value: "cubic-bezier(0.2, 0, 0, 1)" },
  { label: "Ease in out", value: "cubic-bezier(0.4, 0, 0.2, 1)" },
  { label: "Accelerate", value: "cubic-bezier(0.4, 0, 1, 1)" },
  {
    label: "Soft spring",
    value:
      "linear(0, 0.047, 0.156, 0.292, 0.433, 0.564, 0.678, 0.772, 0.847, 0.904, 0.946, 0.975, 0.994, 1.006, 1.012, 1.015, 1.015, 1.014, 1.012, 1.01, 1.008, 1.006, 1.004, 1.003, 1)",
  },
  { label: "Linear", value: "linear" },
]

function groupTokens(group: string): TokenName[] {
  return [...tokenByName.values()]
    .filter((token) => token.group === group)
    .map((token) => token.name)
}

const supports = (property: string) => (value: string) =>
  typeof CSS === "undefined" || CSS.supports(property, value)

export function Panel({ builder }: { builder: Builder }) {
  const { valueOf, setToken, changed, mode } = builder
  const edited = (names: readonly TokenName[]) => names.filter((name) => changed.has(name)).length

  const slider = (
    name: TokenName,
    label: string,
    range: { min: number; max: number; step: number; unit: string },
  ) => (
    <Slider
      label={label}
      value={valueOf(name)}
      changed={changed.has(name)}
      onChange={(value) => setToken(name, value)}
      {...range}
    />
  )

  return (
    <aside
      aria-label="Preset builder"
      className="flex w-full shrink-0 flex-col border-b bg-card lg:sticky lg:top-0 lg:h-svh lg:w-[22rem] lg:border-r lg:border-b-0"
    >
      <header className="flex items-center gap-3 px-5 pt-5 pb-4">
        <Logo className="size-8" />
        <div className="flex flex-col">
          <span className="text-[0.9375rem] leading-tight font-semibold tracking-tight">
            Hokusai
          </span>
          <span className="text-xs text-muted-foreground">Preset builder</span>
        </div>
      </header>

      <div className="px-5 lg:flex-1 lg:overflow-y-auto">
        <Section title="Preset">
          <PresetPicker
            presets={presets}
            selected={builder.base.name}
            mode={mode}
            onSelect={builder.selectPreset}
          />
          <Segmented
            label="Mode"
            value={mode}
            onChange={builder.setMode}
            options={[
              { value: "light", label: "Light", icon: <SunIcon aria-hidden /> },
              { value: "dark", label: "Dark", icon: <MoonIcon aria-hidden /> },
            ]}
          />
        </Section>

        <Section
          title="Shape and density"
          count={edited(["radius", "spacing", "focus-width", "focus-offset"])}
        >
          {slider("radius", "Radius", { min: 0, max: 1.5, step: 0.025, unit: "rem" })}
          {slider("spacing", "Density", { min: 0.2, max: 0.3, step: 0.005, unit: "rem" })}
          {slider("focus-width", "Focus width", { min: 1, max: 4, step: 1, unit: "px" })}
          {slider("focus-offset", "Focus offset", { min: 0, max: 4, step: 1, unit: "px" })}
        </Section>

        <Section title={`Colour (${mode})`} count={edited(groupTokens("color"))}>
          {colorGroups.map((group) => (
            <div key={group.title} className="flex flex-col gap-2.5">
              <h3 className="text-xs font-medium text-muted-foreground">{group.title}</h3>
              {group.tokens.map((name) => (
                <ColorRow
                  key={name}
                  name={name}
                  value={valueOf(name)}
                  changed={changed.has(name)}
                  onChange={(value) => setToken(name, value)}
                />
              ))}
            </div>
          ))}
        </Section>

        <Section title="Typography" count={edited(groupTokens("typography"))}>
          <Select
            label="Interface"
            value={valueOf("typeface-sans")}
            changed={changed.has("typeface-sans")}
            options={sansFonts.map((font) => ({ label: font.label, value: font.stack }))}
            onChange={(value) => setToken("typeface-sans", value)}
          />
          <Select
            label="Headings"
            value={valueOf("typeface-heading")}
            changed={changed.has("typeface-heading")}
            options={headingFonts.map((font) => ({ label: font.label, value: font.stack }))}
            onChange={(value) => setToken("typeface-heading", value)}
          />
          <Select
            label="Code"
            value={valueOf("typeface-mono")}
            changed={changed.has("typeface-mono")}
            options={monoFonts.map((font) => ({ label: font.label, value: font.stack }))}
            onChange={(value) => setToken("typeface-mono", value)}
          />
          {slider("heading-weight", "Heading weight", { min: 300, max: 800, step: 10, unit: "" })}
          {slider("heading-tracking", "Heading tracking", {
            min: -0.05,
            max: 0.05,
            step: 0.005,
            unit: "em",
          })}
        </Section>

        <Section title="Motion" count={edited(groupTokens("motion"))}>
          {slider("motion-fast", "Fast", { min: 0, max: 400, step: 10, unit: "ms" })}
          {slider("motion-base", "Base", { min: 0, max: 600, step: 10, unit: "ms" })}
          {slider("motion-slow", "Slow", { min: 0, max: 900, step: 10, unit: "ms" })}
          {(
            [
              ["motion-ease-enter", "Enter curve"],
              ["motion-ease-exit", "Exit curve"],
              ["motion-ease-standard", "Standard curve"],
            ] as const
          ).map(([name, label]) => (
            <Select
              key={name}
              label={label}
              value={valueOf(name)}
              changed={changed.has(name)}
              options={easings}
              onChange={(value) => setToken(name, value)}
            />
          ))}
          {slider("motion-pop-scale", "Pop scale", { min: 0.8, max: 1, step: 0.01, unit: "" })}
          {slider("motion-distance", "Rise distance", {
            min: 0,
            max: 1.5,
            step: 0.125,
            unit: "rem",
          })}
          {slider("motion-press-scale", "Press scale", { min: 0.9, max: 1, step: 0.01, unit: "" })}
          {slider("motion-press-offset", "Press offset", { min: 0, max: 4, step: 1, unit: "px" })}
          <Segmented
            label="Motion preference"
            value={builder.reducedMotion ? "reduced" : "full"}
            onChange={(value) => builder.setReducedMotion(value === "reduced")}
            options={[
              { value: "full", label: "Full motion" },
              { value: "reduced", label: "Reduced motion" },
            ]}
          />
        </Section>

        <Section
          title={`Elevation (${mode})`}
          defaultOpen={false}
          count={edited(groupTokens("elevation"))}
        >
          {groupTokens("elevation").map((name) => (
            <TextRow
              key={name}
              label={name.replace("elevation-", "")}
              value={valueOf(name)}
              changed={changed.has(name)}
              validate={supports("box-shadow")}
              onChange={(value) => setToken(name, value)}
            />
          ))}
        </Section>

        <Section
          title="Component tokens"
          defaultOpen={false}
          count={edited(groupTokens("component"))}
        >
          <p className="text-xs/relaxed text-muted-foreground">
            Empty means the component follows the global tokens. Set one to change only that
            component.
          </p>
          {groupTokens("component").map((name) => (
            <TextRow
              key={name}
              label={name}
              value={valueOf(name)}
              placeholder={tokenByName.get(name)?.fallback}
              changed={changed.has(name)}
              onChange={(value) => setToken(name, value)}
            />
          ))}
        </Section>
      </div>

      <footer className="flex items-center gap-2 border-t px-5 py-4">
        <Button variant="ghost" size="sm" onClick={builder.reset} disabled={!isEdited(builder)}>
          <RotateCcwIcon aria-hidden />
          Reset
        </Button>
        <ExportDialog builder={builder} />
      </footer>
    </aside>
  )
}

function isEdited(builder: Builder): boolean {
  return JSON.stringify(builder.draft) !== JSON.stringify(builder.base)
}
