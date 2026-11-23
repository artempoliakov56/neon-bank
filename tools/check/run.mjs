// pnpm check:browser: builds, then every browser check in turn; fails if any failed. Pictures: tools/check/out.
import { spawnSync } from "node:child_process"
import { join } from "node:path"

const here = import.meta.dirname
let failed = 0
for (const file of ["backoffice.mjs", "client.mjs", "sheets.mjs"]) {
  const run = spawnSync(process.execPath, [join(here, file)], { stdio: "inherit" })
  if (run.status !== 0) {
    failed++
    console.log(`${file} exited with ${run.status ?? run.signal}`)
  }
}
process.exit(failed ? 1 : 0)
