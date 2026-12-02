import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ShimmerButtonProps = Omit<ButtonProps, "className"> & { className?: string }

/**
 * A Button with a light sweeping around its border ring on a loop, for a
 * primary call to action worth a second glance. Behaves exactly like
 * Button, since it is one: same variants, sizes, focus ring, disabled and
 * press states. Reduced motion drops the sweep and leaves a plain Button.
 * Masked to a thin ring at the border, Rainbow Button's own two-layer mask
 * technique, rather than sweeping across the full face: a version that
 * passed behind the label was tried first and discarded, since it either
 * had to sit over the label (eroding its contrast against the background,
 * which failed WCAG AA on more than one preset and custom colour theme once
 * the glow crossed even a few percent) or behind an opaque plate, which
 * does not hold up either: Button's own hover fills are themselves
 * translucent (`hover:bg-primary/90` and similar), so the plate would
 * inherit that same alpha and let the glow underneath leak straight
 * through. Confining the sweep to the ring sidesteps the whole class of
 * problem: the label is never read against anything but the plain fill.
 */
function ShimmerButton({ className, ...props }: ShimmerButtonProps) {
  return (
    <Button
      data-slot="shimmer-button"
      className={cn(
        "relative",
        "before:absolute before:inset-0 before:rounded-button before:border-2 before:border-transparent before:content-['']",
        "[--shimmer-button-glow:color-mix(in_oklab,currentColor_40%,transparent)]",
        "before:[mask-image:linear-gradient(black,black),linear-gradient(black,black)]",
        "before:[mask-composite:exclude] before:[mask-clip:padding-box,border-box]",
        "before:bg-[linear-gradient(110deg,transparent_40%,var(--shimmer-button-glow)_50%,transparent_60%)]",
        "before:bg-size-[200%_100%] before:bg-no-repeat",
        "before:[--shimmer-button-from:150%] before:[--shimmer-button-to:-50%]",
        "rtl:before:[--shimmer-button-from:-50%] rtl:before:[--shimmer-button-to:150%]",
        "before:animate-[hokusai-shimmer-button-sweep_calc(var(--motion-slow)*8)_var(--motion-ease-standard)_infinite]",
        "in-data-[motion=reduced]:before:animate-none motion-reduce:before:animate-none",
        "in-data-[motion=reduced]:before:bg-none motion-reduce:before:bg-none",
        "disabled:before:hidden data-disabled:before:hidden",
        className,
      )}
      {...props}
    />
  )
}

export { ShimmerButton, type ShimmerButtonProps }
