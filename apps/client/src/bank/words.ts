/*
 * How the client app says a transaction (decision 023): who, what, how much, which way, when. The amounts and the
 * balance come from @neon/case; only the words and the dates are the screen's.
 */
import { effect, formatMoney, initials, partyName, type Party, type Transaction } from "@neon/case"

export const KIND_WORDS: Record<Transaction["kind"], string> = {
  "top-up": "Bank transfer in",
  sent: "Sent",
  received: "Received",
  card: "Card payment",
}

export const DETAILS_TITLE: Record<Transaction["kind"], string> = {
  "top-up": "Money Added",
  sent: "Money Sent",
  received: "Money Received",
  card: "Card Payment",
}

/** What a row says under the name: the kind, the shop's trade, or why it failed. */
export function rowDetail(t: Transaction) {
  if (t.status === "failed") return `Declined: ${t.failure.replace(/\.$/, "").toLowerCase()}`
  if (t.kind === "card" && t.party.kind === "merchant") return `${KIND_WORDS.card} · ${t.party.category}`
  if (t.kind === "top-up") return "From your account"
  return t.comment || KIND_WORDS[t.kind]
}

/** The amount as the row shows it, and its tone: credits green, debits white, a failed one red and struck. */
export function rowAmount(t: Transaction) {
  const credit = t.kind === "top-up" || t.kind === "received"
  const text = formatMoney(credit ? t.amount : -t.amount, { signed: true })
  const tone = t.status === "failed" ? "failed" : effect(t) > 0 ? "credit" : "debit"
  return { text, tone } as const
}

export const AMOUNT_CLASS = { credit: "text-money-positive", debit: "text-fg-primary", failed: "text-money-negative line-through" } as const

/**
 * The round mark of a party (036): a person who set a picture gets their generated face (the kit's Avatar, seeded by
 * their id), another their initials; a customer known only by a card ending gets a card glyph, a shop its letters, a top-up «+».
 */
export const markOf = (party: Party) =>
  party.kind === "person" && party.name === "" ? { card: true }
    : party.kind === "person" && party.face ? { seed: party.id } : { initials: initials(party) }
export const nameFor = (t: Transaction) => partyName(t.party)

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" })
const DAY_THIS_YEAR = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" })
const TIME = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" })
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()
/** «14 Nov» in the current year, «14 Nov 2025» in another, as banking apps write it (2026-11-30). */
const day = (d: Date, now = new Date()) => (d.getFullYear() === now.getFullYear() ? DAY_THIS_YEAR : DAY).format(d)

/** «Today», «Yesterday» or «14 Nov» (with the year when it is not this one), in the phone's own time zone. */
export function dayLabel(at: string, now = new Date()) {
  const d = new Date(at)
  if (sameDay(d, now)) return "Today"
  if (sameDay(d, new Date(now.getTime() - 86_400_000))) return "Yesterday"
  return day(d, now)
}

/** «today», «yesterday» or «on 14 Nov», for the middle of a sentence. */
export function dayInSentence(at: string) {
  const d = dayLabel(at)
  return d === "Today" || d === "Yesterday" ? d.toLowerCase() : `on ${d}`
}

export const whenLong = (at: string) => `${day(new Date(at))}, ${TIME.format(new Date(at))}`

/** Newest first, grouped by the day they happened. */
export function byDay(ledger: Transaction[]) {
  const groups: { day: string; items: Transaction[] }[] = []
  for (const t of [...ledger].reverse()) {
    const day = dayLabel(t.at)
    const last = groups.at(-1)
    if (last?.day === day) last.items.push(t)
    else groups.push({ day, items: [t] })
  }
  return groups
}
