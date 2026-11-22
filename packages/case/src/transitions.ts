/*
 * What may happen to an application (decision 013, points 2–4):
 *   In review → Verified · Need more info · Rejected;  Need more info → In review, when the client sends again.
 * A pure function: the time comes from the caller, the application passed in is never changed. A request and a
 * rejection always carry a preset; which blocks are asked for follows from the presets (decision 016).
 */
import { BLOCKS, type Application, type Blocks, type HistoryEntry, type PartComment, type Reason, type Status } from "./application.ts"
import type { Moment } from "./dates.ts"
import { rejectPreset, requestedBlocks, requestPreset, type RejectPreset, type RequestPreset } from "./reasons.ts"

export type Action =
  | { type: "verify"; at: Moment; comments?: PartComment[] }
  | { type: "request-info"; at: Moment; reasons: Reason<RequestPreset>[]; comments?: PartComment[] }
  | { type: "reject"; at: Moment; reason: Reason<RejectPreset>; comments?: PartComment[] }
  | { type: "resend"; at: Moment; changes: Partial<Blocks> }

/** The only list of allowed moves: status → action → the status it leads to. */
export const TRANSITIONS: Record<Status, Partial<Record<Action["type"], Status>>> = {
  "in-review": { verify: "verified", "request-info": "need-info", reject: "rejected" },
  "need-info": { resend: "in-review" },
  verified: {},
  rejected: {},
}

export type TransitionResult = { ok: true; application: Application } | { ok: false; error: string }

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

  switch (action.type) {
    case "verify":
      return moved({ type: action.type, at: action.at, ...kept })
    case "reject": {
      if (!rejectPreset(action.reason.preset)) return refuse("The reason is not one of the presets")
      return moved({ type: action.type, at: action.at, reason: action.reason, ...kept })
    }
    case "request-info": {
      const { reasons, at } = action
      const codes = reasons.map((r) => r.preset)
      if (codes.length === 0) return refuse("A request gives at least one reason")
      if (new Set(codes).size !== codes.length) return refuse("A reason is given twice")
      const problem = reasons.map((r) => reasonProblem(requestPreset(r.preset), r.note)).find(Boolean)
      return problem ? refuse(problem) : moved({ type: action.type, at, blocks: requestedBlocks(codes, BLOCKS), reasons: [...reasons], ...kept })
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
