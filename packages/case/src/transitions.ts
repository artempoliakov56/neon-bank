/*
 * What may happen to an application (decision 013, points 2–4):
 *   In review → Verified · Need more info · Rejected;  Need more info → In review, when the client sends again.
 *   Rejected: the client may ask once to look again (appeal); the operator reopens it (→ In review) or keeps the
 *   rejection, which is then final (2026-11-25, the owner: Contact Support, as for the bank's alerts).
 * A pure function: the time comes from the caller, the application passed in is never changed. A request and a
 * rejection always carry a preset; which blocks are asked for follows from the presets (decision 016).
 */
import { BLOCKS, type Application, type Blocks, type HistoryEntry, type Operator, type PartComment, type Reason, type Status } from "./application.ts"
import type { Moment } from "./dates.ts"
import { rejectPreset, requestedBlocks, requestPreset, type Part, type RejectPreset, type RequestPreset } from "./reasons.ts"

export type Action =
  | { type: "verify"; at: Moment; by: Operator; comments?: PartComment[] }
  | { type: "request-info"; at: Moment; by: Operator; reasons: Reason<RequestPreset>[]; approved: Part[]; comments?: PartComment[] }
  | { type: "reject"; at: Moment; by: Operator; reason: Reason<RejectPreset>; comments?: PartComment[] }
  | { type: "resend"; at: Moment; changes: Partial<Blocks> }
  | { type: "appeal"; at: Moment; note: string }
  | { type: "reopen"; at: Moment; by: Operator; note: string }
  | { type: "keep-rejected"; at: Moment; by: Operator; note: string }

/** The only list of allowed moves: status → action → the status it leads to. */
export const TRANSITIONS: Record<Status, Partial<Record<Action["type"], Status>>> = {
  "in-review": { verify: "verified", "request-info": "need-info", reject: "rejected" },
  "need-info": { resend: "in-review" },
  verified: {},
  rejected: { appeal: "rejected", reopen: "in-review", "keep-rejected": "rejected" },
}

export type TransitionResult = { ok: true; application: Application } | { ok: false; error: string }

/** The longest note a client's request for a review may have. */
export const APPEAL_MAX = 280

/** A rejection the client asked to look at again, waiting for the operator: its appeal, or null. */
export function appealWaiting(application: Application) {
  const last = application.history.at(-1)
  return application.status === "rejected" && last?.type === "appeal" ? last : null
}

/** The client may ask to look again: rejected, and nothing has happened since the rejection. */
export const mayAppeal = (application: Application) => application.status === "rejected" && application.history.at(-1)?.type === "reject"

/** The request the client has to answer now, or null. */
export function openRequest(application: Application) {
  if (application.status !== "need-info") return null
  return application.history.findLast((entry) => entry.type === "request-info") ?? null
}

const refuse = (error: string): TransitionResult => ({ ok: false, error })

function reasonProblem(preset: { needsNote?: true } | undefined, note: string) {
  if (!preset) return "The reason is not one of the presets"
  if (preset.needsNote && note.trim() === "") return "«Other» needs an internal note"
  return ""
}

export function transition(application: Application, action: Action): TransitionResult {
  const status = TRANSITIONS[application.status][action.type]
  if (!status) return refuse(`«${action.type}» is not allowed from «${application.status}»`)

  const moved = (entry: HistoryEntry, changes: Partial<Blocks> = {}): TransitionResult => ({
    ok: true,
    application: { ...application, ...changes, status, history: [...application.history, entry] },
  })

  const kept = "comments" in action && action.comments?.length ? { comments: [...action.comments] } : {}
  if (action.type !== "resend" && action.type !== "appeal" && !(action.by?.id && action.by.name)) return refuse("A decision names the operator who made it")

  switch (action.type) {
    case "verify":
      return moved({ type: action.type, at: action.at, by: action.by, ...kept })
    case "reject": {
      if (!rejectPreset(action.reason.preset)) return refuse("The reason is not one of the presets")
      return moved({ type: action.type, at: action.at, by: action.by, reason: action.reason, ...kept })
    }
    case "request-info": {
      const { reasons, at } = action
      const codes = reasons.map((r) => r.preset)
      if (codes.length === 0) return refuse("A request gives at least one reason")
      if (new Set(codes).size !== codes.length) return refuse("A reason is given twice")
      const problem = reasons.map((r) => reasonProblem(requestPreset(r.preset), r.note)).find(Boolean)
      if (problem) return refuse(problem)
      // A part is either approved or asked for again, never both.
      const asked = new Set(codes.map((code) => requestPreset(code)?.part))
      if (action.approved.some((part) => asked.has(part))) return refuse("A part is both approved and asked for again")
      return moved({ type: action.type, at, by: action.by, blocks: requestedBlocks(codes, BLOCKS), reasons: [...reasons], approved: [...action.approved], ...kept })
    }
    case "appeal": {
      if (!mayAppeal(application)) return refuse("The client asks once, right after the rejection")
      const note = action.note.trim()
      if (note === "") return refuse("Say why the bank should look again")
      if (note.length > APPEAL_MAX) return refuse(`At most ${APPEAL_MAX} characters`)
      return moved({ type: "appeal", at: action.at, note })
    }
    case "reopen":
    case "keep-rejected": {
      if (!appealWaiting(application)) return refuse("Only a request for a review is answered")
      const note = action.note.trim()
      if (action.type === "keep-rejected" && note === "") return refuse("Keeping the rejection says why, in the internal note")
      return moved({ type: action.type, at: action.at, by: action.by, note })
    }
    case "resend": {
      const asked = openRequest(application)?.blocks
      if (!asked) return refuse("Nothing was asked for")
      const sent = Object.keys(action.changes)
      const exactly = sent.length === asked.length && asked.every((b) => action.changes[b])
      return exactly ? moved({ type: action.type, at: action.at, blocks: [...asked] }, action.changes) : refuse("Send exactly the blocks that were asked for")
    }
  }
}
