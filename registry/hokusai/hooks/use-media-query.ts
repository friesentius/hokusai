"use client"

import { useCallback, useSyncExternalStore } from "react"

/**
 * Whether a media query matches, read live. Renders as not matching on the server.
 *
 *   const narrow = useMediaQuery("(max-width: 767px)")
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query)
      media.addEventListener("change", onChange)
      return () => media.removeEventListener("change", onChange)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}
