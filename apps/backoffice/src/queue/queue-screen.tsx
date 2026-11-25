/*
 * The queue (decision 020, slice 4 of 013; newest first since 036): who is waiting, and who has waited longest (the operator's first
 * question). One table in S under a toolbar in S (013); on a phone the same rows as a list. A row opens its case;
 * the query stays in the URL, so Back returns to the same view. States: loading (skeleton rows), an error with
 * Try Again, no applications at all, none in this status, none matching the search.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { appealWaiting, countryName, docTitle, formatDay, type Application } from "@neon/case"
import { Alert } from "@neon/ui/components/alert"
import { Badge } from "@neon/ui/components/badge"
import { EmptyState } from "@neon/ui/components/empty-state"
import { Button } from "@neon/ui/components/button"
import { Card } from "@neon/ui/components/card"
import { SearchIcon } from "@neon/ui/components/icons"
import { Input } from "@neon/ui/components/input"
import { Select } from "@neon/ui/components/select"
import { Skeleton } from "@neon/ui/components/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowLink, TableSort } from "@neon/ui/components/table"
import { duration, statusOf, verdict } from "../application/view.ts"
import { follow } from "../navigation.ts"
import { AppBar, SectionTabs } from "../shell.tsx"
import { useHeld, useScreenLoad, useStore, useTime } from "../prototype.tsx"
import { DEFAULT_QUERY, FOUND_FILTERS, PAGE_SIZE, readQuery, select, STATUS_FILTERS, toRow, writeQuery, type Query, type Row, type Sort } from "./queue.ts"

/** Where the case screen's «Applications» goes back to: the queue as it was left. */
export const QUEUE_KEY = "nb-backoffice-queue"

const caseLink = (application: Application) => `?case=${application.id}`

/** «Waiting» in words, by status: for the operator, for the client, or the day of the decision. */
function waiting({ application, since }: Row, now: string) {
  if (application.status === "in-review") {
    const again = application.history.at(-1)?.type === "resend"
    return { text: duration(since, now), note: again ? "Sent again" : "" }
  }
  if (application.status === "need-info") return { text: duration(since, now), note: "For the client" }
  // A rejection the client asked to look at again waits for the operator since the request (2026-11-25).
  if (appealWaiting(application)) return { text: duration(since, now), note: "" }
  return { text: formatDay(since.slice(0, 10)), note: statusOf(application).label }
}

/** What was found: the verdict, and the first reason in words, so the operator can sort the work by eye. */
function Found({ row }: { row: Row }) {
  if (row.found.length === 0) return <span className="text-fg-secondary">Nothing found</span>
  const result = verdict(row.found)
  const first = row.found.find((f) => f.level === "problem") ?? row.found[0]!
  return (
    <span className="flex min-w-0 flex-col items-start gap-1">
      <Badge variant={result.tone}>{result.label}</Badge>
      <span className="text-xs text-fg-secondary wrap-anywhere">
        {first.text}
        {row.found.length > 1 ? ` and ${row.found.length - 1} more` : ""}
      </span>
    </span>
  )
}

const documentOf = ({ application: a }: Row) => `${docTitle(a.document.type)}, ${countryName(a.document.country)}`

export function QueueScreen({ missing }: { missing?: string }) {
  const held = useHeld()
  // Another data set asks the server again; in the demo a change in the store is news, not a new load (021).
  const source = useStore() ? "store" : held
  const { now } = useTime()
  const [query, setQuery] = useState<Query>(() => readQuery(new URLSearchParams(window.location.search)))

  // The «Screen» switch says the state at once; Try Again or another data set loads again (022).
  const { state, again } = useScreenLoad(source)

  // The query in the URL (Back from a case returns to it) and for the case screen's link back.
  useEffect(() => {
    const search = writeQuery(query)
    // An unknown case keeps its address while it is said above the queue: rewriting it would redraw the plain queue.
    if (!missing) window.history.replaceState(null, "", search || window.location.pathname)
    try {
      sessionStorage.setItem(QUEUE_KEY, search)
    } catch {
      // Without storage the link back opens the default queue.
    }
  }, [query, missing])

  // Judged at the scene's moment alone, at the real one in the demo; a minute's difference does not change a finding.
  const rows = useMemo(() => held.map((a) => toRow(a, now)), [held, now.slice(0, 16)])
  const shown = select(rows, query)
  // Any change but the page starts again at page 1.
  const change = (patch: Partial<Query>) => setQuery((q) => ({ ...q, page: 1, ...patch }))
  const sortBy = (sort: Sort) =>
    change(query.sort === sort ? { direction: query.direction === "ascending" ? "descending" : "ascending" } : { sort, direction: sort === "name" ? "ascending" : DEFAULT_QUERY.direction })
  const direction = (sort: Sort) => (query.sort === sort ? query.direction : null)
  const filtered = query.status !== DEFAULT_QUERY.status || query.found !== DEFAULT_QUERY.found || query.search.trim() !== ""

  return (
    <div className="flex min-h-dvh flex-col bg-surface-page">
      <AppBar />
      <main className="flex flex-1 px-(--nb-page-px) pt-2 pb-(--nb-page-px)">
        <div className="mx-auto flex w-full max-w-400 min-w-0 flex-col gap-(--nb-section-gap)">
          {/* The chosen tab names the page (036); the heading stays for a screen reader. */}
          <h1 className="sr-only">Applications</h1>
          {missing && (
            <Alert tone="info" title={`There is no application ${missing}`}>
              It may have been opened from an old link. Choose one below.
            </Alert>
          )}
          <div className="flex min-w-0 flex-col">
          <SectionTabs
            section="applications"
            aside={state === "ready" && held.length > 0 ? `${shown.counts["in-review"]} in review · ${shown.counts["need-info"]} waiting for the client` : undefined}
          />
          <Card as="section" aria-label="Applications" className="gap-0 py-0">
            <div data-density="s" className="flex flex-wrap items-center gap-2 border-b border-line-subtle p-3">
              <div className="min-w-0 basis-full lg:flex-[0_1_26rem]">
                <Input
                  inRow
                  icon={<SearchIcon />}
                  label="Search by name, number or e-mail"
                  value={query.search}
                  onChange={(event) => change({ search: event.target.value })}
                  onClear={() => change({ search: "" })}
                />
              </div>
              <div className="min-w-0 flex-1 lg:flex-[0_0_13rem]">
                <Select
                  inRow
                  label="Status"
                  items={STATUS_FILTERS.map((f) => ({ value: f.value, label: `${f.label} (${shown.counts[f.value]})` }))}
                  value={query.status}
                  onValueChange={(status) => change({ status: status as Query["status"] })}
                />
              </div>
              <div className="min-w-0 flex-1 lg:flex-[0_0_13rem]">
                <Select inRow label="What was found" items={FOUND_FILTERS} value={query.found} onValueChange={(found) => change({ found: found as Query["found"] })} />
              </div>
            </div>
            <Body now={now} state={state} retry={again} held={held.length} shown={shown} query={query} filtered={filtered} change={change} sortBy={sortBy} direction={direction} />
          </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

type BodyProps = {
  now: string
  state: "loading" | "ready" | "error"
  retry: () => void
  held: number
  shown: ReturnType<typeof select>
  query: Query
  filtered: boolean
  change: (patch: Partial<Query>) => void
  sortBy: (sort: Sort) => void
  direction: (sort: Sort) => "ascending" | "descending" | null
}

function Body({ now, state, retry, held, shown, query, filtered, change, sortBy, direction }: BodyProps) {
  if (state === "loading") return <QueueSkeleton />
  if (state === "error") {
    return (
      <EmptyState role="alert" tone="error" title="The applications did not load" actions={<Button onClick={retry}>Try Again</Button>}>
        NEON BANK answered with an error. Try again in a moment.
      </EmptyState>
    )
  }
  if (held === 0) return <Empty title="No applications yet" text="When a client sends an application, it appears here." />
  if (shown.total === 0) {
    const status = STATUS_FILTERS.find((f) => f.value === query.status)!.label
    return query.search.trim() ? (
      <Empty tone="search" title={`No application matches «${query.search.trim()}»`} text="Check the spelling, or search by the number or the e-mail." action={<Button variant="secondary" onClick={() => change({ search: "" })}>Clear Search</Button>} />
    ) : (
      <Empty title={query.status === "in-review" ? "Nothing waits for review" : `No applications: ${status}`} text="Other applications are under other filters." action={<Button variant="secondary" onClick={() => change({ status: "all", found: "any" })}>Show All</Button>} />
    )
  }
  const from = (shown.page - 1) * PAGE_SIZE + 1
  const to = from + shown.rows.length - 1
  return (
    <>
      {/* From 768: the table. Document is a column from 1024; below it stands under the name. */}
      <div data-density="s" className="hidden md:block">
        <Table aria-label="Applications" aria-describedby="queue-count">
          <TableHeader>
            <TableRow>
              <TableSort direction={direction("name")} onSort={() => sortBy("name")}>
                Applicant
              </TableSort>
              <TableHead>Status</TableHead>
              <TableSort direction={direction("waiting")} onSort={() => sortBy("waiting")}>
                Waiting
              </TableSort>
              <TableHead className="hidden lg:table-cell">Document</TableHead>
              <TableHead>What was found</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.rows.map((row) => {
              const a = row.application
              const wait = waiting(row, now)
              return (
                <TableRow key={a.id} data-case={a.id}>
                  <TableCell className="max-w-72 min-w-48">
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <TableRowLink href={caseLink(a)} onClick={follow} className="wrap-anywhere">
                        {row.name}
                      </TableRowLink>
                      <span className="text-xs text-fg-secondary tabular-nums">{a.id}</span>
                      <span className="text-xs text-fg-secondary lg:hidden">{documentOf(row)}</span>
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusOf(a).tone}>{statusOf(a).label}</Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className="flex flex-col gap-0.5">
                      <span className="tabular-nums">{wait.text}</span>
                      {wait.note && <span className="text-xs text-fg-secondary">{wait.note}</span>}
                    </span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">{documentOf(row)}</TableCell>
                  <TableCell className="max-w-80 min-w-40">
                    <Found row={row} />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
      {/* A phone: the same rows, one under another, each a link. */}
      <ul aria-label="Applications" aria-describedby="queue-count" className="flex flex-col md:hidden">
        {shown.rows.map((row) => {
          const a = row.application
          const wait = waiting(row, now)
          return (
            <li key={a.id} data-case={a.id} className="relative flex flex-col gap-1.5 border-b border-line-subtle px-3 py-3 last:border-b-0 has-[a:focus-visible]:focus-ring has-[a:focus-visible]:-outline-offset-2">
              <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <a href={caseLink(a)} onClick={follow} className="min-w-0 font-semibold wrap-anywhere outline-none after:absolute after:inset-0">
                  {row.name}
                </a>
                <span className="text-sm whitespace-nowrap tabular-nums">{wait.text}</span>
              </span>
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-secondary">
                <span className="tabular-nums">{a.id}</span>
                <Badge variant={statusOf(a).tone}>{statusOf(a).label}</Badge>
                {wait.note && a.status !== "verified" && a.status !== "rejected" && <span>{wait.note}</span>}
              </span>
              <span className="text-xs text-fg-secondary">{documentOf(row)}</span>
              <Found row={row} />
            </li>
          )
        })}
      </ul>
      <div data-density="s" className="flex flex-wrap items-center justify-between gap-2 border-t border-line-subtle p-3">
        <p id="queue-count" role="status" className="text-sm text-fg-secondary tabular-nums">
          {shown.pages > 1 ? `${from}–${to} of ${shown.total}` : `${shown.total} ${shown.total === 1 ? "application" : "applications"}`}
          {filtered && " · filtered"}
        </p>
        {shown.pages > 1 && (
          <nav aria-label="Pages" className="flex items-center gap-2">
            <Button variant="secondary" disabled={shown.page === 1} onClick={() => change({ page: shown.page - 1 })}>
              Previous
            </Button>
            <span className="text-sm text-fg-secondary tabular-nums">
              Page {shown.page} of {shown.pages}
            </span>
            <Button variant="secondary" disabled={shown.page === shown.pages} onClick={() => change({ page: shown.page + 1 })}>
              Next
            </Button>
          </nav>
        )}
      </div>
    </>
  )
}

/** The queue's empty states on the kit's EmptyState (022), with their one action in S. */
function Empty({ title, text, action, tone }: { title: string; text: string; action?: ReactNode; tone?: "search" }) {
  return (
    <EmptyState tone={tone} title={title} actions={action && <span data-density="s">{action}</span>}>
      {text}
    </EmptyState>
  )
}

function QueueSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col">
      <p role="status" className="sr-only">
        Loading the applications…
      </p>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-line-subtle px-3 py-3 last:border-b-0">
          <span className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-4 w-48 max-w-full" />
            <Skeleton className="h-3 w-24" />
          </span>
          <Skeleton className="hidden h-5 w-20 md:block" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="hidden h-5 w-32 md:block" />
        </div>
      ))}
    </div>
  )
}
