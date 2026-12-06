/*
 * The blocks of one alert: what happened, what the bank already knows from the verification, the client's answer,
 * the account, and the history. «What the bank knows» puts the payment beside the client's own words at
 * verification: a salary earner receiving $12,345.67 from a stranger is the question.
 */
import { balance, countryName, formatMoney, FUNDS, optionLabel, partyName, RULES, type ReviewEntry } from "@neon/case"
import { Badge } from "@neon/ui/components/badge"
import { Card, CardContent, CardTitle } from "@neon/ui/components/card"
import { DetailList } from "@neon/ui/components/detail-list"
import { Timeline, TimelineItem } from "@neon/ui/components/timeline"
import { formatMoment } from "../application/view.ts"
import { follow } from "../navigation.ts"
import { whatHappened, type AlertRow } from "./alerts.ts"

const STEP: Record<ReviewEntry["type"], { title: string; tone: "neutral" | "info" | "success" | "warning" | "error" }> = {
  opened: { title: "Alert opened by the rule", tone: "warning" },
  ask: { title: "Source of funds asked", tone: "info" },
  answer: { title: "The client answered", tone: "info" },
  clear: { title: "Cleared", tone: "success" },
  restrict: { title: "Account restricted", tone: "error" },
  lift: { title: "Restriction lifted", tone: "success" },
  payment: { title: "Another payment", tone: "warning" },
  appeal: { title: "The client asks for a review", tone: "info" },
}
const kb = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)

/** Why the rule fired, and every payment of the case, the newest first: a new one joins here while the page is open. */
export function WhatHappened({ row }: { row: AlertRow }) {
  const { review: r, payments } = row
  return (
    <Card as="section" aria-labelledby="what">
      <CardContent><CardTitle as="h2" id="what">What happened</CardTitle></CardContent>
      <CardContent className="flex flex-col gap-3">
        <DetailList
          items={[
            ["Why it is here", RULES[r.rule].explain],
            ["Payments", payments.length > 1 ? `${payments.length}, ${formatMoney(payments.reduce((sum, x) => sum + x.amount, 0))} in all` : "1"],
          ]}
        />
        <ul aria-label="The case's payments" className="flex flex-col divide-y divide-line-subtle border-t border-line-subtle">
          {[...payments].reverse().map((x) => (
            <li key={x.id} data-payment={x.id} className="py-2">
              <DetailList
                items={[
                  ["Amount", formatMoney(x.amount)],
                  [x.kind === "received" ? "From" : "To", partyName(x.party)],
                  ["When", formatMoment(x.at)],
                  ["Comment", x.comment || "—"],
                  ["Transaction", x.id],
                ]}
              />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

/** The client's own words at verification, and a link to the application they come from. */
export function WhatTheBankKnows({ row }: { row: AlertRow }) {
  const { application: a, account, name } = row
  return (
    <Card as="section" aria-labelledby="known">
      <CardContent className="flex items-center justify-between gap-2">
        <CardTitle as="h2" id="known">What the bank knows from the verification</CardTitle>
        {a && <a href={`?case=${a.id}`} onClick={follow} className="text-sm font-semibold text-(color:--nb-link-fg) outline-none hover:underline focus-visible:focus-ring">{a.id}</a>}
      </CardContent>
      <CardContent>
        {a ? (
          <DetailList
            items={[
              ["Client", name],
              ["Declared main source of funds", optionLabel(FUNDS, a.background.funds)],
              ["Country of residence", countryName(a.background.residence)],
              ["Politically exposed person", a.background.pep ? "Yes" : "No"],
              ["Account opened", account.openedAt ? formatMoment(account.openedAt) : "—"],
            ]}
          />
        ) : (
          <p className="text-sm text-fg-secondary">The application of {account.owner} is not in this prototype&apos;s data.</p>
        )}
      </CardContent>
    </Card>
  )
}

/** Where the money came from, in the client's words, with the document they sent. */
export function ClientAnswer({ answer }: { answer: NonNullable<AlertRow["review"]["answer"]> }) {
  return (
    <Card as="section" aria-labelledby="answer">
      <CardContent><CardTitle as="h2" id="answer">The client&apos;s answer</CardTitle></CardContent>
      <CardContent>
        <DetailList
          items={[
            ["Where it came from", optionLabel(FUNDS, answer.source)],
            ["Note", answer.note || "—"],
            ["Document", `${answer.proof.name}, ${kb(answer.proof.bytes)}`],
          ]}
        />
      </CardContent>
    </Card>
  )
}

/** The account now: balance, card, and the last transactions, the case's own in bold. */
export function AccountCard({ row }: { row: AlertRow }) {
  const { review: r, account } = row
  return (
    <Card as="section" aria-labelledby="account">
      <CardContent className="flex items-center justify-between gap-2">
        <CardTitle as="h2" id="account">The account</CardTitle>
        {account.restriction ? <Badge variant="error">Restricted</Badge> : <Badge variant="success">Open</Badge>}
      </CardContent>
      <CardContent className="flex flex-col gap-3">
        <DetailList
          inline
          items={[
            ["Balance", formatMoney(balance(account))],
            ["Card", account.card ? (account.card.frozen ? `Frozen, ending ${account.card.number.slice(-4)}` : `In use, ending ${account.card.number.slice(-4)}`) : "—"],
            ["Transactions", String(account.ledger.length)],
          ]}
        />
        <ul aria-label="The last transactions" className="flex flex-col divide-y divide-line-subtle text-sm">
          {[...account.ledger].reverse().slice(0, 6).map((x) => (
            <li key={x.id} className={`flex items-baseline justify-between gap-3 py-1.5 ${r.transactions.includes(x.id) ? "font-semibold" : ""}`}>
              <span className="min-w-0 truncate">{partyName(x.party)} <span className="text-fg-secondary">· {formatMoment(x.at)}</span></span>
              <span className="shrink-0 tabular-nums">{x.kind === "received" || x.kind === "top-up" ? "+" : "−"}{formatMoney(x.amount)}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

/** Every step of the case: who did what and when, with the internal notes and the client's own words. */
export function AlertHistory({ row }: { row: AlertRow }) {
  const { review: r, account } = row
  return (
    <Card as="section" aria-labelledby="history">
      <CardContent><CardTitle as="h2" id="history">History</CardTitle></CardContent>
      <CardContent>
        <Timeline>
          {r.history.map((h, i) => (
            <TimelineItem key={i} tone={STEP[h.type].tone} title={h.type === "payment" && h.reopened ? "Another payment: opened again" : STEP[h.type].title} meta={<>{formatMoment(h.at)}{"by" in h && ` · ${h.by.name} (${h.by.id})`}</>}>
              {h.type === "payment" && <p className="tabular-nums">{whatHappened(account.ledger.find((x) => x.id === h.transaction))}</p>}
              {"note" in h && h.note && <p><span className="text-fg-secondary">{h.type === "appeal" ? "The client wrote: " : "Internal note: "}</span>{h.note}</p>}
            </TimelineItem>
          ))}
        </Timeline>
      </CardContent>
    </Card>
  )
}
