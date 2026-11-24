/*
 * Synthetic applications with edge cases, for the back-office and the demo. Every person, number and address is
 * invented; e-mails are on example.com. Statuses are reached through `transition`, never typed by hand.
 * Times are fixed: count waiting time from EXAMPLES_NOW, so a screenshot stays the same tomorrow.
 */
import { createApplication, type Address, type AddressLines, type Application, type Background, type Blocks, type Operator, type Personal } from "./application.ts"
import { yearsBetween, type Day, type Moment } from "./dates.ts"
import type { CountryCode, DocType } from "./reference.ts"
import { faceFrames, SPECIMEN, scanSpecimen, specimenPhotos } from "./specimen.ts"
import { transition, type Action } from "./transitions.ts"

export const EXAMPLES_NOW: Moment = "2026-11-22T12:00:00.000Z"

/** Invented operators of the back-office. The first is the one signed in to the prototype. */
export const OPERATORS: Operator[] = [
  { id: "OP-001", name: "Kai Example" },
  { id: "OP-002", name: "Sam Sample" },
]
const [, sam] = OPERATORS as [Operator, Operator]

const ago = (minutes: number): Moment => new Date(Date.parse(EXAMPLES_NOW) - minutes * 60_000).toISOString()
const HOUR = 60
const DAY = 24 * HOUR

function after(application: Application, ...actions: Action[]) {
  return actions.reduce((current, action) => {
    const result = transition(current, action)
    if (!result.ok) throw new Error(`${current.id}: ${result.error}`)
    return result.application
  }, application)
}

const fullName = (p: Personal) => [p.firstName, p.middleName, p.lastName].filter(Boolean).join(" ")

/** An address with a bill that says the same. */
function proved(lines: AddressLines, holder: string, file: Omit<Address["proof"], "read">, issued = "2026-10-28"): Address {
  return { ...lines, proof: { ...file, read: { holder, address: lines, issued } } }
}
const BILL = { name: "utility-bill.pdf", mediaType: "application/pdf", bytes: 240_000 }

/** An application where everything agrees; each example then changes what makes it a case. */
function sent(p: {
  id: string
  minutesAgo: number
  email: string
  person: Personal
  country: CountryCode
  type: DocType
  number: string
  expires?: string
  background?: Partial<Background>
  street: string
  city: string
  postcode: string
  billIssued?: string
}, change: (blocks: Blocks) => Partial<Blocks> = () => ({})) {
  const blocks: Blocks = {
    document: { country: p.country, type: p.type, number: p.number, expires: p.expires ?? "2032-05-31", read: p.person, photos: specimenPhotos(p.type) },
    face: { consentAt: ago(p.minutesAgo + 6), checkedAt: ago(p.minutesAgo + 5), image: "specimen", frames: faceFrames("specimen") },
    personal: p.person,
    background: { residence: p.country, citizenship: p.country, taxCountry: p.country, taxId: "TX 0000 1234", funds: "salary", pep: false, ...p.background },
    address: proved(
      { line1: p.street, line2: "", city: p.city, region: "", postcode: p.postcode, country: p.background?.residence ?? p.country },
      fullName(p.person),
      BILL,
      p.billIssued
    ),
  }
  return createApplication({ id: p.id, email: p.email, confirmedAt: ago(p.minutesAgo + 1), ...blocks, ...change(blocks) }, ago(p.minutesAgo))
}

/** The ordinary case: everything agrees, waiting 8 minutes. */
const typical = createApplication(
  {
    id: "NB-00000001",
    email: SPECIMEN.email,
    confirmedAt: ago(9),
    document: scanSpecimen(SPECIMEN.document.country, SPECIMEN.document.type),
    face: { consentAt: ago(14), checkedAt: ago(13), image: "specimen", frames: faceFrames("specimen") },
    personal: SPECIMEN.personal,
    background: SPECIMEN.background,
    address: SPECIMEN.address,
  },
  ago(8)
)

/** Waiting longest; what was typed differs from what was read. */
const differs = sent({
  id: "NB-00000002", minutesAgo: 3 * DAY, email: "jon.berg@example.com",
  person: { firstName: "Jonathan", middleName: "Peter", lastName: "Berg", gender: "male", dateOfBirth: "1987-11-02" },
  country: "GB", type: "driving-licence", number: "SP-DL-000002",
  street: "8 Example Road", city: "Leeds", postcode: "EX2 0AA",
}, (b) => ({
  personal: { ...b.personal, firstName: "Jon", middleName: "", dateOfBirth: "1987-02-11" },
  // The bill is for another house of the same street.
  address: { ...b.address, proof: { ...b.address.proof, read: { ...b.address.proof.read, address: { ...b.address.proof.read.address, line1: "18 Example Road" } } } },
}))

/** Everything as long as it gets, a photo that cannot be read. */
const longest = sent({
  id: "NB-00000003", minutesAgo: 5 * HOUR,
  email: "maximiliana.konstantina.featherstonehaugh-oyelaran-vandersloot@mail.example.com",
  person: { firstName: "Maximiliana-Konstantína", middleName: "Anne-Sophie Théodora", lastName: "Featherstonehaugh-Oyelaran van der Sloot", gender: "female", dateOfBirth: "1979-01-31" },
  country: "NL", type: "id-card", number: "SP-ID-000003-000000000",
  background: { taxId: "TX 0000 0000 0000 03", funds: "investments" },
  street: "1234 Burgemeester van Voorbeeldstraatweg, building C, entrance 4", city: "Nieuwerkerk aan den Voorbeeld", postcode: "0000 AA",
}, (b) => ({
  document: { ...b.document, photos: [{ side: "front", image: "specimen-blurred" }, { side: "back", image: "specimen" }] },
  address: proved(
    {
      line1: b.address.line1,
      line2: "Apartment 1208, care of the Featherstonehaugh household",
      city: b.address.city,
      region: "Zuid-Holland",
      postcode: b.address.postcode,
      country: b.address.country,
    },
    fullName(b.personal),
    { name: "scan_of_the_municipal_utility_bill_for_october_2026_final_version_2.jpeg", mediaType: "image/jpeg", bytes: 10_485_760 }
  ),
}))

/** Politically exposed; three countries in one application. */
const exposed = sent({
  id: "NB-00000004", minutesAgo: 26 * HOUR, email: "nino.sample@example.com",
  person: { firstName: "Nino", middleName: "", lastName: "Sample", gender: "unspecified", dateOfBirth: "1968-06-19" },
  country: "PT", type: "residence-permit", number: "SP-RP-000004",
  background: { citizenship: "GE", residence: "PT", taxCountry: "CY", funds: "other", pep: true },
  street: "4 Rua do Exemplo", city: "Porto", postcode: "0000-004",
})

/** The document expired yesterday. */
const expired = sent({
  id: "NB-00000005", minutesAgo: 95, email: "piotr.example@example.com",
  person: { firstName: "Piotr", middleName: "", lastName: "Przykład", gender: "male", dateOfBirth: "1955-09-09" },
  country: "PL", type: "passport", number: "SP-PP-000005", expires: "2026-11-21",
  background: { funds: "pension" },
  street: "5 Example Square", city: "Gdansk", postcode: "00-005",
})

/** As short as it gets: 18 today, the document's last day, no known media type, just sent. */
const shortest = sent({
  id: "NB-00000006", minutesAgo: 0, email: "a@example.com",
  person: { firstName: "A", middleName: "", lastName: "O", gender: "unspecified", dateOfBirth: "2008-11-22" },
  country: "AT", type: "passport", number: "SP6", expires: "2026-11-22",
  background: { taxId: "0006", funds: "savings" },
  street: "6", city: "X", postcode: "6",
}, (b) => ({ address: { ...b.address, proof: { ...b.address.proof, name: "a.png", mediaType: "", bytes: 1 } } }))

/** The same name as the ordinary case, another person: search has to tell them apart. */
const namesake = sent({
  id: "NB-00000007", minutesAgo: 40, email: "a.morgan@example.com",
  person: { ...SPECIMEN.personal, gender: "male", dateOfBirth: "2001-12-01" },
  country: "EE", type: "passport", number: "SP-PP-000007",
  street: "7 Sample Lane", city: "Tartu", postcode: "00007",
})

/** Two blocks asked for, not sent again yet. */
const waitingForClient = after(
  sent({
    id: "NB-00000008", minutesAgo: 2 * DAY, email: "lea.muster@example.com",
    person: { firstName: "Lea", middleName: "", lastName: "Muster", gender: "female", dateOfBirth: "1996-02-29" },
    country: "DE", type: "id-card", number: "SP-ID-000008",
    street: "8 Musterweg", city: "Berlin", postcode: "00008", billIssued: "2026-07-30",
  }),
  { type: "request-info", at: ago(DAY), by: sam, approved: ["personal"], reasons: [{ preset: "face-unclear", note: "Face in shadow." }, { preset: "proof-not-valid", note: "" }] }
)

/** Asked, sent again, waiting for the second look. */
const resent = after(
  sent({
    id: "NB-00000009", minutesAgo: 30 * HOUR, email: "marta.sintetica@example.com",
    person: { firstName: "Marta", middleName: "", lastName: "Sintética", gender: "female", dateOfBirth: "1990-07-07" },
    country: "ES", type: "passport", number: "SP-PP-000009",
    street: "9 Calle Ejemplo", city: "Valencia", postcode: "00009",
  }),
  { type: "request-info", at: ago(20 * HOUR), by: sam, approved: ["personal", "address"], reasons: [{ preset: "face-unclear", note: "Sunglasses on in every frame." }] },
  { type: "resend", at: ago(15), changes: { face: { consentAt: ago(30 * HOUR + 6), checkedAt: ago(16), image: "specimen", frames: faceFrames("specimen") } } }
)

const verified = after(
  sent({
    id: "NB-00000010", minutesAgo: 6 * HOUR, email: "jonas.pavyzdys@example.com",
    person: { firstName: "Jonas", middleName: "", lastName: "Pavyzdys", gender: "male", dateOfBirth: "1983-03-03" },
    country: "LT", type: "id-card", number: "SP-ID-000010",
    background: { funds: "business" },
    street: "10 Example Street", city: "Vilnius", postcode: "00010",
  }),
  { type: "verify", at: ago(5 * HOUR), by: sam }
)

/** Another face: the client reads the neutral reason, the suspicion stays inside. */
const rejected = after(
  sent({
    id: "NB-00000011", minutesAgo: 9 * DAY, email: "robin.fiction@example.com",
    person: { firstName: "Robin", middleName: "", lastName: "Fiction", gender: "unspecified", dateOfBirth: "1992-10-10" },
    country: "IT", type: "driving-licence", number: "SP-DL-000011",
    street: "11 Via Esempio", city: "Turin", postcode: "00011",
  }, (b) => ({ face: { ...b.face, image: "specimen-other-person", frames: faceFrames("specimen-other-person") } })),
  { type: "reject", at: ago(8 * DAY), by: sam, reason: { preset: "another-person", note: "The face is not the document's portrait: possible impersonation." } }
)

/** The document says 17: under age, whatever was typed. */
const underAge = sent({
  id: "NB-00000012", minutesAgo: 25, email: "noa.young@example.com",
  person: { firstName: "Noa", middleName: "", lastName: "Young", gender: "female", dateOfBirth: "2009-06-01" },
  country: "FR", type: "id-card", number: "SP-ID-000012",
  street: "12 Rue Exemple", city: "Lyon", postcode: "00012",
}, (b) => ({ personal: { ...b.personal, dateOfBirth: "2007-06-01" } }))

export const EXAMPLES: Application[] = [typical, differs, longest, exposed, expired, shortest, namesake, waitingForClient, resent, verified, rejected, underAge]

/**
 * The demo's opening scene (decision 036): a few to open, not twelve. Three in review (one clean, one where what was
 * typed differs, one with an expired document), one waiting for the client, and Jonas Pavyzdys, verified, whose
 * account carries the two example alerts (035). The back-office alone keeps all twelve.
 */
export const SCENE: Application[] = [typical, differs, expired, waitingForClient, verified]

/* ---------- a long queue (decision 020): the same builder, many people ---------- */

const FIRST = ["Ada", "Ben", "Cleo", "Dan", "Eli", "Fay", "Gus", "Hana", "Ivo", "Jade", "Kit", "Lior", "Mila", "Nils", "Oona", "Pia", "Quin", "Rui", "Sora", "Teo"]
const LAST = ["Example", "Sample", "Specimen", "Placeholder", "Muster", "Esempio", "Ejemplo", "Przykład", "Pavyzdys", "Voorbeeld", "Mustermann", "Fiction", "Testa", "Probe", "Demo", "Mock"]
const PLACES: [CountryCode, string][] = [["AT", "Graz"], ["BE", "Ghent"], ["CZ", "Brno"], ["DE", "Bremen"], ["EE", "Tallinn"], ["ES", "Malaga"], ["FR", "Nantes"], ["GE", "Batumi"], ["GB", "York"], ["IT", "Bari"], ["LT", "Kaunas"], ["LV", "Riga"], ["NL", "Utrecht"], ["PL", "Lodz"], ["PT", "Braga"], ["UA", "Lviv"]]
const TYPES: DocType[] = ["passport", "id-card", "driving-licence", "residence-permit"]

/** 108 more, numbered from 13: every 9th waits for the client, every 11th is verified, every 17th rejected; some flags. */
export const CROWD: Application[] = Array.from({ length: 108 }, (_, k) => {
  const n = k + 13
  const id = `NB-${String(n).padStart(8, "0")}`
  const first = FIRST[(n * 7) % FIRST.length]!
  const last = LAST[(n * 5) % LAST.length]!
  const [country, city] = PLACES[(n * 3) % PLACES.length]!
  const type = country === "GB" && TYPES[n % 4] === "id-card" ? "passport" : TYPES[n % 4]!
  // Spread over two weeks, not in the order of the numbers.
  const minutesAgo = (n * 997) % (14 * DAY)
  const application = sent({
    id, minutesAgo, email: `${first}.${last}.${n}@example.com`.toLowerCase().replace("ł", "l"),
    person: { firstName: first, middleName: n % 6 === 0 ? "Example" : "", lastName: last, gender: (["female", "male", "unspecified"] as const)[n % 3], dateOfBirth: `${1950 + (n % 50)}-0${1 + (n % 9)}-1${n % 9}` },
    country, type, number: `SP-${String(n).padStart(6, "0")}`,
    // A few that expire soon or are politically exposed: the queue's flags; tax elsewhere is data, no flag (036).
    expires: n % 13 === 0 ? "2026-12-10" : undefined,
    background: { pep: n % 23 === 0, taxCountry: n % 19 === 0 ? "CY" : country, funds: n % 29 === 0 ? "other" : "salary" },
    street: `${n} Example Street`, city, postcode: String(10000 + n),
  }, (b) => (n % 31 === 0 ? { document: { ...b.document, photos: b.document.photos.map((p, i) => (i === 0 ? { ...p, image: "specimen-blurred" as const } : p)) } } : {}))
  if (n % 17 === 0) return after(application, { type: "reject", at: ago(Math.max(0, minutesAgo - HOUR)), by: sam, reason: { preset: "forged", note: "" } })
  if (n % 11 === 0) return after(application, { type: "verify", at: ago(Math.max(0, minutesAgo - 30)), by: sam })
  if (n % 9 === 0) return after(application, { type: "request-info", at: ago(Math.max(0, minutesAgo - 45)), by: sam, approved: ["personal", "address"], reasons: [{ preset: "face-unclear", note: "" }] })
  return application
})

/* ---------- the examples at another moment (decision 022) ---------- */

const MOMENT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/
const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/

/**
 * The examples as if the scene were `to` instead of EXAMPLES_NOW: every moment moves by the same time and every day
 * by the same whole days, and an age stays the same, so every finding stays as it was (an expiry still «today», 17
 * still 17, a bill still 3 months old). For the demo, whose applications come with the real time (021).
 */
export function examplesAt(to: Moment, applications: Application[] = EXAMPLES): Application[] {
  const ms = Date.parse(to) - Date.parse(EXAMPLES_NOW)
  // Whole days between the two dates, not a rounded duration: «today» is a date.
  const days = Math.round((Date.parse(to.slice(0, 10)) - Date.parse(EXAMPLES_NOW.slice(0, 10))) / (DAY * 60_000))
  const byDays = (day: Day, n: number): Day => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY * 60_000).toISOString().slice(0, 10)
  const then = EXAMPLES_NOW.slice(0, 10), today = to.slice(0, 10)
  /** An age counts years, not days: across a 29 February the same days can make 18 into 17. The age is kept. */
  const born = (day: Day): Day => {
    const age = yearsBetween(day, then)
    let moved = byDays(day, days)
    while (yearsBetween(moved, today) > age) moved = byDays(moved, 1)
    while (yearsBetween(moved, today) < age) moved = byDays(moved, -1)
    return moved
  }
  const shift = (value: unknown, key = ""): unknown => {
    if (typeof value === "string" && MOMENT.test(value)) return new Date(Date.parse(value) + ms).toISOString()
    if (typeof value === "string" && DAY_ONLY.test(value)) return key === "dateOfBirth" ? born(value) : byDays(value, days)
    if (Array.isArray(value)) return value.map((v) => shift(v))
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shift(v, k)]))
    return value
  }
  return applications.map((a) => shift(a) as Application)
}
