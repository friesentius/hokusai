import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ShimmerButtonProps = Omit<ButtonProps, "className"> & { className?: string }

/**
 * A Button with a light panning across its border ring on a loop, for a
 * primary call to action worth a second glance. Behaves exactly like
 * Button, since it is one: same variants, sizes, focus ring, disabled and
 * press states. Reduced motion drops the sweep and leaves a plain Button.
 * Masked to a thin ring at the border, Rainbow Button's own two-layer mask
 * technique, rather than panning across the full face: the label is never
 * read against anything but the plain fill, so there is no contrast
 * question to answer for it. The gradient's `background-origin` is the
 * border box, not the default padding box, so the image still covers the
 * ring's top and bottom edges, not just the two sides nearer the gradient's
 * own diagonal.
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
        "before:bg-size-[200%_100%] before:bg-no-repeat before:bg-origin-border",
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
