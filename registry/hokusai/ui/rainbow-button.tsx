import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type RainbowButtonProps = Omit<ButtonProps, "className"> & { className?: string }

/**
 * A Button with a multi-hue band panning across its border on a loop, a
 * livelier call to action than Shimmer Button's quieter sweep. Behaves
 * exactly like Button: same variants, sizes, focus ring, disabled and press
 * states. The band is masked to a thin ring at the border and never touches
 * the label, built from the status and action tokens (destructive, warning,
 * success, primary, ring) so it reads as genuinely multi-hue in every preset
 * and colour theme, not a tint of one colour. It flips under RTL, the same
 * as Shimmer Button's sweep: a linear pan reads as travel across the
 * control, unlike Border Beam's lap around a physical rectangle, which has
 * no reading-direction meaning. Reduced motion freezes the band in place,
 * which reads as a plain two-tone ring rather than a stuck effect, since a
 * repeating pattern has no single "correct" moving frame to be caught
 * between. Disabled hides the band outright, matching Shimmer Button.
 */
function RainbowButton({ className, ...props }: RainbowButtonProps) {
  return (
    <Button
      data-slot="rainbow-button"
      className={cn(
        "relative",
        "before:absolute before:inset-0 before:rounded-button before:border-2 before:border-transparent before:content-['']",
        "before:[mask-image:linear-gradient(black,black),linear-gradient(black,black)]",
        "before:[mask-composite:exclude] before:[mask-clip:padding-box,border-box]",
        "before:bg-[repeating-linear-gradient(90deg,var(--destructive)_0rem,var(--warning)_1.6rem,var(--success)_3.2rem,var(--primary)_4.8rem,var(--ring)_6.4rem,var(--destructive)_8rem)]",
        "before:bg-size-[8rem_100%]",
        "before:[--rainbow-button-to:-8rem] rtl:before:[--rainbow-button-to:8rem]",
        "before:animate-[hokusai-rainbow-button-flow_calc(var(--motion-slow)*10)_var(--motion-ease-standard)_infinite]",
        "in-data-[motion=reduced]:before:animate-none motion-reduce:before:animate-none",
        "disabled:before:hidden data-disabled:before:hidden",
        className,
      )}
      {...props}
    />
  )
}

export { RainbowButton, type RainbowButtonProps }
