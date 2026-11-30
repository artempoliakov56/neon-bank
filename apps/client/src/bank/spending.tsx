/*
 * Spending (decision 034; the mockups' fourth tab, the pie chart): where the money went in a month, as banks show it
 * (Revolut Analytics, Monzo Trends). The month's total, then each kind of spending with its share as a bar (the
 * kit's Progress, no chart library), then the biggest payments. Money in and failed payments do not count. The months
 * that have any activity, newest first. A tab: the title in the top bar (026).
 */
import { useState } from "react"
import { formatMoney, monthsWithActivity, spendingIn, type Account, type Transaction } from "@neon/case"
import { Card, CardContent, CardTitle } from "@neon/ui/components/card"
import { EmptyState } from "@neon/ui/components/empty-state"
import { Progress } from "@neon/ui/components/progress"
import { Segmented } from "@neon/ui/components/segmented"
import { TransactionList } from "@/bank/transactions"
import { Screen } from "@/screen"

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })
const MONTH_THIS_YEAR = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" })
/** «November» in the current year, «December 2025» in another: the dates' rule (036, 2026-11-30). */
const monthName = (m: string) => (m.slice(0, 4) === String(new Date().getUTCFullYear()) ? MONTH_THIS_YEAR : MONTH).format(new Date(`${m}-01T00:00:00Z`))
/** A share of the month: «<1%» for a kind that has money but rounds to nothing, so it never reads as none. */
const shareText = (amount: number, share: number) => (amount > 0 && share < 1 ? "<1%" : `${share}%`)

export function Spending({ account, hidden, onOpen }: { account: Account; hidden: boolean; onOpen: (t: Transaction) => void }) {
  const months = monthsWithActivity(account).slice(0, 3)
  const [month, setMonth] = useState(months[0] ?? "")
  const { lines, total } = spendingIn(account, month)
  const money = (c: number) => (hidden ? "•••" : formatMoney(c))
  const biggest = account.ledger
    .filter((t) => t.status === "completed" && (t.kind === "card" || t.kind === "sent") && t.at.slice(0, 7) === month)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3)

  return (
    <Screen tight lead={<h1 tabIndex={-1} className="text-2xl font-normal outline-none">Spending</h1>}>
      {months.length === 0 ? (
        <EmptyState title="Nothing spent yet">What you pay by card and send to people will show here, month by month.</EmptyState>
      ) : (
        <>
          {months.length > 1 && <Segmented label="Month" items={months.map((m) => ({ value: m, label: monthName(m).split(" ")[0]! }))} value={month} onValueChange={setMonth} />}
          <div className="flex flex-col gap-1 py-2">
            <p className="text-sm text-fg-secondary">Spent in {monthName(month)}</p>
            <p className="text-3xl font-semibold tabular-nums">{money(total)}</p>
          </div>
          {total === 0 ? (
            <EmptyState title="Nothing spent this month">Card payments and transfers to people count here.</EmptyState>
          ) : (
            <>
              <Card variant="glass" as="section" aria-labelledby="by-kind">
                <CardContent><CardTitle as="h2" id="by-kind">By kind</CardTitle></CardContent>
                <CardContent>
                  <ul className="flex flex-col gap-4">
                    {lines.map((l) => {
                      const share = Math.round((l.amount / total) * 100)
                      return (
                        <li key={l.category} className="flex flex-col gap-1.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-base font-semibold">{l.category}</span>
                            <span className="text-base font-semibold tabular-nums">{money(l.amount)}</span>
                          </div>
                          {/* A sliver whenever there is money in it: an empty bar reads as nothing spent. */}
                          <Progress value={l.amount > 0 ? Math.max(2, share) : 0} aria-label={`${l.category}: ${shareText(l.amount, share).replace("<", "less than ")} of the month`} />
                          <span className="text-sm text-fg-secondary">{shareText(l.amount, share)} · {l.count} {l.count === 1 ? "payment" : "payments"}</span>
                        </li>
                      )
                    })}
                  </ul>
                </CardContent>
              </Card>
              <Card variant="glass" as="section" aria-labelledby="biggest" className="gap-2">
                <CardContent><CardTitle as="h2" id="biggest">Biggest payments</CardTitle></CardContent>
                <CardContent><TransactionList items={biggest} onOpen={onOpen} dated hidden={hidden} /></CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </Screen>
  )
}
