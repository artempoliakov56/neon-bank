/*
 * The «why» on the screen against its neighbouring cases (docs/rules.md, section 7, question 2).
 *
 *   node src/application/selftest.ts   (part of `pnpm check`)
 */
import { transition, type Application, type Part } from "@neon/case"
import { EXAMPLES, EXAMPLES_NOW, OPERATORS } from "@neon/case/examples"
import { findings } from "./checks.ts"
import { canConfirm, confirmOutcome, EMPTY_ANSWER, emptyAnswers, pickReasons, reasonsFor, requestedParts, sendable, startingAnswers, willRead, type Answer, type Answers } from "./review.ts"

const NOW = EXAMPLES_NOW
const byId = (n: number) => EXAMPLES[n - 1]!
const clean = byId(1)
const texts = (a: Application) => findings(a, NOW).map((f) => f.text)
const withExpiry = (expires: string): Application => ({ ...clean, document: { ...clean.document, expires } })
const withBill = (issued: string, sentAt = clean.sentAt): Application => ({
  ...clean,
  sentAt,
  address: { ...clean.address, proof: { ...clean.address.proof, read: { ...clean.address.proof.read, issued } } },
})
const OLD = "The proof was older than 3 months when sent"

// [what, the application, the findings it must have: exactly these]
const CASES: [string, Application, string[]][] = [
  ["the ordinary case", clean, []],
  ["typed differs, another house", byId(2), ["First name differs from the document", "Middle name differs from the document", "Date of birth differs from the document", "Address line 1 differs from the proof"]],
  ["the longest case", byId(3), ["The front photo is too blurred to read"]],
  ["politically exposed", byId(4), ["Politically exposed person", "Source of funds is «Other»"]],
  ["expired yesterday", byId(5), ["Expired on 21/11/2026"]],
  ["the document's last day", byId(6), ["Expires today"]],
  ["the namesake", byId(7), []],
  ["waiting for the client", byId(8), [OLD]],
  ["sent again", byId(9), []],
  ["verified", byId(10), []],
  ["another face", byId(11), ["The face differs from the document's photo"]],
  ["expires tomorrow", withExpiry("2026-11-23"), ["Expires in 1 day"]],
  ["expires in 30 days", withExpiry("2026-12-22"), ["Expires in 30 days"]],
  ["expires in 31 days", withExpiry("2026-12-23"), []],
  ["a bill of exactly 3 months", withBill("2026-08-22"), []],
  ["a bill of 3 months and a day", withBill("2026-08-21"), [OLD]],
  ["a short month, the last day", withBill("2026-02-28", "2026-05-31T10:00:00.000Z"), []],
  ["a short month, a day more", withBill("2026-02-27", "2026-05-31T10:00:00.000Z"), [OLD]],
  ["a closed case keeps its day", { ...byId(10), document: { ...byId(10).document, expires: "2026-11-22" } }, ["Expires today"]],
  ["verified, expired since", { ...byId(11), document: { ...byId(11).document, expires: "2026-11-16" } }, ["Expires in 2 days", "The face differs from the document's photo"]],
  ["another holder", { ...clean, personal: clean.personal, document: { ...clean.document, read: { ...clean.document.read, lastName: "Other" } } }, ["Last name differs from the document", "The proof names another person"]],
  ["a passport of another country", { ...byId(5), background: { ...byId(5).background, citizenship: "DE" } }, ["Expired on 21/11/2026", "Citizenship differs from the document's country"]],
  ["a permit of another country", { ...byId(4), background: { ...byId(4).background, pep: false, funds: "salary", taxCountry: "PT" } }, []],
  // Tax is for reporting, not identity (036): paying it elsewhere is no finding.
  ["tax paid in another country", { ...byId(4), background: { ...byId(4).background, pep: false, funds: "salary", taxCountry: "CY" } }, []],
  ["under 18 by the document, typed older", byId(12), ["Date of birth differs from the document", "Under 18 by the document"]],
  ["case and spaces are not a difference", { ...clean, personal: { ...clean.personal, lastName: "  MORGAN " } }, []],
]

let failed = 0
for (const [what, application, expected] of CASES) {
  const got = texts(application)
  if (got.join("|") !== expected.join("|")) {
    failed++
    console.log(`FAIL    ${what}: got ${got.join("; ") || "nothing"}`)
  }
}
console.log(`screen checks: ${CASES.length - failed} of ${CASES.length} cases say exactly what they should`)

/* ---------- the three checks add up (decision 016) ---------- */

const BY = OPERATORS[0]!
const answer = (choice: Answer["choice"], reason: string | string[] | null = null, note = "", confirmed = true): Answer => ({
  choice,
  reasons: reason === null ? [] : Array.isArray(reason) ? reason : [reason],
  note,
  confirmed,
})
const OK = answer("approve")
const all = (change: Partial<Answers> = {}): Answers => ({ face: OK, personal: OK, address: OK, ...change })
// Confirm a part, then: what Confirm did by itself, or what the bar's button would send.
const result = (answers: Answers, part: Part) => {
  if (!canConfirm(part, answers[part])) return "open"
  const at = confirmOutcome(answers, part, NOW, BY)
  const next = { ...answers, [part]: { ...answers[part], confirmed: true } }
  const action = at ?? sendable(next, NOW, BY)
  if (!action) return "open"
  const moved = transition(clean, action)
  return moved.ok ? (at ? moved.application.status : `button: ${moved.application.status}`) : "refused"
}

// [what, the answers, the part being confirmed, what follows]
const SUMS: [string, Answers, Part, string][] = [
  ["three approved", all({ address: { ...OK, confirmed: false } }), "address", "verified"],
  ["the last one may be any part", all({ face: { ...OK, confirmed: false } }), "face", "verified"],
  ["two confirmed, one not", all({ face: { ...OK, confirmed: false }, address: { ...OK, confirmed: false } }), "address", "open"],
  ["a choice without Confirm does not count", all({ personal: answer("approve", null, "", false) }), "address", "open"],
  ["only the first", { ...emptyAnswers(), face: OK }, "face", "open"],
  ["one to send again, confirmed last: the button", all({ address: answer("reject", "proof-not-valid", "", false) }), "address", "button: need-info"],
  ["one to send again, confirmed earlier: the button", all({ face: answer("reject", "face-unclear"), address: { ...OK, confirmed: false } }), "address", "button: need-info"],
  ["one to send again, others open: nothing yet", { ...emptyAnswers(), face: answer("reject", "face-unclear", "", false) }, "face", "open"],
  ["a final reason: the button at once, others still open", { ...emptyAnswers(), face: answer("reject", "another-person", "", false) }, "face", "button: rejected"],
  ["a final reason wins over the approvals", all({ face: answer("reject", "another-person", "", false) }), "face", "button: rejected"],
  ["a final reason wins over a request", all({ address: answer("reject", "proof-not-valid"), face: answer("reject", "not-live", "", false) }), "face", "button: rejected"],
  ["a reason left behind by a change to Approve", all({ face: answer("approve", "another-person", "", false) }), "face", "verified"],
  ["«Other» without a note", all({ face: answer("reject", "face-other", " ", false) }), "face", "open"],
  ["«Other» with a note", all({ face: answer("reject", "face-other", "Seen before", false) }), "face", "button: need-info"],
  ["reject without a reason", all({ face: answer("reject", null, "", false) }), "face", "open"],
  ["two reasons of one part: one request", all({ personal: answer("reject", ["document-not-valid", "details-differ"], "", false) }), "personal", "button: need-info"],
  ["a closing reason with another: not confirmed", all({ personal: answer("reject", ["forged", "details-differ"], "", false) }), "personal", "open"],
]
let wrong = 0
for (const [what, answers, part, expected] of SUMS) {
  const got = result(answers, part)
  if (got !== expected) {
    wrong++
    console.log(`FAIL    ${what}: ${got}, not ${expected}`)
  }
}
const named = requestedParts(all({ face: answer("reject", "face-unclear"), address: answer("reject", "address-differs") })).map((p) => p.value).join()
if (named !== "face,address") {
  wrong++
  console.log("FAIL    a request names exactly its parts")
}
const CONFIRMS: [string, Part, Answer, boolean][] = [
  ["nothing chosen", "face", EMPTY_ANSWER, false],
  ["Approve alone", "face", answer("approve"), true],
  ["Reject alone", "face", answer("reject"), false],
  ["Reject and a reason", "face", answer("reject", "face-unclear"), true],
  ["another part's reason", "face", answer("reject", "proof-not-valid"), false],
  ["a final reason of another part", "address", answer("reject", "another-person"), false],
  ["«Other» needs words", "personal", answer("reject", "personal-other"), false],
  ["«Other» with words", "personal", answer("reject", "personal-other", "Two people on the photo"), true],
  ["two reasons of the part", "personal", answer("reject", ["document-not-valid", "answers-unclear"]), true],
  ["«Other» among others needs words", "personal", answer("reject", ["details-differ", "personal-other"]), false],
  ["one of another part among them", "personal", answer("reject", ["details-differ", "proof-not-valid"]), false],
]
for (const [what, part, given, expected] of CONFIRMS) {
  if (canConfirm(part, given) !== expected) {
    wrong++
    console.log(`FAIL    Confirm: ${what}`)
  }
}
// Ticking: a closing reason stands alone; a reason to send again clears it.
const PICKS: [string, string[], string[], string[]][] = [
  ["a second reason to send again joins", ["details-differ"], ["details-differ", "document-not-valid"], ["details-differ", "document-not-valid"]],
  ["a closing reason clears the others", ["details-differ", "document-not-valid"], ["details-differ", "document-not-valid", "forged"], ["forged"]],
  ["a reason to send again clears a closing one", ["forged"], ["forged", "details-differ"], ["details-differ"]],
  ["one closing reason replaces another", ["forged"], ["forged", "under-age"], ["under-age"]],
  ["unticking leaves the rest", ["details-differ", "document-not-valid"], ["document-not-valid"], ["document-not-valid"]],
]
for (const [what, before, after, expected] of PICKS) {
  if (pickReasons(before, after).join() !== expected.join()) {
    wrong++
    console.log(`FAIL    tick: ${what}`)
  }
}
// Ticked in another order: sent in the list's order, the comment with the first.
const both = sendable(all({ personal: answer("reject", ["details-differ", "document-not-valid"], " Glare on the number ") }), NOW, BY)
if (both?.type !== "request-info" || both.reasons.map((r) => r.preset + ":" + r.note).join() !== "document-not-valid:Glare on the number,details-differ:") {
  wrong++
  console.log("FAIL    two reasons of one part: both sent, the comment once")
}
const READS: [string, Answers, number][] = [
  ["two reasons of one part: both texts", all({ personal: answer("reject", ["document-not-valid", "details-differ"], "", false) }), 2],
  ["nothing chosen: nothing to read", emptyAnswers(), 0],
  ["all approved: nothing to read", all(), 0],
  ["two to send again: both texts", all({ face: answer("reject", "face-unclear", "", false), address: answer("reject", "proof-not-valid") }), 2],
  ["a final reason: only its text", all({ face: answer("reject", "another-person", "", false), address: answer("reject", "proof-not-valid") }), 1],
]
for (const [what, answers, count] of READS) {
  if (willRead(answers).length !== count) {
    wrong++
    console.log(`FAIL    ${what}`)
  }
}
const noted = confirmOutcome(all({ personal: answer("approve", null, " Jon is Jonathan "), address: { ...OK, confirmed: false } }), "address", NOW, BY)
if (noted?.type !== "verify" || noted.comments?.[0]?.text !== "Jon is Jonathan") {
  wrong++
  console.log("FAIL    a comment on an approved part is sent with the decision")
}
// A request keeps what was approved; after the client sends again, those parts start approved, the others empty.
const asked = sendable(all({ face: answer("reject", "face-unclear") }), NOW, BY)
if (asked?.type !== "request-info" || asked.approved.join() !== "personal,address" || asked.by.id !== BY.id) {
  wrong++
  console.log("FAIL    a request names its operator and the parts approved")
}
const resent = EXAMPLES.find((a) => a.id === "NB-00000009")!
const start = startingAnswers(resent)
if (start.face.confirmed || !start.personal.confirmed || !start.address.confirmed || start.personal.earlier?.by.name !== "Sam Sample") {
  wrong++
  console.log("FAIL    after a resend only the parts asked for wait")
}
if (Object.values(startingAnswers(EXAMPLES.find((a) => a.id === "NB-00000001")!)).some((x) => x.confirmed)) {
  wrong++
  console.log("FAIL    a first check starts empty")
}
// Approving a part with a found problem needs a comment saying why (review, 4); without a problem it does not.
if (canConfirm("personal", answer("approve", null, "", false), true) || !canConfirm("personal", answer("approve", null, "Checked by phone", false), true) || !canConfirm("personal", answer("approve", null, "", false))) {
  wrong++
  console.log("FAIL    approving over a problem needs a comment")
}
let reasonsListed = 0
for (const part of ["face", "personal", "address"] as const) {
  for (const { value, group } of reasonsFor(part)) {
    reasonsListed++
    const answers = all({ [part]: answer("reject", value, "Test", false) })
    const expected = group === "Closes the application" ? "button: rejected" : "button: need-info"
    if (result(answers, part) !== expected) {
      wrong++
      console.log(`FAIL    reason ${value}: not ${expected}`)
    }
  }
}
const sums = SUMS.length + 1 + CONFIRMS.length + READS.length + 1 + reasonsListed
console.log(`three checks: ${sums - wrong} of ${sums} add up as they should`)
process.exitCode = failed || wrong ? 1 : 0
