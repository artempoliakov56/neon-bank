/*
 * One alert (decision 035): what happened, what the bank already knows from the verification, the account, the
 * client's answer, the history, and the decision.
 *   - «What the bank knows» puts the payment beside the client's own words at verification: the main source of
 *     funds they declared, residence, PEP. A salary earner receiving $12,345.67 from a stranger is the question.
 *   - The decision: Clear; Ask for Source of Funds (the client reads it on the phone); Restrict Account (an internal
 *     note required, the client reads what still works); a restriction is lifted with a note. «The client will
 *     read» says what reaches the phone; the note never does.
 *   - Sent through the prototype's server (019): the buttons wait; a failure says so with Try Again.
 *   - A newer alert for the same client that waits for a decision is said at the top at once, with Open (036: the
 *     operator sat on a closed alert while the new one opened elsewhere, and nothing here said so).
 */
import { useState } from "react"
import { balance, clientReadsReview, countryName, formatMoney, FUNDS, needsDecision, optionLabel, partyName, RULES, type MoneyAction, type ReviewEntry } from "@neon/case"
import { OPERATORS } from "@neon/case/examples"
import { Alert } from "@neon/ui/components/alert"
import { Badge } from "@neon/ui/components/badge"
import { Button } from "@neon/ui/components/button"
import { Card, CardContent, CardTitle } from "@neon/ui/components/card"
import { DetailList } from "@neon/ui/components/detail-list"
import { EmptyState } from "@neon/ui/components/empty-state"
import { Input } from "@neon/ui/components/input"
import { Timeline, TimelineItem } from "@neon/ui/components/timeline"
import { formatMoment } from "../application/view.ts"
import { follow, navigate } from "../navigation.ts"
import { NO_CONNECTION, useAccounts, useHeld, useRespond, useTime } from "../prototype.tsx"
import { AppBar, SectionTabs } from "../shell.tsx"
import { alertLink, alertRows, REVIEW_STATUS, whatHappened } from "./alerts.ts"

const STEP: Record<ReviewEntry["type"], { title: string; tone: "neutral" | "info" | "success" | "warning" | "error" }> = {
  opened: { title: "Alert opened by the rule", tone: "warning" },
  ask: { title: "Source of funds asked", tone: "info" },
  answer: { title: "The client answered", tone: "info" },
  clear: { title: "Cleared", tone: "success" },
  restrict: { title: "Account restricted", tone: "error" },
  lift: { title: "Restriction lifted", tone: "success" },
}
const kb = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)

export function AlertScreen({ id }: { id: string }) {
  const held = useHeld()
  const { accounts, apply } = useAccounts()
  const { clock } = useTime()
  const respond = useRespond()
  const [note, setNote] = useState("")
  const [busy, setBusy] = useState<MoneyAction["type"] | null>(null)
  const [failed, setFailed] = useState<{ type: MoneyAction["type"]; message: string } | null>(null)
  const row = alertRows(accounts, held).find((r) => r.review.id === id)

  if (!row) {
    return (
      <div className="flex min-h-dvh flex-col bg-surface-page">
        <AppBar />
        <SectionTabs section="alerts" className="px-(--nb-page-px) pt-2" />
        <main className="border-t border-line-subtle bg-surface-card p-(--nb-page-px)">
          <EmptyState title={`There is no alert ${id}`} actions={<a href="?alerts" onClick={follow} className="text-sm font-semibold text-(color:--nb-link-fg) outline-none hover:underline focus-visible:focus-ring">All Alerts</a>}>It may have been opened from an old link.</EmptyState>
        </main>
      </div>
    )
  }
  const { review: r, account, application: a, transaction: t, name } = row
  // The same client's newest alert that waits for a decision, when it is not this one.
  const newer = alertRows(accounts, held)
    .filter((x) => x.account.owner === account.owner && x.review.id !== r.id && needsDecision(x.review) && x.review.at > r.at)
    .sort((x, y) => y.review.at.localeCompare(x.review.at))[0]
  const operator = OPERATORS[0]!
  const deciding = needsDecision(r)
  const restricted = r.status === "restricted"

  async function decide(type: "review-clear" | "review-ask" | "review-restrict" | "review-lift") {
    if (busy) return
    setBusy(type)
    setFailed(null)
    const answer = await respond()
    setBusy(null)
    if (answer !== "success") return setFailed({ type, message: answer === "error" ? "NEON BANK answered with an error. Nothing was changed." : NO_CONNECTION })
    const done = apply(account.owner, { type, review: r.id, at: clock(), by: operator, note })
    if (!done.ok) return setFailed({ type, message: done.error })
    setNote("")
  }
  const needsNote = note.trim() === ""
  const reads = clientReadsReview({ ...r, status: "asked" }, t, t ? formatMoney(t.amount) : "")
  const readsRestricted = clientReadsReview({ ...r, status: "restricted" }, t, "")

  return (
    <div className="@container/alert flex min-h-dvh flex-col bg-surface-page">
      <AppBar />
      {/* As a case's (036): the Alerts tab is the way back, the facts at the right of the tabs, the title one row. */}
      <SectionTabs section="alerts" className="px-(--nb-page-px) pt-2" aside={`${name} · ${r.id} · opened ${formatMoment(r.at)}`} />
      <header className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-line-subtle bg-surface-card px-(--nb-page-px) py-2">
        <h1 className="min-w-0 text-xl font-semibold wrap-anywhere">{RULES[r.rule].label}: {whatHappened(t)}</h1>
        <Badge variant={REVIEW_STATUS[r.status].tone}>{REVIEW_STATUS[r.status].label}</Badge>
      </header>

      {newer && (
        <div data-newer-alert className="mx-auto w-full max-w-400 px-(--nb-page-px) pt-(--nb-page-px)">
          <Alert
            role="status"
            tone="warning"
            title={`A new alert for ${name}`}
            action={<span data-density="s"><Button onClick={() => navigate(alertLink(newer.review))}>Open</Button></span>}
          >
            {RULES[newer.review.rule].label}: {whatHappened(newer.transaction)}, {formatMoment(newer.review.at)}
          </Alert>
        </div>
      )}
      {/* Its own width decides the columns, not the window's: in the demo it is a window beside the phone (036). */}
      <main className="mx-auto grid w-full max-w-400 flex-1 grid-cols-1 gap-(--nb-section-gap) p-(--nb-page-px) @min-[80rem]/alert:grid-cols-2 @min-[80rem]/alert:items-start">
        <div className="flex min-w-0 flex-col gap-(--nb-section-gap)">
          <Card as="section" aria-labelledby="what">
            <CardContent><CardTitle as="h2" id="what">What happened</CardTitle></CardContent>
            <CardContent>
              <DetailList
                items={[
                  ["Amount", t ? formatMoney(t.amount) : "—"],
                  [t?.kind === "received" ? "From" : "To", t ? partyName(t.party) : "—"],
                  ["When", t ? formatMoment(t.at) : "—"],
                  ["Comment", t?.comment || "—"],
                  ["Why it is here", RULES[r.rule].explain],
                  ["Transaction", t?.id ?? r.transaction],
                ]}
              />
            </CardContent>
          </Card>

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

          {r.answer && (
            <Card as="section" aria-labelledby="answer">
              <CardContent><CardTitle as="h2" id="answer">The client&apos;s answer</CardTitle></CardContent>
              <CardContent>
                <DetailList
                  items={[
                    ["Where it came from", optionLabel(FUNDS, r.answer.source)],
                    ["Note", r.answer.note || "—"],
                    ["Document", `${r.answer.proof.name}, ${kb(r.answer.proof.bytes)}`],
                  ]}
                />
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-(--nb-section-gap)">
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
                  <li key={x.id} className={`flex items-baseline justify-between gap-3 py-1.5 ${x.id === r.transaction ? "font-semibold" : ""}`}>
                    <span className="min-w-0 truncate">{partyName(x.party)} <span className="text-fg-secondary">· {formatMoment(x.at)}</span></span>
                    <span className="shrink-0 tabular-nums">{x.kind === "received" || x.kind === "top-up" ? "+" : "−"}{formatMoney(x.amount)}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card as="section" aria-labelledby="history">
            <CardContent><CardTitle as="h2" id="history">History</CardTitle></CardContent>
            <CardContent>
              <Timeline>
                {r.history.map((h, i) => (
                  <TimelineItem key={i} tone={STEP[h.type].tone} title={STEP[h.type].title} meta={<>{formatMoment(h.at)}{"by" in h && ` · ${h.by.name} (${h.by.id})`}</>}>
                    {"note" in h && h.note && <p><span className="text-fg-secondary">Internal note: </span>{h.note}</p>}
                  </TimelineItem>
                ))}
              </Timeline>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer aria-label="Decision" className="sticky bottom-0 z-10 border-t border-line-subtle bg-surface-card px-(--nb-page-px) py-3">
        <div className="mx-auto flex max-w-400 flex-col gap-3">
          {failed && <Alert role="alert" tone="error" title="The decision was not sent" action={<Button variant="secondary" onClick={() => decide(failed.type as "review-clear")}>Try Again</Button>}>{failed.message}</Alert>}
          {deciding || restricted ? (
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-64 flex-[1_1_20rem]">
                <Input id="alert-note" label={restricted || !needsNote ? "Internal note" : "Internal note (required to restrict)"} value={note} onChange={(e) => setNote(e.target.value)} maxLength={280} />
              </div>
              {deciding ? (
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" loading={busy === "review-clear"} disabled={Boolean(busy)} onClick={() => decide("review-clear")}>Clear</Button>
                  <Button loading={busy === "review-ask"} disabled={Boolean(busy)} onClick={() => decide("review-ask")}>Ask for Source of Funds</Button>
                  <Button variant="destructive" loading={busy === "review-restrict"} disabled={Boolean(busy) || needsNote} onClick={() => decide("review-restrict")}>Restrict Account</Button>
                </div>
              ) : (
                <Button loading={busy === "review-lift"} disabled={Boolean(busy) || needsNote} onClick={() => decide("review-lift")}>Lift Restriction</Button>
              )}
              <p className="basis-full text-sm text-fg-secondary">
                {restricted ? "The client reads, until it is lifted: " : "Asked, the client reads: "}
                <span className="text-fg-primary">{restricted ? readsRestricted : reads}</span>
              </p>
            </div>
          ) : (
            <p role="status" className="text-sm">{r.status === "asked" ? "Waiting for the client's answer. They read: " + reads : `Cleared. The alert is closed.`}</p>
          )}
        </div>
      </footer>
    </div>
  )
}
