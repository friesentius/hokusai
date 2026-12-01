import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

import { aliases } from "./config/aliases.ts"

export default defineConfig({
  plugins: [react()],
  resolve: { alias: aliases },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
    css: { include: [/@fontsource/] },
  },
})
