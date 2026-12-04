"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type ChipGroupContextValue = {
  /** Whether the group has finished its first render, so a chip mounting now was just added. */
  settled: React.RefObject<boolean>
}

const ChipGroupContext = React.createContext<ChipGroupContextValue | null>(null)

type ChipGroupProps = Omit<React.ComponentProps<"ul">, "className"> & { className?: string }

/**
 * A wrapping row of chips, as a list: name it with `aria-label` ("Applied
 * filters"). Chips added after it first renders pop in; the ones there on
 * the first render are simply there. When a chip is removed, focus moves to
 * the next chip's remove button, or the previous one, so a keyboard user
 * never loses their place.
 */
function ChipGroup({ className, ...props }: ChipGroupProps) {
  const settled = React.useRef(false)
  React.useEffect(() => {
    settled.current = true
  }, [])
  const context = React.useMemo(() => ({ settled }), [])
  return (
    <ChipGroupContext value={context}>
      <ul
        data-slot="chip-group"
        tabIndex={-1}
        className={cn("flex flex-wrap items-center gap-2 outline-none", className)}
        {...props}
      />
    </ChipGroupContext>
  )
}

const chipVariants = cva(
  [
    "inline-flex max-w-full shrink-0 items-center gap-1 rounded-chip border font-medium whitespace-nowrap",
    // The pop pattern, on the chip's own mount and removal rather than a Base UI part's.
    "transition-[opacity,scale] duration-base ease-enter",
    "data-starting-style:scale-(--motion-pop-scale) data-starting-style:opacity-0",
    "data-ending-style:scale-(--motion-pop-scale) data-ending-style:opacity-0 data-ending-style:duration-fast data-ending-style:ease-exit",
    "[&>svg]:pointer-events-none [&>svg]:shrink-0",
    "data-disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-border bg-card text-foreground",
      },
      size: {
        sm: "h-6 ps-2 text-xs not-has-data-[slot=chip-remove]:pe-2 has-data-[slot=chip-remove]:pe-0.5 [&>svg]:size-3",
        default:
          "h-7 ps-2.5 text-[0.8125rem] not-has-data-[slot=chip-remove]:pe-2.5 has-data-[slot=chip-remove]:pe-1 [&>svg]:size-3.5",
      },
    },
    defaultVariants: { variant: "secondary", size: "default" },
  },
)

type ChipProps = Omit<React.HTMLAttributes<HTMLElement>, "className"> &
  VariantProps<typeof chipVariants> & {
    className?: string
    /** Shows a remove button; called once the chip has left on its exit motion. */
    onRemove?: () => void
    /** The remove button's name. Unset, "Remove" and the chip's text. */
    removeLabel?: string
    disabled?: boolean
  }

/**
 * A short value someone chose and can take back: an applied filter, a
 * recipient, a tag, an attachment. With `onRemove` it carries a remove
 * button (Backspace or Delete on it removes too); the chip pops out on the
 * shared pop pattern before `onRemove` fires, so remove it from your list
 * there. Reduced motion keeps only the fade.
 */
function Chip({
  className,
  variant = "secondary",
  size = "default",
  onRemove,
  removeLabel,
  disabled = false,
  children,
  ...props
}: ChipProps) {
  const group = React.useContext(ChipGroupContext)
  const ref = React.useRef<HTMLElement>(null)
  // Pops in only when added to a group that has already rendered.
  const [entering, setEntering] = React.useState(() => group?.settled.current === true)
  const [leaving, setLeaving] = React.useState(false)
  const removed = React.useRef(false)

  React.useEffect(() => {
    if (!entering) return
    const frame = requestAnimationFrame(() => setEntering(false))
    return () => cancelAnimationFrame(frame)
  }, [entering])

  const label = removeLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove")

  const remove = (fromKeyboard: boolean) => {
    if (removed.current || disabled) return
    removed.current = true
    const element = ref.current
    // Where focus goes once the chip is gone: the next chip's remove button, else the previous.
    const list = group ? (element?.parentElement ?? null) : null
    const buttons = list
      ? [...list.querySelectorAll<HTMLElement>("[data-slot=chip-remove]:not(:disabled)")]
      : []
    const own = element?.querySelector<HTMLElement>("[data-slot=chip-remove]")
    const index = own ? buttons.indexOf(own) : -1
    const hadFocus = fromKeyboard || (own !== null && own === document.activeElement)
    const next = buttons[index + 1] ?? buttons[index - 1] ?? (list as HTMLElement | null)
    const finish = () => {
      onRemove?.()
      if (hadFocus) requestAnimationFrame(() => next?.focus({ preventScroll: true }))
    }
    if (!element || typeof element.getAnimations !== "function") {
      finish()
      return
    }
    setLeaving(true)
    requestAnimationFrame(() => {
      Promise.all(element.getAnimations().map((animation) => animation.finished))
        .catch(() => undefined)
        .then(finish)
    })
  }

  const Tag = group ? "li" : "span"
  return (
    <Tag
      ref={ref as React.Ref<never>}
      data-slot="chip"
      data-variant={variant}
      data-disabled={disabled ? "" : undefined}
      data-starting-style={entering ? "" : undefined}
      data-ending-style={leaving ? "" : undefined}
      className={cn(chipVariants({ variant, size }), className)}
      {...props}
    >
      <span className="min-w-0 truncate">{children}</span>
      {onRemove ? (
        <button
          type="button"
          data-slot="chip-remove"
          aria-label={label}
          disabled={disabled}
          onClick={(event) => remove(event.detail === 0)}
          onKeyDown={(event) => {
            if (event.key !== "Backspace" && event.key !== "Delete") return
            event.preventDefault()
            remove(true)
          }}
          className={cn(
            "flex shrink-0 cursor-pointer items-center justify-center rounded-chip-remove text-current opacity-70 outline-none",
            "motion-press focus-ring transition-[opacity,background-color,scale,translate] duration-fast ease-standard",
            "hover:bg-foreground/10 hover:opacity-100 focus-visible:opacity-100 disabled:pointer-events-none",
            size === "sm" ? "size-5 [&_svg]:size-3" : "size-5 [&_svg]:size-3.5",
          )}
        >
          <XIcon aria-hidden />
        </button>
      ) : null}
    </Tag>
  )
}

export { Chip, ChipGroup, chipVariants, type ChipGroupProps, type ChipProps }
