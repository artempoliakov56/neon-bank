# 032 — The bank's structure: verbs on Home, places in the bar

**Date:** 2026-11-24 · **Status:** built; reopens the actions and the bar of [023](023-banking-after-verification.md) at the owner's word

## The owner's remark

«Think the functions through: the tabs repeat the buttons (History and Card). It all looks unconsidered. I asked to think the UX through. Compare with other banks: what is wrong with ours, what is missing.»

## What was wrong

023 mapped the mockups' four actions onto Add Money, Send, Card, History, and the bar onto Home, Card, History. Two of the four buttons led to the same places as two of the three tabs. The mockups themselves were right and 023 broke them: their **buttons are verbs** (Send, Request, E-wallet, More) and their **bar holds places** (home, wallet, scan, analytics, profile).

## Against other banks (as their apps stood in 2025–2026)

| | Home's buttons (verbs) | The bar (places) | History | Card | Profile |
|---|---|---|---|---|---|
| Revolut | Add money, Move/Exchange, Details, More | Home, Invest, Payments, Crypto, … | a feed on Home, «See all», search and filters | from the card on Home | avatar at the top: details, limits, security, log out |
| Monzo | Pay, Move, Request (on Payments) | Home, Payments, Savings, Help | the feed is Home | Card in the account's settings | avatar: account, details, log out |
| Wise | Send, Add money, Request | Home, Cards, Recipients, Payments | the activity on Home, «See all» | a tab | avatar |
| Cash App | Add cash, Cash out | Money, Card, Pay, Activity, Investing | a tab (no button) | a tab (no button) | avatar |
| N26 | Transfer, … | Home, Spaces, … | the feed on Home, search | from Home | avatar |
| **The mockups** | **Send, Request, E-wallet, More** | **Home, wallet, scan, analytics, profile** | Activities + «View all» | — | a tab |
| **Ours before** | Add Money, Send, **Card, History** | Home, **Card, History** | a tab **and** a button | a tab **and** a button | none |

What every one of them has and we did not: **Request** money (the mockups' second button), a **profile** with the account's details, limits, security and **log out**, **filters** on the history, a **card on Home that opens the card**, and (Revolut, N26) **hiding the balance**.

## Decision

1. **Home's buttons are verbs only: Add Money, Send, Request.** The card and the history are not verbs.
2. **The bar holds places: Home, Card, Profile** (the mockups' first, second and last). It shows before verification too: Card says the card comes with verification, Profile shows the status and lets one log out.
3. **History is a screen, not a place:** «See All» under Activity opens it, with Back; filters All · Money In · Money Out · Card.
4. **The card on Home opens the Card tab**; an eye on it hides the balance (and the amounts in Activity), remembered while the app is open.
5. **Request:** a recipient (the same list as Send), an amount, a note → «Request $25.00 from Sam Okafor?» → the request waits in Activity, «Requested · waiting», with Cancel. In the prototype the contact pays a few seconds later (the convention of Add Money, 024): the request turns paid and the money arrives as a received transfer. The model keeps requests apart from the ledger: a request is not money until it is paid.
6. **Profile:** the name, e-mail and phone; the verification status (Verified on …, or what is still needed); the account's details with Copy (the same as Add Money's); the limits (a transfer, a day, the card's month); Log Out, which returns to Welcome.

## Not taken, and why

- **Analytics** (the mockups' fourth tab: spending by category): a place of its own with charts; worth a slice later, not a patch now.
- **Scan to pay** (the mockups' third tab): a camera flow with nothing to scan in a prototype.
- **Notifications** (the bell): not built.

## Built

- Model (`@neon/case`): `MoneyRequest`, the actions `request`, `request-paid` (the money arrives through `receive`, once), `request-cancel`; a request is kept apart from the ledger. 93 checks; the examples hold one request still waiting (Sam, half of a dinner).
- Kit: BankCard `onOpen` (one button stretched over the card, the text letting clicks through) and the eye (`balanceHidden`, `onToggleBalance`); Segmented (Base UI ToggleGroup); the mockups' request icon. Tokens: the gradients renamed by their use (`tile.request-*`, the mockups' Request), History's gradient removed with its tile.
- Screens: Home (three verbs, the waiting requests with Cancel, See All), Request From → Request Money → a confirm sheet → Request Sent; History with Back and its filters; Profile; the account's details shared by Add Money and Profile.
- In the prototype a request the client made is paid 5 seconds later (`REQUEST_PAID_AFTER`); a cancelled one never is.

## Checked

`pnpm check` (498 token checks, the bank's 93); in the preview, every path: the eye, the card opening its tab, Profile, Request with the contact paying after 5 s, Cancel, the filters (4 in, 4 out, 5 card, 13 all), Log Out back to Welcome. The client's bank checks: 57 of 57 (four new tests: History's filters and Back, Request, Profile and the eye); «the answer» checks 23 of 23.
