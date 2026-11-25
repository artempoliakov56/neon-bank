// pnpm check:browser: builds, then every browser check in turn; fails if any failed. Pictures: tools/check/out.
// Names run only those: `pnpm check:browser backoffice queue` after a change that touches the back-office alone; the
// whole run before a commit that touches the kit or both apps.
import { spawnSync } from "node:child_process"
import { join } from "node:path"

const here = import.meta.dirname
const ALL = ["backoffice", "queue", "demo", "hints", "client", "sheets"]
const asked = process.argv.slice(2)
const unknown = asked.filter((name) => !ALL.includes(name))
if (unknown.length) {
  console.log(`No browser check named ${unknown.join(", ")}; there are ${ALL.join(", ")}`)
  process.exit(1)
}
let failed = 0
for (const file of (asked.length ? asked : ALL).map((name) => `${name}.mjs`)) {
  const run = spawnSync(process.execPath, [join(here, file)], { stdio: "inherit" })
  if (run.status !== 0) {
    failed++
    console.log(`${file} exited with ${run.status ?? run.signal}`)
  }
}
process.exit(failed ? 1 : 0)
