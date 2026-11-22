/*
 * Reference data and the prototype's synthetic answers for identity verification. No real person: the document
 * the «scanner» reads belongs to Alex Morgan, born 14/03/1994, an invented person (rules: never real data).
 */
import type { SelectItem } from "@neon/ui/components/select"

export type DocType = "passport" | "id-card" | "driving-licence" | "residence-permit"

/** Countries we take documents from. `id` — the country issues national ID cards accepted for verification. */
export const COUNTRIES: { value: string; label: string; id: boolean }[] = [
  { value: "AT", label: "Austria", id: true },
  { value: "BE", label: "Belgium", id: true },
  { value: "CY", label: "Cyprus", id: true },
  { value: "CZ", label: "Czechia", id: true },
  { value: "DE", label: "Germany", id: true },
  { value: "EE", label: "Estonia", id: true },
  { value: "ES", label: "Spain", id: true },
  { value: "FR", label: "France", id: true },
  { value: "GE", label: "Georgia", id: true },
  { value: "GB", label: "United Kingdom", id: false },
  { value: "IT", label: "Italy", id: true },
  { value: "KZ", label: "Kazakhstan", id: true },
  { value: "LT", label: "Lithuania", id: true },
  { value: "LV", label: "Latvia", id: true },
  { value: "NL", label: "Netherlands", id: true },
  { value: "PL", label: "Poland", id: true },
  { value: "PT", label: "Portugal", id: true },
  { value: "RS", label: "Serbia", id: true },
  { value: "TR", label: "Türkiye", id: true },
  { value: "UA", label: "Ukraine", id: true },
]
export const COUNTRY_ITEMS: SelectItem[] = [...COUNTRIES].sort((a, b) => a.label.localeCompare(b.label)).map(({ value, label }) => ({ value, label }))
export const countryName = (code: string | null) => COUNTRIES.find((c) => c.value === code)?.label ?? ""

export const DOC_TYPES: { value: DocType; title: string; description: string; sides: 1 | 2 }[] = [
  { value: "passport", title: "Passport", description: "The page with your photo", sides: 1 },
  { value: "id-card", title: "National ID Card", description: "Front and back", sides: 2 },
  { value: "driving-licence", title: "Driving Licence", description: "Front and back, photo card only", sides: 2 },
  { value: "residence-permit", title: "Residence Permit", description: "Front and back, if you live outside your citizenship country", sides: 2 },
]
export const docTypesFor = (country: string | null) =>
  DOC_TYPES.filter((d) => d.value !== "id-card" || COUNTRIES.find((c) => c.value === country)?.id)
export const docTitle = (t: DocType | null) => DOC_TYPES.find((d) => d.value === t)?.title ?? ""

export const GENDERS: SelectItem[] = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "unspecified", label: "Not specified (X on the document)" },
]

export const FUNDS: SelectItem[] = [
  { value: "salary", label: "Salary" },
  { value: "business", label: "Business income" },
  { value: "savings", label: "Savings" },
  { value: "investments", label: "Investments" },
  { value: "pension", label: "Pension or benefits" },
  { value: "other", label: "Other" },
]

/** What «Fill This Screen» types: synthetic, and valid for every rule of the forms. */
export const TEST_LOGIN = { email: "alex.morgan@example.com", password: "Neon-bank7!", code: "123456" }

/** What the «scanner» reads from the document (prototype: always the same invented person). */
export const READ_FROM_DOCUMENT = {
  firstName: "Alex",
  middleName: "",
  lastName: "Morgan",
  gender: "female",
  dateOfBirth: "14/03/1994",
  documentNumber: "XK4093271",
  expires: "08/2031",
}
