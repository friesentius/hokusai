import { useId, useState, type ReactNode } from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { ChevronDownIcon } from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Slider as TokenSlider, SliderLabel, SliderValue } from "@/components/ui/slider"
import { cn } from "@/lib/utils"

import { alphaOf, hexToOklch, isColor, toHex } from "../color.ts"

function isWide(): boolean {
  return typeof window === "undefined" || window.matchMedia("(min-width: 64rem)").matches
}

/**
 * The builder's sections, each a heading that opens its controls. On narrow
 * screens the panel sits above the preview, so only the first one starts open.
 */
export function Sections({
  open,
  value,
  onValueChange,
  children,
}: {
  /** The sections that start open on a wide screen. */
  open?: string[]
  /** The open sections, for a parent that owns them; `open` is then ignored. */
  value?: string[]
  onValueChange?: (value: string[]) => void
  children: ReactNode
}) {
  const [initial] = useState(() => (isWide() ? (open ?? []) : (open ?? []).slice(0, 1)))
  return value ? (
    <Accordion multiple value={value} onValueChange={(next) => onValueChange?.(next as string[])}>
      {children}
    </Accordion>
  ) : (
    <Accordion multiple defaultValue={initial}>
      {children}
    </Accordion>
  )
}

export function Section({
  value,
  title,
  count,
  children,
}: {
  /** Stable identity, so a title that names the mode keeps its open state. */
  value: string
  title: string
  /** Number of edited tokens in the section. */
  count?: number
  children: ReactNode
}) {
  return (
    <AccordionItem value={value} data-section={value}>
      <AccordionTrigger className="gap-2 py-3.5 text-[0.8125rem] font-semibold tracking-tight hover:no-underline">
        <span className="flex-1">{title}</span>
        {count ? (
          <Badge className="h-5 px-1.5 text-[0.6875rem] tabular-nums">{count} edited</Badge>
        ) : null}
      </AccordionTrigger>
      <AccordionContent className="gap-4 pb-5 text-foreground">{children}</AccordionContent>
    </AccordionItem>
  )
}

/**
 * A control's caption. Without `htmlFor` it is a plain caption above a group
 * that names itself, since a label element needs a field to point at.
 */
export function Label({
  htmlFor,
  changed,
  children,
}: {
  htmlFor?: string
  changed?: boolean
  children: ReactNode
}) {
  const content = (
    <>
      {children}
      {changed ? (
        <span aria-label="edited" className="size-1.5 rounded-full bg-ring" title="Edited" />
      ) : null}
    </>
  )
  const className = "flex items-center gap-1.5 text-[0.8125rem] text-foreground"
  return htmlFor ? (
    <label htmlFor={htmlFor} className={className}>
      {content}
    </label>
  ) : (
    <span className={className}>{content}</span>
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
  const number = Number.parseFloat(value)
  const current = Number.isFinite(number) ? Math.min(Math.max(number, min), max) : min
  const decimals = (step.toString().split(".")[1] ?? "").length
  return (
    <TokenSlider
      value={current}
      min={min}
      max={max}
      step={step}
      onValueChange={(next) => onChange(`${Number((next as number).toFixed(decimals))}${unit}`)}
      className="gap-y-1.5"
    >
      <SliderLabel className="flex items-center gap-1.5 text-[0.8125rem] font-normal">
        {label}
        {changed ? (
          <span aria-label="edited" className="size-1.5 rounded-full bg-ring" title="Edited" />
        ) : null}
      </SliderLabel>
      <SliderValue className="font-mono text-xs">{() => value}</SliderValue>
    </TokenSlider>
  )
}

export function Select({
  label,
  value,
  options,
  changed,
  onChange,
}: {
  label: ReactNode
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
