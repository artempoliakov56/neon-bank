/*
 * Variant D, All Documents, as the owner shaped it (decisions 015, 016): nothing behind a switch or a step, three
 * checks (Personal Information, Face Match, Proof of Address), each confirmed on its own; the application's status
 * follows from the three.
 * One document a card: its pictures, then its data with the decision under it in one column. From 768 the pictures
 * stand at the left of the data; from 1200 the cards stand in two columns, Personal Information beside Face Match
 * and Proof of Address, which together are about as tall. No card is stretched to another's height (the owner,
 * 2026-11-22: equal heights left holes); the decision has the same four rows in every state, so nothing moves.
 */
import { useRef, useState, type ReactNode } from "react"
import { countryName, docTitle, formatDay, FUNDS, openRequest, optionLabel, PARTS, type Part } from "@neon/case"
import { Badge } from "@neon/ui/components/badge"
import { Card, CardContent, CardTitle } from "@neon/ui/components/card"
import { ComparisonList, type Comparison } from "@neon/ui/components/comparison-list"
import { DetailList } from "@neon/ui/components/detail-list"
import { Thumbnail } from "@neon/ui/components/thumbnail"
import { addressRows, personalRows, receivedAt } from "../checks.ts"
import { DocumentPhoto, FacePair, ProofPhoto } from "../evidence.tsx"
import { CaseHeader, CaseNotice, DecisionActions, FindingList, History, Panel, useCase } from "../parts.tsx"
import { PartDecision } from "../part-decision.tsx"
import { emptyAnswers, outcome, willRead, type Answer, type Answers } from "../review.ts"
import { formatMoment, verdict } from "../view.ts"

/*
 * The card's areas. One column: title, pictures, data, decision. From 768 the pictures take a fixed column at the
 * left. A picture pressed large takes the card's whole width, above the data.
 */
const CARD = [
  "grid min-w-0 grid-cols-1 gap-x-5 gap-y-3 px-(--card-spacing) [grid-template-areas:'head'_'media'_'text'_'act']",
  "md:grid-cols-[14.5rem_minmax(0,1fr)] md:grid-rows-[auto_1fr_auto] md:[grid-template-areas:'head_text'_'media_text'_'media_act']",
  "xl:grid-cols-[12.5rem_minmax(0,1fr)] min-[87.5rem]:grid-cols-[14.5rem_minmax(0,1fr)]",
  "has-data-expanded:grid-cols-1! has-data-expanded:grid-rows-none! has-data-expanded:[grid-template-areas:'head'_'media'_'text'_'act']!",
].join(" ")

function PartCard({ part, answers, media, children, decision }: { part: Part; answers: Answers; media: ReactNode; children: ReactNode; decision: ReactNode }) {
  const { application, found } = useCase()
  const { label, blocks } = PARTS.find((p) => p.value === part)!
  const own = found.filter((f) => blocks.includes(f.block))
  const said = own.filter((f) => !f.row)
  const answer = answers[part]
  const asked = openRequest(application)?.blocks.some((b) => blocks.includes(b))
  const again = blocks.some((b) => receivedAt(application, b) !== application.sentAt)
  const result = verdict(own)
  const open = application.status === "in-review"
  return (
    <Card as="section" aria-label={label} className={CARD}>
      <CardContent className="flex min-w-0 flex-wrap items-start justify-between gap-2 px-0 [grid-area:head]">
        <CardTitle as="h2">{label}</CardTitle>
        <span className="flex flex-wrap gap-2 empty:hidden">
          {!open && answer.confirmed && <Badge variant={answer.choice === "approve" ? "success" : "error"}>{answer.choice === "approve" ? "Approved" : "Not approved"}</Badge>}
          {asked && <Badge variant="warning">Asked again</Badge>}
          {again && <Badge variant="info">Sent again</Badge>}
          {own.length > 0 && <Badge variant={result.tone}>{result.label}</Badge>}
        </span>
      </CardContent>
      <div className="flex min-w-0 flex-wrap gap-2 [grid-area:media] md:flex-col md:flex-nowrap">{media}</div>
      <CardContent className="flex min-w-0 flex-col gap-3 px-0 [grid-area:text]">
        {/* At the top, so it is not approved unseen; a difference is already a row marked «Differs». */}
        {said.length > 0 && <FindingList list={said} />}
        {children}
      </CardContent>
      {open && <div className="min-w-0 [grid-area:act]">{decision}</div>}
    </Card>
  )
}

function Picture({ name, size, children }: { name: string; size: string; children: ReactNode }) {
  const [large, setLarge] = useState(false)
  return (
    <Thumbnail label={name} expanded={large} onExpandedChange={setLarge} className={large ? "w-full" : size}>
      {children}
    </Thumbnail>
  )
}

const plain = (label: string, value: string): Comparison => ({ label, value, reference: value, differs: false })

export function AllDocuments() {
  const { application: a, now, decide, found } = useCase()
  const [answers, setAnswers] = useState(emptyAnswers)
  const status = useRef<HTMLDivElement>(null)

  const change = (part: Part, patch: Partial<Answer>) => setAnswers((all) => ({ ...all, [part]: { ...all[part], ...patch } }))

  function confirm(part: Part) {
    const action = outcome(answers, part, now)
    change(part, { confirmed: true })
    if (!action) return
    decide(action)
    // The controls of a closed case are gone: focus goes to what happened.
    requestAnimationFrame(() => status.current?.focus())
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

  const personal = card(
    "personal",
    a.document.photos.map(({ side }) => (
      <Picture key={side} name={`${side === "front" ? "Front" : "Back"} of the document`} size="w-[calc(50%-var(--spacing))] md:w-full">
        <DocumentPhoto application={a} side={side} />
      </Picture>
    )),
    <>
      <ComparisonList
        collapseSame
        sources={["", ""]}
        items={[plain("Document", `${docTitle(a.document.type)}, ${countryName(a.document.country)}`), plain("Number", a.document.number), plain("Expires", formatDay(a.document.expires))]}
      />
      <ComparisonList collapseSame sources={["Typed", "Document"]} items={personalRows(a)} />
      <DetailList
        className="grid grid-cols-2 gap-x-4 gap-y-1 wrap-anywhere"
        items={[
          ["Residence", countryName(a.background.residence)],
          ["Citizenship", countryName(a.background.citizenship)],
          ["Tax residence", countryName(a.background.taxCountry)],
          ["Tax ID", a.background.taxId],
          ["Source of funds", optionLabel(FUNDS, a.background.funds)],
          ["Politically exposed", a.background.pep ? "Yes" : "No"],
        ]}
      />
    </>
  )
  const face = card(
    "face",
    <FacePair application={a} row />,
    <DetailList
      items={[
        ["Consent to biometric processing", formatMoment(a.face.consentAt)],
        ["Face check done", formatMoment(a.face.checkedAt)],
      ]}
    />
  )
  const address = card(
    "address",
    <Picture name="Proof of address" size="w-44 md:w-full">
      <ProofPhoto application={a} />
    </Picture>,
    <ComparisonList
      collapseSame
      sources={["Typed", "Proof"]}
      items={[...addressRows(a.address), plain("Name on the proof", a.address.proof.read.holder), plain("Issued", formatDay(a.address.proof.read.issued))]}
    />
  )

  const confirmed = PARTS.filter((p) => answers[p.value].confirmed).length
  const reads = willRead(answers).join(" ")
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
      <footer aria-label="Decision" data-decision className="sticky bottom-0 z-10 border-t border-line-subtle bg-surface-card px-(--nb-page-px) py-3">
        <div ref={status} tabIndex={-1} role="status" className="flex min-h-5 flex-wrap gap-x-4 gap-y-1 text-sm outline-none focus-visible:focus-ring">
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
      </footer>
    </div>
  )
}
