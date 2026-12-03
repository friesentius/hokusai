import { useEffect, useLayoutEffect, useRef, useState } from "react"

import { Spinner } from "@/components/ui/spinner"

import type { Builder } from "../builder.ts"
import { itemOf, type Pattern } from "./catalogue.tsx"
import {
  devices,
  frameHref,
  type DeviceId,
  type FromFrame,
  type ToFrame,
} from "./frame-protocol.ts"

/** The tallest a page's frame is drawn, so a desktop page fits on a laptop screen. */
const MAX_PAGE_HEIGHT = 760

function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new ResizeObserver(() => setWidth(node.clientWidth))
    observer.observe(node)
    setWidth(node.clientWidth)
    return () => observer.disconnect()
  }, [ref])
  return width
}

/**
 * A pattern live in a frame at a device's real width, scaled down to fit the column. A page is
 * drawn at the device's height and scrolls inside; a section grows to the height it reports.
 * The frame wears the preset being edited, sent over as it changes. A new state or width loads a
 * fresh frame.
 */
export function PatternStage(props: {
  pattern: Pattern
  state: string | undefined
  device: DeviceId
  builder: Builder
}) {
  return <Stage key={`${props.pattern.id}:${props.state}:${props.device}`} {...props} />
}

function Stage({
  pattern,
  state,
  device,
  builder,
}: {
  pattern: Pattern
  state: string | undefined
  device: DeviceId
  builder: Builder
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const available = useWidth(wrap)
  const [ready, setReady] = useState(false)
  const [sectionHeight, setSectionHeight] = useState(360)
  const { width, height: pageHeight, label } = devices[device]
  const height = pattern.kind === "page" ? pageHeight : Math.max(sectionHeight, 120)
  const scale =
    available === 0
      ? 1
      : Math.min(1, available / width, pattern.kind === "page" ? MAX_PAGE_HEIGHT / pageHeight : 1)
  const { draft, mode, reducedMotion } = builder
  // The address carries the preset and mode the frame opens in, so it first paints in them;
  // later changes arrive as messages rather than reloading it.
  const [src] = useState(() =>
    frameHref({ id: pattern.id, state, preset: builder.base.name, mode }),
  )

  useEffect(() => {
    const send = () =>
      frame.current?.contentWindow?.postMessage(
        { type: "hokusai-pattern-theme", theme: { draft, mode, reducedMotion } } satisfies ToFrame,
        window.location.origin,
      )
    const onMessage = (event: MessageEvent<FromFrame>) => {
      if (event.source !== frame.current?.contentWindow) return
      if (event.data?.type === "hokusai-pattern-ready") {
        setReady(true)
        send()
      } else if (event.data?.type === "hokusai-pattern-height") {
        setSectionHeight(event.data.height)
      }
    }
    window.addEventListener("message", onMessage)
    send()
    return () => window.removeEventListener("message", onMessage)
  }, [draft, mode, reducedMotion])

  return (
    <figure ref={wrap} className="flex min-w-0 flex-col gap-2">
      <div
        className="relative mx-auto overflow-hidden rounded-lg border bg-muted shadow-raised"
        style={{ width: width * scale, height: height * scale + 2 }}
      >
        <div style={{ width, height, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          {/* oxlint-disable-next-line react/iframe-missing-sandbox -- The frame is this showcase's own page, run with its scripts and origin to take the preset being edited. */}
          <iframe
            ref={frame}
            title={`${itemOf(pattern).title} at ${label.toLowerCase()} width`}
            src={src}
            className="block border-0 bg-background"
            style={{ width, height }}
          />
        </div>
        {!ready ? (
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-muted text-sm text-muted-foreground">
            <Spinner label={`Loading ${itemOf(pattern).title}`} />
            Loading the live pattern
          </div>
        ) : null}
      </div>
      <figcaption className="text-center text-xs text-muted-foreground tabular-nums">
        {label} · {width}
        {pattern.kind === "page" ? ` × ${pageHeight}` : " wide"} · {Math.round(scale * 100)}%
        {pattern.kind === "page" ? " · scrolls inside" : ""}
      </figcaption>
    </figure>
  )
}
