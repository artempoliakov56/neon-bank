/*
 * The decision under one part (decision 016, the owner's scheme): Approve or Reject as radios, Confirm under them.
 * Reject opens at once the reason, which is required, and an internal comment, required only for «Other». The last
 * Confirm says what it will do, and what the client will read is shown before it is pressed.
 */
import { useLayoutEffect, useRef } from "react"
import { clientReads, optionLabel, PARTS, REQUEST_PRESETS, type Part } from "@neon/case"
import { Button } from "@neon/ui/components/button"
import { RadioList } from "@neon/ui/components/radio"
import { Select } from "@neon/ui/components/select"
import { Textarea } from "@neon/ui/components/textarea"
import { useCase } from "./parts.tsx"
import { canConfirm, needsNote, outcome, reasonsFor, type Answer, type Answers } from "./review.ts"

const CHOICES = [
  { value: "approve", label: "Approve" },
  { value: "reject", label: "Reject" },
]
const CONFIRM = { verify: "Confirm and Verify", "request-info": "Confirm and Request Info", reject: "Confirm and Reject", resend: "Confirm" }

export function PartDecision({ part, answers, onChange, onConfirm }: {
  part: Part
  answers: Answers
  onChange: (patch: Partial<Answer>) => void
  onConfirm: () => void
}) {
  const { now } = useCase()
  const answer = answers[part]
  const title = optionLabel(PARTS, part)
  const box = useRef<HTMLDivElement>(null)
  const was = useRef(answer.confirmed)

  // Confirm gives way to Change and back: focus goes with it, not to <body>.
  useLayoutEffect(() => {
    if (was.current === answer.confirmed) return
    was.current = answer.confirmed
    const target = answer.confirmed ? "button" : '[role="radio"][aria-checked="true"]'
    box.current?.querySelector<HTMLElement>(target)?.focus()
  }, [answer.confirmed])

  const reasons = reasonsFor(part)
  const action = outcome(answers, part, now)
  const picked = answer.choice === "reject" ? REQUEST_PRESETS.find((p) => p.value === answer.reason) : undefined
  const texts =
    action?.type === "request-info"
      ? clientReads({ request: action.reasons.map((r) => r.preset) })
      : action?.type === "reject"
        ? clientReads({ reject: action.reason.preset })
        : picked
          ? clientReads({ request: [picked.value] })
          : []

  return (
    <div ref={box} data-part={part} data-density="s" className="flex flex-col gap-2 border-t border-line-subtle pt-3">
      {answer.confirmed ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 text-sm wrap-anywhere text-fg-secondary">
            {answer.choice === "approve" ? "Confirmed: approved" : `Confirmed: ${optionLabel(reasons, answer.reason)}`}
          </p>
          <Button variant="ghost" aria-label={`Change ${title}`} onClick={() => onChange({ confirmed: false })}>Change</Button>
        </div>
      ) : (
        <>
          <RadioList
            aria-label={`${title}: decision`}
            items={CHOICES}
            value={answer.choice}
            onValueChange={(choice) => onChange({ choice: choice as Answer["choice"] })}
          />
          {answer.choice === "reject" && (
            <>
              <Select inRow label="Choose a reason" items={reasons} value={answer.reason} onValueChange={(reason) => onChange({ reason })} />
              <Textarea
                aria-label={`${title}: internal comment`}
                aria-required={needsNote(answer) || undefined}
                placeholder={needsNote(answer) ? "Write the reason. The client never sees it" : "Internal comment (optional)"}
                value={answer.note}
                onChange={(e) => onChange({ note: e.target.value })}
              />
            </>
          )}
          {texts.length > 0 && (
            <p aria-live="polite" className="text-sm">
              <span className="block text-xs text-fg-secondary">The client will read</span>
              {texts.join(" ")}
            </p>
          )}
          <Button
            block
            variant={action?.type === "reject" ? "destructive" : "primary"}
            disabled={!canConfirm(part, answer)}
            onClick={onConfirm}
          >
            {action ? CONFIRM[action.type] : "Confirm"}
          </Button>
        </>
      )}
    </div>
  )
}
