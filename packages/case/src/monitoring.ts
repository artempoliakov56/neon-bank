/*
 * Monitoring (decision 035): verification goes on after the verdict. When `move` records a completed transaction,
 * the rules below may open a review of it. A review is the bank's: the operator clears it, asks the client where the
 * money came from, or restricts the account; the client answers. Every operator step names its operator and keeps
 * an internal note the client never reads (as the application's, 014).
 *
 *   open ──clear──► cleared        open ──ask──► asked ──answer (client)──► answered ──clear / ask / restrict──► …
 *   open ──restrict──► restricted ──lift──► cleared
 *
 * One review per account and rule, as a case (036): a second payment that trips the same rule joins the review
 * already there, with a history entry, instead of opening another. A cleared one goes back to open (the operator
 * decides again); an open, asked or answered one keeps its status; a restricted one stays restricted, the
 * restriction in force, and the operator decides on it again (it waits as an open one does).
 */
import type { Account, Transaction } from "./account.ts"
import type { Operator } from "./application.ts"
import type { Moment } from "./dates.ts"
import { formatMoney, type Cents } from "./money.ts"
import type { Funds } from "./reference.ts"

export type ReviewRule = "large-in" | "new-payee-large"

/** Both thresholds stay under one transfer's limit (`LIMITS.perTransfer`, $5,000.00): at the limit itself only the
 *  largest possible payment tripped the rule. The self-test holds them there. */
const LARGE_IN: Cents = 2_000_00
const NEW_PAYEE_LARGE: Cents = 2_000_00

export const RULES: Record<ReviewRule, { label: string; explain: string; threshold: Cents }> = {
  "large-in": { label: "Large money in", explain: `${formatMoney(LARGE_IN)} or more from another customer in one transfer`, threshold: LARGE_IN },
  "new-payee-large": { label: "Large transfer to a new payee", explain: `${formatMoney(NEW_PAYEE_LARGE)} or more to someone never paid before`, threshold: NEW_PAYEE_LARGE },
}

export type ReviewStatus = "open" | "asked" | "answered" | "cleared" | "restricted"

export type ReviewEntry =
  | { type: "opened"; at: Moment }
  | { type: "clear" | "ask" | "restrict" | "lift"; at: Moment; by: Operator; note: string }
  | { type: "answer"; at: Moment }
  /** Another payment tripped the same rule and joined the case; `reopened` when it was cleared before. */
  | { type: "payment"; at: Moment; transaction: string; reopened: boolean }
  /** The client of a restricted account asks support for a review of the decision (036): their own words. */
  | { type: "appeal"; at: Moment; note: string }

/** What the client sent when asked: the source from the background question's list, a note, a document. */
export type ReviewAnswer = { source: Funds; note: string; proof: { name: string; type: string; bytes: number } }

export type Review = {
  id: string
  /** Every payment of the case, oldest first; the first opened it. */
  transactions: string[]
  rule: ReviewRule
  /** When it opened. */
  at: Moment
  /** When its newest payment came. */
  last: Moment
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
  transactions: [t.id],
  rule,
  at: t.at,
  last: t.at,
  status: "open",
  answer: null,
  history: [{ type: "opened", at: t.at }],
})

/**
 * The reviews after a transaction trips `rules`: each rule joins the account's review of that rule if there is one
 * (a cleared one opens again), else opens a new one. Never two reviews for one account and rule.
 */
export function joinReviews(reviews: Review[], t: Transaction, rules: ReviewRule[]): Review[] {
  let next = reviews
  for (const rule of rules) {
    const r = next.find((x) => x.rule === rule)
    if (!r) {
      next = [...next, openReview(t, rule)]
      continue
    }
    const reopened = r.status === "cleared"
    const joined: Review = {
      ...r,
      transactions: [...r.transactions, t.id],
      last: t.at,
      status: reopened ? "open" : r.status,
      history: [...r.history, { type: "payment", at: t.at, transaction: t.id, reopened }],
    }
    next = next.map((x) => (x.id === r.id ? joined : x))
  }
  return next
}

/** A restricted review with news since the operator's last step, a payment or the client's request for a review:
 *  the restriction holds, the operator decides again (Keep Restricted or Lift). */
export const restrictedWithNews = (r: Review) => r.status === "restricted" && (r.history.at(-1)?.type === "payment" || r.history.at(-1)?.type === "appeal")

/** The client's request for a review that waits for the operator, if any. */
export const waitingAppeal = (r: Review) => {
  const last = r.history.at(-1)
  return r.status === "restricted" && last?.type === "appeal" ? last : null
}

/** The reviews that wait for the operator: open, answered by the client, or restricted with a new payment. */
export const needsDecision = (r: Review) => r.status === "open" || r.status === "answered" || restrictedWithNews(r)

/** The case's payments, oldest first, as the ledger has them. */
export const casePayments = (account: Account, r: Review) =>
  r.transactions.map((id) => account.ledger.find((t) => t.id === id)).filter((t): t is Transaction => Boolean(t))

/** What the client is asked about: the newest payment, and «$10,000.00 in 2 payments» when there are several. */
export function caseAmount(account: Account, r: Review) {
  const all = casePayments(account, r)
  const t = all.at(-1)
  const total = formatMoney(all.reduce((sum, x) => sum + x.amount, 0))
  return { t, text: all.length === 0 ? "the payment" : all.length === 1 ? total : `${total} in ${all.length} payments` }
}

/** What the client reads about a review: never the rule's name, never the note. Empty when there is nothing to say. */
export function clientReadsReview(r: Review, t: Transaction | undefined, amount: string) {
  if (r.status === "asked") return `Tell us where the ${amount}${t?.kind === "sent" ? " you sent" : ""} came from: we check large payments.`
  if (r.status === "answered") return "Thank you. We are checking your answer, usually within a working day."
  if (r.status === "restricted" && waitingAppeal(r)) return "We have your request and will answer here within a working day. Until then you can receive money but not send, request or pay."
  if (r.status === "restricted") return "While we review your account, you can receive money but not send, request or pay. If you think this is a mistake, ask us to look again."
  return ""
}
