/*
 * The demo (decisions 021, 022, 036) in its production build: the scene's five examples at the start, three in review; Auto-fill off,
 * then on and filling the registration; then the whole loop in one page, without a reload, with real mouse and
 * key events: the phone sends → the queue shows it → the operator asks for the face again → the phone says so, in
 * the preset's words and without the operator's note → the phone redoes only the face and sends again → the queue
 * says «Sent again», only the face waits → one approval verifies → the phone says Verified. Then the second loop,
 * through the app only (036): Request $2,000 from a contact → paid → the alert → ask → answer → restrict → lift → a
 * second paid request joins the same case on the open page, both payments listed, one row in Alerts. Pictures in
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
  await p.goto(`${site.url}?tips=off`)
  await p.until(`${FRAME}?.querySelector('main h1')`, 15000, "the phone")
  await settle()
  // The hints (036) are walked in hints.mjs: this walk opens the demo with ?tips=off and presses on its own.
  r.ok("no Hide Tips button (2026-11-25)", !(await p.eval("Boolean(document.querySelector('header button[data-tips]'))")))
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
  // Sized as if the header were scrolled away (036, 2026-11-30): scrolled past it, the column stands 16 px from the top
  // and the phone with Fill This Screen fills the window, to within the 16 px under it.
  await p.eval("(c => scrollTo({ top: c.getBoundingClientRect().top + scrollY - 16, behavior: 'instant' }))(document.querySelector('[data-fill-row]').closest('.xl\\\\:sticky')); true"); await sleep(250)
  r.ok("the phone fills the height once the header is scrolled away, Fill This Screen in sight, beside the console", await p.eval("(f => { const fill = document.querySelector('[data-fill-row]').getBoundingClientRect().bottom; return f.getBoundingClientRect().width >= 390 * 0.5 && Math.round(f.getBoundingClientRect().top) <= 24 && fill <= innerHeight && (f.getBoundingClientRect().width >= 390 * 1.25 - 1 || fill >= innerHeight - 24) && f.getBoundingClientRect().right < document.querySelector('section[aria-label=\"The back-office\"]').getBoundingClientRect().left })(document.querySelector('iframe'))"), await p.eval("JSON.stringify([document.querySelector('iframe').getBoundingClientRect(), document.querySelector('[data-fill-row]').getBoundingClientRect().bottom, innerHeight])"))
  await p.eval("scrollTo({ top: 0, behavior: 'instant' }); true")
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
  // Where the page stood at the click: a new page opens at the back-office's top only when that top is above the
  // window, never by throwing the whole demo up to the phone (2026-11-30).
  await p.eval("addEventListener('click', () => { window.__before = { y: scrollY, top: document.querySelector('[data-backoffice-top]').getBoundingClientRect().top } }, { capture: true, once: true }); true")
  await press("top", `document.querySelector('[data-case="${id}"] [data-slot=table-row-link]')`)
  await p.until("document.querySelector('footer[data-decision]')", 8000, "the case"); await settle()
  r.ok("a case opens at the back-office's top or where it stood, never at the phone", await p.eval("(b => { const t = document.querySelector('[data-backoffice-top]').getBoundingClientRect().top; return b && (b.top < 0 ? Math.abs(t) <= 1 : Math.abs(scrollY - b.y) <= 1) })(window.__before)"), await p.eval("JSON.stringify({ before: window.__before, y: scrollY })"))
  r.ok("a case opens in the page, the store kept", (await p.eval("location.search")) === `?case=${id}` && (await p.eval("performance.getEntriesByType('navigation').length")) === 1)
  // The case lays itself out by its window, not the page (036, the owner: «very cramped»): in a window beside the
  // phone no label wraps or runs into its value; caught on 2b5923d at 1300 («Citizenship»).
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

  // The second loop (decisions 035, 036), through the app only: the client asks a contact for $2,000 (Request), the
  // contact pays it, the bank's alert, the source of funds asked and answered, restricted, lifted; a second paid
  // request joins the same case, on the page the operator has open.
  r.ok("no «Receive a Large Transfer» anywhere (036)", !(await p.eval(`[document, ${FRAME}].some(d => d.body.innerText.includes('Receive a Large Transfer'))`)))
  const alertsBadge = () => p.eval("Number(document.querySelector('nav[aria-label=Sections] a[href=\"?alerts\"]').innerText.replace(/\\D/g, '') || 0)")
  async function requestFromContact() {
    // Toasts stay until closed: closed on Home first (a closing toast lets a click through to Back), one by one, as a person would, so they cover no contact.
    for (let i = 0; i < 4 && (await p.eval(`Boolean(${FRAME}.querySelector('[data-slot=toast] button[aria-label=Close]'))`)); i++) { await press("phone", "DOC.querySelector('[data-slot=toast] button[aria-label=Close]')"); await sleep(400) }
    await press("phone", "DOC.querySelector('[data-slot=action-tile][data-tone=request]:not(:disabled)')")
    await sleep(600)
    // The first time, the sheet «Find Friends Faster» offers to link the phone: skipped, as a person would.
    if (await p.eval(`[...${FRAME}.querySelectorAll('button')].some(b => b.textContent.trim() === 'Skip for Now')`)) { await press("phone", button("DOC", "Skip for Now")); await sleep(500) }
    // The first contact not under a toast (the toasts stay until closed), as a person would choose.
    await press("phone", "[...DOC.querySelectorAll('button[aria-label^=\"Request from\"]')].find(b => (r => b.contains(DOC.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)))(b.getBoundingClientRect()))")
    await sleep(600)
    await press("phone", "DOC.getElementById('amount')")
    await p.eval(`${FRAME}.getElementById('amount').select(); true`)
    await p.type("2000")
    await press("phone", button("DOC", "Request"))
    await press("phone", button("DOC", "Request $2,000.00"))
    await press("phone", button("DOC", "Done"))
  }
  const before = await alertsBadge()
  await requestFromContact()
  r.ok("request: waits on Home, nothing for the bank yet", (await alertsBadge()) === before)
  await p.until(`Number(document.querySelector('nav[aria-label=Sections] a[href="?alerts"]').innerText.replace(/\\D/g, '') || 0) === ${before + 1}`, 12000, "the contact paid, the alert counted")
  r.ok("monitoring: the contact's $2,000.00 opens an alert", true)
  await press("top", "[...document.querySelectorAll('nav[aria-label=Sections] a')].find(a => a.textContent.startsWith('Alerts'))")
  await p.until("document.querySelector('main section[aria-label=Alerts]')", 8000, "the alerts")
  r.ok("alerts: the line says $2,000.00", (await p.eval("document.querySelector('main section[aria-label=Alerts]').innerText")).includes("$2,000.00 or more from another customer"))
  await press("top", "[...document.querySelectorAll('[data-alert]')].find(e => e.getClientRects().length && e.innerText.includes('2,000.00'))?.querySelector('a')")
  await p.until("document.querySelector('footer[aria-label=Decision]')", 8000, "the alert's screen")
  const alertUrl = await p.eval("location.search")
  r.ok("alert: what the bank knows from the verification", await p.eval("document.querySelector('section[aria-labelledby=known]').innerText.includes('Declared main source of funds')"))
  r.ok("alert: one payment listed", (await p.eval("document.querySelectorAll('[data-payment]').length")) === 1)
  await press("top", button("DOC", "Ask for Source of Funds")); await sleep(1300)
  await p.until(`${FRAME}.querySelector('[aria-label="Action needed"]')`, 5000, "the phone asked")
  r.ok("asked: the phone says it in the client's words, not the rule's", !(await phoneText()).includes("Large money in"))
  await press("phone", button("DOC", "Answer")); await phoneScreen("Where Did the Money Come From?")
  await press("top", button("DOC", "Fill This Screen")); await sleep(200)
  await press("phone", button("DOC", "Send Answer"))
  await p.until("document.querySelector('section[aria-labelledby=answer]')", 6000, "the answer in the back-office")
  r.ok("answered: the document reaches the operator", await p.eval("document.querySelector('section[aria-labelledby=answer]').innerText.includes('car-sale-contract.pdf')"))
  // Decide: restrict (a note), then lift (a note).
  await press("top", "document.getElementById('alert-note')"); await p.type("Checking the contract")
  await press("top", button("DOC", "Restrict Account")); await sleep(1300)
  await p.until("[...document.querySelectorAll('footer button')].some(b => b.textContent.trim() === 'Lift Restriction')", 5000, "restricted")
  await p.until(`${FRAME}.querySelector('[data-slot=action-tile][data-tone=request]')?.disabled`, 5000, "the phone's Request disabled")
  r.ok("restricted: the phone cannot request", true)
  // The client asks support to look again (036): Contact Support on the phone, the request in the alert's history.
  await press("phone", button("DOC", "Contact Support"))
  await phoneScreen("Ask Us to Look Again")
  await press("phone", "DOC.getElementById('appeal-note')"); await p.type("I sold my car")
  await press("phone", button("DOC", "Send Request")); await sleep(1300)
  await p.until("document.querySelector('section[aria-labelledby=history]').innerText.includes('I sold my car')", 6000, "the request in the history")
  r.ok("appeal: in the history, the case waits, Keep Restricted offered", (await status()) === "Restricted, client asks for review" && (await p.eval("[...document.querySelectorAll('footer button')].some(b => b.textContent.trim() === 'Keep Restricted')")), await status())
  r.ok("appeal: the phone says it was received, no second request", await p.eval(`(d => d.body.innerText.includes('We have your request') && ![...d.querySelectorAll('button')].some(b => b.textContent.trim() === 'Contact Support'))(${FRAME})`))
  await press("top", "document.getElementById('alert-note')"); await p.type("Contract checked")
  await press("top", button("DOC", "Lift Restriction")); await sleep(1300)
  await p.until("document.querySelector('footer[aria-label=Decision]').innerText.includes('Cleared')", 5000, "lifted, cleared")
  r.ok("lifted: the phone has nothing to answer", !(await p.eval(`Boolean(${FRAME}.querySelector('[aria-label="Action needed"]'))`)))
  await shot("demo-4-alert-cleared")
  // A second paid request: the same case opens again, on the page that is open (036: no banner, no second alert).
  await requestFromContact()
  await p.until("document.querySelectorAll('[data-payment]').length === 2", 12000, "the second payment on the open page")
  r.ok("again: the same page, both payments, the decision bar back", (await p.eval("location.search")) === alertUrl && (await p.eval("[...document.querySelectorAll('footer button')].some(b => b.textContent.trim() === 'Clear')")) && (await status()) === "Needs a decision", await status())
  r.ok("again: the history says so", (await p.eval("document.querySelector('section[aria-labelledby=history]').innerText")).includes("Another payment: opened again"))
  r.ok("again: no banner of another alert", !(await p.eval("Boolean(document.querySelector('[data-newer-alert]'))")))
  await press("top", "[...document.querySelectorAll('nav[aria-label=Sections] a')].find(a => a.textContent.startsWith('Alerts'))")
  await p.until("document.querySelector('main section[aria-label=Alerts]')", 8000, "the alerts")
  const id5 = alertUrl.replace("?alert=", "")
  await p.until(`[...document.querySelectorAll('[data-alert]')].some(e => e.getClientRects().length)`, 8000, "the alerts' rows")
  r.ok("alerts: one row for the case, its newest payment, how many", await p.eval(`(rows =>rows.length === 1 && rows[0].innerText.includes('2,000.00') && rows[0].innerText.includes('2 payments'))([...document.querySelectorAll('[data-alert="${id5}"]')].filter(e => e.getClientRects().length))`))
  await shot("demo-5-case-two-payments")

  r.ok("no console error", p.errors.length === 0, p.errors.slice(0, 3).join())
} catch (e) {
  r.ok("stopped", false, e.message)
  await shot("demo-stopped").catch(() => {})
}
chrome.close(); site.close()
r.done("the demo")
process.exit(process.exitCode ?? 0)
