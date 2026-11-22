# 008 — The client app looks like the mockups: assets, icons, type, layout

**Date:** 2026-11-22 · **Status:** accepted

## Question

Slice 1 matched the mockups component by component, but the owner, holding the screens next to Figma, found them poorer: no background lines, a small light wordmark, outline icons, small text. How close do the client screens follow the mockups, and where do the mockups' assets live in code?

## Decision

The client screens follow the mockups as measured, not as remembered. The mockups were read from the owner's Figma file through the plugin API (layer tree with fonts, sizes, fills; every frame at 1×; the assets as SVG), and a screen is to be checked next to its frame at 390 × 844 before it is shown (done for five registration screens and, later the same day, Log in and verification).

1. **Assets are the mockups' own vectors.** Brand pictures stay SVG files in `apps/client/src/assets`, drawn as images: the wordmark (Inter Bold outlined, the glowing ring for the O, the lime N), the background lines (two strokes at 40 % white behind every screen), the dots of the success screen, the big success check, the status bar of the phone frame. Their colours are part of the picture, not tokens (as decision 007 said of the background).
2. **Icons are the mockups' own set,** in the kit (`packages/ui/src/components/ui/icons.tsx`): mail, key, eye open and closed, back arrow, close, chevron, plus, check, info, ID card, face scan, person, home. Generated once from the exported SVGs; every colour is `currentColor`, so the place gives the colour. Lucide stays for what the set lacks (spinner); Face ID is the mockups' own too.
3. **Type, from the mockups' text styles:**
   - screen title: regular 24/36, not semibold 24/32 (`heading` role; the `2xl` step now has a 36 px line, still on the 4 px grid);
   - buttons: semibold, 16/24 in the touch density (`--nb-button-text`, new `button` role), 14 in S and M;
   - hints and errors under a field: 14/20 semibold in L, as the mockups' helper text; 12/16 regular in S and M (`--nb-hint-*`);
   - tabular figures only where numbers line up (code cells, timers, amounts, tables), not on the whole page: Inter's tabular figures widen the hyphen («6 - digit»);
   - placeholders in `text.secondary` (#CCCCCC in dark): a field with an icon names itself by its placeholder, so it reads as a label.
4. **Shape:**
   - field radius in L is 8, as the mockups' fields and code cells (it was 12); the shape check now lets `radius-control` keep M's value in L (s ≤ m ≤ l, s < l) and still forbids it to shrink;
   - new density token `page-px` (16 · 20 · 24): the side padding of a screen, 24 on touch, as in the mockups;
   - the strength bar is 8 px on a #4D4D4D track (`progress.track`).
5. **Checkbox, as the mockups' `checkbox_icon`:** 16 px, field fill, lime when checked with a dark mark. New roles `control.checked` / `control.on-checked`: lime in dark; olive with a white mark in light, where pale lime would not show on white (3:1 checked). The empty box's edge is `border.control`, not the mockups' quiet one (owner, 2026-11-22: 3.24:1 on its fill and 4.04:1 on the page in dark, measured in the browser; 3.64 and 3.49 in light).
6. **Screen layout (`apps/client/src/screen.tsx`), measured:** 72 px top bar with the back button (a 24 px ring and arrow, 44 px to tap); content 32 px under it, 16 px between blocks; actions pinned to the bottom over a fade into the page, 16 px apart. The phone frame on wide screens draws the status bar and the home indicator; on a phone they are the phone's own.
7. **Log in (1.3)** is built, since Welcome now shows «Already Have an Account»: email, password, «Forgot Password?» (says it is not in the prototype), Log In, Face ID (simulated by the prototype switch).

*Amended by [decision 012](012-motion-scanner-prototype-tools.md): the wordmark and the background lines are inline SVG components now, so they can move.*

## Kept different on purpose

| Mockup | Ours | Why |
|---|---|---|
| Fields 52 px | 56 px | Decision 006, chosen by the owner after comparing on 2.10.x |
| Secondary button: 1 px #4D4D4D edge, no fill | 2 px white edge, field fill | Decision 004, the owner: without it the button sank into the page |
| Titles in sentence case («Password creation») | Title Case, and titles that say what the screen does («Create Your Account») | Text rules (docs/rules.md, section 5); confirmed by the owner, 2026-11-22 |
| Error red #B61400 | A lighter red | #B61400 is hard to read on #111111; confirmed by the owner, 2026-11-22 |
| Empty checkbox edge #4D4D4D | `border.control`, 3:1 | WCAG 1.4.11; the owner, 2026-11-22 |
| Empty ring of an option card (radio) #4D4D4D | `border.control` (`choice.mark-border`): 3.24:1 on the card in dark, 3.64:1 in light | WCAG 1.4.11; the owner, 2026-11-22. Rings that only show a status (task cards, password rules, steps) keep the mockups' quiet edge |
| Disabled button text #111111 on #35353D | `text.disabled` | The mockups' disabled label is nearly invisible |
| Privacy Policy and Terms of Use as two footer links | The required consent checkbox | UX audit (decision 007); the pages are not built |
| Password as wide dots | The browser's own password dots | A drawn mask would break paste and password managers |
| «Register now», «Awesome!» | «Create Account», «Verify Identity» | A button says what happens |

## Not taken and why

- **Recreating the wordmark in CSS** (text with letter spacing and a ring): the ring is a radial gradient glow; the SVG is exact and one file.
- **Tokens for the colours inside the pictures:** the pictures are not themed (the client app is dark only); tokens would add names nobody else reads.
- **Keeping Lucide icons everywhere:** they are outline icons; the mockups' are filled, and the difference was visible at a glance.

## Cost

Two type roles and four density tokens more; one shape check relaxed for one row (recorded here). The icon set is ours to maintain: a new icon is drawn into it in the same way.
