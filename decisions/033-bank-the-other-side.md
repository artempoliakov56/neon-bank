# 033 — The bank's other side: news, requests both ways, no dead ends

**Date:** 2026-11-24 · **Status:** built; follows [032](032-bank-verbs-and-places.md) on the owner's word («think it through until it is right, decide yourself»)

## What was still missing, walked as a client

| Found | Built |
|---|---|
| A contact paid a request and nothing said so: a row just changed | **Toast** in the kit (Base UI): «Jordan Rivers paid your request · +$25.00 for «Concert tickets»»; also for paying, declining and cancelling a request, freezing and unfreezing the card, a new monthly limit. Success and info leave after 5 s, an error stays until closed (rules 6) |
| Requests went one way: every P2P app also shows money one is asked for | **Requests asked of the client** (`request-in`): «Priya Raman asks you · Your half of the taxi», listed first, with **Pay**: a sheet with to whom, what for, the amount, the fee, the balance after; Pay goes through every check a transfer has (the model's words if it cannot: the balance, the limits), Decline Request says no |
| A payment that settled a request did not say so | The request keeps `paidBy`; the payment's details show «Priya Raman asked for it today» or «You asked for it on 22 Nov 2026» |
| Profile's phone: «not linked», and no way to link it there | **Link Phone** in Profile: the same three screens as inside Send, ending back in Profile |
| The requests' Pay and Cancel were cut by the card's edge | ListRow: with an action beside it the row takes what is left, never the whole width |

## Model

`MoneyRequest` gains `direction` (`out`: the client asked; `in`: the client is asked) and `paidBy`; the actions `request-in`, `request-pay` (through `send`, every check), `request-decline`; each side settles only its own kind (the client cannot cancel what they are asked, nor decline what they asked). 99 checks: paid once, declined, more than the balance, the wrong side. The examples hold one request each way.

## Checked

`pnpm check`; in the preview: Pay Priya (the toast, the row gone, the details' «Request» line), Jordan paying after 5 s with its toast, the card's toasts, Link Phone from Profile. The client's bank checks: 52 of 53, the one a page that did not load on the first cold start (Vite optimising the new import), 8 of 8 alone.

## Open

- Analytics (the mockups' fourth tab), scan to pay, notifications as a list: not built (032).
