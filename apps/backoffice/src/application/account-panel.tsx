/*
 * The account the verdict opened (decision 035), on a verified application: when it opened, the balance, the card,
 * a restriction, the last transactions, and the bank's alerts on it with links. Shown only once there is an account;
 * the operator reads it, decisions on it are made on the alert's screen.
 */
import { balance, formatMoney, partyName, type Application } from "@neon/case"
import { Badge } from "@neon/ui/components/badge"
import { Card, CardContent, CardTitle } from "@neon/ui/components/card"
import { DetailList } from "@neon/ui/components/detail-list"
import { alertLink, REVIEW_STATUS, ruleLabel } from "../alerts/alerts.ts"
import { follow } from "../navigation.ts"
import { useAccounts } from "../prototype.tsx"
import { formatMoment } from "./view.ts"

export function AccountPanel({ application }: { application: Application }) {
  const { accounts } = useAccounts()
  const account = application.status === "verified" ? accounts.find((a) => a.owner === application.email) : undefined
  if (!account) return null
  return (
    <Card as="section" aria-labelledby="account-title">
      <CardContent className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle as="h2" id="account-title">The account this opened</CardTitle>
        {account.restriction ? <Badge variant="error">Restricted</Badge> : <Badge variant="success">Open</Badge>}
      </CardContent>
      <CardContent className="flex flex-col gap-3">
        <DetailList
          inline
          items={[
            ["Opened", account.openedAt ? formatMoment(account.openedAt) : "—"],
            ["Balance", formatMoney(balance(account))],
            ["Card", account.card ? `${account.card.frozen ? "Frozen" : "In use"}, ending ${account.card.number.slice(-4)}` : "—"],
          ]}
        />
        {account.reviews.length > 0 && (
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-semibold">Alerts</h3>
            <ul className="flex flex-col gap-1 text-sm">
              {[...account.reviews].reverse().map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-2">
                  <a href={alertLink(r)} onClick={follow} className="font-semibold text-(color:--nb-link-fg) outline-none hover:underline focus-visible:focus-ring">{ruleLabel(r)}</a>
                  <Badge variant={REVIEW_STATUS[r.status].tone}>{REVIEW_STATUS[r.status].label}</Badge>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold">Last transactions</h3>
          {account.ledger.length === 0 ? (
            <p className="text-sm text-fg-secondary">None yet.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-line-subtle text-sm">
              {[...account.ledger].reverse().slice(0, 5).map((x) => (
                <li key={x.id} className="flex items-baseline justify-between gap-3 py-1.5">
                  <span className="min-w-0 truncate">{partyName(x.party)} <span className="text-fg-secondary">· {formatMoment(x.at)}</span></span>
                  <span className="shrink-0 tabular-nums">{x.kind === "received" || x.kind === "top-up" ? "+" : "−"}{formatMoney(x.amount)}{x.status === "failed" ? " (failed)" : ""}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
