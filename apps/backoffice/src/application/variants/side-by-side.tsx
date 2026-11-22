/*
 * Variant A, Side by Side: the evidence stays on the left while the data scrolls on the right; the decision is
 * always at the bottom. The two faces are never behind a switch. On a phone what to check comes first, then the
 * evidence: the reasons were below the first screen.
 */
import { useRef, useState } from "react"
import type { Block } from "@neon/case"
import { Button } from "@neon/ui/components/button"
import { DocumentPhoto, FacePair, ProofPhoto } from "../evidence.tsx"
import { BlockData, BlockVerdict, CaseHeader, CaseNotice, DecisionBar, Findings, History, Panel, useCase } from "../parts.tsx"
import { BLOCK_TITLE, REVIEW } from "../view.ts"

type Shown = "front" | "back" | "proof"

export function SideBySide() {
  const { application } = useCase()
  const [shown, setShown] = useState<Shown>("front")
  const viewer = useRef<HTMLDivElement>(null)
  const options: [Shown, string][] = [
    ...application.document.photos.map(({ side }): [Shown, string] => [side, side === "front" ? "Front" : "Back"]),
    ["proof", "Proof of Address"],
  ]

  function show(what: Shown) {
    setShown(what)
    // One column on a phone: the picture is far above the button that asked for it.
    viewer.current?.scrollIntoView({ block: "nearest" })
  }
  const source: Partial<Record<Block, [Shown, string]>> = { personal: ["front", "Show Document"], address: ["proof", "Show Proof"] }

  return (
    <div className="flex min-h-dvh flex-col bg-surface-page">
      <CaseHeader />
      <main className="grid flex-1 grid-cols-1 content-start items-start gap-(--nb-section-gap) p-(--nb-page-px) md:grid-cols-2 md:grid-rows-[auto_1fr]">
        <div className="flex min-w-0 flex-col gap-(--nb-section-gap) md:col-start-2 md:row-start-1">
          <CaseNotice />
          <Panel title="What to Check">
            <Findings />
          </Panel>
        </div>
        <div className="min-w-0 md:sticky md:top-4 md:col-start-1 md:row-span-2 md:row-start-1">
          <Panel title="Evidence">
            <div data-density="s" className="flex flex-wrap gap-2">
              {options.map(([what, label]) => (
                <Button key={what} variant={what === shown ? "primary" : "secondary"} aria-pressed={what === shown} onClick={() => setShown(what)}>{label}</Button>
              ))}
            </div>
            {/* Never taller than leaves room for the faces above the decision bar. */}
            <div ref={viewer} data-viewer className="w-full max-w-[max(calc(var(--spacing)*64),calc((100dvh-var(--spacing)*100)*1.55))] self-center">
              {shown === "proof" ? <ProofPhoto application={application} /> : <DocumentPhoto application={application} side={shown} />}
            </div>
            <FacePair application={application} compact />
          </Panel>
        </div>
        <div className="flex min-w-0 flex-col gap-(--nb-section-gap) md:col-start-2 md:row-start-2">
          {REVIEW.map(({ block }) => (
            <Panel key={block} title={BLOCK_TITLE[block]} aside={<BlockVerdict block={block} />}>
              <BlockData block={block} />
              {source[block] && <Button variant="action" className="self-start" onClick={() => show(source[block]![0])}>{source[block]![1]}</Button>}
            </Panel>
          ))}
          <History />
        </div>
      </main>
      <DecisionBar />
    </div>
  )
}
