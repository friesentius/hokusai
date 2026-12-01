import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

type SliderProps = WithClassName<SliderPrimitive.Root.Props> & {
  /** Names for the thumbs, in order, such as ["Lightest", "Heaviest"] for a range. */
  thumbLabels?: readonly string[]
}

/*
 * The thumb and the range glide to a value chosen by a click or a key, and
 * follow the pointer exactly while dragged. Reduced motion drops the glide.
 */
const glide =
  "transition-[inset-inline-start,width,height,bottom] duration-fast ease-standard data-dragging:transition-none motion-reduce:transition-none in-data-[motion=reduced]:transition-none"

/**
 * A Base UI slider: one value, or a range with two thumbs when the value is
 * an array. Put a SliderLabel and a SliderValue inside, and they sit on one
 * row above the rail. Arrow keys step, Page Up and Down take large steps,
 * and Home and End jump to the ends. The thumbs stay inside the rail's ends
 * (`thumbAlignment="edge"`), so nothing hangs over the edge of a card.
 */
function Slider({
  className,
  children,
  value,
  defaultValue,
  min = 0,
  thumbAlignment = "edge",
  thumbLabels,
  ...props
}: SliderProps) {
  const current = value ?? defaultValue
  const thumbs = Array.isArray(current) ? current.length : 1
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      min={min}
      thumbAlignment={thumbAlignment}
      className={cn(
        "group/slider grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5",
        "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:grid-cols-1 data-[orientation=vertical]:content-center",
        "data-disabled:opacity-60",
        className,
      )}
      {...props}
    >
      {children}
      <SliderPrimitive.Control
        data-slot="slider-control"
        className={cn(
          "relative col-span-full flex touch-none items-center py-1.5 select-none",
          "data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:flex-col data-[orientation=vertical]:justify-center data-[orientation=vertical]:px-1.5 data-[orientation=vertical]:py-0",
          "data-disabled:cursor-not-allowed",
        )}
      >
        <SliderPrimitive.Track
          data-slot="slider-track"
          className={cn(
            "relative h-1.5 w-full grow overflow-visible rounded-slider bg-muted ring-1 ring-control ring-inset",
            "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5",
          )}
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className={cn("rounded-slider bg-primary", glide)}
          />
          {Array.from({ length: thumbs }, (_, index) => (
            <SliderPrimitive.Thumb
              // The thumbs are positional: one per value.
              // oxlint-disable-next-line react/no-array-index-key
              key={index}
              index={index}
              aria-label={thumbLabels?.[index]}
              data-slot="slider-thumb"
              className={cn(
                "group/slider-thumb block size-4 shrink-0 cursor-grab rounded-slider border-2 border-primary bg-primary-foreground shadow-control select-none",
                glide,
                "transition-[inset-inline-start,bottom,scale,transform,border-color,box-shadow]",
                // The press from the motion tokens, as on a switch thumb: it is about a quarter
                // of a button's size, so it squashes four times as far to read the same, and
                // sinks by half the press offset through transform, as Base UI owns translate.
                "data-dragging:cursor-grabbing",
                "not-data-disabled:active:scale-[calc(1-(1-var(--motion-press-scale))*4)] data-dragging:scale-[calc(1-(1-var(--motion-press-scale))*4)]",
                "not-data-disabled:active:[transform:translate(calc(var(--motion-press-offset)/2),calc(var(--motion-press-offset)/2))] data-dragging:[transform:translate(calc(var(--motion-press-offset)/2),calc(var(--motion-press-offset)/2))]",
                // The focus lands on the range input inside, so the ring follows it.
                "has-[:focus-visible]:outline-(length:--focus-width) has-[:focus-visible]:outline-offset-(--focus-offset) has-[:focus-visible]:outline-ring",
                // A finger-sized hit area that does not change the layout.
                "after:absolute after:-inset-2.5",
                "data-disabled:cursor-not-allowed",
                "data-invalid:border-destructive data-invalid:[--ring:var(--destructive)]",
              )}
            />
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

/** The slider's visible name. It sits at the inline start of the row above the rail. */
function SliderLabel({ className, ...props }: WithClassName<SliderPrimitive.Label.Props>) {
  return (
    <SliderPrimitive.Label
      data-slot="slider-label"
      className={cn(
        "text-sm leading-snug font-medium text-foreground select-none group-data-disabled/slider:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  )
}

/**
 * The value as text at the inline end of the row, formatted by `format` on the
 * Slider. A range shows both ends, "90 – 170"; pass children to say it your way.
 */
function SliderValue({ className, ...props }: WithClassName<SliderPrimitive.Value.Props>) {
  return (
    <SliderPrimitive.Value
      data-slot="slider-value"
      className={cn(
        "col-start-2 justify-self-end text-sm text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    />
  )
}

export { Slider, SliderLabel, SliderValue, type SliderProps }
