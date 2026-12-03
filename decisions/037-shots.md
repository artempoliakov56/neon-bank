# 037 — The README's pictures, taken by a script

**Date:** 2026-12-01, settled 2026-12-03 · **Status:** built.

## Question

The README's pictures were taken before the bank existed. Taken by hand, new ones would go stale with the next change and could not be taken again the same way.

## Decision

1. **`pnpm shots`** (`tools/shots/shots.mjs`) drives headless Chrome over the DevTools protocol with the browser checks' own driver (`tools/check/lib.mjs`): real mouse and key events, no test framework, no new dependency. Every picture is at device scale 2.
2. **The live sites by default,** the production builds with `--local`. `--readme` copies the pictures into `docs/images`; without it they stay in `tools/shots/out`, ignored by git.
3. **One list, `tools/shots/frames.mjs`:** four walks (the client, the bank, the back-office, the demo) and the eight pictures they reach, each with the alt text the README gives it.
4. **The README shows the current product:** the demo with the operator's request on the phone, the scanner, Home, Send, the Card tab, the queue, an application and an alert from the bank's monitoring.
5. **Synthetic data only:** the prototype's own examples and Fill This Screen. The client's floating «Prototype» button, a narrow screen's way into the prototype's controls, is hidden for the picture only.
6. **The kit's playground has two wide views,** one panel alone (`?board=dark-l`) and the densities side by side (`?board=densities-light`), to compare S, M and L on the same controls.

## Found along the way

- The styles page showed «undefined» for the `amount` and `button` type roles: they had no sample text. Both have one now, and the page's build fails if a type role has none.
- The checks' static server sent HTML without a charset, and the styles page has no meta charset, so «·» and «í» came out as mojibake. The server now says UTF-8 for HTML, scripts and CSS.

## Not taken and why

- **Playwright or Puppeteer:** the checks' driver already does what a picture needs.
- **The portfolio's boards and films here:** they make the case study, not the product, so they are kept outside the repository.

## Cost

A full run takes a few minutes against the live sites, most of it the demo, where the face check runs in real time. It is a browser run like the checks: never beside another one.
