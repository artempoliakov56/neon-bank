/*
 * The queue's rules (decision 020), checked in `pnpm check`: which show, in what order, on which page, and the
 * query in the URL. Each case names what it expects; a failure prints which.
 */
import { CROWD, EXAMPLES, EXAMPLES_NOW, examplesAt } from "@neon/case/examples"
import { findings } from "../application/checks.ts"
import { DEFAULT_QUERY, readQuery, select, toRow, writeQuery, type Query } from "./queue.ts"

const typical = EXAMPLES.map((a) => toRow(a, EXAMPLES_NOW))
const many = [...EXAMPLES, ...CROWD].map((a) => toRow(a, EXAMPLES_NOW))
const ids = (rows: { application: { id: string } }[]) => rows.map((r) => r.application.id).join()
const q = (patch: Partial<Query>): Query => ({ ...DEFAULT_QUERY, ...patch })

// The demo's examples, moved to its moment (decision 022): the same findings at any moment, near midnight too.
const said = (list: typeof EXAMPLES, now: string) => JSON.stringify(list.map((a) => findings(a, now).map((f) => f.text.replace(/\d{2}\/\d{2}\/\d{4}/, "<day>"))))
const sameAt = (to: string) => said(examplesAt(to), to) === said(EXAMPLES, EXAMPLES_NOW)

const CASES: [string, () => boolean][] = [
  ["the examples at another moment: the same findings", () => sameAt("2027-03-05T09:30:00.000Z") && sameAt("2026-12-31T23:59:00.000Z") && sameAt("2027-01-01T00:01:00.000Z") && sameAt("2028-02-29T12:00:00.000Z")],
  ["the examples at another moment: the same order in the queue", () => ids(select(examplesAt("2027-03-05T09:30:00.000Z").map((a) => toRow(a, "2027-03-05T09:30:00.000Z")), DEFAULT_QUERY).rows) === ids(select(typical, DEFAULT_QUERY).rows)],
  ["by default only In review, the newest first (036)", () => ids(select(typical, DEFAULT_QUERY).rows) === "NB-00000006,NB-00000001,NB-00000009,NB-00000012,NB-00000007,NB-00000005,NB-00000003,NB-00000004,NB-00000002"],
  ["a resend waits from the resend, not from the first sending", () => select(typical, DEFAULT_QUERY).rows.findIndex((r) => r.application.id === "NB-00000009") === 2],
  ["turned: waited longest first, first in, first out", () => select(typical, q({ direction: "descending" })).rows[0]!.application.id === "NB-00000002"],
  ["counts per status, before search", () => JSON.stringify(select(typical, q({ search: "zzz" })).counts) === JSON.stringify({ "in-review": 9, "need-info": 1, closed: 2, all: 12 })],
  ["Closed: verified and rejected, the newer decision first", () => ids(select(typical, q({ status: "closed" })).rows) === "NB-00000010,NB-00000011"],
  ["search: no accents, any case", () => ids(select(typical, q({ search: "SINTETICA" })).rows) === "NB-00000009"],
  ["search: every word, in any field", () => ids(select(typical, q({ search: "morgan example.com" })).rows) === "NB-00000001,NB-00000007"],
  ["search: by number", () => ids(select(typical, q({ status: "all", search: "nb-00000011" })).rows) === "NB-00000011"],
  ["search: spaces around do not matter", () => select(typical, q({ search: "  jon   berg " })).total === 1],
  ["found: problems", () => select(typical, q({ status: "all", found: "problems" })).total === 6],
  ["found: to look into only", () => ids(select(typical, q({ found: "look" })).rows) === "NB-00000006,NB-00000004"],
  ["found: nothing", () => ids(select(typical, q({ found: "nothing" })).rows) === "NB-00000001,NB-00000009,NB-00000007"],
  ["by name, ties by number", () => ids(select(typical, q({ sort: "name", direction: "ascending" })).rows).startsWith("NB-00000006,NB-00000001,NB-00000007")],
  ["pages of 25: 90 in review in 4", () => (s => s.total === 90 && s.pages === 4 && s.rows.length === 25)(select(many, DEFAULT_QUERY))],
  ["the last page holds the rest", () => select(many, q({ page: 4 })).rows.length === 15],
  ["a page past the end shows the last", () => select(many, q({ page: 99 })).page === 4],
  ["nothing held: no rows, one page", () => (s => s.total === 0 && s.pages === 1)(select([], DEFAULT_QUERY))],
  ["the order does not depend on the input's", () => ids(select([...many].reverse(), q({ status: "all" })).rows) === ids(select(many, q({ status: "all" })).rows)],
  ["the default query is a plain URL", () => writeQuery(DEFAULT_QUERY) === ""],
  ["a query goes to the URL and back", () => {
    const query = q({ status: "closed", found: "problems", search: "jon berg", sort: "name", direction: "ascending", page: 3 })
    return JSON.stringify(readQuery(new URLSearchParams(writeQuery(query)))) === JSON.stringify(query)
  }],
  ["nonsense in the URL falls back to the default", () => JSON.stringify(readQuery(new URLSearchParams("?status=x&found=y&sort=z&dir=w&page=-3"))) === JSON.stringify(DEFAULT_QUERY)],
]

let failed = 0
for (const [what, holds] of CASES) {
  if (!holds()) {
    failed++
    console.log(`FAIL    queue: ${what}`)
  }
}
console.log(`queue: ${CASES.length - failed} of ${CASES.length} rules hold`)
if (failed) process.exitCode = 1
