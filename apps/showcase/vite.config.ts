import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

import { aliases } from "../../config/aliases.ts"

export default defineConfig({
  root: import.meta.dirname,
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { alias: aliases },
  build: { outDir: "dist", emptyOutDir: true },
  preview: { port: 4321, strictPort: true },
  server: { port: 4320 },
})
