// The same lint as packages/ui (its eslint.config.js): JS and TypeScript recommended, the rules of hooks, Vite's
// fast refresh. Run by `pnpm check` (docs/architecture.md, «Code checks»).
import js from "@eslint/js"
import globals from "globals"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import tseslint from "typescript-eslint"
import { defineConfig, globalIgnores } from "eslint/config"

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: { globals: globals.browser },
    rules: { "react-refresh/only-export-components": "off" },
  },
  // Found when lint was added (decision 025), on purpose in the code and left until that code is next changed:
  // App hands its prototype controls to the page after every render, so the effect has no dependency list.
  { files: ["src/app.tsx"], rules: { "react-hooks/exhaustive-deps": "off" } },
])
