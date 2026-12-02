import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type InteractiveHoverButtonProps = Omit<ButtonProps, "className"> & { className?: string }

/**
 * A Button whose surface fills with the accent colour in a growing circle on
 * hover or keyboard focus, a livelier affordance than a flat colour change.
 * Behaves exactly like Button otherwise: same variants, sizes, disabled and
 * press states. Uses the opaque `bg-accent`/`text-accent-foreground` pair,
 * the same one Button's own `outline` variant already swaps to on hover, so
 * the label is never read against anything but a token pair
 * `tests/themes.test.ts` holds to 4.5:1 in every preset, mode and custom
 * colour theme: there is no translucency here for anything to leak through.
 * The circle is a `clip-path` revealed from beside the label, so its reach
 * scales with the button's own box at any width instead of a fixed-size
 * circle falling short on a wide one, and it flips origin under RTL. The
 * reveal is a transition triggered by `:hover`/`:focus-visible`, not a loop,
 * so the component-rules loop checks do not apply to it, but hokusai.css's
 * reduced-motion policy still removes this travel, so the transition is
 * dropped under reduced motion: the fill then snaps straight to its end
 * state instead of sliding into view. A disabled button already ignores
 * pointer events via Button's own `disabled:` class, so hover can never
 * trigger it on a disabled button in the first place, with nothing extra
 * needed here. On the `outline` variant specifically, the reveal is
 * invisible on pointer hover, since `outline`'s own native hover already
 * swaps to this same `bg-accent`; it still shows on keyboard focus. In a
 * very neutral preset where `secondary` and `accent` sit close together
 * (Sumi's own quiet palette does this), the reveal on `secondary` can read
 * just as subtly; a livelier preset or colour theme shows it clearly on
 * every variant.
 */
function InteractiveHoverButton({ className, children, ...props }: InteractiveHoverButtonProps) {
  return (
    <Button
      data-slot="interactive-hover-button"
      className={cn(
        "group/interactive-hover-button relative isolate overflow-hidden",
        "hover:text-accent-foreground focus-visible:text-accent-foreground",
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
