/*
 * What the three layouts share (decision 015): the header, what was found, the data of each block, the decision,
 * the history. The layouts differ only in where these stand, so the comparison is about the layout.
 */
import { createContext, useContext, useState, type ReactNode } from "react"
import { clientReads, countryName, docTitle, formatDay, FUNDS, openRequest, optionLabel, PARTS, REJECT_PRESETS, REQUEST_PRESETS, transition, type Action, type Application, type Block, type HistoryEntry, type Moment } from "@neon/case"
import { Badge } from "@neon/ui/components/badge"
import { Button } from "@neon/ui/components/button"
import { Card, CardContent, CardTitle } from "@neon/ui/components/card"
import { ComparisonList } from "@neon/ui/components/comparison-list"
import { DetailList, type Detail } from "@neon/ui/components/detail-list"
import { Dialog } from "@neon/ui/components/dialog"
import { InfoIcon } from "@neon/ui/components/icons"
import { StatusMark } from "@neon/ui/components/status-mark"
import { addressRows, findings, personalRows, receivedAt, waitingSince, type Finding } from "./checks.ts"
import { BLOCK_TITLE, duration, formatBytes, formatMoment, REVIEW, STATUS, verdict } from "./view.ts"

type Case = { application: Application; now: Moment; found: Finding[]; decide: (action: Action) => void }
const CaseContext = createContext<Case | null>(null)

/** One case in memory: a decision goes through the model's `transition` and nowhere else. */
export function CaseProvider({ application: initial, now, children }: { application: Application; now: Moment; children: ReactNode }) {
  const [application, setApplication] = useState(initial)
  function decide(action: Action) {
    const result = transition(application, action)
    // The screen offers only what is allowed: a refusal here is a fault of the screen.
    if (!result.ok) throw new Error(result.error)
    setApplication(result.application)
  }
  return <CaseContext value={{ application, now, found: findings(application, now), decide }}>{children}</CaseContext>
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
  const status = STATUS[a.status]
  const last = a.history.at(-1)!
  const when =
    a.status === "in-review"
      ? `Waiting ${duration(waitingSince(a), now)}`
      : a.status === "need-info"
        ? `Waiting for the client ${duration(last.at, now)}`
        : `${status.label} ${formatMoment(last.at)}`
  const result = verdict(found)
  return (
    <header className="flex flex-col gap-2 border-b border-line-subtle bg-surface-card px-(--nb-page-px) py-4">
      <p className="text-xs font-semibold text-fg-secondary">NEON BANK Back Office</p>
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="min-w-0 text-xl font-semibold wrap-anywhere">{[a.personal.firstName, a.personal.middleName, a.personal.lastName].filter(Boolean).join(" ")}</h1>
        <Badge variant={status.tone}>{status.label}</Badge>
        {/* Nothing found is said in the list, not a second green badge beside Verified. */}
        {found.length > 0 && <Badge variant={result.tone}>{result.label}</Badge>}
      </div>
      <p className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 text-sm text-fg-secondary">
        <span className="tabular-nums">{a.id}</span>
        <span>{when}</span>
        <span>{`${docTitle(a.document.type)}, ${countryName(a.document.country)}`}</span>
        <span className="min-w-0 wrap-anywhere">{a.email}</span>
      </p>
    </header>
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
    rows = [["Asked to send again", blockList(request.blocks)], ...reasonRows(request)]
  } else if (last.type === "resend") {
    title = "The Client Sent Again"
    rows = [["Sent again", blockList(last.blocks)], ["Received", formatMoment(last.at)]]
  } else if (last.type === "reject") {
    title = "Rejected"
    rows = reasonRows(last)
  } else return null
  return (
    <Card as="section" variant="outlined" aria-label={title}>
      <CardContent className="flex items-center gap-2">
        <InfoIcon aria-hidden className="size-5 shrink-0 text-info-text" />
        <CardTitle as="h2">{title}</CardTitle>
      </CardContent>
      <CardContent>
        <DetailList items={rows} className={wide ? "grid gap-x-4 gap-y-2 wrap-anywhere sm:grid-cols-2 xl:grid-cols-4" : "wrap-anywhere"} />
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

/** Only where there is something to say: five green badges in a column tell nothing apart. */
export function BlockVerdict({ block }: { block: Block }) {
  const { application, found } = useCase()
  const own = found.filter((f) => f.block === block)
  const again = receivedAt(application, block) !== application.sentAt
  const result = verdict(own)
  return (
    <span className="flex flex-wrap gap-2 empty:hidden">
      {again && <Badge variant="info">Sent again</Badge>}
      {own.length > 0 && <Badge variant={result.tone}>{result.label}</Badge>}
    </span>
  )
}

/** The reasons, in the order of the page. With a block: only its own. */
export function Findings({ block }: { block?: Block }) {
  const { found } = useCase()
  const list = REVIEW.flatMap((r) => found.filter((f) => f.block === r.block && (!block || block === r.block)))
  return <FindingList list={list} named={!block} />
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

export function BlockData({ block }: { block: Block }) {
  const { application: a } = useCase()
  const details = (items: Detail[]) => <DetailList items={items} className="grid grid-cols-1 gap-3 wrap-anywhere sm:grid-cols-2" />
  switch (block) {
    case "document":
      return details([
        ["Document", `${docTitle(a.document.type)}, ${countryName(a.document.country)}`],
        ["Number", a.document.number],
        ["Expires", formatDay(a.document.expires)],
        ["Photos received", formatMoment(receivedAt(a, "document"))],
      ])
    case "face":
      return details([
        ["Consent to biometric processing", formatMoment(a.face.consentAt)],
        ["Face check done", formatMoment(a.face.checkedAt)],
      ])
    case "personal":
      return <ComparisonList sources={["Typed by client", "Read from document"]} items={personalRows(a)} />
    case "address":
      return (
        <>
          <ComparisonList sources={["Typed by client", "Read from proof"]} items={addressRows(a.address)} />
          {details([
            ["Name on the proof", a.address.proof.read.holder],
            ["Issued", formatDay(a.address.proof.read.issued)],
            ["File", `${a.address.proof.name}, ${formatBytes(a.address.proof.bytes)}`],
          ])}
        </>
      )
    case "background":
      return details([
        ["Country of residence", countryName(a.background.residence)],
        ["Citizenship", countryName(a.background.citizenship)],
        ["Tax residence", countryName(a.background.taxCountry)],
        ["Tax ID", a.background.taxId],
        ["Main source of funds", optionLabel(FUNDS, a.background.funds)],
        ["Politically exposed person", a.background.pep ? "Yes" : "No"],
        ["Confirmed true and complete", formatMoment(a.confirmedAt)],
      ])
  }
}

/** What may be done now. In this slice the decisions are a picture: each says so instead of doing nothing. */
export function DecisionActions() {
  const { application: a } = useCase()
  const [open, setOpen] = useState(false)
  if (a.status !== "in-review") {
    const last = a.history.at(-1)!
    return (
      <p className="text-sm text-fg-secondary">
        {a.status === "need-info" ? "No decision until the client sends again" : `${STATUS[a.status].label} on ${formatMoment(last.at)}. The case is closed`}
      </p>
    )
  }
  return (
    <div className="flex flex-wrap gap-2 max-sm:w-full">
      <Button className="max-sm:grow" onClick={() => setOpen(true)}>Verify</Button>
      <Button variant="secondary" className="max-sm:grow" onClick={() => setOpen(true)}>Request Info</Button>
      <Button variant="destructive" className="max-sm:grow" onClick={() => setOpen(true)}>Reject</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Decisions Come Next"
        description="This is a layout to choose from. Verify, Request Info and Reject start working on the chosen layout."
        actions={<Button onClick={() => setOpen(false)}>Close</Button>}
      />
    </div>
  )
}

export function DecisionBar() {
  const { found } = useCase()
  const problems = found.filter((f) => f.level === "problem").length
  const look = found.length - problems
  const summary = [problems && `${problems} ${problems === 1 ? "problem" : "problems"}`, look && `${look} to look into`].filter(Boolean).join(", ")
  return (
    <footer aria-label="Decision" data-decision className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 border-t border-line-subtle bg-surface-card px-(--nb-page-px) py-3">
      <p className="text-sm font-semibold">{summary || "Nothing found by the checks"}</p>
      <DecisionActions />
    </footer>
  )
}

const EVENT: Record<HistoryEntry["type"], string> = {
  sent: "Application received",
  verify: "Verified",
  "request-info": "More info requested",
  reject: "Rejected",
  resend: "Sent again by the client",
}

export function History() {
  const { application } = useCase()
  return (
    <Panel title="History">
      <ol className="flex flex-col gap-3">
        {application.history.map((entry, i) => (
          <li key={i} className="flex min-w-0 flex-col gap-1 text-sm wrap-anywhere">
            <span className="font-semibold">{EVENT[entry.type]}</span>
            <span className="text-xs text-fg-secondary tabular-nums">{formatMoment(entry.at)}</span>
            {"blocks" in entry && <span className="text-fg-secondary">{blockList(entry.blocks)}</span>}
            {"comments" in entry &&
              entry.comments?.map(({ part, text }) => (
                <span key={part} className="text-fg-secondary">
                  {optionLabel(PARTS, part)}, approved with a comment: {text}
                </span>
              ))}
            {reasonRows(entry).map(([label, value]) => (
              <span key={label} className="text-fg-secondary">
                {label}: {value}
              </span>
            ))}
          </li>
        ))}
      </ol>
    </Panel>
  )
}
