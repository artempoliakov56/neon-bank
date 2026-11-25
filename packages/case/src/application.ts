/*
 * The application: what the client sent and what has happened to it since (decisions 013, 014).
 * Plain data only, no `File` and no class: it has to pass between apps and frames as it is.
 */
import type { Day, Moment } from "./dates.ts"
import type { CountryCode, DocType, Funds, Gender, Side } from "./reference.ts"
import type { Part, RejectPreset, RequestPreset } from "./reasons.ts"

export type Status = "in-review" | "need-info" | "verified" | "rejected"

export type Personal = {
  firstName: string
  /** Empty when the document has none. */
  middleName: string
  lastName: string
  gender: Gender
  dateOfBirth: Day
}

/** A prototype keeps no photos: it names the specimen picture to draw. */
export type DocumentImage = "specimen" | "specimen-blurred"
export type FaceImage = "specimen" | "specimen-other-person"

export type IdentityDocument = {
  country: CountryCode
  type: DocType
  number: string
  expires: Day
  /** What was read from the document, to compare with what the client typed (`personal`). */
  read: Personal
  photos: { side: Side; image: DocumentImage }[]
}

/** The moves of the client's face check, in their order (decision 016: the frames are kept as evidence). */
export type FaceMove = "straight" | "left" | "right" | "smile"
export const FACE_MOVES: FaceMove[] = ["straight", "left", "right", "smile"]

export type Face = { consentAt: Moment; checkedAt: Moment; image: FaceImage; frames: { move: FaceMove; image: FaceImage }[] }

export type Background = {
  residence: CountryCode
  citizenship: CountryCode
  taxCountry: CountryCode
  taxId: string
  funds: Funds
  /** Politically exposed person. */
  pep: boolean
}

export type AddressLines = {
  line1: string
  /** Optional: empty when not given. */
  line2: string
  city: string
  /** Optional: empty when not given. */
  region: string
  postcode: string
  country: CountryCode
}

/** What was read from the proof of address, to compare with the typed address (decision 015). */
export type ProofReading = { holder: string; address: AddressLines; issued: Day }

/** The file's description, never the file. `mediaType` is empty when the browser did not know it. */
export type Proof = { name: string; mediaType: string; bytes: number; read: ProofReading }

export type Address = AddressLines & { proof: Proof }

/** What can be asked for again and sent again, one by one. */
export type Blocks = {
  document: IdentityDocument
  face: Face
  personal: Personal
  background: Background
  address: Address
}
export type Block = keyof Blocks
export const BLOCKS: Block[] = ["document", "face", "personal", "background", "address"]

/**
 * A preset is always picked; what the client reads follows from it (reasons.ts). The note is internal, never shown
 * to the client; it is required where the preset is «Other».
 */
export type Reason<Code extends string> = { preset: Code; note: string }

/** An internal comment on a part that was approved, e.g. why a found difference is no problem. */
export type PartComment = { part: Part; text: string }

/** Who made a decision: the operator signed in to the back-office (decision 016). Synthetic in this project. */
export type Operator = { id: string; name: string }

export type HistoryEntry =
  | { type: "sent"; at: Moment }
  | { type: "verify"; at: Moment; by: Operator; comments?: PartComment[] }
  /** `approved`: the parts already approved, so after the client sends again only the others are checked. */
  | { type: "request-info"; at: Moment; by: Operator; blocks: Block[]; reasons: Reason<RequestPreset>[]; approved: Part[]; comments?: PartComment[] }
  | { type: "reject"; at: Moment; by: Operator; reason: Reason<RejectPreset>; comments?: PartComment[] }
  | { type: "resend"; at: Moment; blocks: Block[] }
  /** The client asks the bank to look again at a rejection (2026-11-25): their own words, once per rejection. */
  | { type: "appeal"; at: Moment; note: string }
  /** The operator, on the client's request: opened again for review, or the rejection kept (an internal note). */
  | { type: "reopen"; at: Moment; by: Operator; note: string }
  | { type: "keep-rejected"; at: Moment; by: Operator; note: string }

export type Submission = Blocks & {
  id: string
  email: string
  /** When «I confirm that the information I have provided is true and complete» was ticked. */
  confirmedAt: Moment
}

export type Application = Submission & {
  sentAt: Moment
  status: Status
  /** Oldest first; only ever appended to. */
  history: HistoryEntry[]
}

export function createApplication(submission: Submission, sentAt: Moment): Application {
  return { ...submission, sentAt, status: "in-review", history: [{ type: "sent", at: sentAt }] }
}
