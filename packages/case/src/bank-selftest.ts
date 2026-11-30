/*
 * Checks of the money rules (decision 023), then the same checks against the model broken on purpose: each break
 * must be caught, or the check is worth nothing (as selftest.ts for the application).
 *
 *   node src/bank-selftest.ts   (part of `pnpm check`)
 */
import { isDeepStrictEqual as same } from "node:util"
import { abaDigit, accountDetails, balance, canSend, CARD_LIMIT, COMMENT_MAX, effect, LIMITS, move, monthOf, newAccount, passesAba, passesLuhn, recentPeople, spendingIn, type Account, type MoneyAction, type MoveResult } from "./account.ts"
import { exampleAccount } from "./bank-examples.ts"
import { findPeople, initials, MERCHANTS, partyName, PEOPLE, searchProblem } from "./directory.ts"
import { formatMoney, parseAmount, typedAmount } from "./money.ts"
import { needsDecision, openReview, RULES } from "./monitoring.ts"

const NOW = "2026-11-23T12:00:00.000Z"
const LATER = "2026-11-23T13:00:00.000Z"
const OWNER = "alex.morgan@example.com"
type Move = typeof move
type Parse = typeof parseAmount
type Details = typeof accountDetails

function checks(mv: Move, parse: Parse, detailsOf: Details = accountDetails) {
  const failed: string[] = []
  let count = 0
  const expect = (what: string, passed: boolean) => {
    count++
    if (!passed) failed.push(what)
  }
  const ok = (r: MoveResult): Account => {
    if (!r.ok) throw new Error(r.error)
    return r.account
  }
  const refusedAs = (what: string, r: MoveResult, refusal: string) => expect(what, !r.ok && r.refusal === refusal)

  // Money as text
  const cents = (t: string) => {
    const r = parse(t)
    return r.ok ? r.cents : null
  }
  expect("«200» is 20000 cents", cents("200") === 200_00)
  expect("«1,200.5» is 120050 cents", cents("1,200.5") === 1_200_50)
  expect("«$0.29» is 29 cents, not 28.999…", cents("$0.29") === 29)
  expect("a third decimal is refused", cents("1.005") === null)
  expect("letters are refused", cents("12a") === null)
  expect("a second point is refused", cents("1.2.3") === null)
  expect("an empty field is empty, not an error", (() => { const r = parse(" "); return !r.ok && "empty" in r && r.error === "" })())
  expect("$1,234,567.89 with separators", formatMoney(1_234_567_89) === "$1,234,567.89")
  expect("a credit has a plus", formatMoney(165_00, { signed: true }) === "+$165.00")
  expect("a debit has the minus sign", formatMoney(-165_00, { signed: true }) === "−$165.00")
  expect("a filled field shows plain digits", typedAmount(1_200_50) === "1200.50")

  // The gate
  const locked = newAccount("A-TEST", OWNER)
  const anyMoney: MoneyAction[] = [
    { type: "top-up", id: "T1", at: NOW, amount: 10_00 },
    { type: "send", id: "T2", at: NOW, amount: 10_00, to: "P-001", comment: "" },
    { type: "freeze", at: NOW },
  ]
  for (const a of anyMoney) refusedAs(`locked: ${a.type} refused`, mv(locked, a), "locked")
  const open = ok(mv(locked, { type: "open", at: NOW }))
  refusedAs("opened twice", mv(open, { type: "open", at: NOW }), "open")
  expect("opening issues a card", open.card !== null && open.card.frozen === false && open.card.monthlyLimit === CARD_LIMIT.start)
  const n = open.card?.number ?? ""
  expect("the card number: 16 digits from 9, no network's", /^9\d{15}$/.test(n))
  expect("the card number fails Luhn, so it is no real card", !passesLuhn(n))
  expect("a real-shaped number passes our Luhn", passesLuhn("4242424242424242"))
  const details = detailsOf("A-TEST")
  expect("account details: 12 and 9 digits", /^\d{12}$/.test(details.accountNumber) && /^\d{9}$/.test(details.routingNumber))
  expect("the routing number fails the ABA check, so it is no real bank's", !passesAba(details.routingNumber) && details.routingNumber.startsWith("99"))
  expect("a real-shaped routing number passes our ABA check", passesAba("011000015"))

  // Top-up
  const funded = ok(mv(open, { type: "top-up", id: "T-TOP", at: NOW, amount: 1_000_00 }))
  expect("a top-up adds to the balance", balance(funded) === 1_000_00)
  refusedAs("a zero top-up", mv(open, { type: "top-up", id: "T0", at: NOW, amount: 0 }), "amount")
  refusedAs("a negative top-up", mv(open, { type: "top-up", id: "T0", at: NOW, amount: -5 }), "amount")
  refusedAs("a fraction of a cent", mv(open, { type: "top-up", id: "T0", at: NOW, amount: 10.5 }), "amount")
  refusedAs("a top-up over its limit", mv(open, { type: "top-up", id: "T0", at: NOW, amount: LIMITS.topUp + 1 }), "top-up-limit")
  refusedAs("the same top-up id twice", mv(funded, { type: "top-up", id: "T-TOP", at: NOW, amount: 1_00 }), "duplicate")

  // Send
  const send = (a: Account, amount: number, id = "T-S", extra: Partial<Extract<MoneyAction, { type: "send" }>> = {}) =>
    mv(a, { type: "send", id, at: NOW, amount, to: "P-001", comment: "", ...extra })
  const sent = ok(send(funded, 200_00))
  expect("a transfer takes exactly its amount and fee", balance(sent) === 800_00)
  expect("a transfer is in the ledger once", sent.ledger.filter((t) => t.id === "T-S").length === 1)
  refusedAs("the same transfer id twice (Try Again)", send(sent, 200_00), "duplicate")
  refusedAs("more than the balance", send(funded, 1_000_01, "T-B"), "balance")
  const jordans = ok(mv(ok(mv(newAccount("A-J", PEOPLE[0]!.email), { type: "open", at: NOW })), { type: "top-up", id: "J1", at: NOW, amount: 10_00 }))
  refusedAs("to oneself", send(jordans, 1_00, "T-SELF", { to: PEOPLE[0]!.id }), "self")
  refusedAs("to nobody", send(funded, 1_00, "T-N", { to: "P-404" }), "unknown-recipient")
  refusedAs("a comment too long", send(funded, 1_00, "T-C", { comment: "x".repeat(COMMENT_MAX + 1) }), "comment")
  expect("a comment at the limit goes", send(funded, 1_00, "T-C2", { comment: "x".repeat(COMMENT_MAX) }).ok)
  refusedAs("a zero transfer", send(funded, 0, "T-Z"), "amount")
  const rich = ok(mv(ok(mv(open, { type: "top-up", id: "R1", at: NOW, amount: 10_000_00 })), { type: "top-up", id: "R2", at: NOW, amount: 10_000_00 }))
  refusedAs("over one transfer's limit", send(rich, LIMITS.perTransfer + 1, "T-L"), "per-transfer")
  const twice = ok(send(ok(send(rich, 5_000_00, "D1")), 4_000_00, "D2"))
  refusedAs("over the day's limit", send(twice, 1_000_01, "D3"), "per-day")
  expect("the day's limit counts the day", send(twice, 1_000_00, "D4").ok)
  expect("tomorrow the day's limit starts again", mv(twice, { type: "send", id: "D5", at: "2026-11-24T08:00:00.000Z", amount: 5_000_00, to: "P-002", comment: "" }).ok)
  expect("what one may send: the smallest of the three", canSend(twice, LATER) === 1_000_00 && canSend(funded, NOW) === 1_000_00)

  // Card
  const coffee = (a: Account, id: string, amount = 4_80) => mv(a, { type: "card-payment", id, at: NOW, amount, merchant: MERCHANTS[0]! })
  const frozen = ok(mv(funded, { type: "freeze", at: NOW }))
  refusedAs("frozen twice", mv(frozen, { type: "freeze", at: NOW }), "frozen")
  refusedAs("unfrozen when not frozen", mv(funded, { type: "unfreeze", at: NOW }), "not-frozen")
  const declined = coffee(frozen, "C1")
  expect("a payment on a frozen card is kept as failed", declined.ok && declined.transaction?.status === "failed" && declined.transaction.failure !== "")
  expect("a failed payment takes nothing", declined.ok && balance(declined.account) === balance(frozen))
  expect("a payment on a card in force goes", (() => { const r = coffee(funded, "C2"); return r.ok && r.transaction?.status === "completed" && balance(r.account) === 1_000_00 - 4_80 })())
  const over = coffee(ok(mv(rich, { type: "set-limit", at: NOW, monthlyLimit: 100_00 })), "C3", 100_01)
  expect("over the monthly limit is kept as failed", over.ok && over.transaction?.status === "failed")
  refusedAs("a limit below the least", mv(funded, { type: "set-limit", at: NOW, monthlyLimit: CARD_LIMIT.min - 100 }), "card-limit")
  refusedAs("a limit in cents", mv(funded, { type: "set-limit", at: NOW, monthlyLimit: 150_50 }), "card-limit")

  // The ledger
  const before = structuredClone(funded)
  send(funded, 50_00, "T-IMM")
  expect("the account passed in is untouched", same(funded, before))
  expect("the ledger is appended to", same(sent.ledger.slice(0, funded.ledger.length), funded.ledger))
  expect("the balance is the sum of the ledger", balance(twice) === twice.ledger.reduce((s, t) => s + effect(t), 0))

  // The examples and the directory
  for (const at of [NOW, "2026-03-01T00:30:00.000Z", "2028-02-29T23:59:00.000Z"]) {
    let example: Account | null = null
    try {
      example = exampleAccount(OWNER, at)
    } catch {
      /* a broken example is reported below */
    }
    expect(`examples at ${at}: built by the model`, example !== null)
    if (!example) continue
    expect(`examples at ${at}: nothing after now`, example.ledger.every((t) => t.at <= at))
    expect(`examples at ${at}: in order`, example.ledger.every((t, i) => i === 0 || example!.ledger[i - 1]!.at <= t.at))
    expect(`examples at ${at}: ids unique`, new Set(example.ledger.map((t) => t.id)).size === example.ledger.length)
    expect(`examples at ${at}: a failed one`, example.ledger.some((t) => t.status === "failed"))
    expect(`examples at ${at}: money left`, balance(example) > 0)
  }
  expect("people: synthetic e-mails", PEOPLE.every((p) => p.email.endsWith("@example.com")))
  expect("people: fictional phone numbers (555-01xx)", PEOPLE.every((p) => /^\+1 \d{3} 555 01\d\d$/.test(p.phone)))
  expect("people: unique ids", new Set(PEOPLE.map((p) => p.id)).size === PEOPLE.length)
  expect("a nameless customer is shown by the card ending", partyName(PEOPLE.find((p) => p.name === "")!) === "•••• 4821")
  expect("initials of a long name: first and last", initials(PEOPLE[4]!) === "AC")
  expect("search: by a part of the name, any case", findPeople("rIVer").map((p) => p.id).join() === "P-001")
  expect("search: by the card's last 4", findPeople("4821").map((p) => p.id).join() === "P-006")
  expect("search: by phone digits with spaces", findPeople("555 0167").map((p) => p.id).join() === "P-002")
  expect("search: nobody", findPeople("Zebedee").length === 0)
  expect("search: signs that are no name or number say so", searchProblem("#$%^&*") !== "" && searchProblem("O'Neil-Smith +1 (202)") === "")
  const ledger = exampleAccount(OWNER, NOW)
  expect("recent people: newest first, each once", recentPeople(ledger).map((t) => (t.party as { id: string }).id).join() === "P-004,P-007,P-003,P-002,P-006,P-005,P-001")

  // Requests (032): not money until paid; paid once; cancelled stays cancelled.
  const asked = mv(funded, { type: "request", id: "R-1", at: NOW, amount: 25_00, from: "P-002", note: "Dinner" })
  expect("request: kept apart, the balance unchanged", asked.ok && asked.account.requests.length === 1 && balance(asked.account) === balance(funded))
  refusedAs("request: from oneself", mv(jordans, { type: "request", id: "R-2", at: NOW, amount: 1_00, from: "P-001", note: "" }), "self")
  refusedAs("request: from nobody", mv(funded, { type: "request", id: "R-3", at: NOW, amount: 1_00, from: "P-404", note: "" }), "unknown-recipient")
  refusedAs("request: zero", mv(funded, { type: "request", id: "R-4", at: NOW, amount: 0, from: "P-002", note: "" }), "amount")
  refusedAs("request: while locked", mv(locked, { type: "request", id: "R-5", at: NOW, amount: 1_00, from: "P-002", note: "" }), "locked")
  if (asked.ok) {
    const paid = mv(asked.account, { type: "request-paid", id: "T-PAY", request: "R-1", at: LATER })
    expect("request paid: the money arrives once, as received", paid.ok && balance(paid.account) === balance(funded) + 25_00 && paid.account.ledger.at(-1)?.kind === "received" && paid.account.ledger.at(-1)?.comment === "Dinner")
    expect("request paid: marked paid", paid.ok && paid.account.requests[0]?.status === "paid")
    if (paid.ok) refusedAs("request: paid twice", mv(paid.account, { type: "request-paid", id: "T-PAY2", request: "R-1", at: LATER }), "settled")
    const cancelled = mv(asked.account, { type: "request-cancel", request: "R-1", at: LATER })
    expect("request cancelled: no money", cancelled.ok && balance(cancelled.account) === balance(funded) && cancelled.account.requests[0]?.status === "cancelled")
    if (cancelled.ok) refusedAs("request: paid after cancel", mv(cancelled.account, { type: "request-paid", id: "T-PAY3", request: "R-1", at: LATER }), "settled")
  }
  expect("examples: a request waiting each way", ledger.requests.some((q) => q.status === "waiting" && q.direction === "out") && ledger.requests.some((q) => q.status === "waiting" && q.direction === "in"))

  // Spending (034): money out by what it went on; failed payments and money in do not count.
  const spentOne = coffee(funded, "SP-1")
  const spentTwo = spentOne.ok ? send(spentOne.account, 30_00, "SP-2") : spentOne
  const spentFail = spentTwo.ok ? coffee(ok(mv(spentTwo.account, { type: "freeze", at: NOW })), "SP-3", 9_99) : spentTwo
  if (spentFail.ok) {
    const s = spendingIn(spentFail.account, monthOf(NOW))
    expect("spending: by trade and transfers, largest first", s.lines.map((l) => l.category).join() === "Transfers to people,Café")
    expect("spending: the total is the lines' sum, the failed one left out", s.total === 30_00 + 4_80 && s.lines.reduce((t, l) => t + l.amount, 0) === s.total)
    expect("spending: another month is empty", spendingIn(spentFail.account, "2001-01").total === 0)
  } else expect("spending: the setup moves", false)

  // Monitoring (035): the rules open reviews; the bank clears, asks or restricts; the client answers.
  const OPR = { id: "OP-T", name: "Test Operator" }
  const big = mv(funded, { type: "receive", id: "T-BIG", at: NOW, amount: 2_000_00, from: "P-005", comment: "" })
  const review = big.ok ? big.account.reviews.find((x) => x.transactions.includes("T-BIG")) : undefined
  expect("monitoring: a credit of $2,000.00 opens a review", review?.rule === "large-in" && review.status === "open" && review.transactions.join() === "T-BIG")
  expect("monitoring: a credit under $2,000.00 opens none", (() => { const r = mv(funded, { type: "receive", id: "T-SM", at: NOW, amount: 1_999_99, from: "P-005", comment: "" }); return r.ok && r.account.reviews.length === 0 })())
  // At one transfer's limit only the largest payment could trip a rule: every threshold well under it.
  expect("monitoring: every threshold under one transfer's limit", Object.values(RULES).every((r) => r.threshold < LIMITS.perTransfer))
  expect("monitoring: the rule's words say its threshold", Object.values(RULES).every((r) => r.explain.startsWith(formatMoney(r.threshold))))
  expect("monitoring: a large top-up opens none", (() => { const r = mv(funded, { type: "top-up", id: "T-TU", at: NOW, amount: 9_000_00 }); return r.ok && r.account.reviews.length === 0 })())
  // One review per account and rule, as a case (036).
  const receive = (a: Account, id: string) => mv(a, { type: "receive", id, at: LATER, amount: 5_000_00, from: "P-002", comment: "" })
  const oneRule = (a: Account) => a.reviews.filter((x) => x.rule === "large-in").length === 1
  if (big.ok && review) {
    const second = receive(big.account, "T-BIG2")
    const joined = second.ok ? second.account.reviews[0] : undefined
    expect("case: a second hit joins the open review", second.ok && oneRule(second.account) && joined?.transactions.join() === "T-BIG,T-BIG2" && joined.status === "open" && joined.last === LATER)
    expect("case: the join is in the history", joined?.history.map((h) => h.type).join() === "opened,payment" && joined.history[1]?.type === "payment" && !joined.history[1].reopened)
    const closed = mv(big.account, { type: "review-clear", review: review.id, at: LATER, by: OPR, note: "" })
    const again = closed.ok ? receive(closed.account, "T-BIG3") : closed
    const reopened = again.ok ? again.account.reviews[0] : undefined
    expect("case: a hit on a cleared review opens it again", again.ok && oneRule(again.account) && reopened?.status === "open" && reopened.history.at(-1)?.type === "payment" && (reopened.history.at(-1) as { reopened?: boolean }).reopened === true)
    const asked = mv(big.account, { type: "review-ask", review: review.id, at: LATER, by: OPR, note: "" })
    const whileAsked = asked.ok ? receive(asked.account, "T-BIG4") : asked
    expect("case: a hit while asked keeps it asked", whileAsked.ok && oneRule(whileAsked.account) && whileAsked.account.reviews[0]?.status === "asked")
    const held = mv(big.account, { type: "review-restrict", review: review.id, at: LATER, by: OPR, note: "Held" })
    const whileHeld = held.ok ? receive(held.account, "T-BIG5") : held
    const news = whileHeld.ok ? whileHeld.account.reviews[0] : undefined
    expect("case: a hit while restricted keeps the restriction and waits for a decision", whileHeld.ok && oneRule(whileHeld.account) && news?.status === "restricted" && whileHeld.account.restriction !== null && news !== undefined && needsDecision(news))
    if (whileHeld.ok && news) {
      const kept = mv(whileHeld.account, { type: "review-restrict", review: review.id, at: LATER, by: OPR, note: "Still held" })
      expect("case: kept restricted, it no longer waits", kept.ok && kept.account.restriction !== null && kept.account.reviews[0] !== undefined && !needsDecision(kept.account.reviews[0]))
      if (kept.ok) refusedAs("case: restricting again without news", mv(kept.account, { type: "review-restrict", review: review.id, at: LATER, by: OPR, note: "Again" }), "review-state")
    }
    if (held.ok) refusedAs("case: restricting again without news", mv(held.account, { type: "review-restrict", review: review.id, at: LATER, by: OPR, note: "Again" }), "review-state")
    // The client asks support to look again at a restriction (036).
    if (held.ok) {
      const appeal = (a: Account, note = "I sold my car, the contract is attached") => mv(a, { type: "review-appeal", review: review.id, at: LATER, note })
      refusedAs("appeal: says why", appeal(held.account, "  "), "note")
      refusedAs("appeal: only on a restriction", appeal(big.account), "review-state")
      const asked = appeal(held.account)
      const waits = asked.ok ? asked.account.reviews[0] : undefined
      expect("appeal: kept, restricted, waits for the operator", asked.ok && waits?.status === "restricted" && asked.account.restriction !== null && waits !== undefined && needsDecision(waits) && waits.history.at(-1)?.type === "appeal")
      if (asked.ok) {
        refusedAs("appeal: once per decision", appeal(asked.account), "review-state")
        const kept = mv(asked.account, { type: "review-restrict", review: review.id, at: LATER, by: OPR, note: "Still not clear" })
        expect("appeal: kept restricted, it no longer waits, may be asked again", kept.ok && kept.account.reviews[0] !== undefined && !needsDecision(kept.account.reviews[0]) && appeal(kept.account).ok)
        const lifted = mv(asked.account, { type: "review-lift", review: review.id, at: LATER, by: OPR, note: "Checked" })
        expect("appeal: lifted, the account free", lifted.ok && lifted.account.restriction === null && lifted.account.reviews[0]?.status === "cleared")
      }
    }
  }
  expect("case: two rules stay two reviews", (() => {
    const out = send(rich, 2_500_00, "T-NP9", { to: "P-006" })
    const both = out.ok ? receive(out.account, "T-IN9") : out
    return both.ok && both.account.reviews.length === 2 && new Set(both.account.reviews.map((x) => x.rule)).size === 2
  })())
  const firstPay = send(rich, 2_500_00, "T-NP1", { to: "P-007" })
  expect("monitoring: a large transfer to a new payee opens a review", firstPay.ok && firstPay.account.reviews.some((x) => x.rule === "new-payee-large"))
  const againPay = firstPay.ok ? send(firstPay.account, 2_500_00, "T-NP2", { to: "P-007" }) : firstPay
  expect("monitoring: the same payee again opens none", againPay.ok && againPay.account.reviews.length === 1)
  if (big.ok && review) {
    const rv = (type: "review-clear" | "review-ask" | "review-restrict" | "review-lift", a: Account, note = "") => mv(a, { type, review: review.id, at: LATER, by: OPR, note })
    const cleared = rv("review-clear", big.account)
    expect("review: cleared", cleared.ok && cleared.account.reviews[0]?.status === "cleared" && cleared.account.restriction === null)
    if (cleared.ok) refusedAs("review: nothing after cleared", rv("review-ask", cleared.account), "review-state")
    refusedAs("review: a decision names its operator", mv(big.account, { type: "review-clear", review: review.id, at: LATER, by: { id: "", name: "" }, note: "" }), "note")
    refusedAs("review: lifting what is not restricted", rv("review-lift", big.account, "x"), "review-state")
    refusedAs("review: the client answers only when asked", mv(big.account, { type: "review-answer", review: review.id, at: LATER, answer: { source: "savings", note: "", proof: { name: "a.pdf", type: "application/pdf", bytes: 10 } } }), "review-state")
    const asked = rv("review-ask", big.account)
    expect("review: asked", asked.ok && asked.account.reviews[0]?.status === "asked")
    if (asked.ok) {
      refusedAs("answer: without a document", mv(asked.account, { type: "review-answer", review: review.id, at: LATER, answer: { source: "savings", note: "", proof: { name: "", type: "", bytes: 0 } } }), "answer")
      const answered = mv(asked.account, { type: "review-answer", review: review.id, at: LATER, answer: { source: "savings", note: " Sold my car ", proof: { name: "sale.pdf", type: "application/pdf", bytes: 2048 } } })
      expect("answer: kept, the review waits for the bank again", answered.ok && answered.account.reviews[0]?.status === "answered" && answered.account.reviews[0]?.answer?.note === "Sold my car")
      if (answered.ok) {
        refusedAs("restrict: says why", rv("review-restrict", answered.account, "  "), "note")
        const restricted = rv("review-restrict", answered.account, "The document does not match the amount")
        expect("restrict: the account is restricted", restricted.ok && restricted.account.restriction?.review === review.id)
        if (restricted.ok) {
          refusedAs("restricted: no sending", send(restricted.account, 1_00, "T-R1"), "restricted")
          refusedAs("restricted: no requests", mv(restricted.account, { type: "request", id: "R-R1", at: LATER, amount: 1_00, from: "P-002", note: "" }), "restricted")
          expect("restricted: money still comes in", mv(restricted.account, { type: "top-up", id: "T-R2", at: LATER, amount: 1_00 }).ok)
          const cardTry = coffee(restricted.account, "T-R3")
          expect("restricted: a card payment is kept as failed", cardTry.ok && cardTry.transaction?.status === "failed" && cardTry.transaction.failure === "Your account is restricted.")
          const lifted = rv("review-lift", restricted.account, "Checked with the client by phone")
          expect("lift: cleared, the restriction gone", lifted.ok && lifted.account.restriction === null && lifted.account.reviews[0]?.status === "cleared")
          expect("review: the history in order, with operators", lifted.ok && lifted.account.reviews[0]?.history.map((h) => h.type).join() === "opened,ask,answer,restrict,lift")
        }
      }
    }
  }
  expect("examples: the large credit is under review", ledger.reviews.some((x) => x.rule === "large-in" && x.status === "open"))
  expect("examples: two alerts, one a rule, one payment each", ledger.reviews.length === 2 && new Set(ledger.reviews.map((x) => x.rule)).size === 2 && ledger.reviews.every((x) => x.transactions.length === 1))

  // Asked to pay (033): paid through every check of a transfer, once; or declined. Each side settles only its own kind.
  const owed = mv(funded, { type: "request-in", id: "RI-1", at: NOW, amount: 40_00, from: "P-003", note: "Taxi" })
  if (owed.ok) {
    expect("asked to pay: nothing moves yet", balance(owed.account) === balance(funded))
    const payIt = mv(owed.account, { type: "request-pay", id: "T-RI", request: "RI-1", at: LATER })
    expect("asked to pay: paid once, sent with its note, linked", payIt.ok && balance(payIt.account) === balance(funded) - 40_00 && payIt.account.ledger.at(-1)?.kind === "sent" && payIt.account.requests[0]?.paidBy === "T-RI")
    if (payIt.ok) refusedAs("asked to pay: paid twice", mv(payIt.account, { type: "request-pay", id: "T-RI2", request: "RI-1", at: LATER }), "settled")
    refusedAs("asked to pay: not the client's to cancel", mv(owed.account, { type: "request-cancel", request: "RI-1", at: LATER }), "no-request")
    const declined = mv(owed.account, { type: "request-decline", request: "RI-1", at: LATER })
    expect("asked to pay: declined, no money", declined.ok && declined.account.requests[0]?.status === "declined" && balance(declined.account) === balance(funded))
    const owedEmpty = mv(open, { type: "request-in", id: "RI-2", at: NOW, amount: 40_00, from: "P-003", note: "" })
    if (owedEmpty.ok) refusedAs("asked to pay: more than the balance", mv(owedEmpty.account, { type: "request-pay", id: "T-RI3", request: "RI-2", at: LATER }), "balance")
  }
  return { failed, count }
}

const results = checks(move, parseAmount)
for (const what of results.failed) console.log(`FAIL    ${what}`)

// The model broken on purpose: [what, the broken pair, a failure that must appear].
const fakeCredit = { id: "FAKE", at: NOW, kind: "top-up" as const, amount: 100_000_00, fee: 0, status: "completed" as const, party: { kind: "top-up" as const, id: "own-bank" as const, name: "x" }, comment: "", failure: "" }
const BROKEN: [string, Move, Parse, string, Details?][] = [
  ["the monitoring rule switched off", (a, x) => { const r = move(a, x); return r.ok ? { ...r, account: { ...r.account, reviews: a.reviews } } : r }, parseAmount, "monitoring: a credit of $2,000.00 opens a review"],
  ["a second review for one rule", (a, x) => {
    const r = move(a, x)
    if (!r.ok || !r.transaction) return r
    const t = r.transaction
    const grown = r.account.reviews.filter((v) => a.reviews.some((o) => o.id === v.id && o.transactions.length < v.transactions.length))
    return grown.length ? { ...r, account: { ...r.account, reviews: [...a.reviews, ...grown.map((v) => ({ ...openReview(t, v.rule), id: `${v.id}-2` }))] } } : r
  }, parseAmount, "case: a second hit joins the open review"],
  ["a restriction ignored", (a, x) => move({ ...a, restriction: null }, x), parseAmount, "restricted: no sending"],
  ["a real routing number", move, parseAmount, "the routing number fails the ABA check, so it is no real bank's", (id) => ({ ...accountDetails(id), routingNumber: "991234560".slice(0, 8) + String(abaDigit("99123456")) })],
  ["the gate left open", (a, x) => move(x.type === "open" ? a : { ...a, status: "open" }, x), parseAmount, "locked: send refused"],
  ["ids not remembered", (a, x) => move({ ...a, ledger: a.ledger.map((t) => ({ ...t, id: `${t.id}-old` })) }, x), parseAmount, "the same transfer id twice (Try Again)"],
  ["the balance not checked", (a, x) => (x.type === "send" ? move({ ...a, ledger: [...a.ledger, fakeCredit] }, x) : move(a, x)), parseAmount, "more than the balance"],
  ["the day forgotten", (a, x) => move({ ...a, ledger: a.ledger.filter((t) => t.kind !== "sent") }, x), parseAmount, "over the day's limit"],
  ["a real-looking card", (a, x) => { const r = move(a, x); return r.ok && x.type === "open" ? { ...r, account: { ...r.account, card: { ...r.account.card!, number: "4242424242424242" } } } : r }, parseAmount, "the card number fails Luhn, so it is no real card"],
  ["the account changed in place", (a, x) => { const r = move(a, x); if (r.ok && r.transaction) a.ledger.push(r.transaction); return r }, parseAmount, "the account passed in is untouched"],
  ["floats for money", move, (t) => ({ ok: true, cents: Number.parseFloat(t.replace(/[$,]/g, "")) * 100 }), "«$0.29» is 29 cents, not 28.999…"],
]

let missed = 0
for (const [what, mv, parse, failure, det] of BROKEN) {
  let found: string[]
  try {
    found = checks(mv, parse, det).failed
  } catch (e) {
    found = [String(e)]
  }
  const caught = found.includes(failure)
  console.log(`${caught ? "caught " : "MISSED "} ${what}`)
  if (!caught) missed++
}

console.log(`bank: ${results.count - results.failed.length} of ${results.count} checks passed; self-test: ${missed ? `${missed} missed` : "every broken rule was caught"}`)
process.exitCode = results.failed.length || missed ? 1 : 0
