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
 * origin under RTL, clipped by the button's own `overflow-hidden`. On every
 * variant with an opaque resting background - `default`, `secondary`,
 * `destructive` and `outline` - the button's own background also swaps to
 * `bg-accent`, matching the circle, but only once the circle has had its
 * full `duration-fast` to finish growing (held at zero duration itself, so
 * it snaps rather than fades in behind the now-settled circle), and snaps
 * straight back on leaving with no delay either. Without that swap, the
 * button's own background stays a different opaque colour under the circle
 * for as long as the hover or focus lasts: right at the curved corner, both
 * layers are antialiased against the same curve, so a pixel only half
 * inside it paints each colour at that same partial coverage, leaving a
 * visible sliver of the button's own colour under the circle's edge even
 * once fully grown. Matching the background to the circle turns that sliver
 * into the same colour over itself, no longer visible. A brief version of
 * it can still show while the circle is partway through growing, before the
 * delay has elapsed; a flat colour change would not have this seam at all,
 * so it is the cost of the growing circle, not a bug to chase further.
 * `outline` already swaps to this same `bg-accent` on hover natively with no
 * delay, so pointer hover never showed this seam, but keyboard focus had no
 * native swap at all, so it kept the sliver indefinitely until this same
 * delayed swap covered that path too, at the cost of folding its hover into
 * the shared delayed-then-pop timing as well, for one single, consistent
 * mechanism rather than a hover/focus split. `ghost` has no opaque
 * background of its own at rest to begin with, so stacking the circle over
 * it never bleeds regardless of trigger, and is left alone; `link` has no
 * background at all either, so it is left alone too. On `secondary`, visibility of the circle
 * itself depends on how far apart the preset's own `secondary` and `accent`
 * sit: in Sumi they differ by a thousandth of chroma at the same lightness
 * in both modes, so the reveal is not visible there (and, since the fill is
 * opaque, `secondary` then has no visible hover feedback at all); Ember and
 * Ledger's own gap is wider and shows. A colour theme recolours `accent`
 * toward the theme's own hue without touching `secondary`, which widens
 * that gap further on a preset whose `accent` already carries some chroma
 * (Ledger, clearly; Ember, more gently) - but not on Sumi, whose `accent`
 * starts close to grey, so a hue change alone still reads as no change at
 * all. The reveal is a transition triggered by `:hover`/`:focus-visible`,
 * not a loop, so the component-rules loop checks do not apply to it, but
 * hokusai.css's reduced-motion policy still removes this travel: both the
 * circle and the background swap snap straight to their end state, with no
 * delay and so no seam-while-growing either. A disabled button already
 * ignores pointer events via Button's own `disabled:` class, so hover can
 * never trigger it there.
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
        "[--interactive-hover-button-delay:var(--motion-fast)]",
        "[--interactive-hover-button-pop:0s]",
        "in-data-[motion=reduced]:[--interactive-hover-button-delay:0s]",
        "motion-reduce:[--interactive-hover-button-delay:0s]",
        // Mirrors Button's own transition list (button.tsx:
        // "transition-[color,background-color,border-color,box-shadow,scale,translate]"),
        // so every property but background-color keeps its usual duration-fast.
        // Leaving pops the background straight back to its resting colour
        // (no delay, no duration), so it never fades alongside the circle's
        // own shrink and re-opens the same seam in reverse.
        "not-data-[variant=ghost]:not-data-[variant=link]:[transition:color_var(--motion-fast)_var(--motion-ease-standard),background-color_var(--interactive-hover-button-pop)_var(--interactive-hover-button-pop),border-color_var(--motion-fast)_var(--motion-ease-standard),box-shadow_var(--motion-fast)_var(--motion-ease-standard),scale_var(--motion-fast)_var(--motion-ease-standard),translate_var(--motion-fast)_var(--motion-ease-standard)]",
        "not-data-[variant=ghost]:not-data-[variant=link]:hover:bg-accent",
        "not-data-[variant=ghost]:not-data-[variant=link]:focus-visible:bg-accent",
        "not-data-[variant=ghost]:not-data-[variant=link]:hover:[transition:color_var(--motion-fast)_var(--motion-ease-standard),background-color_var(--interactive-hover-button-pop)_var(--interactive-hover-button-delay),border-color_var(--motion-fast)_var(--motion-ease-standard),box-shadow_var(--motion-fast)_var(--motion-ease-standard),scale_var(--motion-fast)_var(--motion-ease-standard),translate_var(--motion-fast)_var(--motion-ease-standard)]",
        "not-data-[variant=ghost]:not-data-[variant=link]:focus-visible:[transition:color_var(--motion-fast)_var(--motion-ease-standard),background-color_var(--interactive-hover-button-pop)_var(--interactive-hover-button-delay),border-color_var(--motion-fast)_var(--motion-ease-standard),box-shadow_var(--motion-fast)_var(--motion-ease-standard),scale_var(--motion-fast)_var(--motion-ease-standard),translate_var(--motion-fast)_var(--motion-ease-standard)]",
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
