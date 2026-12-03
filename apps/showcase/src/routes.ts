import { useSyncExternalStore } from "react"

/**
 * The showcase's pages, in the URL's hash so a page survives a reload and a
 * shared link, next to the preset, mode and theme in the query string.
 */
export type Route =
  | { page: "overview" }
  | { page: "components" }
  | { page: "component"; slug: string }
  | { page: "patterns" }
  | { page: "pattern"; slug: string }
  | { page: "new" }
  | { page: "new-effects" }
  | { page: "foundations" }

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean)
  const [first, second] = parts
  if (first === "components" && second) return { page: "component", slug: second }
  if (first === "components") return { page: "components" }
  if (first === "patterns" && second) return { page: "pattern", slug: second }
  if (first === "patterns") return { page: "patterns" }
  if (first === "new-effects") return { page: "new-effects" }
  if (first === "new") return { page: "new" }
  if (first === "foundations") return { page: "foundations" }
  return { page: "overview" }
}

export function hrefOf(route: Route): string {
  switch (route.page) {
    case "overview":
      return "#/"
    case "component":
      return `#/components/${route.slug}`
    case "pattern":
      return `#/patterns/${route.slug}`
    default:
      return `#/${route.page}`
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange)
  return () => window.removeEventListener("hashchange", onChange)
}

/** The page the hash names. */
export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return parseRoute(hash)
}
