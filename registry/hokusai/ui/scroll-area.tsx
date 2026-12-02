import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

type ScrollAreaProps = WithClassName<ScrollAreaPrimitive.Root.Props>

/**
 * A Base UI scroll area: a region that scrolls its own content under a thin,
 * overlaid scrollbar instead of the browser's own, so it never shifts the
 * layout. Put ScrollAreaViewport and a ScrollAreaScrollbar inside.
 */
function ScrollArea({ className, children, ...props }: ScrollAreaProps) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      {children}
    </ScrollAreaPrimitive.Root>
  )
}

type ScrollAreaViewportProps = WithClassName<ScrollAreaPrimitive.Viewport.Props>

/** The scrollable container. One direct child, the content to scroll. */
function ScrollAreaViewport({ className, ...props }: ScrollAreaViewportProps) {
  return (
    <ScrollAreaPrimitive.Viewport
      data-slot="scroll-area-viewport"
      className={cn("size-full focus-ring outline-none", "overscroll-contain", className)}
      {...props}
    />
  )
}

type ScrollAreaScrollbarProps = WithClassName<ScrollAreaPrimitive.Scrollbar.Props>

/**
 * A vertical (default) or horizontal scrollbar. It fades in while the pointer
 * is over the area or it is scrolling, and stays hidden where there is no
 * overflow on its axis.
 */
function ScrollAreaScrollbar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaScrollbarProps) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "flex touch-none p-0.5 opacity-0 transition-opacity duration-fast ease-standard select-none",
        "data-[hovering]:opacity-100 data-[scrolling]:opacity-100",
        "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2.5",
        "data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:w-full data-[orientation=horizontal]:flex-col",
        className,
      )}
      {...props}
    />
  )
}

type ScrollAreaThumbProps = WithClassName<ScrollAreaPrimitive.Thumb.Props>

function ScrollAreaThumb({ className, ...props }: ScrollAreaThumbProps) {
  return (
    <ScrollAreaPrimitive.Thumb
      data-slot="scroll-area-thumb"
      className={cn("rounded-scroll-area-thumb flex-1 bg-control", className)}
      {...props}
    />
  )
}

export {
  ScrollArea,
  ScrollAreaViewport,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  type ScrollAreaProps,
  type ScrollAreaViewportProps,
  type ScrollAreaScrollbarProps,
  type ScrollAreaThumbProps,
}
