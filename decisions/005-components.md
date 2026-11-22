# 005 — Components: shadcn/ui on Base UI, restyled with our tokens

**Date:** 2026-11-22 · **Status:** accepted

## Question

How `packages/ui` takes components from the library and makes them NEON BANK, without the library's own palette, radii or opacity tricks leaking in.

## Decision

1. **Scaffolded with the shadcn CLI** (4.23, Vite template, `--base base`, preset Nova): React 19, Tailwind v4, Base UI 1.9, Lucide. The CLI's nested git repository and npm lock file were removed; the package lives in the pnpm workspace as `@neon/ui` and depends on `@neon/tokens`.
2. **Library files are rewritten in place, with a comment at the top** of each saying what changed and why (rules, section 3). First set: Button, Input, Label, Field, Checkbox, Badge, Card, Separator; then Progress and CodeInput (ours, on Base UI OTP Field) with the client app ([decision 007](007-client-app-and-registration.md)); the mockups' own icon set, and the checkbox, type and radius brought to the mockups ([decision 008](008-look-of-the-mockups.md)); status mark, round button, detail list, camera parts, card variants and all pointer states with [decision 011](011-kit-before-the-back-office.md). The kit is imported by the apps as sources (`@neon/ui/components/*`), so components import each other relatively.
3. **Components read component tokens through Tailwind's variable syntax:** `bg-(--nb-button-primary-bg)`, `text-(color:--nb-field-fg)`, `border-(length:--nb-button-border-width)`, `h-(--nb-button-height)`. Roles are used directly only where no component token exists (`text-fg-secondary`, `bg-surface-card`). Tailwind's own palette does not exist (decision 003), so a literal colour cannot slip in.
4. **Washes and focus are utilities** in `src/index.css`: `wash-hover`, `wash-pressed`, `wash-fill-hover`, `wash-fill-pressed` (a gradient image over the fill, so the fill colour stays a token), and `focus-ring`.
5. **Field edge by state lives in a small CSS layer,** not in utilities: rest → valid → active → error, in that order, because the order of the rules is the meaning (an active field is white even when its value is valid; an error wins over all). `Input` takes `valid` and reads `aria-invalid`.
6. **Input is a box with the input inside,** so a leading icon (lime, as in the mockups) and a clear button sit within the edge. **Two ways to name a field, as in the mockups** (screens 2.10.1–2.10.3, 1.3.3; owner, 2026-11-22): a field with an `icon` names itself by its placeholder; a field without one takes a floating `label` — on the placeholder's place while idle and empty, a 12/16 caption at the top once active or filled. Floating works in densities M and L, where fields are taller than buttons (48 / 56, [decision 006](006-field-height.md)); a dense block (S) labels fields outside with `FieldLabel`. `onClear` shows a clear button while the field is active and has a value. Labels are sentence case («Name»), not the mockups' lowercase («name»), by the text rules; confirmed by the owner, 2026-11-22. A field in one row with a button takes `inRow` ([decision 006](006-field-height.md)).
7. **Button** variants: primary, secondary (white edge in dark; pressed is the inverse fill), destructive, ghost, link; size from the density; `block` for full width; `loading` disables it and puts a spinner last without changing the label.
8. **Badge** variants are statuses (info, success, warning, error) and a neutral tag.
9. **An element that switches the theme sets its own text colour** (`[data-theme] { color: … }`): colour set on `body` is inherited as the finished light value.
10. **A playground** (`pnpm --filter @neon/ui dev`) shows every component in both themes and three densities, until Storybook (stage 3).

## Mine

All of it; the shadcn defaults that were replaced are listed in each file's top comment.

## Not taken and why

- **Mapping shadcn's variables (`--primary`, `--muted`…) onto our roles and leaving the components untouched:** fastest, but keeps `bg-primary/80`, `opacity-50` for disabled and the library's radii, all against our rules; and two names for one thing.
- **Writing components from scratch on Base UI:** loses the library's accessibility and structure work that shadcn already did.

## Cost

Every library component added later needs the same pass (replace classes, add the top comment). `shadcn diff` will show our changes as differences; the top comments say which ones are ours.

## Open

- Code audit for raw values in components (`tools/audit`) — stage 3; until then, review.
- Checkbox label wraps under the box on narrow widths; check in the KYC screens.
