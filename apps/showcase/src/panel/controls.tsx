import { useId, useState, type ReactNode } from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { ChevronDownIcon } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { alphaOf, hexToOklch, isColor, toHex } from "../color.ts"

function isWide(): boolean {
  return typeof window === "undefined" || window.matchMedia("(min-width: 64rem)").matches
}

export function Section({
  title,
  defaultOpen = true,
  count,
  children,
}: {
  title: string
  defaultOpen?: boolean
  /** Number of edited tokens in the section. */
  count?: number
  children: ReactNode
}) {
  // On narrow screens the panel sits above the preview, so only the first section starts open.
  const [open, setOpen] = useState(() => defaultOpen && (title === "Preset" || isWide()))
  const id = useId()
  return (
    <section className="border-t first:border-t-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className="group flex w-full cursor-pointer items-center gap-2 py-3.5 text-left text-[0.8125rem] font-semibold tracking-tight text-foreground focus-ring outline-none"
      >
        <span className="flex-1">{title}</span>
        {count ? (
          <span className="rounded-full bg-primary px-1.5 py-px text-[0.6875rem] font-medium text-primary-foreground tabular-nums">
            {count} edited
          </span>
        ) : null}
        <ChevronDownIcon
          aria-hidden
          className={cn(
            "size-4 text-muted-foreground transition-transform duration-fast ease-standard",
            !open && "-rotate-90",
          )}
        />
      </button>
      <div id={id} hidden={!open} className="flex flex-col gap-4 pb-5">
        {children}
      </div>
    </section>
  )
}

export function Label({
  htmlFor,
  changed,
  children,
}: {
  htmlFor?: string
  changed?: boolean
  children: ReactNode
}) {
  return (
    <label htmlFor={htmlFor} className="flex items-center gap-1.5 text-[0.8125rem] text-foreground">
      {children}
      {changed ? (
        <span aria-label="edited" className="size-1.5 rounded-full bg-ring" title="Edited" />
      ) : null}
    </label>
  )
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: Array<{ value: T; label: string; icon?: ReactNode }>
  onChange: (value: T) => void
}) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => onChange(next as T)}
      className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg border bg-muted p-1"
    >
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          className={cn(
            "flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-md text-[0.8125rem] font-medium text-muted-foreground focus-ring outline-none select-none",
            "transition-[color,background-color,box-shadow] duration-fast ease-standard hover:text-foreground",
            "data-checked:bg-card data-checked:text-foreground data-checked:shadow-control [&_svg]:size-3.5",
          )}
        >
          {option.icon}
          {option.label}
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  changed,
  onChange,
}: {
  label: string
  value: string
  min: number
  max: number
  step: number
  unit: string
  changed?: boolean
  onChange: (value: string) => void
}) {
  const id = useId()
  const number = Number.parseFloat(value)
  const current = Number.isFinite(number) ? number : min
  const decimals = (step.toString().split(".")[1] ?? "").length
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} changed={changed}>
          {label}
        </Label>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">{value}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(event) =>
          onChange(`${Number(Number(event.target.value).toFixed(decimals))}${unit}`)
        }
        className="hk-range"
      />
    </div>
  )
}

export function Select({
  label,
  value,
  options,
  changed,
  onChange,
}: {
  label: string
  value: string
  options: Array<{ label: string; value: string }>
  changed?: boolean
  onChange: (value: string) => void
}) {
  const id = useId()
  const known = options.some((option) => option.value === value)
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} changed={changed}>
        {label}
      </Label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-8 w-full cursor-pointer appearance-none rounded-input border border-input bg-card pr-8 pl-2.5 text-[0.8125rem] text-foreground shadow-input focus-ring outline-none"
        >
          {!known ? <option value={value}>Custom</option> : null}
          {options.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
      </div>
    </div>
  )
}

/** A text field that commits every valid edit, so the preview follows as you type. */
export function TokenInput({
  value,
  validate,
  onChange,
  placeholder,
  id,
  label,
  className,
}: {
  value: string
  validate?: (value: string) => boolean
  onChange: (value: string) => void
  placeholder?: string
  id?: string
  label?: string
  className?: string
}) {
  // Local text so an invalid entry can sit in the field; a new value from outside replaces it.
  const [draft, setDraft] = useState({ text: value, from: value })
  if (draft.from !== value) setDraft({ text: value, from: value })
  const text = draft.from === value ? draft.text : value
  const setText = (next: string) => setDraft({ text: next, from: value })
  const invalid = validate ? text.trim() !== "" && !validate(text) : false
  return (
    <Input
      id={id}
      aria-label={label}
      value={text}
      placeholder={placeholder}
      spellCheck={false}
      aria-invalid={invalid || undefined}
      onChange={(event) => {
        const next = event.target.value
        setText(next)
        if (!validate || next.trim() === "" || validate(next)) onChange(next)
      }}
      onBlur={() => setText(value)}
      className={cn("h-7 px-2 font-mono text-xs md:text-xs", className)}
    />
  )
}

export function ColorRow({
  name,
  value,
  changed,
  onChange,
}: {
  name: string
  value: string
  changed?: boolean
  onChange: (value: string) => void
}) {
  const id = useId()
  const hex = toHex(value) ?? "#000000"
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} changed={changed}>
        {name}
      </Label>
      <div className="flex items-center gap-2">
        <label className="relative size-7 shrink-0 cursor-pointer overflow-hidden rounded-md border shadow-control focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
          <span aria-hidden className="hk-checker absolute inset-0" />
          <span aria-hidden className="absolute inset-0" style={{ background: value }} />
          <input
            type="color"
            value={hex}
            aria-label={`Pick ${name}`}
            onChange={(event) => onChange(hexToOklch(event.target.value, alphaOf(value)))}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
        <TokenInput id={id} value={value} validate={isColor} onChange={onChange} />
      </div>
    </div>
  )
}

export function TextRow({
  label,
  value,
  placeholder,
  changed,
  validate,
  onChange,
}: {
  label: string
  value: string
  placeholder?: string
  changed?: boolean
  validate?: (value: string) => boolean
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} changed={changed}>
        {label}
      </Label>
      <TokenInput
        id={id}
        value={value}
        placeholder={placeholder}
        validate={validate}
        onChange={onChange}
        className="h-8"
      />
    </div>
  )
}
