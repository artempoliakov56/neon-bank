# 021 — The loop closes: the client's answers and the demo

**Date:** 2026-11-23 · **Status:** built; slice 5 of [013](013-back-office-plan.md); the deploy question waits for the owner

## Question

Slice 5: send → request more → send again → verify, in one window without a reload (013). What does the client see after sending, how does it send again, and how do the phone and the console share one application?

## Decision

1. **One store in memory, in `@neon/case`** (`createStore`): the applications, `upsert`, `apply` through `transition`, `subscribe`. No library, nothing stored (014). Both apps take it as an optional prop; alone, each runs on its own data as before.
2. **The client's Home says the answer:** In review; **Action needed** with the preset's words («We could not see your face clearly.») and what to send again, in the client's words («The face check»), and Send Again; **Verified**; **Not verified** with the neutral words of the rejection. Only the preset's client text reaches the phone: never the operator's label («Face not clearly visible», «Not the document's holder»), never the internal note.
3. **Send Again is Check Your Details with only the asked blocks to redo:** each says «Asked again» until it is redone, then «Updated»; the other blocks have no Edit; the button waits for every asked block and the confirmation. The face check, newly reachable from here («Redo Face Check»), comes back to it as the other edits do. It sends the model's `resend` with exactly the asked blocks (013, point 4).
4. **`apps/demo`:** the console page with the store, and the phone as a frame of its own document (014's choice), 390 × 844 drawn, scaled down to the window's height so its bottom stays in sight. Beside each other from 1280, the phone above below it. The store starts empty: «No applications yet» until the phone sends. «Start Again» reloads the scene.
5. **The phone's prototype controls go under it:** embedded, the client has no panel (it would cover the screen, 014); it hands «Fill This Screen» and «Jump to» to the page, which shows them under the phone.
6. **The back-office moves between the queue and a case without loading the page** (`navigation.ts`: `pushState`, `popstate`; a link keeps its href, so a new tab still works). A reload would empty the demo's memory.
7. **Time:** alone, the back-office is the scene frozen at `EXAMPLES_NOW` (017); in the demo, where the applications come from the phone, the real clock. Mixed, a fresh application would «wait» a negative time.
8. **In the demo the queue does not reload on every change** of the store: a new application is news, not a load; Try Again still asks the server.
9. **A resend under an open case starts its check again** with what was approved before (017, point 2). Found by the demo's check: the screen kept the answers of «waiting for the client».
10. **Focus:** an embedded phone's new screen takes the focus only while the phone has it, so an answer arriving never takes it from the operator's field (014).
11. **For the client alone**, the panel has «Operator answers: Verify · Ask Again · Reject» while an application is in review, so the answers can be seen without the demo.

## What is mine

The client's words for the blocks and the answers; «Action needed», «Asked again», «Updated», «Redo Face Check», «Rescan»; an empty store at the start; the scale of the phone; Ask Again of the panel asking for the face and the address.

## Not taken and why

- **Both apps in one document:** 014 (motion, breakpoints, portals, focus would each need a change).
- **localStorage or BroadcastChannel between two tabs:** 013; the demo is one page.
- **The 12 examples in the demo's queue:** their frozen time beside a real application would mix two clocks (point 7).
- **Notifications on the phone (an e-mail, a push):** Home says it; a message would be one more screen without a new idea.

## Open, for the owner

- **What is deployed** (013, Cost). Recommendation: **three Vercel projects from the one repository**: the demo (the whole loop), the back-office alone (the 12 hard cases, 120 in the queue, the server's errors: the demo's queue starts empty and shows none of them, point 7), the client (on a real phone). First recommended the demo and the client only; the owner asked why the back-office would not be seen, and the answer was that its hardest cases would not.
- **The examples in the demo**, by shifting their times to the real moment, so the demo has both the hard cases and the live one: a next step, not built.
- Whether a rejected client may try again later, and when (product).

## Checked

On 2026-11-23, in desktop Chrome (headless, an empty profile):

- **The demo** (`tools/check/demo.mjs`): 20 of 20 with real mouse and key events at 1680 × 1200: the empty queue; the phone sends; the queue has it at once; a case opens in the page; the face asked again with a note; the focus stays in the console; the phone says so in the preset's words, without the note or the label; only the face to redo; Redo Face Check; Send Again; the queue says «Sent again»; only the face waits; one approval verifies; the phone says Verified; one page load from the start to the end. It failed first on point 9.
- **The client** (`tools/check/client.mjs`): the three answers on Home through «Operator answers», the operator's words never on the phone, Send Again with only the asked blocks; and 308 of 308 behaviour checks (22 new).
- **The rest of the run:** the application screen 1978 of 1978; the queue 62 of 62 after a fix: an unknown `?case=` lost its notice, because the queue rewrote the address and the page drew the plain queue again (the in-page routing of point 6); it now leaves the address while the notice stands.
- **By eye:** the pictures of the three moments in `tools/check/out/demo`.

Not checked: Safari, Firefox, a real phone inside the demo, a screen reader across the frame.

## Cost

One package file, one app, three props on the client's App, one on the back-office's; a resend path through existing screens; the back-office's links stay in the page.
