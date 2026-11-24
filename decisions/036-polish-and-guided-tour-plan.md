# 036 — Polish and a guided tour: the plan

**Date:** 2026-11-24 · **Status:** plan; the owner's eleven remarks after looking at the whole demo. To be built in one session, items 1–10 first (one batch, one commit), then the tour (11) on top of the new layout.

## The owner's remarks and what is done for each

### 1. Texts longer than 2–3 lines, shortened without losing meaning

Audit every user-facing string in `apps/client`, `apps/backoffice`, `apps/demo` that wraps to more than two lines at its real width (390 phone, 1440 back-office): grep the long strings and look at every screen. Rewrite to one or two lines; keep what the person must know, drop what the screen already says. Example: «Next, verify your identity to use all features: you will need an ID document, a selfie and your address. It takes about 5 minutes.» → «Verify your identity to use your account: an ID, a selfie and your address, about 5 minutes.» Keep the decisions' wording rules (rules 5: sentence case, a button says what happens). List every change in the decision (before → after).

### 2. CVC → CVV

Why it was CVC: «CVC» is Mastercard's name (Card Validation Code), «CVV» Visa's (Card Verification Value); our card shows no network, and «CVC» came from the generic term. Most apps and people say CVV, and the owner asks for it. Rename everywhere: the label on the Card screen, the model's `Card.cvc` → `cvv` (and its uses, the self-test, the browser check that reads «CVC»).

### 3. Personal Information in the back-office: fewer rows

The check card «Personal Information» lists the tax residence and the Tax ID, which no operator verifies against a document: tax data is for reporting (CRS/FATCA), not for identity. Remove them from the card (the data stays in the application and in the client's summary). Go through the card's other rows with the same question («does the operator compare this with a document or use it to decide?») and remove what fails it; keep name, date of birth, gender (on the document), citizenship, residence, source of funds and PEP (used by the alerts, 035). Keep the finding «Pays tax outside the country of residence» only if it still has a row to sit under; otherwise drop the finding too, and say so.

### 4. Activity → History

Home's block is «Activity», the screen behind See All is «History». Call both History.

### 5. Fewer applications in the demo

The demo starts with all 12 examples (9 in review). Start it with a curated few: three in review (one clean, one with a finding, one with a document problem), the one waiting for the client, and the verified Jonas Pavyzdys (his account carries the two example alerts, 035). The back-office alone keeps its «Data» switch with the full 12 (its browser checks depend on them).

### 6. «Each day $10,000.00, $7,083.12 left today»

Profile's limits become plain rows: «Per transfer $5,000.00», «Per day $10,000.00», «Left to send today $7,083.12», «Card, per month $2,000.00».

### 7. A fixed screen; the bar always in sight

On a phone (and in the demo's iframe, which is phone-sized) the page scrolls and the bottom bar sits at the end of the content: `overflow-hidden` on the app's `main` stops `sticky`. Make the app a fixed screen everywhere: `main` exactly the viewport's height (`h-dvh`), the content area the only thing that scrolls, the bar and the home indicator outside it. Screens' own sticky footers (actions) keep working inside the content area. Check 375, 390, the demo's iframe, and the keyboard on a real field (iOS: `dvh`).

### 8. One block radius; blocks of frosted glass

Blocks have different radii (the bank card 8, cards `radius-block`). Every block in the client takes `radius-block`, the bank card too (a departure from 3.1.1's 8, the owner's call). The client's blocks become glass: the card fill at 80 % with a blur behind, so the green lines of the background show through faintly. Done as tokens and a kit variant, never by hand: a role `surface.glass` (the card fill at 80 % alpha, both themes), a blur token, `Card variant="glass"` used by the client's blocks; the contrast checks get text on glass over the page and over a line (the lines are 40 % white, decision 008).

### 9. Applications and Alerts as folder tabs in the content

Move the two sections out of the app bar into the page: tabs above the list's card, shaped as folder tabs (the chosen tab joins the card below it, the other sits behind). A kit part, `FolderTabs` (links with `aria-current`, since each is a page with its own URL), with the count on Alerts. On a case or an alert the tabs stay, the current section marked, so the way between them is the same everywhere. The app bar keeps the product and the operator.

### 10. Avatars for contacts

Photos are out (real people; synthetic data only). Instead, **generated avatars** of our own: a small SVG face per person, drawn by a kit function from a seed (the person's id), on the mockups' pastel gradients (the tiles' tokens), different shapes and colours per person; the nameless customer keeps the card mark, shops keep their letter marks. Every contact, recent and request row, the Send header and Profile use it. Not taken: AI-made faces (they read as real people, licences unclear); initials on gradients (cheaper, but still one look repeated).

### 11. A guided tour of the demo and the back-office

For someone who opens the demo for the first time: what to press, when, and why, shown at the moment it matters.

- **Event-driven, not «Next, next».** Each step waits for the thing it asks for (the application arrives, the case opens, a part is confirmed, the account opens, the alert arrives) and moves on by itself. «Skip tour» always; «Tour» in the demo's header starts it again.
- **The scene** (the demo): 1) the phone: fill and send the application (points at Fill This Screen); 2) it arrives: open it (the new row); 3) check each part, choose and Confirm (the first part's decision); 4) send the verdict (the bar); 5) the client's bank opened: send a large transfer (the phone's control); 6) an alert: open Alerts (the tab); 7) compare with what the client declared, then Ask, Clear or Restrict (the known card and the decision). The back-office alone: a short version from step 2, and 6–7 on Jonas's alert.
- **The look:** a coach mark: a small popover beside the target, a soft ring around it (no dark overlay: the person must be able to click the target), a title of a few words, one line why, «3 of 7», Skip. Motion from the tokens; reduced motion respected.
- **The copy:** what and why in at most two short lines; nothing the screen already says, nothing obvious («this is a button»).
- **How:** a kit part `Coachmark` (Base UI Popover anchored to an element; for a target inside the phone's iframe, positioned by the frame's rect plus the element's), a tour as data (`steps: { target, title, why, done: (state) => boolean }`), its state in the demo's page (it sees the store and both documents). Shown once on the first visit (remembered in localStorage, read safely), again from the header.
- **Checks:** a browser check walks the tour with real events: each step appears at its moment, points at the right element, moves on by itself, Skip ends it.

## Order and checks

Items 1–10, `pnpm check` and a look in the preview after each, one browser run (client, back-office, queue, demo) when the batch is done, one commit and a decision of what was done (this file's «Built»). Then 11, its check, a commit. Update CONTEXT. Nothing pushed.
