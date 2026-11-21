# 003 — Tokens: tiers, densities, names

**Date:** 2026-11-22 · **Status:** accepted

## Question

How the values are built and named in `packages/tokens`, so that both products read one source and no rule can be broken by accident.

## Decision

1. **Value scripts are the source** (`src/palette.mjs`, `src/shape.mjs`, `src/type.mjs`, `src/component.mjs`). `src/build.mjs` runs every check, then writes DTCG JSON, CSS and a report. It exits 1 on any failed check; outputs are written anyway, so the report shows what failed.
2. **Three tiers.** Primitives are hue ramps on shared lightness steps (`lime.200` and `red.200` weigh the same). Roles name what a colour is for, with one value per theme. Component tokens point at roles and shape tokens only.
3. **Contrast is data.** Each pair the interface draws is a row `[foreground, ground, minimum, what]`, expanded to every surface the colour can sit on. Translucent washes are checked composited over each ground (`state.hover@surface.card`). Fills that must be told apart need ≥ 1.06:1. The text ramp is checked for order as well as contrast.
4. **Hover and pressed are washes,** not separate colours: a neutral wash over surfaces, a darker wash over coloured fills (buttons), in both themes. One mechanism for every component.
5. **Lime as a fill stays bright in both themes** (dark text on it). Where lime is a line or text (links, focus, active field, step check marks), the role `action.strong` darkens to olive in the light theme to reach 4.5:1. Selected rows use a low-chroma lime (`lime-soft`) in light, so the neon does not shout across a table.
6. **Three densities, each designed whole:** S (dense back-office blocks), M (back-office default), L (touch, the client app: 48 px controls, 44 px minimum). The checks require S < M < L strictly in every size, so a density copied from another fails.
7. **Buttons and chips are pills** (`radius.full`), the brand shape of the mockups. Fields, cards and menus are not: their radius is checked against their height.
8. **Field text is 16 px in the touch density:** iOS zooms into any input set smaller.
9. **Tailwind sees only our tokens.** `theme.css` removes Tailwind's default palette, radii, shadows, fonts and text sizes. Role names map to utilities as: `text.*` → `fg-*`, `border.*` → `line-*`, the rest as is (`text-fg-secondary`, `border-line-input`, `bg-surface-card`, `bg-action-primary`). A primitive cannot be used in a component, because no utility exists for it.
10. **A self-test breaks one rule of each kind on purpose** (`src/selftest.mjs`) and fails if a check stays green. Part of `pnpm check`.
11. **Keyboard focus has its own role, `focus.ring`** (added 2026-11-22, owner: «focus is not visible in dark and not obvious in light»): near-black in light, lime in dark, 3 px wide, 2 px off the control, checked at 4.5:1 on every surface (above the 3:1 minimum, because it must be obvious). The olive `action.strong` stays for links, active field borders and step marks.
12. **The generated CSS is checked too** (`src/css-check.mjs`, added 2026-11-22): a variable that reads a theme or density variable is declared in every block of that theme or density (otherwise it inherits the default's finished value), and no variable reads itself. Both bugs reached the first Styles page with every value check green.

## Mine

The neutral hue (a hair of the brand hue 119), the ramp lightness steps, the `fg` / `line` utility names, and the third density for touch.

## Not taken and why

- **Separate hover and pressed colours per component:** more tokens, and every new fill would need its own pair; the wash covers all of them.
- **Two densities with a large button for touch:** the client app is touch everywhere, not one big button; it needs its own paddings, gaps and radii.
- **Tailwind's default palette alongside ours:** a `bg-lime-300` in a screen would bypass the roles and the checks.

## Cost

- Removing Tailwind's defaults means some shadcn/ui classes (`bg-background`, `text-muted-foreground`, `ring-ring`…) need mapping to our roles when components are added.
- 330 checks run on every build (under a second).

## Open

- Typeface: Inter assumed (decision 002 «Open»).
- A visual Styles page (palette, shape, type with their checks) comes with Storybook.
