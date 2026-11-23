/*
 * Variant D, All Documents, as the owner shaped it (decisions 015, 016): nothing behind a switch or a step, three
 * checks (Personal Information, Face Match, Proof of Address), each confirmed on its own.
 * One document a card: its pictures, then its data with the decision under it in one column. From 768 the pictures
 * stand at the left of the data; from 1200 the cards stand in two columns, Personal Information beside Face Match
 * and Proof of Address, which together are about as tall. No card is stretched to another's height; the decision
 * has the same four rows in every state, so nothing moves.
 * Every picture opens large in the Viewer and pages within its card. Confirm marks a part; the third approval
 * verifies; a request or a rejection is sent by the button in the bar, with what the client will read beside it.
 */
import { useRef, useState, type ReactNode } from "react"
import { clientReads, countryName, docTitle, formatDay, FUNDS, optionLabel, PARTS, type Action, type Part } from "@neon/case"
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
import { askedParts, confirmOutcome, problemParts, requestedParts, sendable, startingAnswers, willRead, type Answer, type Answers } from "../review.ts"
import { formatMoment, verdict } from "../view.ts"

/* The card's areas. One column: title, pictures, data, decision. From 768 the pictures take a fixed column at the left. */
const CARD = [
  "grid min-w-0 grid-cols-1 gap-x-5 gap-y-3 px-(--card-spacing) [grid-template-areas:'head'_'media'_'text'_'act']",
  "md:grid-cols-[14.5rem_minmax(0,1fr)] md:grid-rows-[auto_1fr_auto] md:[grid-template-areas:'head_text'_'media_text'_'media_act']",
  "xl:grid-cols-[12.5rem_minmax(0,1fr)] min-[87.5rem]:grid-cols-[14.5rem_minmax(0,1fr)]",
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
    <Card as="section" aria-label={label} className={CARD}>
      <CardContent className="flex min-w-0 flex-wrap items-start justify-between gap-2 px-0 [grid-area:head]">
        <CardTitle as="h2">{label}</CardTitle>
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
  const status = useRef<HTMLDivElement>(null)
  // A second press in the same moment would send twice: the model refuses it, and the screen would break (review, 1).
  const sending = useRef(false)

  const change = (part: Part, patch: Partial<Answer>) => setAnswers((all) => ({ ...all, [part]: { ...all[part], ...patch } }))

  function act(action: Action) {
    if (sending.current) return
    sending.current = true
    decide(action)
    // The controls of a closed case are gone: focus goes to what happened.
    requestAnimationFrame(() => status.current?.focus())
  }

  function confirm(part: Part) {
    const verify = confirmOutcome(answers, part, clock(), operator, problemParts(found))
    change(part, { confirmed: true })
    if (verify) act(verify)
  }

  const card = (part: Part, media: ReactNode, data: ReactNode) => (
    <PartCard
      part={part}
      answers={answers}
      media={media}
      decision={<PartDecision part={part} answers={answers} onChange={(patch) => change(part, patch)} onConfirm={() => confirm(part)} />}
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
        <div className="flex gap-2 md:flex-col">{sides.map((_, i) => thumb(i, "w-[calc(50%-var(--spacing))] md:w-full"))}</div>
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
        plain("Tax residence", countryName(a.background.taxCountry)),
        plain("Tax ID", a.background.taxId),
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
      items={[plain("Consent to biometric processing", formatMoment(a.face.consentAt)), plain("Face check done", formatMoment(a.face.checkedAt))]}
    />
  )

  const bill = [{ label: "Proof of address", picture: <ProofPhoto application={a} /> }]
  const address = card(
    "address",
    <Gallery items={bill} layout={(thumb) => thumb(0, "w-44 md:w-full")} />,
    <ComparisonList
      collapseSame
      sources={["Typed", "Proof"]}
      items={marked("address", found, [...addressRows(a.address), plain("Name on the proof", a.address.proof.read.holder), plain("Issued", formatDay(a.address.proof.read.issued))])}
    />
  )

  const confirmed = PARTS.filter((p) => answers[p.value].confirmed).length
  const ready = sendable(answers, clock(), operator)
  const send = ready ? sendLabel(ready, requestedParts(answers)) : ""
  const reads = (ready ? clientReads(ready.type === "reject" ? { reject: ready.reason.preset } : { request: ready.reasons.map((r) => r.preset) }) : willRead(answers)).join(" ")
  // Named by the three checks, in their order: one column puts the last of them far down.
  const ordered = PARTS.flatMap((p) => found.filter((f) => p.blocks.includes(f.block)))
  const column = "contents xl:flex xl:min-w-0 xl:flex-1 xl:flex-col xl:gap-(--nb-section-gap)"

  return (
    <div className="flex min-h-dvh flex-col bg-surface-page">
      <CaseHeader />
      <main className="flex flex-1 p-(--nb-page-px)">
        <div className="mx-auto flex w-full max-w-400 min-w-0 flex-col gap-(--nb-section-gap)">
          <CaseNotice wide />
          <div className="md:hidden">
            <Panel title="What to Check">
              <FindingList list={ordered} name={(f) => PARTS.find((p) => p.blocks.includes(f.block))!.label} />
            </Panel>
          </div>
          <div data-parts className="flex flex-col gap-(--nb-section-gap) xl:flex-row xl:items-start">
            <div className={column}>{personal}</div>
            <div className={column}>
              {face}
              {address}
            </div>
          </div>
          <History />
        </div>
      </main>
      <footer aria-label="Decision" data-decision className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line-subtle bg-surface-card px-(--nb-page-px) py-3">
        <div ref={status} tabIndex={-1} role="status" className="flex min-h-5 min-w-0 flex-1 flex-wrap gap-x-4 gap-y-1 text-sm outline-none focus-visible:focus-ring">
          {a.status === "in-review" ? (
            <>
              <span className="font-semibold">{confirmed} of {PARTS.length} confirmed</span>
              {/* Said in the live region, so a screen reader hears the button appear (review, 12). */}
              {send && <span className="sr-only">Ready to send: {send}.</span>}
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
        {a.status === "in-review" && ready && (
          <div data-density="m" className="max-sm:w-full">
            <Button block variant={ready.type === "reject" ? "destructive" : "primary"} onClick={() => act(ready)}>
              {send}
            </Button>
          </div>
        )}
      </footer>
    </div>
  )
}
