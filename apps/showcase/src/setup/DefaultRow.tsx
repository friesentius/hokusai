import { Select } from "../panel/controls.tsx"
import {
  defaultLabel,
  formatDefault,
  specOf,
  valueOf,
  type DefaultKey,
  type Setup,
} from "./state.ts"

/**
 * One configurable default, as a choice of its values, the baseline marked: the preset's
 * recommendation, or what a project has now when it is refreshed.
 */
export function DefaultRow({ setup, entry }: { setup: Setup; entry: DefaultKey }) {
  const spec = specOf(entry)
  const baseline = valueOf(setup.recommended, entry)
  const marker = setup.loaded ? " (current)" : " (recommended)"
  const values = spec.type === "enum" ? [...spec.values] : [...spec.suggested]
  const options = values.map((value) => ({
    value: String(value),
    label: `${formatDefault(entry, value)}${value === baseline ? marker : ""}`,
  }))
  return (
    <div className="flex flex-col gap-1.5">
      <Select
        label={defaultLabel(entry)}
        value={String(valueOf(setup.defaults, entry))}
        options={options}
        changed={setup.isChosen(entry)}
        onChange={(value) =>
          setup.setDefault(entry, typeof baseline === "number" ? Number(value) : value)
        }
      />
      <p className="text-xs/relaxed text-muted-foreground">{spec.description}</p>
    </div>
  )
}
