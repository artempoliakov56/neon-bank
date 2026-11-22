/*
 * The specimen document lying on the table of the scanner's scene: the kit's drawing (the same one the operator
 * sees, decision 015) with the invented Alex Morgan on it (rules: synthetic data only). It stands where the
 * mockup's photo has a template of a real state's ID card (decision 012).
 */
import { SPECIMEN_CARD, SpecimenCard, type SpecimenDocument } from "@neon/ui/components/specimen"
import { docTitle, formatDay, SPECIMEN, type DocType } from "@neon/case"

const { personal: P, document: D } = SPECIMEN
const [expiryYear, expiryMonth] = D.expires.split("-")

export const CARD = SPECIMEN_CARD

const DATA: Omit<SpecimenDocument, "title"> = {
  surname: P.lastName,
  givenNames: P.firstName,
  dateOfBirth: formatDay(P.dateOfBirth).replaceAll("/", "."),
  sex: "F",
  number: D.number,
  expiry: `${expiryMonth}.${expiryYear}`,
  machineDates: [P.dateOfBirth.slice(2).replaceAll("-", ""), D.expires.slice(2).replaceAll("-", "")],
}

export function DocumentCard({ side, type }: { side: "front" | "back"; type: DocType | null }) {
  return <SpecimenCard side={side} data={{ ...DATA, title: docTitle(type) || "Identity Document" }} />
}
