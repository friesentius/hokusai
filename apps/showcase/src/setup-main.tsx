import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./fonts.ts"
import "./index.css"
import { SetupApp } from "./setup/SetupApp.tsx"

// The guided setup on its own, as the Hokusai CLI serves it (`init --open`, `refresh --open`):
// ?setup sets a project up, ?refresh changes one.
const element = document.getElementById("root")
if (!element) throw new Error("Missing #root")
createRoot(element).render(
  <StrictMode>
    <SetupApp />
  </StrictMode>,
)
