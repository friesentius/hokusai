import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./fonts.ts"
import "./index.css"
import { App } from "./App.tsx"
import { PatternFrame } from "./patterns/PatternFrame.tsx"

const root = document.getElementById("root")
if (!root) throw new Error("Missing #root")

// ?pattern=<id> is one pattern on its own page: what the Patterns page frames, and screenshots open.
const pattern = new URLSearchParams(window.location.search).has("pattern")

createRoot(root).render(<StrictMode>{pattern ? <PatternFrame /> : <App />}</StrictMode>)
