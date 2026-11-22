/*
 * What may happen to an application (decision 013, points 2–4):
 *   In review → Verified · Need more info · Rejected;  Need more info → In review, when the client sends again.
 * A pure function: the time comes from the caller, the application passed in is never changed.
 */
import { BLOCKS, type Application, type Block, type Blocks, type HistoryEntry, type Reason, type Status } from "./application.ts"
import type { Moment } from "./dates.ts"
import type { Option } from "./reference.ts"

export type RequestReason = "document-unreadable" | "document-expired" | "face-unclear" | "details-differ" | "proof-not-accepted" | "more-needed"
export type RejectReason = "not-verified" | "cannot-open"

/** What the client reads. Draft wording until slice 3; a suspicion is never worded here. */
export const REQUEST_REASONS: Option<RequestReason>[] = [
  { value: "document-unreadable", label: "We could not read your document." },
  { value: "document-expired", label: "Your document has expired." },
  { value: "face-unclear", label: "We could not see your face clearly." },
  { value: "details-differ", label: "Some details differ from your documents." },
  { value: "proof-not-accepted", label: "We could not accept your proof of address." },
  { value: "more-needed", label: "We need a little more information." },
]
export const REJECT_REASONS: Option<RejectReason>[] = [
  { value: "not-verified", label: "We could not verify your identity." },
  { value: "cannot-open", label: "We cannot open an account for you." },
]

export type Action =
  | { type: "verify"; at: Moment }
  | { type: "request-info"; at: Moment; blocks: Block[]; reason: Reason<RequestReason> }
  | { type: "reject"; at: Moment; reason: Reason<RejectReason> }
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

function reasonProblem(list: Option[], reason: Reason<string>) {
  if (!list.some((r) => r.value === reason.client)) return "The client's reason is not in the list"
  if (reason.internal.trim() === "") return "The internal note is empty"
  return ""
}

export function transition(application: Application, action: Action): TransitionResult {
  const status = TRANSITIONS[application.status][action.type]
  if (!status) return refuse(`«${action.type}» is not allowed from «${application.status}»`)

  const moved = (entry: HistoryEntry, changes: Partial<Blocks> = {}): TransitionResult => ({
    ok: true,
    application: { ...application, ...changes, status, history: [...application.history, entry] },
  })

  switch (action.type) {
    case "verify":
      return moved({ type: action.type, at: action.at })
    case "reject": {
      const problem = reasonProblem(REJECT_REASONS, action.reason)
      return problem ? refuse(problem) : moved({ type: action.type, at: action.at, reason: action.reason })
    }
    case "request-info": {
      const { blocks, reason, at } = action
      if (blocks.length === 0) return refuse("A request names at least one block")
      if (blocks.some((b, i) => !BLOCKS.includes(b) || blocks.indexOf(b) !== i)) return refuse("A block is unknown or named twice")
      const problem = reasonProblem(REQUEST_REASONS, reason)
      return problem ? refuse(problem) : moved({ type: action.type, at, blocks: [...blocks], reason })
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
