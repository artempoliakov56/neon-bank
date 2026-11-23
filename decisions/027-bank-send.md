# 027 — The bank, slice 3: Send

**Date:** 2026-11-24 · **Status:** built; slice 3 of [023](023-banking-after-verification.md); waits for the owner's look

## Decision

The mockups' P2P flow (3.2–3.8), with the owner's answers of 023 (phone linking inside Send, a Confirm sheet):

| Screen | From the mockups | Mine |
|---|---|---|
| Choose Recipient (3.6) | search «Type name, phone or IBAN», Favorites with lime stars, Recents with the last amount, red text for wrong signs | search by name, phone or the card's last 4 (no IBAN in a US-dollar bank); «Contacts on NEON BANK» once the phone is linked; «Nobody found»; lists on raised blocks (026); the star toggles a favourite, beside the row, not inside its button |
| Find friends (3.2.1) | a sheet over Choose Recipient: Link My Phone Number, Skip for Now | offered once, the first time without a linked phone; afterwards «Find Contacts on NEON BANK» under the lists |
| Link Your Phone, the code, Phone Number Linked (3.3–3.5) | country code and number; six cells; success with the friends' faces | the code is a Select of five countries; 7–12 digits; any number and any 6 digits work (said under the field); initials for faces |
| Send Money (3.7) | the recipient with e-mail, last transfer and star; the amount lime while typed; «Transfer fee: $0.00»; Add a comment; Send instantly | «You can send up to …» (the smallest of balance, a transfer's limit and the day's); a wrong amount says why **in the model's own words**: the amount is tried on `move` and not kept; a comment up to 140 characters |
| Confirm (not in the mockups) | — | a sheet: «Send $200.00 to Jordan Rivers?», «It arrives instantly. A transfer cannot be cancelled.», to, amount, fee, balance after, comment; Send $200.00 / Cancel |
| Result (3.8.1) | the success check, «You sent $200 to …», Link to bill, Share, Done | Done and View Receipt (the transaction's details) |

- **Every server answer:** Error in the sheet says nothing left the account; No response says to try again and that it will not be sent twice. Try Again sends **the same transfer id**: made when Confirm first opens, kept through retries, new once the amount or the comment change. The model accepts an id once.
- **Kit:** Sheet (Base UI Dialog rising from the bottom of the phone's screen, not of the window: the app gives its screen through a context); ListRow `action` (a control beside the row's button); RoundButton `icon` (a 24 px icon in its place's colour). Model: `findPeople`, `searchProblem`, `recentPeople`, `lastWith`; 82 checks, every break caught.
- The phone, the offered sheet and the stars live in the app, kept between visits; «Jump to» resets them.

## Checked

`pnpm check`; in the preview: the sheet inside the phone, Link Your Phone → the code → Linked → Contacts; wrong signs, nobody, the card's last 4; over a transfer's limit and over the balance, in the model's words; Confirm with Error, then Success; the balance and the newest row. A browser check for the whole flow is written in `tools/check/client.mjs` and runs at the end of the bank.

## Open

- A swipe down does not close the sheet (Escape, a tap outside and Cancel do).
- Requesting money (023 «Open»).
