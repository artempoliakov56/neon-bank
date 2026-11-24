# 031 — Send's screens against the mockups; the client in three parts

**Date:** 2026-11-24 · **Status:** built

## Decision

1. **The mockups' P2P screens put a small title in the middle of the top bar** («Choose recipient», «Send to», 3.6, 3.7), where the KYC screens have a large one under it. Choose Recipient and Send Money follow the frames now (`Screen` `barTitle`, 16 semibold, centred, the `h1`): the search starts 129 px from the frame's top instead of about 200 (115 in the frame, whose field is lower). Link Your Phone and the code keep the large title, as their frames (3.3, 3.4) do.
2. **The client loads in three parts** (`parts.ts`): the first screens (registration, log in, the prototype panel), identity verification (50 kB), the bank (36 kB). Both are fetched right after the first paint, so no screen waits in practice. The first load: 263 + 166 kB (86 + 60 kB gzip), from one file of 579 kB (196 kB gzip); the build's «larger than 500 kB» warning is gone (012 «Open»). The demo builds the same parts.
3. **Checked at 375 wide:** Home, History, Card, Choose Recipient and Send Money with the 40-character name: nothing past the edge. Focus: every new control carries the kit's `focus-visible:focus-ring` (ActionTile, list rows, the star, the bottom bar, the sheets' buttons); the sheets trap focus and return it (Base UI).

4. **A swipe down closes a sheet** (rules section 6, 027 «Open»): the grabber is a 24 px band; the sheet follows the finger and closes past a quarter of its height or 80 px, else springs back. Found while trying it with a real drag: the release could come in the same frame as the last move and read the distance as 0; the distance is kept in a ref too.

## Checked

`pnpm check`, the demo's build, the client's bank checks alone: 42 of 42, after the split. The swipe with real mouse drags in the preview: 138 px closes, 18 px springs back.
