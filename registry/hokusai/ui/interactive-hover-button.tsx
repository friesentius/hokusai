import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type InteractiveHoverButtonProps = Omit<ButtonProps, "className"> & { className?: string }

/**
 * A Button with a small dot beside its label that blooms into a soft tinted
 * wash on hover or keyboard focus, a livelier affordance than a flat colour
 * change. Behaves exactly like Button otherwise: same variants, sizes,
 * disabled and press states. The wash is a translucent currentColor fill
 * (Shimmer Button's own technique) revealed through a `clip-path: circle()`
 * that grows from the dot's position, so its reach scales with the button's
 * own box at any width instead of a fixed-size circle falling short on a
 * wide button. The bloom is a transition triggered by `:hover`/
 * `:focus-visible`, not a loop, so the component-rules loop checks do not
 * apply to it, but hokusai.css's reduced-motion policy still removes this
 * travel, so the transition is dropped under reduced motion: the wash then
 * snaps straight to its end state instead of sliding into view. A disabled
 * button already ignores pointer events via Button's own `disabled:` class,
 * so hover can never trigger the bloom on a disabled button in the first
 * place, with nothing extra needed here.
 */
function InteractiveHoverButton({ className, children, ...props }: InteractiveHoverButtonProps) {
  return (
    <Button
      data-slot="interactive-hover-button"
      className={cn(
        "group/interactive-hover-button relative isolate overflow-hidden ps-7",
        "[--interactive-hover-button-glow:color-mix(in_oklab,currentColor_35%,transparent)]",
        "[--interactive-hover-button-glow-x:left_1.25rem]",
        "rtl:[--interactive-hover-button-glow-x:right_1.25rem]",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10",
          "bg-[var(--interactive-hover-button-glow)]",
          "[clip-path:circle(0%_at_var(--interactive-hover-button-glow-x)_top_50%)]",
          "transition-[clip-path] duration-base ease-standard",
          "group-hover/interactive-hover-button:[clip-path:circle(150%_at_var(--interactive-hover-button-glow-x)_top_50%)]",
          "group-focus-visible/interactive-hover-button:[clip-path:circle(150%_at_var(--interactive-hover-button-glow-x)_top_50%)]",
          "in-data-[motion=reduced]:transition-none motion-reduce:transition-none",
        )}
      />
      {children}
    </Button>
  )
}

export { InteractiveHoverButton, type InteractiveHoverButtonProps }
