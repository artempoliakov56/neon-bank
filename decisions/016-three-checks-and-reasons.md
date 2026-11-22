# 016 — Three checks, each confirmed on its own; a reason is a preset

**Date:** 2026-11-22 · **Status:** built in layout D at the owner's word; the screen waits for the owner's look

## Question

How does an operator answer on layout D ([015](015-application-screen-layouts.md)), and how is a reason given?

## The owner's decisions, 2026-11-22

- Five parts were too fragmented: **three checks**, Face Match, Personal Information, Proof of Address.
- **All three approved means the application is approved:** no separate Verify.
- **A rejection always has a reason,** and the commonest reasons are presets.
- **Approve and Reject are radios with Confirm under them.** Confirm is disabled until a choice; Reject opens the reason, and Confirm waits for it.
- After the first look: **cards of one height,** the **optional comment shows as soon as Reject is chosen,** and the list of reasons was **too long, with Other twice.**

## Decision

1. **Three parts group the five blocks** (`PARTS` in `@neon/case`): face; document + personal + background; address with its proof. A request still names blocks, so a typo in a name does not send the passport to be scanned again.
2. **Reject has two groups of reasons.** «Client sends again» leads to Need more info with exactly the blocks of the reason. «Closes the application» rejects at once.
3. **The status follows from the three checks** (`review.ts`, pure, with a self-test): all approved → Verified; any to send again, all three confirmed → Need more info; a final reason → Rejected.
4. **The last Confirm says what it does:** Confirm and Verify, Confirm and Request Info, Confirm and Reject. What the client will read is shown above it. Until then a confirmed part has Change.
5. **A reason is a preset in the model** (`reasons.ts`): 9 to send again and 5 final, each tied to its parts, so a list holds 4, 7 and 4 (first built with 18 and 10). The client's text and the blocks follow from the preset, so neither is typed. A suspicion (forgery, another person, not a live one, sanctions, duplicate, risk) always gets a neutral text.
6. **The internal comment is there as soon as Reject is chosen,** optional except for «Other».
7. **One «Other» per list, last.** It never closes a case: closing needs a reason that has a name.
8. **The cards share three rows** from 768 up (a subgrid: title, content, decision): one height, decisions on one line, and opening a reason moves no other card's radios.

## Amends

- **013, points 3–4:** the operator picks the cause, not the client's wording; the blocks follow from it.
- **014, point 4:** a request carries `reasons` and gets its blocks from them; the note is no longer always required (its open question is closed).
- **015:** D's five parts became three; its Verify, Request Info and Reject buttons at the bottom are gone.
- **Rules, section 6:** a decision confirmed in place needs no dialog.

## What was studied

The reason lists of [Sumsub](https://docs.sumsub.com/reference/rejected) and [Veriff](https://devdocs.veriff.com/docs/verification-session-decision-codes-table), and [Bridge's help page](https://support.bridge.xyz/articles/1861443053-why-was-my-kyc-kyb-application-rejected). They agree on what the reasons are. **None publishes how often each happens, so the order is a judgement.** None says what may not be told to the client; the neutral texts are this project's assumption, not legal advice.

## What is mine

The two groups inside Reject, the presets' wording and order, which reason closes a case, the labels of the last Confirm, the place of the risk answers (inside Personal Information, a flag at its top).

## Not taken and why

- **Verify by itself after the third Approve, with a 5-second Undo:** agreed first, replaced by the owner's Confirm, which needs no timer.
- **Dialogs for the reasons:** they cover the document the reason is about.
- **«Approve all»:** against checking each part.
- **A preselected reason:** a required reason that is filled in by itself is one nobody chose.

## Checked

On 2026-11-22, in desktop Chrome (headless, an empty profile), for D with three cards in a row, as it stood after the owner's first look:

- **D:** 412 checks: the 11 examples at four widths, every outcome, the reasons, keyboard.
- **The other layouts:** 1683 + 298 + 60 checks. **The rules:** the model's and the screen's self-tests in `pnpm check`.
- **The client:** 290 behaviour checks, 297 screenshots identical to the build of `515630a`.

The equal heights were checked at rest only, and the owner found them broken on Reject. Not checked: Safari, Firefox, a screen reader, real operators.

## Open

- An approved part is not in the model yet: the history says «Verified», not who confirmed what and when (slice 3).
- A final reason that is none of the five has no preset: it goes as «risk» with a comment until the owner names it.
- One reason per part: a blurred document and a typo at once need «Other» or a second round (slice 3: several reasons).
- Approve over a found problem asks nothing yet (slice 3: an internal note).
- After a resend all three parts are confirmed again, not only what was sent.
- Politically exposed clients are often approved by a second person in a real bank; one role here (013).
- The wording of the client's texts, with the result screens (slice 5).

## Cost

Six presses for a clean case instead of one, none of them by accident. Two kit parts (RadioList, Textarea) and groups in Select; no library.
