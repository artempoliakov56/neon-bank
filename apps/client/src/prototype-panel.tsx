/*
 * The prototype's controls (not the product): fill this screen with synthetic data, fill every screen by itself, the
 * server's answer, motion, and «Jump to». Under the phone frame on a wide screen; on a narrow one behind a
 * «Prototype» button, which also names the server's answer when it is not Success: hidden but in force, «No response»
 * read as a broken app (2026-11-22).
 * «Bank» (decision 035): a large transfer in, and the back-office's decisions on a review, for the client alone.
 * «Operator answers» (decision 021): with an application in review, what the back-office could decide, so the
 * client's answers can be seen without the demo.
 */
import { useId, useState } from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { Button } from "@neon/ui/components/button"
import { Dialog } from "@neon/ui/components/dialog"
import { SlidersIcon } from "@neon/ui/components/icons"
import { Switch } from "@neon/ui/components/switch"
import type { JumpTarget } from "@/app"
import { RESPONSES, type Response } from "@/prototype"

const JUMPS: [JumpTarget, string][] = [
  ["welcome", "Welcome"],
  ["hub", "Verification"],
  ["personal-hub", "Personal Data"],
  ["summary", "Summary"],
  ["bank", "Bank"],
]

type PanelProps = {
  fill: (() => void) | null
  auto: boolean
  onAuto: (on: boolean) => void
  motion: boolean
  onMotion: (on: boolean) => void
  response: Response
  onResponse: (r: Response) => void
  onJump: (to: JumpTarget) => void
  /** Shown while an application is in review: verify it, ask for the face and the address again, or reject it. */
  onAnswer: ((answer: OperatorAnswer) => void) | null
  /** Which answers fit the application now: a decision in review, or a reply to a request for a review. */
  answers: OperatorAnswer[]
  /** With a review the bank decides on: what the back-office could do with it (035), for the client alone. */
  onReview: ((decision: ReviewAnswerKind) => void) | null
  /** Lift a restriction, for the client alone. */
  onLift: (() => void) | null
}

export type ReviewAnswerKind = "clear" | "ask" | "restrict"
const REVIEW_ANSWERS: [ReviewAnswerKind, string][] = [
  ["clear", "Clear"],
  ["ask", "Ask Source of Funds"],
  ["restrict", "Restrict"],
]

export type OperatorAnswer = "verify" | "ask" | "reject" | "reopen" | "keep-rejected"
const ANSWERS: [OperatorAnswer, string][] = [
  ["verify", "Verify"],
  ["ask", "Ask Again"],
  ["reject", "Reject"],
  // On the client's request to look again at a rejection (2026-11-25).
  ["reopen", "Reopen"],
  ["keep-rejected", "Keep Rejected"],
]

function Controls({ fill, auto, onAuto, motion, onMotion, response, onResponse, onJump, onAnswer, answers, onReview, onLift, onDone }: PanelProps & { onDone?: () => void }) {
  const id = useId()
  const row = "flex flex-wrap items-center justify-center gap-2"
  return (
    <>
      <div className={row}>
        <Button disabled={!fill} onClick={() => { fill?.(); onDone?.() }}>Fill This Screen</Button>
        <span id={`${id}-auto`} className="text-sm text-fg-secondary">Auto-fill</span>
        <Switch aria-labelledby={`${id}-auto`} checked={auto} onCheckedChange={onAuto} />
        <span id={`${id}-motion`} className="text-sm text-fg-secondary">Motion</span>
        <Switch aria-labelledby={`${id}-motion`} checked={motion} onCheckedChange={onMotion} />
      </div>
      <div className={row}>
        <span className="text-sm text-fg-secondary">Server answers</span>
        {RESPONSES.map(([r, label]) => (
          <Button key={r} variant={r === response ? "primary" : "secondary"} aria-pressed={r === response} onClick={() => onResponse(r)}>
            {label}
          </Button>
        ))}
      </div>
      {onAnswer && (
        <div className={row}>
          <span className="text-sm text-fg-secondary">Operator answers</span>
          {ANSWERS.filter(([a]) => answers.includes(a)).map(([a, label]) => (
            <Button key={a} variant="secondary" onClick={() => { onAnswer(a); onDone?.() }}>{label}</Button>
          ))}
        </div>
      )}
      {(onReview || onLift) && (
        <div className={row}>
          <span className="text-sm text-fg-secondary">Bank</span>
          {onReview && REVIEW_ANSWERS.map(([d, label]) => (
            <Button key={d} variant="secondary" onClick={() => { onReview(d); onDone?.() }}>{label}</Button>
          ))}
          {onLift && <Button variant="secondary" onClick={() => { onLift(); onDone?.() }}>Lift Restriction</Button>}
        </div>
      )}
      <div className={row}>
        <span className="text-sm text-fg-secondary">Jump to</span>
        {JUMPS.map(([to, label]) => (
          <Button key={to} variant="ghost" onClick={() => { onJump(to); onDone?.() }}>{label}</Button>
        ))}
      </div>
    </>
  )
}

export function PrototypePanel(props: PanelProps) {
  const [open, setOpen] = useState(false)
  const answer = RESPONSES.find(([r]) => r === props.response)?.[1]
  return (
    <>
      <aside aria-label="Prototype" data-density="m" className="hidden flex-col gap-2 sm:flex">
        <Controls {...props} />
        <p className="text-center text-xs text-fg-secondary">A made-up bank for a design portfolio: every person, document and address is synthetic.</p>
      </aside>
      {/*
        * A tab on the right edge, 20 px: inside the side margin of every screen, so it covers no text or control
        * (measured on each screen at 390 wide; the narrowest margin with content in it is Profile's Log Out, 21 px). (2026-12-04:
        * a «Prototype» pill at the top covered the greeting on Home and sat on every title). A dot says the server's
        * answer is not Success; the name says which. Not over the camera: the answer is chosen before the shot anyway.
        */}
      <div className="fixed top-1/2 right-0 z-40 -translate-y-1/2 in-[:root:has([data-camera])]:hidden sm:hidden">
        <ButtonPrimitive
          data-slot="prototype-tab"
          aria-label={props.response === "success" ? "Prototype" : `Prototype: ${answer}`}
          onClick={() => setOpen(true)}
          className="relative flex h-11 w-5 items-center justify-center rounded-l-full bg-surface-panel text-fg-secondary ring-1 ring-line-input outline-none hover:wash-hover active:wash-pressed focus-visible:focus-ring"
        >
          <SlidersIcon className="size-3.5" />
          {props.response !== "success" && <span aria-hidden className="absolute top-1 left-1.5 size-1.5 rounded-full bg-(--nb-color-warning-fill)" />}
        </ButtonPrimitive>
        <Dialog open={open} onOpenChange={setOpen} title="Prototype" description="Test controls, not part of the product. A made-up bank for a portfolio, synthetic data.">
          <Controls {...props} onDone={() => setOpen(false)} />
          <Button variant="secondary" onClick={() => setOpen(false)}>Close</Button>
        </Dialog>
      </div>
    </>
  )
}
