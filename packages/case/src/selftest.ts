/*
 * Checks of the application's rules, then the same checks with each rule broken on purpose: a check that cannot
 * fail is worse than none (as packages/tokens/src/selftest.mjs).
 *
 *   node src/selftest.ts   (part of `pnpm check`)
 */
import { isDeepStrictEqual as same } from "node:util"
import { BLOCKS, FACE_MOVES, type Application, type Block, type Blocks, type Status } from "./application.ts"
import { dayFromTyped, formatDay } from "./dates.ts"
import { EXAMPLES, EXAMPLES_NOW } from "./examples.ts"
import { clientReads, PARTS, REJECT_PRESETS, REJECT_TEXTS, REQUEST_PRESETS, REQUEST_TEXTS, type RequestPreset } from "./reasons.ts"
import { codeFrom, COUNTRIES, docTypesFor, sideCount } from "./reference.ts"
import { appealWaiting, mayAppeal, openRequest, transition, TRANSITIONS, type Action } from "./transitions.ts"

// Written out again on purpose, not read from TRANSITIONS: this is decision 013, point 2.
const ALLOWED = [
  "in-review verify verified",
  "in-review request-info need-info",
  "in-review reject rejected",
  "need-info resend in-review",
  "rejected appeal rejected",
  "rejected reopen in-review",
  "rejected keep-rejected rejected",
]
const STATUSES: Status[] = ["in-review", "need-info", "verified", "rejected"]
const AT = EXAMPLES_NOW
const byId = (id: string) => {
  const found = EXAMPLES.find((a) => a.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found
}
const fresh = byId("NB-00000001")
const asked = byId("NB-00000008")
const OP = { id: "OP-TEST", name: "Test Operator" }
const ONLY: Record<Block, RequestPreset> = { document: "document-not-valid", face: "face-unclear", personal: "details-differ", background: "answers-unclear", address: "proof-not-valid" }
const ask = (...blocks: Block[]) => blocks.map((b) => ({ preset: ONLY[b], note: "" }))
const changed: Blocks = {
  document: { ...fresh.document, number: "SP-NEW" },
  face: { ...fresh.face, checkedAt: AT },
  personal: { ...fresh.personal, firstName: "Alexandra" },
  background: { ...fresh.background, pep: true },
  address: { ...fresh.address, city: "Tartu" },
}
const pick = (blocks: Block[]): Partial<Blocks> => Object.fromEntries(blocks.map((b) => [b, changed[b]]))

const ACTIONS: Action[] = [
  { type: "verify", at: AT, by: OP },
  { type: "request-info", at: AT, by: OP, approved: [], reasons: ask("document") },
  { type: "reject", at: AT, by: OP, reason: { preset: "forged", note: "" } },
  { type: "resend", at: AT, changes: pick(["face", "address"]) },
  { type: "appeal", at: AT, note: "The document is mine" },
  { type: "reopen", at: AT, by: OP, note: "" },
  { type: "keep-rejected", at: AT, by: OP, note: "Checked again" },
]
// What each action needs at the end of the history, so that only the status decides in the table below.
const REJECTED = { type: "reject" as const, at: AT, by: OP, reason: { preset: "forged" as const, note: "" } }
const APPEALED = { type: "appeal" as const, at: AT, note: "The document is mine" }
const before = (type: Action["type"]) => (type === "appeal" ? [REJECTED] : type === "reopen" || type === "keep-rejected" ? [REJECTED, APPEALED] : [])

function checkRules(move: typeof transition) {
  const failed: string[] = []
  let count = 0
  const expect = (what: string, passed: boolean) => {
    count++
    if (!passed) failed.push(what)
  }
  const refused = (what: string, from: Application, action: unknown) => expect(what, !move(from, action as Action).ok)

  for (const from of STATUSES) {
    for (const action of ACTIONS) {
      // Each start has a request in its history, so a refused «resend» can only be refused by the status.
      const result = move({ ...asked, status: from, history: [...asked.history, ...before(action.type)] }, action)
      const want = ALLOWED.find((rule) => rule.startsWith(`${from} ${action.type} `))?.split(" ")[2]
      // The table on its own: «resend» has a second guard (an open request), which would hide a wrong row.
      expect(`${from} × ${action.type} in the table`, TRANSITIONS[from][action.type] === want)
      expect(`${from} × ${action.type}`, want ? result.ok && result.application.status === want : !result.ok)
    }
  }

  const request = (...reasons: { preset: string; note: string }[]) => ({ type: "request-info", at: AT, by: OP, approved: [], reasons })
  const reject = (preset: string, note = "") => ({ type: "reject", at: AT, by: OP, reason: { preset, note } })
  refused("a request without a reason", fresh, request())
  refused("a decision without its operator", fresh, { type: "verify", at: AT })
  refused("a part both approved and asked for", fresh, { type: "request-info", at: AT, by: OP, approved: ["face"], reasons: [{ preset: "face-unclear", note: "" }] })
  const kept = move(fresh, { type: "request-info", at: AT, by: OP, approved: ["personal", "address"], reasons: [{ preset: "face-unclear", note: "" }] })
  expect("a request keeps who and what was approved", kept.ok && same(openRequest(kept.application)?.approved, ["personal", "address"]) && same(openRequest(kept.application)?.by, OP))
  refused("a reason given twice", fresh, request({ preset: "proof-not-valid", note: "" }, { preset: "proof-not-valid", note: "" }))
  refused("a request with a reason outside the list", fresh, request({ preset: "fraud", note: "Test" }))
  refused("a request with a reason of rejection", fresh, request({ preset: "forged", note: "Test" }))
  refused("a second reason outside the list", fresh, request({ preset: "proof-not-valid", note: "" }, { preset: "fraud", note: "" }))
  refused("a rejection without a reason", fresh, reject("", "A note is not a reason"))
  refused("a rejection with a reason of a request", fresh, reject("proof-not-valid", "Test"))
  for (const p of REJECT_PRESETS) {
    const bare = move(fresh, reject(p.value, "  ") as Action)
    expect(`reject «${p.value}»: needs no note`, bare.ok)
    expect(`reject «${p.value}»: with a note`, move(fresh, reject(p.value, "Test") as Action).ok)
    expect(`reject «${p.value}»: the client reads one text`, clientReads({ reject: p.value }).length === 1)
    if (p.sensitive) expect(`reject «${p.value}»: a neutral text`, p.client === "not-verified" || p.client === "cannot-open")
  }
  for (const p of REQUEST_PRESETS) {
    const bare = move(fresh, request({ preset: p.value, note: "" }) as Action)
    expect(`ask «${p.value}»: ${p.needsNote ? "needs a note" : "needs no note"}`, bare.ok === !p.needsNote)
    const noted = move(fresh, request({ preset: p.value, note: "Test" }) as Action)
    expect(`ask «${p.value}»: exactly its blocks`, noted.ok && same(openRequest(noted.application)?.blocks, p.blocks))
    expect(`ask «${p.value}»: inside its part`, p.blocks.length > 0 && p.blocks.every((b) => PARTS.find((x) => x.value === p.part)?.blocks.includes(b)))
    expect(`ask «${p.value}»: the client reads one text`, clientReads({ request: [p.value] }).length === 1)
  }
  const two = move(fresh, request({ preset: "address-differs", note: "" }, { preset: "details-differ", note: "" }, { preset: "proof-not-valid", note: "" }) as Action)
  expect("several reasons: their blocks, each once", two.ok && same(openRequest(two.application)?.blocks, ["personal", "address"]))
  expect("several reasons: each text once", clientReads({ request: ["details-differ", "address-differs", "proof-not-valid"] }).length === 2)
  expect("the three parts hold each block once", same(PARTS.flatMap((p) => p.blocks).sort(), [...BLOCKS].sort()))
  for (const part of PARTS) expect(`${part.value}: «Other» is last`, REQUEST_PRESETS.filter((p) => p.part === part.value).at(-1)?.needsNote === true)
  for (const part of PARTS) {
    const list = [...REQUEST_PRESETS.filter((p) => p.part === part.value), ...REJECT_PRESETS.filter((p) => p.parts.includes(part.value))]
    expect(`${part.value}: one «Other»`, list.filter((p) => p.label.startsWith("Other")).length === 1)
    expect(`${part.value}: at most 7 reasons`, list.length <= 7)
  }
  for (const part of PARTS) expect(`${part.value}: can end in rejection`, REJECT_PRESETS.some((p) => p.parts.includes(part.value)))
  for (const p of REJECT_PRESETS) expect(`reject «${p.value}»: belongs to a part`, p.parts.length > 0)
  refused("sent again with a block missing", asked, { type: "resend", at: AT, changes: pick(["face"]) })
  refused("sent again with a block nobody asked for", asked, { type: "resend", at: AT, changes: pick(["face", "address", "personal"]) })
  refused("sent again with another block instead", asked, { type: "resend", at: AT, changes: pick(["face", "personal"]) })
  refused("sent again with an empty block", asked, { type: "resend", at: AT, changes: { face: changed.face, address: undefined } })
  refused("sent again with the e-mail changed", asked, { type: "resend", at: AT, changes: { face: changed.face, email: "x@example.com" } })

  const comments = [{ part: "personal", text: "Jon is short for Jonathan" }] as const
  for (const action of ACTIONS) {
    if (action.type !== "verify" && action.type !== "request-info" && action.type !== "reject") continue
    const noted = move(fresh, { ...action, comments: [...comments] })
    expect(`${action.type}: a comment is kept`, noted.ok && same((noted.application.history.at(-1) as { comments?: unknown }).comments, [...comments]))
  }

  for (const block of BLOCKS) {
    const before = structuredClone(fresh)
    const toClient = move(fresh, { type: "request-info", at: AT, by: OP, approved: [], reasons: ask(block) })
    expect(`${block}: the original is untouched`, same(fresh, before))
    if (!toClient.ok) {
      expect(`${block}: can be asked for`, false)
      continue
    }
    expect(`${block}: the request is open`, same(openRequest(toClient.application)?.blocks, [block]))
    const back = move(toClient.application, { type: "resend", at: AT, changes: pick([block]) })
    if (!back.ok) {
      expect(`${block}: can be sent again`, false)
      continue
    }
    const app = back.application
    expect(`${block}: only it is replaced`, BLOCKS.every((b) => same(app[b], b === block ? changed[b] : fresh[b])))
    expect(`${block}: no request stays open`, openRequest(app) === null)
    expect(`${block}: history is appended to`, same(app.history.map((e) => e.type), ["sent", "request-info", "resend"]))
    expect(`${block}: who and when stay`, app.id === fresh.id && app.email === fresh.email && app.sentAt === fresh.sentAt)
    const second = BLOCKS.find((b) => b !== block)!
    const again = move(app, { type: "request-info", at: AT, by: OP, approved: [], reasons: ask(second) })
    expect(`${block}: a second request replaces the first`, again.ok && same(openRequest(again.application)?.blocks, [second]))
  }

  // The client asks to look again at a rejection (2026-11-25): once; the operator reopens or keeps it, then final.
  const rejected = move(fresh, { type: "reject", at: AT, by: OP, reason: { preset: "forged", note: "" } } as Action)
  if (rejected.ok) {
    const r = rejected.application
    refused("appeal: says why", r, { type: "appeal", at: AT, note: "  " })
    refused("appeal: not from in review", fresh, { type: "appeal", at: AT, note: "Mine" })
    refused("reopen: only on a request", r, { type: "reopen", at: AT, by: OP, note: "" })
    const asks = move(r, { type: "appeal", at: AT, note: " The document is mine " })
    expect("appeal: kept, still rejected, waits", asks.ok && asks.application.status === "rejected" && appealWaiting(asks.application)?.note === "The document is mine")
    if (asks.ok) {
      const a = asks.application
      refused("appeal: once", a, { type: "appeal", at: AT, note: "Again" })
      refused("keep: says why", a, { type: "keep-rejected", at: AT, by: OP, note: " " })
      refused("reopen: names the operator", a, { type: "reopen", at: AT, by: { id: "", name: "" }, note: "" })
      const reopened = move(a, { type: "reopen", at: AT, by: OP, note: "" })
      expect("reopen: in review again, nothing waits", reopened.ok && reopened.application.status === "in-review" && appealWaiting(reopened.application) === null)
      const kept = move(a, { type: "keep-rejected", at: AT, by: OP, note: "Checked the document again" })
      expect("keep: rejected, final", kept.ok && kept.application.status === "rejected" && !mayAppeal(kept.application) && appealWaiting(kept.application) === null)
      if (kept.ok) refused("keep: no second request", kept.application, { type: "appeal", at: AT, note: "Please" })
    }
  } else expect("appeal: the setup rejects", false)

  for (const { label } of [...REQUEST_TEXTS, ...REJECT_TEXTS]) {
    expect(`no suspicion in «${label}»`, !/fraud|launder|suspic|sanction|impersonat|criminal|politic/i.test(label))
  }
  return { failed, count }
}

function checkExamples(list: Application[]) {
  const failed: string[] = []
  let count = 0
  const expect = (what: string, passed: boolean) => {
    count++
    if (!passed) failed.push(what)
  }
  expect("ids are unique", new Set(list.map((a) => a.id)).size === list.length)
  for (const status of STATUSES) expect(`an example is ${status}`, list.some((a) => a.status === status))
  for (const a of list) {
    const { document: d, face, address } = a
    expect(`${a.id}: a synthetic e-mail`, /[@.]example\.com$/.test(a.email))
    expect(`${a.id}: the issuer gives this document`, docTypesFor(d.country).some((t) => t.value === d.type))
    expect(`${a.id}: a photo of each side`, same(d.photos.map((p) => p.side), ["front", "back"].slice(0, sideCount(d.type))))
    const times = [face.consentAt, face.checkedAt, ...a.history.map((e) => e.at)]
    expect(`${a.id}: nothing after «now»`, times.every((t) => t <= AT))
    expect(`${a.id}: consent before the check`, face.consentAt <= face.checkedAt)
    expect(`${a.id}: a frame of each move, in order`, same(face.frames.map((f) => f.move), FACE_MOVES))
    expect(`${a.id}: confirmed before sending`, a.confirmedAt <= a.sentAt)
    expect(`${a.id}: history in order`, a.history.every((e, i) => i === 0 || a.history[i - 1]!.at <= e.at))
    expect(`${a.id}: plain data`, same(JSON.parse(JSON.stringify(a)), a))
    expect(`${a.id}: proof is named`, address.proof.name !== "" && address.proof.bytes > 0)
    expect(`${a.id}: a bill issued by sending`, /^\d{4}-\d\d-\d\d$/.test(address.proof.read.issued) && address.proof.read.issued <= a.sentAt.slice(0, 10))
  }
  expect("a typed day becomes ISO", dayFromTyped("14/03/1994") === "1994-03-14")
  expect("an ISO day is shown as typed", formatDay("1994-03-14") === "14/03/1994")
  let threw = false
  try {
    codeFrom(COUNTRIES, "XX")
  } catch {
    threw = true
  }
  expect("an unknown code is an error", threw)
  return { failed, count }
}

function swap<T extends object, K extends keyof T>(target: T, key: K, value: T[K]) {
  const before = target[key]
  target[key] = value
  return () => {
    target[key] = before
  }
}

const unguarded: typeof transition = (application, action) => {
  const status = TRANSITIONS[application.status][action.type]
  return status ? { ok: true, application: { ...application, status } } : { ok: false, error: "no" }
}

// What is broken, how, and a failure that must appear because of it.
const BROKEN: [string, () => () => void, string][] = [
  ["a verified application can be rejected", () => swap(TRANSITIONS.verified, "reject", "rejected"), "verified × reject"],
  ["a rejected application can be sent again", () => swap(TRANSITIONS.rejected, "resend", "in-review"), "rejected × resend in the table"],
  ["an application waiting for the client can be verified", () => swap(TRANSITIONS["need-info"], "verify", "verified"), "need-info × verify"],
  ["sending again verifies by itself", () => swap(TRANSITIONS["need-info"], "resend", "verified"), "need-info × resend"],
  ["verify is lost", () => swap(TRANSITIONS["in-review"], "verify", undefined), "in-review × verify"],
  ["a suspicion worded to the client", () => swap(REJECT_TEXTS[0]!, "label", "Suspected fraud."), "no suspicion in «Suspected fraud.»"],
  ["a sensitive reason given away", () => swap(REJECT_PRESETS.find((p) => p.value === "risk")!, "client", "under-age"), "reject «risk»: a neutral text"],
  ["«Other» without a note", () => swap(REQUEST_PRESETS.find((p) => p.value === "face-other")!, "needsNote", undefined), "face: «Other» is last"],
  ["a preset asks for another part's block", () => swap(REQUEST_PRESETS.find((p) => p.value === "proof-not-valid")!, "blocks", ["document"]), "ask «proof-not-valid»: inside its part"],
  ["a second «Other» in a list", () => swap(REJECT_PRESETS.find((p) => p.value === "forged")!, "label", "Other"), "address: one «Other»"],
]

const results = [checkRules(transition), checkExamples(EXAMPLES)]
const failed = results.flatMap((r) => r.failed)
for (const what of failed) console.log(`FAIL    ${what}`)

let missed = 0
const report = (what: string, caught: boolean) => {
  console.log(`${caught ? "caught " : "MISSED "} ${what}`)
  if (!caught) missed++
}
for (const [what, breakIt, failure] of BROKEN) {
  const undo = breakIt()
  const found = checkRules(transition).failed
  undo()
  report(what, found.includes(failure))
}
report("reasons not checked", checkRules(unguarded).failed.includes("a request without a reason"))
report("two examples with one id", checkExamples([...EXAMPLES, fresh]).failed.includes("ids are unique"))

const total = results.reduce((sum, r) => sum + r.count, 0)
console.log(`case: ${total - failed.length} of ${total} checks passed, ${EXAMPLES.length} examples; self-test: ${missed ? `${missed} missed` : "every broken rule was caught"}`)
process.exitCode = failed.length || missed ? 1 : 0
