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
 * a drag, a scroll or a button sends it.
 */
function Carousel({ className, children, "aria-label": ariaLabel, ...props }: CarouselProps) {
  const trackRef = React.useRef<HTMLDivElement>(null)
  const [slideCount, setSlideCount] = React.useState(0)
  const [{ current, atEnd }, setPosition] = React.useState({ current: 0, atEnd: false })

  const scrollToIndex = React.useCallback((index: number) => {
    const track = trackRef.current
    if (!track) return
    const target = track.children[index]
    if (target instanceof HTMLElement) {
      target.scrollIntoView({ inline: "start", block: "nearest" })
    }
  }, [])
  const scrollPrev = React.useCallback(() => scrollToIndex(current - 1), [current, scrollToIndex])
  const scrollNext = React.useCallback(() => scrollToIndex(current + 1), [current, scrollToIndex])

  React.useEffect(() => {
    const track = trackRef.current
    if (!track || slideCount === 0 || typeof ResizeObserver === "undefined") return
    // The current slide is the first one whose inline start is at or past the track's, so
    // with several slides in view it is the one at the start, and the end is where the track
    // can scroll no further.
    const measure = () => {
      const rtl = getComputedStyle(track).direction === "rtl"
      const box = track.getBoundingClientRect()
      const index = Array.prototype.findIndex.call(track.children, (slide: Element) => {
        const edge = slide.getBoundingClientRect()
        return rtl ? edge.right <= box.right + 1 : edge.left >= box.left - 1
      })
      setPosition({
        current: Math.max(index, 0),
        atEnd: Math.abs(track.scrollLeft) >= track.scrollWidth - track.clientWidth - 1,
      })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    track.addEventListener("scroll", measure, { passive: true })
    return () => {
      observer.disconnect()
      track.removeEventListener("scroll", measure)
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

type CarouselNavButtonProps = Omit<ButtonProps, "children">

/** Steps to the previous slide. Disabled at the start. */
function CarouselPrevious({ className, onClick, ...props }: CarouselNavButtonProps) {
  const { current, scrollPrev } = useCarousel()
  return (
    <Button
      data-slot="carousel-previous"
      variant="outline"
      size="icon-sm"
      disabled={current <= 0}
      focusableWhenDisabled
      className={cn("absolute start-2 top-1/2 -translate-y-1/2 rounded-badge", className)}
      onClick={(event) => {
        onClick?.(event)
        scrollPrev()
      }}
      {...props}
    >
      <ArrowLeftIcon aria-hidden className="rtl:-scale-x-100" />
      <span className="sr-only">Previous slide</span>
    </Button>
  )
}

/** Steps to the next slide. Disabled once the track can scroll no further. */
function CarouselNext({ className, onClick, ...props }: CarouselNavButtonProps) {
  const { atEnd, scrollNext } = useCarousel()
  return (
    <Button
      data-slot="carousel-next"
      variant="outline"
      size="icon-sm"
      disabled={atEnd}
      focusableWhenDisabled
      className={cn("absolute end-2 top-1/2 -translate-y-1/2 rounded-badge", className)}
      onClick={(event) => {
        onClick?.(event)
        scrollNext()
      }}
      {...props}
    >
      <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
      <span className="sr-only">Next slide</span>
    </Button>
  )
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
  type CarouselNavButtonProps,
  type CarouselProps,
}

type CarouselContentProps = WithClassName<React.ComponentProps<"div">>
