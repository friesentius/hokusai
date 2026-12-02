import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type InteractiveHoverButtonProps = Omit<ButtonProps, "className"> & { className?: string }

/**
 * A Button whose surface fills with the accent colour in a growing circle on
 * hover or keyboard focus, a livelier affordance than a flat colour change.
 * Behaves exactly like Button otherwise: same variants, sizes, disabled and
 * press states. Uses the opaque `bg-accent`/`text-accent-foreground` pair,
 * held to 4.5:1 in every preset, mode and custom colour theme by
 * `tests/themes.test.ts`. The circle is a `clip-path` revealed from beside
 * the label, scaling with the button's own box at any width, and flips
 * origin under RTL. The reveal is a transition triggered by
 * `:hover`/`:focus-visible`, not a loop, so the component-rules loop checks
 * do not apply to it, but hokusai.css's reduced-motion policy still removes
 * this travel, dropping the transition so the fill snaps straight to its end
 * state. A disabled button already ignores pointer events via Button's own
 * `disabled:` class, so hover can never trigger it there. On `outline` and
 * `ghost` specifically, the reveal is invisible on pointer hover, since both
 * already swap to this same `bg-accent` natively; it still shows on keyboard
 * focus for both. In Sumi specifically, `secondary` and `accent` sit close
 * enough together that the reveal on `secondary` reads subtly too; Ember and
 * Ledger show it clearly on every variant. The fill sits behind the label
 * through DOM order, not a negative `z-index`: Chromium can paint a negative
 * `z-index` descendant behind its own parent's `box-shadow` rather than in
 * front of it, and every Button variant has one (`shadow-button`). The label
 * is wrapped in its own `relative` span instead, which promotes it to the
 * same positioned-descendant stacking tier as the fill; placed after the
 * fill in the markup, it wins that tier by DOM order and reads on top. That
 * span repeats Button's own `inline-flex items-center gap-2` so an icon and
 * text inside it still align and space the same way; an icon passed as a
 * child is no longer Button's own direct child, though, so Button's
 * `has-[>svg]:px-3` tighter padding does not kick in for one here.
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
          "absolute inset-0 bg-accent",
          "[clip-path:circle(0%_at_var(--interactive-hover-button-x)_top_50%)]",
          "transition-[clip-path] duration-fast ease-standard",
          "group-hover/interactive-hover-button:[clip-path:circle(150%_at_var(--interactive-hover-button-x)_top_50%)]",
          "group-focus-visible/interactive-hover-button:[clip-path:circle(150%_at_var(--interactive-hover-button-x)_top_50%)]",
          "in-data-[motion=reduced]:transition-none motion-reduce:transition-none",
        )}
      />
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </Button>
  )
}

export { InteractiveHoverButton, type InteractiveHoverButtonProps }
