import { MoonIcon, RotateCcwIcon, SunIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"

import { easings } from "../../../../tokens/motion.ts"
import { presets } from "../../../../tokens/presets/index.ts"
import {
  tokenByName,
  type ColorToken,
  type ComponentToken,
  type TokenName,
} from "../../../../tokens/schema.ts"
import type { Builder } from "../builder.ts"
import { headingFonts, monoFonts, sansFonts } from "../fonts.ts"
import { Logo } from "../Logo.tsx"
import {
  ColorRow,
  Label,
  Section,
  Sections,
  Segmented,
  Select,
  Slider,
  TextRow,
} from "./controls.tsx"
import { ExportDialog } from "./ExportDialog.tsx"
import { PresetPicker } from "./PresetPicker.tsx"
import { ThemePicker } from "./ThemePicker.tsx"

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
  { title: "Lines and overlay", tokens: ["border", "input", "control", "ring", "overlay"] },
  { title: "Chart series", tokens: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] },
]

const easingOptions = [
  { label: "Expo out", value: easings.expoOut },
  { label: "Standard", value: easings.standard },
  { label: "Ease in out", value: easings.easeInOut },
  { label: "Accelerate", value: easings.accelerate },
  { label: "Soft spring", value: easings.softSpring },
  { label: "Linear", value: easings.linear },
]

/** The Carousel nav buttons' named motions, as --carousel-nav-hover-motion and -press-motion take them. */
const carouselHoverOptions = [
  { label: "None, colour only", value: "none" },
  { label: "Lift", value: "lift" },
  { label: "Nudge", value: "nudge" },
  { label: "Arrow lead", value: "arrow" },
  { label: "Grow", value: "grow" },
  { label: "Glow", value: "glow" },
  { label: "Fill sweep", value: "fill" },
]

const carouselPressOptions = [
  { label: "Preset press", value: "preset" },
  { label: "None", value: "none" },
  { label: "Squash", value: "squash" },
  { label: "Push", value: "push" },
  { label: "Sink", value: "sink" },
  { label: "Spring", value: "spring" },
  { label: "Arrow kick", value: "kick" },
  { label: "Pulse", value: "pulse" },
]

const overlayShadow = "var(--elevation-overlay)"
const raisedShadow = "var(--elevation-raised)"

const cardShadowOptions = [
  { label: "Raised", value: raisedShadow },
  { label: "Overlay", value: overlayShadow },
  { label: "Control", value: "var(--elevation-control)" },
  { label: "None", value: "none" },
]

const barShadowOptions = [
  { label: "None", value: "none" },
  { label: "Control", value: "var(--elevation-control)" },
  { label: "Raised", value: raisedShadow },
]

/** A token's value as rem times a factor, for a slider whose default derives from --radius. */
function scaledRem(value: string, factor: number): string {
  const rem = Number.parseFloat(value)
  return Number.isFinite(rem) ? `${Number((rem * factor).toFixed(3))}rem` : value
}

const popupShadowOptions = [
  { label: "Overlay", value: overlayShadow },
  { label: "Raised", value: "var(--elevation-raised)" },
  { label: "Modal", value: "var(--elevation-modal)" },
  { label: "None", value: "none" },
]

/** The inset of a floating sheet: three spacing units off every edge. */
const floatingInset = "calc(var(--spacing) * 3)"

/** Whether a sheet-inset value holds the sheet off the edge. */
function sheetFloats(value: string): boolean {
  const trimmed = value.trim()
  return trimmed !== "" && !/^0(?:px|rem)?$/.test(trimmed)
}

/** The row height of a dense table: nine spacing units, to a comfortable twelve. */
const denseRows = "calc(var(--spacing) * 9)"

/** Whether a table-row-height value reads as dense. */
function tablesDense(value: string): boolean {
  return value.replace(/\s+/g, "") === denseRows.replace(/\s+/g, "")
}

/** The tab corner setting a tabs-radius value reads as. */
function tabCorners(value: string): "radius" | "pill" | "square" {
  if (/^9{3,}px$/.test(value.trim())) return "pill"
  if (/^0(?:px|rem)?$/.test(value.trim())) return "square"
  return "radius"
}

function groupTokens(group: string): TokenName[] {
  return [...tokenByName.values()]
    .filter((token) => token.group === group)
    .map((token) => token.name)
}

const supports = (property: string) => (value: string) =>
  typeof CSS === "undefined" || CSS.supports(property, value)

type Corner = "pill" | "radius" | "square"

/** The corner setting a radius token reads as, where unset means `unset`. */
function cornerOf(value: string, unset: Corner): Corner {
  const trimmed = value.trim()
  if (trimmed === "") return unset
  if (/^9{3,}px$/.test(trimmed) || trimmed.includes("9999")) return "pill"
  if (/^0(?:px|rem)?$/.test(trimmed)) return "square"
  return "radius"
}

/**
 * A plain Pill, Radius or Square choice for a component's corner token. The
 * choice the component makes when the token is unset clears it, so a preset
 * without the token stays unedited.
 */
function Corners({
  builder,
  token,
  title,
  unset,
  radius,
  labels = {},
  note,
  children,
}: {
  builder: Builder
  token: ComponentToken
  title: string
  unset: Corner
  /** The value of the Radius choice. */
  radius: string
  labels?: Partial<Record<Corner, string>>
  note: string
  /** More settings for the same component, under its corners. */
  children?: ReactNode
}) {
  const values: Record<Corner, string> = { pill: "9999px", radius, square: "0px" }
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>
      <Label changed={builder.changed.has(token)}>Corners</Label>
      <Segmented
        label={`${title} corners`}
        value={cornerOf(builder.valueOf(token), unset)}
        onChange={(value) =>
          builder.setToken(
            token,
            value === unset && builder.base.components[token] === undefined ? "" : values[value],
          )
        }
        options={(["pill", "radius", "square"] as const).map((value) => ({
          value,
          label: labels[value] ?? { pill: "Pill", radius: "Radius", square: "Square" }[value],
        }))}
      />
      {children}
      <p className="text-xs/relaxed text-muted-foreground">{note}</p>
    </div>
  )
}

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
        <Sections open={["preset", "shape", "colour", "typography", "motion", "components"]}>
          <Section value="preset" title="Preset">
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
          </Section>

          <Section
            value="shape"
            title="Shape and density"
            count={edited(["radius", "spacing", "focus-width", "focus-offset"])}
          >
            {slider("radius", "Radius", { min: 0, max: 1.5, step: 0.025, unit: "rem" })}
            {slider("spacing", "Density", { min: 0.2, max: 0.3, step: 0.005, unit: "rem" })}
            {slider("focus-width", "Focus width", { min: 1, max: 4, step: 1, unit: "px" })}
            {slider("focus-offset", "Focus offset", { min: 0, max: 4, step: 1, unit: "px" })}
          </Section>

          <Section value="colour" title={`Colour (${mode})`} count={edited(groupTokens("color"))}>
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

          <Section value="typography" title="Typography" count={edited(groupTokens("typography"))}>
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
            <div className="flex flex-col gap-2">
              <Label changed={changed.has("switch-press-thumb")}>Switch press</Label>
              <Segmented
                label="Switch press"
                value={Number(valueOf("switch-press-thumb") || 0) >= 0.5 ? "thumb" : "track"}
                onChange={(value) =>
                  setToken(
                    "switch-press-thumb",
                    value === "thumb"
                      ? "1"
                      : // Unset is the outline already, so a preset without the token stays unedited.
                        builder.base.components["switch-press-thumb"] === undefined
                        ? ""
                        : "0",
                  )
                }
                options={[
                  { value: "track", label: "Outline" },
                  { value: "thumb", label: "Inner circle" },
                ]}
              />
              <p className="text-xs/relaxed text-muted-foreground">
                Which part of a switch squashes and sinks when pressed, by the press scale and
                offset above.
              </p>
            </div>
            {(
              [
                ["carousel-nav-hover-motion", "Carousel button hover", carouselHoverOptions],
                ["carousel-nav-press-motion", "Carousel button press", carouselPressOptions],
              ] as const
            ).map(([name, label, options]) => (
              <Select
                key={name}
                label={label}
                value={valueOf(name) || (tokenByName.get(name)?.fallback ?? "")}
                changed={changed.has(name)}
                options={options}
                onChange={(value) =>
                  setToken(
                    name,
                    // Unset is the fallback already, so a preset without the token stays unedited.
                    value === tokenByName.get(name)?.fallback &&
                      builder.base.components[name] === undefined
                      ? ""
                      : value,
                  )
                }
              />
            ))}
            <p className="text-xs/relaxed text-muted-foreground">
              How a Carousel's Previous and Next buttons move. Reduced motion keeps only their
              colour change.
            </p>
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
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">Cards</h3>
              <Slider
                label="Corner radius"
                value={valueOf("card-radius") || scaledRem(valueOf("radius"), 1.4)}
                changed={changed.has("card-radius")}
                onChange={(value) => setToken("card-radius", value)}
                min={0}
                max={2}
                step={0.025}
                unit="rem"
              />
              <Select
                label="Shadow"
                value={valueOf("card-shadow") || raisedShadow}
                changed={changed.has("card-shadow")}
                options={cardShadowOptions}
                onChange={(value) =>
                  setToken(
                    "card-shadow",
                    // Unset is the raised shadow already, so a preset without the token stays unedited.
                    value === raisedShadow && builder.base.components["card-shadow"] === undefined
                      ? ""
                      : value,
                  )
                }
              />
              <p className="text-xs/relaxed text-muted-foreground">
                Every card on the page. Unset, the corners are 1.4 times the radius above.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">
                Popovers, menus, tooltips and toasts
              </h3>
              <Slider
                label="Corner radius"
                value={valueOf("popover-radius") || valueOf("radius")}
                changed={changed.has("popover-radius")}
                onChange={(value) => setToken("popover-radius", value)}
                min={0}
                max={1.5}
                step={0.025}
                unit="rem"
              />
              <Select
                label="Shadow"
                value={valueOf("popover-shadow") || overlayShadow}
                changed={changed.has("popover-shadow")}
                options={popupShadowOptions}
                onChange={(value) =>
                  setToken(
                    "popover-shadow",
                    // Unset is the overlay shadow already, so a preset without the token stays unedited.
                    value === overlayShadow &&
                      builder.base.components["popover-shadow"] === undefined
                      ? ""
                      : value,
                  )
                }
              />
              <p className="text-xs/relaxed text-muted-foreground">
                One floating surface: the select list follows it too. Unset, the corners follow the
                radius above.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-xs font-medium text-muted-foreground">Tabs and toggle groups</h3>
              <Label changed={changed.has("tabs-radius")}>Corners</Label>
              <Segmented
                label="Tab corners"
                value={tabCorners(valueOf("tabs-radius"))}
                onChange={(value) =>
                  setToken(
                    "tabs-radius",
                    // Unset follows the radius already, so a preset without the token stays unedited.
                    value === "radius"
                      ? builder.base.components["tabs-radius"] === undefined
                        ? ""
                        : "var(--radius)"
                      : value === "pill"
                        ? "9999px"
                        : "0px",
                  )
                }
                options={[
                  { value: "radius", label: "Radius" },
                  { value: "pill", label: "Pill" },
                  { value: "square", label: "Square" },
                ]}
              />
              <p className="text-xs/relaxed text-muted-foreground">
                The segmented track, its tabs and the sliding indicator, and every toggle group,
                which is the same control.
              </p>
            </div>
            <Corners
              builder={builder}
              token="badge-radius"
              title="Badges"
              unset="pill"
              radius="calc(var(--radius) * 0.6)"
              note="Status labels, counts and tags. Pill follows the radius above: square when it is zero."
            />
            <Corners
              builder={builder}
              token="avatar-radius"
              title="Avatars"
              unset="pill"
              radius="calc(var(--radius) * 0.8)"
              labels={{ pill: "Circle" }}
              note="Pictures, initials and group counts. Circle follows the radius above: square when it is zero."
            />
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">Accordions</h3>
              <Slider
                label="Corner radius"
                value={valueOf("accordion-radius") || scaledRem(valueOf("radius"), 1.4)}
                changed={changed.has("accordion-radius")}
                onChange={(value) => setToken("accordion-radius", value)}
                min={0}
                max={2}
                step={0.025}
                unit="rem"
              />
              <p className="text-xs/relaxed text-muted-foreground">
                The box of a contained accordion and the focus ring of its headings. Unset, 1.4
                times the radius above, like a card.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">Message composers</h3>
              <Slider
                label="Corner radius"
                value={
                  valueOf("composer-radius") ||
                  valueOf("input-radius") ||
                  scaledRem(valueOf("radius"), 0.8)
                }
                changed={changed.has("composer-radius")}
                onChange={(value) => setToken("composer-radius", value)}
                min={0}
                max={2}
                step={0.025}
                unit="rem"
              />
              <p className="text-xs/relaxed text-muted-foreground">
                The box a chat message is written in. Unset, it follows the text fields; its buttons
                keep the button corners.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">Charts</h3>
              <Slider
                label="Bar corner radius"
                value={valueOf("chart-radius") || scaledRem(valueOf("radius"), 0.5)}
                changed={changed.has("chart-radius")}
                onChange={(value) => setToken("chart-radius", value)}
                min={0}
                max={1}
                step={0.025}
                unit="rem"
              />
              <Select
                label="Bar shadow"
                value={valueOf("chart-bar-shadow") || "none"}
                changed={changed.has("chart-bar-shadow")}
                options={barShadowOptions}
                onChange={(value) =>
                  setToken(
                    "chart-bar-shadow",
                    // Unset is no shadow already, so a preset without the token stays unedited.
                    value === "none" && builder.base.components["chart-bar-shadow"] === undefined
                      ? ""
                      : value,
                  )
                }
              />
              <p className="text-xs/relaxed text-muted-foreground">
                The data end of each bar; the end on the baseline stays square. Unset, half the
                radius above. A stacked column casts one shadow; unset, bars cast none. Series
                colours are chart-1 to chart-5, under Colour.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">File drop zones</h3>
              <Slider
                label="Corner radius"
                value={
                  valueOf("file-drop-zone-radius") ||
                  valueOf("card-radius") ||
                  scaledRem(valueOf("radius"), 1.4)
                }
                changed={changed.has("file-drop-zone-radius")}
                onChange={(value) => setToken("file-drop-zone-radius", value)}
                min={0}
                max={2}
                step={0.025}
                unit="rem"
              />
              <p className="text-xs/relaxed text-muted-foreground">
                The dashed area files are dropped on. Unset, it follows the cards, a box of the same
                size.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">Sheets</h3>
              <Slider
                label="Width"
                value={valueOf("sheet-width") || "24rem"}
                changed={changed.has("sheet-width")}
                onChange={(value) => setToken("sheet-width", value)}
                min={16}
                max={40}
                step={1}
                unit="rem"
              />
              <Slider
                label="Corner radius"
                value={
                  valueOf("sheet-radius") ||
                  valueOf("dialog-radius") ||
                  scaledRem(valueOf("radius"), 1.4)
                }
                changed={changed.has("sheet-radius")}
                onChange={(value) => setToken("sheet-radius", value)}
                min={0}
                max={2}
                step={0.025}
                unit="rem"
              />
              <div className="flex flex-col gap-2">
                <Label changed={changed.has("sheet-inset")}>Edge</Label>
                <Segmented
                  label="Sheet edge"
                  value={sheetFloats(valueOf("sheet-inset")) ? "floating" : "flush"}
                  onChange={(value) =>
                    setToken(
                      "sheet-inset",
                      value === "floating"
                        ? floatingInset
                        : // Unset is flush already, so a preset without the token stays unedited.
                          builder.base.components["sheet-inset"] === undefined
                          ? ""
                          : "0px",
                    )
                  }
                  options={[
                    { value: "flush", label: "Flush" },
                    { value: "floating", label: "Floating" },
                  ]}
                />
              </div>
              <p className="text-xs/relaxed text-muted-foreground">
                Panels that slide in from an edge. Flush sits against the edge, rounded on the side
                facing the page; floating holds it off the edges with every corner rounded. Unset,
                the corners follow the dialogs.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">Drawers</h3>
              <Slider
                label="Corner radius"
                value={
                  valueOf("drawer-radius") ||
                  valueOf("sheet-radius") ||
                  valueOf("dialog-radius") ||
                  scaledRem(valueOf("radius"), 1.4)
                }
                changed={changed.has("drawer-radius")}
                onChange={(value) => setToken("drawer-radius", value)}
                min={0}
                max={2}
                step={0.025}
                unit="rem"
              />
              <p className="text-xs/relaxed text-muted-foreground">
                The top edge of a drawer and its drag handle, which stays a pill at any radius.
                Unset, it follows the sheet, then the dialog.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">Sidebars</h3>
              <Slider
                label="Width"
                value={valueOf("sidebar-width") || "16rem"}
                changed={changed.has("sidebar-width")}
                onChange={(value) => setToken("sidebar-width", value)}
                min={12}
                max={24}
                step={1}
                unit="rem"
              />
              <p className="text-xs/relaxed text-muted-foreground">
                The expanded width of a sidebar. Collapsed to icons it narrows to a fixed square
                regardless of this value.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">Border beam</h3>
              <Slider
                label="Corner radius"
                value={
                  valueOf("border-beam-radius") ||
                  valueOf("card-radius") ||
                  scaledRem(valueOf("radius"), 1.4)
                }
                changed={changed.has("border-beam-radius")}
                onChange={(value) => setToken("border-beam-radius", value)}
                min={0}
                max={2}
                step={0.025}
                unit="rem"
              />
              <p className="text-xs/relaxed text-muted-foreground">
                The corner a travelling border beam turns through. Unset, it follows the card.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">Magic card</h3>
              <Slider
                label="Glow size"
                value={valueOf("magic-card-size") || "40cqw"}
                changed={changed.has("magic-card-size")}
                onChange={(value) => setToken("magic-card-size", value)}
                min={10}
                max={100}
                step={1}
                unit="cqw"
              />
              <p className="text-xs/relaxed text-muted-foreground">
                Radius of the glow that traces a Magic Card's border near the pointer, in cqw so it
                stays the same proportion of the card at any size.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">Bento grid</h3>
              <Slider
                label="Row height"
                value={valueOf("bento-grid-row") || "22rem"}
                changed={changed.has("bento-grid-row")}
                onChange={(value) => setToken("bento-grid-row", value)}
                min={10}
                max={32}
                step={1}
                unit="rem"
              />
              <p className="text-xs/relaxed text-muted-foreground">
                The height each Bento Grid row grows to fill. A tile spanning several rows grows
                with them.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">Tables</h3>
              <div className="flex flex-col gap-2">
                <Label changed={changed.has("table-row-height")}>Rows</Label>
                <Segmented
                  label="Table rows"
                  value={tablesDense(valueOf("table-row-height")) ? "dense" : "comfortable"}
                  onChange={(value) =>
                    setToken(
                      "table-row-height",
                      value === "dense"
                        ? denseRows
                        : // Unset is comfortable already, so a preset without the token stays unedited.
                          builder.base.components["table-row-height"] === undefined
                          ? ""
                          : "calc(var(--spacing) * 12)",
                    )
                  }
                  options={[
                    { value: "comfortable", label: "Comfortable" },
                    { value: "dense", label: "Dense" },
                  ]}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label changed={changed.has("table-sort-motion")}>Sorting</Label>
                <Segmented
                  label="Table sorting"
                  value={Number(valueOf("table-sort-motion") || 0) > 0 ? "animated" : "instant"}
                  onChange={(value) =>
                    setToken(
                      "table-sort-motion",
                      value === "animated"
                        ? "1"
                        : // Unset is instant already, so a preset without the token stays unedited.
                          builder.base.components["table-sort-motion"] === undefined
                          ? ""
                          : "0",
                    )
                  }
                  options={[
                    { value: "instant", label: "Instant" },
                    { value: "animated", label: "Animated" },
                  ]}
                />
              </div>
              <p className="text-xs/relaxed text-muted-foreground">
                Row height in spacing units, so the spacing above scales it too. Dense fits more
                rows on a screen. Animated sorting glides rows to their new places at the base
                duration; reduced motion re-orders at once. A table&apos;s own density and
                sortMotion settings win over these.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-medium text-muted-foreground">Calendars</h3>
              <div className="flex flex-col gap-2">
                <Label changed={changed.has("calendar-month-motion")}>Month change</Label>
                <Segmented
                  label="Calendar month change"
                  value={Number(valueOf("calendar-month-motion") || 0) > 0 ? "animated" : "instant"}
                  onChange={(value) =>
                    setToken(
                      "calendar-month-motion",
                      value === "animated"
                        ? "1"
                        : // Unset is instant already, so a preset without the token stays unedited.
                          builder.base.components["calendar-month-motion"] === undefined
                          ? ""
                          : "0",
                    )
                  }
                  options={[
                    { value: "instant", label: "Instant" },
                    { value: "animated", label: "Animated" },
                  ]}
                />
              </div>
              <p className="text-xs/relaxed text-muted-foreground">
                Animated slides a calendar&apos;s days in from the direction of travel at the base
                duration, in the Calendar and in the Date picker&apos;s popover; reduced motion
                swaps the month at once. A calendar&apos;s own monthMotion setting wins over this.
              </p>
              <div className="flex flex-col gap-2">
                <Label changed={changed.has("calendar-month-motion-axis")}>Month change axis</Label>
                <Segmented
                  label="Calendar month change axis"
                  value={
                    Number(valueOf("calendar-month-motion-axis") || 0) > 0
                      ? "vertical"
                      : "horizontal"
                  }
                  onChange={(value) =>
                    setToken(
                      "calendar-month-motion-axis",
                      value === "vertical"
                        ? "1"
                        : // Unset is horizontal already, so a preset without the token stays unedited.
                          builder.base.components["calendar-month-motion-axis"] === undefined
                          ? ""
                          : "0",
                    )
                  }
                  options={[
                    { value: "horizontal", label: "Horizontal" },
                    { value: "vertical", label: "Vertical" },
                  ]}
                />
              </div>
              <p className="text-xs/relaxed text-muted-foreground">
                Vertical slides a calendar&apos;s days up or down instead, the same way regardless
                of rtl. Has no effect while Month change above is Instant. A calendar&apos;s own
                monthMotionAxis setting wins over this.
              </p>
            </div>
            <Corners
              builder={builder}
              token="slider-radius"
              title="Sliders"
              unset="pill"
              radius="calc(var(--radius) * 0.4)"
              labels={{ pill: "Round" }}
              note="The rail, the filled range and the thumb. Round follows the radius above: square when it is zero."
            />
            <Corners
              builder={builder}
              token="progress-radius"
              title="Progress bars"
              unset="pill"
              radius="calc(var(--radius) * 0.4)"
              labels={{ pill: "Round" }}
              note="The track and the bar. Round follows the radius above: square when it is zero."
            />
            <Corners
              builder={builder}
              token="skeleton-radius"
              title="Skeletons"
              unset="radius"
              radius="calc(var(--radius) * 0.6)"
              note="Placeholder lines and blocks while content loads. Radius follows the radius above. Avatar placeholders keep the avatars' corners. One direction sweeps the band across from the start again and again; back and forth sweeps it across and back. Reduced motion keeps it still."
            >
              <div className="mt-2 flex flex-col gap-2">
                <Label changed={changed.has("skeleton-sweep")}>Sweep</Label>
                <Segmented
                  label="Skeleton sweep"
                  value={valueOf("skeleton-sweep").trim() === "alternate" ? "alternate" : "normal"}
                  onChange={(value) =>
                    setToken(
                      "skeleton-sweep",
                      value === "alternate"
                        ? "alternate"
                        : // Unset is one direction already, so a preset without the token stays unedited.
                          builder.base.components["skeleton-sweep"] === undefined
                          ? ""
                          : "normal",
                    )
                  }
                  options={[
                    { value: "normal", label: "One direction" },
                    { value: "alternate", label: "Back and forth" },
                  ]}
                />
              </div>
            </Corners>
            <Corners
              builder={builder}
              token="alert-radius"
              title="Alerts"
              unset="radius"
              radius="var(--radius)"
              note="The box of an inline alert. Radius follows the radius above; its tone disc keeps the badges' corners."
            />
            <Corners
              builder={builder}
              token="stepper-radius"
              title="Steppers"
              unset="pill"
              radius="calc(var(--radius) * 0.6)"
              labels={{ pill: "Round" }}
              note="The numbered indicator of each step in a stepper. Round follows the radius above: square when it is zero."
            />
            <Corners
              builder={builder}
              token="chip-radius"
              title="Chips"
              unset="pill"
              radius="calc(var(--radius) * 0.6)"
              note="Removable chips: applied filters, recipients, tags. Pill follows the badges, so it is square when they are; the remove button stays concentric."
            />
            <Corners
              builder={builder}
              token="sortable-list-radius"
              title="Sortable lists"
              unset="radius"
              radius="var(--radius)"
              note="The rows of a list people reorder. Radius follows the radius above; each grip handle stays concentric inside its row."
            />
            <Corners
              builder={builder}
              token="kbd-radius"
              title="Keys"
              unset="radius"
              radius="calc(var(--radius) * 0.5)"
              labels={{ radius: "Keycap" }}
              note="A keyboard key or shortcut. Keycap follows the radius above, a step squarer; pill and square override it."
            />
            <Corners
              builder={builder}
              token="scroll-area-radius"
              title="Scroll area thumbs"
              unset="pill"
              radius="calc(var(--radius) * 0.4)"
              labels={{ pill: "Round" }}
              note="The draggable part of a scrollbar. Round follows the radius above: square when it is zero."
            />
          </Section>

          <Section
            value="elevation"
            title={`Elevation (${mode})`}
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
            value="component-tokens"
            title="Component tokens"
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
