# 024 — The bank, slice 2: the money model, Home, Add Money, History

**Date:** 2026-11-23 · **Status:** built; slice 2 of [023](023-banking-after-verification.md); waits for the owner's look

## Question

Slice 2 of 023: the money model with its self-test, verification as the gate, and the first screens: Home as the mockups' 3.1.1, a test top-up, the history and one transaction.

## Decision

### The model (`@neon/case`)

- `money.ts`: integer cents; typed text ↔ cents and cents ↔ text only here. «$0.29» is 29 cents, not 28.999…; a third decimal, letters and a second point are refused with a sentence; an empty field is not an error.
- `directory.ts`: seven invented customers (`example.com`, phones from the 555-0100…0199 range kept for fiction), four invented shops, the test top-up. Edges: a name of 40 characters, a customer known only by a card ending (shown `•••• 4821`), a favourite never paid.
- `account.ts`: `newAccount` (locked), `move` (open, top-up, send, receive, card payment, freeze, unfreeze, set limit), `balance` = the sum of the ledger, `canSend`, the limits ($5,000 a transfer, $10,000 a day, $10,000 a top-up), the card. A card payment refused by the card (frozen, over the month's limit, no money) is kept as **failed**, so the client sees the attempt; a refused transfer is not kept at all.
- **The card number** is 16 invented digits starting with 9 (no network issues it) whose last digit is chosen to **fail the Luhn check**: it can never be a real card's number. The self-test proves it, and that a real-shaped number (4242…) passes the same check.
- `bank-examples.ts` (`@neon/case/bank-examples`): a month of history built **by `move` itself**, one step at a time, so an example cannot hold what the model forbids; a refused step throws. Times count back from now.
- `bank-selftest.ts` in `pnpm check`: 73 checks, then seven breaks on purpose, each caught: the gate left open, ids not remembered (a transfer twice), the balance not checked, the day's limit forgotten, a real-looking card, the account changed in place, floats for money.

### The gate

The account exists from the start, locked. The client app opens it through the model the moment its application is verified (`useEffect` on the status), whether the verdict came from the demo's operator or the panel's «Operator answers». Locked, Home is the same screen: the card with `•••• •••• •••• ••••`, «$0.00», «After verification»; the four actions disabled with «Verify your identity to send money» under them; the application's status card (021, moved here from the KYC summary); an empty activity that says payments come after verification; no bottom bar.

### Screens, measured from 3.1.1 at 1×

| Part | Mockup | Built |
|---|---|---|
| Header | 48 px avatar, «Hello Artem,» 16 grey, «Nice to see you!» 20 semibold, a bell | the same in the 72 px bar; the greeting is the title (`h1`), the larger line a line; initials; no bell (nothing behind it) |
| Card | 342 × 176, radius 8, padding 24, white; VISA, chip, two pale shapes (#FCFFDD, #CEE0F3, sampled), `**** 2563`, «Balance», `$1234.00` 24, `EX 06/26` 14 | the same; NEON BANK where VISA was (a real brand); the shapes' colours exact; bullets; `$1,234.00` |
| Actions | four 40 px circles on the colours page's gradients, 24 px icons, 14 px labels | Add Money (mint, the mockups' wallet), Send (pink, the mockups' plane), Card (violet, drawn), History (butter, drawn); hover and pressed are the shared washes on a layer of their own, since the gradient is the fill |
| Activities | raised block, «Activities» 18 semibold, «View all» grey pill, rows of 44 px marks, 16 semibold + 14 grey, the amount at the end | «Activity», «View All» as a new Button variant `tonal`; credits green, debits white, a failed one red and struck |
| Bottom bar | five icons, the current lime | Home and History (Card joins in slice 4); `sticky` at the bottom, so on a phone, where the page scrolls, it stays in sight |

- **Add Money** (not in the mockups), as the owner's look decided it (below): this account's details for a bank transfer from the client's own account at another bank (name, account number, routing number, bank, each number with Copy) and «Waiting for your transfer. It usually arrives in minutes.» **The prototype's convention:** $500.00 from «Example Bank» arrives by itself 3 seconds after the details are shown (Fill This Screen: at once), through the model's `top-up`, once per visit (the id is made when the screen opens); an alert says it arrived and the new balance, then Done. The details load through the prototype's server: a skeleton, an error with Try Again. The numbers are invented from the account's id: the account number starts with 90, the routing number with 99 (no US bank is given it) and fails the ABA check, as the card number fails Luhn; the self-test proves both.
- **History**: newest first, grouped by day (Today, Yesterday, then the date in the phone's time zone); it loads through the prototype's server: a skeleton, an error with Try Again («Your money is safe; only the list could not be shown»), the list, or nothing yet with Add Money.
- **Details**: the mark, the amount, Completed or Failed, then To / From / Shop, what, when, why it failed, the comment, the fee for a transfer, the reference. A failed amount is grey here, not struck: the badge says it.
- **Jump to: Bank** in the prototype panel: Alex Morgan verified through the model, with the month of history.

### Kit (`packages/ui`)

New: Avatar, ActionTile, BankCard, List / ListRow, BottomNav, AmountInput; Button `tonal`. Icons exported from the mockups in the owner's editor (the owner allowed it, 2026-11-23): Send, Wallet, Home filled, Star, Comment; drawn in the set's style where the mockups have none: Card, Receipt, Chevron right, Snowflake. Tokens: the eight gradient stops and the card face's roles (both themes the same: a card is an object), the step `4xl` 48/56 and the role `amount`; 503 token checks (10 new pairs and distinctions: dark ink on every gradient stop 4.5:1, card text on the face and on its shapes, the shapes seen on the card by ΔE).

## The owner's look, 2026-11-23

The first Add Money was a «test top-up»: an amount and a button, money from nowhere. The owner: «a strange function, where did you get it from». It was mine (023, the actions), made because a verified account opens with $0.00 and the mockups have no way for money to come in. Weighed with the owner:

| Way | For | Against |
|---|---|---|
| A card or a bank transfer, both | how real banks top up | screens and a card number field outside the mockups |
| A friend's transfer arrives by itself | no screen at all | nobody sends money to a stranger's new account |
| Request money, as the mockups' button | a real P2P feature (Revolut, Monzo, Wise, PayPal) | a flow of its own (pending, paid, cancelled) and a control to make the contact pay: slice 3 would double |
| Money on the account from the start | P2P at once | the moment «verification opened the bank» is lost |
| **The transfer details, the money arrives by itself in seconds (chosen)** | real, one screen, no field; the empty account is seen and the money comes at once | «it arrives by itself» is a prototype's convention: said here |

«Jump to: Bank» still opens a funded account with a month of history, for trying payments without the wait. Request stays out (023 «Open»).

## Kept different from the mockups

As 023 lists, and: the History action and tab use a drawn receipt, where the mockups' fourth tab is a pie chart (analytics, which we do not build); the title is «Hello, Alex» and «Nice to see you!» the line under it.

## Checked

`pnpm check`: 503 token checks, the application's 308, the bank's 76, eight breaks, every one caught. In the preview at 390 and 375: the locked Home, Operator answers → Verify opening it at once, History with Error and Try Again, a failed payment's details; no console error; nothing past the edge at 375. After the owner's look: Summary → Submit → Verify → the empty Home → Add Money → the details → $500.00 arrived, the balance $500.00.

Browser checks added to `tools/check/client.mjs`: locked until verified; Add Money by bank transfer with its answers, Copy, and the money once per visit; History with its answers and a failed payment; the answer «Verify» now checks that the account opens. The first run, with the first Add Money: 334 of 334 behaviour checks (308 before). The run for the batch: see «Checked» in CONTEXT once the owner closes the batch. Not run for this slice: the demo (slice 5), the back-office (unchanged).

## Open

- History has no search or filter: a month is about fifteen rows. A filter (in / out) when the list grows.
- The card number is the same for every new account in the prototype (the account id is the same): it matters only once there are two accounts in one page.
- The UTC day counts the day's limit; the phone shows days in its own zone. Near midnight the two can differ by a day.
