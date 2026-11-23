/*
 * Two pages on one origin (decision 021, the iframe of 014): index.html is the console with the store, phone.html the
 * client in the phone frame, which reaches the store through its parent. The client's own `@/` alias is kept, and
 * React is one copy for the three apps' sources.
 */
import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": resolve(import.meta.dirname, "../client/src") },
    dedupe: ["react", "react-dom"],
  },
  build: {
    rollupOptions: { input: { index: resolve(import.meta.dirname, "index.html"), phone: resolve(import.meta.dirname, "phone.html") } },
  },
  server: { port: 5176, strictPort: true },
})
