/*
 * What the three checks add up to (decision 016), as plain logic: the status is never set by hand, it follows.
 *   a final reason in any part → Rejected, at once; all three confirmed → Verified, or Need more info with exactly
 *   the reasons given; otherwise the case stays open.
 */
import { clientReads, PARTS, REJECT_PRESETS, REQUEST_PRESETS, type Action, type Moment, type Part, type PartComment } from "@neon/case"

export type Answer = {
  choice: "approve" | "reject" | null
  /** A code of REQUEST_PRESETS or REJECT_PRESETS; null until picked. */
  reason: string | null
  note: string
  confirmed: boolean
}
export type Answers = Record<Part, Answer>

export const EMPTY_ANSWER: Answer = { choice: null, reason: null, note: "", confirmed: false }
export const emptyAnswers = (): Answers => ({ face: EMPTY_ANSWER, personal: EMPTY_ANSWER, address: EMPTY_ANSWER })

/** What a part may be rejected for: what the client can fix, what closes the application, and one «Other» last. */
export function reasonsFor(part: Part): { value: string; label: string; group?: string }[] {
  const own = REQUEST_PRESETS.filter((p) => p.part === part)
  return [
    ...own.filter((p) => !p.needsNote).map(({ value, label }) => ({ value, label, group: "Client sends again" })),
    ...REJECT_PRESETS.filter((p) => p.parts.includes(part)).map(({ value, label }) => ({ value, label, group: "Closes the application" })),
    ...own.filter((p) => p.needsNote).map(({ value, label }) => ({ value, label })),
  ]
}

const fixable = (code: string | null) => REQUEST_PRESETS.find((p) => p.value === code)
const final = (code: string | null) => REJECT_PRESETS.find((p) => p.value === code)

export function needsNote({ choice, reason }: Answer) {
  return choice === "reject" && Boolean(fixable(reason)?.needsNote)
}

export function canConfirm(part: Part, answer: Answer) {
  if (answer.choice === "approve") return true
  if (answer.choice !== "reject" || !reasonsFor(part).some((r) => r.value === answer.reason)) return false
  return !needsNote(answer) || answer.note.trim() !== ""
}

/** What confirming this part will do to the application, or null: it stays open. */
export function outcome(answers: Answers, confirming: Part, at: Moment): Action | null {
  const own = answers[confirming]
  if (!canConfirm(confirming, own)) return null
  const comments: PartComment[] = PARTS.flatMap(({ value }) => {
    const { choice, note, confirmed } = answers[value]
    const counts = choice === "approve" && (confirmed || value === confirming) && note.trim() !== ""
    return counts ? [{ part: value, text: note.trim() }] : []
  })
  if (own.choice === "reject") {
    const closes = final(own.reason)
    if (closes) return { type: "reject", at, reason: { preset: closes.value, note: own.note.trim() }, comments }
  }
  if (PARTS.some((p) => p.value !== confirming && !answers[p.value].confirmed)) return null
  const reasons = PARTS.flatMap((p) => {
    const answer = answers[p.value]
    const asked = answer.choice === "reject" ? fixable(answer.reason) : undefined
    return asked ? [{ preset: asked.value, note: answer.note.trim() }] : []
  })
  return reasons.length > 0 ? { type: "request-info", at, reasons, comments } : { type: "verify", at, comments }
}

/** What the client would read as the answers stand, confirmed or not yet: for the bar at the bottom. */
export function willRead(answers: Answers): string[] {
  const picked = PARTS.map((p) => answers[p.value]).filter((answer) => answer.choice === "reject")
  for (const { reason } of picked) {
    const closes = final(reason)
    if (closes) return clientReads({ reject: closes.value })
  }
  return clientReads({ request: picked.flatMap(({ reason }) => fixable(reason)?.value ?? []) })
}
