/*
 * Alerts (decision 035): the bank's reviews of transactions, with the client they belong to. Pure: rows from the
 * accounts and the applications; the screens draw them.
 */
import { formatMoney, needsDecision, partyName, RULES, type Account, type Application, type Review, type ReviewStatus, type Transaction } from "@neon/case"

export type AlertRow = { review: Review; account: Account; application: Application | undefined; transaction: Transaction | undefined; name: string }

export const REVIEW_STATUS: Record<ReviewStatus, { label: string; tone: "info" | "warning" | "success" | "error" }> = {
  open: { label: "Needs a decision", tone: "warning" },
  answered: { label: "Client answered", tone: "info" },
  asked: { label: "Waiting for the client", tone: "info" },
  restricted: { label: "Account restricted", tone: "error" },
  cleared: { label: "Cleared", tone: "success" },
}

export const clientName = (a: Application | undefined, owner: string) => (a ? [a.personal.firstName, a.personal.lastName].filter(Boolean).join(" ") : owner)

/** Every review, the ones needing a decision first, then the newest. */
export function alertRows(accounts: Account[], applications: Application[]): AlertRow[] {
  const rows = accounts.flatMap((account) => {
    const application = applications.find((a) => a.email === account.owner && a.status === "verified")
    return account.reviews.map((review) => ({
      review,
      account,
      application,
      transaction: account.ledger.find((t) => t.id === review.transaction),
      name: clientName(application, account.owner),
    }))
  })
  return rows.sort((a, b) => Number(needsDecision(b.review)) - Number(needsDecision(a.review)) || b.review.at.localeCompare(a.review.at))
}

/** «$12,345.67 from Alexandria Montgomery-Vasquez de la Cruz». */
export function whatHappened(t: Transaction | undefined) {
  if (!t) return "—"
  return `${formatMoney(t.amount)} ${t.kind === "received" ? "from" : "to"} ${partyName(t.party)}`
}

export const ruleLabel = (r: Review) => RULES[r.rule].label
export const alertLink = (r: Review) => `?alert=${r.id}`
