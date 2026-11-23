# 029 — The bank, slice 5: the demo

**Date:** 2026-11-24 · **Status:** built; slice 5 of [023](023-banking-after-verification.md)

## Decision

- **The gate needs no wiring of its own in the demo.** The phone already reads its application from the demo's store (021); the client app opens the account through the model the moment that application's status is Verified (024). So the operator's last approval opens the phone's bank in the same instant: the card is issued, Add Money, Send, Card and History turn on, the status card leaves.
- **The scene in the header gains its fourth step:** «Verified: the bank opens», after «The client sees the answer».
- **The demo's browser check** ends on the open bank (the card issued, Add Money and Send enabled, no status card) instead of the word «Verified», which Home no longer shows once the account is open.
- Pop-ups inside the phone (the Confirm and Find friends sheets) rise in the phone's own document, as the iframe of 014 intended.

## Not taken

- **Money in the back-office:** the operator reviews identity, not payments (023).
- **The examples' accounts:** the twelve example applications have no accounts; only the phone's client banks.
