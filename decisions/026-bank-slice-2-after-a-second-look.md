# 026 — The bank's slice 2 after a second look

**Date:** 2026-11-24 · **Status:** built. (025 is the repository's shop window, on its own branch.)

## What was wrong

In the History tab the content sat low, and without a backing the background made the text hard to read. With it, a review of Home, measured at 390 × 844.

## Decision

1. **A tab's title stands in the top bar**, where Home's greeting does: History lost the empty 72 px row a back arrow lives in (its title was ≈ 80 px lower than Home's header).
2. **Text never lies on the background's lines.** History's days are raised blocks (the surface of Home's Activity), the day as the block's small heading; Add Money's «Waiting for your transfer» is a row of the details card. The lines show bare only around heroes and empty states.
3. **Home's Activity shows four rows, each with its day** under the amount (Today, Yesterday, 21 Nov 2026): five rows over a month read as today's, and the fifth was cut by the bottom bar.
4. **Details do not repeat the title:** «What: Received» under «Money Received» is gone.

The plan of 023 stands as accepted: the tiles and the bar are not reopened.

## Checked

`pnpm check` and the client's types; in the preview: History's title at 62 px from the frame's top, twelve day blocks, Activity's four rows with their days. The browser checks run once at the end of the bank (2026-11-24), not per slice.
