# 018 — The owner's look at slice 2: a finding is marked in its row

**Date:** 2026-11-23 · **Status:** built; the owner's remarks on layout D after the review ([017](017-review-of-layout-d.md)), added to as they come

## Question

The owner, 2026-11-23: the badge «1 to look into» is fine, but the document does not show the amber warning it counts. Where does a finding stand on the card?

## What was there

A problem about a value (a difference, under 18) was a red mark in its row. Everything else, amber findings and an expired document among them, was a line above the list with a small amber sign, and the row it was about (Expires, Politically exposed) looked like any other. The badge counted something the operator had to look for.

## Decision

1. **A finding about a value is marked in that value's row,** beside the label, in words: red with a cross for a problem, amber with the info sign for one to look into. The badge's count is now visible where the data is.
2. **Each finding names its row and its mark** (`field`, `mark` in `checks.ts`); the card puts the marks on its list, the model of the checks stays the one place that says why.

   | Finding | Row | Mark |
   |---|---|---|
   | Expired | Expires | Expired (red) |
   | Expires today, in N days | Expires | Today, In N days (amber) |
   | Under 18 by the document | Date of birth | Under 18 (red) |
   | Proof names another person | Name on the proof | Another person (red) |
   | Proof over 3 months old when sent | Issued | Over 3 months old (red) |
   | Politically exposed | Politically exposed | To look into (amber) |
   | Tax outside the residence | Tax residence | Not the residence (amber) |
   | Source of funds «Other» | Source of funds | To look into (amber) |
   | Citizenship not the document's country | Citizenship | Not the document's (amber) |

   A difference keeps its «Differs» and needs no mark.
3. **The line above the list stays for what has no row:** a blurred photo, a face that does not match. A finding is said once on a card. The phone's «What to Check» still lists them all, and the badge still counts them all.
4. **Kit:** ComparisonList's `alert` (one red string, 017) became `marks`, each with a tone, `error` or `warning`.
5. **The marks stand on their own line under the label,** «Differs» among them. Beside the label they wrapped by the width, so one width put them beside it and another half under it (the owner: «crooked»). Now one place on every width; a marked row is one line taller.

## Calls of 017 accepted

The owner, 2026-11-23, said yes to both of my calls in [017](017-review-of-layout-d.md): point 3 (Change until the bar's button is pressed, then the case is closed) and point 4 (approving over a found problem needs one comment per part, saying why for all its problems).

## What is mine

The short words of the marks; where PEP and «Other» are their own reason, the mark only says «To look into».

## Checked

On 2026-11-23: by eye in the preview at 800 px, cases 4, 5, 6, 12; `pnpm check`; `pnpm check:browser` with five new checks (amber in its row, not said twice, three amber rows, expired red in its row, a blurred photo still above the list).

## Cost

Two fields on a finding, one kit prop changed.
