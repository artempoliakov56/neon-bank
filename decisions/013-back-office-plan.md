# 013 — The back-office: what it is and the order of building it

**Date:** 2026-11-22 · **Status:** accepted by the owner on 2026-11-22; slices 1–5 are built ([014](014-application-model.md), [015](015-application-screen-layouts.md), [019](019-slice-3-reasons-and-server.md), [020](020-the-queue.md), [021](021-the-loop-and-the-demo.md)); points 3–4 amended by [016](016-three-checks-and-reasons.md)

## Question

Stage 2: an operator reviews what the client flow sends, and the client sees the answer. What is the smallest back-office that shows this whole loop, and what has to exist under it?

## What was studied

- The client's code: `kyc/state.ts`, `flow.tsx`, `summary.tsx`, `fixtures.ts`, `app.tsx`.
- The UX audit's data and status items (kept outside this repository).
- Not studied yet: public references of review consoles. To do before the layout variants.

What the code says today:

- **Submit hands nothing over.** It waits for the prototype's answer and changes the screen. `onHome` keeps only the first name and «in review».
- **An application does not exist as a thing:** no id, no time of sending, no status.
- **What the operator needs is not in the state:** the document's number and expiry are a constant, the photos are drawn again on each screen, the face check and its consent are two booleans without a time, the e-mail stops at registration.
- **The client knows two statuses,** «not started» and «in review». There is nowhere to show a decision.

## The operator's questions, in the order of the page

1. Who is waiting, and who has waited longest? → the queue.
2. Is the document genuine, readable and in date? → photos beside what was read from them.
3. Is it the same person? → the document's portrait beside the face check.
4. Do the details agree? → typed against read, address against its proof; differences marked with a word.
5. Is there a risk to look into, and what do I answer? → PEP, tax residence, source of funds; then the decision.

## Proposal

1. **Two screens, one role.** The queue (status, waiting time, country, flags; search, filter, empty, loading, error) and the application (evidence, checks, decision, history of actions).
2. **Four statuses:** In review → Verified · Need more info · Rejected; Need more info → In review when the client sends again.
3. **A reason has two sides:** what the client reads, picked from a list and shown before sending, and an internal note. A suspicion of fraud or money laundering is never worded to the client.
4. **«Need more info» names blocks** (document, face, personal, background, address). The client redoes only those, through the Edit paths that already exist.
5. **One model in `packages/case`:** the application's type, the allowed transitions, synthetic applications with edge cases. Both apps import it; neither keeps its own copy.
6. **The demo is one app (`apps/demo`)** with the phone and the console over one store in memory. Each app also runs alone on fixtures.
7. **Light theme, density M,** S inside the table and the filter bar.

## Slices, each shown to the owner before the next

| # | Slice | Done when |
|---|---|---|
| 1 | `packages/case`; the client's Submit creates an application | the flow works as before; the application holds every field of Check Your Details |
| 2 | The application screen: 2–3 layout variants with the same cases | the owner has chosen one |
| 3 | The chosen screen and its decisions; missing kit parts (textarea, alert, toast) | each transition works by mouse and keyboard, with Error and No response |
| 4 | The queue; the kit's table | checked at 1440, 768 and 375, with typical, edge and empty data |
| 5 | The client's results and the demo | send → request more → send again → verify, in one window without a reload |

The application comes before the queue: it is where the case is won or lost, and it decides the queue's columns. The client's result screens move here from «after the back-office», because the loop does not close without them.

## What is mine

The five questions, the two-sided reason, requests by block, the order of slices. The rules about risk are design assumptions, not legal advice.

## Not taken and why

- **Two deployed apps talking through localStorage or BroadcastChannel:** works only on one origin, and the client stores nothing today (010).
- **A server:** accounts, storage and upkeep for a prototype with synthetic data.
- **Roles, assignment, a second approver, analytics:** more screens that do not make the loop clearer.
- **New data in the client now** (phone, occupation, purpose of the account, expected turnover, US person, details for PEP): the audit lists them, but the first loop works without them. The owner decides after slice 3.

## Cost and risks

- One more package and two apps. The client's state types move, so its whole flow is checked again.
- The client writes to `<html>` (motion) and measures itself by the viewport (`dvh`, `sm:`). Beside the console in one page both break: try this in slice 1, before screens depend on it.
- The back-office will be a second Vercel project, or only the demo is deployed: decide at slice 5.
