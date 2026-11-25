/*
 * Who money can go to or come from (decision 023): the NEON BANK customers the prototype knows, the shops in the
 * examples, and the client's own account at another bank, which tops this one up by a bank transfer (024).
 * All invented: names nobody has, `example.com` addresses, phone numbers from the range kept for fiction
 * (555-0100 to 555-0199), card endings that belong to no card. Initials stand for faces:
 * the mockups' photos are of real people.
 * Edges on purpose: a name of 40 characters, a customer known only by a card ending, a favourite never paid.
 */

export type Person = {
  kind: "person"
  id: string
  /** Empty when the customer shares no name: the screens show the card ending instead. */
  name: string
  email: string
  phone: string
  /** The last four digits of their NEON BANK card. */
  cardEnd: string
  /** Whether they set a picture (a generated face, 036): about half do, as in anyone's contacts; the rest show initials. */
  face?: boolean
}
export type Merchant = { kind: "merchant"; id: string; name: string; category: string }
/** The client's own account at another bank, where a top-up comes from (decision 024). */
export type TopUpSource = { kind: "top-up"; id: "own-bank"; name: string }
export type Party = Person | Merchant | TopUpSource

// «Example Bank» is invented, like everything here: no bank of that name is meant.
export const OWN_BANK: TopUpSource = { kind: "top-up", id: "own-bank", name: "Example Bank" }

export const PEOPLE: Person[] = [
  { kind: "person", id: "P-001", name: "Jordan Rivers", email: "jordan.rivers@example.com", phone: "+1 202 555 0142", cardEnd: "3071" },
  { kind: "person", id: "P-002", name: "Sam Okafor", email: "sam.okafor@example.com", phone: "+1 202 555 0167", cardEnd: "5528", face: true },
  { kind: "person", id: "P-003", name: "Priya Raman", email: "priya.raman@example.com", phone: "+1 202 555 0113", cardEnd: "9046", face: true },
  { kind: "person", id: "P-004", name: "Mateo Lindqvist", email: "mateo.lindqvist@example.com", phone: "+1 202 555 0188", cardEnd: "1239" },
  { kind: "person", id: "P-005", name: "Alexandria Montgomery-Vasquez de la Cruz", email: "a.montgomery@example.com", phone: "+1 202 555 0124", cardEnd: "7712" },
  { kind: "person", id: "P-006", name: "", email: "card.holder@example.com", phone: "+1 202 555 0199", cardEnd: "4821" },
  { kind: "person", id: "P-007", name: "Lena Fischer", email: "lena.fischer@example.com", phone: "+1 202 555 0105", cardEnd: "6650", face: true },
]

/** The client's own contacts in the prototype: whom they marked with a star. */
export const FAVOURITES = ["P-001", "P-002", "P-007"]

export const MERCHANTS: Merchant[] = [
  { kind: "merchant", id: "M-001", name: "Nightjar Coffee", category: "Café" },
  { kind: "merchant", id: "M-002", name: "Orbit Streaming", category: "Subscription" },
  { kind: "merchant", id: "M-003", name: "Lumen Books", category: "Books" },
  { kind: "merchant", id: "M-004", name: "Grocer & Co", category: "Groceries" },
]

/** What a screen calls someone: the name, or the card ending when they share none. */
export const partyName = (party: Party) => (party.kind === "person" && party.name === "" ? `•••• ${party.cardEnd}` : party.name)

/** Initials for the round mark that stands for a face or a logo: «JR»; «•» for a card ending. */
export function initials(party: Party) {
  if (party.kind === "top-up") return "+"
  if (party.kind === "person" && party.name === "") return "•"
  const words = party.name.split(/[\s-]+/).filter((w) => /^[A-Z]/.test(w))
  return ((words[0]?.[0] ?? "") + (words.length > 1 ? (words.at(-1)?.[0] ?? "") : "")).toUpperCase()
}

export const findPerson = (id: string) => PEOPLE.find((p) => p.id === id)

/** What a recipient search may hold: letters, digits, spaces and the signs of names and phone numbers. */
export const searchProblem = (query: string) =>
  /^[\p{L}\d\s+\-'().]*$/u.test(query) ? "" : "Use letters, digits and spaces only."

/** NEON BANK customers matching a name, a phone number (digits anywhere) or the card's last digits. */
export function findPeople(query: string, among: Person[] = PEOPLE) {
  const q = query.trim().toLowerCase()
  if (q === "") return among
  const digits = q.replace(/\D/g, "")
  return among.filter((p) =>
    (p.name !== "" && p.name.toLowerCase().includes(q)) ||
    (digits.length >= 3 && p.phone.replace(/\D/g, "").includes(digits)) ||
    (digits.length >= 4 && digits.endsWith(p.cardEnd)))
}
