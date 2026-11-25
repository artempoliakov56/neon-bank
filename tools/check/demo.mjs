/*
 * The demo (decisions 021, 022, 036) in its production build: the scene's five examples at the start, three in review; Auto-fill off,
 * then on and filling the registration; then the whole loop in one page, without a reload, with real mouse and
 * key events: the phone sends → the queue shows it → the operator asks for the face again → the phone says so, in
 * the preset's words and without the operator's note → the phone redoes only the face and sends again → the queue
 * says «Sent again», only the face waits → one approval verifies → the phone says Verified. Pictures in
 * tools/check/out/demo. Build first: pnpm build.
 */
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { launch, serveStatic, sleep, report, OUT, REPO } from "./lib.mjs"

const SHOTS = join(OUT, "demo")
mkdirSync(SHOTS, { recursive: true })

const site = await serveStatic(`${REPO}/apps/demo/dist`, 4368)
const chrome = await launch(9368)
const r = report()
const p = await chrome.page()
await p.reduced(true)

const FRAME = "document.querySelector('iframe').contentDocument"
const shot = async (name) => {
  await p.park(); await sleep(200)
  writeFileSync(join(SHOTS, `${name}.png`), Buffer.from(await p.shot(), "base64"))
}
const settle = () => p.until("!document.querySelector('[aria-busy=true]')", 8000, "the console not busy")

/** Presses an element of the console (`top`) or of the phone (`phone`): the phone's rect goes through the frame's scale. */
async function press(where, element) {
  const doc = where === "phone" ? FRAME : "document"
  const el = `(${element.replaceAll("DOC", doc)})`
  await p.until(el, 20000, element)
  await p.eval(`${el}.scrollIntoView({ block: 'center', behavior: 'instant' }); true`); await sleep(120)
  const { x, y } = await p.eval(`(() => {
    const b = ${el}.getBoundingClientRect()
    if (${JSON.stringify(where)} !== 'phone') return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
    const f = document.querySelector('iframe'), fr = f.getBoundingClientRect(), k = fr.width / f.offsetWidth
    return { x: fr.x + (b.x + b.width / 2) * k, y: fr.y + (b.y + b.height / 2) * k }
  })()`)
  await p.mouse(x, y); await sleep(160)
}
const button = (doc, label) => `[...DOC.querySelectorAll('button')].find(b => b.textContent.trim() === ${JSON.stringify(label)} && !b.disabled)`
const phoneText = () => p.eval(`${FRAME}.querySelector('main')?.innerText ?? ''`)
const phoneScreen = (title, timeout = 20000) => p.until(`${FRAME}.querySelector('main h1')?.textContent === ${JSON.stringify(title)}`, timeout, `the phone at ${title}`)
// The case header has the h1; the demo's captions are headers with badges too.
const status = () => p.eval("document.querySelector('header:has(h1) [data-slot=badge]')?.textContent ?? ''")
const OPEN_LIST = "[...document.querySelectorAll('[data-slot=select-popup]')].find(e => e.getClientRects().length)"
const BOX = (part) => `document.querySelector('[data-part=${part}]')`
const choose = (part, label) => press("top", `[...${BOX(part)}.querySelectorAll('label')].find(l => l.textContent === ${JSON.stringify(label)})`)
const confirm = async (part) => { await press("top", `[...${BOX(part)}.querySelectorAll('button[data-slot=button]')].at(-1)`); await settle() }

try {
  await p.size(1680, 1200)
  await p.goto(site.url)
  await p.until(`${FRAME}?.querySelector('main h1')`, 15000, "the phone")
  await settle()
  // The hints (036) are walked in tour.mjs: this walk turns them off and presses on its own.
  await press("top", "document.querySelector('header button[data-tips]')")
  r.ok("Hide Tips: off, and remembered", await p.eval("document.querySelector('header button[data-tips]').textContent === 'Show Tips' && localStorage.getItem('nb-demo-tips') === 'off'"))
  r.ok("the queue starts with the scene, three in review, the newest first (036)", (await p.eval("[...document.querySelectorAll('[data-case]')].filter(e => e.getClientRects().length).map(e => e.dataset.case).join()")) === "NB-00000001,NB-00000005,NB-00000002", await p.eval("[...document.querySelectorAll('[data-case]')].filter(e => e.getClientRects().length).map(e => e.dataset.case).join()"))
  r.ok("the examples at this moment: as in the scene, case 2 waited 3 days, at the bottom", await p.eval("(r => r.dataset.case === 'NB-00000002' && r.innerText.includes('3 days'))([...document.querySelectorAll('[data-case]')].filter(e => e.getClientRects().length).at(-1))"))
  r.ok("two sides, each said", await p.eval("(t => t.includes('Client app') && t.includes('What the customer sees') && t.includes('Back-office') && t.includes('operator sees'))(document.body.innerText)"))
  // Auto-fill is off at the start (the owner, 022); on, the registration fills itself.
  r.ok("auto-fill is off from the start", await p.eval("document.querySelector('[aria-label^=\"The phone\"] [role=switch]').getAttribute('aria-checked') === 'false'"))
  r.ok("Fill This Screen is the first control", await p.eval("document.querySelector('[aria-label^=\"The phone\"] button').textContent === 'Fill This Screen'"))
  await press("top", "document.querySelector('[aria-label^=\"The phone\"] [role=switch]')")
  await press("phone", button("phone", "Create Account"))
  await p.until(`[...${FRAME}.querySelectorAll('main input')].some(i => i.value)`, 5000, "the registration filled")
  r.ok("auto-fill: the registration fills itself", true)
  await shot("demo-0-autofill")
  // Off, so the walk below presses what it means to press.
  await press("top", "document.querySelector('[aria-label^=\"The phone\"] [role=switch]')")
  r.ok("auto-fill turns off", await p.eval("document.querySelector('[aria-label^=\"The phone\"] [role=switch]').getAttribute('aria-checked') === 'false'"))
  r.ok("the phone at its size, beside the console", await p.eval("(f => f.getBoundingClientRect().width === 390 && f.getBoundingClientRect().right < document.querySelector('section[aria-label=\"The back-office\"]').getBoundingClientRect().left)(document.querySelector('iframe'))"))
  r.ok("the console has no Data switch: the store is the data", await p.eval("!document.body.innerText.includes('Typical')"))
  await shot("demo-1-start")

  // The phone sends.
  await press("top", button("top", "Check Your Details").replace("DOC", "document"))
  await phoneScreen("Check Your Details")
  await press("phone", "DOC.querySelector('main [role=checkbox]')")
  await press("phone", button("phone", "Submit"))
  await phoneScreen("Nice Job!")
  await press("phone", button("phone", "Go to Home"))
  await phoneScreen("Hello, Alex")
  // The phone's application is the last one put into the store, after the scene's five.
  await p.until("window.neonStore.all().length === 6", 5000, "the phone's application in the store")
  const id = await p.eval("window.neonStore.all().at(-1).id")
  await p.until(`document.querySelector('[data-case="${id}"]')`, 5000, "the phone's application in the queue")
  r.ok("sent: in the queue at once, without a reload", (await p.eval("document.getElementById('queue-count').textContent")) === "4 applications" && (await p.eval("performance.getEntriesByType('navigation').length")) === 1, await p.eval("document.getElementById('queue-count').textContent"))
  r.ok("sent: the phone says In review", (await phoneText()).includes("In review"))

  // The operator asks for the face again, with a note the client must never read.
  await press("top", `document.querySelector('[data-case="${id}"] [data-slot=table-row-link]')`)
  await p.until("document.querySelector('footer[data-decision]')", 8000, "the case"); await settle()
  r.ok("a case opens in the page, the store kept", (await p.eval("location.search")) === `?case=${id}` && (await p.eval("performance.getEntriesByType('navigation').length")) === 1)
  // The case lays itself out by its window, not the page (036, the owner: «very cramped»): in a window beside the
  // phone no label wraps or runs into its value; caught on 39f3786 at 1300 («Citizenship»).
  for (const width of [1300, 1680]) {
    await p.size(width, 1200); await sleep(400)
    const cramped = await p.eval(`[...document.querySelectorAll('[data-parts] dt')].filter(d => { const v = d.nextElementSibling?.getBoundingClientRect(); const t = document.createRange(); t.selectNodeContents(d); const lines = new Set([...t.getClientRects()].map(x => Math.round(x.top))); return v && ([...t.getClientRects()].some(x => x.right > v.left + 0.5) || lines.size > (d.querySelector('[data-mark]') ? 2 : 1)) }).map(d => d.textContent)`)
    r.ok(`the case at ${width}: every label on one line, none into its value`, cramped.length === 0, cramped.join())
  }
  await choose("face", "Reject")
  await press("top", `${BOX("face")}.querySelector('[data-slot=select-trigger]')`); await p.until(OPEN_LIST); await sleep(160)
  await press("top", `[...(${OPEN_LIST}).querySelectorAll('[role=option]')].find(o => o.textContent === 'Face not clearly visible')`)
  await p.key("Escape"); await p.until(`!(${OPEN_LIST})`)
  await press("top", `${BOX("face")}.querySelector('[data-slot=input] input')`); await p.type("Internal: sunglasses on"); await sleep(100)
  await confirm("face")
  for (const part of ["personal", "address"]) { await choose(part, "Approve"); await confirm(part) }
  await press("top", "document.querySelector('footer[data-decision] button[data-slot=button]')"); await settle(); await sleep(200)
  r.ok("asked: the case waits for the client", (await status()) === "Need more info", await status())
  r.ok("asked: the focus stays in the console", await p.eval("document.activeElement !== document.querySelector('iframe') && document.activeElement.getAttribute('role') === 'status'"))
  const asked = await phoneText()
  r.ok("asked: the phone says so at once", asked.includes("Action needed") && asked.includes("We could not see your face clearly.") && asked.includes("The face check"), asked)
  r.ok("asked: the operator's note never reaches the phone", !asked.includes("sunglasses") && !asked.includes("Face not clearly visible"))
  await shot("demo-2-asked")

  // The phone redoes only the face.
  await press("phone", button("phone", "Send Again"))
  await phoneScreen("Send Again")
  r.ok("send again: only the face to redo", await p.eval(`(d => [...d.querySelectorAll('main section')].map(s => s.querySelector('[data-slot=badge]')?.textContent ?? '-').join())(${FRAME})`) === "Asked again,-,-,-")
  r.ok("send again: waits for the face", await p.eval(`[...${FRAME}.querySelectorAll('button')].find(b => b.textContent.trim() === 'Send Again').disabled`))
  await press("phone", button("phone", "Redo Face Check"))
  await phoneScreen("Before the Face Check")
  await press("phone", button("phone", "Start Face Check"))
  await phoneScreen("Send Again", 25000)
  r.ok("send again: the face is updated", await p.eval(`${FRAME}.querySelector('main section [data-slot=badge]')?.textContent`) === "Updated")
  await press("phone", "DOC.querySelector('main [role=checkbox]')")
  await press("phone", button("phone", "Send Again"))
  await phoneScreen("Nice Job!")
  await press("phone", button("phone", "Go to Home"))
  await phoneScreen("Hello, Alex")

  // Back in the console: the resend, only the face waits, one approval verifies.
  r.ok("sent again: the case is in review again", (await status()) === "In review", await status())
  r.ok("sent again: only the face waits", await p.eval(`${BOX("personal")}.querySelector('button[data-slot=button]').textContent.startsWith('Approved earlier') && ${BOX("address")}.querySelector('button[data-slot=button]').textContent.startsWith('Approved earlier')`))
  await press("top", "[...document.querySelectorAll('nav[aria-label=Sections] a')].find(a => a.textContent.startsWith('Applications'))")
  await p.until("document.getElementById('queue-count')", 8000, "the queue"); await settle()
  r.ok("the queue: sent again", (await p.eval(`document.querySelector('[data-case="${id}"]').innerText`)).includes("Sent again"))
  await press("top", `document.querySelector('[data-case="${id}"] [data-slot=table-row-link]')`)
  await p.until("document.querySelector('footer[data-decision]')", 8000); await settle()
  await choose("face", "Approve"); await confirm("face"); await sleep(200)
  r.ok("one approval verifies", (await status()) === "Verified", await status())
  // Verified opens the client's account at once (decision 029): the card issued, Add Money and Send enabled.
  await p.until(`${FRAME}.querySelector('[data-slot=bank-card]')?.getAttribute('aria-label').includes('ending')`, 5000, "the account opened")
  r.ok("verified: the phone's bank opens", await p.eval(`!${FRAME}.querySelector('[data-slot=action-tile][data-tone=add]').disabled && !${FRAME}.querySelector('[data-slot=action-tile][data-tone=send]').disabled && !${FRAME}.querySelector('[aria-label="Account status"]')`))
  r.ok("the whole loop in one page load", (await p.eval("performance.getEntriesByType('navigation').length")) === 1)
  await shot("demo-3-verified")

  // The second loop (decision 035): a large transfer in, the bank's alert, the source of funds asked and answered.
  const alertsBadge = () => p.eval("document.querySelector('nav[aria-label=Sections] a[href=\"?alerts\"]').innerText.replace(/\\D/g, '')")
  const before = Number(await alertsBadge() || 0)
  await press("top", button("DOC", "Receive a Large Transfer"))
  await p.until(`Number(document.querySelector('nav[aria-label=Sections] a[href="?alerts"]').innerText.replace(/\\D/g, '')) === ${before + 1}`, 5000, "the alert counted")
  r.ok("monitoring: the large transfer opens an alert at once", true)
  await press("top", "[...document.querySelectorAll('nav[aria-label=Sections] a')].find(a => a.textContent.startsWith('Alerts'))")
  await press("top", "[...document.querySelectorAll('[data-alert]')].find(e => e.getClientRects().length && e.innerText.includes('12,000.00'))?.querySelector('a')")
  await p.until("document.querySelector('footer[aria-label=Decision]')", 8000, "the alert's screen")
  r.ok("alert: what the bank knows from the verification", await p.eval("document.querySelector('section[aria-labelledby=known]').innerText.includes('Declared main source of funds')"))
  await press("top", button("DOC", "Ask for Source of Funds")); await sleep(1300)
  await p.until(`${FRAME}.querySelector('[aria-label="Action needed"]')`, 5000, "the phone asked")
  r.ok("asked: the phone says it in the client's words, not the rule's", !(await phoneText()).includes("Large money in"))
  await press("phone", button("DOC", "Answer")); await phoneScreen("Where Did the Money Come From?")
  await press("top", button("DOC", "Fill This Screen")); await sleep(200)
  await press("phone", button("DOC", "Send Answer"))
  await p.until("document.querySelector('section[aria-labelledby=answer]')", 6000, "the answer in the back-office")
  r.ok("answered: the document reaches the operator", await p.eval("document.querySelector('section[aria-labelledby=answer]').innerText.includes('car-sale-contract.pdf')"))
  await press("top", button("DOC", "Clear")); await sleep(1300)
  r.ok("cleared: the phone has nothing to answer", !(await p.eval(`Boolean(${FRAME}.querySelector('[aria-label="Action needed"]'))`)))
  await shot("demo-4-alert-cleared")

  r.ok("no console error", p.errors.length === 0, p.errors.slice(0, 3).join())
} catch (e) {
  r.ok("stopped", false, e.message)
  await shot("demo-stopped").catch(() => {})
}
chrome.close(); site.close()
r.done("the demo")
process.exit(process.exitCode ?? 0)
