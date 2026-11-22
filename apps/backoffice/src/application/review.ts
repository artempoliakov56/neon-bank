/*
 * What the three checks add up to (decision 016), as plain logic: the status is never set by hand, it follows.
 *   Confirm marks a part. The third approval verifies by itself. A request or a rejection is sent by its own button
 *   (the owner, 2026-11-23): a rejection as soon as a final reason is confirmed, the other parts still open to
 *   check; a request once all three are confirmed, so the client is asked once.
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

/** The comments of approved parts, which go with any decision. */
function comments(answers: Answers): PartComment[] {
  return PARTS.flatMap(({ value }) => {
    const { choice, note, confirmed } = answers[value]
    return choice === "approve" && confirmed && note.trim() !== "" ? [{ part: value, text: note.trim() }] : []
  })
}

const withConfirmed = (answers: Answers, part: Part): Answers => ({ ...answers, [part]: { ...answers[part], confirmed: true } })

/** What confirming this part does by itself: only the third approval does anything, it verifies. */
export function confirmOutcome(answers: Answers, confirming: Part, at: Moment): Action | null {
  if (!canConfirm(confirming, answers[confirming])) return null
  const next = withConfirmed(answers, confirming)
  const allApproved = PARTS.every((p) => next[p.value].confirmed && next[p.value].choice === "approve")
  return allApproved ? { type: "verify", at, comments: comments(next) } : null
}

/** What the button in the bar sends, as the confirmed answers stand, or null: nothing to send yet. */
export function sendable(answers: Answers, at: Moment): Extract<Action, { type: "request-info" | "reject" }> | null {
  const confirmed = PARTS.map((p) => answers[p.value]).filter((answer) => answer.confirmed && answer.choice === "reject")
  for (const answer of confirmed) {
    const closes = final(answer.reason)
    if (closes) return { type: "reject", at, reason: { preset: closes.value, note: answer.note.trim() }, comments: comments(answers) }
  }
  if (PARTS.some((p) => !answers[p.value].confirmed)) return null
  const reasons = confirmed.flatMap((answer) => {
    const asked = fixable(answer.reason)
    return asked ? [{ preset: asked.value, note: answer.note.trim() }] : []
  })
  return reasons.length > 0 ? { type: "request-info", at, reasons, comments: comments(answers) } : null
}

/** The parts a request names, for the button's label. */
export function requestedParts(answers: Answers) {
  return PARTS.filter((p) => answers[p.value].confirmed && answers[p.value].choice === "reject" && fixable(answers[p.value].reason))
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
