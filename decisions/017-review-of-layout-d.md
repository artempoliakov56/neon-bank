# 017 — After the review of layout D: who decided, what stays approved, the viewer, one layout

**Date:** 2026-11-23 · **Status:** built; the row mark of point 5 is generalised by [018](018-owner-look-at-slice-2.md); the owner answered the review point by point and left the rest to me («do it all yourself, I trust you»)

## Question

An independent review of layout D ([016](016-three-checks-and-reasons.md)) found 16 points. Which change the screen and the model, and how?

## Decision

1. **Every decision names its operator** (`Operator` in `@neon/case`; `transition` refuses a decision without one). The signed-in operator is the first of `OPERATORS`, synthetic: «Signed in as Kai Example (OP-001)» in the header; the history says «by Name (id)» on every decision, the notice says who asked or rejected.
2. **A request keeps what was approved** (`approved` on `request-info`; a part cannot be both approved and asked for). After the client sends again, only the parts asked for wait: the others start confirmed, «Approved earlier · Change», and their card says «Approved by …». One approval then verifies. The owner: «why all three, not only the needed one?»
3. **Change is allowed until the bar's button is pressed;** after it the case is closed and nothing reopens it. A confirmed Reject the client can fix says «To send again · Change», not «Rejected». (My call on review point 2.)
4. **Approve over a found problem needs a comment** saying why (an expired document, a face that does not match): the placeholder says so, Confirm waits for it, the history keeps it. Without a problem the comment stays optional. (My call on point 4: a problem approved silently leaves no trace of why.)
5. **The age beside a date of birth, «14/03/1994 (32)», and «Under 18» with a red mark** on the row when the document says under 18. It is also a problem of Personal Information, so point 4 applies. A new example, NB-00000012: 17 by the document, typed two years older.
6. **The clock runs.** The examples are a scene frozen at `EXAMPLES_NOW`; the screen's clock runs on from it, so a decision is dated when it is made, not at the frozen moment. Findings and waiting times are judged at `EXAMPLES_NOW`. An application from the client (the demo) will use the real clock.
7. **One press sends once:** a second press in the same moment is dropped by the screen; the model refuses it anyway.
8. **The screen reader hears the bar's button appear:** «Ready to send: …» in the bar's live status.
9. **The viewer zooms and turns:** −/+ in steps of 100, 150, 200 and 300 % (keys + − 0), a quarter turn clockwise (key r); a zoomed picture scrolls in its frame; each picture starts at 100 % and upright. A button pressed to its end (Zoom in at 300 %, Next on the last) is disabled under the focus; the focus then returns to the viewer, or the keys would stop working. Two icons drawn for it (minus, rotate) at the weight of the mockups' plus.
10. **Layouts A–C and the comparison page are deleted.** The back-office opens one application at `?case=NB-…`; without it, a list of the 12 examples stands in for the queue. The deleted layouts are in git, commit `db0f4bb` and before.
11. **The browser checks are in the repository**, `tools/check` (docs/architecture.md, «Browser checks»): `pnpm check:browser` builds and runs them.

## Amends

- **016:** point 4: the last Confirm only says «Confirm and Verify»; a request or a rejection is sent from the bar. Its open questions on who approved, a resend and approving over a problem are closed here.
- **015:** the choice is made, A–C deleted rather than kept on an archive page.
- **014:** a decision carries `by`; a request carries `approved`.

## What is mine

Points 3 and 4; the zoom steps; the wording «To send again», «Approved earlier», «Why approve despite the problem (required)»; the operators' names; NB-00000012.

## Not taken and why

- **A rejected case reopened by Change:** a client has been told; reopening needs a process (a second person, a note to the client), not a button.
- **An age check against the typed date:** the form already stops under 18 by the typed date; only the document's date can say something new.
- **Lint for the back-office and the client now:** it is a program that reads code for likely mistakes (an unused variable, a hook used wrongly). Only `@neon/ui` has it. Adding it is a small separate change; left for stage 3 with the rest of `tools/audit`.

## Limits of the concept, not built

- **Politically exposed persons and sanctions:** a real bank checks the name against lists of officials and of sanctioned people (a screening service), and a politically exposed client is approved by a second person. Here the client only answers a question and the answer is shown; there is no screening and one role (013).
- One reason per part (016, open).

## Checked

On 2026-11-23, in desktop Chrome (headless, an empty profile), with `tools/check` from the repository:

- **The application screen:** 1928 of 1928 checks: 12 examples at 1920, 1680, 1440, 1280, 768 and 375; the place of every control before and after each state in 7 examples at four widths (an approval over a problem with its comment typed); every outcome; a resend (only the face waits, one approval verifies); under 18; two presses in one moment; the operator in the header and the history; the viewer: paging, zoom to 300 % and back, a quarter turn inside the frame, focus back; keyboard; the list of applications.
- The viewer check failed first: at 300 % the keys stopped working (the focus on a disabled button). Fixed in the viewer, not in the check.
- **The rules:** the model 308 of 308 checks, 12 examples; the screen 25 cases and 44 sums, with a resend, under 18 and an approval over a problem.
- **The client:** 286 of 286 behaviour checks; 305 of 305 screenshots identical to the build of `515630a` (that comparison stays outside the repository: it needs the old build).
- **Looked at by eye:** contact sheets of the 12 examples at six widths; under 18 at 1440.
- **On the first screen:** case 8 at 1440 waits for the client, its notice stands above the cards and its bill is below the first screen; recorded, not counted as a failure. At 1280 the last Confirm is 76 to 274 px below, as in 016.

Not checked: Safari, Firefox, a screen reader, real operators.

## Cost

Two fields in the model, a guard in `transition`, two icons, one kit prop (`alert` on ComparisonList). Three layouts thrown away, as 015 expected.
