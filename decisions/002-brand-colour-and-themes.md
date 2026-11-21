# 002 — Brand colour roles and default themes

**Date:** 2026-11-22 · **Status:** colour roles (points 1–3) **replaced by [004](004-colour-roles-from-the-mockups.md)** the same day, after a closer look at the mockups' design system; default themes (point 4) stand.

## Question

The mockups use two leading colours that compete: a lime neon (logo, check marks, active fields) and lavender (primary buttons). A design system needs one colour that means «you can act». Also: which theme each product opens in.

## Decision

1. **Lime is the action colour.** Primary buttons, focus rings, selected items, active fields, progress and check marks. Text on a lime fill is near-black. In the light theme the lime is darkened (toward olive) until text and borders reach their contrast minimums; the hue stays.
2. **Lavender is the second colour: information and decoration,** never an action. Info badges and alerts, chips and tags, illustrations and empty states, highlights in data. A lavender element is never clickable on its own merit; if it is clickable, it is styled as a link or a button.
3. **Status colours stay separate** from both: success, warning, error. Lime is not «success»: a completed step uses a check mark in the action colour, a successful operation uses the success role.
4. **Default themes:** the client app opens **dark** (the brand), the back-office opens **light** (long reading of tables and documents). Both products support both themes; the switch is a user setting.

## Mine

The exact rule «lavender is never an action» and the split between lime check marks and the success role are mine; the mockups did not separate them.

## Not taken and why

- **Lime only:** strongest brand, but loses the softer second colour the mockups already use for illustration and information.
- **Lavender as the action colour:** calmer, but the logo's lime would then mean nothing in the interface.

## Cost

Two accent colours mean more pairs to check (lavender text and fills on every surface in both themes) and one more rule to review by eye: lavender must not look clickable.

## Open

- Exact values: set in `packages/tokens` and checked by its contrast rules.
- Typeface: to be confirmed from the mockups.
