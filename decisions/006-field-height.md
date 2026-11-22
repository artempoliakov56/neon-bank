# 006 — Field height: fields are taller than buttons where the label floats

**Date:** 2026-11-22 · **Status:** accepted (owner, after comparing on screens 2.10.1–2.10.4)

## Question

A field without an icon carries its label inside (a floating label, decision 005, point 6): two lines in one box. At 48 px, the height of a touch button, the owner found label and value too tight. Keep 48, or make fields taller than buttons?

## What was compared

The Personal information form (screens 2.10.1–2.10.4: empty, error, typing, done) in density L, three columns side by side, spacing read from the laid-out page (Name field, px from the outer edge):

| | Above label | Label → value | Below value | Five-field form |
|---|---|---|---|---|
| A · 48, as built | 7 | −1 (line boxes overlap) | 6 | 326 |
| B · 48, re-spaced | 4 | 4 | 4 | 326 |
| C · 56 | 8 | 4 | 8 | 366 |

## Decision

C.

1. **A density token `field-h`, apart from `control-h`:** S 32 · M 48 · L 56. Buttons keep `control-h` (32 · 40 · 48). The component token `field.height` reads `field-h`.
2. **The floating label's geometry comes from tokens,** not from offsets in CSS: label line 16, gap 4, value line 20 (`FIELD_FLOAT` in `shape.mjs`, emitted as `--nb-field-float-*`). What is left of the field height is split evenly above and below, so the layout is right at any height: L gives 8 · 16 · 4 · 20 · 8.
3. **Checked by the build:** label-to-value gap ≥ 4; ≥ 8 above and below in L, ≥ 4 in M; `field-h` ≥ `control-h` in every density. The self-test breaks the first two on purpose (L field back to 48, gap 2).
4. **In S fields equal buttons** (32): a dense block labels its fields outside, nothing floats.

## Why

- A floating-label field holds two lines; at 48 only 4 px of air is left above and below, and the label meets the edge — most visibly when the edge lights up (white active, lime valid, red error).
- The client app is the touch density; 56 is the common height for filled fields with floating labels (Material).
- The cost is small: +8 px per field, +40 px for a five-field form, which still fills less than half of an 844 px screen. KYC screens hold three to six fields.

## Not taken and why

- **A · 48 as built:** the label and the value overlap by a pixel.
- **B · 48 re-spaced:** even, but 4 px of air; the check «≥ 8 above and below in L» would have to be relaxed.
- **Taller buttons (56) to match:** a 56 px pill is heavier than the mockups and than anything a phone app needs.

## Cost

The rule «a field and the button beside it share the size» (docs/rules.md, section 5) no longer holds by default in M and L. See Open.

## Open

- **A field in one row with a button** (search + button, a code field + Resend): **settled by the owner, 2026-11-22:** the button's height (`field.row-height` → `control-h`: 32 · 40 · 48) and no floating label. `inRow` on Input and Select: a label becomes the placeholder and the accessible name; a chosen select shows the value alone, so its options must read by themselves («All countries», not «All»). Checked in six panels: equal heights, aligned, named, hover and focus visible.
