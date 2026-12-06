import path from "node:path"

import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

import { aliases } from "../../config/aliases.ts"

export default defineConfig({
  root: import.meta.dirname,
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      // Components read their default props from the project's defaults module. Here that is a
      // store the guided setup changes as you choose, so its preview shows a default the way a
      // project gets it. It starts as the stock module, so every other page is as shipped.
      {
        find: /^@\/lib\/hokusai-defaults$/,
        replacement: path.join(import.meta.dirname, "src/defaults-store.ts"),
      },
      ...aliases,
    ],
  },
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
            // Hokusai's own components and blocks, which every page shares.
            { name: "components", test: /[\\/]registry[\\/]hokusai[\\/](?:ui|lib|hooks)[\\/]/ },
            { name: "blocks", test: /[\\/]registry[\\/]hokusai[\\/]blocks[\\/]/ },
          ],
        },
      },
    },
  },
  preview: { port: 4321, strictPort: true },
  server: { port: 4320 },
})
