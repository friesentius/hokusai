import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type InteractiveHoverButtonProps = Omit<ButtonProps, "className"> & { className?: string }

/**
 * A Button with a small dot beside its label that blooms into a soft tinted
 * wash on hover or keyboard focus, a livelier affordance than a flat colour
 * change. Behaves exactly like Button otherwise: same variants, sizes,
 * disabled and press states. The dot is a translucent currentColor wash
 * (Shimmer Button's own technique), so it never threatens the label's own
 * contrast at any size and reads on any variant without a new colour token.
 * The bloom is a transition triggered by `:hover`/`:focus-visible`, not a
 * loop, so the component-rules loop checks do not apply to it; a disabled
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
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "absolute start-3 top-1/2 -z-10 size-2 -translate-y-1/2 rounded-badge",
          "bg-[var(--interactive-hover-button-glow)]",
          "transition-transform duration-base ease-standard",
          "group-hover/interactive-hover-button:scale-[14] group-focus-visible/interactive-hover-button:scale-[14]",
        )}
      />
      {children}
    </Button>
  )
}

export { InteractiveHoverButton, type InteractiveHoverButtonProps }
