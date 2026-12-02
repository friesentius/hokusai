import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ShimmerButtonProps = Omit<ButtonProps, "className"> & { className?: string }

/**
 * A Button with a light sweeping across its surface on a loop, for a
 * primary call to action worth a second glance. Behaves exactly like
 * Button, since it is one: same variants, sizes, focus ring, disabled and
 * press states. Reduced motion drops the sweep and leaves a plain Button.
 * The label sits in its own `bg-inherit` plate, copying the button's own
 * resting fill straight from its parent and given its own stacking position
 * so it paints above the sweep, so the glyphs always render on the
 * undiluted fill colour as the sweep passes rather than tinting the
 * background right behind them: contrast against the label is unaffected
 * by this effect, by construction, not by a tuned opacity (one was tried
 * and failed WCAG AA on more than one preset and custom colour theme once
 * the glow crossed even a few percent). This only protects the label on a
 * variant with its own fill (`default`, `secondary`, `destructive`,
 * `outline`): `ghost` and `link` have no background of their own to
 * inherit, so the sweep would reach the label directly on those two and
 * this effect is not meant for them.
 */
function ShimmerButton({ className, children, ...props }: ShimmerButtonProps) {
  return (
    <Button
      data-slot="shimmer-button"
      className={cn(
        "relative overflow-hidden",
        "before:absolute before:inset-0 before:content-['']",
        "[--shimmer-button-glow:color-mix(in_oklab,currentColor_40%,transparent)]",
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
    >
      <span className="relative -mx-1 inline-flex items-center gap-2 bg-inherit px-1">
        {children}
      </span>
    </Button>
  )
}

export { ShimmerButton, type ShimmerButtonProps }
