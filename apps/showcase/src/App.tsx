import { useBuilder } from "./builder.ts"
import { useChrome } from "./chrome.ts"
import { Panel } from "./panel/Panel.tsx"
import { Preview } from "./preview/Preview.tsx"

export function App() {
  const builder = useBuilder()
  useChrome(builder.mode)

  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      <Panel builder={builder} />
      <Preview builder={builder} />
    </div>
  )
}
