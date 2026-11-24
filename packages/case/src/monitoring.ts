/*
 * Monitoring (decision 035): verification goes on after the verdict. When `move` records a completed transaction,
 * the rules below may open a review of it. A review is the bank's: the operator clears it, asks the client where the
 * money came from, or restricts the account; the client answers. Every operator step names its operator and keeps
 * an internal note the client never reads (as the application's, 014).
 *
 *   open ──clear──► cleared        open ──ask──► asked ──answer (client)──► answered ──clear / ask / restrict──► …
 *   open ──restrict──► restricted ──lift──► cleared
 */
import type { Account, Transaction } from "./account.ts"
import type { Operator } from "./application.ts"
import type { Moment } from "./dates.ts"
import type { Cents } from "./money.ts"
import type { Funds } from "./reference.ts"

export type ReviewRule = "large-in" | "new-payee-large"

export const RULES: Record<ReviewRule, { label: string; explain: string; threshold: Cents }> = {
  "large-in": { label: "Large money in", explain: "$10,000.00 or more from another customer in one transfer", threshold: 10_000_00 },
  "new-payee-large": { label: "Large transfer to a new payee", explain: "$2,000.00 or more to someone never paid before", threshold: 2_000_00 },
}

export type ReviewStatus = "open" | "asked" | "answered" | "cleared" | "restricted"

export type ReviewEntry =
  | { type: "opened"; at: Moment }
  | { type: "clear" | "ask" | "restrict" | "lift"; at: Moment; by: Operator; note: string }
  | { type: "answer"; at: Moment }

/** What the client sent when asked: the source from the background question's list, a note, a document. */
export type ReviewAnswer = { source: Funds; note: string; proof: { name: string; type: string; bytes: number } }

export type Review = {
  id: string
  transaction: string
  rule: ReviewRule
  at: Moment
  status: ReviewStatus
  answer: ReviewAnswer | null
  history: ReviewEntry[]
}

/** Which rules a completed transaction trips, judged against the account before it. */
export function rulesHit(before: Account, t: Transaction): ReviewRule[] {
  if (t.status !== "completed") return []
  const hits: ReviewRule[] = []
  // From another customer only: a top-up comes from the client's own account at another bank.
  if (t.kind === "received" && t.amount >= RULES["large-in"].threshold) hits.push("large-in")
  if (t.kind === "sent" && t.amount >= RULES["new-payee-large"].threshold && t.party.kind === "person") {
    const id = t.party.id
    const paidBefore = before.ledger.some((x) => x.kind === "sent" && x.status === "completed" && x.party.kind === "person" && x.party.id === id)
    if (!paidBefore) hits.push("new-payee-large")
  }
  return hits
}

export const openReview = (t: Transaction, rule: ReviewRule): Review => ({
  id: `RV-${t.id}-${rule === "large-in" ? "IN" : "NP"}`,
  transaction: t.id,
  rule,
  at: t.at,
  status: "open",
  answer: null,
  history: [{ type: "opened", at: t.at }],
})

/** The reviews that wait for the operator: open, or answered by the client. */
export const needsDecision = (r: Review) => r.status === "open" || r.status === "answered"

/** What the client reads about a review: never the rule's name, never the note. Empty when there is nothing to say. */
export function clientReadsReview(r: Review, t: Transaction | undefined, amount: string) {
  if (r.status === "asked") return `Tell us where the ${amount}${t?.kind === "sent" ? " you sent" : ""} came from. We check large payments to keep your account safe.`
  if (r.status === "answered") return "Thank you. We are checking your answer, usually within a working day."
  if (r.status === "restricted") return "Your account is restricted while we review recent activity. You can still receive and add money; sending, requests and card payments are paused. Contact our support."
  return ""
}
