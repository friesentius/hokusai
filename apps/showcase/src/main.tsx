import { StrictMode, type ReactNode } from "react"
import { createRoot } from "react-dom/client"

import "./fonts.ts"
import "./index.css"
import { App } from "./App.tsx"
import { PatternFrame } from "./patterns/PatternFrame.tsx"

const element = document.getElementById("root")
if (!element) throw new Error("Missing #root")
const root = createRoot(element)
const render = (page: ReactNode) => root.render(<StrictMode>{page}</StrictMode>)

const params = new URLSearchParams(window.location.search)
// ?pattern=<id> is one pattern on its own page: what the Patterns page frames, and screenshots open.
// ?setup is the guided project setup: the builder as steps, ending in a review. ?refresh is the
// same steps changing a project's hokusai.json, ending in every change beside how it looks now.
// The setup is loaded only when opened, so the showcase's own load stays as small.
if (params.has("pattern")) render(<PatternFrame />)
else if (params.has("setup") || params.has("refresh")) {
  void import("./setup/SetupApp.tsx").then(({ SetupApp }) => render(<SetupApp />))
} else render(<App />)
