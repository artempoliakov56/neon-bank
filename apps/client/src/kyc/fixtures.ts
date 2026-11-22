/* A finished verification of the invented Alex Morgan, for the prototype's «Jump to» switch. Synthetic only. */
import { READ_FROM_DOCUMENT as D } from "@/kyc/data"
import type { Kyc } from "@/kyc/state"

export const DONE_IDENTITY: Kyc = {
  docCountry: "EE",
  docType: "id-card",
  docDone: true,
  faceConsent: true,
  faceDone: true,
  personal: null,
  background: null,
  address: null,
}

export const DONE_ALL: Kyc = {
  ...DONE_IDENTITY,
  personal: { firstName: D.firstName, middleName: D.middleName, lastName: D.lastName, gender: D.gender, dateOfBirth: D.dateOfBirth },
  background: { residence: "EE", citizenship: "EE", taxCountry: "EE", taxId: "TX 4821 0937", funds: "salary", pep: false },
  address: {
    line1: "12 Harbour Street, flat 4",
    line2: "",
    city: "Tallinn",
    region: "",
    postcode: "10111",
    country: "EE",
    proof: new File(["synthetic"], "utility-bill.pdf", { type: "application/pdf" }),
  },
}
