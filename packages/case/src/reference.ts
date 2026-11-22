/*
 * Reference data of an application: the codes it stores and the words both apps show for them.
 * A code and its text are separate fields of one row (docs/rules.md, section 9).
 */

export type Option<T extends string = string> = { value: T; label: string }

/** Countries we take documents from. `id` — the country issues national ID cards accepted for verification. */
export const COUNTRIES = [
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
] as const
export type CountryCode = (typeof COUNTRIES)[number]["value"]

export const COUNTRY_ITEMS: Option<CountryCode>[] = [...COUNTRIES]
  .sort((a, b) => a.label.localeCompare(b.label))
  .map(({ value, label }) => ({ value, label }))

export type DocType = "passport" | "id-card" | "driving-licence" | "residence-permit"
export type Side = "front" | "back"

export const DOC_TYPES: { value: DocType; title: string; description: string; sides: 1 | 2 }[] = [
  { value: "passport", title: "Passport", description: "The page with your photo", sides: 1 },
  { value: "id-card", title: "National ID Card", description: "Front and back", sides: 2 },
  { value: "driving-licence", title: "Driving Licence", description: "Front and back, photo card only", sides: 2 },
  { value: "residence-permit", title: "Residence Permit", description: "Front and back, if you live outside your citizenship country", sides: 2 },
]

export type Gender = "female" | "male" | "unspecified"
export const GENDERS: Option<Gender>[] = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "unspecified", label: "Not specified (X on the document)" },
]

export type Funds = "salary" | "business" | "savings" | "investments" | "pension" | "other"
export const FUNDS: Option<Funds>[] = [
  { value: "salary", label: "Salary" },
  { value: "business", label: "Business income" },
  { value: "savings", label: "Savings" },
  { value: "investments", label: "Investments" },
  { value: "pension", label: "Pension or benefits" },
  { value: "other", label: "Other" },
]

export const docTypesFor = (country: string | null) =>
  DOC_TYPES.filter((d) => d.value !== "id-card" || COUNTRIES.find((c) => c.value === country)?.id)
export const sideCount = (type: DocType | null) => DOC_TYPES.find((d) => d.value === type)?.sides ?? 1
export const docTitle = (type: DocType | null) => DOC_TYPES.find((d) => d.value === type)?.title ?? ""
export const optionLabel = (items: readonly Option[], value: string | null) => items.find((i) => i.value === value)?.label ?? ""
export const countryName = (code: string | null) => optionLabel(COUNTRIES, code)

/** A value a form holds as text → the code of the list. An unknown value is an error, not a silent skip. */
export function codeFrom<T extends string>(items: readonly { value: T }[], value: string | null): T {
  const found = items.find((i) => i.value === value)
  if (!found) throw new Error(`«${value}» is not a code of this list`)
  return found.value
}
