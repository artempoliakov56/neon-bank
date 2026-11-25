/*
 * The demo's hints (decision 036, the owner: «a hint at the right moment», not a tour) in the production build,
 * walked through the whole story with real mouse events: nothing at the start, where nothing has happened; each of
 * the six hints appears when its moment comes, pointing at its target with a ring that lets clicks through and
 * taking no focus; «Got It» closes one for the visit; one goes by itself when the person does the thing; «Hide Tips»
 * turns them off and is remembered. The bank-opened hint stands on the phone and carries its next move as a button;
 * every card is inside the window; a second alert, while the operator sits on the first, is said on that screen
 * and its hint points there. Build first: pnpm build.
 */
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { launch, serveStatic, sleep, report, OUT, REPO } from "./lib.mjs"

const SHOTS = join(OUT, "hints")
mkdirSync(SHOTS, { recursive: true })

const demo = await serveStatic(`${REPO}/apps/demo/dist`, 4370)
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
const phoneScreen = (title, timeout = 20000) => p.until(`${FRAME}.querySelector('main h1')?.textContent === ${JSON.stringify(title)}`, timeout, `the phone at ${title}`)
const hint = () => p.eval("document.querySelector('[data-slot=coachmark]')?.dataset.hint ?? ''")
const shows = (id) => p.until(`document.querySelector('[data-slot=coachmark]')?.dataset.hint === ${JSON.stringify(id)}`, 9000, `the hint «${id}»`)
const none = async (ms = 1200) => { await sleep(ms); return !(await p.eval("Boolean(document.querySelector('[data-slot=coachmark], [data-slot=coachmark-ring]'))")) }
const cardText = () => p.eval("document.querySelector('[data-slot=coachmark]')?.innerText ?? ''")
/** Waited for (up to 3 s): the ring stands around the element (this page's coordinates), within a pixel. */
async function ringAround(element) {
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
/** The same around a button inside the phone, through the frame's place and scale. */
const ringInPhone = (label) => ringAround(`(() => {
  const f = document.querySelector('iframe'), fr = f.getBoundingClientRect(), k = fr.width / f.offsetWidth
  const b = [...f.contentDocument.querySelectorAll('button')].find(b => b.textContent.trim() === ${JSON.stringify(label)})?.getBoundingClientRect()
  return b && { x: fr.x + b.x * k, y: fr.y + b.y * k, width: b.width * k, height: b.height * k, getBoundingClientRect() { return this } }
})()`)
/** The card is inside the window, wholly: a ring alone is no hint (036, the owner's screenshot). */
const cardInSight = () => p.eval("(c => Boolean(c) && (b => b.top >= 0 && b.left >= 0 && b.bottom <= innerHeight && b.right <= innerWidth)(c.getBoundingClientRect()))(document.querySelector('[data-slot=coachmark]'))")
const gotIt = () => press("top", "[...document.querySelectorAll('[data-slot=coachmark] button')].find(b => b.textContent === 'Got It')")
const BOX = (part) => `document.querySelector('[data-part=${part}]')`
const OPEN_LIST = "[...document.querySelectorAll('[data-slot=select-popup]')].find(e => e.getClientRects().length)"
const choose = (part, label) => press("top", `[...${BOX(part)}.querySelectorAll('label')].find(l => l.textContent === ${JSON.stringify(label)})`)
const confirm = async (part) => { await press("top", `[...${BOX(part)}.querySelectorAll('button[data-slot=button]')].at(-1)`); await settle(); await sleep(300) }

try {
  await p.size(1680, 1200)
  await p.goto(demo.url)
  await p.until(`${FRAME}?.querySelector('main h1')`, 15000, "the phone")
  r.ok("the start: no hint, nothing has happened yet", await none(1500))
  r.ok("the start: tips on, «Hide Tips» in the header", (await p.eval("document.querySelector('header button[data-tips]').textContent")) === "Hide Tips")

  // 1. Sent on the phone: the hint is at the back-office's new row.
  await press("top", button("Check Your Details"))
  await phoneScreen("Check Your Details")
  await press("phone", "DOC.querySelector('main [role=checkbox]')")
  await press("phone", button("Submit"))
  await shows("sent")
  const id = await p.eval("window.neonStore.all().at(-1).id")
  r.ok("sent: at the new row in the queue", await ringAround(`[...document.querySelectorAll('[data-case="${id}"]')].find(e => e.getClientRects().length).querySelector('a')`))
  r.ok("sent: what and why, «Got It», no count", (t => t.includes("A new application") && t.includes("Got It") && !/\d of \d/.test(t) && !t.includes("Skip"))(await cardText()), await cardText())
  r.ok("no overlay, the page not inert, no focus taken, clicks through the ring", await p.eval("!document.querySelector('[inert], #root[aria-hidden=true], [data-slot=dialog-overlay]') && !document.querySelector('[data-slot=coachmark]').contains(document.activeElement) && getComputedStyle(document.querySelector('[data-slot=coachmark-ring]')).pointerEvents === 'none'"))
  await shot("hint-1-sent")
  await gotIt()
  r.ok("Got It: closed, and not back while its moment holds", await none(1500))

  // 2. The operator asks for the face again: the hint is at the phone.
  await press("top", `[...document.querySelectorAll('[data-case="${id}"]')].find(e => e.getClientRects().length).querySelector('a')`)
  await p.until("document.querySelector('footer[data-decision]')", 8000, "the case"); await settle()
  r.ok("on the case: no hint, the screen says what to do", await none(800))
  await choose("face", "Reject")
  await press("top", `${BOX("face")}.querySelector('[data-slot=select-trigger]')`); await p.until(OPEN_LIST); await sleep(160)
  await press("top", `[...(${OPEN_LIST}).querySelectorAll('[role=option]')].find(o => o.textContent === 'Face not clearly visible')`)
  await p.key("Escape"); await p.until(`!(${OPEN_LIST})`)
  await confirm("face")
  for (const part of ["personal", "address"]) { await choose(part, "Approve"); await confirm(part) }
  await press("top", "document.querySelector('footer[data-decision] button[data-slot=button]')"); await settle(); await sleep(300)
  await shows("asked")
  await press("phone", button("Go to Home")); await phoneScreen("Hello, Alex")
  r.ok("asked: at the phone's Send Again", await ringInPhone("Send Again"))
  await shot("hint-2-asked")

  // The client sends again: the moment passes and the hint goes by itself.
  await press("phone", button("Send Again")); await phoneScreen("Send Again")
  await press("phone", button("Redo Face Check")); await phoneScreen("Before the Face Check")
  await press("phone", button("Start Face Check")); await phoneScreen("Send Again", 25000)
  await press("phone", "DOC.querySelector('main [role=checkbox]')")
  await press("phone", button("Send Again")); await phoneScreen("Nice Job!")
  await press("phone", button("Go to Home")); await phoneScreen("Hello, Alex")
  r.ok("sent again: the hint went by itself, none in its place", await none(1200))

  // 3. Verified: the bank opened; the hint stands on the phone, with the large transfer as its own button.
  await press("top", "[...document.querySelectorAll('nav[aria-label=Sections] a')].find(a => a.textContent.startsWith('Applications'))")
  await p.until("document.getElementById('queue-count')", 8000, "the queue"); await settle()
  await press("top", `[...document.querySelectorAll('[data-case="${id}"]')].find(e => e.getClientRects().length).querySelector('a')`)
  await p.until("document.querySelector('footer[data-decision]')", 8000); await settle()
  await choose("face", "Approve"); await confirm("face"); await sleep(1200)
  await shows("verified")
  r.ok("verified: on the phone", await ringAround("document.querySelector('iframe')"))
  r.ok("verified: the card in sight, the next move in it", (await cardInSight()) && (await cardText()).includes("Receive a Large Transfer"), await cardText())
  await shot("hint-3-verified")

  // 4. The large transfer, pressed in the hint: the hint is at the Alerts tab, then at the row.
  await press("top", "[...document.querySelectorAll('[data-slot=coachmark] button')].find(b => b.textContent === 'Receive a Large Transfer')")
  await shows("alert")
  r.ok("alert: the card in sight", await cardInSight())
  r.ok("alert: at the Alerts tab", await ringAround("[...document.querySelectorAll('nav[aria-label=Sections] a')].find(a => a.textContent.startsWith('Alerts'))"))
  await press("top", "[...document.querySelectorAll('nav[aria-label=Sections] a')].find(a => a.textContent.startsWith('Alerts'))")
  await p.until("document.querySelector('main section[aria-label=Alerts]')", 8000, "the alerts")
  r.ok("alert: on the list, at the phone's alert", await ringAround("[...document.querySelectorAll('[data-alert]')].find(e => e.getClientRects().length && e.innerText.includes('12,000.00'))?.querySelector('a')"))
  await shot("hint-4-alert")
  await press("top", "[...document.querySelectorAll('[data-alert]')].find(e => e.getClientRects().length && e.innerText.includes('12,000.00'))?.querySelector('a')")
  await p.until("document.querySelector('footer[aria-label=Decision]')", 8000, "the alert's screen")
  r.ok("on the alert: the moment passed, no hint", await none(1000))

  // 5. Source of funds asked: the hint is at the phone's Answer.
  await press("top", button("Ask for Source of Funds"))
  await shows("source")
  r.ok("source: at the phone's Answer", await ringInPhone("Answer"))

  // 6. The client answers: the hint is at the alert's decision.
  await press("phone", button("Answer")); await phoneScreen("Where Did the Money Come From?")
  await press("top", button("Fill This Screen")); await sleep(200)
  await press("phone", button("Send Answer"))
  await shows("answered")
  r.ok("answered: at the decision", await ringAround("document.querySelector('footer[aria-label=Decision]')"))
  await shot("hint-6-answered")
  await press("top", button("Clear")); await sleep(1300)
  r.ok("cleared: the story told, no hint left", await none(1200))

  // A second large transfer while the operator sits on the cleared alert (the owner's third remark): this screen says
  // so with Open, and the alert's hint, new for the new alert, points there.
  await press("top", button("Receive a Large Transfer"))
  await p.until("document.querySelector('[data-newer-alert]')", 5000, "the banner of the newer alert")
  r.ok("a newer alert: said on the old one's screen", (await p.eval("document.querySelector('[data-newer-alert]').innerText")).includes("A new alert for Alex Morgan"), await p.eval("document.querySelector('[data-newer-alert]')?.innerText ?? ''"))
  await shows("alert")
  r.ok("a newer alert: its own hint, at the banner's Open", await ringAround("document.querySelector('[data-newer-alert] button')"))
  await press("top", "document.querySelector('[data-newer-alert] button')")
  await p.until("!document.querySelector('[data-newer-alert]') && document.querySelector('footer[aria-label=Decision]')", 5000, "the newer alert opened")
  r.ok("Open: the newer alert, needing a decision", (await p.eval("document.querySelector('header:has(h1) [data-slot=badge]').textContent")) === "Needs a decision")

  // Hide Tips: off and remembered; a reload shows none; Show Tips brings them back.
  await press("top", "document.querySelector('header button[data-tips]')")
  r.ok("Hide Tips: «Show Tips» now, remembered", (await p.eval("document.querySelector('header button[data-tips]').textContent")) === "Show Tips" && (await p.eval("localStorage.getItem('nb-demo-tips')")) === "off")
  await p.goto(demo.url)
  await p.until(`${FRAME}?.querySelector('main h1')`, 15000, "the phone")
  await press("top", button("Check Your Details"))
  await phoneScreen("Check Your Details")
  await press("phone", "DOC.querySelector('main [role=checkbox]')")
  await press("phone", button("Submit"))
  await p.until("window.neonStore.all().length === 6", 5000, "sent")
  r.ok("tips off: the moment comes, no hint", await none(1500))
  await press("top", "document.querySelector('header button[data-tips]')")
  await shows("sent")
  r.ok("Show Tips: the hint of the moment that holds", (await hint()) === "sent" && (await p.eval("localStorage.getItem('nb-demo-tips')")) === "on")

  r.ok("no console error", p.errors.length === 0, p.errors.slice(0, 3).join())
} catch (e) {
  r.ok("stopped", false, `${e.message} (hint «${await hint().catch(() => "")}»)`)
  await shot("hints-stopped").catch(() => {})
}
chrome.close(); demo.close()
r.done("the hints")
process.exit(process.exitCode ?? 0)
