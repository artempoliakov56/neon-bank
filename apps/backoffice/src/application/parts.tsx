/*
 * The parts of the application screen (decisions 015, 016): the case in memory, the header, the notice, what was
 * found, the history. Layouts A–C that also used them were deleted on 2026-11-23 (the owner); git keeps them.
 */
import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react"
import { appealWaiting, clientReads, countryName, docTitle, openRequest, optionLabel, PARTS, REJECT_PRESETS, REQUEST_PRESETS, transition, type Action, type Application, type Block, type HistoryEntry, type Moment, type Operator } from "@neon/case"
import { Alert } from "@neon/ui/components/alert"
import { Badge } from "@neon/ui/components/badge"
import { Button } from "@neon/ui/components/button"
import { Input } from "@neon/ui/components/input"
import { Card, CardContent, CardTitle } from "@neon/ui/components/card"
import { DetailList, type Detail } from "@neon/ui/components/detail-list"
import { InfoIcon } from "@neon/ui/components/icons"
import { StatusMark } from "@neon/ui/components/status-mark"
import { Timeline, TimelineItem, type TimelineTone } from "@neon/ui/components/timeline"
import { AppBar, BackLink, SectionTabs } from "../shell.tsx"
import { NO_CONNECTION, useRespond, useStore } from "../prototype.tsx"
import { findings, waitingSince, type Finding } from "./checks.ts"
import { BLOCK_TITLE, duration, formatMoment, STATUS, statusOf, verdict } from "./view.ts"

type Case = {
  application: Application
  /** The moment the screen judges by (findings, waiting time); `clock` dates a decision when it is made. */
  now: Moment
  clock: () => Moment
  /** Who is signed in: every decision names them. */
  operator: Operator
  found: Finding[]
  decide: (action: Action) => void
}
const CaseContext = createContext<Case | null>(null)

/** One case in memory: a decision goes through the model's `transition` and nowhere else. */
export function CaseProvider({ application: initial, now, clock, operator, children }: { application: Application; now: Moment; clock: () => Moment; operator: Operator; children: ReactNode }) {
  // In the demo the store holds the case (decision 021): the client may send again while it is open.
  const store = useStore()
  const live = useSyncExternalStore(store?.subscribe ?? (() => () => {}), () => store?.get(initial.id))
  const [local, setLocal] = useState(initial)
  const application = live ?? local
  function decide(action: Action) {
    // The screen offers only what is allowed: a refusal here is a fault of the screen.
    if (store) {
      const result = store.apply(application.id, action)
      if (!result.ok) throw new Error(result.error)
      return
    }
    const result = transition(application, action)
    if (!result.ok) throw new Error(result.error)
    setLocal(result.application)
  }
  return <CaseContext value={{ application, now, clock, operator, found: findings(application, now), decide }}>{children}</CaseContext>
}

export function useCase() {
  const value = useContext(CaseContext)
  if (!value) throw new Error("useCase outside CaseProvider")
  return value
}

/** A request or a rejection in words: why, what the client reads, what stays inside. */
function reasonRows(entry: HistoryEntry): [label: string, value: string][] {
  if (entry.type !== "request-info" && entry.type !== "reject") return []
  const rejected = entry.type === "reject"
  const why = rejected ? optionLabel(REJECT_PRESETS, entry.reason.preset) : entry.reasons.map((r) => optionLabel(REQUEST_PRESETS, r.preset)).join("; ")
  const texts = rejected ? clientReads({ reject: entry.reason.preset }) : clientReads({ request: entry.reasons.map((r) => r.preset) })
  const notes = (rejected ? [entry.reason] : entry.reasons).map((r) => r.note.trim()).filter(Boolean).join(" ")
  const rows: [string, string][] = [["Reason", why], ["The client reads", texts.join(" ")]]
  return notes ? [...rows, ["Internal note", notes]] : rows
}
const blockList = (blocks: Block[]) => blocks.map((b) => BLOCK_TITLE[b]).join(", ")

export function CaseHeader() {
  const { application: a, now, found } = useCase()
  const status = statusOf(a)
  const last = a.history.at(-1)!
  const when =
    a.status === "in-review"
      ? `Waiting ${duration(waitingSince(a), now)}`
      : a.status === "need-info"
        ? `Waiting for the client ${duration(last.at, now)}`
        : `${status.label} ${formatMoment(last.at)}`
  const result = verdict(found)
  return (
    <>
    <AppBar />
    {/* The tabs (036) are the way back to the queue as it was left, so the button beside the name went; the case's
        facts stand at the right of the tabs, as the queue's counts do; the header is the name's one row. Together
        they cost the page no height: every document and Confirm stays on the first screen (015, 017). */}
    <SectionTabs
      section="applications"
      className="px-(--nb-page-px) pt-2"
      aside={
        <p className="flex min-w-0 flex-wrap gap-x-4 gap-y-1">
          <span>{a.id}</span>
          <span>{when}</span>
          <span>{`${docTitle(a.document.type)}, ${countryName(a.document.country)}`}</span>
          <span className="min-w-0 wrap-anywhere">{a.email}</span>
        </p>
      }
    />
    <header className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-line-subtle bg-surface-card px-(--nb-page-px) py-2">
      <BackLink to="applications" />
      <h1 className="min-w-0 text-xl font-semibold wrap-anywhere">{[a.personal.firstName, a.personal.middleName, a.personal.lastName].filter(Boolean).join(" ")}</h1>
      <Badge variant={status.tone}>{status.label}</Badge>
      {/* Nothing found is said in the list, not a second green badge beside Verified. */}
      {found.length > 0 && <Badge variant={result.tone}>{result.label}</Badge>}
    </header>
    </>
  )
}

/** Said at the top when the case is not simply waiting for the operator. */
export function CaseNotice({ wide }: { wide?: boolean }) {
  const { application: a } = useCase()
  const request = openRequest(a)
  const last = a.history.at(-1)!
  let title: string
  let rows: Detail[]
  if (request?.type === "request-info") {
    title = "Waiting for the Client"
    rows = [["Asked to send again", blockList(request.blocks)], ...reasonRows(request), ["Asked by", `${request.by.name} (${request.by.id})`]]
  } else if (last.type === "resend") {
    title = "The Client Sent Again"
    rows = [["Sent again", blockList(last.blocks)], ["Received", formatMoment(last.at)]]
  } else if (last.type === "reject") {
    title = "Rejected"
    rows = [...reasonRows(last), ["Rejected by", `${last.by.name} (${last.by.id})`]]
  } else return null
  return (
    <Card as="section" variant="outlined" aria-label={title}>
      <CardContent className="flex items-center gap-2">
        <InfoIcon aria-hidden className="size-5 shrink-0 text-info-text" />
        <CardTitle as="h2">{title}</CardTitle>
      </CardContent>
      <CardContent>
        <DetailList items={rows} className={wide ? "grid gap-x-4 gap-y-2 wrap-anywhere @min-[40rem]/case:grid-cols-2 @min-[80rem]/case:grid-cols-4" : "wrap-anywhere"} />
      </CardContent>
    </Card>
  )
}

/** A card of the screen: a title, a verdict beside it, the content. */
export function Panel({ title, lede, aside, children, className }: { title: string; lede?: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Card as="section" aria-label={title} className={className}>
      <CardContent className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <CardTitle as="h2">{title}</CardTitle>
          {lede && <p className="text-fg-secondary">{lede}</p>}
        </div>
        {aside}
      </CardContent>
      <CardContent className="flex flex-col gap-4">{children}</CardContent>
    </Card>
  )
}

/** `named` puts the block's title before each reason; `name` another title, such as the check's. */
export function FindingList({ list, named, name }: { list: Finding[]; named?: boolean; name?: (finding: Finding) => string }) {
  if (list.length === 0) {
    return (
      <p className="flex items-center gap-2 text-sm text-fg-secondary">
        <StatusMark status="done" />
        The automatic checks found nothing
      </p>
    )
  }
  return (
    <ul className="flex flex-col gap-2">
      {list.map(({ block: of, level, text }) => (
        <li key={of + text} className="flex items-start gap-2 text-sm">
          {level === "problem" ? <StatusMark status="failed" className="mt-0.5" /> : <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-warning-text" />}
          <span className="min-w-0 wrap-anywhere">
            <span className="sr-only">{level === "problem" ? "Problem: " : "To look into: "}</span>
            {(named || name) && <span className="font-semibold">{name ? name({ block: of, level, text }) : BLOCK_TITLE[of]}: </span>}
            {text}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** What the bar says once the case is decided or waits for the client. */
export function DecisionActions() {
  const { application: a } = useCase()
  const last = a.history.at(-1)!
  if (appealWaiting(a)) return <AppealDecision />
  return (
    <p className="text-sm text-fg-secondary">
      {a.status === "need-info" ? "No decision until the client sends again" : `${STATUS[a.status].label} on ${formatMoment(last.at)}. The case is closed`}
    </p>
  )
}

const EVENT: Record<HistoryEntry["type"], string> = {
  sent: "Application received",
  verify: "Verified",
  "request-info": "More info requested",
  reject: "Rejected",
  resend: "Sent again by the client",
  appeal: "The client asks for a review",
  reopen: "Opened again for review",
  "keep-rejected": "Rejection kept",
}

/** Each event's colour on the line: what it did to the case. */
const TONE: Record<HistoryEntry["type"], TimelineTone> = { sent: "neutral", resend: "info", "request-info": "warning", verify: "success", reject: "error", appeal: "info", reopen: "warning", "keep-rejected": "error" }

/** What an event says beyond its title, as rows: what was asked, approved, why, what the client reads, what stays inside. */
function details(entry: HistoryEntry): Detail[] {
  const rows: Detail[] = []
  if (entry.type === "request-info") rows.push(["Asked again", blockList(entry.blocks)])
  if (entry.type === "resend") rows.push(["Sent again", blockList(entry.blocks)])
  if (entry.type === "appeal") rows.push(["The client wrote", entry.note])
  if ((entry.type === "reopen" || entry.type === "keep-rejected") && entry.note) rows.push(["Internal note", entry.note])
  if (entry.type === "keep-rejected") rows.push(["The client reads", "We looked at your application again. The decision stands."])
  if (entry.type === "request-info" && entry.approved.length > 0) rows.push(["Approved", entry.approved.map((p) => optionLabel(PARTS, p)).join(", ")])
  rows.push(...reasonRows(entry))
  if ("comments" in entry) for (const { part, text } of entry.comments ?? []) rows.push([`Why ${optionLabel(PARTS, part)} was approved`, text])
  return rows
}

/** The case's history as a timeline (decision 022): before, loose lines of grey text (the owner: «looks bad»). */
export function History() {
  const { application } = useCase()
  return (
    <Panel title="History">
      <Timeline>
        {application.history.map((entry, i) => {
          const rows = details(entry)
          return (
            <TimelineItem
              key={i}
              tone={TONE[entry.type]}
              title={EVENT[entry.type]}
              meta={<>{formatMoment(entry.at)}{"by" in entry && ` · ${entry.by.name} (${entry.by.id})`}</>}
            >
              {rows.length > 0 && <DetailList inline items={rows} className="wrap-anywhere" />}
            </TimelineItem>
          )
        })}
      </Timeline>
    </Panel>
  )
}

/**
 * The client asked to look again at a rejection (2026-11-25): their words, an internal note, and two answers.
 * Reopen puts the case back in review (the three checks again); Keep Rejected needs the note and is final.
 */
function AppealDecision() {
  const { application: a, clock, operator, decide } = useCase()
  const respond = useRespond()
  const [note, setNote] = useState("")
  const [busy, setBusy] = useState<"reopen" | "keep-rejected" | null>(null)
  const [failed, setFailed] = useState("")
  const appeal = appealWaiting(a)!
  async function answer(type: "reopen" | "keep-rejected") {
    if (busy) return
    setBusy(type)
    setFailed("")
    const reply = await respond()
    setBusy(null)
    if (reply !== "success") return setFailed(reply === "error" ? "NEON BANK answered with an error. Nothing was changed." : NO_CONNECTION)
    decide({ type, at: clock(), by: operator, note })
    setNote("")
  }
  return (
    <div data-appeal className="flex w-full flex-col gap-3">
      <p className="wrap-anywhere"><span className="font-semibold">The client asks for a review: </span>{appeal.note}</p>
      {failed && <Alert role="alert" tone="error" title="The decision was not sent">{failed}</Alert>}
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-64 flex-[1_1_20rem]">
          <Input id="appeal-answer-note" label={note.trim() ? "Internal note" : "Internal note (required to keep the rejection)"} value={note} onChange={(e) => setNote(e.target.value)} maxLength={280} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="destructive" loading={busy === "keep-rejected"} disabled={Boolean(busy) || note.trim() === ""} onClick={() => answer("keep-rejected")}>Keep Rejected</Button>
          <Button loading={busy === "reopen"} disabled={Boolean(busy)} onClick={() => answer("reopen")}>Reopen</Button>
        </div>
      </div>
    </div>
  )
}
