/*
 * The guided tour (decision 036) in the demo's production build, walked with real mouse events: it shows on the
 * first visit at its first step, pointing at its target with a ring that lets clicks through, never taking the
 * focus; each step appears when its moment comes and moves on by itself (the application sent, the case opened,
 * the parts confirmed, the verdict, the account's large transfer, the alert opened and decided); Done ends it and
 * it stays away after a reload; «Tour» in the header starts it again, Skip ends it. Then the back-office alone:
 * never on its own, «Tour» in the strip starts it at its first step. Build first: pnpm build.
 */
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { launch, serveStatic, sleep, report, OUT, REPO } from "./lib.mjs"

const SHOTS = join(OUT, "tour")
mkdirSync(SHOTS, { recursive: true })

const demo = await serveStatic(`${REPO}/apps/demo/dist`, 4370)
const backoffice = await serveStatic(`${REPO}/apps/backoffice/dist`, 4371)
const chrome = await launch(9370)
const r = report()
const p = await chrome.page()
await p.reduced(true)

const FRAME = "document.querySelector('iframe').contentDocument"
const shot = async (name) => {
  await p.park(); await sleep(250)
  writeFileSync(join(SHOTS, `${name}.png`), Buffer.from(await p.shot(), "base64"))
}
const settle = () => p.until("!document.querySelector('[aria-busy=true]')", 8000, "the console not busy")
async function press(where, element) {
  const doc = where === "phone" ? FRAME : "document"
  const el = `(${element.replaceAll("DOC", doc)})`
  await p.until(el, 20000, element)
  await p.eval(`${el}.scrollIntoView({ block: 'center', behavior: 'instant' }); true`); await sleep(150)
  const { x, y } = await p.eval(`(() => {
    const b = ${el}.getBoundingClientRect()
    if (${JSON.stringify(where)} !== 'phone') return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
    const f = document.querySelector('iframe'), fr = f.getBoundingClientRect(), k = fr.width / f.offsetWidth
    return { x: fr.x + (b.x + b.width / 2) * k, y: fr.y + (b.y + b.height / 2) * k }
  })()`)
  await p.mouse(x, y); await sleep(180)
}
const button = (label) => `[...DOC.querySelectorAll('button')].find(b => b.textContent.trim() === ${JSON.stringify(label)} && !b.disabled)`
const step = () => p.eval("document.querySelector('[data-slot=coachmark]')?.dataset.step ?? ''")
const at = (id, what = `the tour at «${id}»`) => p.until(`document.querySelector('[data-slot=coachmark]')?.dataset.step === ${JSON.stringify(id)}`, 9000, what)
/** The ring stands around the element (in this page's coordinates), within a pixel. */
// Waited for (up to 3 s): the ring follows its target a few times a second, and a list may still be arriving.
const ringAround = async (element) => {
  try {
    await p.until(`(() => {
      const ring = document.querySelector('[data-slot=coachmark-ring]')?.getBoundingClientRect(), t = (${element})?.getBoundingClientRect()
      return Boolean(ring && t && Math.abs(ring.x - t.x) <= 1 && Math.abs(ring.y - t.y) <= 1 && Math.abs(ring.width - t.width) <= 1 && Math.abs(ring.height - t.height) <= 1)
    })()`, 3000)
    return true
  } catch {
    return false
  }
}
/** Any element, enabled or not, by its words. */
const anyButton = (label) => `[...document.querySelectorAll('button')].find(b => b.textContent.trim() === ${JSON.stringify(label)})`
const cardText = () => p.eval("document.querySelector('[data-slot=coachmark]')?.innerText ?? ''")
const BOX = (part) => `document.querySelector('[data-part=${part}]')`

try {
  // First visit: the tour is there at its first step, by itself.
  await p.size(1680, 1200)
  await p.goto(demo.url)
  await p.until(`${FRAME}?.querySelector('main h1')`, 15000, "the phone")
  await at("send", "the tour on the first visit")
  r.ok("first visit: the tour starts at 1 of 7", (await cardText()).includes("1 of 7") && (await cardText()).includes("Send an application"), await cardText())
  // On Welcome it is disabled (nothing to fill): the ring points at it all the same.
  r.ok("first visit: the ring around Fill This Screen", await ringAround(anyButton("Fill This Screen")))
  // Base UI marks the page `data-base-ui-inert` for its outside press, which changes nothing: no `inert`, no aria-hidden.
  r.ok("no dark overlay, the page not made inert, no focus taken", await p.eval("!document.querySelector('[inert], #root[aria-hidden=true], [data-slot=dialog-overlay]') && !document.querySelector('[data-slot=coachmark]').contains(document.activeElement)"))
  r.ok("the ring lets clicks through", await p.eval("getComputedStyle(document.querySelector('[data-slot=coachmark-ring]')).pointerEvents === 'none'"))
  await shot("tour-1-send")

  // 1 → 2: the phone sends; the tour moves to the new row by itself.
  await press("top", button("Check Your Details"))
  await p.until(`${FRAME}.querySelector('main h1')?.textContent === 'Check Your Details'`, 20000, "the phone at the summary")
  await press("phone", "DOC.querySelector('main [role=checkbox]')")
  await press("phone", button("Submit"))
  await at("open", "the tour at the new application")
  const id = await p.eval("window.neonStore.all().at(-1).id")
  r.ok("2 of 7: points at the phone's application in the queue", await ringAround(`[...document.querySelectorAll('[data-case="${id}"]')].find(e => e.getClientRects().length).querySelector('a')`) && (await cardText()).includes("2 of 7"))

  // 2 → 3: opening the case moves it to the parts.
  await press("top", `[...document.querySelectorAll('[data-case="${id}"]')].find(e => e.getClientRects().length).querySelector('a')`)
  await p.until("document.querySelector('footer[data-decision]')", 8000, "the case"); await settle()
  await at("check")
  r.ok("3 of 7: points at the first part to confirm", await ringAround(BOX("personal")))
  await shot("tour-3-check")

  // 3 → 4 (or past it): three approvals; the last may verify at once.
  for (const part of ["personal", "face", "address"]) {
    await press("top", `[...${BOX(part)}.querySelectorAll('label')].find(l => l.textContent === 'Approve')`)
    await press("top", `[...${BOX(part)}.querySelectorAll('button[data-slot=button]')].at(-1)`); await settle(); await sleep(1100)
  }
  if ((await step()) === "verdict") {
    r.ok("4 of 7: points at the verdict", (await cardText()).includes("4 of 7"))
    await press("top", "document.querySelector('footer[data-decision] button[data-slot=button]')"); await sleep(1300)
  }
  await at("large", "the tour at the bank")
  r.ok("5 of 7: the account opened, points at Receive a Large Transfer", await ringAround(button("Receive a Large Transfer").replaceAll("DOC", "document")) && (await cardText()).includes("5 of 7"))

  // 5 → 6 → 7: the alert arrives, is opened, is decided.
  await press("top", button("Receive a Large Transfer"))
  await at("alerts", "the tour at the alert")
  r.ok("6 of 7: points at the Alerts tab", await ringAround("[...document.querySelectorAll('nav[aria-label=Sections] a')].find(a => a.textContent.startsWith('Alerts'))"))
  await press("top", "[...document.querySelectorAll('nav[aria-label=Sections] a')].find(a => a.textContent.startsWith('Alerts'))")
  await p.until("document.querySelector('main section[aria-label=Alerts]')", 8000, "the alerts")
  r.ok("6 of 7, on the list: points at the phone's alert", await ringAround("[...document.querySelectorAll('[data-alert]')].find(e => e.getClientRects().length && e.innerText.includes('12,000.00'))?.querySelector('a')"))
  await press("top", "[...document.querySelectorAll('[data-alert]')].find(e => e.getClientRects().length && e.innerText.includes('12,000.00'))?.querySelector('a')")
  await at("decide", "the tour at the decision")
  r.ok("7 of 7: points at what the bank knows", await ringAround("document.querySelector('section[aria-labelledby=known]')") && (await cardText()).includes("7 of 7"))
  await shot("tour-7-decide")
  await press("top", button("Clear")); await sleep(1300)
  await at("end", "the closing card")
  r.ok("the end: a closing card with Done, no count", (await cardText()).includes("Done") && !(await cardText()).includes(" of 7"), await cardText())
  await press("top", "[...document.querySelectorAll('[data-slot=coachmark] button')].find(b => b.textContent === 'Done')")
  await p.until("!document.querySelector('[data-slot=coachmark]')", 3000, "the tour gone")
  r.ok("Done: the tour ends and is remembered", (await p.eval("localStorage.getItem('nb-demo-tour')")) === "finished")

  // Again from the header, and Skip; a reload does not bring it back.
  await p.goto(demo.url)
  await p.until(`${FRAME}?.querySelector('main h1')`, 15000, "the phone"); await sleep(800)
  r.ok("seen: not shown again on the next visit", !(await p.eval("Boolean(document.querySelector('[data-slot=coachmark]'))")))
  await press("top", "document.querySelector('header button[data-tour]')")
  await at("send", "the tour from the header")
  await press("top", "[...document.querySelectorAll('[data-slot=coachmark] button')].find(b => b.textContent === 'Skip tour')")
  await p.until("!document.querySelector('[data-slot=coachmark]') && !document.querySelector('[data-slot=coachmark-ring]')", 3000, "skipped")
  r.ok("Skip: ends it, ring and all", (await p.eval("localStorage.getItem('nb-demo-tour')")) === "skipped")

  // The back-office alone: never by itself; «Tour» in the strip starts its short version.
  await p.goto(backoffice.url); await sleep(800)
  r.ok("back-office alone: no tour by itself", !(await p.eval("Boolean(document.querySelector('[data-slot=coachmark]'))")))
  await press("top", "document.querySelector('aside[aria-label=Prototype] button[data-tour]')")
  await at("open", "the back-office's tour")
  r.ok("back-office alone: 1 of 5, at the oldest application", (await cardText()).includes("1 of 5") && await ringAround("[...document.querySelectorAll('[data-case] a')].find(e => e.getClientRects().length)"), await cardText())
  await press("top", "[...document.querySelectorAll('[data-case] a')].find(e => e.getClientRects().length)")
  await p.until("document.querySelector('footer[data-decision]')", 8000, "the case")
  await at("check", "the back-office's tour at the parts")
  r.ok("back-office alone: moves on by itself to the parts", true)

  r.ok("no console error", p.errors.length === 0, p.errors.slice(0, 3).join())
} catch (e) {
  r.ok("stopped", false, `${e.message} (at «${await step().catch(() => "")}»)`)
  await shot("tour-stopped").catch(() => {})
}
chrome.close(); demo.close(); backoffice.close()
r.done("the tour")
process.exit(process.exitCode ?? 0)
