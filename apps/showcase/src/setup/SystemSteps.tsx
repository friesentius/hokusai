import { MoonIcon, SunIcon } from "lucide-react"

import { tokenByName, type TokenName } from "../../../../tokens/schema.ts"
import type { Builder } from "../builder.ts"
import {
  ColorRow,
  Section,
  Sections,
  Segmented,
  Select,
  Slider,
  TextRow,
} from "../panel/controls.tsx"
import { colorGroups, easingOptions, supports } from "../panel/tokenValues.ts"
import { ThemePicker } from "../panel/ThemePicker.tsx"
import {
  controlSizeKeys,
  groupTokens,
  nearestSize,
  valueOf as defaultOf,
  type Setup,
} from "./state.ts"

const help = "text-xs/relaxed text-muted-foreground"
const heading = "border-t pt-5 text-xs font-medium text-muted-foreground"
const describe = (name: TokenName) => tokenByName.get(name)?.description

/** Which mode the per-mode fields under it set: the same switch as the header's. */
function ModeSwitch({ builder }: { builder: Builder }) {
  return (
    <Segmented
      label="Mode being set"
      value={builder.mode}
      onChange={builder.setMode}
      options={[
        { value: "light", label: "Light", icon: <SunIcon aria-hidden /> },
        { value: "dark", label: "Dark", icon: <MoonIcon aria-hidden /> },
      ]}
    />
  )
}

export function ColourStep({ builder }: { builder: Builder }) {
  const { valueOf, setToken, changed } = builder
  const edited = groupTokens("color").filter((name) => changed.has(name)).length
  return (
    <>
      <ThemePicker
        preset={builder.base}
        mode={builder.mode}
        theme={builder.theme}
        onChange={builder.setTheme}
      />
      <Sections open={[]}>
        <Section value="all" title="All 30 colours" count={edited}>
          <p className={help}>
            Each colour by hand, one mode at a time. Light and dark are set apart.
          </p>
          <ModeSwitch builder={builder} />
          {colorGroups.map((group) => (
            <div key={group.title} className="flex flex-col gap-3">
              <h3 className="text-xs font-medium text-muted-foreground">{group.title}</h3>
              {group.tokens.map((name) => (
                <div key={name} className="flex flex-col gap-1">
                  <ColorRow
                    name={name}
                    value={valueOf(name)}
                    changed={changed.has(name)}
                    onChange={(value) => setToken(name, value)}
                  />
                  <p className={help}>{describe(name)}</p>
                </div>
              ))}
            </div>
          ))}
        </Section>
      </Sections>
    </>
  )
}

export function ShapeStep({ builder, setup }: { builder: Builder; setup: Setup }) {
  const { valueOf, setToken, changed } = builder
  const sizes = new Set(controlSizeKeys.map((key) => String(defaultOf(setup.defaults, key))))
  const uniform =
    sizes.size === 1
      ? ([...sizes][0] ?? "mixed")
      : controlSizeKeys.every(
            (key) => String(defaultOf(setup.defaults, key)) === nearestSize(key, "lg"),
          )
        ? "lg"
        : "mixed"
  const elevation = groupTokens("elevation")
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Slider
          label="Corner radius"
          value={valueOf("radius")}
          changed={changed.has("radius")}
          onChange={(value) => setToken("radius", value)}
          min={0}
          max={1.5}
          step={0.025}
          unit="rem"
        />
        <p className={help}>
          The base every component&apos;s corners scale from. A component follows it until its own
          corners are set under Components.
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Slider
          label="Density"
          value={valueOf("spacing")}
          changed={changed.has("spacing")}
          onChange={(value) => setToken("spacing", value)}
          min={0.2}
          max={0.3}
          step={0.005}
          unit="rem"
        />
        <p className={help}>
          The spacing unit: every padding, gap and control height scales with it.
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Select
          label="Control size"
          value={uniform}
          changed={controlSizeKeys.some(setup.isChosen)}
          options={[
            ...(uniform === "mixed" ? [{ value: "mixed", label: "Mixed" }] : []),
            { value: "sm", label: "Small" },
            { value: "default", label: "Default" },
            { value: "lg", label: "Large" },
          ]}
          onChange={(size) => {
            if (size === "mixed") return
            for (const key of controlSizeKeys) setup.setDefault(key, nearestSize(key, size))
          }}
        />
        <p className={help}>
          The default size of Button, Input, Select, Switch and Toggle group together; each can
          differ under Components. Select and Switch have no large size, so Large keeps them at
          Default.
        </p>
      </div>

      <h3 className={heading}>Focus ring</h3>
      <Slider
        label="Width"
        value={valueOf("focus-width")}
        changed={changed.has("focus-width")}
        onChange={(value) => setToken("focus-width", value)}
        min={1}
        max={4}
        step={1}
        unit="px"
      />
      <Slider
        label="Offset"
        value={valueOf("focus-offset")}
        changed={changed.has("focus-offset")}
        onChange={(value) => setToken("focus-offset", value)}
        min={0}
        max={4}
        step={1}
        unit="px"
      />

      <Sections open={[]}>
        <Section
          value="shadows"
          title="Shadows"
          count={elevation.filter((name) => changed.has(name)).length}
        >
          <p className={help}>
            The four shadows components choose from, as CSS, one mode at a time. A component&apos;s
            own choice of shadow is under Components.
          </p>
          <ModeSwitch builder={builder} />
          {elevation.map((name) => (
            <div key={name} className="flex flex-col gap-1.5">
              <TextRow
                label={name.replace("elevation-", "").replace(/^./, (c) => c.toUpperCase())}
                value={valueOf(name)}
                changed={changed.has(name)}
                validate={supports("box-shadow")}
                onChange={(value) => setToken(name, value)}
              />
              <p className={help}>{describe(name)}</p>
            </div>
          ))}
        </Section>
      </Sections>
    </>
  )
}

export function MotionStep({ builder }: { builder: Builder }) {
  const { valueOf, setToken, changed } = builder
  const slider = (
    name: TokenName,
    label: string,
    range: { min: number; max: number; step: number; unit: string },
  ) => (
    <div key={name} className="flex flex-col gap-1.5">
      <Slider
        label={label}
        value={valueOf(name)}
        changed={changed.has(name)}
        onChange={(value) => setToken(name, value)}
        {...range}
      />
      <p className={help}>{describe(name)}</p>
    </div>
  )
  return (
    <>
      <h3 className="text-xs font-medium text-muted-foreground">Speed</h3>
      {slider("motion-fast", "Fast", { min: 0, max: 400, step: 10, unit: "ms" })}
      {slider("motion-base", "Base", { min: 0, max: 600, step: 10, unit: "ms" })}
      {slider("motion-slow", "Slow", { min: 0, max: 900, step: 10, unit: "ms" })}

      <h3 className={heading}>Curves</h3>
      {(
        [
          ["motion-ease-enter", "Enter"],
          ["motion-ease-exit", "Exit"],
          ["motion-ease-standard", "Standard"],
        ] as const
      ).map(([name, label]) => (
        <div key={name} className="flex flex-col gap-1.5">
          <Select
            label={label}
            value={valueOf(name)}
            changed={changed.has(name)}
            options={easingOptions}
            onChange={(value) => setToken(name, value)}
          />
          <p className={help}>{describe(name)}</p>
        </div>
      ))}

      <h3 className={heading}>Entrances</h3>
      {slider("motion-pop-scale", "Pop scale", { min: 0.8, max: 1, step: 0.01, unit: "" })}
      {slider("motion-distance", "Rise distance", { min: 0, max: 1.5, step: 0.125, unit: "rem" })}

      <h3 className={heading}>Press</h3>
      {slider("motion-press-scale", "Press scale", { min: 0.9, max: 1, step: 0.01, unit: "" })}
      {slider("motion-press-offset", "Press offset", { min: 0, max: 4, step: 1, unit: "px" })}
    </>
  )
}
