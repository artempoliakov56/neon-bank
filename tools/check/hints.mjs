/*
 * The demo's hints (decision 036, the owner: «a hint at the right moment», not a tour) in the production build,
 * walked through the whole story with real mouse events: nothing at the start, where nothing has happened; each of
 * the six hints appears when its moment comes, pointing at its target with a ring that lets clicks through and
 * taking no focus; «Got It» closes one for the visit; one goes by itself when the person does the thing; «Hide Tips»
 * turns them off and is remembered. The bank-opened hint stands at the phone's Request, with no button but Got It;
 * the second loop goes through the app (036): Request $5,000 from a contact, paid, the alert. Every card is inside
 * the window; a second paid request, while the operator sits on the cleared alert, opens that same page again, with
 * no banner and no hint. Build first: pnpm turbo run build --filter=@neon/demo --force.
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

// The window, 1680 × 1200 by default; `HINTS_SIZE=1440x900` walks the same story in another (the phone's scale follows
// the window's height, and every ring is measured against the scaled phone).
const [W, H] = (process.env.HINTS_SIZE ?? "1680x1200").split("x").map(Number)

try {
  await p.size(W, H)
  await p.goto(demo.url)
  await p.until(`${FRAME}?.querySelector('main h1')`, 15000, "the phone")
  r.ok("the start: no hint, nothing has happened yet", await none(1500))
  r.ok("the start: tips on, no «Hide Tips» (2026-11-25)", !(await p.eval("Boolean(document.querySelector('header button[data-tips]'))")))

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
  // Still on the screen after sending: it follows the decision, and the hint is at its Go to Home (2026-11-25).
  await phoneScreen("One More Step", 6000)
  r.ok("asked: the screen after sending changed, the face asked by name", (await p.eval(`${FRAME}.querySelector('ol[aria-label="What happens next"]').innerText`)).includes("the face check"))
  await shows("asked-home")
  r.ok("asked: first at the phone's Go to Home", await ringInPhone("Go to Home"))
  await press("phone", button("Go to Home")); await phoneScreen("Hello, Alex")
  await shows("asked")
  r.ok("asked: at the phone's Send Again", await ringInPhone("Send Again"))
  await shot("hint-2-asked")

  // The client sends again: the moment passes and the hint goes by itself.
  await press("phone", button("Send Again")); await phoneScreen("Send Again")
  await press("phone", button("Redo Face Check")); await phoneScreen("Before the Face Check")
  await press("phone", button("Start Face Check")); await phoneScreen("Send Again", 25000)
  await press("phone", "DOC.querySelector('main [role=checkbox]')")
  await press("phone", button("Send Again")); await phoneScreen("Nice Job!")
  r.ok("sent again: the hint went by itself, none in its place", await none(1200))

  // 3. Verified: the bank opened; the hint stands at the phone's Request, with no button of its own (036, the owner:
  // «everything through the app»).
  await press("top", "[...document.querySelectorAll('nav[aria-label=Sections] a')].find(a => a.textContent.startsWith('Applications'))")
  await p.until("document.getElementById('queue-count')", 8000, "the queue"); await settle()
  await press("top", `[...document.querySelectorAll('[data-case="${id}"]')].find(e => e.getClientRects().length).querySelector('a')`)
  await p.until("document.querySelector('footer[data-decision]')", 8000); await settle()
  await choose("face", "Approve"); await confirm("face"); await sleep(1200)
  // The phone is still on the screen after sending: every step done, the hint at Go to Home; then on Home, at Request.
  await phoneScreen("You're Verified!", 6000)
  const marks = () => p.eval(`[...${FRAME}.querySelectorAll('ol[aria-label="What happens next"] [data-slot=status-mark]')].map(m => (m.getAttribute('class') ?? '').includes('mark-done') ? 'done' : 'other').join()`)
  r.ok("verified: the screen after sending, every step done", (await marks()) === "done,done,done", await marks())
  await shows("verified-home")
  r.ok("verified: first at the phone's Go to Home", await ringInPhone("Go to Home"))
  await press("phone", button("Go to Home")); await phoneScreen("Hello, Alex")
  await shows("verified")
  r.ok("verified: at the phone's Request", await ringInPhone("Request"))
  r.ok("verified: the card in sight, asks for $5,000, «Got It» its only button", (t => t.includes("$5,000") && t.includes("Got It"))(await cardText()) && (await p.eval("document.querySelectorAll('[data-slot=coachmark] button').length")) === 1, await cardText())
  r.ok("no «Receive a Large Transfer» anywhere", !(await p.eval(`[document, ${FRAME}].some(d => d.body.innerText.includes('Receive a Large Transfer'))`)))
  await shot("hint-3-verified")

  // 4. Through the app: Request $5,000 from a contact; the contact pays it; the hint is at the Alerts tab, then the row.
  async function requestFromContact() {
    // Toasts stay until closed: closed on Home first (a closing toast lets a click through to Back), one by one, as a person would, so they cover no contact.
    for (let i = 0; i < 4 && (await p.eval(`Boolean(${FRAME}.querySelector('[data-slot=toast] button[aria-label=Close]'))`)); i++) { await press("phone", "DOC.querySelector('[data-slot=toast] button[aria-label=Close]')"); await sleep(400) }
    await press("phone", "DOC.querySelector('[data-slot=action-tile][data-tone=request]:not(:disabled)')")
    await sleep(600)
    // The first time, the sheet «Find Friends Faster» offers to link the phone: skipped, as a person would.
    if (await p.eval(`[...${FRAME}.querySelectorAll('button')].some(b => b.textContent.trim() === 'Skip for Now')`)) { await press("phone", button("Skip for Now")); await sleep(500) }
    // The first contact not under a toast (the toasts stay until closed), as a person would choose.
    await press("phone", "[...DOC.querySelectorAll('button[aria-label^=\"Request from\"]')].find(b => (r => b.contains(DOC.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)))(b.getBoundingClientRect()))")
    await sleep(600)
    await press("phone", "DOC.getElementById('amount')")
    await p.eval(`${FRAME}.getElementById('amount').select(); true`)
    await p.type("5000")
    await press("phone", button("Request"))
    await press("phone", button("Request $5,000.00"))
    await press("phone", button("Done"))
  }
  await requestFromContact()
  await shows("alert")
  r.ok("alert: the card in sight", await cardInSight())
  r.ok("alert: at the Alerts tab", await ringAround("[...document.querySelectorAll('nav[aria-label=Sections] a')].find(a => a.textContent.startsWith('Alerts'))"))
  await press("top", "[...document.querySelectorAll('nav[aria-label=Sections] a')].find(a => a.textContent.startsWith('Alerts'))")
  await p.until("document.querySelector('main section[aria-label=Alerts]')", 8000, "the alerts")
  const row = "[...document.querySelectorAll('[data-alert]')].find(e => e.getClientRects().length && e.innerText.includes('5,000.00'))?.querySelector('a')"
  r.ok("alert: on the list, at the phone's alert", await ringAround(row))
  await shot("hint-4-alert")
  await press("top", row)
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

  // A second paid request while the operator sits on the cleared alert (036, the owner: «the page you are on should
  // update»): no banner and no hint; this page opens again with both payments and the decision bar.
  await requestFromContact()
  await p.until("document.querySelectorAll('[data-payment]').length === 2", 12000, "the second payment on the open page")
  r.ok("again: the same page, the decision bar back", (await p.eval("document.querySelector('header:has(h1) [data-slot=badge]').textContent")) === "Needs a decision" && (await p.eval("[...document.querySelectorAll('footer button')].some(b => b.textContent.trim() === 'Clear')")))
  r.ok("again: no banner, no hint on the page the operator has open", !(await p.eval("Boolean(document.querySelector('[data-newer-alert]'))")) && (await none(1200)))

  r.ok("no console error", p.errors.length === 0, p.errors.slice(0, 3).join())
} catch (e) {
  r.ok("stopped", false, `${e.message} (hint «${await hint().catch(() => "")}»)`)
  await shot("hints-stopped").catch(() => {})
}
chrome.close(); demo.close()
r.done("the hints")
process.exit(process.exitCode ?? 0)
