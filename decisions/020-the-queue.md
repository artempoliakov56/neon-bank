# 020 — The queue

**Date:** 2026-11-23 · **Status:** built; slice 4 of [013](013-back-office-plan.md), shown to the owner before slice 5

## Question

The operator's first question (013): who is waiting, and who has waited longest? Until now a plain list of the 12 examples stood in for the queue.

## Decision

1. **One table under a toolbar, both in S** (013, point 7). Columns, in the order an operator reads a case: Applicant (the name opens the case; number under it), Status, Waiting, Document (type and country; under the name below 1024), What was found (the verdict of the application screen and its first reason in words, «and 2 more»). The row is the target: the name's link is stretched over the row, so Tab stops once a row and the focus ring goes round it.
2. **In review, waited longest first, by default:** the operator's work. «Waiting» says from when as the status says: for the operator (since the sending, or the resend: «Sent again»), for the client («For the client»), or the day of the decision. Waiting and Applicant sort; ties by number, so the order never depends on how the data came.
3. **Filters:** Status (In review · Need more info · Closed · All, each with its count) and What was found (Anything · Problems · To look into only · Nothing found). **Search** by name, number or e-mail; every word must match; capitals, spaces and accents do not («sintetica» finds «Sintética»).
4. **Pages of 25,** «26–50 of 90», Previous and Next. **The query lives in the URL** (only what differs from the default), so Back from a case returns to the same filter, search, order and page; the case's header has «← Applications» to the same view.
5. **On a phone the same rows as a list,** one under another: name and waiting time, number and status, document, what was found. One of the two is shown, never both.
6. **States:** skeleton rows while loading; the server's Error and No response with Try Again (the strip of 019); «No applications yet»; «Nothing waits for review» with Show All; «No application matches «…»» with Clear Search. An unknown `?case=` says so above the queue.
7. **Data, a second switch in the strip:** Typical (the 12 examples), Many (120: a generated crowd of 108 built by the same builder and `transition`, `CROWD` in `@neon/case/examples`), None. Rules, section 5: states are switches.
8. **Kit:** Table (shadcn's, restyled: lines on `border.subtle`, the header in caption size, `TableRowLink`, `TableSort` with `aria-sort`), a search icon (Lucide's shape at the mockups' weight, like the rotate icon of 017).
9. **Below 1024 the search takes the first line of the toolbar and the two filters share the second;** from 1024 all three stand in one line. At 768 the search's words were cut and the third field stood alone on a line.

## What is mine

The columns and their order; the first reason beside the verdict; what «Waiting» means per status; the filter of what was found; the crowd's people; 25 a page.

## Not taken and why

- **Tabs for the status:** the kit has none, and a Select with counts says the same in less room; tabs can come with the queue's next round.
- **A risk score or colour per row:** the verdict and its words already say why (015).
- **Endless scrolling:** an operator says «page 3» to a colleague; a page can be linked.
- **Assignment, a second approver, bulk actions:** one role (013).

## Checked

On 2026-11-23, in desktop Chrome (headless, an empty profile):

- **The rules** (`pnpm check`): 21 for the queue: the default order, a resend, counts, Closed, search with accents, several words and the number, every found filter, by name, pages of 25 and the last page, nothing held, an order that does not depend on the input's, the query to the URL and back, nonsense in the URL.
- **The browser** (`pnpm check:browser`): the application screen 1978 of 1978, the client 286 of 286; the queue (`tools/check/queue.mjs`) 62 of 62: Typical, Many and None at 1440, 768 and 375 (no sideways scroll, nothing out of the card, the table fits without scrolling inside it, one view at a time), the order, search and Clear Search, the filters, sorting both ways with `aria-sort`, page 2, a row opens its case and Back returns to page 2, «Applications» from the case to the same view, an unknown case, the skeleton, Error and Try Again, the keyboard (one stop a row, a ring round it, Enter opens).
- It failed first twice in the check itself: the Selects' hidden inputs counted as out of the card, and the link back read the page before it loaded.
- **Looked at by eye:** the pictures of every width and data set; the search cut at 768 (point 9).

Not checked: Safari, Firefox, a screen reader on the table.

## Cost

One kit part and an icon, a queue model with its self-test, a second switch, 108 generated applications.
