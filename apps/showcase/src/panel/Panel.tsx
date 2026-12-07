import { MoonIcon, RotateCcwIcon, SunIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"

import { presets } from "../../../../tokens/presets/index.ts"
import { tokenByName, type TokenName } from "../../../../tokens/schema.ts"
import type { Builder } from "../builder.ts"
import { headingFonts, monoFonts, sansFonts } from "../fonts.ts"
import { Logo } from "../Logo.tsx"
import {
  AccordionTokens,
  AlertTokens,
  AvatarTokens,
  BadgeTokens,
  BentoGridTokens,
  BorderBeamTokens,
  CalendarTokens,
  CardTokens,
  CarouselTokens,
  ChartTokens,
  ChipTokens,
  ComposerTokens,
  DrawerTokens,
  FileDropZoneTokens,
  KbdTokens,
  MagicCardTokens,
  PopoverTokens,
  ProgressTokens,
  ScrollAreaTokens,
  SheetTokens,
  SidebarTokens,
  SkeletonTokens,
  SliderTokens,
  SortableListTokens,
  StepperTokens,
  SwitchPress,
  TableTokens,
  TabsTokens,
} from "./componentTokens.tsx"
import { ColorRow, Section, Sections, Segmented, Select, Slider, TextRow } from "./controls.tsx"
import { ExportDialog } from "./ExportDialog.tsx"
import { PresetPicker } from "./PresetPicker.tsx"
import { ThemePicker } from "./ThemePicker.tsx"
import { colorGroups, easingOptions, supports } from "./tokenValues.ts"

function groupTokens(group: string): TokenName[] {
  return [...tokenByName.values()]
    .filter((token) => token.group === group)
    .map((token) => token.name)
}

/** A slider for a token whose value is a number with a unit. */
function sliderFor({ valueOf, setToken, changed }: Builder) {
  return (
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
}

export function PresetControls({ builder }: { builder: Builder }) {
  const { mode } = builder
  return (
    <>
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
      <ThemePicker
        preset={builder.base}
        mode={mode}
        theme={builder.theme}
        onChange={builder.setTheme}
      />
    </>
  )
}

export function ShapeControls({ builder }: { builder: Builder }) {
  const slider = sliderFor(builder)
  return (
    <>
      {slider("radius", "Radius", { min: 0, max: 1.5, step: 0.025, unit: "rem" })}
      {slider("spacing", "Density", { min: 0.2, max: 0.3, step: 0.005, unit: "rem" })}
      {slider("focus-width", "Focus width", { min: 1, max: 4, step: 1, unit: "px" })}
      {slider("focus-offset", "Focus offset", { min: 0, max: 4, step: 1, unit: "px" })}
    </>
  )
}

export function ColourControls({ builder }: { builder: Builder }) {
  const { valueOf, setToken, changed } = builder
  return (
    <>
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
    </>
  )
}

export function TypographyControls({ builder }: { builder: Builder }) {
  const { valueOf, setToken, changed } = builder
  const slider = sliderFor(builder)
  return (
    <>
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
    </>
  )
}

export function MotionControls({ builder }: { builder: Builder }) {
  const { valueOf, setToken, changed } = builder
  const slider = sliderFor(builder)
  return (
    <>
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
          options={easingOptions}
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
      {slider("motion-press-scale", "Press scale", {
        min: 0.9,
        max: 1,
        step: 0.01,
        unit: "",
      })}
      {slider("motion-press-offset", "Press offset", { min: 0, max: 4, step: 1, unit: "px" })}
      <SwitchPress builder={builder} label="Switch press" />
      <CarouselTokens builder={builder} named />
      <Segmented
        label="Motion preference"
        value={builder.reducedMotion ? "reduced" : "full"}
        onChange={(value) => builder.setReducedMotion(value === "reduced")}
        options={[
          { value: "full", label: "Full motion" },
          { value: "reduced", label: "Reduced motion" },
        ]}
      />
    </>
  )
}

/** The per-component token groups the preset builder lists, under these headings. */
const componentGroups: ReadonlyArray<[string, (props: { builder: Builder }) => ReactNode]> = [
  ["Cards", CardTokens],
  ["Popovers, menus, tooltips and toasts", PopoverTokens],
  ["Tabs and toggle groups", TabsTokens],
  ["Badges", BadgeTokens],
  ["Avatars", AvatarTokens],
  ["Accordions", AccordionTokens],
  ["Message composers", ComposerTokens],
  ["Charts", ChartTokens],
  ["File drop zones", FileDropZoneTokens],
  ["Sheets", SheetTokens],
  ["Drawers", DrawerTokens],
  ["Sidebars", SidebarTokens],
  ["Border beam", BorderBeamTokens],
  ["Magic card", MagicCardTokens],
  ["Bento grid", BentoGridTokens],
  ["Tables", TableTokens],
  ["Calendars", CalendarTokens],
  ["Sliders", SliderTokens],
  ["Progress bars", ProgressTokens],
  ["Skeletons", SkeletonTokens],
  ["Alerts", AlertTokens],
  ["Steppers", StepperTokens],
  ["Chips", ChipTokens],
  ["Sortable lists", SortableListTokens],
  ["Keys", KbdTokens],
  ["Scroll area thumbs", ScrollAreaTokens],
]

export function ComponentControls({ builder }: { builder: Builder }) {
  return (
    <>
      {componentGroups.map(([title, Group]) => (
        <div key={title} className="flex flex-col gap-4">
          <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>
          <Group builder={builder} />
        </div>
      ))}
    </>
  )
}

export function ElevationControls({ builder }: { builder: Builder }) {
  const { valueOf, setToken, changed } = builder
  return (
    <>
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
    </>
  )
}

export function ComponentTokenControls({ builder }: { builder: Builder }) {
  const { valueOf, setToken, changed } = builder
  return (
    <>
      <p className="text-xs/relaxed text-muted-foreground">
        Empty means the component follows the global tokens. Set one to change only that component.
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
    </>
  )
}

export function Panel({ builder }: { builder: Builder }) {
  const { changed, mode } = builder
  const edited = (names: readonly TokenName[]) => names.filter((name) => changed.has(name)).length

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
        <Sections open={["preset", "shape", "colour", "typography", "motion", "components"]}>
          <Section value="preset" title="Preset">
            <PresetControls builder={builder} />
          </Section>

          <Section
            value="shape"
            title="Shape and density"
            count={edited(["radius", "spacing", "focus-width", "focus-offset"])}
          >
            <ShapeControls builder={builder} />
          </Section>

          <Section value="colour" title={`Colour (${mode})`} count={edited(groupTokens("color"))}>
            <ColourControls builder={builder} />
          </Section>

          <Section value="typography" title="Typography" count={edited(groupTokens("typography"))}>
            <TypographyControls builder={builder} />
          </Section>

          <Section
            value="motion"
            title="Motion"
            count={edited([
              ...groupTokens("motion"),
              "switch-press-thumb",
              "carousel-nav-hover-motion",
              "carousel-nav-press-motion",
            ])}
          >
            <MotionControls builder={builder} />
          </Section>

          <Section
            value="components"
            title="Components"
            count={edited([
              "popover-radius",
              "popover-shadow",
              "tabs-radius",
              "card-radius",
              "card-shadow",
              "badge-radius",
              "avatar-radius",
              "accordion-radius",
              "slider-radius",
              "sheet-width",
              "sheet-radius",
              "sheet-inset",
              "table-row-height",
              "table-sort-motion",
              "calendar-month-motion",
              "calendar-month-motion-axis",
              "progress-radius",
              "skeleton-radius",
              "skeleton-sweep",
              "kbd-radius",
              "scroll-area-radius",
              "drawer-radius",
              "sidebar-width",
              "border-beam-radius",
              "magic-card-size",
              "bento-grid-row",
              "alert-radius",
              "stepper-radius",
              "chip-radius",
              "file-drop-zone-radius",
              "sortable-list-radius",
              "composer-radius",
              "chart-radius",
              "chart-bar-shadow",
            ])}
          >
            <ComponentControls builder={builder} />
          </Section>

          <Section
            value="elevation"
            title={`Elevation (${mode})`}
            count={edited(groupTokens("elevation"))}
          >
            <ElevationControls builder={builder} />
          </Section>

          <Section
            value="component-tokens"
            title="Component tokens"
            count={edited(groupTokens("component"))}
          >
            <ComponentTokenControls builder={builder} />
          </Section>
        </Sections>
      </div>

      <footer className="flex items-center gap-2 border-t px-5 py-4">
        <Button variant="ghost" size="sm" onClick={builder.reset} disabled={!builder.edited}>
          <RotateCcwIcon aria-hidden />
          Reset
        </Button>
        <ExportDialog builder={builder} />
      </footer>
    </aside>
  )
}
