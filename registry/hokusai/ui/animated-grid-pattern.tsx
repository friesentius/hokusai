"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type AnimatedGridPatternProps = Omit<React.ComponentProps<"svg">, "className"> & {
  className?: string
  /** Width of one grid cell, in pixels. */
  cellWidth?: number
  /** Height of one grid cell, in pixels. */
  cellHeight?: number
  /** How many squares are lit, or on their way, at any one time. */
  numSquares?: number
  /** The opacity a square fades up to, from 0 to 1. */
  maxOpacity?: number
  /** Seconds a square takes to fade in, and again to fade out. */
  duration?: number
  /** Seconds a square holds at full strength between fading in and out. */
  repeatDelay?: number
  /** The grid's vertical skew, in degrees. 0 lays it flat. */
  skew?: number
}

type Square = { id: number; column: number; row: number; iteration: number }

type Grid = { columns: number; rows: number; squares: Square[] }

function randomCell(columns: number, rows: number): Pick<Square, "column" | "row"> {
  return {
    column: Math.floor(Math.random() * columns),
    row: Math.floor(Math.random() * rows),
  }
}

type GridSquareProps = {
  column: number
  row: number
  cellWidth: number
  cellHeight: number
  delay: number
  maxOpacity: number
  duration: number
  repeatDelay: number
  onDone: () => void
}

/** One square: fades in, holds, fades out on the standard curve, then hands back to be moved somewhere new. */
function GridSquare({
  column,
  row,
  cellWidth,
  cellHeight,
  delay,
  maxOpacity,
  duration,
  repeatDelay,
  onDone,
}: GridSquareProps) {
  const ref = React.useRef<SVGRectElement>(null)
  const done = React.useRef(onDone)
  React.useEffect(() => {
    done.current = onDone
  })
  React.useEffect(() => {
    const square = ref.current
    if (!square?.animate) return
    const total = duration * 2 + repeatDelay
    const curve = getComputedStyle(square).getPropertyValue("--motion-ease-standard").trim()
    const ease = curve ? { easing: curve } : {}
    const animation = square.animate(
      [
        { opacity: 0, ...ease },
        { opacity: maxOpacity, offset: duration / total },
        { opacity: maxOpacity, offset: (duration + repeatDelay) / total, ...ease },
        { opacity: 0 },
      ],
      { duration: total * 1000, delay: delay * 1000 },
    )
    animation.onfinish = () => done.current()
    return () => animation.cancel()
  }, [delay, maxOpacity, duration, repeatDelay])
  return (
    <rect
      ref={ref}
      data-slot="animated-grid-pattern-square"
      opacity={0}
      stroke="none"
      width={cellWidth - 1}
      height={cellHeight - 1}
      x={column * cellWidth + 1}
      y={row * cellHeight + 1}
    />
  )
}

/**
 * A grid of lines, skewed and fading out toward its edges, with a few of its
 * squares gently fading in and out at a time, each moving to a new cell once
 * it has faded: a hero or landing section's backdrop with more life than a
 * static grid. Decorative and `aria-hidden`; drop it inside a `relative`,
 * `overflow-hidden` container as the first child, with the real content
 * after it. Lines are the border token and squares the primary token, never
 * literal colours. The defaults match Magic UI's own demo: a 12 degree skew
 * on an oversized pattern so no corner is left empty, 30 squares each fading
 * up to 10% over 3 seconds, holding a second and fading out again, staggered
 * 0.1 seconds apart. `skew={0}` lays a flat grid over the container. Under
 * RTL the whole pattern mirrors, skew included. Reduced motion keeps the
 * grid and lights no squares.
 */
function AnimatedGridPattern({
  className,
  cellWidth = 40,
  cellHeight = 40,
  numSquares = 30,
  maxOpacity = 0.1,
  duration = 3,
  repeatDelay = 1,
  skew = 12,
  style,
  ...props
}: AnimatedGridPatternProps) {
  const id = React.useId()
  const ref = React.useRef<SVGSVGElement>(null)
  const [grid, setGrid] = React.useState<Grid>({ columns: 0, rows: 0, squares: [] })

  React.useEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const columns = Math.ceil(entry.contentRect.width / cellWidth)
      const rows = Math.ceil(entry.contentRect.height / cellHeight)
      setGrid((current) =>
        current.columns === columns &&
        current.rows === rows &&
        current.squares.length === numSquares
          ? current
          : {
              columns,
              rows,
              squares: Array.from({ length: columns && rows ? numSquares : 0 }, (_, index) => ({
                id: index,
                iteration: 0,
                ...randomCell(columns, rows),
              })),
            },
      )
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [cellWidth, cellHeight, numSquares])

  const move = React.useCallback(
    (squareId: number) =>
      setGrid((current) => ({
        ...current,
        squares: current.squares.map((square) =>
          square.id === squareId
            ? {
                ...square,
                ...randomCell(current.columns, current.rows),
                iteration: square.iteration + 1,
              }
            : square,
        ),
      })),
    [],
  )

  return (
    <svg
      ref={ref}
      data-slot="animated-grid-pattern"
      aria-hidden
      style={{ "--animated-grid-pattern-skew": `${skew}deg`, ...style } as React.CSSProperties}
      className={cn(
        "pointer-events-none absolute inset-x-0 h-full w-full fill-primary stroke-border",
        skew === 0 ? "inset-y-0" : "-top-[30%] h-[200%]",
        "[transform:skewY(var(--animated-grid-pattern-skew))] rtl:-scale-x-100",
        "[mask-image:radial-gradient(500px_circle_at_center,black,transparent)]",
        "in-data-[motion=reduced]:[&_[data-slot=animated-grid-pattern-square]]:hidden motion-reduce:[&_[data-slot=animated-grid-pattern-square]]:hidden",
        className,
      )}
      {...props}
    >
      <defs>
        <pattern
          id={id}
          width={cellWidth}
          height={cellHeight}
          patternUnits="userSpaceOnUse"
          x={-1}
          y={-1}
        >
          <path d={`M.5 ${cellHeight}V.5H${cellWidth}`} fill="none" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} stroke="none" />
      <svg x={-1} y={-1} className="overflow-visible">
        {grid.squares.map((square, index) => (
          <GridSquare
            key={`${square.id}-${square.iteration}`}
            column={square.column}
            row={square.row}
            cellWidth={cellWidth}
            cellHeight={cellHeight}
            delay={index * 0.1}
            maxOpacity={maxOpacity}
            duration={duration}
            repeatDelay={repeatDelay}
            onDone={() => move(square.id)}
          />
        ))}
      </svg>
    </svg>
  )
}

export { AnimatedGridPattern, type AnimatedGridPatternProps }
