// Contact sheets of the application screen: every example at one width on one picture, to look at by eye.
// Made from the pictures backoffice.mjs leaves in tools/check/out/backoffice.
import { writeFileSync } from "node:fs"
import { join } from "node:path"
import { launch, serveStatic, sleep, OUT } from "./lib.mjs"

const dir = join(OUT, "backoffice")
const CASES = 12
const html = (w) => `<!doctype html><link rel="icon" href="data:,"><body style="margin:0;background:#556;font:13px sans-serif;color:#fff"><h1 style="font:600 14px sans-serif;margin:6px">${w} wide, cases 1 to ${CASES}</h1><div data-ready style="display:grid;grid-template-columns:repeat(${w >= 1200 ? 3 : 6},1fr);gap:6px;padding:6px">${
  Array.from({ length: CASES }, (_, i) => `<figure style="margin:0"><img src="d6-${i + 1}-${w}.png" style="width:100%;display:block"><figcaption>case ${i + 1}</figcaption></figure>`).join("")
}</div></body>`
const widths = [1920, 1680, 1440, 1280, 768, 375]
for (const w of widths) writeFileSync(join(dir, `d6-sheet-${w}.html`), html(w))

const site = await serveStatic(dir, 4375)
const chrome = await launch(9375)
const p = await chrome.page()
await p.size(1800, 1000)
for (const w of widths) {
  await p.send("Page.navigate", { url: `${site.url}d6-sheet-${w}.html` })
  await sleep(500)
  await p.until(`[...document.images].length === ${CASES} && [...document.images].every(i => i.complete)`, 15000)
  const height = await p.eval("document.querySelector('[data-ready]').getBoundingClientRect().bottom + 8")
  await p.size(1800, Math.ceil(height))
  await sleep(150)
  writeFileSync(join(dir, `d6-sheet-${w}.png`), Buffer.from(await p.shot(), "base64"))
  await p.size(1800, 1000)
}
chrome.close()
site.close()
console.log("sheets written")
process.exit(0)
