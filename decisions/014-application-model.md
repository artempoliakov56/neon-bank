# 014 — The application: one model, created by the client's Submit

**Date:** 2026-11-22 · **Status:** slice 1 of [013](013-back-office-plan.md) built; point 4 amended by [016](016-three-checks-and-reasons.md), the proof's content added by [015](015-application-screen-layouts.md)

## Question

What exactly does the client send, where does it live, and can the demo show the client beside a console in one page?

## Decision

1. **`packages/case` (`@neon/case`)** is plain TypeScript without React, browser or storage:
   - `application.ts`: the type;
   - `reference.ts`: countries, documents, genders, sources of funds;
   - `transitions.ts`: the statuses' allowed moves and the reasons;
   - `specimen.ts`: the invented Alex Morgan;
   - `examples.ts`: 11 synthetic applications with edge cases, a separate entry that stays out of the client's bundle.
2. **The application is plain data:** id, time of sending, status, e-mail, time of «true and complete», five blocks (document, face, personal, background, address) and a history that is only appended to. Dates are ISO text. A photo is the name of a specimen picture; a proof is a name, media type and size, never a `File`.
3. **The document keeps what was read from it,** apart from what the client typed, so the operator can compare them.
4. **`transition(application, action)` is a pure function** and the only way a status changes: In review → Verified · Need more info · Rejected; Need more info → In review. A request names blocks; sending again carries exactly those; a reason has the client's side from a list and an internal note.
5. **The client's forms keep their own input types** (text, nulls, a `File`), derived from the model. `kyc/to-application.ts` is the only place they turn into an application; a missing part throws.
6. **Submit creates the application,** keeps it in the app's memory (Home's «In review» comes from it) and calls `onApplication` if the app was given one. `kyc/data.ts` is deleted: no second copy.
7. **Whose e-mail:** the one verified at registration or typed at Log in. Face ID and «Jump to» mean Alex Morgan. «Jump to» starts a new client, so sending after it is another application.
8. **An answer reaches only the screen that asked.** Before, Back during Submit still sent the details, and the same late answer moved Create account, Verify e-mail and Log in forward. `useRespond` drops it now.
9. **Submit guards itself.** A disabled button alone let two presses in one task make two applications.

## The spike: the phone beside a console

Four ways were built in a scratch folder and probed in Chrome, with a fifth run for the focus remedy. None is in the repository.

| | Same DOM | Same DOM in a container (transform, container units) | iframe, own document | iframe filled by a portal |
|---|---|---|---|---|
| Motion attribute | lands on the console's `<html>`, stops its transitions | same | own | on the console's, misses the phone |
| `dvh`, `sm:` | follow the window: at 600 wide 900 high and no frame | height fixed, `sm:` still the window | own 390 × 844 | own |
| Dialog | over the console | same | inside the phone | over the console |
| First error gets focus | the console's field | same | the phone's | the console's |
| A new screen | scrolls the console | same | does not | scrolls the console |
| Same ids (`email`) | collide | same | separate | separate |
| Application reaches the console | yes | yes | yes, by a call to `parent` | yes |

**Chosen: an iframe with its own document,** a second HTML entry of `apps/demo` on the same origin, which mounts the client's `App` and hands `onApplication` to the parent. It was also built as a production page from another root and delivered an application.

What slice 5 has to do for it:

- **Focus:** in all four ways a new client screen takes focus from the operator's field. In the iframe a screen may focus itself only while `document.hasFocus()`; tried in the spike, it works.
- **Styles:** name the client's sources with `@source`, or Tailwind builds none of its classes.
- **Imports:** resolve the client's `@/` alias in the demo's build.
- **Chrome of the phone:** at 390 wide the client draws no status bar and puts the «Prototype» button over the screen. The demo needs a prop or its own controls.

## What is mine

- The field names, the id's format (`NB-` and eight hex digits), ISO dates, trimming on sending.
- `confirmedAt`, what was read kept apart, the history, «exactly the blocks asked for», a required internal note.
- The reasons' wording: a draft until slice 3. The check for suspicion words in it is a tripwire, not a legal review.
- The first face consent keeps its time, so a retake cancelled half-way is not dated after the check.
- Cancelling on Back (8): in a real product a sent request cannot be unsent by leaving the screen.
- The examples and their edge cases.

## Not taken and why

- **A store library, localStorage, network:** one value in memory is enough until the demo.
- **Validation of every field in the package:** the forms validate; with no untrusted input a schema library would be one more layer to explain.
- **Adapting the client to live in the console's DOM:** motion, breakpoints, portals, focus, scroll and ids would each need a change.

## Checked

On 2026-11-22, in desktop Chrome (headless, an empty profile), after the last code change:

- **The package:** 195 checks and 8 rules broken by its self-test; by hand, on a copy, 24 broken rules, each failed the check with a non-zero exit.
- **Behaviour:** 59 scenarios, 290 checks, all passed, no console error or warning: every field of Check Your Details read back from the application, all four document types, Edit changed and cancelled, Back, Later, log in, Jump, repeated Submit, and the 8 places where the server answers with each of the 3 answers.
- **Keyboard:** the whole path at 320, 375 and 390, 61 focus stops each, nothing past the edge. The file was attached by the driver (the system's file window cannot be driven).
- **No visible change:** the CSS is the same byte for byte; 297 screenshots at 320, 375, 390 and 1280 against the build of `515630a`. The last full run matched 295: the consent screen at 1280 differed in two pixels, twice, by 4 levels of grey. It did not recur in three more runs at 1280 (195 of 195), nor in three of the old build against itself (195 of 195). Its cause was not found.
- **Build:** the commands of `apps/client/vercel.json` in a clean copy (7 tasks, none cached); an edit in `@neon/case` rebuilds the client; a broken transition stops both that build and `pnpm check`.
- **The running dev server:** Jump to Summary, Submit and «Nice Job!» in a browser.

## Not checked

- Safari, Firefox, a real phone, a screen reader, a build on Linux or Vercel.
- Pixels with motion on: screenshots were taken with reduced motion. The flow itself was also walked with motion.
- The focus edge of text fields was not measured again: only the outlines of the other controls were.
- The browser's own Back: the app has no history entries, so it leaves the page (as before).
- The spike in a visible window and in other browsers: focus between frames may differ.
- One behaviour run died with exit code 127 after three scenarios and left no message; the cause was not found, and the full repeat passed.

## Open

- The proof's content is not modelled: «address against its proof» needs a specimen and what was read from it (slice 2).
- Sending again replaces a block: what it was before is not kept, and «true and complete» is not asked again (slices 3 and 5).
- The history holds the internal notes: the demo must not render them in the phone; a real server would not send them to the client at all.
- Whether an internal note is required for a request as well as for a rejection (slice 3).
- Whether Back during Submit should instead be unavailable while sending. That would be a visible change.

## Cost

One package and one dependency edge; no library added. Every screen that used the old state was touched, without a change to its markup or styles.
