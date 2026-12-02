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
 * origin under RTL. The button clips that circle with its own `clip-path`
 * too, matching the button's own radius, rather than `overflow-hidden`:
 * Chromium antialiases an `overflow-hidden` corner and a child's `clip-path`
 * corner along very slightly different curves, which left a sliver of the
 * button's own background peeking through between the two right at the
 * corner once the circle had grown past it. Sharing one clip-path mechanism
 * for both removes the seam. That clip-path is outset by the focus ring's
 * own width and offset (zero past either), so it only ever trims the
 * button's corners, never the ring drawn just outside them. The reveal is a
 * transition triggered by
 * `:hover`/`:focus-visible`, not a loop, so the component-rules loop checks
 * do not apply to it, but hokusai.css's reduced-motion policy still removes
 * this travel, dropping the transition so the fill snaps straight to its end
 * state. A disabled button already ignores pointer events via Button's own
 * `disabled:` class, so hover can never trigger it there. On `outline` and
 * `ghost` specifically, the reveal is invisible on pointer hover, since both
 * already swap to this same `bg-accent` natively; it still shows on keyboard
 * focus for both. On `secondary`, visibility depends on how far apart the
 * preset's own `secondary` and `accent` sit: in Sumi they differ by a
 * thousandth of chroma at the same lightness in both modes, so the reveal
 * is not visible there (and, since the fill is opaque, `secondary` then has
 * no visible hover feedback at all); Ember and Ledger's own gap is wider and
 * shows. A colour theme recolours `accent` toward the theme's own hue
 * without touching `secondary`, which widens that gap further on a preset
 * whose `accent` already carries some chroma (Ledger, clearly; Ember, more
 * gently) - but not on Sumi, whose `accent` starts close to grey, so a hue
 * change alone still reads as no change at all.
 */
function InteractiveHoverButton({ className, children, ...props }: InteractiveHoverButtonProps) {
  return (
    <Button
      data-slot="interactive-hover-button"
      className={cn(
        "group/interactive-hover-button relative isolate",
        "[clip-path:inset(calc(-1_*_(var(--focus-width)_+_var(--focus-offset)))_round_calc(var(--button-radius,_calc(var(--radius)_*_0.8))_+_var(--focus-width)_+_var(--focus-offset)))]",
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
