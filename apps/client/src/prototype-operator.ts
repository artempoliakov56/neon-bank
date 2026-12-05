/*
 * The prototype's operator, for the client alone (in the demo the back-office decides). Invented, as the
 * back-office's first; not imported from the examples, so the client's bundle does not carry them.
 */
import { openRequest, type Action, type Application } from "@neon/case"
import type { Verdict } from "@/kyc/summary"
import type { OperatorAnswer } from "@/prototype-panel"

export const OPERATOR = { id: "OP-001", name: "Kai Example" }

/** What «Operator answers» decides: the face and the address asked again, or a neutral rejection. */
export function operatorAnswer(answer: OperatorAnswer): Action {
  const at = new Date().toISOString()
  if (answer === "verify") return { type: "verify", at, by: OPERATOR }
  if (answer === "reject") return { type: "reject", at, by: OPERATOR, reason: { preset: "another-person", note: "" } }
  if (answer === "reopen") return { type: "reopen", at, by: OPERATOR, note: "" }
  if (answer === "keep-rejected") return { type: "keep-rejected", at, by: OPERATOR, note: "Decided from the prototype panel" }
  return { type: "request-info", at, by: OPERATOR, approved: ["personal"], reasons: [{ preset: "face-unclear", note: "" }, { preset: "proof-not-valid", note: "" }] }
}

/** The screen after sending follows the application: its status and, when asked again, what for. */
export function verdictOf(a: Application | null): Verdict | undefined {
  if (!a) return undefined
  if (a.status === "verified" || a.status === "rejected") return { status: a.status, asked: [] }
  if (a.status === "need-info") return { status: "need-info", asked: openRequest(a)?.blocks ?? [] }
  return { status: "in-review", asked: [] }
}
