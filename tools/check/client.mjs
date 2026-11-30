/*
 * The client's KYC flow: real mouse and key events against the real App from source (a harness page that exists only
 * in the dev server), the created application read through `onApplication`; then the production build alone.
 * Build first: pnpm build. `node tools/check/client.mjs <words>` runs only the tests whose name has them.
 */
import { writeFileSync } from "node:fs"
import { join } from "node:path"
import { isDeepStrictEqual } from "node:util"
import { launch, serveHarness, serveStatic, sleep, report, OUT, CLIENT } from "./lib.mjs"

const PAGE = `<!doctype html><html lang="en" data-theme="dark" data-density="l"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><link rel="icon" href="data:,"></head><body><div id="root"></div><script type="module" src="/__harness.js"></script></body></html>`
const HARNESS = `
import { StrictMode, createElement as h } from "react"
import { createRoot } from "react-dom/client"
import "/src/styles.css"
import { App } from "/src/app.tsx"
window.__sent = []
createRoot(document.getElementById("root")).render(h(StrictMode, null, h(App, { onApplication: (a) => window.__sent.push(structuredClone(a)) })))`

const site = await serveHarness(4310, { "/harness.html": { html: PAGE }, "/__harness.js": { js: HARNESS } })
const built = await serveStatic(`${CLIENT}/dist`, 4311)
const chrome = await launch(9332)
const r = report()
const bill = join(OUT, "synthetic-statement.pdf")
writeFileSync(bill, "%PDF-1.4 synthetic statement\n")
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/
const only = process.argv[2]

async function test(name, body, { url = `${site.url}harness.html`, w = 390, h = 844, reduced = true } = {}) {
  if (only && !name.includes(only)) return
  const p = await chrome.page()
  p.sent = () => p.eval("window.__sent")
  try {
    await p.size(w, h); await p.reduced(reduced); await p.goto(url)
    await body(p)
    const own = new URL(url).origin
    r.ok(`${name}: no console error`, p.errors.length === 0, p.errors.join(" | "))
    r.ok(`${name}: no request to write or to leave`, p.requests.every((q) => q.method === "GET" && (q.url.startsWith(own) || q.url.startsWith("data:") || q.url.startsWith("ws://127.0.0.1"))), JSON.stringify(p.requests.filter((q) => q.method !== "GET" || !q.url.startsWith(own)).slice(0, 3)))
    r.ok(`${name}: nothing stored`, await p.eval("localStorage.length === 0 && sessionStorage.length === 0 && document.cookie === ''"))
    console.log(`ran  ${name}`)
  } catch (e) {
    r.ok(name, false, e.message)
  } finally {
    await p.close()
  }
}

const fill = (p) => p.panel("Fill This Screen")
async function jump(p, to, title) { await p.panel(to); await p.screen(title) }
async function confirm(p) { await p.click("I confirm that the information I have provided is true and complete"); await sleep(90) }
async function register(p, email) {
  await p.click("Create Account"); await p.screen("Create Your Account")
  await p.fill("email", email); await p.fill("password", "Test-pass9!")
  await p.click("I agree to the Terms of Use and have read the Privacy Policy")
  await p.click("Continue"); await p.screen("Verify Your Email")
  await fill(p); await p.click("Verify"); await p.screen("Congratulations!")
  await p.click("Verify Identity"); await p.screen("Verify Your Identity")
}
async function scanned(p, back) {
  await p.screen("Check the Photo"); await p.click("Use Photo")
  if (back) { await p.screen("Scan Back Side"); await p.screen("Check the Photo"); await p.click("Use Photo") }
}
async function docAndFace(p, country, type, { camera = true, two = true } = {}) {
  await p.click("Scan"); await p.screen("Choose Your Document")
  await p.select("doc-country", country); await p.click(type); await p.click("Continue")
  if (camera) { await p.screen("Camera Access"); await p.click("Camera"); await p.click("Continue") }
  await scanned(p, two); await p.screen("Verify Your Identity")
  await p.click("Start"); await p.screen("Before the Face Check")
  await p.click("I agree that NEON BANK processes my biometric data to verify my identity")
  await p.click("Start Face Check"); await p.screen("Verify Your Identity", 15000)
  await p.click("Continue"); await p.screen("Congratulations!"); await p.click("Continue"); await p.screen("Personal Data")
}
async function autofillDetails(p) {
  await p.click("Add Data"); await p.screen("Personal Information"); await fill(p); await p.click("Next")
  await p.screen("Background Information"); await fill(p); await p.click("Done"); await p.screen("Personal Data")
  await p.click("Add Address"); await fill(p); await sleep(80); await p.click("Done"); await p.screen("Personal Data")
  await p.click("Continue"); await p.screen("Check Your Details")
}
async function send(p) { await confirm(p); await p.click("Submit"); await p.screen("Nice Job!"); await sleep(120) }
const rows = (p) => p.eval("Object.fromEntries([...document.querySelectorAll('main dl > div')].map(d => [d.querySelector('dt').textContent, d.querySelector('dd').textContent]))")

/* ---------- what the application holds ---------- */

await test("every field, each unlike the fixture", async (p) => {
  const t0 = new Date().toISOString()
  await register(p, "casey.tester+kyc@example.com")
  await docAndFace(p, "Latvia", "Residence Permit")
  await p.click("Add Data"); await p.screen("Personal Information")
  r.ok("prefilled from the scanned document", await p.eval("['firstName','middleName','lastName','dateOfBirth'].map(i => document.getElementById(i).value).join('|') === 'Alex||Morgan|14/03/1994'"))
  await p.fill("firstName", " Casey "); await p.fill("middleName", "Lee"); await p.fill("lastName", "O'Sample-Doe")
  await p.select("gender", "Not specified (X on the document)")
  await p.fill("dateOfBirth", "29022000"); await p.key("Tab"); await p.click("Next")
  await p.screen("Background Information")
  await p.select("residence", "Poland"); await p.select("citizenship", "Georgia"); await p.select("taxCountry", "Cyprus")
  await p.fill("taxId", "TST-0042"); await p.select("funds", "Business income")
  await p.click("I am a politically exposed person"); await p.click("Done")
  await p.screen("Personal Data"); await p.click("Add Address"); await p.screen("Current Residence Address")
  await p.fill("line1", "1 Test Lane"); await p.fill("line2", "Block B"); await p.fill("city", "Krakow")
  await p.fill("region", "Lesser Poland"); await p.fill("postcode", "00-042")
  await p.select("address-country", "Austria"); await p.file(bill); await p.text("synthetic-statement.pdf")
  await p.click("Done"); await p.screen("Personal Data"); await p.click("Continue"); await p.screen("Check Your Details")
  const shown = await rows(p)
  r.ok("nothing exists before Submit", (await p.sent()).length === 0)
  await send(p)
  const list = await p.sent()
  r.ok("one application", list.length === 1)
  const a = list[0]
  const want = {
    id: a.id, sentAt: a.sentAt, confirmedAt: a.confirmedAt, status: "in-review",
    email: "casey.tester+kyc@example.com",
    history: [{ type: "sent", at: a.sentAt }],
    document: {
      country: "LV", type: "residence-permit", number: "XK4093271", expires: "2031-08-31",
      read: { firstName: "Alex", middleName: "", lastName: "Morgan", gender: "female", dateOfBirth: "1994-03-14" },
      photos: [{ side: "front", image: "specimen" }, { side: "back", image: "specimen" }],
    },
    face: { consentAt: a.face.consentAt, checkedAt: a.face.checkedAt, image: "specimen", frames: ["straight", "left", "right", "smile"].map((move) => ({ move, image: "specimen" })) },
    personal: { firstName: "Casey", middleName: "Lee", lastName: "O'Sample-Doe", gender: "unspecified", dateOfBirth: "2000-02-29" },
    background: { residence: "PL", citizenship: "GE", taxCountry: "CY", taxId: "TST-0042", funds: "business", pep: true },
    address: { line1: "1 Test Lane", line2: "Block B", city: "Krakow", region: "Lesser Poland", postcode: "00-042", country: "AT",
      proof: { name: "synthetic-statement.pdf", mediaType: "application/pdf", bytes: 29, read: { holder: "Alex Morgan", address: { line1: "12 Harbour Street, flat 4", line2: "", city: "Tallinn", region: "", postcode: "10111", country: "EE" }, issued: new Date(Date.parse(a.sentAt) - 19 * 864e5).toISOString().slice(0, 10) } } },
  }
  for (const key of Object.keys(want)) r.ok(`application.${key}`, isDeepStrictEqual(a[key], want[key]), JSON.stringify(a[key]))
  r.ok("no other key", isDeepStrictEqual(Object.keys(a).sort(), Object.keys(want).sort()), Object.keys(a).join())
  r.ok("id", /^NB-[0-9A-F]{8}$/.test(a.id), a.id)
  const times = [t0, a.face.consentAt, a.face.checkedAt, a.confirmedAt, a.sentAt, new Date().toISOString()]
  r.ok("times are ISO and in the order they happened", times.every((t, i) => ISO.test(t) && (!i || times[i - 1] <= t)), times.join(" "))
  r.ok("plain data", isDeepStrictEqual(JSON.parse(JSON.stringify(a)), a))
  // The other direction: each row of Check Your Details, rebuilt from the application alone.
  const fromApplication = {
    Document: "Residence Permit, Latvia",
    Number: a.document.number,
    "Face check": a.face.checkedAt ? "Done" : "",
    Name: `${a.personal.firstName} ${a.personal.middleName} ${a.personal.lastName}`,
    Gender: "Not specified (X on the document)",
    "Date of birth": a.personal.dateOfBirth.split("-").reverse().join("/"),
    "Country of residence": "Poland",
    Citizenship: "Georgia",
    "Tax residence and Tax ID": `Cyprus, ${a.background.taxId}`,
    "Main source of funds": "Business income",
    "Politically exposed person": a.background.pep ? "Yes" : "No",
    Address: "1 Test Lane, Block B, Krakow, Lesser Poland, 00-042, Austria",
    "Proof of address": a.address.proof.name,
  }
  r.ok("13 rows on the screen", Object.keys(shown).length === 13, Object.keys(shown).join())
  for (const [row, value] of Object.entries(fromApplication)) r.ok(`row «${row}»`, (shown[row] ?? "").replace(/\s+/g, " ").trim() === value, `${shown[row]} / ${value}`)
  writeFileSync(join(OUT, "application.json"), JSON.stringify(a, null, 2))
})

for (const [country, type, code, two] of [["United Kingdom", "Passport", "passport", false], ["Estonia", "National ID Card", "id-card", true], ["Spain", "Driving Licence", "driving-licence", true]]) {
  await test(`document: ${type}`, async (p) => {
    await register(p, "doc.test@example.com"); await docAndFace(p, country, type, { two }); await autofillDetails(p); await send(p)
    const [a] = await p.sent()
    r.ok(`${type}: type`, a.document.type === code)
    r.ok(`${type}: photos`, a.document.photos.map((x) => x.side).join() === (two ? "front,back" : "front"))
  })
}

/* ---------- Edit ---------- */

await test("Edit: each block cancelled, nothing changes", async (p) => {
  await jump(p, "Summary", "Check Your Details")
  const before = await rows(p)
  for (const [block, title, field] of [["Personal Information", "Personal Information", "firstName"], ["Background Information", "Background Information", "taxId"], ["Residence Address", "Current Residence Address", "city"]]) {
    await p.click(`Edit ${block}`); await p.screen(title); await p.fill(field, "Changed"); await p.click("Back"); await p.screen("Check Your Details")
  }
  await p.click("Edit Identity Document"); await p.screen("Choose Your Document")
  await p.select("doc-country", "Italy"); await p.click("Passport"); await p.click("Continue")
  await p.screen("Scan Photo Page"); await p.click("Back"); await p.screen("Choose Your Document")
  await p.click("Back"); await p.screen("Check Your Details")
  r.ok("cancelled edits: the rows stay", isDeepStrictEqual(before, await rows(p)))
  await send(p)
  const [a] = await p.sent()
  r.ok("cancelled edits: not in the application", a.personal.firstName === "Alex" && a.background.taxId === "TX 4821 0937" && a.address.city === "Tallinn" && a.document.type === "id-card" && a.document.country === "EE")
})

await test("Edit: each block changed", async (p) => {
  await jump(p, "Summary", "Check Your Details"); await confirm(p)
  await p.click("Edit Personal Information"); await p.screen("Personal Information"); await p.fill("firstName", "Robin"); await p.click("Next"); await p.screen("Check Your Details")
  r.ok("an edit asks to confirm again", await p.eval("document.querySelector('main [role=checkbox]').getAttribute('aria-checked') === 'false'"))
  await p.click("Edit Background Information"); await p.screen("Background Information"); await p.fill("taxId", "TST-7777"); await p.click("Done"); await p.screen("Check Your Details")
  await p.click("Edit Residence Address"); await p.screen("Current Residence Address"); await p.fill("city", "Tartu"); await p.click("Done"); await p.screen("Check Your Details")
  await p.click("Edit Identity Document"); await p.screen("Choose Your Document")
  await p.select("doc-country", "Italy"); await p.click("Passport"); await p.click("Continue")
  await scanned(p, false); await p.screen("Check Your Details")
  await send(p)
  const list = await p.sent(), a = list[0]
  r.ok("edits: one application", list.length === 1)
  r.ok("edits: all four in it", a.personal.firstName === "Robin" && a.background.taxId === "TST-7777" && a.address.city === "Tartu" && a.document.type === "passport" && a.document.country === "IT" && a.document.photos.length === 1)
})

await test("face retake cancelled keeps the first consent", async (p) => {
  await register(p, "face.test@example.com")
  await p.click("Start"); await p.screen("Camera Access"); await p.click("Camera"); await p.click("Continue"); await p.screen("Before the Face Check")
  await fill(p); await p.click("Start Face Check"); await p.screen("Verify Your Identity", 15000)
  await p.click("Retake"); await p.screen("Before the Face Check"); await p.click("Start Face Check"); await p.screen("Face Check")
  await p.click("Back"); await p.screen("Before the Face Check"); await p.click("Back"); await p.screen("Verify Your Identity")
  await p.click("Scan"); await p.screen("Choose Your Document"); await fill(p); await p.click("Continue"); await scanned(p, true); await p.screen("Verify Your Identity")
  await p.click("Continue"); await p.click("Continue").catch(() => {}); await p.screen("Personal Data")
  await autofillDetails(p); await send(p)
  const [a] = await p.sent()
  r.ok("consent is not after the check", a.face.consentAt <= a.face.checkedAt)
})

/* ---------- the answer on Home (decision 021), through the panel's «Operator answers» ---------- */

for (const [answer, badge, words, never] of [
  ["Verify", "", "", null],
  ["Ask Again", "Action needed", "We could not see your face clearly.", "Face not clearly visible"],
  ["Reject", "Not verified", "We could not verify your identity.", "Not the document's holder"],
]) {
  await test(`the answer: ${answer}`, async (p) => {
    await jump(p, "Summary", "Check Your Details"); await send(p)
    await p.click("Go to Home"); await p.screen("Hello, Alex")
    r.ok(`${answer}: In review before`, await p.eval("document.querySelector('main [data-slot=badge]').textContent === 'In review'"))
    await p.panel(answer); await sleep(150)
    const home = await p.eval("document.querySelector('main').innerText")
    if (answer === "Verify") {
      // Verified opens the account (decision 023): the card is issued, the status card goes, Add Money works.
      r.ok("Verify: the account opens", await p.eval("!document.querySelector('[aria-label=\"Account status\"]') && /ending \\d{4}/.test(document.querySelector('[data-slot=bank-card]').getAttribute('aria-label')) && !document.querySelector('[data-slot=action-tile][data-tone=add]').disabled"), home)
      r.ok("Verify: the empty activity says what to do", home.includes("Add money from your account at another bank"), home)
    } else r.ok(`${answer}: Home says ${badge}`, (await p.eval("document.querySelector('main [data-slot=badge]').textContent")) === badge && home.includes(words), home)
    if (never) r.ok(`${answer}: the operator's label never reaches the client`, !home.includes(never))
    r.ok(`${answer}: Send Again only when asked`, (await p.eval("[...document.querySelectorAll('main button')].some(b => b.textContent === 'Send Again')")) === (answer === "Ask Again"))
    if (answer === "Ask Again") {
      await p.click("Send Again"); await p.screen("Send Again")
      r.ok("Ask Again: the face and the address to redo, Send Again waits", await p.eval("[...document.querySelectorAll('main section [data-slot=badge]')].map(b => b.textContent).join() === 'Asked again,Asked again' && [...document.querySelectorAll('main button')].find(b => b.textContent === 'Send Again').disabled"))
      r.ok("Ask Again: nothing else can be edited", await p.eval("![...document.querySelectorAll('main button')].some(b => /^Edit (Personal|Background)/.test(b.getAttribute('aria-label') ?? ''))"))
    }
  })
}

/* ---------- the bank after verification (decision 023) ---------- */

const balanceOnCard = (p) => p.eval("document.querySelector('[data-slot=bank-card]').innerText.match(/\\$[\\d,]+\\.\\d\\d/)[0]")
const cents = (money) => Math.round(Number(money.replace(/[^\d.]/g, "")) * 100)

await test("bank: locked until verified", async (p) => {
  await jump(p, "Summary", "Check Your Details"); await send(p)
  await p.click("Go to Home"); await p.screen("Hello, Alex")
  r.ok("locked: every action disabled", await p.eval("[...document.querySelectorAll('[data-slot=action-tile]')].every(b => b.disabled)"))
  r.ok("locked: says why", await p.eval("document.querySelector('main').innerText.includes('Verify your identity to add, send and request money')"))
  r.ok("locked: no card yet, $0.00", (await p.eval("document.querySelector('[data-slot=bank-card]').getAttribute('aria-label')")).includes("not issued yet") && (await balanceOnCard(p)) === "$0.00")
  r.ok("locked: the bar still there, to see the status and log out (032)", await p.eval("Boolean(document.querySelector('nav[aria-label=Main]'))"))
  r.ok("locked: the application's status stands", await p.eval("Boolean(document.querySelector('[aria-label=\"Account status\"]'))"))
})

await test("bank: Add Money by bank transfer, its answers, once", async (p) => {
  await jump(p, "Bank", "Hello, Alex")
  const before = cents(await balanceOnCard(p))
  await p.panel("Error"); await p.click("Add Money"); await p.screen("Add Money")
  r.ok("add: a skeleton while the details load", await p.eval("Boolean(document.querySelector('main [aria-busy=true]'))"))
  await p.text("Your account details did not load")
  await sleep(3500)
  r.ok("add: nothing arrives while the details failed", !(await p.eval("document.body.innerText.includes('arrived')")))
  await p.panel("Success"); await p.click("Try Again"); await p.text("Waiting for your transfer")
  const details = await p.eval("document.querySelector('main dl').innerText")
  r.ok("add: the details, invented: account from 90, routing from 99", /Account number\n90\d\d( \d{4}){2}/.test(details) && /Routing number\n99\d( \d{3}){2}/.test(details) && /Account holder\nAlex Morgan/.test(details), details)
  r.ok("add: each copy icon a 44 px target", await p.eval("[...document.querySelectorAll('main dl button')].filter(b => b.getAttribute('aria-label')?.startsWith('Copy')).every(b => b.getBoundingClientRect().width >= 44 && b.getBoundingClientRect().height >= 44)"))
  await p.click("Copy account number"); await p.until("document.querySelector('[aria-label=\"account number copied\"]')", 3000, "the copy icon turned into a check")
  await p.text("$500.00 arrived", 6000)
  r.ok("add: Done once it arrived", await p.eval("[...document.querySelectorAll('main footer button')].some(b => b.textContent === 'Done')"))
  await sleep(3500)
  r.ok("add: it arrives once per visit", (await p.eval("document.querySelectorAll('main [data-slot=alert]').length")) === 1)
  await p.click("Done"); await p.screen("Hello, Alex")
  r.ok("add: the balance grew by exactly $500.00, once", cents(await balanceOnCard(p)) === before + 500_00, `${before} → ${await balanceOnCard(p)}`)
  r.ok("add: the newest row is the transfer from the other bank", await p.eval("document.querySelector('section[aria-labelledby=history-title] ul:not([aria-label]) [data-slot=list-row]').innerText.includes('Example Bank') && document.querySelector('section[aria-labelledby=history-title] ul:not([aria-label]) [data-slot=list-row]').innerText.includes('+$500.00')"))
})

await test("bank: History, its answers, a failed payment", async (p) => {
  await jump(p, "Bank", "Hello, Alex")
  // 036, 2026-11-30: the small tonal button has its own fill and the action's lavender ink, never the tag's.
  r.ok("history: See All is a small tonal button, not drawn as a tag", await p.eval(`(() => {
    const b = [...document.querySelectorAll('section[aria-labelledby=history-title] button')].find((x) => x.textContent.trim() === 'See All')
    if (!b || !b.closest('[data-density=s]')) return false
    const as = (v) => { const e = document.createElement('span'); e.style.color = v; e.style.backgroundColor = v; b.parentElement.append(e); const c = getComputedStyle(e).color; e.remove(); return c }
    const s = getComputedStyle(b)
    return s.color === as('var(--nb-button-tonal-fg)') && s.color !== as('var(--nb-color-tag-on-fill)') && s.backgroundColor !== as('var(--nb-color-tag-fill)')
  })()`))
  await p.panel("Error"); await p.click("See All"); await p.screen("History")
  r.ok("history: a skeleton while it loads", await p.eval("Boolean(document.querySelector('main [aria-busy=true]'))"))
  await p.text("Your history did not load")
  await p.panel("Success"); await p.click("Try Again")
  await p.until("document.querySelectorAll('main [data-slot=list-row]').length > 10", 4000, "the list")
  r.ok("history: grouped by day, today first", await p.eval("document.querySelector('main section h2').textContent === 'Today'"))
  r.ok("history: a screen with Back, not a tab (032)", await p.eval("Boolean(document.querySelector('main [aria-label=Back]')) && !document.querySelector('nav[aria-label=Main]')"))
  const rows = () => p.eval("document.querySelectorAll('main [data-slot=list-row]').length")
  const all = await rows()
  await p.click("Card"); await sleep(150)
  r.ok("history: the Card filter shows only card payments", (await p.eval("[...document.querySelectorAll('main [data-slot=list-row]')].every(r => r.innerText.includes('Card payment') || r.innerText.includes('Declined'))")) && (await rows()) < all)
  await p.click("All"); await sleep(150)
  await p.click("Lumen Books, Declined: your card is frozen, −$23.50, failed"); await p.screen("Card Payment")
  r.ok("details: why it failed", await p.eval("document.querySelector('main').innerText.includes('Your card is frozen.') && document.querySelector('main [data-slot=badge]').textContent === 'Failed'"))
  await p.click("Back"); await p.screen("History")
  await p.click("Back"); await p.screen("Hello, Alex")
})

// Decision 036: a fixed screen (only the content scrolls, the bar always at the bottom), one radius and glass for
// every block, generated faces for people and letters for shops.
await test("bank: a fixed screen, glass blocks, faces", async (p) => {
  await jump(p, "Bank", "Hello, Alex")
  const pageStill = () => p.eval("document.scrollingElement.scrollHeight <= innerHeight + 1")
  const barAtBottom = () => p.eval("Math.abs(document.querySelector('nav[aria-label=Main]').getBoundingClientRect().bottom - innerHeight) <= 1")
  r.ok("fixed: the page itself does not scroll", await pageStill())
  r.ok("fixed: the bar at the bottom of the screen", await barAtBottom())
  await p.click("Profile"); await p.screen("Profile")
  const scroller = "document.querySelector('main > [class*=overflow-y-auto]')"
  r.ok("fixed: Profile is longer than the screen, its content scrolls", await p.eval(`${scroller}.scrollHeight > ${scroller}.clientHeight`))
  await p.eval(`${scroller}.scrollTo(0, 1e6)`); await sleep(50)
  r.ok("fixed: scrolled to its end, the bar still at the bottom, the page still", (await barAtBottom()) && (await pageStill()))
  r.ok("fixed: Log Out above the bar, not under it", await p.eval("[...document.querySelectorAll('main button')].find(b => b.textContent === 'Log Out').getBoundingClientRect().bottom <= document.querySelector('nav[aria-label=Main]').getBoundingClientRect().top"))
  await p.click("Home"); await p.screen("Hello, Alex")
  const looks = await p.eval(`(() => {
    const blocks = [...document.querySelectorAll('main section[aria-labelledby=history-title], main [data-slot=bank-card]')].map(e => getComputedStyle(e))
    const history = getComputedStyle(document.querySelector('section[aria-labelledby=history-title]'))
    // Between a glass block and the lines nothing may start a backdrop root (a mask, a filter, opacity, a clip, a
    // blend, another backdrop): the blur would see only what is inside it, and the lines show through sharp.
    const roots = []
    for (let e = document.querySelector('section[aria-labelledby=history-title]').parentElement; e && !e.contains(document.querySelector('[data-lines]')); e = e.parentElement) {
      const s = getComputedStyle(e)
      if (s.maskImage !== 'none' || s.filter !== 'none' || Number(s.opacity) < 1 || s.clipPath !== 'none' || s.mixBlendMode !== 'normal' || s.backdropFilter !== 'none' || /opacity|filter|mask/.test(s.willChange)) roots.push(e.className.toString().slice(0, 60))
    }
    return { radii: blocks.map(s => s.borderTopLeftRadius).join(), blur: history.backdropFilter, fill: history.backgroundColor, roots }
  })()`)
  r.ok("glass: the bank card and the blocks share one radius", looks.radii === "16px,16px", looks.radii)
  r.ok("glass: the block blurs what is behind it", looks.blur === "blur(64px)", looks.blur)
  r.ok("glass: no backdrop root between the block and the lines", looks.roots.length === 0, looks.roots.join(" | "))
  r.ok("glass: its fill lets the lines through (not opaque)", /\/ 0\.8\)|, 0\.8\)/.test(looks.fill), looks.fill)
  const marks = await p.eval("[...document.querySelectorAll('section[aria-labelledby=history-title] [data-slot=list-row]')].map(r => r.querySelector('.truncate.text-base').textContent + ':' + (r.querySelector('[data-slot=avatar]').hasAttribute('data-face') ? 'face' : r.querySelector('[data-slot=avatar]').textContent))")
  // About half the contacts set a picture (036, the owner: «not everyone has one»): Sam does, Mateo has initials.
  r.ok("faces: some people a face, some their initials, a shop its letters", marks.some((m) => m === "Sam Okafor:face") && marks.some((m) => m === "Mateo Lindqvist:ML") && marks.some((m) => m === "Nightjar Coffee:NC"), marks.join())
  r.ok("faces: two people, two faces", await p.eval("(s => s.size >= 2)(new Set([...document.querySelectorAll('[data-slot=avatar][data-face] svg')].map(s => s.innerHTML.replace(/face[^\"#)]*/g, ''))))"))
  // The client starts without a picture and chooses one in Profile (036).
  const own = () => p.eval("document.querySelector('main [data-slot=avatar]').hasAttribute('data-face')")
  r.ok("own picture: none at first, the initial", !(await own()) && (await p.eval("document.querySelector('main [data-slot=avatar]').textContent")) === "A")
  await p.click("Profile"); await p.screen("Profile")
  await p.click("Add Photo"); await p.text("Choose a Photo")
  r.ok("own picture: six faces to choose from", (await p.eval("document.querySelectorAll('[role=group][aria-label=Faces] button [data-face]').length")) === 6)
  await p.click("Face 2"); await p.until("!document.querySelector('[data-slot=sheet-popup], [role=dialog]')", 3000, "the sheet closed")
  r.ok("own picture: chosen, in Profile and on Home", (await own()) && (await p.eval("Boolean(document.querySelector('main button[aria-label=\"Change Photo\"]'))")))
  await p.click("Home"); await p.screen("Hello, Alex")
  r.ok("own picture: the greeting shows it", await own())
  await p.click("Profile"); await p.screen("Profile")
  await p.click("Change Photo"); await p.text("Choose a Photo")
  await p.click("Remove Photo"); await p.until("!document.querySelector('[role=dialog]')", 3000, "the sheet closed")
  r.ok("own picture: removed, the initials again", !(await own()))
})

await test("bank: Request, paid by the contact once, cancel", async (p) => {
  await jump(p, "Bank", "Hello, Alex")
  const before = cents(await balanceOnCard(p))
  r.ok("home: the verbs are Add Money, Send, Request (032)", await p.eval("[...document.querySelectorAll('[data-slot=action-tile]')].map(b => b.textContent).join() === 'Add Money,Send,Request'"))
  r.ok("home: the bar holds Home, Card, Spending, Profile", await p.eval("[...document.querySelectorAll('nav[aria-label=Main] button')].map(b => b.getAttribute('aria-label')).join() === 'Home,Card,Spending,Profile'"))
  r.ok("home: a request waiting from the examples", await p.eval("document.querySelector('[aria-label=\"Requests waiting\"]').innerText.includes('Sam Okafor')"))
  await p.click("Request"); await p.screen("Request From")
  await p.click("Skip for Now"); await p.click("Request from Jordan Rivers"); await p.screen("Request Money")
  await fill(p); await sleep(80); await p.click("Request"); await p.text("Request $25.00 from Jordan Rivers?")
  await p.panel("Error"); await p.click("Request $25.00"); await p.text("We could not send the request")
  await p.panel("Success"); await p.click("Try Again"); await p.screen("Request Sent")
  await p.click("Done"); await p.screen("Hello, Alex")
  r.ok("request: waits, the balance unchanged", (await p.eval("document.querySelector('[aria-label=\"Requests waiting\"]').innerText.includes('Jordan Rivers')")) && cents(await balanceOnCard(p)) === before)
  await p.click("Cancel the request to Sam Okafor"); await sleep(150)
  r.ok("request: cancelled, gone", !(await p.eval("document.querySelector('[aria-label=\"Requests waiting\"]')?.innerText.includes('Sam Okafor') ?? false")))
  await p.until("!document.querySelector('[aria-label=\"Requests waiting\"]')?.innerText.includes('Jordan')", 8000, "Jordan pays")
  r.ok("request: paid once, the money arrived", cents(await balanceOnCard(p)) === before + 25_00, `${before} → ${await balanceOnCard(p)}`)
  r.ok("request: the client is told", await p.eval("[...document.querySelectorAll('[data-slot=toast]')].some(t => t.innerText.includes('Jordan Rivers paid your request'))"))
  // Asked to pay (033): Priya's request from the examples.
  await p.click("Pay Priya Raman"); await p.text("Pay $12.40 to Priya Raman?")
  await p.click("Pay $12.40"); await p.until("!document.querySelector('[data-slot=sheet]')", 5000, "paid")
  r.ok("asked to pay: paid once, gone from the requests", cents(await balanceOnCard(p)) === before + 25_00 - 12_40 && !(await p.eval("Boolean(document.querySelector('[aria-label=\"Requests waiting\"]'))")))
})

await test("bank: Spending, by kind, by month", async (p) => {
  await jump(p, "Bank", "Hello, Alex")
  await p.click("Spending"); await p.screen("Spending")
  const sums = await p.eval("(() => { const money = (t) => Math.round(Number(t.replace(/[^\\d.]/g, '')) * 100); const total = money(document.querySelector('main .text-3xl').textContent); const lines = [...document.querySelectorAll('section[aria-labelledby=by-kind] li')].map(li => money(li.querySelector('.tabular-nums').textContent)); return { total, sum: lines.reduce((a, b) => a + b, 0), n: lines.length } })()")
  r.ok("spending: the total is the kinds' sum", sums.n > 0 && sums.total === sums.sum, JSON.stringify(sums))
  // 2026-11-30: the month without this year; a kind with money never reads «0%» and its bar is never empty.
  r.ok("spending: this month's title without the year", await p.eval("!new RegExp('Spent in \\\\w+ ' + new Date().getUTCFullYear()).test(document.querySelector('main').innerText)"))
  r.ok("spending: no kind with money reads 0% or shows an empty bar", await p.eval("[...document.querySelectorAll('section[aria-labelledby=by-kind] li')].every(li => !li.innerText.includes('\\n0% ·') && Number(li.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow') ?? 1) > 0)"))
  const before = await p.eval("document.querySelector('main .text-3xl').textContent")
  // The examples count back 30 days from today, so whether they cross a month depends on the day of the run (on
  // 30 November all of them fall in November): the switch shows only when there are two months (2026-11-30).
  const months = await p.eval("[...document.querySelectorAll('main [aria-label=Month] button')].map(b => b.textContent.trim())")
  if (months.length > 1) {
    await p.click(months[1]); await sleep(150)
    r.ok("spending: another month, another total", (await p.eval(`document.querySelector('main').innerText.includes('Spent in ${months[1]}')`)) && (await p.eval("document.querySelector('main .text-3xl').textContent")) !== before, months.join())
  } else {
    r.ok("spending: one month, no switch, its name in the title", await p.eval("!document.querySelector('main [aria-label=Month]') && document.querySelector('main').innerText.includes('Spent in ' + new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date()))"))
  }
})

await test("bank: Profile, the card on Home, the eye, log out", async (p) => {
  await jump(p, "Bank", "Hello, Alex")
  // 2026-11-30: the eye is a 44 px target with a label that says what it hides; dates of this year without the year;
  // a request's note on up to two lines, the amount over its button; the lines clipped to the content.
  r.ok("eye: a 44 px target, named for every amount", await p.eval("(b => b && b.getBoundingClientRect().width >= 44 && b.getBoundingClientRect().height >= 44)([...document.querySelectorAll('[data-slot=bank-card] button')].find(b => b.getAttribute('aria-label') === 'Hide amounts'))"))
  r.ok("history: no year on this year's dates", await p.eval(`!new RegExp('\\\\b' + new Date().getFullYear() + '\\\\b').test(document.querySelector('section[aria-labelledby=history-title]').innerText)`))
  r.ok("requests: the note is not cut on one line", await p.eval("[...document.querySelectorAll('[aria-label=\"Requests waiting\"] [data-slot=list-row] .line-clamp-2')].every(d => d.scrollHeight <= d.clientHeight + 1)"))
  r.ok("lines: clipped above the bottom bar", await p.eval("(l => l && l.getBoundingClientRect().bottom <= document.querySelector('[data-slot=bottom-nav]').getBoundingClientRect().top + 1)(document.querySelector('[data-lines]'))"))
  await p.click("Hide amounts"); await sleep(100)
  r.ok("eye: the balance and the amounts hidden", await p.eval("document.querySelector('[data-slot=bank-card]').innerText.includes('••••••') && !/\\$\\d/.test(document.querySelector('section[aria-labelledby=history-title]').innerText)"))
  await p.click("Show amounts"); await p.click("Open your card"); await p.screen("Card")
  await p.click("Profile"); await p.screen("Profile")
  const text = await p.eval("document.querySelector('main').innerText")
  r.ok("profile: verified, the details, the limits", text.includes("Verified") && /Account number\n90\d\d/.test(text) && text.includes("Per transfer\n$5,000.00") && text.includes("Left to send today"), text)
  // 2026-11-30: the camera badge is clear of the initials.
  r.ok("profile: the camera badge does not cover the initials", await p.eval("(b => { const a = b.querySelector('[data-slot=avatar]'); const t = document.createRange(); t.selectNodeContents(a); const x = t.getBoundingClientRect(), c = b.querySelector('span[aria-hidden]:not([data-slot])').getBoundingClientRect(); return x.width > 0 && (c.left >= x.right || c.top >= x.bottom) })(document.querySelector('[data-slot=avatar-button]'))"))
  await p.click("Link Phone"); await p.screen("Link Your Phone")
  await fill(p); await p.click("Continue"); await p.screen("Enter the Code")
  await fill(p); await p.click("Verify"); await p.screen("Phone Number Linked")
  await p.click("Done"); await p.screen("Profile")
  r.ok("profile: the phone linked from here", await p.eval("document.querySelector('section[aria-labelledby=phone-title]').innerText.includes('+1 202 555 0177')"))
  // 2026-11-30: once linked, the block changes the number through the same screens; never to the same number.
  r.ok("profile: Change Phone instead of Link Phone", await p.eval("(b => b.includes('Change Phone') && !b.includes('Link Phone'))([...document.querySelectorAll('main button')].map(x => x.textContent.trim()))"))
  await p.click("Change Phone"); await p.screen("Change Your Phone")
  await p.fill("phone", "2025550177"); await p.click("Continue")
  await p.text("This is the number linked now."); r.ok("change phone: the same number refused", await p.eval("!document.body.innerText.includes('Enter the Code')"))
  await fill(p); await p.click("Continue"); await p.screen("Enter the Code")
  await fill(p); await p.click("Verify"); await p.screen("Phone Number Changed")
  await p.click("Done"); await p.screen("Profile")
  r.ok("profile: the new number", await p.eval("(t => t.includes('+1 202 555 0143') && !t.includes('0177'))(document.querySelector('section[aria-labelledby=phone-title]').innerText)"))
  await p.click("Log Out"); await p.until("document.body.innerText.includes('Create Account')", 4000, "Welcome")
})

await test("bank: Send, phone linking, every answer, once", async (p) => {
  await jump(p, "Bank", "Hello, Alex")
  const before = cents(await balanceOnCard(p))
  await p.click("Send"); await p.screen("Choose Recipient")
  await p.text("Find Friends Faster"); await p.click("Link My Phone Number"); await p.screen("Link Your Phone")
  await fill(p); await p.click("Continue"); await p.screen("Enter the Code")
  await fill(p); await p.click("Verify"); await p.screen("Phone Number Linked")
  await p.click("See My Contacts"); await p.screen("Choose Recipient")
  r.ok("send: Find friends is offered once", await p.eval("!document.querySelector('[data-slot=sheet]')"))
  // 2026-11-30: Recents say what was last sent and when, never money in; a card-only customer has a card glyph; a
  // long name may take two lines.
  const recents = await p.eval("document.querySelector('section[aria-label=Recents]').innerText")
  r.ok("send: Recents never show money in", !recents.includes("+$") && /Last sent \$[\d,.]+ · /.test(recents), recents)
  r.ok("send: a card-only customer has a card glyph, not a dot", await p.eval("[...document.querySelectorAll('section[aria-label=Recents] [data-slot=list-row]')].filter(r => r.innerText.includes('•••• ')).every(r => r.querySelector('[data-slot=avatar] svg') && !r.querySelector('[data-slot=avatar]').textContent.includes('•'))"))
  r.ok("send: a long name is not cut on one line", await p.eval("[...document.querySelectorAll('main [data-slot=list-row] .line-clamp-2')].some(t => t.textContent.startsWith('Alexandria') && t.scrollHeight <= t.clientHeight + 1)"))
  await p.fill("recipient", "#$%"); await p.text("Use letters, digits and spaces")
  await p.fill("recipient", "Zebedee"); await p.text("Nobody found")
  await p.fill("recipient", "4821"); await p.until("!document.body.innerText.includes('Nobody found')", 3000, "the search")
  r.ok("send: found by the card's last 4", await p.eval("[...document.querySelectorAll('main [data-slot=list-row] button')].map(b => b.getAttribute('aria-label')).filter(l => l.startsWith('Send to')).join() === 'Send to •••• 4821'"))
  await p.fill("recipient", "jord"); await p.click("Send to Jordan Rivers"); await p.screen("Send Money")
  await p.fill("amount", "6000"); await sleep(80)
  r.ok("send: over one transfer's limit, in the model's words", await p.eval("document.querySelector('main [role=alert]')?.textContent === 'One transfer is at most $5,000.00.'"))
  await p.fill("amount", "99999"); await sleep(80)
  r.ok("send: over the balance", await p.eval("document.querySelector('main [role=alert]')?.textContent.startsWith('You have $')"))
  await fill(p); await sleep(80)
  await p.panel("Error"); await p.click("Send"); await p.text("Send $200.00 to Jordan Rivers?")
  await p.click("Send $200.00"); await p.text("Nothing left your account")
  await p.panel("No response"); await p.click("Try Again"); await p.text("it will not be sent twice", 6000)
  await p.panel("Success"); await p.click("Try Again"); await p.screen("Transfer Successful")
  await p.click("Done"); await p.screen("Hello, Alex")
  r.ok("send: the balance fell by exactly $200.00, once", cents(await balanceOnCard(p)) === before - 200_00, `${before} → ${await balanceOnCard(p)}`)
  r.ok("send: the newest row is the transfer with its comment", await p.eval("document.querySelector('section[aria-labelledby=history-title] ul:not([aria-label]) [data-slot=list-row]').innerText.includes('Jordan Rivers') && document.querySelector('section[aria-labelledby=history-title] ul:not([aria-label]) [data-slot=list-row]').innerText.includes('Thanks!')"))
})

await test("bank: the card, details, freeze, limit", async (p) => {
  await jump(p, "Bank", "Hello, Alex")
  await p.click("Card"); await p.screen("Card")
  // 2026-11-30: the details are on the card itself, no block of them: the number in full with Copy, the expiry, CVV.
  // innerText also reads the screen reader's «Expires» after «EX», and breaks the line before the CVV's own element.
  r.ok("card: the full number on the card, never a real card's (9…); the expiry; no details block", await p.eval("/9\\d{3}( \\d{4}){3}/.test(document.querySelector('[data-slot=bank-card]').innerText) && /EX\\s*(Expires\\s*)?\\d\\d\\/\\d\\d/.test(document.querySelector('[data-slot=bank-card]').innerText) && !document.getElementById('details-title') && !document.querySelector('main dl')"))
  r.ok("card: Copy and CVV with 44 px targets", await p.eval("['Copy card number', 'Show CVV'].every(n => (b => b && b.getBoundingClientRect().width >= 44 && b.getBoundingClientRect().height >= 44)(document.querySelector(`[data-slot=bank-card] button[aria-label=\"${n}\"]`)))"))
  await p.click("Copy card number"); await sleep(100)
  r.ok("card: copied, then the icon again", await p.eval("Boolean(document.querySelector('[data-slot=bank-card] button[aria-label=\"Card number copied\"]'))"))
  await p.until("document.querySelector('[data-slot=bank-card] button[aria-label=\"Copy card number\"]')", 3000, "the copy icon back")
  await p.panel("Error"); await p.click("Show CVV"); await p.text("Nothing has changed")
  await p.panel("Success"); await p.click("Show CVV"); await p.until("document.querySelector('[data-slot=bank-card] button[aria-pressed=true]')", 4000, "the CVV")
  r.ok("card: the CVV on the card", await p.eval("/CVV\\s*\\d{3}/.test(document.querySelector('[data-slot=bank-card] button[aria-pressed=true]').innerText)"))
  await p.click("Hide amounts"); await sleep(100)
  r.ok("card: the eye hides the balance, not the number", await p.eval("(t => t.includes('••••••') && /9\\d{3}( \\d{4}){3}/.test(t))(document.querySelector('[data-slot=bank-card]').innerText)"))
  await p.click("Show amounts")
  await p.click("Freeze card"); await sleep(1300)
  r.ok("card: frozen, said in words", (await p.eval("document.querySelector('[data-slot=bank-card]').getAttribute('aria-label')")).endsWith("frozen") && await p.eval("document.querySelector('[data-slot=bank-card]').innerText.includes('Frozen')"))
  await p.click("Change Limit"); await p.text("Monthly Limit")
  await p.fill("limit", "150.5"); await sleep(80)
  r.ok("card: a limit in cents is refused", await p.eval("document.querySelector('[data-slot=sheet] [role=alert]')?.textContent.startsWith('Choose whole dollars')"))
  await p.fill("limit", "500"); await p.click("Save Limit"); await p.until("!document.querySelector('[data-slot=sheet]')", 4000, "sheet closed")
  r.ok("card: the new limit", await p.eval("document.querySelector('main').innerText.includes('of $500.00 spent this month')"))
})

/* ---------- Submit: answers, Back, repeats ---------- */

for (const [answer, message] of [["Error", "We could not send your details"], ["No response", "We could not reach"]]) {
  await test(`Submit: ${answer}, then again`, async (p) => {
    await jump(p, "Summary", "Check Your Details"); await confirm(p); await p.panel(answer)
    for (let i = 0; i < 2; i++) { await p.click("Submit"); await sleep(120); await p.text(message) }
    r.ok(`${answer}: no application`, (await p.sent()).length === 0)
    await p.panel("Success"); await p.click("Submit"); await p.screen("Nice Job!")
    r.ok(`${answer}: one after trying again`, (await p.sent()).length === 1)
  })
}

await test("Submit, then Back", async (p) => {
  await jump(p, "Summary", "Check Your Details"); await confirm(p)
  await p.click("Submit"); await p.click("Back"); await p.screen("Personal Data"); await sleep(1300)
  r.ok("Back: still on Personal Data", (await p.title()) === "Personal Data")
  r.ok("Back: no application", (await p.sent()).length === 0)
  await p.click("Continue"); await p.screen("Check Your Details"); await send(p)
  r.ok("Back, again: one", (await p.sent()).length === 1)
})

await test("Submit, then Edit", async (p) => {
  await jump(p, "Summary", "Check Your Details"); await confirm(p)
  await p.click("Submit"); await p.click("Edit Personal Information"); await p.screen("Personal Information"); await sleep(1300)
  r.ok("Edit: stays in the form, nothing sent", (await p.title()) === "Personal Information" && (await p.sent()).length === 0)
  await p.fill("firstName", "Robin"); await p.click("Next"); await p.screen("Check Your Details"); await send(p)
  const list = await p.sent()
  r.ok("Edit: one, with the edit", list.length === 1 && list[0].personal.firstName === "Robin")
})

await test("Submit, then Back, then Later", async (p) => {
  await jump(p, "Summary", "Check Your Details"); await confirm(p)
  await p.click("Submit"); await p.click("Back"); await p.screen("Personal Data"); await p.click("Later"); await p.screen("Hello, Alex"); await sleep(1300)
  r.ok("Later: not verified, nothing sent", (await p.sent()).length === 0 && (await p.eval("document.body.innerText.includes('Not verified')")))
})

await test("Submit, then Jump", async (p) => {
  await jump(p, "Summary", "Check Your Details"); await confirm(p)
  await p.click("Submit"); await jump(p, "Personal Data", "Personal Data"); await sleep(1300)
  r.ok("Jump: nothing sent", (await p.sent()).length === 0 && (await p.title()) === "Personal Data")
})

await test("Submit: the switch moves while sending", async (p) => {
  await jump(p, "Summary", "Check Your Details"); await confirm(p)
  await p.click("Submit"); await p.panel("Error"); await p.screen("Nice Job!")
  r.ok("the answer is the one at the click", (await p.sent()).length === 1)
})

for (const how of ["double click", "five clicks", "Enter held", "Space twice", "two clicks in one task"]) {
  await test(`Submit: ${how}`, async (p) => {
    await jump(p, "Summary", "Check Your Details"); await confirm(p)
    const at = await p.find("Submit"); await sleep(60)
    if (how === "double click") { await p.mouse(at.x, at.y, 1); await p.mouse(at.x, at.y, 2) }
    if (how === "five clicks") for (let i = 1; i <= 5; i++) await p.mouse(at.x, at.y, i)
    const submit = "[...document.querySelectorAll('main button')].find(b => b.textContent === 'Submit')"
    if (how === "two clicks in one task") await p.eval(`(() => { const b = ${submit}; b.click(); b.click() })()`)
    else if (how !== "double click" && how !== "five clicks") {
      await p.eval(`${submit}.focus(); true`)
      if (how === "Enter held") { await p.key("Enter", { hold: true }); for (let i = 0; i < 5; i++) await p.key("Enter", { repeat: true, hold: true }) }
      else { await p.key(" "); await p.key(" ") }
    }
    await p.screen("Nice Job!"); await sleep(1300)
    r.ok(`${how}: exactly one`, (await p.sent()).length === 1, String((await p.sent()).length))
  })
}

await test("after sending", async (p) => {
  await jump(p, "Summary", "Check Your Details"); await send(p)
  r.ok("no Back from Nice Job", await p.eval("!document.querySelector('main button[aria-label=Back]')"))
  await p.click("Go to Home"); await p.screen("Hello, Alex")
  r.ok("Home: In review, no way to send again", await p.eval("document.querySelector('main').innerText.includes('In review') && !document.querySelector('main').innerText.includes('Continue Verification')"))
  await jump(p, "Summary", "Check Your Details")
  r.ok("Jump alone sends nothing", (await p.sent()).length === 1)
  await send(p)
  const [one, two] = await p.sent()
  r.ok("Jump starts another client: another id", one.id !== two.id)
})

/* ---------- whose e-mail ---------- */

await test("e-mail: Later and Continue, twice", async (p) => {
  await register(p, "later.test@example.com")
  await p.click("Later"); await p.screen("Hello"); await p.click("Continue Verification"); await p.screen("Verify Your Identity")
  await docAndFace(p, "Germany", "National ID Card")
  await p.click("Later"); await p.screen("Hello"); await p.click("Continue Verification"); await p.screen("Personal Data")
  await autofillDetails(p); await send(p)
  const list = await p.sent()
  r.ok("Later: one, the registered e-mail", list.length === 1 && list[0].email === "later.test@example.com")
})

await test("e-mail: Back from verification and in again", async (p) => {
  await register(p, "back.test@example.com")
  await p.click("Back"); await p.screen("Congratulations!"); await p.click("Verify Identity"); await p.screen("Verify Your Identity")
  await docAndFace(p, "France", "Passport", { two: false }); await autofillDetails(p); await send(p)
  r.ok("Back: the registered e-mail", (await p.sent())[0].email === "back.test@example.com")
})

await test("e-mail: changed before verifying", async (p) => {
  await p.click("Create Account"); await p.screen("Create Your Account"); await fill(p); await p.click("Continue"); await p.screen("Verify Your Email")
  await p.click("Back"); await p.screen("Create Your Account"); await p.click("Back"); await sleep(300)
  await register(p, "second.address@example.com")
  await docAndFace(p, "Poland", "Passport", { two: false }); await autofillDetails(p); await send(p)
  r.ok("the verified e-mail, not the first", (await p.sent())[0].email === "second.address@example.com")
})

for (const how of ["password", "Face ID", "Face ID over typed text"]) {
  await test(`log in: ${how}`, async (p) => {
    await p.click("Already Have an Account"); await p.screen("Welcome Back!")
    if (how !== "Face ID") { await p.fill("login-email", how === "password" ? "returning@example.com" : "half-typed"); await p.fill("login-password", "Test-pass9!") }
    await p.click(how === "password" ? "Log In" : "Face ID"); await p.screen("Verify Your Identity")
    await p.click("Back"); await p.screen("Hello"); await p.click("Continue Verification"); await p.screen("Verify Your Identity")
    await docAndFace(p, "Italy", "Passport", { two: false }); await autofillDetails(p); await send(p)
    r.ok(`${how}: the account's e-mail`, (await p.sent())[0].email === (how === "password" ? "returning@example.com" : "alex.morgan@example.com"))
  })
}

await test("e-mail: Jump, then register another", async (p) => {
  await jump(p, "Summary", "Check Your Details")
  await p.panel("Welcome"); await sleep(400)
  await register(p, "fresh.client@example.com")
  await docAndFace(p, "Estonia", "National ID Card"); await autofillDetails(p); await send(p)
  r.ok("after Jump: the new e-mail", (await p.sent())[0].email === "fresh.client@example.com")
})

for (const [to, title] of [["Verification", "Verify Your Identity"], ["Personal Data", "Personal Data"]]) {
  await test(`Jump: ${to}`, async (p) => {
    await jump(p, to, title)
    if (to === "Verification") await docAndFace(p, "Estonia", "National ID Card")
    await autofillDetails(p); await send(p)
    r.ok(`${to}: Alex's e-mail`, (await p.sent())[0].email === "alex.morgan@example.com")
  })
}

/* ---------- an answer for a screen that was left ---------- */

const LEFT = {
  "Create account": async (p) => { await p.click("Create Account"); await fill(p); await p.click("Continue") },
  "Verify e-mail": async (p) => { await p.click("Create Account"); await fill(p); await p.click("Continue"); await p.screen("Verify Your Email"); await fill(p); await p.click("Verify") },
  "Log in": async (p) => { await p.click("Already Have an Account"); await fill(p); await p.click("Log In") },
  "Face ID": async (p) => { await p.click("Already Have an Account"); await p.click("Face ID") },
}
for (const [name, act] of Object.entries(LEFT)) {
  await test(`left while waiting: ${name}`, async (p) => {
    await act(p); await p.click("Back"); await sleep(120)
    const where = await p.title()
    await sleep(1300)
    r.ok(`${name}: stays where Back led`, (await p.title()) === where, `${where} → ${await p.title()}`)
  })
}

/* ---------- every place where the server answers ---------- */

const PLACES = [
  ["Create account", async (p) => { await p.click("Create Account"); await p.screen("Create Your Account"); await fill(p) }, "Continue", "already exists", "Verify Your Email"],
  ["Verify e-mail", async (p) => { await p.click("Create Account"); await fill(p); await p.click("Continue"); await p.screen("Verify Your Email"); await fill(p) }, "Verify", "2 attempts left", "Congratulations!"],
  ["Log in", async (p) => { await p.click("Already Have an Account"); await fill(p) }, "Log In", "Wrong email or password", "Verify Your Identity"],
  ["Face ID", async (p) => { await p.click("Already Have an Account"); await p.screen("Welcome Back!") }, "Face ID", "did not recognise you", "Verify Your Identity"],
]
for (const [name, act, button, errorText, title] of PLACES) {
  for (const answer of ["Success", "Error", "No response"]) {
    await test(`${name}: ${answer}`, async (p) => {
      await act(p); await p.panel(answer); await p.click(button)
      if (answer === "Success") await p.screen(title)
      else await p.text(answer === "Error" ? errorText : "could not reach")
      r.ok(`${name} ${answer}: no application`, (await p.sent()).length === 0)
      if (answer !== "Success") {
        await p.panel("Success")
        if (name === "Verify e-mail" && answer === "Error") await fill(p)
        await p.click(button); await p.screen(title)
      }
    })
  }
}
for (const answer of ["Success", "Error", "No response"]) {
  await test(`camera: ${answer}`, async (p) => {
    await jump(p, "Verification", "Verify Your Identity")
    await p.click("Scan"); await fill(p); await p.click("Continue"); await p.screen("Camera Access")
    await p.panel(answer); await p.click("Camera")
    if (answer === "Error") { await p.text("How to Allow the Camera"); await p.key("Escape"); await p.until("!document.querySelector('[data-slot=dialog]')") }
    else if (answer === "No response") await p.text("The camera did not answer")
    else await p.find("Continue")
    r.ok(`camera ${answer}: no application`, (await p.sent()).length === 0)
  })
  await test(`photo: ${answer}`, async (p) => {
    await jump(p, "Summary", "Check Your Details")
    await p.click("Edit Identity Document"); await p.select("doc-country", "Latvia"); await p.click("Passport"); await p.click("Continue")
    await p.screen("Scan Photo Page"); await p.panel(answer).catch(async () => { await p.screen("Check the Photo") })
    await p.screen("Check the Photo")
    if (answer === "Success") await p.find("Use Photo")
    else await p.text(answer === "Error" ? "Not sharp enough" : "could not reach")
    r.ok(`photo ${answer}: no application`, (await p.sent()).length === 0)
  }, { w: 1280, h: 1060 })
  await test(`face: ${answer}`, async (p) => {
    await jump(p, "Verification", "Verify Your Identity")
    await p.click("Start"); await p.click("Camera"); await p.click("Continue"); await p.screen("Before the Face Check"); await fill(p)
    await p.panel(answer); await p.click("Start Face Check")
    if (answer === "Success") await p.screen("Verify Your Identity", 15000)
    else await p.text(answer === "Error" ? "Face not recognised" : "No connection", 15000)
    r.ok(`face ${answer}: no application`, (await p.sent()).length === 0)
  })
}

/* ---------- keyboard alone, with motion ---------- */

const STOP = `(() => {
  const e = document.activeElement
  if (!e || e === document.body) return null
  const by = e.getAttribute('aria-labelledby')
  const s = getComputedStyle(e)
  const box = e.closest('[data-slot=input],[data-slot=select-trigger],[data-slot=code-cell]') || (e.type === 'file' ? e.parentElement : null)
  const drawn = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0
  const r = e.getBoundingClientRect()
  let covered = false
  if (r.width > 2 && e.tagName !== 'H1') {
    const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
    covered = !at || !(e === at || e.contains(at) || at.closest('label') || (box && box.contains(at)))
  }
  const name = [e.id, e.getAttribute('aria-label'), by && by.split(' ').map(i => document.getElementById(i)?.textContent ?? '').join(' '), e.querySelector('.font-semibold')?.textContent, e.textContent]
  if (e.dataset.slot === 'code-cell' && e === document.querySelector('[data-slot=code-cell]')) name.push('first code cell')
  return { names: name.filter(Boolean).map(x => x.trim()), shown: e.tagName === 'H1' || drawn || Boolean(box), covered, tag: e.tagName + (e.id ? '#' + e.id : '') }
})()`

for (const [w, h] of [[320, 568], [375, 667], [390, 844]]) {
  await test(`keyboard alone at ${w}`, async (p) => {
    let stops = 0, hidden = [], bare = [], wide = []
    const to = async (name) => {
      for (let i = 0; i < 70; i++) {
        await p.key("Tab"); await sleep(25)
        const s = await p.eval(STOP)
        if (!s) continue
        stops++
        if (!s.shown) bare.push(s.tag + s.names[0])
        if (s.names.includes(name)) {
          await sleep(120)
          const settled = await p.eval(STOP)
          if (settled.covered) hidden.push(name)
          return
        }
      }
      throw new Error(`Tab never reached «${name}» on ${await p.title()}`)
    }
    const press = async (name, key = "Enter") => {
      await p.until(`[...document.querySelectorAll('main button')].some(b => !b.disabled && (b.textContent.trim() === ${JSON.stringify(name)} || b.getAttribute('aria-label') === ${JSON.stringify(name)})) || ${key === " "}`)
      await to(name); await p.key(key)
    }
    const arrive = async (title, t) => {
      await p.screen(title, t); await sleep(500)
      if (await p.eval("document.documentElement.scrollWidth > innerWidth")) wide.push(title)
    }
    const choose = async (id, option) => {
      await to(id); await p.key("Enter"); await p.until("[...document.querySelectorAll('[data-slot=select-popup]')].some(e => e.getClientRects().length)"); await sleep(160)
      for (let i = 0; i < 25; i++) {
        if ((await p.eval("document.activeElement.textContent.trim()")) === option) break
        await p.key("ArrowDown"); await sleep(40)
      }
      await p.key("Enter"); await p.until("![...document.querySelectorAll('[data-slot=select-popup]')].some(e => e.getClientRects().length)"); await sleep(120)
    }
    await sleep(700)
    await press("Create Account"); await arrive("Create Your Account")
    await to("email"); await p.type("keys.only@example.com")
    await to("password"); await p.type("Test-pass9!")
    await to("I agree to the Terms of Use and have read the Privacy Policy").catch(async () => { throw new Error("terms") })
    await p.key(" "); await press("Continue"); await arrive("Verify Your Email")
    await to("first code cell")
    await p.type("123456"); await press("Verify"); await arrive("Congratulations!")
    await press("Verify Identity"); await arrive("Verify Your Identity")
    await press("Scan"); await arrive("Choose Your Document")
    await choose("doc-country", "Estonia")
    await to("Passport"); await p.key("ArrowDown"); await sleep(120)
    await press("Continue"); await arrive("Camera Access")
    await to("Camera"); await p.key(" "); await press("Continue"); await arrive("Scan Front Side")
    await arrive("Check the Photo"); await press("Use Photo"); await arrive("Scan Back Side")
    await arrive("Check the Photo"); await press("Use Photo"); await arrive("Verify Your Identity")
    await press("Start"); await arrive("Before the Face Check")
    await to("I agree that NEON BANK processes my biometric data to verify my identity"); await p.key(" ")
    await press("Start Face Check"); await arrive("Face Check"); await arrive("Verify Your Identity", 15000)
    await press("Continue"); await arrive("Congratulations!")
    await press("Continue"); await arrive("Personal Data")
    await press("Add Data"); await arrive("Personal Information")
    await press("Next"); await arrive("Background Information")
    await choose("residence", "Estonia")
    await to("taxId"); await p.type("TST-0001")
    await choose("funds", "Salary")
    await press("Done"); await arrive("Personal Data")
    await press("Add Address"); await arrive("Current Residence Address")
    await to("line1"); await p.type("3 Key Street")
    await to("city"); await p.type("Narva")
    await to("postcode"); await p.type("00003")
    await to("proof"); await p.file(bill); await p.text("synthetic-statement.pdf")
    await press("Done"); await arrive("Personal Data")
    await press("Continue"); await arrive("Check Your Details")
    await to("I confirm that the information I have provided is true and complete"); await p.key(" ")
    await press("Submit"); await arrive("Nice Job!")
    const list = await p.sent()
    r.ok(`${w}: keys made one application`, list.length === 1 && list[0].email === "keys.only@example.com" && list[0].address.city === "Narva")
    r.ok(`${w}: every stop shows focus`, bare.length === 0, bare.join())
    r.ok(`${w}: no stop is covered`, hidden.length === 0, hidden.join())
    r.ok(`${w}: nothing past the edge`, wide.length === 0, wide.join())
    await press("Go to Home"); await arrive("Hello, Alex")
    console.log(`     ${w}: ${stops} focus stops`)
  }, { w, h, reduced: false })
}

/* ---------- the app alone: the production build, no callback ---------- */

await test("built app without a callback", async (p) => {
  await register(p, "alone.test@example.com"); await docAndFace(p, "Estonia", "National ID Card"); await autofillDetails(p)
  await send(p); await p.click("Go to Home"); await p.screen("Hello, Alex")
  r.ok("built app: In review", await p.eval("document.body.innerText.includes('In review')"))
}, { url: built.url, reduced: false })

chrome.close(); await site.close(); built.close()
r.done("behaviour")
process.exit(process.exitCode ?? 0)
