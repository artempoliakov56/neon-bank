# 016 — Three checks, each confirmed on its own; a reason is a preset

**Date:** 2026-11-22 · **Status:** built in layout D at the owner's word; amended by [017](017-review-of-layout-d.md) after the review and by [019](019-slice-3-reasons-and-server.md) (several reasons)

## Question

How does an operator answer on layout D ([015](015-application-screen-layouts.md)), and how is a reason given?

## The owner's decisions, 2026-11-22

- Five parts were too fragmented: **three checks**, Face Match, Personal Information, Proof of Address.
- **All three approved means the application is approved:** no separate Verify.
- **A rejection always has a reason,** and the commonest reasons are presets.
- **Approve and Reject are radios with Confirm under them.** Confirm is disabled until a choice; Reject opens the reason, and Confirm waits for it.
- After the first look: **cards of one height,** the **optional comment shows as soon as Reject is chosen,** and the list of reasons was **too long, with Other twice.**
- After the second look: choosing Reject broke the equal cards. **Nothing may move.** The comment is **always shown,** not after a choice; on Approve it is optional.
- After the third look, at 768 a card stretched to its neighbour's height was «awful»: **no equal heights.** One document a card, **pictures at the left, data and buttons in one column at the right,** and where there is room **several documents in a row.**

## Decision

1. **Three parts group the five blocks** (`PARTS` in `@neon/case`): face; document + personal + background; address with its proof. A request still names blocks, so a typo in a name does not send the passport to be scanned again.
2. **Reject has two groups of reasons.** «Client sends again» leads to Need more info with exactly the blocks of the reason. «Closes the application» rejects at once.
3. **The status follows from the three checks** (`review.ts`, pure, with a self-test): all approved → Verified; any to send again, all three confirmed → Need more info; a final reason → Rejected.
4. **The last Confirm says what it does:** Confirm and Verify when it verifies. A request or a rejection is sent by the button in the bar (the owner, 2026-11-23): a rejection as soon as a final reason is confirmed, a request once all three are confirmed. What the client will read is shown in the bar at the bottom: its length is not fixed, so it cannot stand in a card. A confirmed part has Change in the same button.
5. **A reason is a preset in the model** (`reasons.ts`): 9 to send again and 5 final, each tied to its parts, so a list holds 4, 7 and 4 (first built with 18 and 10). The client's text and the blocks follow from the preset, so neither is typed. A suspicion (forgery, another person, not a live one, sanctions, duplicate, risk) always gets a neutral text.
6. **The internal comment is always there,** one line, optional except for «Other». On an approved part it says why a found difference is no problem, and it goes to the history with the decision (`comments`).
7. **One «Other» per list, last.** It never closes a case: closing needs a reason that has a name.
8. **One document a card, in two columns where there is room.** In a card the pictures come first, then the data, then the decision, one column. From 768 the pictures take a fixed column at the left (232 px; 200 between 1200 and 1400); from 1200 the cards stand in two columns: Personal Information beside Face Match over Proof of Address, which together are about as tall. Nothing is stretched. The order is Personal, Face, Address on every width and for Tab. A picture opens large in the Viewer, paged within its card (017: zoom and a quarter turn). Tried first and left: three cards in a row of one height (holes at 768), and text and buttons as two columns inside a card (the owner: they must be one column).
9. **The decision has the same four rows in every state:** radios, reason (disabled without Reject: rules, section 6), comment, button. Choosing, typing, Confirm and Change move nothing in the page; a confirmation adds no badge to a title until the case is closed.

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
- **Cards of one height in a row (a subgrid), three across:** a card stretched to its neighbour left holes, at 768 most.
- **Fields that appear with Reject:** built first; they broke the equal cards and the rule «a dependent field is disabled, not hidden».
- **Confirm pinned to the bottom of the card, or the reason in a pop-up:** holes and jumps in the neighbours; a covered document.
- **A preselected reason:** a required reason that is filled in by itself is one nobody chose.

## Checked

On 2026-11-22, in desktop Chrome (headless, an empty profile), for D with three cards in a row, as it stood after the owner's first look:

- **D:** 412 checks: the 11 examples at four widths, every outcome, the reasons, keyboard.
- **The other layouts:** 1683 + 298 + 60 checks. **The rules:** the model's and the screen's self-tests in `pnpm check`.
- **The client:** 290 behaviour checks, 297 screenshots identical to the build of `515630a`.

The equal heights were checked at rest only, and the owner found them broken on Reject.

Again on the same day for two columns and the decision of four rows:

- **D:** 1716 of 1718 checks: the 11 examples at 1920, 1680, 1440, 1280, 768 and 375; the place of every card, field and button before and after each state (choose, confirm, change, reject, a reason, a long comment) at four widths; every outcome; keyboard. That check failed 54 times on a layout broken on purpose. The 2 failures were a threshold of the three-card layout (every document on the first screen from 1280): in two columns the bill of cases 8 and 9 is below the first screen at 1280; the threshold is 1440 now.
- **Looked at by eye:** contact sheets of all 11 cases at six widths.
- **After the owner: one list a card.** Personal Information had three lists with their own label columns, and its answers had no lines: one list now, every row on one label column with a line. 1707 of 1707 checks, sheets of all 11 cases looked at.
- **On the first screen:** every Confirm at 1680 and 1920; at 1440 in 9 of 11 cases; at 1280 the last one is 65 to 263 px below.
- **The other layouts:** 1683 + 298 + 60 checks. **The client:** 290 behaviour checks, 297 screenshots identical to the build of `515630a`.
- One run of the A–C check ended with exit code 127 and no output, as one client run did earlier; the repeat passed. The cause was not found.

Not checked: Safari, Firefox, a screen reader, real operators.

## Open

- ~~Who confirmed what and when~~: closed by 017.
- A final reason that is none of the five has no preset: it goes as «risk» with a comment until the owner names it.
- What happens after a decision (a card stays, its confirmation goes to the history, the case leaves the queue): proposed to the owner, not built.
- ~~One reason per part~~: closed by [019](019-slice-3-reasons-and-server.md), several reasons in one field.
- ~~Approve over a found problem; a resend checked whole~~: closed by 017.
- Politically exposed clients are often approved by a second person in a real bank; one role here (013).
- The wording of the client's texts, with the result screens (slice 5).

## Cost

Six presses for a clean case instead of one, none of them by accident. One kit part (RadioList), groups in Select, a disabled placeholder fixed in Input; no library. The decision block is about 80 px taller than with fields that appear.
