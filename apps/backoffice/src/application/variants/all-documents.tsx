/*
 * Variant D, All Documents: the owner's answer to A–C (decision 015): nothing behind a switch or a step, small
 * pictures, and each part approved on its own. A picture grows in place. The answer to the client follows from the
 * parts: all approved → Verify; any to send again → Request Info with exactly those.
 * The marks live in this screen until slice 3 puts them into the model.
 */
import { useState, type ReactNode } from "react"
import { countryName, docTitle, formatDay, FUNDS, openRequest, optionLabel, type Block } from "@neon/case"
import { Badge } from "@neon/ui/components/badge"
import { Button } from "@neon/ui/components/button"
import { ComparisonList, type Comparison } from "@neon/ui/components/comparison-list"
import { Dialog } from "@neon/ui/components/dialog"
import { Thumbnail } from "@neon/ui/components/thumbnail"
import { addressRows, personalRows } from "../checks.ts"
import { DocumentPhoto, FacePair, ProofPhoto } from "../evidence.tsx"
import { BlockVerdict, CaseHeader, CaseNotice, DecisionActions, Findings, History, Panel, useCase } from "../parts.tsx"
import { BLOCK_TITLE, REVIEW } from "../view.ts"

type Mark = "approved" | "again"
type Marks = Partial<Record<Block, Mark>>

function Part({ block, marks, onMark, children }: { block: Block; marks: Marks; onMark: (block: Block, mark: Mark) => void; children: ReactNode }) {
  const { application, found } = useCase()
  const open = application.status === "in-review"
  const asked = openRequest(application)?.blocks.includes(block)
  const mark = marks[block]
  return (
    <Panel
      title={BLOCK_TITLE[block]}
      aside={
        <span className="flex flex-wrap gap-2">
          {mark === "approved" && <Badge variant="success">Approved</Badge>}
          {mark === "again" && <Badge variant="warning">To send again</Badge>}
          {asked && <Badge variant="warning">Asked again</Badge>}
          <BlockVerdict block={block} />
        </span>
      }
    >
      {/* In Personal Information every reason is a row marked «Differs»: not said twice. */}
      {block !== "personal" && found.some((f) => f.block === block) && <Findings block={block} />}
      {children}
      {open && (
        // Toggles that stay: a button that gave way to «Undo» would drop keyboard focus.
        <div role="group" aria-label={BLOCK_TITLE[block]} data-density="s" className="flex flex-wrap gap-2">
          <Button variant={mark === "approved" ? "primary" : "secondary"} aria-pressed={mark === "approved"} onClick={() => onMark(block, "approved")}>Approve</Button>
          <Button variant={mark === "again" ? "primary" : "secondary"} aria-pressed={mark === "again"} onClick={() => onMark(block, "again")}>Request Again</Button>
        </div>
      )}
    </Panel>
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

function Decision({ marks }: { marks: Marks }) {
  const { application } = useCase()
  const [open, setOpen] = useState(false)
  const bar = "sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 border-t border-line-subtle bg-surface-card px-(--nb-page-px) py-3"

  if (application.status !== "in-review") {
    return (
      <footer aria-label="Decision" data-decision className={bar}>
        <DecisionActions />
      </footer>
    )
  }
  const again = REVIEW.filter(({ block }) => marks[block] === "again").map(({ block }) => BLOCK_TITLE[block])
  const approved = REVIEW.filter(({ block }) => marks[block] === "approved").length
  const left = REVIEW.length - approved - again.length
  const summary = [`${approved} of ${REVIEW.length} approved`, again.length > 0 && `${again.length} to send again`, left > 0 && `${left} left to check`].filter(Boolean).join(", ")
  return (
    <footer aria-label="Decision" data-decision className={bar}>
      <p role="status" className="text-sm font-semibold">{summary}</p>
      <div className="flex flex-wrap gap-2 max-sm:w-full">
        <Button disabled={left > 0} className="max-sm:grow" onClick={() => setOpen(true)}>
          {again.length > 0 ? `Request Info (${again.length})` : "Verify"}
        </Button>
        <Button variant="destructive" className="max-sm:grow" onClick={() => setOpen(true)}>Reject</Button>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Decisions Come Next"
        description={
          again.length > 0
            ? `The client would be asked to send again: ${again.join(", ")}. Sending starts working on the chosen layout.`
            : "This is a layout to choose from. Verify and Reject start working on the chosen layout."
        }
        actions={<Button onClick={() => setOpen(false)}>Close</Button>}
      />
    </footer>
  )
}

export function AllDocuments() {
  const { application: a } = useCase()
  const [marks, setMarks] = useState<Marks>({})
  const onMark = (block: Block, mark: Mark) => setMarks({ ...marks, [block]: marks[block] === mark ? undefined : mark })
  const part = { marks, onMark }
  const column = "flex min-w-0 flex-col gap-(--nb-section-gap)"

  return (
    <div className="flex min-h-dvh flex-col bg-surface-page">
      <CaseHeader />
      <main className="flex flex-1 flex-col gap-(--nb-section-gap) p-(--nb-page-px)">
        {/* In three columns the notice heads the short one: across the page it pushed the documents off the screen. */}
        <div className="xl:hidden empty:hidden">
          <CaseNotice />
        </div>
        {/* One column puts the last part far down: the reasons are said first there. Wider, each is in its card. */}
        <div className="md:hidden">
          <Panel title="What to Check">
            <Findings />
          </Panel>
        </div>
        <div className="grid grid-cols-1 items-start gap-(--nb-section-gap) md:grid-cols-2 xl:grid-cols-3">
          <div className={column}>
            <Part block="document" {...part}>
              <div className="flex flex-wrap gap-2">
                {a.document.photos.map(({ side }) => (
                  <Picture key={side} name={`${side === "front" ? "Front" : "Back"} of the document`} size="w-40">
                    <DocumentPhoto application={a} side={side} />
                  </Picture>
                ))}
              </div>
              <ComparisonList
                collapseSame
                sources={["", ""]}
                items={[plain("Document", `${docTitle(a.document.type)}, ${countryName(a.document.country)}`), plain("Number", a.document.number), plain("Expires", formatDay(a.document.expires))]}
              />
            </Part>
            <Part block="face" {...part}>
              <FacePair application={a} compact />
            </Part>
          </div>
          <div className={column}>
            <Part block="personal" {...part}>
              <ComparisonList collapseSame sources={["Typed", "Document"]} items={personalRows(a)} />
            </Part>
            <Part block="background" {...part}>
              <ComparisonList
                collapseSame
                sources={["", ""]}
                items={[
                  plain("Residence", countryName(a.background.residence)),
                  plain("Citizenship", countryName(a.background.citizenship)),
                  plain("Tax residence", countryName(a.background.taxCountry)),
                  plain("Tax ID", a.background.taxId),
                  plain("Source of funds", optionLabel(FUNDS, a.background.funds)),
                  plain("Politically exposed", a.background.pep ? "Yes" : "No"),
                ]}
              />
            </Part>
          </div>
          <div className={column}>
            <div className="hidden xl:not-empty:block">
              <CaseNotice />
            </div>
            <Part block="address" {...part}>
              <div className="flex">
                <Picture name="Proof of address" size="w-48">
                  <ProofPhoto application={a} />
                </Picture>
              </div>
              <ComparisonList
                collapseSame
                sources={["Typed", "Proof"]}
                items={[...addressRows(a.address), plain("Name on the proof", a.address.proof.read.holder), plain("Issued", formatDay(a.address.proof.read.issued))]}
              />
            </Part>
          </div>
        </div>
        <History />
      </main>
      <Decision marks={marks} />
    </div>
  )
}
