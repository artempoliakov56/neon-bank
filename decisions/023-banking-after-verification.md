# 023 — The bank after verification: plan

*Amended by [032](032-bank-verbs-and-places.md): Home's buttons are verbs (Add Money, Send, Request), the bar holds places (Home, Card, Profile), History is a screen from See All.*

**Date:** 2026-11-23 · **Status:** accepted on 2026-11-23: the owner took all four recommendations («принимаю все четыре»); slice 1 of the bank

## Question

Verification ends today on a Home that says «Verified» and nothing else. What does it unlock, so the case shows why a bank verifies at all? The owner: banking from the mockups' P2P section, perhaps a card; «a case to be proud of in a portfolio».

## What the mockups have

The P2P section (Figma node `11494-5964`) has 31 frames, read at 1× as a guest in Chrome on 2026-11-23. The design-system page has the parts: the card, the four round actions, transaction and contact rows, the sheet, the keypads, the recipient header.

| Frames | What is there |
|---|---|
| 3.1.1 Home | avatar, «Hello, …» and «Nice to see you!», a bell with a lime dot; **a white card**: VISA, `•••• 2563`, «Balance $1234.00», «EX 06/26», pastel shapes and a chip; four round actions on gradients: Send, Request, E-wallet, More; «Activities» in a raised block with «View all»: a logo, the merchant, a line under it, the amount (green in, white out, red failed); a bottom bar with five icons (home, wallet, scan, chart, person) |
| 3.2.1 Find friends | a sheet over Choose recipient: link the phone to see which contacts use the bank; Link My Phone Number / Skip for Now |
| 3.3.1–3.3.3 Phone verification | country code with a flag and the number; empty, active, error, done |
| 3.4.1–3.4.4 The code | six cells (our CodeInput), Resend; empty, active, error, done |
| 3.5.1 Number linked | the success screen: «We found 19 friends», their faces, See My Contacts |
| 3.6.1–3.6.4 Choose recipient | a search «Type name, phone or IBAN» with a scan icon; Favorites with lime stars; Recents with the last amount (in green, out red); recipients known by a masked card or «Anonymous»; wrong characters in red under the field; a typed number gives Create Payment |
| 3.7.1–3.7.2 Send to | the recipient (photo, name, e-mail, «Last transfer: 13 Jan, 2025», star); the amount, lime with the caret while typed, white when done; «Transfer fee: $0.00»; Add a Comment; Send Instantly; an error under the amount at $0.00 |
| 3.8.1 Transfer successful | the success check, «You sent $200 to … Funds are available instantly», Link to Bill, Share, Done |

The colours page adds the four gradients of the actions: `D99CFF → FFD0F2`, `C79CFF → 9FBFFF`, `9CFFC3 → 9FDCFF`, `FFFB9C → FFB69F`.

**Not in the mockups:** adding money, the history beyond five rows, a transaction's details, a review before sending, the server's failures, limits, what Home is before verification, a screen of the card. The keypads are the phone's own (iOS number pad and keyboard with Done).

## Decision

### 1. Screens

```
Verified ──► Home: the card with the balance · Add Money · Send · Card · History · Activities (5) ──► View All
               │                                                                                       │
               ├─ Add Money: the transfer details → the money arrives (024)                            ▼
               ├─ Send: [Find friends sheet, once → phone → code → linked] → Choose Recipient           History → Details
               │         → Send To (amount, comment) → Confirm (sheet) → result (sent / failed / not confirmed)
               └─ Card: the card large · Show Details (number, expiry, CVC) · Freeze / Unfreeze · Monthly limit
Not verified ─► the same Home: balance $0.00, the actions locked: «Verify your identity to send money», the status card as today
```

A bottom bar of three: **Home · Card · History**, the mockups' icons (home, wallet, chart). The scan and profile icons have no screen behind them and are left out: a button that leads nowhere is worse than none.

### 2. Verification is the gate

The account exists from registration and is **locked** until the application is Verified. Locked, Home shows the same layout: the card with $0.00, the four actions disabled with «Verify your identity to send money», and the status card of decision 021 (In review, Action needed, Not verified) with its button. Verified opens it: the model's `open`, once. In the demo this happens the moment the operator verifies (slice 5); alone, through «Operator answers» (021) or «Jump to: Bank».

### 3. One money model, in `@neon/case`

Plain TypeScript, no React, like the application (014):

- `money.ts`: **amounts are integer cents**, never floats (`0.1 + 0.2`); parsing what is typed («1,200.5» → 120050, more than two decimals refused) and formatting (`$1,234.00`, a sign for in and out). One currency, USD, as the mockups.
- `account.ts`: the account (owner, `locked` or `open`, limits, the card) and **the ledger**, a list of transactions only appended to. **The balance is derived from the ledger**, never stored beside it, so the two cannot disagree.
- A transaction: id, time, kind (top-up, sent, received, card payment), amount, fee, status (completed, failed), the other side, the comment.
- `move(account, action)`: a pure function, the only way money moves (as `transition` for the application): `open`, `top-up`, `send`, `freeze`, `unfreeze`, `set-limit`. It refuses, with the reason the screen shows:
  - any money while locked;
  - zero, a negative, a fraction of a cent;
  - more than the balance with the fee;
  - more than one transfer may carry ($5,000) or than is left of the day ($10,000);
  - oneself as the recipient, a recipient not in the directory;
  - a comment over 140 characters;
  - **the same transfer id twice**: Try Again after «No response» sends the same id, so a transfer can never go out twice;
  - a card payment on a frozen card (only the examples have card payments).
- `directory.ts`: the synthetic NEON BANK customers one can send to, found by name, phone or card number.
- The self-test (`pnpm check`): every rule, then every rule broken on purpose and caught, as the application's.

### 4. Data: synthetic, with edges

- **Contacts** invented, with `@example.com` handles and **initials instead of the mockups' photos** (photos of real people). Edges: a name of 40 characters, one known only by a masked card (`•••• 4821`), one without a name («Anonymous» in the mockups: «Unknown recipient» here), a favourite never sent to.
- **Merchants** invented (the mockups' Udemy and Amazon are real brands and logos): round letter marks in the mockups' style.
- **Balance after verification: $0.00**, honest: Add Money is the first thing to do; the empty history says so. «Jump to: Bank» opens a verified account with a history of 30 days: in and out, a failed one, a large one ($12,345.67), a long comment.

### 5. Kit additions (`packages/ui`)

BankCard (the white card: number masked or shown, balance, expiry, frozen), ActionTile (the round gradient action with its label, disabled in the palette's grey, never faded), Avatar (initials or a mark), ListRow / TransactionRow (lead, two lines, trailing amount), AmountInput (the large amount with the currency, typed), BottomNav, Sheet (the Dialog as a bottom sheet below 640, which rules section 6 already asks for), SearchInput (Input with a trailing action). Tokens: the four gradients as roles, checked against their dark icons; a display step for the amount (about 40 px, measured in slice 2).

### 6. Prototype

«Server answers: Success · Error · No response» for Add, Send, Freeze and loading the history (skeleton, Error with Try Again). «Jump to» gains Bank. Auto-fill fills an amount and a comment. Browser checks for every flow in `tools/check/client.mjs` and the gate in `demo.mjs`.

### 7. Slices, each shown before the next

1. **This plan.**
2. **Home, Add Money, History, Details:** the gate, the card, the actions, the empty and the full history.
3. **Send:** recipient (search, favourites, recents, wrong characters, nobody found), amount (balance and limit errors while typing), Confirm, the result for Success, Error and No response; phone linking if the owner keeps it (question 2).
4. **The card**, if the owner agrees (question 1).
5. **The demo:** the phone's Home opens when the back-office verifies.

## Kept different from the mockups

| Mockup | Proposed | Why |
|---|---|---|
| The phone's own keypad drawn on Send To and Choose Recipient | The field asks for it (`inputmode="decimal"`), not drawn | Decision 007, the same as the code keypad of 1.4.3 |
| Request, E-wallet, More | Add Money, Send, Card, History | Request and E-wallet are flows of their own, not built; More would hold nothing. The four gradients stay |
| Send Instantly sends at once | Send opens a short Confirm sheet: to whom, the amount, the fee, «cannot be cancelled» | Rules 6: confirm what cannot be undone. Question 3 |
| Link to Bill, Share | View Receipt (the transaction's details), Done | A made-up link would lead nowhere; the receipt is real data |
| Photos of people, real brands | Initials, invented marks | Rules: synthetic data only |
| Five icons in the bottom bar | Three | Only what has a screen |
| `$1234.00` | `$1,234.00` | Rules 5: amounts with separators |
| Sentence case («Send instantly», «Choose recipient») | Title Case | Rules 5, as in 008 |

## Not taken and why

- **Floats for money:** `0.1 + 0.2 !== 0.3`; cents are integers.
- **A stored balance next to the ledger:** two truths that can drift; derived, it cannot.
- **A second package (`@neon/money`):** one model of the client in `@neon/case` (014); a file per idea is enough at this size.
- **Real card numbers, IBANs with real check digits:** numbers are invented and masked; a typed card number is matched against the directory only.
- **Money in the back-office:** the operator reviews identity, not payments; a payments console is a product of its own.

## The owner's answers, 2026-11-23

All four as recommended: the card tab (slice 4); phone linking and Find friends inside slice 3; a Confirm sheet; Add Money, Send, Card, History.

### The questions as they were asked

1. **The card (slice 4):** the mockups have it only on Home. A Card tab drawn in their style: the card large, Show Details with number, expiry and CVC masked until shown, Freeze / Unfreeze, a monthly limit. Recommended: yes, it is what verification visibly unlocks besides money.
2. **Phone linking and Find friends (frames 3.2–3.5, ten of 31):** recommended: yes, inside slice 3, once, before the first recipient: the mockups draw it and CodeInput is ready (007 left the phone for P2P).
3. **Confirm before sending** (a sheet) or **send at once** as the mockups. Recommended: the sheet.
4. **The actions:** Add Money, Send, Card, History instead of Request, E-wallet, More. Recommended: yes.

## Cost

Three model files and their self-test, about eight kit parts, eight to ten screens, two token additions. The client bundle grows again: split the bank and the verification flow into chunks (012 «Open»).

## Open

- What a rejected client sees on Home: the account stays locked (021 «Open»: whether one may try again).
- Notifications (the bell): not built.
- Currencies other than USD, cards from other banks: not built.
- **Request money** (the mockups' Request button; Revolut, Monzo, Wise and PayPal have it): a flow of its own, left for after the card (024, the owner's look).
