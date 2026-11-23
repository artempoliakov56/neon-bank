# 028 — The bank, slice 4: the card

**Date:** 2026-11-24 · **Status:** built; slice 4 of [023](023-banking-after-verification.md) (the owner: yes to a Card tab)

## Decision

The mockups have the card only on Home (3.1.1); its screen is drawn in their style from the same parts.

- **A tab** (Home · Card · History in the bar; the Card tile on Home opens it): the title in the top bar (026).
- **The card large** (BankCard): the number masked until shown; frozen, the face turns grey with a snowflake and «Frozen».
- **Card details** on a raised block: Show Details asks the prototype's server (a real bank asks for Face ID or a passcode here) and shows the number, the expiry and the CVC; they hide again after 30 seconds. The number starts with 9 and fails Luhn (024): never a real card's.
- **Freeze card**: a switch with what it does («A frozen card declines every payment until you unfreeze it»), through the server and the model's `freeze` / `unfreeze`. The example month already shows what freezing does: a payment declined while the card was frozen.
- **Monthly limit**: what is spent this month of the limit, with the progress bar; Change opens a sheet with the amount field: whole dollars from $100 to $10,000, the model's `set-limit` deciding.
- **Card payments**: the last three, with their days, opening their details.
- Every change: Error and No response leave the card as it was and say so.

## Not taken

- **Ordering a plastic card, PIN, Apple Pay:** each a flow with no screen in the mockups.
- **Copy on the card number:** a card number on a clipboard is a habit a bank should not teach; it is shown to be read.

## Checked

`pnpm check`; in the preview: the tab, Show Details with Error then Success, Freeze (the grey card, «Frozen»), a limit in cents refused, $500 saved. A browser check is written for the end of the bank.
