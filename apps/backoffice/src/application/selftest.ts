/*
 * The «why» on the screen against its neighbouring cases (docs/rules.md, section 7, question 2).
 *
 *   node src/application/selftest.ts   (part of `pnpm check`)
 */
import type { Application } from "@neon/case"
import { EXAMPLES, EXAMPLES_NOW } from "@neon/case/examples"
import { findings } from "./checks.ts"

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
  ["politically exposed", byId(4), ["Politically exposed person", "Pays tax outside the country of residence", "Source of funds is «Other»"]],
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
process.exitCode = failed ? 1 : 0
