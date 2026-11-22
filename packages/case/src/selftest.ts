/*
 * Checks of the application's rules, then the same checks with each rule broken on purpose: a check that cannot
 * fail is worse than none (as packages/tokens/src/selftest.mjs).
 *
 *   node src/selftest.ts   (part of `pnpm check`)
 */
import { isDeepStrictEqual as same } from "node:util"
import { BLOCKS, type Application, type Block, type Blocks, type Status } from "./application.ts"
import { dayFromTyped, formatDay } from "./dates.ts"
import { EXAMPLES, EXAMPLES_NOW } from "./examples.ts"
import { codeFrom, COUNTRIES, docTypesFor, sideCount } from "./reference.ts"
import { openRequest, REJECT_REASONS, REQUEST_REASONS, transition, TRANSITIONS, type Action } from "./transitions.ts"

// Written out again on purpose, not read from TRANSITIONS: this is decision 013, point 2.
const ALLOWED = [
  "in-review verify verified",
  "in-review request-info need-info",
  "in-review reject rejected",
  "need-info resend in-review",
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
const reason = { client: "more-needed", internal: "Test" } as const
const changed: Blocks = {
  document: { ...fresh.document, number: "SP-NEW" },
  face: { ...fresh.face, checkedAt: AT },
  personal: { ...fresh.personal, firstName: "Alexandra" },
  background: { ...fresh.background, pep: true },
  address: { ...fresh.address, city: "Tartu" },
}
const pick = (blocks: Block[]): Partial<Blocks> => Object.fromEntries(blocks.map((b) => [b, changed[b]]))

const ACTIONS: Action[] = [
  { type: "verify", at: AT },
  { type: "request-info", at: AT, blocks: ["document"], reason },
  { type: "reject", at: AT, reason: { client: "not-verified", internal: "Test" } },
  { type: "resend", at: AT, changes: pick(["face", "address"]) },
]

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
      const result = move({ ...asked, status: from }, action)
      const want = ALLOWED.find((rule) => rule.startsWith(`${from} ${action.type} `))?.split(" ")[2]
      // The table on its own: «resend» has a second guard (an open request), which would hide a wrong row.
      expect(`${from} × ${action.type} in the table`, TRANSITIONS[from][action.type] === want)
      expect(`${from} × ${action.type}`, want ? result.ok && result.application.status === want : !result.ok)
    }
  }

  const request = { type: "request-info", at: AT, blocks: ["document"], reason }
  refused("a request without blocks", fresh, { ...request, blocks: [] })
  refused("a block named twice", fresh, { ...request, blocks: ["face", "face"] })
  refused("a block that does not exist", fresh, { ...request, blocks: ["email"] })
  refused("a request with a reason outside the list", fresh, { ...request, reason: { client: "fraud", internal: "Test" } })
  refused("a request with a reason of rejection", fresh, { ...request, reason: { client: "not-verified", internal: "Test" } })
  refused("a request without the internal note", fresh, { ...request, reason: { ...reason, internal: "  " } })
  refused("a rejection with a reason of a request", fresh, { type: "reject", at: AT, reason })
  refused("a rejection without the internal note", fresh, { type: "reject", at: AT, reason: { client: "not-verified", internal: "" } })
  refused("sent again with a block missing", asked, { type: "resend", at: AT, changes: pick(["face"]) })
  refused("sent again with a block nobody asked for", asked, { type: "resend", at: AT, changes: pick(["face", "address", "personal"]) })
  refused("sent again with another block instead", asked, { type: "resend", at: AT, changes: pick(["face", "personal"]) })
  refused("sent again with an empty block", asked, { type: "resend", at: AT, changes: { face: changed.face, address: undefined } })
  refused("sent again with the e-mail changed", asked, { type: "resend", at: AT, changes: { face: changed.face, email: "x@example.com" } })

  for (const block of BLOCKS) {
    const before = structuredClone(fresh)
    const toClient = move(fresh, { type: "request-info", at: AT, blocks: [block], reason })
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
    const again = move(app, { type: "request-info", at: AT, blocks: [second], reason })
    expect(`${block}: a second request replaces the first`, again.ok && same(openRequest(again.application)?.blocks, [second]))
  }

  for (const { label } of [...REQUEST_REASONS, ...REJECT_REASONS]) {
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
  ["a suspicion worded to the client", () => swap(REJECT_REASONS[0]!, "label", "Suspected fraud."), "no suspicion in «Suspected fraud.»"],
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
report("blocks and reasons not checked", checkRules(unguarded).failed.includes("a request without blocks"))
report("two examples with one id", checkExamples([...EXAMPLES, fresh]).failed.includes("ids are unique"))

const total = results.reduce((sum, r) => sum + r.count, 0)
console.log(`case: ${total - failed.length} of ${total} checks passed, ${EXAMPLES.length} examples; self-test: ${missed ? `${missed} missed` : "every broken rule was caught"}`)
process.exitCode = failed.length || missed ? 1 : 0
