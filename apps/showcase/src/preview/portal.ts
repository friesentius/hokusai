import { createContext, useContext } from "react"

/** The preview element; dialogs portal into it so they wear the preset being edited. */
export const PortalContext = createContext<HTMLElement | null>(null)

export function usePortalContainer(): HTMLElement | null {
  return useContext(PortalContext)
}
