import { createContext, useContext } from "react"

/** Whether component blocks show their own title: not on a component's own page, which names it. */
export const BlockTitles = createContext(true)

export function useBlockTitles(): boolean {
  return useContext(BlockTitles)
}
