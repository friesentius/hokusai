import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type InteractiveHoverButtonProps = Omit<ButtonProps, "className"> & { className?: string }

/**
 * A Button whose surface fills with the accent colour in a growing circle on
 * hover or keyboard focus, a livelier affordance than a flat colour change.
 * Behaves exactly like Button otherwise: same variants, sizes, disabled and
 * press states. Uses `bg-accent`/`text-accent-foreground`, the same tested
 * pair Button's own `outline` variant swaps to on hover, not a translucent
 * wash: a translucent currentColor fill was tried first and discarded, since
 * it either had to sit over the label (eroding its contrast against the
 * background, which failed WCAG AA on more than one preset and custom
 * colour theme once the wash crossed even a few percent) or behind an
 * opaque plate copying the button's resting fill, which does not hold up
 * either: Button's own hover fills are themselves translucent
 * (`hover:bg-primary/90` and similar), so the plate would inherit that same
 * alpha and let the wash underneath leak straight through on the one state
 * that actually triggers it, and wrapping the label broke Button's
 * `has-[>svg]` icon spacing besides. A flat, opaque pair swap sidesteps the
 * whole class of problem: the label is never read against anything but a
 * token pair tests/themes.test.ts already holds to 4.5:1 in every preset,
 * mode and custom colour theme. The circle is a `clip-path` revealed from
 * beside the label, so its reach scales with the button's own box at any
 * width instead of a fixed-size circle falling short on a wide one, and it
 * flips origin under RTL. The reveal is a transition triggered by
 * `:hover`/`:focus-visible`, not a loop, so the component-rules loop checks
 * do not apply to it, but hokusai.css's reduced-motion policy still removes
 * this travel, so the transition is dropped under reduced motion: the fill
 * then snaps straight to its end state instead of sliding into view. A
 * disabled button already ignores pointer events via Button's own
 * `disabled:` class, so hover can never trigger it on a disabled button in
 * the first place, with nothing extra needed here.
 */
function InteractiveHoverButton({ className, children, ...props }: InteractiveHoverButtonProps) {
  return (
    <Button
      data-slot="interactive-hover-button"
      className={cn(
        "group/interactive-hover-button relative isolate overflow-hidden",
        "group-hover/interactive-hover-button:text-accent-foreground group-focus-visible/interactive-hover-button:text-accent-foreground",
        "[--interactive-hover-button-x:left_0%]",
        "rtl:[--interactive-hover-button-x:right_0%]",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 bg-accent",
          "[clip-path:circle(0%_at_var(--interactive-hover-button-x)_top_50%)]",
          "transition-[clip-path] duration-fast ease-standard",
          "group-hover/interactive-hover-button:[clip-path:circle(150%_at_var(--interactive-hover-button-x)_top_50%)]",
          "group-focus-visible/interactive-hover-button:[clip-path:circle(150%_at_var(--interactive-hover-button-x)_top_50%)]",
          "in-data-[motion=reduced]:transition-none motion-reduce:transition-none",
        )}
      />
      {children}
    </Button>
  )
}

export { InteractiveHoverButton, type InteractiveHoverButtonProps }
