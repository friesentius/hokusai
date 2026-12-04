"use client"

import * as React from "react"
import { GripHorizontalIcon, GripVerticalIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type WithClassName<P> = Omit<P, "className"> & { className?: string }

type ResizableDirection = "horizontal" | "vertical"

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** Each panel's starting share: its defaultSize, or an even split of what the others leave. */
function initialSizes(panels: readonly { defaultSize?: number }[]): number[] {
  const specified = panels.reduce((sum, panel) => sum + (panel.defaultSize ?? 0), 0)
  const unspecified = panels.filter((panel) => panel.defaultSize === undefined).length
  const share = unspecified > 0 ? Math.max(0, 100 - specified) / unspecified : 0
  return panels.map((panel) => panel.defaultSize ?? share)
}

interface ResizableContextValue {
  direction: ResizableDirection
  sizes: number[]
  setSizes: React.Dispatch<React.SetStateAction<number[]>>
  minSizes: number[]
  maxSizes: number[]
  groupRef: React.RefObject<HTMLDivElement | null>
}

const ResizableContext = React.createContext<ResizableContextValue | null>(null)

function useResizableGroup(): ResizableContextValue {
  const context = React.useContext(ResizableContext)
  if (!context) {
    throw new Error("Resizable parts must be used inside a ResizablePanelGroup.")
  }
  return context
}

interface ResizablePanelProps extends WithClassName<React.ComponentProps<"div">> {
  /** Starting share of the group, in percent. Unset panels split what is left evenly. */
  defaultSize?: number
  /** Smallest share it can shrink to, in percent. */
  minSize?: number
  /** Largest share it can grow to, in percent. */
  maxSize?: number
  /** Set by ResizablePanelGroup to the panel's position among its siblings. Do not pass it directly. */
  index?: number
}

/** One pane of a ResizablePanelGroup. Put a ResizableHandle between two of them. */
function ResizablePanel({
  defaultSize,
  minSize: _minSize,
  maxSize: _maxSize,
  index,
  className,
  style,
  ...props
}: ResizablePanelProps) {
  const { sizes } = useResizableGroup()
  const size = index !== undefined ? sizes[index] : undefined
  return (
    <div
      data-slot="resizable-panel"
      className={cn("min-h-0 min-w-0 shrink overflow-auto", className)}
      style={{ flexBasis: `${size ?? defaultSize ?? 0}%`, flexGrow: 0, ...style }}
      {...props}
    />
  )
}

interface ResizablePanelGroupProps extends Omit<WithClassName<React.ComponentProps<"div">>, "dir"> {
  /** Whether panels sit side by side or stacked. The handle between them is the other axis. */
  direction: ResizableDirection
}

/**
 * Lays out its ResizablePanel children side by side or stacked, letting the
 * reader drag a ResizableHandle between two of them to trade space. Sizes
 * are percentages of the group, kept in state here; there is no persistence
 * and no imperative API, only what a plain drag or arrow keys can reach. A
 * panel added or removed later starts every panel over from its defaultSize.
 */
function ResizablePanelGroup({
  direction,
  className,
  children,
  ...props
}: ResizablePanelGroupProps) {
  const groupRef = React.useRef<HTMLDivElement>(null)
  const childArray = React.Children.toArray(children)
  const panelProps = childArray
    .filter(
      (child): child is React.ReactElement<ResizablePanelProps> =>
        React.isValidElement(child) && child.type === ResizablePanel,
    )
    .map((child) => child.props)

  const [sizes, setSizes] = React.useState<number[]>(() => initialSizes(panelProps))
  const [panelCount, setPanelCount] = React.useState(panelProps.length)
  if (panelCount !== panelProps.length) {
    setPanelCount(panelProps.length)
    setSizes(initialSizes(panelProps))
  }
  const minSizes = panelProps.map((panel) => panel.minSize ?? 10)
  const maxSizes = panelProps.map((panel) => panel.maxSize ?? 90)

  const panelsBefore = (position: number) =>
    childArray
      .slice(0, position)
      .filter((sibling) => React.isValidElement(sibling) && sibling.type === ResizablePanel).length

  const content = childArray.map((child, position) => {
    if (!React.isValidElement(child)) return child
    if (child.type === ResizablePanel) {
      return React.cloneElement(child, {
        key: child.key ?? position,
        index: panelsBefore(position),
      } as Partial<ResizablePanelProps>)
    }
    if (child.type === ResizableHandle) {
      const beforeIndex = panelsBefore(position) - 1
      return React.cloneElement(child, {
        key: child.key ?? position,
        beforeIndex,
        afterIndex: beforeIndex + 1,
      } as Partial<ResizableHandleProps>)
    }
    return child
  })

  return (
    <ResizableContext.Provider value={{ direction, sizes, setSizes, minSizes, maxSizes, groupRef }}>
      <div
        ref={groupRef}
        data-slot="resizable-panel-group"
        data-direction={direction}
        className={cn("flex h-full w-full", direction === "vertical" && "flex-col", className)}
        {...props}
      >
        {content}
      </div>
    </ResizableContext.Provider>
  )
}

interface ResizableHandleProps extends Omit<WithClassName<React.ComponentProps<"div">>, "role"> {
  /** Shows a small grip in the handle. */
  withHandle?: boolean
  /** Set by ResizablePanelGroup to the panels on either side. Do not pass these directly. */
  beforeIndex?: number
  afterIndex?: number
}

const RESIZE_STEP = 5

/** The draggable, keyboard-operable divider between two ResizablePanels. */
function ResizableHandle({
  withHandle = false,
  beforeIndex,
  afterIndex,
  className,
  onPointerDown,
  onKeyDown,
  "aria-label": ariaLabel = "Resize",
  ...props
}: ResizableHandleProps) {
  const { direction, sizes, setSizes, minSizes, maxSizes, groupRef } = useResizableGroup()
  const horizontal = direction === "horizontal"
  const before = beforeIndex !== undefined ? sizes[beforeIndex] : undefined
  const after = afterIndex !== undefined ? sizes[afterIndex] : undefined

  const applyBefore = React.useCallback(
    (nextBefore: number) => {
      if (beforeIndex === undefined || afterIndex === undefined || before === undefined) return
      if (after === undefined) return
      const total = before + after
      const minBefore = minSizes[beforeIndex] ?? 10
      const maxBefore = maxSizes[beforeIndex] ?? 90
      const minAfter = minSizes[afterIndex] ?? 10
      const maxAfter = maxSizes[afterIndex] ?? 90
      let clampedBefore = clamp(nextBefore, minBefore, maxBefore)
      let clampedAfter = clamp(total - clampedBefore, minAfter, maxAfter)
      clampedBefore = total - clampedAfter
      setSizes((previous) => {
        const next = [...previous]
        next[beforeIndex] = clampedBefore
        next[afterIndex] = clampedAfter
        return next
      })
    },
    [beforeIndex, afterIndex, before, after, minSizes, maxSizes, setSizes],
  )

  const handlePointerDown = React.useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(event)
      if (event.defaultPrevented || event.button !== 0 || before === undefined) return
      const rect = groupRef.current?.getBoundingClientRect()
      if (!rect) return
      const extent = horizontal ? rect.width : rect.height
      if (extent === 0) return
      const startClient = horizontal ? event.clientX : event.clientY
      const startBefore = before
      const rtl = horizontal && getComputedStyle(event.currentTarget).direction === "rtl"
      const target = event.currentTarget
      target.setPointerCapture(event.pointerId)
      const previousUserSelect = document.body.style.userSelect
      document.body.style.userSelect = "none"

      const handleMove = (moveEvent: PointerEvent) => {
        const clientPos = horizontal ? moveEvent.clientX : moveEvent.clientY
        const deltaPx = rtl ? startClient - clientPos : clientPos - startClient
        applyBefore(startBefore + (deltaPx / extent) * 100)
      }
      const stop = (upEvent: PointerEvent) => {
        target.releasePointerCapture(upEvent.pointerId)
        target.removeEventListener("pointermove", handleMove)
        target.removeEventListener("pointerup", stop)
        target.removeEventListener("pointercancel", stop)
        document.body.style.userSelect = previousUserSelect
      }
      target.addEventListener("pointermove", handleMove)
      target.addEventListener("pointerup", stop)
      target.addEventListener("pointercancel", stop)
    },
    [onPointerDown, horizontal, before, groupRef, applyBefore],
  )

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event)
      if (event.defaultPrevented || before === undefined || beforeIndex === undefined) return
      const rtl = horizontal && getComputedStyle(event.currentTarget).direction === "rtl"
      const grow = horizontal ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown"
      const shrink = horizontal ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp"
      if (event.key === grow) {
        event.preventDefault()
        applyBefore(before + RESIZE_STEP)
      } else if (event.key === shrink) {
        event.preventDefault()
        applyBefore(before - RESIZE_STEP)
      } else if (event.key === "Home") {
        event.preventDefault()
        applyBefore(minSizes[beforeIndex] ?? 0)
      } else if (event.key === "End") {
        event.preventDefault()
        applyBefore(maxSizes[beforeIndex] ?? 100)
      }
    },
    [onKeyDown, horizontal, before, beforeIndex, minSizes, maxSizes, applyBefore],
  )

  // The before panel's reachable range: its own limits, further narrowed by
  // what the after panel's limits leave it, since the pair's total is fixed.
  let min = 0
  let max = 100
  if (
    beforeIndex !== undefined &&
    afterIndex !== undefined &&
    before !== undefined &&
    after !== undefined
  ) {
    const total = before + after
    min = Math.max(minSizes[beforeIndex] ?? 10, total - (maxSizes[afterIndex] ?? 90))
    max = Math.min(maxSizes[beforeIndex] ?? 90, total - (minSizes[afterIndex] ?? 10))
  }
  const GripIcon = horizontal ? GripVerticalIcon : GripHorizontalIcon

  return (
    <div
      data-slot="resizable-handle"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- An hr cannot take focus or report aria-valuenow; this follows the WAI-ARIA window splitter pattern instead.
      role="separator"
      aria-label={ariaLabel}
      aria-orientation={horizontal ? "vertical" : "horizontal"}
      aria-valuenow={before !== undefined ? Math.round(before) : undefined}
      aria-valuemin={Math.round(min)}
      aria-valuemax={Math.round(max)}
      tabIndex={0}
      className={cn(
        "relative flex shrink-0 touch-none items-center justify-center bg-border focus-ring outline-none",
        horizontal ? "w-px cursor-col-resize" : "h-px cursor-row-resize",
        "after:absolute after:content-['']",
        horizontal ? "after:-inset-x-1.5 after:inset-y-0" : "after:inset-x-0 after:-inset-y-1.5",
        className,
      )}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {withHandle && (
        <div
          className={cn(
            "z-10 flex items-center justify-center rounded-kbd border bg-border",
            horizontal ? "h-4 w-3" : "h-3 w-4",
          )}
        >
          <GripIcon aria-hidden className="size-2.5 text-muted-foreground" />
        </div>
      )}
    </div>
  )
}

export {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  type ResizableDirection,
  type ResizableHandleProps,
  type ResizablePanelGroupProps,
  type ResizablePanelProps,
}
