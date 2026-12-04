# 012 — Motion, a scanner like the prototype, tools for trying the flow

**Date:** 2026-11-22 · **Status:** built

## Question

Five things were missing: task cards that work as a whole, like option cards; autofill for trying the flow; the mockups' camera icon; document scanning with the mockup's photo, focusing like the Figma prototype and a photo that takes itself; animated background lines, transitions and logo.

## Decision

1. **A task card is clickable everywhere,** on both overview screens. The card's one button is stretched over it, so it stays one tab stop and one name for a screen reader. It is not a radio: both cards have to be done.
2. **Prototype controls:** «Fill This Screen», an «Auto-fill» switch that fills every screen as it arrives, «Motion», the server's answer, «Jump to». On a narrow screen they are behind a «Prototype» button, which names the answer when it is not Success.
3. **Camera Access has the mockups' camera picture** (missed in decision 009).
4. **The scanner follows the prototype's own numbers,** read from its interactions: 0.8 s out of the frame; Smart Animate 1.6 s ease-out, photo 693 → 457 wide, frame turns lime; 1.6 s «Analyzing…»; the photo takes itself. The shutter stays for doing it by hand. «Check the Photo» with Retake stays: an automatic shot needs a way back. On the back side the card turns over. *2026-12-04:* the card jumped into the frame in one frame instead of 1.6 s: the hand's sway was an animation on `transform`, and its end cancelled the transition on the same property. The sway now moves `translate` and `rotate`, one whole sway per search, so it is at rest when the card starts to move; measured frame by frame, the move now takes its 1.6 s.

*2026-12-04, the prototype's controls on a phone:* the «Prototype» pill at the top centre covered the greeting on Home and touched every title. It is now a 20 × 44 tab on the middle of the right edge with a sliders icon, inside the side margin of every screen (checked on each screen at 390 wide: no text or control under it); a dot marks a server answer other than Success, and the tab's name says which. Its dialog reads top to bottom: «This screen» (Fill This Screen, then Auto-fill as a row, the switch beside its name with a line on what it does), «Server answers» as one segmented choice, the decisions that fit now, and «Jump to» as a grid. The Motion switch is gone from both: motion is always on, and the system's «reduce motion» still stops it. The dialog has one title, «Demo controls», and no line under it.
5. **The photo is the mockup's, the card in it is ours.** The table, cherries and envelope are the photo. The card in the original was a template of a real state's ID: that state's emblem, a fake-template site's watermarks, a real person's name and birth date, an ID number, and a name different from the one the flow then shows. It is painted out of the shipped file and a specimen of no country is drawn in the same place, with Alex Morgan and the chosen document type.
6. **The face check** takes the prototype's timing too (2.6.2 → 2.6.1); the drawn head turns and smiles with each instruction. Still no photo of a person.
7. **Motion:** the lines draw themselves, drift and carry a lime pulse; the logo's letters rise, the O lights like a tube and breathes, the last N turns lime; screens arrive in the direction of travel; the success check pops with ripples; marks and errors confirm themselves. Times and curves are tokens (`--nb-motion-*`, `--nb-ease-*`).
8. **Less motion:** `prefers-reduced-motion` and the Motion switch stop all of it; the scanner still works.
9. **Exceptions to «no values by hand»:** pictures only: `kyc/scanner.css` (the mockup's geometry), `kyc/document-card.tsx` (the colours of a physical card), the keyframes of `motion.css`.

## Checked

- 46 checks with real mouse clicks: each card at 7 points, the whole flow on Auto-fill, both automatic shots, cancel, motion off, 320 / 375 / 390.
- Every server answer, the flow by keyboard, 270 kit states, 36 states at 375 (the scanner's status box is wider than the screen by design, its text is centred), types, lint, 449 token checks, the build; nothing personal in the bundle.
- Frame rate in desktop Chrome: Welcome 60 fps; focusing 56 fps (31 before blur moved into cached layers).

## Not taken and why

- **The photo as it is:** against «synthetic data only» (rules), see point 5.
- **Editing the fields on that card:** that would be a forged ID card of a real state.
- **An animation library:** CSS does all of it.
- **A spark circling the O:** built first, removed on 2026-11-22 after a look at it moving.
- **Exit animations:** they delay every step and the flow's state would have to keep two screens.

## Open

- Where the table photo and the camera picture come from and their licences: settled on 2026-11-25: the pictures in the repository were made for it, with the mockups only as a reference; they do not look like the Figma ones, so there is no licence to clear.
- A pause control inside the product for endless motion (WCAG 2.2.2): today the system setting and the prototype's switch stop it.
- Speed on a real phone, Safari and Firefox: not measured.
- The client bundle passed 500 kB (174 kB gzip): split the verification flow when the back-office arrives.
