/*
 * Variant D, All Documents, as the owner shaped it (decisions 015, 016): nothing behind a switch or a step, three
 * checks (Personal Information, Face Match, Proof of Address), each confirmed on its own.
 * One document a card: its pictures, then its data with the decision under it in one column. From 768 the pictures
 * stand at the left of the data; from 1200 the cards stand in two columns, Personal Information beside Face Match
 * and Proof of Address, which together are about as tall. No card is stretched to another's height; the decision
 * has the same four rows in every state, so nothing moves.
 * Every picture opens large in the Viewer and pages within its card. Confirm marks a part; the third approval
 * verifies; a request or a rejection is sent by the button in the bar, with what the client will read beside it.
 * A decision goes through the prototype's server (decision 019): while it is sent every control waits; if it is not
 * sent, an alert in the bar says so with Try Again, and the answers stay as they were.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { clientReads, countryName, docTitle, formatDay, FUNDS, optionLabel, PARTS, type Action, type Part } from "@neon/case"
import { Alert } from "@neon/ui/components/alert"
import { Badge } from "@neon/ui/components/badge"
import { Button } from "@neon/ui/components/button"
import { Card, CardContent, CardTitle } from "@neon/ui/components/card"
import { ComparisonList, type Comparison } from "@neon/ui/components/comparison-list"
import { Thumbnail } from "@neon/ui/components/thumbnail"
import { Viewer, type ViewerItem } from "@neon/ui/components/viewer"
import { addressRows, personalRows, receivedAt, type Finding } from "../checks.ts"
import { DocumentPhoto, facePictures, MOVE_SHORT, ProofPhoto } from "../evidence.tsx"
import { CaseHeader, CaseNotice, DecisionActions, FindingList, History, Panel, useCase } from "../parts.tsx"
import { PartDecision } from "../part-decision.tsx"
import { AccountPanel } from "../account-panel.tsx"
import { askedParts, confirmOutcome, problemParts, requestedParts, sendable, startingAnswers, willRead, type Answer, type Answers } from "../review.ts"
import { formatMoment, verdict } from "../view.ts"
import { NO_CONNECTION, useRespond, type Response } from "../../prototype.tsx"

/* The card's areas. One column: title, pictures, data, decision. From 768 the pictures take a fixed column at the left.
   Every width here is the screen's own (`@container/case`), not the window's: in the demo the back-office is a
   window about 1024 wide inside a 1440 page, and the page's breakpoints put two squeezed columns in it (036). */
const CARD = [
  "grid min-w-0 grid-cols-1 gap-x-5 gap-y-3 px-(--card-spacing) [grid-template-areas:'head'_'media'_'text'_'act']",
  "@min-[48rem]/case:grid-cols-[14.5rem_minmax(0,1fr)] @min-[48rem]/case:grid-rows-[auto_1fr_auto] @min-[48rem]/case:[grid-template-areas:'head_text'_'media_text'_'media_act']",
  "@min-[80rem]/case:grid-cols-[12.5rem_minmax(0,1fr)] @min-[87.5rem]/case:grid-cols-[14.5rem_minmax(0,1fr)]",
].join(" ")

function PartCard({ part, answers, media, children, decision }: { part: Part; answers: Answers; media: ReactNode; children: ReactNode; decision: ReactNode }) {
  const { application, found } = useCase()
  const { label, blocks } = PARTS.find((p) => p.value === part)!
  const own = found.filter((f) => blocks.includes(f.block))
  const said = own.filter((f) => !f.field)
  const answer = answers[part]
  const asked = askedParts(application).includes(part)
  const again = blocks.some((b) => receivedAt(application, b) !== application.sentAt)
  const result = verdict(own)
  const open = application.status === "in-review"
  return (
    <Card as="section" aria-label={label} data-part-card={part} className={CARD}>
      <CardContent className="flex min-w-0 flex-wrap items-start justify-between gap-2 px-0 [grid-area:head]">
        {/* Takes the focus after a decision from this card closed the case: its badge says what happened (036). */}
        <CardTitle as="h2" tabIndex={-1} className="outline-none focus-visible:focus-ring">{label}</CardTitle>
        <span className="flex flex-wrap gap-2 empty:hidden">
          {!open && answer.confirmed && <Badge variant={answer.choice === "approve" ? "success" : "error"}>{answer.choice === "approve" ? "Approved" : "Not approved"}</Badge>}
          {answer.earlier && <Badge variant="success">Approved by {answer.earlier.by.name}</Badge>}
          {asked && <Badge variant="warning">Asked again</Badge>}
          {again && <Badge variant="info">Sent again</Badge>}
          {own.length > 0 && <Badge variant={result.tone}>{result.label}</Badge>}
        </span>
      </CardContent>
      <div className="min-w-0 [grid-area:media]">{media}</div>
      <CardContent className="flex min-w-0 flex-col gap-3 px-0 [grid-area:text]">
        {/* At the top, so it is not approved unseen; a finding about a row is marked in that row. */}
        {said.length > 0 && <FindingList list={said} />}
        {children}
      </CardContent>
      {open && <div className="min-w-0 [grid-area:act]">{decision}</div>}
    </Card>
  )
}

/** A card's pictures and its own viewer: `layout` places the thumbnails, each opening the viewer at its place. */
function Gallery({ items, layout }: { items: ViewerItem[]; layout: (thumb: (index: number, className?: string) => ReactNode) => ReactNode }) {
  const [shown, setShown] = useState<number | null>(null)
  const thumb = (index: number, className?: string) => (
    <Thumbnail key={items[index]!.label} label={items[index]!.label} onOpen={() => setShown(index)} className={className}>
      {items[index]!.picture}
    </Thumbnail>
  )
  return (
    <>
      {layout(thumb)}
      <Viewer items={items} index={shown} onIndexChange={setShown} />
    </>
  )
}

const plain = (label: string, value: string): Comparison => ({ label, value, reference: value, differs: false })

/** Each row gets the marks of the part's findings about it: red for a problem, amber for one to look into. */
function marked(part: Part, found: Finding[], items: Comparison[]): Comparison[] {
  const { blocks } = PARTS.find((p) => p.value === part)!
  return items.map((item) => {
    const marks = found
      .filter((f) => f.field === item.label && f.mark && blocks.includes(f.block))
      .map((f) => ({ text: f.mark!, tone: f.level === "problem" ? ("error" as const) : ("warning" as const) }))
    return marks.length ? { ...item, marks } : item
  })
}
const sendLabel = (action: Extract<Action, { type: "request-info" | "reject" }>, parts: { label: string }[]) =>
  action.type === "reject" ? "Reject Application" : parts.length === 1 ? `Request ${parts[0]!.label} Again` : `Request ${parts.length} Checks Again`

export function AllDocuments() {
  const { application: a, now, clock, operator, decide, found } = useCase()
  const [answers, setAnswers] = useState(() => startingAnswers(a))
  // In the demo the client may send again while the case is open (decision 021): the check then starts again, with
  // what was approved before. Only a resend does this; the operator's own decisions keep the screen as it is.
  const [seen, setSeen] = useState(a.history.length)
  if (seen !== a.history.length) {
    setSeen(a.history.length)
    if (a.history.at(-1)?.type === "resend") setAnswers(startingAnswers(a))
  }
  const status = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLElement>(null)
  // Set when a decision went: where the focus goes once the screen that shows it is drawn, not a frame after the press
  // (a frame was sometimes too early and the focus fell to the bar being replaced: 035, 036).
  const focusResult = useRef<Part | "bar" | null>(null)
  // The card that stays in place while a decision closes the case and every card loses its decision (036, 2026-11-30:
  // on a phone the page jumped by hundreds of pixels and the focus fell to the page).
  const anchor = useRef<{ card: HTMLElement; top: number } | null>(null)
  function keepInPlace(from: Part | "bar") {
    const cards = [...document.querySelectorAll<HTMLElement>("[data-part-card]")]
    const card = from === "bar" ? cards.find((c) => c.getBoundingClientRect().bottom > 96) : cards.find((c) => c.dataset.partCard === from)
    anchor.current = card ? { card, top: card.getBoundingClientRect().top } : null
  }
  useLayoutEffect(() => {
    const from = focusResult.current
    if (!from) return
    focusResult.current = null
    const kept = anchor.current
    anchor.current = null
    if (kept?.card.isConnected) {
      const box = kept.card.getBoundingClientRect()
      // Its head where it was; but if the card, shorter now, would end above the window, its head at the top instead.
      const moved = box.bottom - (box.top - kept.top) < 96 ? box.top - 16 : box.top - kept.top
      if (Math.abs(moved) >= 1) window.scrollTo({ top: window.scrollY + moved, behavior: "instant" })
    }
    const head = from === "bar" ? null : document.querySelector<HTMLElement>(`[data-part-card="${from}"] h2`)
    ;(head ?? status.current)?.focus({ preventScroll: true })
  }, [a.history.length])
  // A decision that was not sent: the focus goes to Try Again (the pressed button may have been replaced).
  const focusRetry = useRef(false)
  useEffect(() => {
    if (!focusRetry.current) return
    focusRetry.current = false
    const retry = [...(bar.current?.querySelectorAll<HTMLElement>("[role=alert] button") ?? [])].at(-1)
    retry?.focus({ preventScroll: true })
  })
  const respond = useRespond()
  // A second press in the same moment would send twice: the model refuses it, and the screen would break (review, 1).
  const sending = useRef(false)
  /** Who is sending: the bar's button, or the part whose Confirm verifies. */
  const [busy, setBusy] = useState<Part | "bar" | null>(null)
  /** The last decision that was not sent, and why: for the bar's alert and its Try Again. */
  const [failed, setFailed] = useState<{ answer: Exclude<Response, "success">; from: Part | "bar" } | null>(null)

  // Any change makes a failed decision stale: Try Again must not send what the answers no longer say.
  const change = (part: Part, patch: Partial<Answer>) => {
    setFailed(null)
    setAnswers((all) => ({ ...all, [part]: { ...all[part], ...patch } }))
  }

  function act(action: Action, from: Part | "bar") {
    if (sending.current) return
    sending.current = true
    setBusy(from)
    setFailed(null)
    void respond().then((answer) => {
      sending.current = false
      setBusy(null)
      if (answer !== "success") {
        focusRetry.current = true
        setFailed({ answer, from })
        return
      }
      // The controls of a closed case are gone: the card stays where it stood, and the focus goes to what happened,
      // without scrolling, once it is drawn (the layout effect above).
      keepInPlace(from)
      focusResult.current = from
      // Dated when the server took it, not when the button was pressed.
      decide({ ...action, at: clock() })
    })
  }

  // The third approval sends Verify; the part stays open until the server took it, so a failure leaves it as it was.
  function confirm(part: Part) {
    const verify = confirmOutcome(answers, part, clock(), operator, problemParts(found))
    if (verify) act(verify, part)
    else change(part, { confirmed: true })
  }

  const card = (part: Part, media: ReactNode, data: ReactNode) => (
    <PartCard
      part={part}
      answers={answers}
      media={media}
      decision={
        <PartDecision part={part} answers={answers} onChange={(patch) => change(part, patch)} onConfirm={() => confirm(part)} sending={busy === part} locked={busy !== null} />
      }
    >
      {data}
    </PartCard>
  )

  const sides = a.document.photos.map(({ side }) => ({
    label: `${side === "front" ? "Front" : "Back"} of the document`,
    picture: <DocumentPhoto application={a} side={side} />,
  }))
  const personal = card(
    "personal",
    <Gallery
      items={sides}
      layout={(thumb) => (
        <div className="flex gap-2 @min-[48rem]/case:flex-col">{sides.map((_, i) => thumb(i, "w-[calc(50%-var(--spacing))] @min-[48rem]/case:w-full"))}</div>
      )}
    />,
    // One list, so every row has the same label column and a line under it (the owner: three lists were crooked).
    <ComparisonList
      collapseSame
      sources={["Typed", "Document"]}
      items={marked("personal", found, [
        plain("Document", `${docTitle(a.document.type)}, ${countryName(a.document.country)}`),
        plain("Number", a.document.number),
        plain("Expires", formatDay(a.document.expires)),
        ...personalRows(a, now.slice(0, 10)),
        plain("Residence", countryName(a.background.residence)),
        plain("Citizenship", countryName(a.background.citizenship)),
        plain("Source of funds", optionLabel(FUNDS, a.background.funds)),
        plain("Politically exposed", a.background.pep ? "Yes" : "No"),
      ])}
    />
  )

  const faces = facePictures(a)
  const face = card(
    "face",
    <Gallery
      items={faces}
      layout={(thumb) => (
        <div className="flex w-full max-w-60 flex-col gap-2">
          {/* The two to compare, large; the four moves under them, small: they show a live person, not who it is. */}
          <div className="grid grid-cols-2 gap-2">
            {[0, 1].map((i) => (
              <figure key={i} className="flex min-w-0 flex-col gap-1">
                {thumb(i)}
                <figcaption className="text-xs text-fg-secondary">{i === 0 ? "On the document" : "At the face check"}</figcaption>
              </figure>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {faces.slice(2).map((frame, k) => (
              <figure key={frame.label} className="flex min-w-0 flex-col gap-1">
                {thumb(k + 2)}
                <figcaption className="truncate text-xs text-fg-secondary">{frame.move ? MOVE_SHORT[frame.move] : ""}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}
    />,
    <ComparisonList
      collapseSame
      sources={["", ""]}
      items={[plain("Biometric consent", formatMoment(a.face.consentAt)), plain("Face check done", formatMoment(a.face.checkedAt))]}
    />
  )

  const bill = [{ label: "Proof of address", picture: <ProofPhoto application={a} /> }]
  const address = card(
    "address",
    <Gallery items={bill} layout={(thumb) => thumb(0, "w-44 @min-[48rem]/case:w-full")} />,
    <ComparisonList
      collapseSame
      sources={["Typed", "Proof"]}
      items={marked("address", found, [...addressRows(a.address), plain("Name on the proof", a.address.proof.read.holder), plain("Issued", formatDay(a.address.proof.read.issued))])}
    />
  )

  const confirmed = PARTS.filter((p) => answers[p.value].confirmed).length
  const ready = sendable(answers, clock(), operator)
  const send = ready ? sendLabel(ready, requestedParts(answers)) : ""
  function retry() {
    if (!failed) return
    if (failed.from !== "bar") confirm(failed.from)
    else if (ready) act(ready, "bar")
  }
  const reads = (ready ? clientReads(ready.type === "reject" ? { reject: ready.reason.preset } : { request: ready.reasons.map((r) => r.preset) }) : willRead(answers)).join(" ")
  // Named by the three checks, in their order: one column puts the last of them far down.
  const ordered = PARTS.flatMap((p) => found.filter((f) => p.blocks.includes(f.block)))
  const column = "contents @min-[80rem]/case:flex @min-[80rem]/case:min-w-0 @min-[80rem]/case:flex-1 @min-[80rem]/case:flex-col @min-[80rem]/case:gap-(--nb-section-gap)"

  return (
    <div className="@container/case flex min-h-dvh flex-col bg-surface-page">
      <CaseHeader />
      <main className="flex flex-1 p-(--nb-page-px)">
        <div className="mx-auto flex w-full max-w-400 min-w-0 flex-col gap-(--nb-section-gap)">
          <CaseNotice wide />
          <div className="@min-[48rem]/case:hidden">
            <Panel title="What to Check">
              <FindingList list={ordered} name={(f) => PARTS.find((p) => p.blocks.includes(f.block))!.label} />
            </Panel>
          </div>
          <div data-parts className="flex flex-col gap-(--nb-section-gap) @min-[80rem]/case:flex-row @min-[80rem]/case:items-start">
            <div className={column}>{personal}</div>
            <div className={column}>
              {face}
              {address}
            </div>
          </div>
          {/* What the verdict opened (035): the account, its alerts. */}
          <AccountPanel application={a} />
          <History />
        </div>
      </main>
      {/*
        The decision bar (022). Thin while nothing is ready: how many parts are confirmed. When there is something to
        send it rises from the bottom as a raised panel: what it does, what the client will read, the button, large.
        It was a button at the end of a thin bar, easy to miss (the owner).
      */}
      <footer ref={bar} aria-label="Decision" data-decision data-ready={(a.status === "in-review" && ready !== null) || undefined} className="sticky bottom-0 z-10">
        {a.status === "in-review" && (ready || failed) ? (
          <div className="px-(--nb-page-px) pb-3">
            <div className="mx-auto flex max-w-400 flex-col gap-3 rounded-(--nb-radius-block) bg-surface-card p-4 shadow-popover ring-1 ring-line-subtle motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-200">
              {failed && (
                <Alert
                  role="alert"
                  tone="error"
                  title="The decision was not sent"
                  action={
                    <Button variant="secondary" onClick={retry}>
                      Try Again
                    </Button>
                  }
                >
                  {failed.answer === "error" ? "NEON BANK answered with an error. Nothing was changed, your answers are kept." : NO_CONNECTION}
                </Alert>
              )}
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                <div ref={status} tabIndex={-1} role="status" className="flex min-w-0 flex-[1_1_20rem] flex-col gap-1 outline-none focus-visible:focus-ring">
                  <span className="text-xs font-semibold text-fg-secondary">
                    {confirmed} of {PARTS.length} confirmed{ready ? " · ready to send" : ""}
                  </span>
                  {send && <span className="text-base font-semibold">{send}</span>}
                  {/* Said in the live region, so a screen reader hears the button appear (review, 12). */}
                  {send && <span className="sr-only">Ready to send: {send}.</span>}
                  {reads && (
                    <span data-reads className="min-w-0 text-sm wrap-anywhere">
                      <span className="text-fg-secondary">The client will read: </span>
                      {reads}
                    </span>
                  )}
                </div>
                {ready && (
                  <div data-density="l" className="max-sm:w-full @min-[40rem]/case:min-w-64">
                    <Button block variant={ready.type === "reject" ? "destructive" : "primary"} loading={busy === "bar"} disabled={busy !== null && busy !== "bar"} onClick={() => act(ready, "bar")}>
                      {send}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line-subtle bg-surface-card px-(--nb-page-px) py-3">
            <div ref={status} tabIndex={-1} role="status" className="flex min-h-5 min-w-0 flex-1 flex-wrap gap-x-4 gap-y-1 text-sm outline-none focus-visible:focus-ring">
              {a.status === "in-review" ? (
                <>
                  <span className="font-semibold">{confirmed} of {PARTS.length} confirmed</span>
                  {reads ? (
                    <span data-reads className="min-w-0 text-fg-secondary wrap-anywhere">The client will read: {reads}</span>
                  ) : (
                    // On a phone this line is a third of the bar: the cards say it anyway.
                    <span data-reads className="text-fg-secondary max-sm:hidden">The decision follows from the three checks</span>
                  )}
                </>
              ) : (
                <DecisionActions />
              )}
            </div>
          </div>
        )}
      </footer>
    </div>
  )
}
