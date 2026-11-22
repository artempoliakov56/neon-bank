/*
 * The invented Alex Morgan, born 14/03/1994: what the client's «scanner» reads, what «Fill This Screen» types and
 * the first example application. No real person (rules: never real data).
 */
import type { Address, Background, IdentityDocument, Personal } from "./application.ts"
import { sideCount, type CountryCode, type DocType, type Side } from "./reference.ts"

const personal: Personal = { firstName: "Alex", middleName: "", lastName: "Morgan", gender: "female", dateOfBirth: "1994-03-14" }
const background: Background = { residence: "EE", citizenship: "EE", taxCountry: "EE", taxId: "TX 4821 0937", funds: "salary", pep: false }
const address: Address = {
  line1: "12 Harbour Street, flat 4",
  line2: "",
  city: "Tallinn",
  region: "",
  postcode: "10111",
  country: "EE",
  proof: { name: "utility-bill.pdf", mediaType: "application/pdf", bytes: 184_320 },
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

/** A scan of the specimen as the document that was chosen: always the same invented person. */
export function scanSpecimen(country: CountryCode, type: DocType): IdentityDocument {
  const { number, expires } = SPECIMEN.document
  return { country, type, number, expires, read: { ...personal }, photos: specimenPhotos(type) }
}
