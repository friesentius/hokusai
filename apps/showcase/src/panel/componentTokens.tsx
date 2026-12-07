import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"

import { tokenByName, type ComponentToken } from "../../../../tokens/schema.ts"
import type { Builder } from "../builder.ts"
import { ColorRow, Label, Segmented, Select, Slider } from "./controls.tsx"
import {
  barShadowOptions,
  cardShadowOptions,
  carouselHoverOptions,
  carouselPressOptions,
  cornerOf,
  denseRows,
  floatingInset,
  popupShadowOptions,
  scaledRem,
  shadows,
  sheetFloats,
  tabCorners,
  tablesDense,
  type Corner,
} from "./tokenValues.ts"

/*
 * The controls for one component's own tokens, one group per component, each closing with
 * what the settings reach and what they follow when unset. The preset builder's panel lists
 * them under headings; the guided setup shows each in its component's row. Help names what a
 * token follows by name, never by position, since the two places order them differently.
 */

interface GroupProps {
  builder: Builder
}

function Help({ children }: { children: ReactNode }) {
  return <p className="text-xs/relaxed text-muted-foreground">{children}</p>
}

/**
 * Sets a token, or clears it when the value is what the component uses unset and the preset
 * does not set it, so choosing the resting value leaves a preset unedited.
 */
function setOrClear(builder: Builder, token: ComponentToken, value: string, unset: string) {
  builder.setToken(
    token,
    value === unset && builder.base.components[token] === undefined ? "" : value,
  )
}

function RadiusSlider({
  builder,
  token,
  label = "Corner radius",
  unset,
  max,
}: GroupProps & {
  token: ComponentToken
  label?: string
  /** What the slider shows while the token is unset: what the component resolves to. */
  unset: string
  max: number
}) {
  return (
    <Slider
      label={label}
      value={builder.valueOf(token) || unset}
      changed={builder.changed.has(token)}
      onChange={(value) => builder.setToken(token, value)}
      min={0}
      max={max}
      step={0.025}
      unit="rem"
    />
  )
}

function ShadowSelect({
  builder,
  token,
  label = "Shadow",
  options,
  unset,
}: GroupProps & {
  token: ComponentToken
  label?: string
  options: ReadonlyArray<{ label: string; value: string }>
  unset: string
}) {
  return (
    <Select
      label={label}
      value={builder.valueOf(token) || unset}
      changed={builder.changed.has(token)}
      options={[...options]}
      onChange={(value) => setOrClear(builder, token, value, unset)}
    />
  )
}

/** A colour the component leaves clear until it is set, with a way back to clear. */
function OptionalColor({
  builder,
  token,
  label,
  clearLabel,
}: GroupProps & { token: ComponentToken; label: string; clearLabel: string }) {
  const value = builder.valueOf(token)
  return (
    <div className="flex flex-col gap-1.5">
      <ColorRow
        name={label}
        value={value || "transparent"}
        changed={builder.changed.has(token)}
        onChange={(next) => builder.setToken(token, next)}
      />
      {value && value !== "transparent" ? (
        <Button
          variant="link"
          size="sm"
          className="h-auto self-start p-0 text-xs"
          onClick={() => setOrClear(builder, token, "transparent", "transparent")}
        >
          {clearLabel}
        </Button>
      ) : null}
    </div>
  )
}

/**
 * A plain Pill, Radius or Square choice for a component's corner token. The choice the
 * component makes when the token is unset clears it, so a preset without the token stays
 * unedited.
 */
function Corners({
  builder,
  token,
  title,
  unset,
  radius,
  labels = {},
}: GroupProps & {
  token: ComponentToken
  /** The component, for the control's accessible name. */
  title: string
  unset: Corner
  /** The value of the Radius choice. */
  radius: string
  labels?: Partial<Record<Corner, string>>
}) {
  const values: Record<Corner, string> = { pill: "9999px", radius, square: "0px" }
  return (
    <div className="flex flex-col gap-2">
      <Label changed={builder.changed.has(token)}>Corners</Label>
      <Segmented
        label={`${title} corners`}
        value={cornerOf(builder.valueOf(token), unset)}
        onChange={(value) => setOrClear(builder, token, values[value], values[unset])}
        options={(["pill", "radius", "square"] as const).map((value) => ({
          value,
          label: labels[value] ?? { pill: "Pill", radius: "Radius", square: "Square" }[value],
        }))}
      />
    </div>
  )
}

/** An on or off token whose unset value is off, as a two-way choice. */
function Toggle({
  builder,
  token,
  label,
  accessibleLabel,
  off,
  on,
  onValue = "1",
  offValue = "0",
}: GroupProps & {
  token: ComponentToken
  label: string
  accessibleLabel: string
  off: { value: string; label: string }
  on: { value: string; label: string }
  onValue?: string
  offValue?: string
}) {
  const value = builder.valueOf(token).trim()
  const isOn = value !== "" && value !== offValue && Number(value) !== 0
  return (
    <div className="flex flex-col gap-2">
      <Label changed={builder.changed.has(token)}>{label}</Label>
      <Segmented
        label={accessibleLabel}
        value={isOn ? on.value : off.value}
        onChange={(next) =>
          setOrClear(builder, token, next === on.value ? onValue : offValue, offValue)
        }
        options={[off, on]}
      />
    </div>
  )
}

const radius = (builder: Builder, factor: number) => scaledRem(builder.valueOf("radius"), factor)

/**
 * Corners that are a radius, a pill or square, with a slider for the radius: for a component a
 * preset may make a pill, which no length on a slider can say.
 */
function RadiusOrPill({
  builder,
  token,
  title,
  unset,
  max,
}: GroupProps & {
  token: ComponentToken
  title: string
  /** The radius the component uses unset, in rem. */
  unset: string
  max: number
}) {
  const { valueOf, changed, base } = builder
  const shape = cornerOf(valueOf(token), "radius")
  return (
    <>
      <div className="flex flex-col gap-2">
        <Label changed={changed.has(token)}>Corners</Label>
        <Segmented
          label={`${title} corners`}
          value={shape}
          onChange={(value) =>
            builder.setToken(
              token,
              value === "pill"
                ? "9999px"
                : value === "square"
                  ? "0px"
                  : // Back to a radius: unset when the preset leaves it so, else the unset radius.
                    base.components[token] === undefined
                    ? ""
                    : unset,
            )
          }
          options={[
            { value: "radius", label: "Radius" },
            { value: "pill", label: "Pill" },
            { value: "square", label: "Square" },
          ]}
        />
      </div>
      {shape === "radius" ? (
        <RadiusSlider builder={builder} token={token} unset={unset} max={max} />
      ) : null}
    </>
  )
}

export function ButtonTokens({ builder }: GroupProps) {
  return (
    <>
      <RadiusOrPill
        builder={builder}
        token="button-radius"
        title="Button"
        unset={radius(builder, 0.8)}
        max={1.5}
      />
      <ShadowSelect
        builder={builder}
        token="button-shadow"
        options={[shadows.control, shadows.raised, shadows.none]}
        unset={shadows.control.value}
      />
      <OptionalColor
        builder={builder}
        token="button-border"
        label="Border colour"
        clearLabel="Back to no border colour"
      />
      <Help>
        Every button with a text label or an icon. Unset, the corners are 0.8 times the system
        radius, the shadow is Control and the border is clear. Pill rounds the ends fully at any
        height.
      </Help>
    </>
  )
}

export function ToggleGroupTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="toggle-group-radius"
        title="Toggle group"
        unset="radius"
        radius="var(--tabs-radius, var(--radius))"
        labels={{ radius: "Like tabs" }}
      />
      <Help>
        The track of a toggle group; its toggles stay concentric inside it. Unset, it takes the
        corners of Tabs, the same control.
      </Help>
    </>
  )
}

export function InputTokens({ builder }: GroupProps) {
  return (
    <>
      <RadiusSlider builder={builder} token="input-radius" unset={radius(builder, 0.8)} max={1.5} />
      <OptionalColor
        builder={builder}
        token="input-background"
        label="Fill"
        clearLabel="Back to a clear fill"
      />
      <ShadowSelect
        builder={builder}
        token="input-shadow"
        options={[shadows.control, shadows.none]}
        unset={shadows.control.value}
      />
      <Help>
        Unset, the corners are 0.8 times the system radius, the fill is clear and the shadow is
        Control.
      </Help>
    </>
  )
}

/** The checkbox's unset corner: half the radius, at most 1.25 spacing units, in rem. */
function checkboxCorner(builder: Builder): string {
  const half = Number.parseFloat(builder.valueOf("radius")) * 0.5
  const cap = Number.parseFloat(builder.valueOf("spacing")) * 1.25
  if (!Number.isFinite(half) || !Number.isFinite(cap)) return radius(builder, 0.5)
  return `${Number(Math.min(half, cap).toFixed(3))}rem`
}

export function CheckboxTokens({ builder }: GroupProps) {
  return (
    <>
      <RadiusSlider
        builder={builder}
        token="checkbox-radius"
        unset={checkboxCorner(builder)}
        max={0.75}
      />
      <Help>
        The box of a checkbox. Unset, half the system radius, at most 1.25 spacing units, so it
        stays a box however round the system is.
      </Help>
    </>
  )
}

export function RadioTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="radio-radius"
        title="Radio"
        unset="pill"
        radius="var(--checkbox-radius, min(calc(var(--radius) * 0.5), calc(var(--spacing) * 1.25)))"
        labels={{ pill: "Circle", radius: "Like checkboxes" }}
      />
      <Help>
        The ring of each radio. Unset, a circle at any radius; Like checkboxes takes the checkbox
        corners, so a form&apos;s choices match.
      </Help>
    </>
  )
}

/** Which part of a switch takes the press. */
export function SwitchPress({ builder, label = "Press" }: GroupProps & { label?: string }) {
  const { valueOf, changed } = builder
  return (
    <div className="flex flex-col gap-2">
      <Label changed={changed.has("switch-press-thumb")}>{label}</Label>
      <Segmented
        label="Switch press"
        value={Number(valueOf("switch-press-thumb") || 0) >= 0.5 ? "thumb" : "track"}
        onChange={(value) =>
          setOrClear(builder, "switch-press-thumb", value === "thumb" ? "1" : "0", "0")
        }
        options={[
          { value: "track", label: "Outline" },
          { value: "thumb", label: "Inner circle" },
        ]}
      />
      <Help>
        Which part of a switch squashes and sinks when pressed, by the system&apos;s press scale and
        offset.
      </Help>
    </div>
  )
}

export function SwitchTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="switch-radius"
        title="Switch"
        unset="pill"
        radius="calc(var(--radius) * 0.8)"
      />
      <Help>The track and its thumb. Pill follows the system radius: square when it is zero.</Help>
      <SwitchPress builder={builder} />
    </>
  )
}

export function SliderTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="slider-radius"
        title="Slider"
        unset="pill"
        radius="calc(var(--radius) * 0.4)"
        labels={{ pill: "Round" }}
      />
      <Help>
        The rail, the filled range and the thumb. Round follows the system radius: square when it is
        zero.
      </Help>
    </>
  )
}

export function CalendarTokens({ builder }: GroupProps) {
  return (
    <>
      <Toggle
        builder={builder}
        token="calendar-month-motion"
        label="Month change"
        accessibleLabel="Calendar month change"
        off={{ value: "instant", label: "Instant" }}
        on={{ value: "animated", label: "Animated" }}
      />
      <Help>
        Animated slides a calendar&apos;s days in from the direction of travel at the base duration,
        in the Calendar and in the Date picker&apos;s popover; reduced motion swaps the month at
        once. A calendar&apos;s own monthMotion setting wins over this.
      </Help>
      <Toggle
        builder={builder}
        token="calendar-month-motion-axis"
        label="Month change axis"
        accessibleLabel="Calendar month change axis"
        off={{ value: "horizontal", label: "Horizontal" }}
        on={{ value: "vertical", label: "Vertical" }}
      />
      <Help>
        Vertical slides the days up or down instead, the same way regardless of rtl. It has no
        effect while Month change is Instant. A calendar&apos;s own monthMotionAxis setting wins
        over this.
      </Help>
    </>
  )
}

export function ComposerTokens({ builder }: GroupProps) {
  const { valueOf } = builder
  return (
    <>
      <RadiusSlider
        builder={builder}
        token="composer-radius"
        unset={valueOf("input-radius") || radius(builder, 0.8)}
        max={2}
      />
      <Help>
        The box a chat message is written in. Unset, it follows the corners of Input; its buttons
        keep the corners of Button.
      </Help>
    </>
  )
}

export function FileDropZoneTokens({ builder }: GroupProps) {
  const { valueOf } = builder
  return (
    <>
      <RadiusSlider
        builder={builder}
        token="file-drop-zone-radius"
        unset={valueOf("card-radius") || radius(builder, 1.4)}
        max={2}
      />
      <Help>
        The dashed area files are dropped on. Unset, it follows the corners of Card, a box of the
        same size.
      </Help>
    </>
  )
}

export function SidebarTokens({ builder }: GroupProps) {
  const { valueOf, setToken, changed } = builder
  return (
    <>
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
      <Help>
        The expanded width of a sidebar. Collapsed to icons it narrows to a fixed square regardless
        of this value; on a phone it opens as a sheet of this width.
      </Help>
    </>
  )
}

export function StepperTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="stepper-radius"
        title="Stepper"
        unset="pill"
        radius="calc(var(--radius) * 0.6)"
        labels={{ pill: "Round" }}
      />
      <Help>
        The numbered indicator of each step. Round follows the system radius: square when it is
        zero.
      </Help>
    </>
  )
}

export function DialogTokens({ builder }: GroupProps) {
  const { valueOf, setToken, changed } = builder
  return (
    <>
      <RadiusSlider builder={builder} token="dialog-radius" unset={radius(builder, 1.4)} max={2} />
      <ShadowSelect
        builder={builder}
        token="dialog-shadow"
        options={[shadows.modal, shadows.overlay, shadows.raised, shadows.none]}
        unset={shadows.modal.value}
      />
      <Slider
        label="Width"
        value={valueOf("dialog-width") || "28rem"}
        changed={changed.has("dialog-width")}
        onChange={(value) => setToken("dialog-width", value)}
        min={20}
        max={48}
        step={1}
        unit="rem"
      />
      <Help>
        Unset, the corners are 1.4 times the system radius, the shadow is Modal and the width is
        28rem. On a narrow screen a dialog leaves a margin whatever its width.
      </Help>
    </>
  )
}

export function SheetTokens({ builder }: GroupProps) {
  const { valueOf, setToken, changed } = builder
  return (
    <>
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
      <RadiusSlider
        builder={builder}
        token="sheet-radius"
        unset={valueOf("dialog-radius") || radius(builder, 1.4)}
        max={2}
      />
      <div className="flex flex-col gap-2">
        <Label changed={changed.has("sheet-inset")}>Edge</Label>
        <Segmented
          label="Sheet edge"
          value={sheetFloats(valueOf("sheet-inset")) ? "floating" : "flush"}
          onChange={(value) =>
            setOrClear(builder, "sheet-inset", value === "floating" ? floatingInset : "0px", "0px")
          }
          options={[
            { value: "flush", label: "Flush" },
            { value: "floating", label: "Floating" },
          ]}
        />
      </div>
      <Help>
        Panels that slide in from an edge. Flush sits against the edge, rounded on the side facing
        the page; floating holds it off the edges with every corner rounded. Unset, the corners
        follow Dialog.
      </Help>
    </>
  )
}

export function DrawerTokens({ builder }: GroupProps) {
  const { valueOf } = builder
  return (
    <>
      <RadiusSlider
        builder={builder}
        token="drawer-radius"
        unset={valueOf("sheet-radius") || valueOf("dialog-radius") || radius(builder, 1.4)}
        max={2}
      />
      <Help>
        The top edge of a drawer; its drag handle stays a pill at any radius. Unset, it follows
        Sheet, then Dialog.
      </Help>
    </>
  )
}

export function PopoverTokens({ builder }: GroupProps) {
  return (
    <>
      <RadiusSlider
        builder={builder}
        token="popover-radius"
        unset={builder.valueOf("radius")}
        max={1.5}
      />
      <ShadowSelect
        builder={builder}
        token="popover-shadow"
        options={popupShadowOptions}
        unset={shadows.overlay.value}
      />
      <Help>Unset, the corners follow the system radius and the shadow is Overlay.</Help>
    </>
  )
}

export function SelectTokens({ builder }: GroupProps) {
  const { valueOf } = builder
  return (
    <>
      <RadiusSlider
        builder={builder}
        token="select-radius"
        label="List corner radius"
        unset={valueOf("popover-radius") || valueOf("radius")}
        max={1.5}
      />
      <ShadowSelect
        builder={builder}
        token="select-shadow"
        label="List shadow"
        options={popupShadowOptions}
        unset={valueOf("popover-shadow") || shadows.overlay.value}
      />
      <Help>The list a select opens. Unset, its corners and shadow are those of Popover.</Help>
    </>
  )
}

export function CardTokens({ builder }: GroupProps) {
  return (
    <>
      <RadiusSlider builder={builder} token="card-radius" unset={radius(builder, 1.4)} max={2} />
      <ShadowSelect
        builder={builder}
        token="card-shadow"
        options={cardShadowOptions}
        unset={shadows.raised.value}
      />
      <Help>
        Every card on the page. Unset, the corners are 1.4 times the system radius and the shadow is
        Raised.
      </Help>
    </>
  )
}

export function TabsTokens({ builder }: GroupProps) {
  const { valueOf, changed } = builder
  return (
    <>
      <div className="flex flex-col gap-2">
        <Label changed={changed.has("tabs-radius")}>Corners</Label>
        <Segmented
          label="Tab corners"
          value={tabCorners(valueOf("tabs-radius"))}
          onChange={(value) =>
            setOrClear(
              builder,
              "tabs-radius",
              { radius: "var(--radius)", pill: "9999px", square: "0px" }[value],
              "var(--radius)",
            )
          }
          options={[
            { value: "radius", label: "Radius" },
            { value: "pill", label: "Pill" },
            { value: "square", label: "Square" },
          ]}
        />
      </div>
      <Help>
        The segmented track, its tabs and the sliding indicator. Unset, they follow the system
        radius, and Toggle group takes the same corners.
      </Help>
    </>
  )
}

export function BadgeTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="badge-radius"
        title="Badge"
        unset="pill"
        radius="calc(var(--radius) * 0.6)"
      />
      <Help>
        Status labels, counts and tags. Pill follows the system radius: square when it is zero.
      </Help>
    </>
  )
}

export function ChipTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="chip-radius"
        title="Chip"
        unset="pill"
        radius="calc(var(--radius) * 0.6)"
      />
      <Help>
        Removable chips: applied filters, recipients, tags. Pill follows Badge, so it is square when
        badges are; the remove button stays concentric.
      </Help>
    </>
  )
}

export function AvatarTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="avatar-radius"
        title="Avatar"
        unset="pill"
        radius="calc(var(--radius) * 0.8)"
        labels={{ pill: "Circle" }}
      />
      <Help>
        Pictures, initials and group counts. Circle follows the system radius: square when it is
        zero.
      </Help>
    </>
  )
}

export function AccordionTokens({ builder }: GroupProps) {
  return (
    <>
      <RadiusSlider
        builder={builder}
        token="accordion-radius"
        unset={radius(builder, 1.4)}
        max={2}
      />
      <Help>
        The box of a contained accordion and the focus ring of its headings. Unset, 1.4 times the
        system radius, like a card.
      </Help>
    </>
  )
}

export function TableTokens({ builder }: GroupProps) {
  const { valueOf, changed } = builder
  return (
    <>
      <div className="flex flex-col gap-2">
        <Label changed={changed.has("table-row-height")}>Rows</Label>
        <Segmented
          label="Table rows"
          value={tablesDense(valueOf("table-row-height")) ? "dense" : "comfortable"}
          onChange={(value) =>
            setOrClear(
              builder,
              "table-row-height",
              value === "dense" ? denseRows : "calc(var(--spacing) * 12)",
              "calc(var(--spacing) * 12)",
            )
          }
          options={[
            { value: "comfortable", label: "Comfortable" },
            { value: "dense", label: "Dense" },
          ]}
        />
      </div>
      <Toggle
        builder={builder}
        token="table-sort-motion"
        label="Sorting"
        accessibleLabel="Table sorting"
        off={{ value: "instant", label: "Instant" }}
        on={{ value: "animated", label: "Animated" }}
      />
      <Help>
        Row height is in spacing units, so Density scales it too; dense fits more rows on a screen.
        Animated sorting glides rows to their new places at the base duration; reduced motion
        re-orders at once. A table&apos;s own density and sortMotion settings win over these.
      </Help>
    </>
  )
}

export function ChartTokens({ builder }: GroupProps) {
  return (
    <>
      <RadiusSlider
        builder={builder}
        token="chart-radius"
        label="Bar corner radius"
        unset={radius(builder, 0.5)}
        max={1}
      />
      <ShadowSelect
        builder={builder}
        token="chart-bar-shadow"
        label="Bar shadow"
        options={barShadowOptions}
        unset={shadows.none.value}
      />
      <Help>
        The data end of each bar; the end on the baseline stays square. Unset, half the system
        radius. Bars cast a hard offset shadow, offset and colour only, one per stacked column, so a
        soft control shadow draws nothing; unset, none. Series colours are chart-1 to chart-5, under
        Colour.
      </Help>
    </>
  )
}

/** How a Carousel's Previous and Next buttons move. */
export function CarouselTokens({
  builder,
  named,
}: GroupProps & {
  /** Names the carousel in each label, where nothing around the controls does. */
  named?: boolean
}) {
  const { valueOf, changed } = builder
  return (
    <>
      {(
        [
          ["carousel-nav-hover-motion", "Button hover", carouselHoverOptions],
          ["carousel-nav-press-motion", "Button press", carouselPressOptions],
        ] as const
      ).map(([name, label, options]) => {
        const unset = tokenByName.get(name)?.fallback ?? ""
        return (
          <Select
            key={name}
            label={named ? `Carousel ${label.toLowerCase()}` : label}
            value={valueOf(name) || unset}
            changed={changed.has(name)}
            options={options}
            onChange={(value) => setOrClear(builder, name, value, unset)}
          />
        )
      })}
      <Help>
        How a Carousel&apos;s Previous and Next buttons move. Reduced motion keeps only their colour
        change.
      </Help>
    </>
  )
}

export function AlertTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="alert-radius"
        title="Alert"
        unset="radius"
        radius="var(--radius)"
      />
      <Help>
        The box of an inline alert. Radius follows the system radius; its tone disc keeps the
        corners of Badge.
      </Help>
    </>
  )
}

export function ProgressTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="progress-radius"
        title="Progress"
        unset="pill"
        radius="calc(var(--radius) * 0.4)"
        labels={{ pill: "Round" }}
      />
      <Help>The track and the bar. Round follows the system radius: square when it is zero.</Help>
    </>
  )
}

export function SkeletonTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="skeleton-radius"
        title="Skeleton"
        unset="radius"
        radius="calc(var(--radius) * 0.6)"
      />
      <Toggle
        builder={builder}
        token="skeleton-sweep"
        label="Sweep"
        accessibleLabel="Skeleton sweep"
        off={{ value: "normal", label: "One direction" }}
        on={{ value: "alternate", label: "Back and forth" }}
        onValue="alternate"
        offValue="normal"
      />
      <Help>
        Placeholder lines and blocks while content loads. Radius follows the system radius; avatar
        placeholders keep the corners of Avatar. One direction sweeps the band across from the start
        again and again; back and forth sweeps it across and back. Reduced motion keeps it still.
      </Help>
    </>
  )
}

export function KbdTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="kbd-radius"
        title="Kbd"
        unset="radius"
        radius="calc(var(--radius) * 0.5)"
        labels={{ radius: "Keycap" }}
      />
      <Help>
        A keyboard key or shortcut. Keycap follows the system radius, a step squarer; pill and
        square override it.
      </Help>
    </>
  )
}

export function ScrollAreaTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="scroll-area-radius"
        title="Scroll area"
        unset="pill"
        radius="calc(var(--radius) * 0.4)"
        labels={{ pill: "Round" }}
      />
      <Help>
        The thumb, the draggable part of a scrollbar. Round follows the system radius: square when
        it is zero.
      </Help>
    </>
  )
}

export function SortableListTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="sortable-list-radius"
        title="Sortable list"
        unset="radius"
        radius="var(--radius)"
      />
      <Help>
        The rows of a list people reorder. Radius follows the system radius; each grip handle stays
        concentric inside its row.
      </Help>
    </>
  )
}

export function BorderBeamTokens({ builder }: GroupProps) {
  const { valueOf } = builder
  return (
    <>
      <RadiusSlider
        builder={builder}
        token="border-beam-radius"
        unset={valueOf("card-radius") || radius(builder, 1.4)}
        max={2}
      />
      <Help>The corner a travelling border beam turns through. Unset, it follows Card.</Help>
    </>
  )
}

export function MagicCardTokens({ builder }: GroupProps) {
  const { valueOf, setToken, changed } = builder
  return (
    <>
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
      <Help>
        Radius of the glow that traces a Magic Card&apos;s border near the pointer, in cqw so it
        stays the same proportion of the card at any size. It shows on hover.
      </Help>
    </>
  )
}

export function BentoGridTokens({ builder }: GroupProps) {
  const { valueOf, setToken, changed } = builder
  return (
    <>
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
      <Help>
        The height each Bento Grid row grows to fill. A tile spanning several rows grows with them.
      </Help>
    </>
  )
}

export function LoadingStateTokens({ builder }: GroupProps) {
  return (
    <>
      <Corners
        builder={builder}
        token="loading-state-radius"
        title="Loading state"
        unset="pill"
        radius="calc(var(--radius) * 0.4)"
        labels={{ pill: "Round" }}
      />
      <Help>
        The nine dots of the loading mark. Round follows the system radius: square when it is zero.
      </Help>
    </>
  )
}
