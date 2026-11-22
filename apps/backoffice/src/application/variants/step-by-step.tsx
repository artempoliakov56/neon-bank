/*
 * Variant C, Step by Step: one check on the screen at a time; the operator marks each, the decision is the last
 * step. The list of steps is always visible from 768 up; on a phone a step counter takes its place.
 */
import { useLayoutEffect, useRef, useState } from "react"
import type { Block } from "@neon/case"
import { Button } from "@neon/ui/components/button"
import { StatusMark } from "@neon/ui/components/status-mark"
import { DocumentPhoto, FacePair, ProofPhoto } from "../evidence.tsx"
import { BlockData, BlockVerdict, CaseHeader, CaseNotice, DecisionActions, Findings, History, Panel, useCase } from "../parts.tsx"
import { BLOCK_TITLE, REVIEW, verdict } from "../view.ts"

type Mark = "ok" | "problem"
const DECISION = REVIEW.length
const MARK: Record<Mark, string> = { ok: "Looks right", problem: "Has a problem" }

function Evidence({ block }: { block: Block }) {
  const { application } = useCase()
  if (block === "document") {
    return (
      <div className="grid gap-2 lg:grid-cols-2">
        {application.document.photos.map(({ side }) => <div key={side} className="w-full max-w-140"><DocumentPhoto application={application} side={side} /></div>)}
      </div>
    )
  }
  if (block === "face") return <FacePair application={application} />
  if (block === "personal") return <div className="w-full max-w-120"><DocumentPhoto application={application} side="front" /></div>
  if (block === "address") return <div className="w-full max-w-120"><ProofPhoto application={application} /></div>
  return null
}

export function StepByStep() {
  const { application, found } = useCase()
  const open = application.status === "in-review"
  const [at, setAt] = useState(0)
  const [marks, setMarks] = useState<Partial<Record<Block, Mark>>>({})
  const title = useRef<HTMLHeadingElement>(null)
  const shown = useRef(at)
  // A new step starts at its top with focus on its title, as a screen of the client does.
  useLayoutEffect(() => {
    if (shown.current === at) return
    shown.current = at
    window.scrollTo(0, 0)
    title.current?.focus({ preventScroll: true })
  }, [at])

  const step = REVIEW[at]
  const done = REVIEW.filter(({ block }) => marks[block]).length

  function mark(block: Block, value: Mark) {
    setMarks({ ...marks, [block]: value })
    setAt(at + 1)
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface-page">
      <CaseHeader />
      <main className="flex flex-1 flex-col gap-(--nb-section-gap) p-(--nb-page-px) md:flex-row md:items-start">
        <nav aria-label="Checks" className="hidden w-60 shrink-0 md:sticky md:top-4 md:block lg:w-72">
          <ol className="flex flex-col gap-1">
            {[...REVIEW.map((r) => r.block), null].map((block, i) => {
              const own = found.filter((f) => f.block === block)
              const marked = block ? marks[block] : undefined
              const note = block === null ? (open ? `${done} of ${DECISION} marked` : "") : [marked && MARK[marked], own.length > 0 && verdict(own).label].filter(Boolean).join(", ")
              return (
                <li key={block ?? "decision"}>
                  <Button block variant="ghost" aria-current={i === at ? "step" : undefined} className="h-auto justify-start py-2 text-left whitespace-normal aria-[current=step]:bg-action-selected" onClick={() => setAt(i)}>
                    {open && block && <StatusMark status={marked === "ok" ? "done" : marked === "problem" ? "failed" : "pending"} />}
                    <span className="flex min-w-0 flex-col items-start">
                      {block ? BLOCK_TITLE[block] : "Decision"}
                      {note && <span className="text-xs font-normal text-fg-secondary">{note}</span>}
                    </span>
                  </Button>
                </li>
              )
            })}
          </ol>
        </nav>
        <div className="flex w-full max-w-5xl min-w-0 flex-col gap-(--nb-section-gap)">
          {(at === 0 || at === DECISION) && <CaseNotice />}
          <div className="flex flex-col gap-1">
            <p className="text-xs text-fg-secondary">{step ? `Check ${at + 1} of ${DECISION}: ${BLOCK_TITLE[step.block]}` : "All checks"}</p>
            <h2 ref={title} tabIndex={-1} className="text-xl font-semibold outline-none">{step?.question ?? "What do we answer?"}</h2>
          </div>
          {step ? (
            <Panel key={step.block} title={BLOCK_TITLE[step.block]} aside={<BlockVerdict block={step.block} />}>
              <Findings block={step.block} />
              <Evidence block={step.block} />
              <BlockData block={step.block} />
            </Panel>
          ) : (
            <>
              <Panel title="What to Check" lede={open ? `${done} of ${DECISION} checks marked by you` : undefined}>
                <Findings />
                {open && (
                  <ul className="flex flex-col gap-2 border-t border-line-subtle pt-3">
                    {REVIEW.map(({ block }) => {
                      const value = marks[block]
                      return (
                        <li key={block} className="flex items-center gap-2 text-sm">
                          <StatusMark status={value === "ok" ? "done" : value === "problem" ? "failed" : "pending"} />
                          {BLOCK_TITLE[block]}: {value ? MARK[value] : "Not marked"}
                        </li>
                      )
                    })}
                  </ul>
                )}
              </Panel>
              <History />
            </>
          )}
        </div>
      </main>
      <footer data-decision aria-label={step ? "This check" : "Decision"} className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 border-t border-line-subtle bg-surface-card px-(--nb-page-px) py-3">
        <Button variant="ghost" disabled={at === 0} onClick={() => setAt(at - 1)}>Previous</Button>
        {!step ? (
          <DecisionActions />
        ) : open ? (
          <div className="flex flex-wrap gap-2 max-sm:w-full">
            <Button variant="secondary" className="max-sm:grow" onClick={() => mark(step.block, "problem")}>Has a Problem</Button>
            <Button className="max-sm:grow" onClick={() => mark(step.block, "ok")}>Looks Right</Button>
          </div>
        ) : (
          <Button onClick={() => setAt(at + 1)}>Next</Button>
        )}
      </footer>
    </div>
  )
}
