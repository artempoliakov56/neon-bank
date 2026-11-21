# 004 — Colour roles from the NEON BANK design system

**Date:** 2026-11-22 · **Status:** accepted (owner) · **Replaces:** the colour roles of [002](002-brand-colour-and-themes.md) (its default themes stay)

## Question

Decision 002 made lime the action colour. The owner pointed at the design-system page of the NEON BANK mockups in Figma (node `11524:5041`, and screens `3.4.1`–`3.4.4`), where the roles are different. Follow the mockups or keep 002?

## What the mockups say

- **Fields and code cells:** grey fill without an edge at rest (#262626) → **white** edge while active, lime caret → **lime** edge when the value is accepted → **red** edge and red text on error.
- **Buttons:** primary **lavender** #D6D3FF with dark text; disabled #35353D; secondary dark like a field, pressed is a **white** fill with black text; no hover state.
- **Lime** (#F2FF53): field icons, caret, links («Forgot password?», «Resend verification code»), progress, check marks, the success check.
- **Palette:** monochrome #FFFFFF, #CCCCCC, #4D4D4D, #262626, #111111; main #F2FF53, #D6D3FF, #35353D, #861400; additional #0A66C2, #0DB561; pastel gradients for icon tiles.

## Decision

1. **Follow the mockups** (owner, 2026-11-22). Lavender is the action, white is the active field and keyboard focus, lime is «done» and the brand accent, red is error, blue (#0A66C2) is information, green (#0DB561) is the success status, tags are neutral grey. (A mint decoration colour was dropped the same day: next to the success green it read as the same colour with another meaning.)
2. **The dark theme matches the mockups value for value:** the brand colours are pinned as exact primitives (`lime.100` = #F2FF53, `lavender.200` = #D6D3FF, `dusk.800` = #35353D, `green.500` = #0DB561, `blue.700` ≈ #0A66C2) and the neutrals are pure grey on the mockups' steps.
3. **In dark, a field at rest has a quiet 1 px edge, #4D4D4D** (owner, 2026-11-22, from the mockups; the first reading «no edge» was wrong). It is about 1.7:1 against the field, below the 3:1 of WCAG 1.4.11, by design: the fill must still stand apart from the ground by itself (≥ 1.2:1 on the page, ≥ 1.08:1 on a card), and the active, valid and error states always draw a strong edge. **The secondary button has a white edge** (owner, 2026-11-22: without it the button sank into the page); pressed it turns into the white fill of the mockups.
3a. **In light the primary fill is a richer lavender** (`lavender.400`, owner, 2026-11-22): the pale #D6D3FF stood only 1.3:1 from a white card and looked washed out. The check «primary fill vs card» now requires ≥ 1.6:1.
4. **The light theme is derived** (the mockups have none): focus near-black; lime as text or line darkens to olive for 4.5:1; a valid field edge is **green**, because an olive edge read like the near-black focus edge; fields and secondary buttons keep a 3:1 edge on white.
5. **Field edges are compared by colour, not luminance.** Lime and white weigh the same, so «valid vs active», «error vs active», «error vs valid» and, in light, «valid vs rest» must differ by ΔE2000 ≥ 20.
6. **Hover is added for the back-office only** (a wash over the fill); the client app works on touch and has none, as in the mockups.
7. **Why a calm action colour and a loud accent** (owner's intent, for the case study): the primary button is the largest coloured area on a screen, often full width. In neon lime at that size it glares and tires the eye; lavender is light and low in chroma, so it still stands out on #111111 by lightness (≈ 12:1 against the page) without shouting. Lime stays small (icons, caret, a valid edge, a check), where its saturation draws the eye to exactly the thing that changed. The rule: saturation is spent where the area is small.

## Mine

The light theme as a whole; green for a valid edge in light; neutral tags; blue for information (the mockups list it under «additional» without a use); the ΔE2000 rule and its threshold; hover for the back-office.

## Not taken and why

- **Keep 002 (lime as the action):** would contradict the owner's own design system and every screen of it.
- **Lime valid edge in light too:** to reach 3:1 on white it turns olive and stops reading as lime; next to the near-black focus edge the two looked the same.
- **A 3:1 edge on dark fields at rest:** a strict reading of WCAG 1.4.11 asks for it; the mockups deliberately have none. Accepted: the fill is checked against its ground instead, and every non-rest state has an edge. Revisit if an accessibility audit is part of the case.

## Cost

Decision 002's colour roles and the first Styles page are replaced; role names changed (`action.strong` → `brand.strong`; new `brand.fill`, `valid.edge`, `action.secondary`, `action.inverse`). Nothing outside `packages/tokens` used them yet.

## Open

- The pastel gradients of the icon tiles are not tokens yet: they come with the components that use them.
- Typeface still to confirm (Inter assumed).
