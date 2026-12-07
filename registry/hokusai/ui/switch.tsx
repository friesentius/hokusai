import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cva, type VariantProps } from "class-variance-authority"

import { defaults } from "@/lib/hokusai-defaults"
import { cn } from "@/lib/utils"

const switchVariants = cva(
  [
    // Sized by its content box, so the thumb's travel is exact in spacing units.
    "group/switch relative box-content inline-flex shrink-0 cursor-pointer items-center rounded-switch border border-control bg-input-background p-0.5 shadow-input outline-none select-none",
    "transition-[background-color,border-color,box-shadow,scale,translate] duration-fast ease-standard",
    "focus-ring",
    // The press from the motion tokens, shared between the track and the thumb by
    // --switch-press-thumb: 0 (the default) presses the track like any pressable surface,
    // 1 leaves the track still and presses the thumb instead. Reduced motion zeroes the
    // press tokens, so neither part moves.
    "[&:active:not(:disabled,[data-disabled])]:scale-[calc(1-(1-var(--motion-press-scale))*(1-var(--switch-press-thumb,0)))]",
    "[&:active:not(:disabled,[data-disabled])]:translate-[calc(var(--motion-press-offset)*(1-var(--switch-press-thumb,0)))]",
    // A finger-sized hit area that does not change the layout.
    "after:absolute after:-inset-x-1 after:-inset-y-2",
    "data-checked:border-primary data-checked:bg-primary",
    "data-disabled:cursor-not-allowed data-disabled:opacity-60",
    "aria-invalid:border-destructive aria-invalid:[--ring:var(--destructive)] data-invalid:border-destructive data-invalid:[--ring:var(--destructive)]",
  ],
  {
    variants: {
      size: {
        sm: "h-2.5 w-5",
        default: "h-3.5 w-7",
      },
    },
    defaultVariants: defaults.switch,
  },
)

type SwitchProps = Omit<SwitchPrimitive.Root.Props, "className"> &
  VariantProps<typeof switchVariants> & { className?: string }

/**
 * A Base UI switch for a setting that applies at once. Off, it is a form
 * field: the Input's fill, a `control` outline and a muted thumb. On, it fills with
 * primary. The thumb slides along the reading direction, so it flips in RTL,
 * The press squashes (and sinks) the track, or with `--switch-press-thumb: 1`
 * the thumb while the track stays put.
 */
function Switch({ className, size = defaults.switch.size, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(switchVariants({ size }), className)}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-switch bg-muted-foreground",
          "transition-[translate,scale,transform,background-color] duration-fast ease-standard",
          // The thumb's share of the press. It is about a quarter of a button's size, so it
          // squashes four times as far to read the same. It sinks by half the press offset,
          // which keeps it inside the track's padding, through transform so translate stays
          // free for the travel.
          "group-[:active:not([data-disabled])]/switch:scale-[calc(1-(1-var(--motion-press-scale))*4*var(--switch-press-thumb,0))]",
          "group-[:active:not([data-disabled])]/switch:[transform:translate(calc(var(--motion-press-offset)/2*var(--switch-press-thumb,0)),calc(var(--motion-press-offset)/2*var(--switch-press-thumb,0)))]",
          // The thumb is as tall as the track's content box and travels the rest of its width.
          "group-data-[size=default]/switch:size-3.5 group-data-[size=sm]/switch:size-2.5",
          "group-data-[size=default]/switch:data-checked:translate-x-3.5 group-data-[size=sm]/switch:data-checked:translate-x-2.5",
          "rtl:group-data-[size=default]/switch:data-checked:-translate-x-3.5 rtl:group-data-[size=sm]/switch:data-checked:-translate-x-2.5",
          "data-checked:bg-primary-foreground",
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch, switchVariants, type SwitchProps }
