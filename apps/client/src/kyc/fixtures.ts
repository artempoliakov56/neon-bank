/* The prototype's answers for «Fill This Screen» and «Jump to»: the invented Alex Morgan of @neon/case. Synthetic only. */
import { scanSpecimen, SPECIMEN } from "@neon/case"
import { EMPTY_KYC, personalInput, type AddressInput, type BackgroundInput, type Kyc } from "@/kyc/state"

/** What «Fill This Screen» types: synthetic, and valid for every rule of the forms. */
export const TEST_LOGIN = { email: SPECIMEN.email, password: "Neon-bank7!", code: "123456" }

export const TEST_PERSONAL = personalInput(SPECIMEN.personal)
export const TEST_BACKGROUND: BackgroundInput = SPECIMEN.background
export const TEST_ADDRESS: AddressInput = {
  ...SPECIMEN.address,
  proof: new File(["synthetic"], SPECIMEN.address.proof.name, { type: SPECIMEN.address.proof.mediaType }),
}

/** The document and the face check done at `at`, for «Jump to». */
export const doneIdentity = (at: string): Kyc => ({
  ...EMPTY_KYC,
  document: scanSpecimen(SPECIMEN.document.country, SPECIMEN.document.type),
  faceConsentAt: at,
  faceCheckedAt: at,
})

export const doneAll = (at: string): Kyc => ({
  ...doneIdentity(at),
  personal: TEST_PERSONAL,
  background: TEST_BACKGROUND,
  address: TEST_ADDRESS,
})
