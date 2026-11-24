/*
 * A verified account with a month of history, for «Jump to: Bank» (decision 023). Built through `move` itself, one
 * action at a time, so an example can never hold what the model forbids: a refused step throws.
 * Times count back from `now`, so the history is always «the last 30 days». Edges: a large credit ($12,345.67), a
 * failed card payment, a comment of the longest kind, a person known only by a card ending, a long name.
 */
import { move, newAccount, type Account, type MoneyAction } from "./account.ts"
import type { Application } from "./application.ts"
import type { Moment } from "./dates.ts"
import { MERCHANTS } from "./directory.ts"

const DAY = 86_400_000
const M = (id: string) => MERCHANTS.find((m) => m.id === id)!

/** [days ago, hour (UTC), the action without its id and time]. */
type WithoutWhen<T> = T extends unknown ? Omit<T, "id" | "at"> : never
type Step = [number, number, WithoutWhen<Extract<MoneyAction, { id: string }>> | { type: "freeze" | "unfreeze" }]

const STEPS: Step[] = [
  [29, 9, { type: "top-up", amount: 2_500_00 }],
  [27, 12, { type: "card-payment", amount: 4_80, merchant: M("M-001") }],
  [25, 18, { type: "send", amount: 120_00, to: "P-001", comment: "Concert tickets" }],
  [22, 8, { type: "receive", amount: 12_345_67, from: "P-005", comment: "" }],
  [20, 10, { type: "card-payment", amount: 12_99, merchant: M("M-002") }],
  [17, 14, { type: "send", amount: 342_00, to: "P-006", comment: "" }],
  [14, 19, { type: "card-payment", amount: 86_45, merchant: M("M-004") }],
  [11, 9, { type: "freeze" }],
  [11, 9.5, { type: "card-payment", amount: 23_50, merchant: M("M-003") }],
  [11, 10, { type: "unfreeze" }],
  [8, 16, { type: "receive", amount: 65_00, from: "P-002", comment: "For the taxi on Friday, thank you again for sorting it all out at the last minute when the trains stopped and nobody knew what to do next!" }],
  [5, 11, { type: "send", amount: 514_00, to: "P-003", comment: "Rent share, December" }],
  // A large transfer to someone never paid before (035): the bank's second rule opens a review.
  [3, 15, { type: "send", amount: 2_600_00, to: "P-007", comment: "Deposit for the flat" }],
  [2, 13, { type: "card-payment", amount: 5_20, merchant: M("M-001") }],
  // A request still waiting (032): Sam owes half of a dinner.
  [1, 20, { type: "request", amount: 18_50, from: "P-002", note: "Half of the dinner" }],
  // And one the other way (033): Priya asks the client for their half of a taxi.
  [1, 22, { type: "request-in", amount: 12_40, from: "P-003", note: "Your half of the taxi" }],
  [0, 0, { type: "send", amount: 25_00, to: "P-004", comment: "Lunch" }],
]

export function exampleAccount(owner: string, now: Moment, id = "A-EXAMPLE"): Account {
  const end = Date.parse(now)
  const at = (daysAgo: number, hour: number) => {
    const day = new Date(end - daysAgo * DAY)
    day.setUTCHours(0, 0, 0, 0)
    // Today's step lies a minute before now, so nothing is in the future.
    return new Date(daysAgo === 0 ? end - 60_000 : day.getTime() + hour * 3_600_000).toISOString()
  }
  let account = newAccount(id, owner)
  const step = (action: MoneyAction) => {
    const result = move(account, action)
    if (!result.ok) throw new Error(`The example breaks a rule: ${action.type}: ${result.error}`)
    account = result.account
  }
  step({ type: "open", at: at(30, 9) })
  STEPS.forEach(([daysAgo, hour, a], i) => step({ ...a, id: `T-EX-${String(i + 1).padStart(2, "0")}`, at: at(daysAgo, hour) } as MoneyAction))
  return account
}

/** The accounts the verified applications opened (035), for the back-office alone and the demo's start. */
export const accountsFor = (applications: Application[], now: Moment): Account[] =>
  applications.filter((a) => a.status === "verified").map((a) => exampleAccount(a.email, now, `A-${a.id}`))
