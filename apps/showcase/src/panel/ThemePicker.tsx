import { useMemo } from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"

import { cn } from "@/lib/utils"

import type { Mode, Preset } from "../../../../tokens/preset.ts"
import { toHex } from "../color.ts"
import { colorThemes, customTheme, recolor, type ColorTheme } from "../themes.ts"

const swatch = cn(
  "relative flex size-7 cursor-pointer items-center justify-center rounded-full outline-none select-none",
  "shadow-[inset_0_0_0_1px_var(--border)] focus-ring transition-[box-shadow] duration-fast ease-standard",
  "hover:shadow-[inset_0_0_0_1px_var(--border),0_0_0_2px_var(--card),0_0_0_3.5px_var(--border)]",
  "data-checked:shadow-[inset_0_0_0_1px_var(--border),0_0_0_2px_var(--card),0_0_0_3.5px_var(--foreground)]",
)

const OWN = "preset"
const CUSTOM = "custom"

/**
 * Recolours the active preset: its own colours, a curated theme, or any colour
 * picked by hand. Each swatch shows the primary the theme gives this preset in
 * the current mode, so it previews the result rather than a raw hue.
 */
export function ThemePicker({
  preset,
  mode,
  theme,
  onChange,
}: {
  preset: Preset
  mode: Mode
  theme: ColorTheme | undefined
  onChange: (theme: ColorTheme | undefined) => void
}) {
  const fills = useMemo(
    () => new Map(colorThemes.map((each) => [each.name, recolor(preset, each)[mode].primary])),
    [preset, mode],
  )
  const custom = theme && !colorThemes.includes(theme) ? theme : undefined
  const selected = !theme ? OWN : custom ? CUSTOM : theme.name
  const customFill = custom ? recolor(preset, custom)[mode].primary : undefined

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span id="theme-label" className="text-[0.8125rem] text-foreground">
          Colour theme
        </span>
        <span className="text-xs text-muted-foreground">
          {!theme ? "Preset colours" : custom ? `Custom ${custom.name}` : theme.label}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <RadioGroup
          aria-labelledby="theme-label"
          value={selected}
          onValueChange={(value) => {
            if (value === OWN) onChange(undefined)
            else onChange(colorThemes.find((each) => each.name === value))
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <Radio.Root
            value={OWN}
            aria-label="Preset colours"
            title="Preset colours"
            className={swatch}
            style={{ background: preset[mode].primary }}
          />
          {colorThemes.map((each) => (
            <Radio.Root
              key={each.name}
              value={each.name}
              aria-label={each.label}
              title={each.label}
              className={swatch}
              style={{ background: fills.get(each.name) }}
            />
          ))}
        </RadioGroup>
        <label
          title="Custom colour"
          data-checked={custom ? "" : undefined}
          className={cn(
            swatch,
            "has-focus-visible:[outline:var(--focus-width)_solid_var(--ring)] has-focus-visible:[outline-offset:var(--focus-offset)]",
          )}
          style={{
            background:
              customFill ??
              "conic-gradient(from 0deg, oklch(0.7 0.2 0), oklch(0.7 0.2 90), oklch(0.7 0.2 180), oklch(0.7 0.2 270), oklch(0.7 0.2 360))",
          }}
        >
          <input
            type="color"
            aria-label="Custom colour"
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            value={custom ? custom.name : (toHex(preset.light.primary) ?? "#3366ff")}
            onChange={(event) => onChange(customTheme(event.currentTarget.value))}
          />
        </label>
      </div>
      <p className="text-xs/relaxed text-muted-foreground">
        Recolours this preset's primary, focus ring and accent in light and dark. The last swatch
        picks any colour.
      </p>
    </div>
  )
}
