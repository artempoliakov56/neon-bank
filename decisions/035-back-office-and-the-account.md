# 035 — The back-office and the account: one client, a second loop

**Date:** 2026-11-24 · **Status:** built at the owner's word («super, let's do it»: the account panel and alerts)

## Question

The back-office ended at the verdict on an application; the bank lived in the phone's memory alone. How does the operator see what the verdict opened, and how does verification go on after it?

## Decision

1. **The account joins the demo's one store** (021): `accounts`, `account(owner)`, `putAccount`, `applyAccount(owner, action)`, through `move` only. The client app reads its account from the store when given one and writes every change there; alone it keeps its own, as before.
2. **Monitoring is part of the model** (`monitoring.ts`), not a screen's idea: when `move` records a completed transaction, two rules may open a **review**:
   - **Large money in:** one credit of $10,000 or more (since 036: $5,000, reached by a contact paying a request; and one review per account and rule, as a case);
   - **Large transfer to a new payee:** $2,000 or more to someone never paid before.
   A review is the bank's: open → **cleared** · **asked** (the client is asked for the source of funds) · **restricted**; asked → **answered** by the client; answered → cleared · asked again · restricted; restricted → cleared when lifted. Every operator step names its operator and keeps an internal note the client never reads.
3. **A restricted account** keeps receiving money and adding it, and stops sending, requests and card payments (a card payment is kept as failed, «Your account is restricted»). The client is told on Home, in words, with what still works.
4. **The back-office:**
   - **an Account panel** on a verified application: opened on, the balance, the card (frozen or not), a restriction, the last transactions, the reviews with links;
   - **Alerts**, a second section beside Applications in the app bar (two places now, so the bar holds a navigation again): a table of reviews, the ones needing a decision first, filters;
   - **the alert's screen:** what happened (the transaction, the rule in words), **what the bank already knows from the verification** (the main source of funds declared in the background answers, residence, PEP), the account and its last transactions, the client's answer with its document, the history as a timeline, and the decision: Clear, Ask for Source of Funds, Restrict Account (an internal note required), Lift Restriction.
5. **The client:** «Action needed: tell us where $12,345.67 came from» on Home → a screen with the source (the same list as the background question), a document and a note → sent; then «We are checking your answer». Restricted: a banner on Home, Send and Request off with the reason.
6. **The demo:** its scene gains the second loop; a prototype control under the phone, «Receive a Large Transfer», brings $12,000 from a customer the client never dealt with, so the alert appears in the back-office at once.

## Built

- **Model** (`monitoring.ts`, `account.ts`): `Review` with its history (opened, ask, answer, clear, restrict, lift), `rulesHit` called by `move` when it records a transaction; the operator's steps name their operator, restricting and lifting need a note; the client answers only an asked review, with a document. Top-ups from the client's own bank do not trip «large money in»: found by the self-test, the rule now counts money from another customer only. 123 checks, nine breaks caught (two new: the rule switched off, a restriction ignored).
- **Store:** `accounts`, `account(owner)`, `putAccount`, `applyAccount`; the demo starts with the accounts its verified examples opened (`accountsFor`), the back-office alone keeps the same in a store of its own. Jonas Pavyzdys (NB-00000010) has two alerts: $12,345.67 from Alexandria, $2,600.00 to Lena, a payee never paid before.
- **Back-office:** the app bar holds Applications and Alerts with the count that needs a decision; Alerts (Needs a Decision · All, a table, a list on a phone); the alert's screen; the Account panel on a verified application.
- **Client:** «A question about a payment · Action needed» on Home, Where Did the Money Come From? (the source from the background list, a document, a note), «We are checking your answer»; restricted, a banner and Send and Request off; for the client alone, the panel's «Bank» row (a large transfer, Clear, Ask Source of Funds, Restrict, Lift Restriction).
- **Demo:** «Receive a Large Transfer» under the phone once its account is open.

## Checked

`pnpm check`; in the demo, by script with the page's own store for the first verdict: the phone verified, a large transfer, the alert counted in the bar at once, Ask, the phone's question in the client's words, the answer with its document in the back-office, Clear, the phone with nothing to answer; Restrict without a note refused, with one the phone's banner and Send and Request off, the note never on the phone, Lift. Browser checks: the demo 31 of 31 (five new: the second loop with real events), the client's bank checks 65 of 65, the queue 63 of 63, the application screen 1984 of 1985 on the first run (the focus after a request read before it moved; the account panel is not drawn on a request) and **1985 of 1985** on the second, with no change between: a timing of the check, recorded here to watch.

## Why this and not more

- **Freezing a card from the back-office:** the client freezes their own card; the bank restricts the account. One lever each.
- **A case-management system (assignees, SLAs):** the alert's history names who decided; assignment is a product of its own.
- **More rules (velocity, countries, structuring):** two rules show the mechanism; the model's rule list is where a third goes.
