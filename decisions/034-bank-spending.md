# 034 — Spending: the mockups' fourth place

**Date:** 2026-11-24 · **Status:** built

## Question

The mockups' bar has four places besides scan: home, wallet, a pie chart, profile. 032 built three and left analytics «for later». Every bank of 032's comparison shows where the money went (Revolut Analytics, Monzo Trends, N26 Statistics), and our data already holds what it needs: the shops' trades and the transfers.

## Decision

- **A Spending tab** with the mockups' pie-chart icon: Home · Card · Spending · Profile.
- **One month at a time**, the months with any activity (up to three, newest first) as the kit's Segmented. «Spent in November 2026» and the total, large.
- **By kind:** card payments by the shop's trade (Café, Subscription, Groceries, Books), transfers to people as one line; each with its amount, its share as a bar (the kit's Progress, lime on the quiet track: no chart library for what a bar says plainly) and «89% · 3 payments». Largest first.
- **Biggest payments:** the three largest, opening their details.
- **What counts:** completed money out only. Money in and failed payments do not (a declined card payment spent nothing). The model's `spendingIn` decides, with the UTC month the limits use.
- The eye on Home (032) hides these amounts too.

## Not taken

- **A pie or donut chart:** the mockups' icon is a pie, but for four or five categories bars with numbers read faster and need no legend; a chart library would be the only one in the app.
- **Budgets per category:** a feature of its own.

## Checked

`pnpm check` (the bank's 102 checks: kinds, the total as the lines' sum, the failed one left out, another month empty); in the preview: November $985.64 over four kinds, October another total. The client's bank checks: 64 of 65, the miss my test's old expectation of three places; fixed, its test 11 of 11.

## The whole bank, checked once more

After 032–034 and the eye reaching the card's screen, the full browser run (`pnpm check:browser client demo`): the client **374 of 374**, the demo **26 of 26**.
