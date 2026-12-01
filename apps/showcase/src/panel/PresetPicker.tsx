import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"

import { cn } from "@/lib/utils"

import type { Mode, Preset } from "../../../../tokens/preset.ts"

/** One tile per shipped preset, each drawn in its own colours, radius and heading face. */
export function PresetPicker({
  presets,
  selected,
  mode,
  onSelect,
}: {
  presets: readonly Preset[]
  selected: string
  mode: Mode
  onSelect: (name: string) => void
}) {
  const current = presets.find((preset) => preset.name === selected)
  return (
    <div className="flex flex-col gap-3">
      <RadioGroup
        aria-label="Preset"
        value={selected}
        onValueChange={(value) => onSelect(value as string)}
        className="grid grid-cols-3 gap-2"
      >
        {presets.map((preset) => {
          const colors = preset[mode]
          return (
            <Radio.Root
              key={preset.name}
              value={preset.name}
              className={cn(
                "group flex cursor-pointer flex-col gap-2 rounded-lg p-1.5 pb-2 text-left focus-ring outline-none select-none",
                "transition-[background-color,box-shadow] duration-fast ease-standard hover:bg-accent",
                "data-checked:bg-accent data-checked:shadow-[inset_0_0_0_1.5px_var(--foreground)]",
              )}
            >
              <span
                aria-hidden
                className="flex h-14 flex-col justify-between overflow-hidden rounded-md border p-2"
                style={{ background: colors.background, borderColor: colors.border }}
              >
                <span
                  className="block text-[0.9375rem] leading-none"
                  style={{
                    color: colors.foreground,
                    fontFamily: preset.shared["typeface-heading"],
                    fontWeight: preset.shared["heading-weight"],
                    letterSpacing: preset.shared["heading-tracking"],
                  }}
                >
                  Aa
                </span>
                <span className="flex items-center gap-1">
                  <span
                    className="block h-2.5 w-7"
                    style={{
                      background: colors.primary,
                      borderRadius: preset.components["button-radius"] ?? preset.shared.radius,
                    }}
                  />
                  <span
                    className="block size-2.5 rounded-full"
                    style={{
                      background: colors.accent,
                      boxShadow: `inset 0 0 0 1px ${colors.border}`,
                    }}
                  />
                </span>
              </span>
              <span className="px-0.5 text-[0.8125rem] leading-none font-medium text-foreground">
                {preset.label}
              </span>
            </Radio.Root>
          )
        })}
      </RadioGroup>
      {current ? (
        <p className="text-xs/relaxed text-muted-foreground">{current.description}</p>
      ) : null}
    </div>
  )
}
