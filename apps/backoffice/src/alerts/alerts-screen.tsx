/*
 * Alerts (decision 035): the second section of the back-office. A review per row: the client, what happened, the
 * rule in words, when, its state; the ones that wait for a decision first. «Needs a decision» or All. A row opens
 * the alert's screen. On a phone the same rows one under another, as the queue (020).
 */
import { useState } from "react"
import { useHeld, useAccounts, useScreenLoad, useStore } from "../prototype.tsx"
import { needsDecision } from "@neon/case"
import { Badge } from "@neon/ui/components/badge"
import { Button } from "@neon/ui/components/button"
import { Card } from "@neon/ui/components/card"
import { EmptyState } from "@neon/ui/components/empty-state"
import { Segmented } from "@neon/ui/components/segmented"
import { Skeleton } from "@neon/ui/components/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowLink } from "@neon/ui/components/table"
import { formatMoment } from "../application/view.ts"
import { follow } from "../navigation.ts"
import { AppBar } from "../shell.tsx"
import { alertLink, alertRows, REVIEW_STATUS, ruleLabel, whatHappened } from "./alerts.ts"

type Show = "needs" | "all"

export function AlertsScreen() {
  const held = useHeld()
  const { accounts } = useAccounts()
  const { state, again } = useScreenLoad(useStore() ? "store" : "alone")
  const [show, setShow] = useState<Show>("needs")
  const all = alertRows(accounts, held)
  const rows = show === "needs" ? all.filter((r) => needsDecision(r.review)) : all
  const waiting = all.filter((r) => needsDecision(r.review)).length

  return (
    <div className="flex min-h-dvh flex-col bg-surface-page">
      <AppBar section="alerts" />
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-(--nb-page-px) pt-5">
        <h1 className="text-xl font-semibold">Alerts</h1>
        {state === "ready" && <p className="text-sm text-fg-secondary tabular-nums">{waiting} {waiting === 1 ? "needs" : "need"} a decision · {all.length} in all</p>}
      </header>
      <main className="flex flex-1 p-(--nb-page-px)">
        <div className="mx-auto flex w-full max-w-400 min-w-0 flex-col gap-(--nb-section-gap)">
          <p className="max-w-180 text-sm text-fg-secondary">
            The bank&apos;s monitoring opens an alert when a payment trips a rule: $10,000.00 or more from another customer, or $2,000.00 or more to someone the client never paid before.
          </p>
          <Card as="section" aria-label="Alerts" className="gap-0 py-0">
            <div data-density="s" className="flex flex-wrap items-center gap-2 border-b border-line-subtle p-3">
              <Segmented label="Show" items={[{ value: "needs", label: "Needs a Decision" }, { value: "all", label: "All" }]} value={show} onValueChange={setShow} />
            </div>
            {state === "loading" ? (
              <div className="flex flex-col gap-3 p-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : state === "error" ? (
              <EmptyState role="alert" tone="error" title="The alerts did not load" actions={<Button onClick={again}>Try Again</Button>}>NEON BANK answered with an error. Try again in a moment.</EmptyState>
            ) : rows.length === 0 ? (
              <EmptyState title={show === "needs" ? "Nothing needs a decision" : "No alerts yet"} actions={show === "needs" && all.length > 0 ? <Button variant="secondary" onClick={() => setShow("all")}>Show All</Button> : undefined}>
                {all.length === 0 ? "When a payment trips a rule, it appears here." : "Every alert is decided or waits for its client."}
              </EmptyState>
            ) : (
              <>
                <div data-density="s" className="hidden md:block">
                  <Table aria-label="Alerts">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Client</TableHead>
                        <TableHead>What happened</TableHead>
                        <TableHead>Rule</TableHead>
                        <TableHead>When</TableHead>
                        <TableHead>State</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rows.map((row) => (
                        <TableRow key={row.review.id} data-alert={row.review.id}>
                          <TableCell className="max-w-72 min-w-48">
                            <span className="flex min-w-0 flex-col gap-0.5">
                              <TableRowLink href={alertLink(row.review)} onClick={follow} className="wrap-anywhere">{row.name}</TableRowLink>
                              <span className="text-xs text-fg-secondary tabular-nums">{row.application?.id ?? row.account.owner}</span>
                            </span>
                          </TableCell>
                          <TableCell className="min-w-56 wrap-anywhere tabular-nums">{whatHappened(row.transaction)}</TableCell>
                          <TableCell className="whitespace-nowrap">{ruleLabel(row.review)}</TableCell>
                          <TableCell className="whitespace-nowrap tabular-nums">{formatMoment(row.review.at)}</TableCell>
                          <TableCell><Badge variant={REVIEW_STATUS[row.review.status].tone}>{REVIEW_STATUS[row.review.status].label}</Badge></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <ul aria-label="Alerts" className="flex flex-col md:hidden">
                  {rows.map((row) => (
                    <li key={row.review.id} data-alert={row.review.id} className="relative flex flex-col gap-1.5 border-b border-line-subtle px-3 py-3 last:border-b-0 has-[a:focus-visible]:focus-ring has-[a:focus-visible]:-outline-offset-2">
                      <a href={alertLink(row.review)} onClick={follow} className="min-w-0 font-semibold wrap-anywhere outline-none after:absolute after:inset-0">{row.name}</a>
                      <span className="text-sm tabular-nums">{whatHappened(row.transaction)}</span>
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-secondary">
                        <span>{ruleLabel(row.review)}</span>
                        <Badge variant={REVIEW_STATUS[row.review.status].tone}>{REVIEW_STATUS[row.review.status].label}</Badge>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        </div>
      </main>
    </div>
  )
}
