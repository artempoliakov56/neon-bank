/*
 * Face check (decision 009):
 *   Before the Face Check — mine (UX audit): what is taken, why, how long it is kept, and an explicit consent to
 *     processing biometric data; the mockups go straight to the camera;
 *   Face Check — mockups 2.6.1 / 2.6.2: an oval frame over the camera, one instruction at a time («Look straight»,
 *     «Turn your head to the left»…), «Analyzing…»; the frame turns lime when the face is in it; «Face not
 *     recognised» with Try Again when the check fails (server switch: Error), the connection message on No response.
 */
import { useEffect, useRef, useState } from "react"
import { LoaderCircleIcon } from "lucide-react"
import { Button } from "@neon/ui/components/button"
import { Checkbox } from "@neon/ui/components/checkbox"
import { Field, FieldLabel } from "@neon/ui/components/field"
import { ChevronDownIcon, FaceScanIcon } from "@neon/ui/components/icons"
import { FaceDrawing } from "@/kyc/illustrations"
import { NO_CONNECTION, useRespond } from "@/prototype"
import { Screen } from "@/screen"
import { useScreenStart } from "@/screen-start"

const POINTS: [string, string][] = [
  ["What we take", "A short video of your face while you follow a few moves."],
  ["Why", "To check it is really you, live, and that you match the photo on your document."],
  ["How long we keep it", "As long as the law requires for identity checks, then it is deleted. It is never used for anything else."],
]

export function FaceConsent({ agreed, onBack, onStart }: { agreed: boolean; onBack: () => void; onStart: () => void }) {
  const [ok, setOk] = useState(agreed)
  return (
    <Screen
      onBack={onBack}
      title="Before the Face Check"
      lede="It takes about 30 seconds. Take off glasses and anything covering your face."
      actions={<Button block disabled={!ok} onClick={onStart}>Start Face Check</Button>}
    >
      <ul className="flex flex-col gap-4">
        {POINTS.map(([title, text]) => (
          <li key={title} className="flex flex-col">
            <span className="text-base font-semibold">{title}</span>
            <span className="text-sm text-fg-secondary">{text}</span>
          </li>
        ))}
      </ul>
      <Field orientation="horizontal" className="items-start">
        <Checkbox id="biometric" className="mt-1" checked={ok} onCheckedChange={(v) => setOk(Boolean(v))} />
        <FieldLabel htmlFor="biometric" className="text-base font-normal">I agree that NEON BANK processes my biometric data to verify my identity</FieldLabel>
      </Field>
    </Screen>
  )
}

const MOVES = ["Look straight at the camera", "Turn your head to the left", "Turn your head to the right", "Smile"]

export function FaceCheck({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const respond = useRespond()
  const [move, setMove] = useState(0)
  const [state, setState] = useState<"moves" | "analyzing" | "failed" | "offline">("moves")
  const done = useRef(onDone)
  useEffect(() => { done.current = onDone }, [onDone])

  // One instruction after another, then the check.
  useEffect(() => {
    if (state !== "moves") return
    const t = setTimeout(() => (move < MOVES.length - 1 ? setMove(move + 1) : setState("analyzing")), 1300)
    return () => clearTimeout(t)
  }, [move, state])

  useEffect(() => {
    if (state !== "analyzing") return
    let live = true
    respond().then((a) => {
      if (!live) return
      if (a === "success") done.current()
      else setState(a === "error" ? "failed" : "offline")
    })
    return () => { live = false }
  }, [state, respond])

  const retry = () => { setMove(0); setState("moves") }
  const text =
    state === "failed" ? "Face not recognised" : state === "offline" ? "No connection" : state === "analyzing" ? "Checking…" : MOVES[move]

  const root = useScreenStart<HTMLDivElement>()
  return (
    <div ref={root} data-camera className="relative flex flex-1 flex-col bg-surface-panel">
      <div className="flex h-12.5 shrink-0 items-center gap-2 bg-(--nb-overlay) px-(--nb-page-px)">
        <button type="button" aria-label="Back" onClick={onBack} className="-m-2.5 flex size-11 items-center justify-center rounded-full outline-none focus-visible:focus-ring">
          <ChevronDownIcon className="size-8 rotate-90" />
        </button>
        <h1 tabIndex={-1} className="flex-1 text-center text-base font-semibold outline-none">Face Check</h1>
        <span className="size-6" />
      </div>
      <p className="px-8 py-8 text-center text-sm font-semibold">Place your face inside the frame and follow the instructions below</p>
      <div className="flex flex-1 flex-col items-center gap-8 px-(--nb-page-px)">
        <div
          data-state={state}
          className="flex h-83 w-61 shrink-0 items-end justify-center overflow-hidden rounded-full ring-4 ring-(--nb-step-done) transition-colors data-[state=failed]:ring-line-input data-[state=offline]:ring-line-input"
        >
          <FaceDrawing className="h-73 w-56" />
        </div>
        <div role="status" className="flex flex-col items-center gap-2 text-center">
          <p className="text-xl font-semibold">{text}</p>
          {state === "moves" && <p className="text-sm text-fg-secondary">Step {move + 1} of {MOVES.length}</p>}
          {state === "analyzing" && <LoaderCircleIcon aria-hidden className="size-5 animate-spin text-brand-strong" />}
          {state === "failed" && <p className="text-sm text-fg-secondary">Make sure your face is lit evenly and fills the frame, then try again.</p>}
          {state === "offline" && <p className="text-sm text-fg-secondary">{NO_CONNECTION}</p>}
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-4 px-(--nb-page-px) pt-4 pb-6">
        {(state === "failed" || state === "offline") && <Button block onClick={retry}><FaceScanIcon aria-hidden className="size-6" />Try Again</Button>}
      </div>
    </div>
  )
}
