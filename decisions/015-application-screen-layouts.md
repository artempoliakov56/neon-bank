# 015 — The application screen: layouts to choose from

**Date:** 2026-11-22 · **Status:** slice 2 of [013](013-back-office-plan.md): D chosen and shaped with the owner ([016](016-three-checks-and-reasons.md)); A–C deleted on 2026-11-23 ([017](017-review-of-layout-d.md)), kept in git at `db0f4bb`

## Question

How is the screen laid out on which an operator checks one application and answers it?

## What was studied

Public pages, read on 2026-11-22:

- [Stripe Identity, review tools](https://docs.stripe.com/identity/review-tools): a list, then one verification with each image beside its insights.
- [Sumsub, check results](https://docs.sumsub.com/docs/user-verification-check-results) and [manual decisions](https://docs.sumsub.com/docs/approve-and-decline-applicants-manually): a mismatch is named by a label; reasons are picked; an earlier attempt can be opened.
- [Didit, manual review](https://docs.didit.me/console/manual-review): warnings come first; a resubmission names steps and a reason.
- [Department for Education, designing with caseworkers](https://design-histories.education.gov.uk/claim-an-early-years-teacher-recognition-payment/designing-with-caseworkers-to-support-claim-processing): caseworkers asked to see all information in one place and what was already checked.

What they do not answer: where things stand on the screen, and which layout works better. They are vendor documentation and one team's stated needs, read as text; no screens were copied and no study of layouts was found. **The three layouts and the recommendation are mine.**

## Options

Shown side by side at the time (`db0f4bb`); since 017 the app has only D, at `?case=NB-00000002`.

| | A. Side by Side | B. Five Questions | C. Step by Step |
|---|---|---|---|
| Layout | evidence stays left, data scrolls right | one column, a card per question with its evidence | one check at a time, list of steps at the left |
| Decision | always at the bottom | always at the bottom | the last step |
| Compare with the document | without scrolling back | within each card; names are far from the document | within each step |
| Why something is wrong | on the first screen | on the first screen | in its step, and all at the end |
| An ordinary case | a look and one press | a long scroll | five presses before the decision |
| On a phone | reasons, evidence, data | the most natural: it is already one column | short screens, most presses |
| Risk | the bill is behind a switch | the longest page | the whole case is never seen at once; a mark can contradict a check |

**First recommendation: A.** The operator's main work is comparing a picture with data, and A keeps both in sight. From B it can take the questions as titles; C suits training new operators more than daily work.

## The owner's look at A, B and C, and layout D

The owner, 2026-11-22: none of the three is right. In A one has to switch to see all the documents; in B the photos take too much room; C has too many switches; and they want each document approved on its own rather than everything at once (the last is read from a message with a typo, to confirm).

**D. All Documents** answers each remark:

- every document and both faces on one screen, small (at 1440 and 1280 on the first screen in all 11 examples);
- a document opens large over the page (first: grew in place; the owner asked for every file enlarged and paged, 016);
- no switch and no step;
- a value both sources agree on takes one line, only a difference takes two;
- each of the five parts has Approve and Request Again. The answer follows from them: all approved → Verify; any to send again → Request Info with exactly those; Reject stays for the whole application.

**Recommended now: D.** If chosen, it amends 013 and 014: approval per block has to enter the model (Verify needs all five; the history says who was approved when; after a resend only the sent blocks are approved again). Until then D's marks live in the screen.

## Built for the choice

- **`apps/backoffice`:** light theme, density M, S in the rows of switches. The layouts share every part, so only the layout differs.
- **`checks.ts`:** what to look into and why, derived from the data in one place, with a self-test on neighbouring cases in `pnpm check`.
- **The proof of address has content** (`proof.read`: holder, address, date of issue), closing an open point of 014. The client «reads» the specimen's bill from any attached file, as the scanner reads the specimen's document.
- **Kit:** `specimen` (document, faces, bill: one drawing for both apps; the client's markup is unchanged), `comparison-list` and `thumbnail`. The specimen is a picture, so its colours are its own, as in 012.

## What is mine

- The checks' rules: 30 days before a document expires; a proof not older than 3 months when sent; what counts as «to look into». Design assumptions, not legal advice.
- A closed case is judged on the day of its decision.
- Differences ignore capitals and spaces, not accents.
- The four invented looks of the specimen people.
- In D: five parts rather than three pictures (they are the blocks a request names), their order in three columns.

## Not taken and why

- **Tabs per block:** they hide evidence from the data it proves.
- **Pictures in a pop-up:** it covers what they are compared with. Later taken for the large view (016): the small pictures stay beside the data, so nothing is lost while it is closed.
- **A risk score:** a number without a reason; the screen says reasons.

## Checked

On 2026-11-22, in desktop Chrome (headless, an empty profile), for the four layouts as first shown:

- **A, B, C:** all 11 examples at 1440, 768 and 375 (264 screens, 1683 checks: nothing past an edge or out of its card, the decision in sight, no console error); keyboard and the comparison page 298 checks; the evidence of A stays in sight, 60.
- **D:** all examples at 1440, 1280, 768 and 375, marks, enlarging, keyboard: 274 checks.
- **The screen's reasons:** 24 neighbouring cases in `pnpm check`.
- **The client, whose document picture and application changed under it:** the same markup in 10 variants of the card, 290 behaviour checks, 297 screenshots identical to the build of `515630a`.

Not checked: Safari, Firefox, a screen reader, the dark theme of the back-office (013 asks for light), real operators.

## Open

- ~~The choice~~: D; A–C deleted (017).
- UX, recommended for slice 3: Verify with problems left asks why; a picture can be enlarged; «Request Info» starts with the blocks that have problems.
- Product: may an operator verify over a failed check; who may correct what was read; are earlier attempts kept (014 replaces them).
- Loading, error, no access and the way back to the queue come with the chosen screen and the queue (slices 3 and 4).

## Cost

One app and three kit parts, no library added. Three of the four layouts will be thrown away: that is the price of choosing by looking.
