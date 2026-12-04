"use client"

import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

interface CarouselContextValue {
  trackRef: React.RefObject<HTMLDivElement | null>
  current: number
  /** Whether the track is scrolled as far toward the inline end as it goes. */
  atEnd: boolean
  setSlideCount: (count: number) => void
  scrollPrev: () => void
  scrollNext: () => void
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null)

/**
 * The index of the first child at or past the track's own inline start, as if the track were
 * scrolled `shift` further than it is now: `shift = 0` is `measure`'s own live reading, and a
 * `shift` of however much further the track can scroll finds the real last reachable index,
 * sharing the exact same rule `measure` uses rather than a second one that can disagree with it.
 */
function startIndexAt(children: HTMLCollection, box: DOMRect, rtl: boolean, shift: number): number {
  const index = Array.prototype.findIndex.call(children, (slide: Element) => {
    const edge = slide.getBoundingClientRect()
    return rtl ? edge.right + shift <= box.right + 1 : edge.left - shift >= box.left - 1
  })
  return Math.max(index, 0)
}

function useCarousel(): CarouselContextValue {
  const context = React.useContext(CarouselContext)
  if (!context) {
    throw new Error("Carousel parts must be used inside a Carousel.")
  }
  return context
}

interface CarouselProps extends WithClassName<React.ComponentProps<"div">> {
  /** Names the carousel for assistive technology, since a region needs one. */
  "aria-label"?: string
}

/**
 * A region of slides the reader scrolls or steps through one at a time with
 * CarouselPrevious and CarouselNext. There is no autoplay: it only goes where
 * a drag, a scroll or a button sends it. A button pressed again before its
 * own smooth scroll settles steps from the slide it was already headed
 * toward, not the one last reported, so three quick clicks land three slides
 * on; a drag or a wheel scroll takes that back over for whatever comes next.
 */
function Carousel({ className, children, "aria-label": ariaLabel, ...props }: CarouselProps) {
  const trackRef = React.useRef<HTMLDivElement>(null)
  const [slideCount, setSlideCount] = React.useState(0)
  const [{ current, atEnd }, setPosition] = React.useState({ current: 0, atEnd: false })
  // The index a click just sent the track toward, kept so a second click arriving before the
  // first's smooth scroll settles steps from where the track is headed, not from `current`,
  // which only updates once the scroll event fires and can lag the whole way to the target.
  const pendingRef = React.useRef<number | null>(null)

  const scrollToIndex = React.useCallback(
    (index: number) => {
      const track = trackRef.current
      if (!track) return
      const last = track.children.length - 1
      let clamped = Math.max(0, Math.min(index, last))
      // With several slides in view, the last one or two children's own start can sit past
      // where the track can actually scroll to (there is no room left to bring them all the
      // way to the inline start), so clamping on child count alone can target an index the
      // track can never reach; capping it at the index `measure` would settle on once
      // scrolled all the way there keeps pendingRef (below) honest about where a scroll will
      // really end up. `maxScroll` is 0 before layout has run (as in a test with no real
      // rendering), where every child's own rect is zero too and the two can't be told apart
      // from the real case where everything already fits - so this only runs once there is
      // somewhere to scroll to at all.
      const maxScroll = track.scrollWidth - track.clientWidth
      if (maxScroll > 0) {
        const rtl = getComputedStyle(track).direction === "rtl"
        const box = track.getBoundingClientRect()
        const shift = maxScroll - Math.abs(track.scrollLeft)
        clamped = Math.min(clamped, startIndexAt(track.children, box, rtl, shift))
      }
      const target = track.children[clamped]
      if (target instanceof HTMLElement) {
        target.scrollIntoView({ inline: "start", block: "nearest" })
      }
      // Clamped onto the index the track is already at, or already headed to, means this
      // particular call scrolls nowhere - but only update pendingRef when it does not, so a
      // second click landing on the same still-in-flight target leaves that target in place
      // instead of clearing it early: it is still real, its own `scroll`/`scrollend` is still
      // coming, and clearing it here would leave a later click computing from a stale
      // `current` that has not caught up yet.
      const already = pendingRef.current ?? current
      if (clamped !== already) pendingRef.current = clamped
    },
    [current],
  )
  const scrollPrev = React.useCallback(
    () => scrollToIndex((pendingRef.current ?? current) - 1),
    [current, scrollToIndex],
  )
  const scrollNext = React.useCallback(
    () => scrollToIndex((pendingRef.current ?? current) + 1),
    [current, scrollToIndex],
  )

  React.useEffect(() => {
    const track = trackRef.current
    if (!track || slideCount === 0 || typeof ResizeObserver === "undefined") return
    // The current slide is the first one whose inline start is at or past the track's, so
    // with several slides in view it is the one at the start, and the end is where the track
    // can scroll no further.
    const measure = () => {
      const rtl = getComputedStyle(track).direction === "rtl"
      const box = track.getBoundingClientRect()
      setPosition({
        current: startIndexAt(track.children, box, rtl, 0),
        atEnd: Math.abs(track.scrollLeft) >= track.scrollWidth - track.clientWidth - 1,
      })
    }
    // A drag or a wheel scroll bypasses the buttons entirely, so whatever index they were
    // last headed toward no longer describes where the track is going.
    const clearPending = () => {
      pendingRef.current = null
    }
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    track.addEventListener("scroll", measure, { passive: true })
    track.addEventListener("scrollend", clearPending)
    track.addEventListener("pointerdown", clearPending)
    track.addEventListener("wheel", clearPending, { passive: true })
    return () => {
      observer.disconnect()
      track.removeEventListener("scroll", measure)
      track.removeEventListener("scrollend", clearPending)
      track.removeEventListener("pointerdown", clearPending)
      track.removeEventListener("wheel", clearPending)
    }
  }, [slideCount])

  const value = React.useMemo<CarouselContextValue>(
    () => ({ trackRef, current, atEnd, setSlideCount, scrollPrev, scrollNext }),
    [current, atEnd, scrollPrev, scrollNext],
  )

  return (
    <CarouselContext.Provider value={value}>
      <div
        data-slot="carousel"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- The WAI-ARIA carousel pattern pairs role="region" with aria-roledescription, which section has no equivalent for.
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        className={cn("relative", className)}
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

interface CarouselItemProps extends WithClassName<React.ComponentProps<"div">> {
  /** Set by CarouselContent to the slide's position and the slide count. Do not pass these directly. */
  index?: number
  count?: number
}

/** One slide. Give it `basis-*` in its className to show more than one at a time. */
function CarouselItem({ index, count, className, ...props }: CarouselItemProps) {
  return (
    <div
      data-slot="carousel-item"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- The WAI-ARIA carousel pattern pairs role="group" with aria-roledescription="slide", which fieldset and its alternatives are not.
      role="group"
      aria-roledescription="slide"
      aria-label={
        index !== undefined && count !== undefined ? `${index + 1} of ${count}` : undefined
      }
      className={cn("w-full min-w-0 shrink-0 grow-0 snap-start", className)}
      {...props}
    />
  )
}

/** The scrolling track. Put CarouselItem children directly inside it. */
function CarouselContent({
  className,
  children,
  ...props
}: WithClassName<React.ComponentProps<"div">>) {
  const { trackRef, setSlideCount } = useCarousel()
  const items = React.Children.toArray(children)
  const count = items.length

  React.useEffect(() => {
    setSlideCount(count)
  }, [count, setSlideCount])

  return (
    <div data-slot="carousel-viewport" className="overflow-hidden">
      <div
        ref={trackRef}
        data-slot="carousel-content"
        className={cn(
          "flex snap-x snap-mandatory overflow-x-auto scroll-smooth in-data-[motion=reduced]:scroll-auto motion-reduce:scroll-auto",
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          className,
        )}
        {...props}
      >
        {items.map((child, position) =>
          React.isValidElement(child)
            ? React.cloneElement(child, {
                key: child.key ?? position,
                index: position,
                count,
              } as Partial<CarouselItemProps>)
            : child,
        )}
      </div>
    </div>
  )
}

/** How a carousel nav button moves on hover. "none" changes its colour only. */
const carouselNavHoverMotions = ["none", "lift", "nudge", "arrow", "grow", "glow", "fill"] as const
type CarouselNavHoverMotion = (typeof carouselNavHoverMotions)[number]

/** How a carousel nav button moves on press. "preset" is the preset's own press, as any Button. */
const carouselNavPressMotions = [
  "none",
  "preset",
  "squash",
  "push",
  "sink",
  "spring",
  "kick",
  "pulse",
] as const
type CarouselNavPressMotion = (typeof carouselNavPressMotions)[number]

/**
 * The motion a button resolved in CSS (its token, else the token's fallback), if it names one
 * of the motions; anything else reads as unset.
 */
function tokenMotion<T extends string>(
  element: HTMLElement,
  token: string,
  motions: readonly T[],
): T | undefined {
  const value = getComputedStyle(element).getPropertyValue(token).trim()
  return (motions as readonly string[]).includes(value) ? (value as T) : undefined
}

interface CarouselNavButtonProps extends Omit<ButtonProps, "children"> {
  /**
   * How the button moves while hovered: "none" (colour only), "lift", "nudge" toward the
   * slide it leads to, "arrow" (only the arrow leans ahead), "grow", "glow" or "fill" (a
   * primary fill wipes across it in the arrow's direction). Unset, it follows
   * --carousel-nav-hover-motion, which is "none" unless the preset says otherwise.
   */
  hoverMotion?: CarouselNavHoverMotion
  /**
   * How the button moves while pressed: "preset" (the preset's own press, as any Button),
   * "none", "squash", "push" toward the slide it leads to, "sink", "spring" (squash, then
   * back on the preset's enter curve over the slow duration), "kick" (the arrow shoots
   * ahead) or "pulse" (a ring ripples out on each click). Unset, it follows
   * --carousel-nav-press-motion, which is "preset" unless the preset says otherwise.
   */
  pressMotion?: CarouselNavPressMotion
}

/*
 * The nav buttons' own motion. Reduced motion zeroes every distance and scale through
 * --carousel-nav-live and keeps the colour changes; --carousel-nav-sign points along the
 * button's own arrow, mirrored under rtl, and --carousel-nav-arrow-sign along the arrow's
 * own drawing, which the arrow's rtl mirror already flips. Hover moves the button through
 * `transform` and press through Button's own `scale` and `translate`, so the two never
 * override each other.
 */
const navMotionClasses = [
  "isolate",
  // The tokens resolved with their fallbacks, here where CSS can, for the script to read.
  "[--carousel-nav-hover:var(--carousel-nav-hover-motion,none)] [--carousel-nav-press:var(--carousel-nav-press-motion,preset)]",
  // Centred without a translate: Button's press sets `translate`, and would drop a
  // translate-centred button by half its height while held, out from under the pointer.
  "absolute inset-y-0 my-auto rounded-badge",
  "[--carousel-nav-live:1] in-data-[motion=reduced]:[--carousel-nav-live:0] motion-reduce:[--carousel-nav-live:0]",
  // While hovered or held, the hit area reaches past the button by more than any motion
  // moves it, so a pointer that went down on the button is still on it when it comes up.
  "after:absolute after:inset-0 hover:after:-inset-2.5 active:after:-inset-2.5",
  "transition-[color,background-color,border-color,box-shadow,scale,translate,transform]",
  "[transform:translate(var(--carousel-nav-hover-x,0px),var(--carousel-nav-hover-y,0px))_scale(var(--carousel-nav-hover-scale,1))]",
  // Hover.
  "data-[hover-motion=lift]:hover:[--carousel-nav-hover-y:calc(-2px*var(--carousel-nav-live))] data-[hover-motion=lift]:hover:shadow-raised",
  "data-[hover-motion=nudge]:hover:[--carousel-nav-hover-x:calc(0.25rem*var(--carousel-nav-sign)*var(--carousel-nav-live))]",
  "data-[hover-motion=arrow]:hover:[--carousel-nav-arrow-hover:calc(0.25rem*var(--carousel-nav-arrow-sign)*var(--carousel-nav-live))]",
  "data-[hover-motion=grow]:hover:[--carousel-nav-hover-scale:calc(1+0.06*var(--carousel-nav-live))]",
  "data-[hover-motion=glow]:hover:ring-4 data-[hover-motion=glow]:hover:ring-ring/30",
  "data-[hover-motion=fill]:hover:border-primary data-[hover-motion=fill]:hover:text-primary-foreground",
  // Press. "preset" is Button's own motion-press, untouched.
  "data-[press-motion=none]:[--motion-press-scale:1] data-[press-motion=none]:[--motion-press-offset:0px]",
  "data-[press-motion=squash]:[--motion-press-scale:calc(1-0.1*var(--carousel-nav-live))] data-[press-motion=squash]:[--motion-press-offset:0px]",
  "data-[press-motion=push]:[--motion-press-scale:1] data-[press-motion=push]:not-data-disabled:active:translate-x-[calc(0.375rem*var(--carousel-nav-sign)*var(--carousel-nav-live))]!",
  "data-[press-motion=sink]:[--motion-press-scale:1] data-[press-motion=sink]:not-data-disabled:active:translate-y-[calc(2px*var(--carousel-nav-live))]!",
  "data-[press-motion=spring]:[--motion-press-scale:calc(1-0.1*var(--carousel-nav-live))] data-[press-motion=spring]:[--motion-press-offset:0px]",
  // A spring goes in on the fast duration and comes back on the slow one, on the enter curve.
  "data-[press-motion=spring]:[transition-duration:var(--motion-fast),var(--motion-fast),var(--motion-fast),var(--motion-fast),var(--motion-slow),var(--motion-slow),var(--motion-fast)]",
  "data-[press-motion=spring]:[transition-timing-function:var(--motion-ease-standard),var(--motion-ease-standard),var(--motion-ease-standard),var(--motion-ease-standard),var(--motion-ease-enter),var(--motion-ease-enter),var(--motion-ease-standard)]",
  "data-[press-motion=spring]:active:duration-fast data-[press-motion=spring]:active:ease-standard",
  "data-[press-motion=kick]:not-data-disabled:active:[--carousel-nav-arrow-press:calc(0.375rem*var(--carousel-nav-arrow-sign)*var(--carousel-nav-live))]",
]

/** Rides along with the arrow, by the arrow motions' own distances. */
const navArrowClasses =
  "rtl:-scale-x-100 transition-transform duration-fast ease-standard [transform:translateX(calc(var(--carousel-nav-arrow-hover,0px)+var(--carousel-nav-arrow-press,0px)))]"

/**
 * The "fill" hover: primary wipes across the button from its trailing side, in the arrow's
 * direction. Under reduced motion it covers the button whole and only fades in.
 */
const navFillClasses = cn(
  "pointer-events-none absolute -inset-px -z-10 rounded-[inherit] bg-primary opacity-0",
  "transition-[opacity,clip-path] duration-base ease-enter",
  "[clip-path:inset(0_calc(50%*(1+var(--carousel-nav-sign))*var(--carousel-nav-live))_0_calc(50%*(1-var(--carousel-nav-sign))*var(--carousel-nav-live)))]",
  "group-data-[hover-motion=fill]/button:group-hover/button:opacity-100 group-data-[hover-motion=fill]/button:group-hover/button:[clip-path:inset(0)]",
)

/** The "pulse" press: a ring ripples out on each click. Under reduced motion it only fades. */
const navPulseClasses = cn(
  "pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 ring-2 ring-ring/50",
  "data-pulse:animate-[hokusai-carousel-nav-pulse_calc(var(--motion-slow)*1)_var(--motion-ease-exit)]",
  "in-data-[motion=reduced]:data-pulse:animate-[hokusai-carousel-nav-pulse-fade_calc(var(--motion-slow)*1)_var(--motion-ease-exit)]",
  "motion-reduce:data-pulse:animate-[hokusai-carousel-nav-pulse-fade_calc(var(--motion-slow)*1)_var(--motion-ease-exit)]",
)

/**
 * Shared by CarouselPrevious and CarouselNext. A button's own hoverMotion and pressMotion
 * are rendered as data attributes; unset, they come from the motion tokens, read when the
 * pointer arrives, focus lands or a press starts, so a preset switched since still applies.
 */
function CarouselNavButton({
  side,
  className,
  hoverMotion,
  pressMotion,
  onClick,
  onPointerEnter,
  onPointerDown,
  onFocus,
  ...props
}: CarouselNavButtonProps & { side: "previous" | "next" }) {
  const { current, atEnd, scrollPrev, scrollNext } = useCarousel()
  const previous = side === "previous"

  const sync = (element: HTMLElement) => {
    if (hoverMotion === undefined) {
      const motion = tokenMotion(element, "--carousel-nav-hover", carouselNavHoverMotions)
      if (motion && motion !== "none") element.dataset.hoverMotion = motion
      else delete element.dataset.hoverMotion
    }
    if (pressMotion === undefined) {
      const motion = tokenMotion(element, "--carousel-nav-press", carouselNavPressMotions)
      if (motion && motion !== "preset") element.dataset.pressMotion = motion
      else delete element.dataset.pressMotion
    }
  }

  const Arrow = previous ? ArrowLeftIcon : ArrowRightIcon
  return (
    <Button
      data-slot={previous ? "carousel-previous" : "carousel-next"}
      data-hover-motion={hoverMotion}
      data-press-motion={pressMotion}
      variant="outline"
      size="icon-sm"
      disabled={previous ? current <= 0 : atEnd}
      focusableWhenDisabled
      className={cn(
        navMotionClasses,
        previous
          ? "start-2 [--carousel-nav-arrow-sign:-1] [--carousel-nav-sign:-1] rtl:[--carousel-nav-sign:1]"
          : "end-2 [--carousel-nav-arrow-sign:1] [--carousel-nav-sign:1] rtl:[--carousel-nav-sign:-1]",
        className,
      )}
      onPointerEnter={(event) => {
        sync(event.currentTarget)
        onPointerEnter?.(event)
      }}
      onPointerDown={(event) => {
        sync(event.currentTarget)
        onPointerDown?.(event)
      }}
      onFocus={(event) => {
        sync(event.currentTarget)
        onFocus?.(event)
      }}
      onClick={(event) => {
        onClick?.(event)
        const element = event.currentTarget
        if (element.dataset.pressMotion === "pulse") {
          // Restarted on every click, so quick clicks each get their own ripple.
          const ring = element.querySelector<HTMLElement>('[data-slot="carousel-nav-pulse"]')
          if (ring) {
            delete ring.dataset.pulse
            void ring.offsetWidth
            ring.dataset.pulse = ""
          }
        }
        if (previous) scrollPrev()
        else scrollNext()
      }}
      {...props}
    >
      <span aria-hidden data-slot="carousel-nav-fill" className={navFillClasses} />
      <span aria-hidden data-slot="carousel-nav-pulse" className={navPulseClasses} />
      <Arrow aria-hidden className={navArrowClasses} />
      <span className="sr-only">{previous ? "Previous slide" : "Next slide"}</span>
    </Button>
  )
}

/**
 * Steps to the previous slide. Disabled at the start. Its hover and press motion come from
 * `hoverMotion` and `pressMotion`, or the --carousel-nav-hover-motion and
 * --carousel-nav-press-motion tokens; directional motions point toward the start,
 * mirrored under rtl like its own arrow.
 */
function CarouselPrevious(props: CarouselNavButtonProps) {
  return <CarouselNavButton side="previous" {...props} />
}

/**
 * Steps to the next slide. Disabled once the track can scroll no further. Its hover and
 * press motion come from `hoverMotion` and `pressMotion`, or the
 * --carousel-nav-hover-motion and --carousel-nav-press-motion tokens; directional motions
 * point toward the end, mirrored under rtl like its own arrow.
 */
function CarouselNext(props: CarouselNavButtonProps) {
  return <CarouselNavButton side="next" {...props} />
}

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  useCarousel,
  type CarouselContentProps,
  type CarouselItemProps,
  carouselNavHoverMotions,
  carouselNavPressMotions,
  type CarouselNavButtonProps,
  type CarouselNavHoverMotion,
  type CarouselNavPressMotion,
  type CarouselProps,
}

type CarouselContentProps = WithClassName<React.ComponentProps<"div">>
