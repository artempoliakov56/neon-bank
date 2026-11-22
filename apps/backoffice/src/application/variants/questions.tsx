/*
 * Variant B, Five Questions: one page read from the top, a card per question of the operator, each with its own
 * evidence beside its data; the decision is always at the bottom.
 */
import type { ReactNode } from "react"
import type { Block } from "@neon/case"
import { DocumentPhoto, FacePair, ProofPhoto } from "../evidence.tsx"
import { BlockData, BlockVerdict, CaseHeader, CaseNotice, DecisionBar, Findings, History, Panel, useCase } from "../parts.tsx"
import { REVIEW } from "../view.ts"

export function Questions() {
  const { application, found } = useCase()
  const evidence: Partial<Record<Block, ReactNode>> = {
    document: application.document.photos.map(({ side }) => <DocumentPhoto key={side} application={application} side={side} />),
    face: <FacePair application={application} />,
    address: <ProofPhoto application={application} />,
  }
  return (
    <div className="flex min-h-dvh flex-col bg-surface-page">
      <CaseHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-(--nb-section-gap) p-(--nb-page-px)">
        <CaseNotice />
        <Panel title="What to Check">
          <Findings />
        </Panel>
        {REVIEW.map(({ block, question }) => (
          <Panel key={block} title={question} aside={<BlockVerdict block={block} />}>
            {found.some((f) => f.block === block) && <Findings block={block} />}
            {evidence[block] ? (
              <div className="grid items-start gap-4 md:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-2">{evidence[block]}</div>
                <div className="flex min-w-0 flex-col gap-4">
                  <BlockData block={block} />
                </div>
              </div>
            ) : (
              <BlockData block={block} />
            )}
          </Panel>
        ))}
        <History />
      </main>
      <DecisionBar />
    </div>
  )
}
