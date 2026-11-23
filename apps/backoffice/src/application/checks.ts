/*
 * What the screen says about an application, as plain logic (decision 015): what to look at and why, per block.
 * Every «why» is derived from the data here and nowhere else. These are the prototype's checks, not a bank's rules.
 */
import { countryName, formatDay, GENDERS, optionLabel, yearsBetween, type Address, type Application, type Block, type Day, type Moment, type Personal } from "@neon/case"

export type Finding = {
  block: Block
  level: "problem" | "attention"
  text: string
  /** The row of the card's comparison it is about: the row says it, so the card does not repeat it above the list. */
  field?: string
  /** What that row says beside its label: red for a problem, amber for one to look into. A «Differs» row needs none. */
  mark?: string
}
export type Row = { label: string; value: string; reference: string; differs: boolean }

const DAY_MS = 24 * 60 * 60_000
const same = (a: string, b: string) => a.trim().replace(/\s+/g, " ").toLowerCase() === b.trim().replace(/\s+/g, " ").toLowerCase()
const row = (label: string, value: string, reference: string): Row => ({ label, value, reference, differs: !same(value, reference) })

export const fullName = (p: Personal) => [p.firstName, p.middleName, p.lastName].filter(Boolean).join(" ")

/** `today`: the day ages are counted on; without it the date of birth is shown without one. */
export function personalRows({ personal: p, document: { read: r } }: Pick<Application, "personal" | "document">, today?: Day): Row[] {
  const born = (day: Day) => (today ? `${formatDay(day)} (${yearsBetween(day, today)})` : formatDay(day))
  return [
    row("First name", p.firstName, r.firstName),
    row("Middle name", p.middleName, r.middleName),
    row("Last name", p.lastName, r.lastName),
    row("Gender", optionLabel(GENDERS, p.gender), optionLabel(GENDERS, r.gender)),
    row("Date of birth", born(p.dateOfBirth), born(r.dateOfBirth)),
  ]
}

export function addressRows(address: Address): Row[] {
  const read = address.proof.read.address
  const rows = [
    row("Address line 1", address.line1, read.line1),
    row("Address line 2", address.line2, read.line2),
    row("Town / City", address.city, read.city),
    row("Region / State", address.region, read.region),
    row("Postcode", address.postcode, read.postcode),
    row("Country", countryName(address.country), countryName(read.country)),
  ]
  // The optional lines only where one of the sources has them: a row of two dashes says nothing.
  return rows.filter((r) => r.value !== "" || r.reference !== "")
}

/** When this block reached the bank last. */
export function receivedAt({ history, sentAt }: Application, block: Block): Moment {
  const again = history.findLast((e) => e.type === "resend" && e.blocks.includes(block))
  return again?.at ?? sentAt
}

/** A closed case keeps what was true at the decision: a document does not expire in it afterwards. */
export function asOf({ status, history }: Application, now: Moment): Moment {
  return status === "verified" || status === "rejected" ? history.at(-1)!.at : now
}

function threeMonthsBefore(moment: Moment): Day {
  const date = new Date(moment)
  const day = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() - 3)
  // 31 May → 29 February, not 2 March.
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
  date.setUTCDate(Math.min(day, last))
  return date.toISOString().slice(0, 10)
}

export function findings(application: Application, now: Moment): Finding[] {
  const { document, face, background, address } = application
  const today = asOf(application, now).slice(0, 10)
  const found: Finding[] = []
  const problem = (block: Block, text: string, field?: string, mark?: string) => found.push({ block, level: "problem", text, field, mark })
  const attention = (block: Block, text: string, field?: string, mark?: string) => found.push({ block, level: "attention", text, field, mark })

  for (const { side, image } of document.photos) {
    if (image === "specimen-blurred") problem("document", `The ${side} photo is too blurred to read`)
  }
  const daysLeft = Math.round((Date.parse(document.expires) - Date.parse(today)) / DAY_MS)
  const days = `${daysLeft} ${daysLeft === 1 ? "day" : "days"}`
  if (daysLeft < 0) problem("document", `Expired on ${formatDay(document.expires)}`, "Expires", "Expired")
  else if (daysLeft === 0) attention("document", "Expires today", "Expires", "Today")
  else if (daysLeft <= 30) attention("document", `Expires in ${days}`, "Expires", `In ${days}`)

  if (face.image === "specimen-other-person") problem("face", "The face differs from the document's photo")

  for (const { label, differs } of personalRows(application)) {
    if (differs) problem("personal", `${label} differs from the document`, label)
  }
  // By what the document says: the client typed its own date, and the form stops only that one under 18.
  if (yearsBetween(document.read.dateOfBirth, today) < 18) problem("personal", "Under 18 by the document", "Date of birth", "Under 18")

  for (const { label, differs } of addressRows(address)) {
    if (differs) problem("address", `${label} differs from the proof`, label)
  }
  const { holder, issued } = address.proof.read
  if (!same(holder, fullName(document.read))) problem("address", "The proof names another person", "Name on the proof", "Another person")
  if (issued < threeMonthsBefore(receivedAt(application, "address"))) problem("address", "The proof was older than 3 months when sent", "Issued", "Over 3 months old")

  // The row's own label already names a PEP or «Other»: the mark only says it is to look into.
  if (background.pep) attention("background", "Politically exposed person", "Politically exposed", "To look into")
  if (background.taxCountry !== background.residence) attention("background", "Pays tax outside the country of residence", "Tax residence", "Not the residence")
  if (background.funds === "other") attention("background", "Source of funds is «Other»", "Source of funds", "To look into")
  if ((document.type === "passport" || document.type === "id-card") && background.citizenship !== document.country) {
    attention("background", "Citizenship differs from the document's country", "Citizenship", "Not the document's")
  }
  return found
}

/** How long it has been waiting for the operator: from sending, or from sending again. */
export function waitingSince({ history, sentAt }: Application): Moment {
  return history.findLast((e) => e.type === "resend")?.at ?? sentAt
}
