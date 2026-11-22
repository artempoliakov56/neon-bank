# 007 — Client app: structure, prototype switch, registration

**Date:** 2026-11-22 · **Status:** accepted (slice 1 of the KYC flow)

## Question

How `apps/client` is put together, and what the registration part of the flow contains compared with the mockups (Registration, screens 1.1–1.5).

## Decision

1. **`apps/client` is a Vite app that imports the kit's sources** (`@neon/ui/components/*`, `@neon/ui/styles.css`), not a built package: one source, no build step between them. Tailwind is pointed at the kit's components with `@source`, because it does not scan packages linked through `node_modules`. Inside the kit, imports between components are relative: in an app `@/` means the app's own `src`.
2. **Dark theme, density L** on `<html>`. On a phone the app fills the screen; wider, it sits in a 390 × 844 frame with the prototype switches under it.
3. **One prototype switch for now, «Server answers»: Success · Error · No response** (architecture, section 5). Screens ask it after a network-like delay; «No response» waits longer and says what to do. The page and data switches come when a screen needs them.
4. **Steps are a typed state in `app.tsx`,** not routes: the flow is linear, and a URL per step adds nothing until deep links are needed.
5. **Kit additions on the way:** `CodeInput` (Base UI OTP Field; cells are fields with the same edges by state), `Progress` (lime bar, 4 px), a show/hide button in a password `Input`.

### Registration, screen by screen

| Screen | From the mockup | Mine (UX audit) |
|---|---|---|
| 1.1 Welcome | wordmark with the lime O, tagline, primary action at the bottom | «Create Account» instead of «Register now»; tagline «in your hands» |
| 1.2 Create account | email and password with lime icons, strength bar, three password rules with lime marks | Terms of Use + Privacy Policy as a required unticked checkbox, marketing as an optional one; error texts; «email taken» from the server |
| 1.4 Verify email | six cells, lime edges once filled, lime resend action | where the code went (masked email), a 45 s resend timer, «Incorrect code. N attempts left», a lock after three |
| 1.5 Account created | lime check, success message, one action | one success screen instead of three; what verification needs and how long it takes |

## Not taken and why

- **A router (React Router, TanStack):** one more dependency for a linear flow; revisit with the back-office, which needs URLs.
- **Phone number first (UX audit, step 2):** the mockups verify by email and the KYC part does not need a phone yet; it returns with P2P.
- **Drawing the numeric keypad of 1.4.3:** it is the phone's own keyboard; `inputmode="numeric"` asks for it.

## Cost

The «Verify Identity» button is disabled with a note until the next slice exists. Log in (1.3.x, Face ID) is not built yet.

## Open

- ~~Log in and «Already have an account» on Welcome~~ — built with decision 008.
- ~~The decorative curves of the mockups' backgrounds~~ — decision 008.
- Terms of Use and Privacy Policy as real pages or sheets.
