/*
 * Why an application is sent back or rejected (decision 016). The operator picks a preset; what the client reads
 * and which blocks are redone follow from it, so neither is typed and neither can disagree with the reason.
 * A preset's label is the operator's and never reaches the client: a suspicion gets a neutral text.
 * Order in each list: the commonest first, «Other» last. Nobody publishes shares, so the order is a judgement.
 */
import type { Block } from "./application.ts"
import type { Option } from "./reference.ts"

/** The operator's three checks: the five blocks of an application, grouped. */
export type Part = "face" | "personal" | "address"
export const PARTS: { value: Part; label: string; blocks: Block[] }[] = [
  { value: "face", label: "Face Match", blocks: ["face"] },
  { value: "personal", label: "Personal Information", blocks: ["document", "personal", "background"] },
  { value: "address", label: "Proof of Address", blocks: ["address"] },
]

/* ---------- what the client reads: draft wording ---------- */

export type RequestText = "face-unclear" | "document-not-valid" | "details-differ" | "proof-not-valid" | "more-needed"
export const REQUEST_TEXTS: Option<RequestText>[] = [
  { value: "face-unclear", label: "We could not see your face clearly." },
  { value: "document-not-valid", label: "We need a clear photo of a valid, original document." },
  { value: "details-differ", label: "Some details differ from your documents." },
  { value: "proof-not-valid", label: "We need a clear proof of address from the last 3 months." },
  { value: "more-needed", label: "We need a little more information." },
]

export type RejectText = "not-verified" | "cannot-open" | "under-age"
export const REJECT_TEXTS: Option<RejectText>[] = [
  { value: "not-verified", label: "We could not verify your identity." },
  { value: "cannot-open", label: "We cannot open an account for you." },
  { value: "under-age", label: "You must be 18 or older to open an account." },
]

/* ---------- what the operator picks: short enough to read at a glance ---------- */

export type RequestPreset =
  | "face-unclear"
  | "face-other"
  | "document-not-valid"
  | "details-differ"
  | "answers-unclear"
  | "personal-other"
  | "proof-not-valid"
  | "address-differs"
  | "address-other"

/** Each part has one «Other», and it never closes a case: closing needs a reason that has a name. */
export const REQUEST_PRESETS: (Option<RequestPreset> & { part: Part; blocks: Block[]; client: RequestText; needsNote?: true })[] = [
  { value: "face-unclear", part: "face", label: "Face not clearly visible", blocks: ["face"], client: "face-unclear" },
  { value: "face-other", part: "face", label: "Other", blocks: ["face"], client: "more-needed", needsNote: true },

  { value: "document-not-valid", part: "personal", label: "Document unreadable or not valid", blocks: ["document"], client: "document-not-valid" },
  { value: "details-differ", part: "personal", label: "Details differ from the document", blocks: ["personal"], client: "details-differ" },
  { value: "answers-unclear", part: "personal", label: "Tax, funds or PEP answer is unclear", blocks: ["background"], client: "more-needed" },
  { value: "personal-other", part: "personal", label: "Other", blocks: ["document", "personal", "background"], client: "more-needed", needsNote: true },

  { value: "proof-not-valid", part: "address", label: "Old, unreadable or wrong type", blocks: ["address"], client: "proof-not-valid" },
  { value: "address-differs", part: "address", label: "Address or name differs", blocks: ["address"], client: "details-differ" },
  { value: "address-other", part: "address", label: "Other", blocks: ["address"], client: "more-needed", needsNote: true },
]

export type RejectPreset = "another-person" | "not-live" | "forged" | "under-age" | "risk"

/** `sensitive`: the client gets a neutral text, whatever else changes. */
export const REJECT_PRESETS: (Option<RejectPreset> & { parts: Part[]; client: RejectText; sensitive?: true })[] = [
  { value: "another-person", parts: ["face"], label: "Not the document's holder", client: "not-verified", sensitive: true },
  { value: "not-live", parts: ["face"], label: "Not a live person", client: "not-verified", sensitive: true },
  { value: "forged", parts: ["personal", "address"], label: "Forged or altered document", client: "not-verified", sensitive: true },
  { value: "under-age", parts: ["personal"], label: "Under 18", client: "under-age" },
  { value: "risk", parts: ["personal"], label: "Sanctions, duplicate or other risk", client: "cannot-open", sensitive: true },
]

export const requestPreset = (code: RequestPreset) => REQUEST_PRESETS.find((p) => p.value === code)
export const rejectPreset = (code: RejectPreset) => REJECT_PRESETS.find((p) => p.value === code)

/** The blocks a request asks to send again, in the model's order. */
export function requestedBlocks(codes: RequestPreset[], order: Block[]): Block[] {
  return order.filter((block) => codes.some((code) => requestPreset(code)?.blocks.includes(block)))
}

/** What the client will read, each text once. The only way from a reason to the client's words. */
export function clientReads(reason: { request: RequestPreset[] } | { reject: RejectPreset }): string[] {
  const texts =
    "request" in reason
      ? reason.request.map((code) => REQUEST_TEXTS.find((t) => t.value === requestPreset(code)?.client)?.label)
      : [REJECT_TEXTS.find((t) => t.value === rejectPreset(reason.reject)?.client)?.label]
  return [...new Set(texts.filter((t) => t !== undefined))]
}
