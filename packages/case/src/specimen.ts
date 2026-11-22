/*
 * The invented Alex Morgan, born 14/03/1994: what the client's «scanner» reads, what «Fill This Screen» types and
 * the first example application. No real person (rules: never real data).
 */
import { FACE_MOVES, type Address, type AddressLines, type Background, type Face, type FaceImage, type IdentityDocument, type Personal, type ProofReading } from "./application.ts"
import type { Moment } from "./dates.ts"
import { sideCount, type CountryCode, type DocType, type Side } from "./reference.ts"

const personal: Personal = { firstName: "Alex", middleName: "", lastName: "Morgan", gender: "female", dateOfBirth: "1994-03-14" }
const background: Background = { residence: "EE", citizenship: "EE", taxCountry: "EE", taxId: "TX 4821 0937", funds: "salary", pep: false }
const lines: AddressLines = {
  line1: "12 Harbour Street, flat 4",
  line2: "",
  city: "Tallinn",
  region: "",
  postcode: "10111",
  country: "EE",
}
const address: Address = {
  ...lines,
  proof: {
    name: "utility-bill.pdf",
    mediaType: "application/pdf",
    bytes: 184_320,
    read: { holder: "Alex Morgan", address: lines, issued: "2026-11-03" },
  },
}

/** Whatever file is attached, the prototype reads the specimen's bill from it, 19 days old. */
export function readSpecimenProof(at: Moment): ProofReading {
  const issued = new Date(Date.parse(at) - 19 * 24 * 60 * 60_000).toISOString().slice(0, 10)
  return { holder: "Alex Morgan", address: { ...lines }, issued }
}

export const SPECIMEN = {
  email: "alex.morgan@example.com",
  document: { country: "EE", type: "id-card", number: "XK4093271", expires: "2031-08-31" },
  personal,
  background,
  address,
} as const

const SIDES: Side[] = ["front", "back"]
export const specimenPhotos = (type: DocType): IdentityDocument["photos"] =>
  SIDES.slice(0, sideCount(type)).map((side) => ({ side, image: "specimen" }))

/** One frame of each move, all of the same face. */
export const faceFrames = (image: FaceImage): Face["frames"] => FACE_MOVES.map((move) => ({ move, image }))

/** A scan of the specimen as the document that was chosen: always the same invented person. */
export function scanSpecimen(country: CountryCode, type: DocType): IdentityDocument {
  const { number, expires } = SPECIMEN.document
  return { country, type, number, expires, read: { ...personal }, photos: specimenPhotos(type) }
}
