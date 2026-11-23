# 019 — Slice 3: several reasons per part; the server's answers on the application screen

**Date:** 2026-11-23 · **Status:** built; slice 3 of [013](013-back-office-plan.md), shown to the owner before slice 4

## Question

Three things the screen of [016](016-three-checks-and-reasons.md)–[018](018-owner-look-at-slice-2.md) did not do: a part with two faults (a blurred document and a typo) had one reason; a decision was taken at once, as if no server could fail; the page was there before it could have been loaded.

## Decision

1. **Several reasons per part, ticked in the same field.** Reason became a multiple Select (the owner, 2026-11-23: «let's try»): a box at the start of each row, the list stays open while rows are ticked, Escape or a click outside closes it. The closed field says the first reason in the list's order and «+N»: its height never changes, so nothing moves (016, point 9). The client's texts and the blocks to send again are the union of the reasons; the bar shows them all.
2. **A reason that closes the application stands alone.** Ticking one clears the others; ticking a reason to send again clears it (`pickReasons` in `review.ts`). A rejection names one cause, and a mixture of «forged» and «blurred» would say two things to the history and to the client. Clearing at once is clearer than a mixture that one of them silently wins.
3. **Reasons go in the list's order, not the order they were ticked;** the field, the bar and the history say them alike. The part's one comment goes with its first reason, so the history says it once. (The browser check found the history in the order of ticking.)
4. **The prototype's server**, as in the client (012): one switch, «Server answers: Success · Error · No response», in a thin strip above the product, for opening a case and for sending a decision. An answer comes after 0.9 s, No response after 2.5 s. The switch is kept for the tab (sessionStorage), so a reload opens a case with Error. The strip takes about 36 px from the top; it is not the product, so the browser checks measure the first screen below it (it first failed cases 3, 9 and 11 at 1440 and 1680 by 7 to 23 px).
5. **Opening a case:** a skeleton of the page as it will stand (header, Personal Information beside Face Match over Proof of Address), so nothing jumps when it comes; then the page, or an alert «The application did not open» with the reason, Try Again and All Applications.
6. **Sending a decision:** the button that sends (the bar's, or the Confirm that verifies) is disabled with its spinner, its label unchanged; every other control of the case waits. On Error or No response an alert in the bar, «The decision was not sent», with the reason and Try Again; the answers stay as they were and the Confirm that verifies stays open. Any change to the answers removes the alert, so Try Again never sends what they no longer say. A decision is dated when the server took it.
7. **Kit:** Alert (four tones on their fill tokens, a mark beside the words, one action), Skeleton (`surface.skeleton`, pulses only with motion allowed), Select `multiple`. In the playground.

## Amends

- **016:** «one reason per part» (Open) is closed; point 9 holds with a multiple field.
- **013, slice 3:** the missing kit parts were alert and toast; an inline alert answers both places (rules, section 6: «a toast or inline alert»), so no toast yet. Textarea was not needed: the comment stays one line.

## What is mine

The place of the switch (a strip above the product), «+N» in the field, a closing reason clearing the others, the comment with the first reason, the delays, the wording of both alerts.

## Not taken and why

- **Checkboxes in the card:** 4 to 7 rows, the card as tall as its list.
- **Chips in the field:** the field grows with every reason and moves what is under it.
- **A closing reason that wins silently over ticked ones:** the operator would not see that the others were dropped.
- **A toast for a failed decision:** it leaves after a time or covers the page; the bar is where the operator looks after pressing.
- **A separate «Screen: Loading · Error» switch:** the server's switch gives both states the way a real page gets them.
- **No access to a case:** one role here (013).

## Checked

On 2026-11-23, in desktop Chrome (headless, an empty profile), with `tools/check`:

- by eye in the preview: the multiple list, two reasons and «+1», a closing reason clearing them; the skeleton; opening with Error; Verify with No response, then Try Again with Success;
- the rules: the screen's 50 sums, among them two reasons of one part, a closing reason with another, ticking, the comment once;
- the browser (`pnpm check:browser`): the application screen 1962 of 1962 (with 18 new: several reasons, a closing one alone, the list's order in the history, the skeleton, opening and sending with Error and No response, Try Again); the client 286 of 286, its Select unchanged in one-value mode.
- The first full run failed 7: the strip on the first screen (5, see point 4), the history in the order of ticking (fixed in the screen, point 3), and the check itself twice (it waited for a heading the skeleton has not, and one frame too little for the focus).

Not checked: Safari, Firefox, a screen reader with the multiple list.

## Cost

Three kit parts, one prototype file, a field changed from one value to many. Every press in the browser checks now waits for the server.
