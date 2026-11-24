# 035 — The back-office and the account: one client, a second loop

**Date:** 2026-11-24 · **Status:** built at the owner's word («super, let's do it»: the account panel and alerts)

## Question

The back-office ended at the verdict on an application; the bank lived in the phone's memory alone. How does the operator see what the verdict opened, and how does verification go on after it?

## Decision

1. **The account joins the demo's one store** (021): `accounts`, `account(owner)`, `putAccount`, `applyAccount(owner, action)`, through `move` only. The client app reads its account from the store when given one and writes every change there; alone it keeps its own, as before.
2. **Monitoring is part of the model** (`monitoring.ts`), not a screen's idea: when `move` records a completed transaction, two rules may open a **review**:
   - **Large money in:** one credit of $10,000 or more;
   - **Large transfer to a new payee:** $2,000 or more to someone never paid before.
   A review is the bank's: open → **cleared** · **asked** (the client is asked for the source of funds) · **restricted**; asked → **answered** by the client; answered → cleared · asked again · restricted; restricted → cleared when lifted. Every operator step names its operator and keeps an internal note the client never reads.
3. **A restricted account** keeps receiving money and adding it, and stops sending, requests and card payments (a card payment is kept as failed, «Your account is restricted»). The client is told on Home, in words, with what still works.
4. **The back-office:**
   - **an Account panel** on a verified application: opened on, the balance, the card (frozen or not), a restriction, the last transactions, the reviews with links;
   - **Alerts**, a second section beside Applications in the app bar (two places now, so the bar holds a navigation again): a table of reviews, the ones needing a decision first, filters;
   - **the alert's screen:** what happened (the transaction, the rule in words), **what the bank already knows from the verification** (the main source of funds declared in the background answers, residence, PEP), the account and its last transactions, the client's answer with its document, the history as a timeline, and the decision: Clear, Ask for Source of Funds, Restrict Account (an internal note required), Lift Restriction.
5. **The client:** «Action needed: tell us where $12,345.67 came from» on Home → a screen with the source (the same list as the background question), a document and a note → sent; then «We are checking your answer». Restricted: a banner on Home, Send and Request off with the reason.
6. **The demo:** its scene gains the second loop; a prototype control under the phone, «Receive a Large Transfer», brings $12,000 from a customer the client never dealt with, so the alert appears in the back-office at once.

## Why this and not more

- **Freezing a card from the back-office:** the client freezes their own card; the bank restricts the account. One lever each.
- **A case-management system (assignees, SLAs):** the alert's history names who decided; assignment is a product of its own.
- **More rules (velocity, countries, structuring):** two rules show the mechanism; the model's rule list is where a third goes.
