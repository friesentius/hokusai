import { useCallback, useEffect, useState } from "react"

/**
 * A pretend fetch: loading for a moment after mount, and again each time
 * `reload` is called, so the showcase can show its placeholders.
 */
export function useLoading(duration = 1400) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), duration)
    return () => clearTimeout(timer)
  }, [loading, duration])
  const reload = useCallback(() => setLoading(true), [])
  return [loading, reload] as const
}
