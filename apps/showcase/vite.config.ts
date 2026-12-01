import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

import { aliases } from "../../config/aliases.ts"

export default defineConfig({
  root: import.meta.dirname,
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { alias: aliases },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    // Libraries in their own chunks: each stays cacheable and under the size warning.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "react", test: /[\\/]node_modules[\\/](?:react|react-dom|scheduler)[\\/]/ },
            { name: "base-ui", test: /[\\/]node_modules[\\/]@(?:base-ui|floating-ui)[\\/]/ },
            { name: "vendor", test: /[\\/]node_modules[\\/]/ },
          ],
        },
      },
    },
  },
  preview: { port: 4321, strictPort: true },
  server: { port: 4320 },
})
