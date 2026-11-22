/*
 * Variant D, All Documents, as the owner shaped it (decisions 015, 016): nothing behind a switch or a step, small
 * pictures that grow in place, three checks (Face Match, Personal Information, Proof of Address), each confirmed
 * on its own. The application's status follows from the three.
 * From 768 up the cards share three rows (a subgrid): title, content, decision. So they are one height, the decisions
 * start on one line, and opening a reason in one card does not move the radios of the others.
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
import { CaseHeader, CaseNotice, DecisionActions, FindingList, Findings, History, Panel, useCase } from "../parts.tsx"
import { PartDecision } from "../part-decision.tsx"
import { emptyAnswers, outcome, type Answer, type Answers } from "../review.ts"
import { verdict } from "../view.ts"

function PartCard({ part, answers, children, decision, className = "" }: { part: Part; answers: Answers; children: ReactNode; decision: ReactNode; className?: string }) {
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
    <Card as="section" aria-label={label} className={`min-w-0 md:grid md:grid-cols-1 md:grid-rows-subgrid ${open ? "md:row-span-3" : "md:row-span-2"} ${className}`}>
      <CardContent className="flex min-w-0 flex-wrap items-start justify-between gap-2">
        <CardTitle as="h2">{label}</CardTitle>
        <span className="flex flex-wrap gap-2 empty:hidden">
          {answer.confirmed && <Badge variant={answer.choice === "approve" ? "success" : "error"}>{answer.choice === "approve" ? "Approved" : "Not approved"}</Badge>}
          {asked && <Badge variant="warning">Asked again</Badge>}
          {again && <Badge variant="info">Sent again</Badge>}
          {own.length > 0 && <Badge variant={result.tone}>{result.label}</Badge>}
        </span>
      </CardContent>
      <CardContent className="flex min-w-0 flex-col gap-4">
        {/* At the top, so it is not approved unseen; a difference is already a row marked «Differs». */}
        {said.length > 0 && <FindingList list={said} />}
        {children}
      </CardContent>
      {open && <CardContent className="min-w-0">{decision}</CardContent>}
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
  const { application: a, now, decide } = useCase()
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

  const decision = (part: Part) => (
    <PartDecision part={part} answers={answers} onChange={(patch) => change(part, patch)} onConfirm={() => confirm(part)} />
  )
  const confirmed = PARTS.filter((p) => answers[p.value].confirmed).length

  return (
    <div className="flex min-h-dvh flex-col bg-surface-page">
      <CaseHeader />
      <main className="flex flex-1 flex-col gap-(--nb-section-gap) p-(--nb-page-px)">
        <CaseNotice wide />
        {/* One column puts the last part far down: the reasons are said first there. Wider, each is in its card. */}
        <div className="md:hidden">
          <Panel title="What to Check">
            <Findings />
          </Panel>
        </div>
        <div data-parts className="grid grid-cols-1 gap-(--nb-section-gap) md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:grid-cols-[minmax(0,10fr)_minmax(0,20fr)_minmax(0,13fr)]">
          <PartCard part="face" answers={answers} decision={decision("face")}>
            <FacePair application={a} />
          </PartCard>

          <PartCard part="personal" answers={answers} decision={decision("personal")}>
            <div className="@container">
              <div className="grid items-start gap-x-6 gap-y-3 @lg:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex flex-wrap gap-2">
                    {a.document.photos.map(({ side }) => (
                      <Picture key={side} name={`${side === "front" ? "Front" : "Back"} of the document`} size="w-32 max-w-[calc(50%-var(--spacing))]">
                        <DocumentPhoto application={a} side={side} />
                      </Picture>
                    ))}
                  </div>
                  <ComparisonList
                    collapseSame
                    sources={["", ""]}
                    items={[plain("Document", `${docTitle(a.document.type)}, ${countryName(a.document.country)}`), plain("Number", a.document.number), plain("Expires", formatDay(a.document.expires))]}
                  />
                </div>
                <ComparisonList collapseSame sources={["Typed", "Document"]} items={personalRows(a)} />
              </div>
              <DetailList
                className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-line-subtle pt-3 wrap-anywhere @md:grid-cols-3"
                items={[
                  ["Residence", countryName(a.background.residence)],
                  ["Citizenship", countryName(a.background.citizenship)],
                  ["Tax residence", countryName(a.background.taxCountry)],
                  ["Tax ID", a.background.taxId],
                  ["Source of funds", optionLabel(FUNDS, a.background.funds)],
                  ["Politically exposed", a.background.pep ? "Yes" : "No"],
                ]}
              />
            </div>
          </PartCard>

          <PartCard part="address" answers={answers} decision={decision("address")} className="md:col-span-2 xl:col-span-1">
            <div className="flex">
              <Picture name="Proof of address" size="w-44">
                <ProofPhoto application={a} />
              </Picture>
            </div>
            <ComparisonList
              collapseSame
              sources={["Typed", "Proof"]}
              items={[...addressRows(a.address), plain("Name on the proof", a.address.proof.read.holder), plain("Issued", formatDay(a.address.proof.read.issued))]}
            />
          </PartCard>
        </div>
        <History />
      </main>
      <footer aria-label="Decision" data-decision className="sticky bottom-0 z-10 border-t border-line-subtle bg-surface-card px-(--nb-page-px) py-3">
        <div ref={status} tabIndex={-1} role="status" className="text-sm font-semibold outline-none focus-visible:focus-ring">
          {a.status === "in-review" ? `${confirmed} of ${PARTS.length} confirmed. The decision follows from the three checks` : <DecisionActions />}
        </div>
      </footer>
    </div>
  )
}
