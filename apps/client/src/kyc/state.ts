/* What the client has given for identity verification so far. Kept in the app's memory: a prototype has no server. */
import type { DocType } from "@/kyc/data"

export type Personal = {
  firstName: string
  middleName: string
  lastName: string
  gender: string | null
  dateOfBirth: string
}

export type Background = {
  residence: string | null
  citizenship: string | null
  taxCountry: string | null
  taxId: string
  funds: string | null
  pep: boolean
}

export type Address = {
  line1: string
  line2: string
  city: string
  region: string
  postcode: string
  country: string | null
  proof: File | null
}

export type Kyc = {
  docCountry: string | null
  docType: DocType | null
  docDone: boolean
  faceConsent: boolean
  faceDone: boolean
  personal: Personal | null
  background: Background | null
  address: Address | null
}

export const EMPTY_KYC: Kyc = {
  docCountry: null,
  docType: null,
  docDone: false,
  faceConsent: false,
  faceDone: false,
  personal: null,
  background: null,
  address: null,
}

/** Latin letters (with accents), spaces, hyphens, apostrophes and dots: what a bank's records and cards accept. */
export const isLatinName = (v: string) => /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ' .-]*$/.test(v.trim())
export const isLatinText = (v: string) => /^[A-Za-z0-9À-ÖØ-öø-ÿ'.,/#&()\- ]+$/.test(v.trim())

/** «DD/MM/YYYY» → a date, or null if it is not one. */
export function parseDate(v: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v)
  if (!m) return null
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const date = new Date(y, mo - 1, d)
  return date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d ? date : null
}

export function ageOn(date: Date, today = new Date()) {
  let age = today.getFullYear() - date.getFullYear()
  const m = today.getMonth() - date.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < date.getDate())) age--
  return age
}

/** Types «14031994» as «14/03/1994». */
export const formatDateTyping = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 8)
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("/")
}
