/*
 * The decision under one part (decision 016, the owner's scheme): four rows that are always there, so nothing
 * changes height or place in any state: Approve / Reject, the reason, the comment, the button.
 *   - the reason is enabled only with Reject and required then (a dependent field is disabled, not hidden: rules, 6);
 *   - the comment is always there, internal, required only for «Other»;
 *   - Confirm marks the part and turns into Change in the same place; the third approval says it verifies.
 * Sending a request or a rejection is the bar's button, with what the client will read beside it.
 */
import type { MouseEvent } from "react"
import { optionLabel, PARTS, type Part } from "@neon/case"
import { Button } from "@neon/ui/components/button"
import { Input } from "@neon/ui/components/input"
import { RadioList } from "@neon/ui/components/radio"
import { Select } from "@neon/ui/components/select"
import { StatusMark } from "@neon/ui/components/status-mark"
import { useCase } from "./parts.tsx"
import { canConfirm, confirmOutcome, needsNote, reasonsFor, type Answer, type Answers } from "./review.ts"

const CHOICES = [
  { value: "approve", label: "Approve" },
  { value: "reject", label: "Reject" },
]

export function PartDecision({ part, answers, onChange, onConfirm }: {
  part: Part
  answers: Answers
  onChange: (patch: Partial<Answer>) => void
  onConfirm: () => void
}) {
  const { now } = useCase()
  const answer = answers[part]
  const { choice, confirmed } = answer
  const title = optionLabel(PARTS, part)
  const verifies = !confirmed && confirmOutcome(answers, part, now) !== null
  const approved = choice === "approve"

  function press(event: MouseEvent) {
    // Confirm and Change share their place: the second press of a double click would undo the first.
    if (event.detail > 1) return
    if (confirmed) onChange({ confirmed: false })
    else onConfirm()
  }

  return (
    <div data-part={part} data-density="s" className="flex flex-col gap-2 border-t border-line-subtle pt-3">
      <RadioList
        aria-label={`${title}: decision`}
        items={CHOICES}
        value={choice}
        disabled={confirmed}
        // A reason belongs to Reject: Approve does not keep one in a disabled field.
        onValueChange={(next) => onChange(next === "approve" ? { choice: "approve", reason: null } : { choice: "reject" })}
      />
      <Select
        inRow
        label={choice === "reject" ? "Choose a reason" : "Reason"}
        items={reasonsFor(part)}
        value={answer.reason}
        disabled={confirmed || choice !== "reject"}
        onValueChange={(reason) => onChange({ reason })}
      />
      <Input
        inRow
        label={`${title}: internal comment`}
        placeholder={needsNote(answer) ? "Comment (required for Other)" : "Internal comment (optional)"}
        aria-required={needsNote(answer) || undefined}
        disabled={confirmed}
        value={answer.note}
        onChange={(event) => onChange({ note: event.target.value })}
      />
      <Button
        block
        variant={confirmed ? "secondary" : "primary"}
        disabled={!confirmed && !canConfirm(part, answer)}
        onClick={press}
      >
        {confirmed ? (
          <>
            <StatusMark status={approved ? "done" : "failed"} />
            {approved ? "Approved" : "Rejected"} · Change
            <span className="sr-only"> {title}</span>
          </>
        ) : verifies ? (
          "Confirm and Verify"
        ) : (
          "Confirm"
        )}
      </Button>
    </div>
  )
}
