# 036 — Polish and a guided tour: the plan

**Date:** 2026-11-24 · **Status:** built («Built» below); the owner's eleven remarks after looking at the whole demo. Built in one go, items 1–10 first (one batch, one commit), then the tour (11) on top of the new layout (a commit of its own).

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

## Built: items 1–10 (2026-11-24)

### 1. Texts

Found by a scan of every quoted string and JSX text of 55 characters or more in the three apps and `@neon/case`, then read in place: at 390 a line of 14 px text in a block holds about 44 characters, of 16 px about 43; at 1440 the back-office's texts sit on one line, so only one of them changed (its place moved, item 9). Every change, before → after:

| Where | Before | After |
|---|---|---|
| Account created | Next, verify your identity to use all features: you will need an ID document, a selfie and your address. It takes about 5 minutes. | Next, verify your identity: an ID, a selfie and your address. About 5 minutes. |
| Home, status «Not verified» | Verify your identity to add money, get a card and make payments. It takes about 5 minutes. | About 5 minutes: an ID, a selfie and your address. (What it unlocks is said once, under the three verbs.) |
| Home, rejected | We cannot open an account for you now. If you think this is a mistake, contact our support. | If you think this is a mistake, contact our support. (The reason's own line above already says it.) |
| Card, details hidden | The full number, the expiry date and the CVV stay hidden until you ask. They hide again after 30 seconds. | Hidden until you ask, then again after 30 seconds. |
| Card, Freeze | Lost it, or not sure? A frozen card declines every payment until you unfreeze it. | A frozen card declines every payment until you unfreeze it. |
| Where Did the Money Come From? | About the $X from Y. Banks are required to check large payments; your answer stays with the bank. | About the $X from Y. Your answer stays with the bank. |
| Home, the bank asks (model, `clientReadsReview`) | Tell us where the $X came from. We check large payments to keep your account safe. | Tell us where the $X came from: we check large payments. |
| Home, restricted (model) | Your account is restricted while we review recent activity. You can still receive and add money; sending, requests and card payments are paused. Contact our support. | While we review your account, you can receive money but not send, request or pay. |
| Recipient search error (model) | Use letters, digits and spaces: a name, a phone number or the card's last 4 digits. | Use letters, digits and spaces only. (The field's placeholder names what to type.) |
| Request, confirm sheet | Y gets the request and can pay it in one tap. You can cancel it until then. | Y can pay it in one tap. You can cancel it until then. |
| Request Sent | It waits in your activity until they pay. You can cancel it there. | It waits on Home until they pay. You can cancel it there. |
| Camera Access, the switch's line | Used only while you scan your document and take a selfie. Nothing is recorded outside these steps. | Used only for these two steps. Nothing else is recorded. (The lede names the steps.) |
| How to Allow the Camera | Camera access is turned off for NEON BANK. Open the settings, allow the camera for this app, then come back. | Camera access is off. Allow it in the settings, then come back. |
| Check the Photo, blurred | The photo is not sharp enough to read. Retake it: hold the phone still, in good light, without flash. | Not sharp enough to read. Retake it: hold still, in good light, no flash. |
| Face check consent, Why | To check it is really you, live, and that you match the photo on your document. | To check it is you, live, and matches your document's photo. |
| Face check consent, How long | As long as the law requires for identity checks, then it is deleted. It is never used for anything else. | As long as the law requires, then it is deleted. Never used for anything else. |
| Personal Data hub | Last step: your details and where you live. We need them to open your account and to send you a card. | Last step: your details and where you live, to open your account. |
| Personal Information, prefilled | We filled this in from your document. Check it and correct anything that is wrong. | Filled in from your document. Correct anything that is wrong. |
| Background Information | The law asks banks to know where their clients live, pay tax, and where their money comes from. | By law, a bank must know where you live, pay tax and get your money. |
| Proof of address, hint | A utility bill or bank statement from the last 3 months, with your name and this address. PDF, JPG or PNG, up to 10 MB | A bill or bank statement under 3 months old, with your name and this address. (The picker offers only PDF, JPG and PNG; a file over 10 MB is refused with its own error.) |
| Back-office, Alerts | The bank's monitoring opens an alert when a payment trips a rule: $10,000.00 or more from another customer, or $2,000.00 or more to someone the client never paid before. (a paragraph above the list) | An alert opens on $10,000.00 or more from another customer, or $2,000.00 or more to a new payee. (one line in the list's toolbar) |

Kept, though long: the consent and confirmation checkboxes' sentences (they are what is agreed to) and the demo's one-line note on synthetic data (one line at its width).

### 2. CVC → CVV

The Card screen's row and line, the model's `Card.cvc` → `cvv` (its maker, the self-test through it) and the client's browser check. Nothing else said CVC.

### 3. Personal Information: fewer rows

Asked of each row: does the operator compare it with a document, or use it to decide?

- **Removed: Tax residence and Tax ID.** Neither is on the identity document or the proof of address; tax data is for reporting (CRS/FATCA), not identity. They stay in the application, the client's Check Your Details and the model.
- **Removed with them: the finding «Pays tax outside the country of residence».** Its row is gone, and paying tax elsewhere is not a reason to doubt an identity. The screen's self-test has a new case, «tax paid in another country» → no finding (26 cases); the browser check of Nino Sample now expects two amber rows and no Tax row.
- **Kept:** Document, Number, Expires (on the document; Expires decides), the names, gender and date of birth (compared with the document), Residence and Citizenship (against the proof and the document's country), Source of funds and Politically exposed (findings, and the alerts read them, 035).

### 4. Activity → History

Home's block is «History», as the screen behind See All (its heading id `history-title`; the browser checks follow).

### 5. Fewer applications in the demo

`SCENE` in `@neon/case/examples`, five of the twelve: NB-00000001 (clean), NB-00000002 (typed differs from the document), NB-00000005 (expired document), NB-00000008 (waiting for the client), NB-00000010 (Jonas Pavyzdys, verified, his account with the two alerts). The queue opens with three in review, waited longest first: 2, 5, 1. The back-office alone keeps «Data» with all twelve. The demo's check reads the three and counts six after the phone sends.

### 6. Limits as rows

Profile: «Per transfer $5,000.00», «Per day $10,000.00», «Left to send today …», «Card, per month $2,000.00».

### 7. A fixed screen

The client's `main` is the screen's height (`h-dvh`, 844 in the frame) and clips; only the content area scrolls; the bottom bar and the home indicator sit outside it, so the bar is always at the bottom, on a phone, in the frame and in the demo's iframe. Screens' own sticky actions stick inside the content area, as before. Found by the browser run: on a phone they had never stuck (the page scrolled, not the area), and now that they do they covered the field Tab moved to (the consent at 320, Tax ID, the postcode, a hub's Start at 375). `Screen` keeps the actions' height as the area's `scroll-padding-bottom` (a ResizeObserver, so an error line above the button counts), and a focused field scrolls above them. New browser checks: the page does not scroll, the bar's bottom is the screen's, Profile (longer than the screen) scrolls inside and its Log Out ends above the bar. Not checked: a real phone's keyboard (iOS keeps the layout viewport, so `dvh` does not jump when it opens).

### 8. One radius; glass

- **Tokens:** `surface.glass` (the card fill at 80 %: white in light, `neutral.900` in dark), `decor.line` (the background lines' 40 %, which were an inline opacity) and `blur.glass` 16 px (`--nb-blur-glass`, Tailwind `backdrop-blur-glass`; Tailwind's own blur sizes removed like its palette).
- **Checks:** text, secondary text, lime text and both money colours on glass over the page, over a line and over the full lime of the spark, all as if the blur did nothing (the worst case: a browser without `backdrop-filter`): 15 pairs × 2 themes. Three failed at first, all money: light credits 4.35 over a line and 3.77 over the spark, debits 4.44 and 4.31 over the spark. Fixed in the values, not the check: `money.positive` light `green.700` → `green.800`, `money.negative` light `red.700` → `red.800`, dark `red.400` → `red.300` (debits in red are only failed payments). «Glass vs page» is checked in dark; in light, white on near-white, the card shadow carries it, as for the card. Self-test: glass at 6 % and a blur off the grid are caught. 530 of 530.
- **Kit:** `Card variant="glass"`; the bank card takes `radius-block` (16 in L; the mockups' 3.1.1 draws 8, the owner's call).
- **Client:** every block on a screen is glass: the bank's cards, Home's status and alerts, History's days, the transaction's details, Add Money's details, Check Your Details' blocks and the camera switch (the last two were `outlined` and `filled`, now glass: one kind of block on the page). Blocks inside a sheet keep `outlined`: they sit on the sheet, not on the lines, and are smaller than it.
- New browser checks: the bank card and History share one radius, History blurs (`blur(16px)`) and its fill is not opaque.
- Watch: `backdrop-filter` over the moving lines re-blurs every frame; smooth in Chrome here, not measured on a phone.

### 9. Folder tabs

`FolderTabs` in the kit: links in a `nav` with `aria-current="page"` (each is a page with its own address), the chosen one on the card's fill joining the block below (a strip of the card's fill covers the hairline), the other on the panel fill behind; they start at the block's padding, so its corner stays round; a count beside a label with its words for a screen reader. The back-office's `SectionTabs` (shell) places them on every page at the same spot, 8 px under the bar, in S: on the queue and Alerts joined to the list's card; on a case and an alert joined to its header, now on the card's fill on both. At the right of the tabs stand the page's facts (above them when narrow): the queue's and Alerts' counts, a case's number, waiting time, document and e-mail, an alert's client, number and opening. The app bar keeps the product and the operator. The pages' headings stay for screen readers (`sr-only`) on the lists: the chosen tab names the page.

**My call, after the browser run:** the first version put the tabs in M with the page's padding above them and kept the case header as it was (the way back a button beside the name, the facts on a second row). The run found the cost: every Confirm of cases 3 and 9 and the documents of case 8 below the first screen at 1680 and 1920 (up to 58 px), against the promise of 015/017. So the tabs are the way back now (the Applications tab returns to the queue as it was left, as the button did; the Alerts tab to the list), the buttons «All Applications» and «All Alerts» beside the titles went, the facts moved to the tabs' row and the header is the title's one row. The page under the bar is 1 px taller than before 036, and case 3 at 1680 ends 5 px above the fold (it was 2). Not taken: the tabs inside the app bar's row (no height at all, but the owner asked for them out of the bar).

New browser checks (queue): the tabs in the page, not the bar; the chosen one touching its card with its fill; the same tabs on a case with Applications marked; Alerts opened from them; the Applications tab back to the queue as it was left (the demo's walk uses it too).

### 10. Generated faces

`Avatar seed` in the kit draws a face from the seed: FNV-1a of the id picks the background gradient and its direction, a head of four shapes and its colours (another of the three gradients than the background), seven kinds of hair, four of eyes, four mouths, glasses one time in four. Only the round actions' tokens (`tile.*`) and their ink (`tile.ink`, 4.5:1 on every pastel by the token checks). The client's `markOf(party)`: a named person their face; the nameless customer «•», shops their letters, a top-up «+». Used by every contact, recent and request row, the transaction rows and details, the Send and Request headers, Find Friends' row of faces, and the client's own face on Home and in Profile (seeded by the e-mail; before it is known, the initial). New browser checks: Sam Okafor has a face, Nightjar Coffee its letters, two people two faces. The playground shows the faces, the tabs and a glass block in all six panels.

### The browser run of items 1–10

One run of the changed apps and the kit's sheets (`pnpm check:browser client backoffice queue demo sheets`): the client 381 of 384, the application screen 1980 of 1985, the queue 67 of 67, the demo 31 of 31, the sheets written. What it found and what was done:

- **The client, 2:** the check of a blurred photo looked for «not sharp enough», which now starts the sentence: the check reads «Not sharp enough». The keyboard walk found fields under the now sticky actions at 320 and 375: fixed in `Screen` (item 7).
- **The application screen, 5:** Confirm and documents below the first screen at 1680 and 1920: the tabs redone (item 9).

## Built: item 11, the guided tour (first version, replaced: see «11, reshaped» below)

- **Kit:** `Coachmark` and `Tour` (`coachmark.tsx`). The card is a Base UI Popover anchored to the target's rectangle, not modal, taking no focus (`initialFocus` and `finalFocus` off), so the person keeps typing and pressing; the ring is a fixed outline in `brand.strong` that lets clicks through and breathes (motion tokens; none for reduced motion). A target is an element or a function that measures a rectangle (the demo measures inside the phone's frame: the frame's place plus the control's, at the frame's scale); it is measured every frame and, for a page that gets no frames, four times a second. With nothing to point at, the card waits hidden. `Tour` takes the steps as data (`{ id, n, title, why, target, done, next }`), reads the app's state five times a second and moves through every step already done to the first that waits; `next` branches. Its card: the title, one line why, «3 of 7», Skip tour; the closing card has Done.
- **The demo** (`apps/demo/src/tour.tsx`): 1 Send an application (Fill This Screen) → 2 It arrived: open it (the new row) → 3 Check each part (the first part not yet confirmed) → 4 Send the verdict (the bar) → 5 The bank opened: money arrives (Receive a Large Transfer) → 6 An alert: open it (the Alerts tab, then the row) → 7 Decide on the alert (what the bank knows) → That is the whole loop (Done). The state it reads: the phone's application (the store's one the scene did not start with), the address, whether the bar has a verdict, the newest review on the phone's account. Branches: a verdict that asks again goes to «The client answers» (the phone's Send Again, measured inside the frame), and back to 3 when the client sends; a rejection to «Rejected: the client is told» (Start Again). A last Confirm that verifies at once passes 4 by itself. Shown once, on the first visit (`nb-demo-tour` in localStorage, read safely: without storage it does not show by itself); «Tour» in the header starts it again from where the scene is (steps already done are passed).
- **The back-office alone** (`apps/backoffice/src/tour.tsx`): five steps from «Open an application» to Jonas Pavyzdys's alert, started from «Tour» in the prototype's strip, never by itself (its checks and a returning operator see the page as it is). The demo's back-office has none: the demo's tour covers it.
- **The copy:** every why is one line of at most 72 characters, two lines on the card; nothing the screen says already.

**Not taken:** a dark overlay with a hole (the person must press the target, and the phone is a frame the overlay could not reach into); «Next» buttons (the tour waits for the thing itself); auto-starting in the back-office alone.

## Checked, after both

`pnpm check` green: tokens 530 of 530 and the self-test (two new breaks caught), the application's 308, the bank's 123, the screen checks 26 cases. The browser run after the fixes and the tour (`client backoffice queue demo tour`): the client **387 of 387** (three new: the fixed screen, glass, faces), the queue **67 of 67**, the demo **32 of 32**, the tour 6 of 9 at first (the check: it looked for an enabled Fill This Screen, which Welcome disables; it took Base UI's `data-base-ui-inert` marker, which changes nothing, for an inert page; it read a ring while the alerts list was still arriving), then **18 of 18**; the application screen 1984 of 1985 twice, each time a timing of its check: once the skeleton read before the page had loaded, once the focus after a request read before it moved (as in 035). Both now wait for what they read; then **1985 of 1985**. The tour walked by hand as well, in the demo's dev server: every step at its moment, the ring on its target to the pixel.

Not checked: a real phone (the fixed screen with the keyboard, the blur's cost on a phone's GPU), Safari and Firefox, a screen reader on the tour.

## After the owner's look at the batch (2026-11-25)

### 12. The queue: the newest on top

The owner: «It's strange that new alerts come in at the top of their list and applications at the bottom of theirs. Let's make everything new come in at the top.» The queue's default order was «in review, waited longest first» (020), so the phone's application landed at the bottom while Alerts put the newest first.

**Done:** the queue's default is the newest first (the shortest wait first: «Waiting» ascending, `DEFAULT_QUERY`), like Alerts; Closed shows the newest decision first. **The trade-off:** a KYC team usually works first in, first out; that view is one press on «Waiting» (`?dir=descending`), and switching back to «Waiting» from the name sort gives the default again. The model's self-test states the new order (23 rules); the queue's browser check reads it and the one press for FIFO; the demo's reads the scene newest first, case 2 at the bottom.

### 11, reshaped: hints at moments, not a tour

The owner: «I meant the guided tour to appear at the right moment. You made it as steps, and that's wrong: not every screen needs a hint. And instead of a Skip button, better a "Got it" button. For example, you go through the app, get to having sent your documents, and a hint pops up explaining that now you need to approve the documents in the back-office to go on exploring the app.»

So the numbered tour of «Built: item 11» above is replaced:

- **Hints at moments** (kit: `Hints`, with `Coachmark` kept). A hint shows only when something happened and the next move is not obvious, above all where the story crosses between the phone and the back-office. No count, no Next, no sequence to follow. Each is a moment read from the store (`when`), shown while it holds, one at a time; it goes with «Got It» or when the moment passes (the person did the thing), and does not come back in that visit.
- **The six moments** (`apps/demo/src/hints.tsx`), each what and why in at most two short lines:
  1. sent on the phone → at the back-office's new row: «A new application. The client waits for this review. Open it and decide, to let them into the bank.»;
  2. the operator asks again → at the phone's Send Again: «Now it is the client's turn. The phone shows what to send again. Carry on there.»;
  3. verified → at Receive a Large Transfer: «The bank opened. Try the bank on the phone, or bring a large transfer to see the bank's monitoring.»;
  4. a large transfer arrives → at the Alerts tab, then the row: «Monitoring flagged it. A large payment from a stranger opened an alert. Open it.»;
  5. the source of funds asked → at the phone's Answer: «The client answers. The phone asks where the money came from. Answer there.»;
  6. the client answered → at the alert's decision: «The answer is in. The client's answer and document are here. Clear the alert or restrict the account.»
  Not a hint: the start (the demo's header and the phone's own Welcome say it), a case's parts and its verdict, the alert's screen before the answer: each says what to do.
- **«Hide Tips» / «Show Tips»** in the demo's header turns them all off or on, remembered (`nb-demo-tips`, read safely: without storage they show). Title Case, as every button (rules 5): «Got It», «Hide Tips».
- **The back-office alone has none now:** there is no hand-off without the phone, and its screens explain themselves; its strip's «Tour» and its five steps are gone.
- **The browser check** `tools/check/hints.mjs` (was `tour.mjs`) walks the whole story with real events: nothing at the start; each of the six at its moment, its ring on its target to the pixel (inside the phone through the frame's scale); «Got It» closes one for good; the request's hint goes by itself when the client sends again; «Hide Tips» stops them across a reload, «Show Tips» brings back the hint of the moment that holds. The demo's walk turns the tips off first.

**Checked:** `pnpm check` green (the queue's 23 rules with the new order); one browser run of what changed (`queue demo hints`), first time through: the queue **68 of 68**, the demo **32 of 32**, the hints **20 of 20**. The back-office's own screens did not change in this round (its strip and App are back to before the tour), so its check was not run again.

## After the owner's look at 8683a31 (2026-11-25)

### 13. «The documents' screen got worse: very cramped»

The owner's screenshot of the application screen in the demo: labels broken over two and three lines («Middle / name», «Name / on the / proof»), «Citizenship» running into its value, the decision squeezed.

**What it was:** not 036. The same build of 2b5923d (before 036), at the same width, is as cramped: the screen chose its columns by the window's width (`xl:` at 1280), and in the demo it is a window of about 1024 beside the phone inside a 1440 page, so it put two columns of 484 into it; at 1300 «Citizenship» and «Consent to biometric processing» ran into their values. The owner saw it now because they looked closely.

**Done:** the application's screen and the alert's lay themselves out by their own width (`@container/case`, `@container/alert`; the same thresholds, 40, 48, 80 and 87.5 rem), so in the demo's window the three checks stand one under another, each with its pictures beside its data, every label on one line. Alone in a browser the screen behaves as before (its width is the window's; in a browser that shows a scrollbar, a window of exactly 1280 now gets one column, 15 px short of two). The kit's ComparisonList keeps its label column no narrower than the label's longest word (`minmax(min-content, 2fr)`), so a label wraps between words and never runs into its value.

**Checks that would have caught it** (each caught the old build when tried on it at 1300): the demo's walk opens the case at 1300 and 1680 and finds no label on two lines and none into its value; the application screen's check finds no label into its value at every one of its six widths.

### 2, again. «Why did you make a button under the app instead of hints on the screen?»

Their screenshot: the ring around «Receive a Large Transfer» under the phone, no card. The card was there, below the window: its target was below the fold, and Base UI let the card follow its anchor out of sight. **Done:** the card stays in the window (`sticky`); the moment «verified» stands on the phone itself, and the next move is a button in the hint, «Receive a Large Transfer» («The bank opened. Try it on the phone, or receive a large transfer and watch monitoring.»). The control under the phone stays, for doing it again. A hint may carry its next move (`action` in the kit's `Hints`). The hints' check now also asks that every card it meets is wholly inside the window.

### 3. «After Restriction lifted, a second transfer: the back-office shows the old "Cleared. The alert is closed."»

The operator sat on the old alert's address; the new review for the same client opened elsewhere and nothing on that screen said so. **Done:** an alert's screen says at the top when the same client has a newer alert waiting for a decision: «A new alert for Alex Morgan · Large money in: $12,000.00 from … », with Open. The hint of the moment «an alert» belongs to each alert (`instance`: a moment may come again for something new and is then a hint of its own) and points wherever the operator is: the row on the list, this banner's Open on an older alert, else the Alerts tab. The hints' check walks it: Clear, a second transfer, the banner, the hint at Open, the new alert opened.

### 10, again. «I don't like that I have a picture from the start; contacts shouldn't all have one, it looks unnatural»

**Done:** the client starts with their initial on Home and in Profile; Profile has «Add Photo» → a sheet «Choose a Photo» with six generated faces (the same six for the same client), then «Change Photo» and «Remove Photo»; the choice lives in the app's memory, as the rest of the prototype. Contacts: half of the six named ones set a picture (`face` in the directory: Sam Okafor, Priya Raman, Lena Fischer); the rest show their initials. New client checks: no picture at first, six faces to choose, the choice on Home and in Profile, removed again; Mateo Lindqvist by his initials beside Sam's face.

### The browser run of this round

`pnpm check:browser hints demo client backoffice`: the hints **25 of 25**, the client **392 of 392**, the demo 33 of 34, the application screen 2052 of 2053 (66 new: no label into its value at every width). What it found:

- **The demo, 1:** at 1300 × 1200 the phone stands at full size and the back-office's window is 839 wide; there «Consent to biometric processing» wrapped between its words (into nothing). The label is now «Biometric consent»: shorter, and it says the same.
- **The application screen, 1:** «focus on the result» after a request sent by keys at 375, the timing seen in 035 and twice in this decision. Not the check this time: the screen moved the focus one frame after the press, and sometimes that frame came before React had drawn the bar's result, so the focus fell to the bar being replaced. The focus now moves in an effect after the decision is drawn.

## The owner's corrections after 8683a31 (2026-11-25)

Two answers of the round above were rejected; both are redone.

### 2, a third time. No «Receive a Large Transfer» anywhere

The owner: «there should be no such button at all; you must do everything through the app, and the hints must lead you through the app». Their choice of the way in: a contact pays a request.

**Done:**

- Gone: the phone's `PhoneControls.largeIn`, the control under the phone in the demo, «Receive a Large Transfer» in the client's prototype panel (its «Bank» row keeps the operator's answers, for the client alone), the hint's button. The kit's `Hints` still allows a hint's `action`; nothing uses it now.
- The second loop goes through the app: on the phone, Request → a contact → $5,000.00 → Request; the contact pays it 5 seconds later, as the prototype already did (`REQUEST_PAID_AFTER`); that credit trips «Large money in».
- **The rule's threshold is $5,000.00** (was $10,000.00; `RULES["large-in"]`), since a request is at most $5,000.00 (`perTransfer`): the rule's `explain`, the Alerts line («An alert opens on $5,000.00 or more from another customer, or $2,000.00 or more to a new payee.»), the self-test (a credit of $5,000.00 opens a review, $4,999.99 none, a top-up of $9,000.00 none: money from the client's own bank never counts). Jonas Pavyzdys's example credit, $12,345.67, is still over it.
- **Hints along it**, each closed by «Got It», none with a button of its own: verified → at the phone's Request, «Ask a contact for $5,000: when they pay, the bank checks large payments.»; the contact paid → the Alerts tab, then the row («A large payment from another customer opened an alert. Open it.»); asked → the phone's Answer; answered → the decision.

### 3, again. No banner «A new alert for …»: one review per account and rule, as a case

The owner: «the page you are on should update; it even has a history that should update».

**Done, in the model** (`monitoring.ts`, `account.ts`): a review is a case of one rule on one account. `transactions: string[]` (oldest first) replaces `transaction`; `last` is its newest payment's moment. A payment that trips a rule joins that rule's review if there is one (`joinReviews`), with a history entry `payment` (`reopened` when it was cleared); never two reviews for one account and rule.

- cleared (or lifted, which clears) → open again: the decision bar returns;
- open, asked, answered → keep their state, the payment joins;
- restricted → stays restricted, the restriction in force, and waits for the operator again (`restrictedWithNews`, counted by `needsDecision`): **Keep Restricted** (restrict again, a note) or Lift Restriction.

**On the screens:** the alert's screen has no banner; «What happened» lists every payment of the case, the newest first (amount, from, when, comment, transaction), with «Payments: 2, $10,000.00 in all»; the title shows the newest and «2 payments»; the history says «Another payment» or «Another payment: opened again» with the payment. All of it is read from the store, so the page the operator has open updates itself. The alerts' table has one row per case: its newest payment, «2 payments» under it, «When» the newest, ordered by it. The client is asked about the case's money: «Tell us where the $10,000.00 in 2 payments came from» when there are several (`caseAmount`).

**Self-test** (the bank's, 134 now): a second hit joins the open review (one review, both payments, the history «opened, payment»); a hit on a cleared one opens it again; while asked it stays asked; while restricted it stays restricted and waits, Keep Restricted ends the wait, restricting again without news is refused; two rules stay two reviews; Jonas's example has two alerts, one per rule, one payment each. A new break, «a second review for one rule», is caught.

### Checks of this round, short (the owner: no long runs)

`pnpm check` green. The demo built with `pnpm turbo run build --filter=@neon/demo --force` (turbo reuses the demo's build when only back-office or client sources change). Then only `tools/check/demo.mjs` and `tools/check/hints.mjs`, each walking the new path by real events: Request $5,000 from a contact, paid, the alert, ask, answer, decide (the demo: restrict, then lift; the hints: clear), a second paid request, the same alert page open again with both payments, the bar back, no banner, one row in Alerts with «2 payments». Results: the demo **43 of 43**, the hints **25 of 25**. On the way the demo's walk stopped twice, both times the check, not the app: the first visit to Request opens the sheet «Find Friends Faster», which the click on a contact only closed (the walk now presses Skip for Now); on the second request two toasts («Answer sent», «… paid your request») lay over the first contact (the walk now chooses a contact not under a toast). The toasts staying until closed and covering the list is worth the owner's look.

**Not run in this round:** `backoffice.mjs` (the application screen and the queue) and `client.mjs`. The alert's screen and the client's bank changed (the payments list, the table's row, «Keep Restricted», the asked text); the demo's walk covers them inside the demo only, not at the back-office's own widths or the client alone.

### Two more remarks the same day

- **«In an alert or an application I cannot get back to the list, only by the tab, which is not natural.»** Done: «← Applications» / «← Alerts» first in the item's header (`BackLink` in `shell.tsx`), also while the case loads; the queue's link keeps its filters and page.
- **«The phone bigger, as much of the screen as it can, Auto-fill still visible, for any screen.»** Done: the phone scales to the window's height minus its controls' measured height (was: never above 1, a fixed 120 px left under it), from half to 1.25 of its size, and never wider than a narrow window; the controls take its width. At 1680 × 1050 the phone and all its controls fill the height. A window under about 900 px tall keeps the phone at half size and the controls' bottom row below the fold.
- **The frozen card** (asked, not changed): freezing stops card payments (they are kept as failed), not transfers; Send and Request go on, as in real banks. The owner first wanted transfers blocked as well, with a way to ask support; my answer: a frozen card is the client's own switch (no one to appeal to), while the bank's restriction is where the client is stuck. The owner agreed («I like your proposal»). **Done:** the freeze texts say so («Card payments are declined until you unfreeze it. Transfers still work.»); and **Contact Support on a restriction**: the banner over Home has Contact Support → «Ask Us to Look Again» (why, up to 140 characters) → the model's `review-appeal` (once per operator decision), a history entry «The client asks for a review» with their words; the case waits for the operator again (Keep Restricted or Lift; the badge «Restricted, client asks for review»); the phone says «We have your request …». A demo hint «The client asks for a review» at the decision. The bank's self-test: 140 (says why, only on a restriction, once per decision, kept or lifted).
- **The phone, again.** The owner: the phone got smaller and the controls did not fit; only Fill This Screen must be in sight («I said Auto-fill by mistake»), Auto-fill and Jump to under it, not removed. Done: the scale keeps the phone and the Fill This Screen row in the window; the column sticks by its bottom when it is taller than the window, so Auto-fill and Jump to are reached by scrolling. At 1900 × 995 the phone is 355 px wide (it was about 270). Jump to's buttons wrap on a narrow screen.
- **No «Hide Tips».** The tips always show; `?tips=off` in the URL turns them off for the browser checks' own walk (the demo's).

Checks after these: `pnpm check`; the demo **45 of 45** (with Contact Support walked: the request in the history, Keep Restricted offered, the phone's «We have your request»), the hints **22 of 22** (the Hide/Show part removed). The walk now closes the phone's toasts on Home before a request: a toast closing under the pointer let the click through to Back.

### «After the approval the phone's steps do not change, and the hint shows on this screen»

The owner: the screen after sending («Nice Job!») kept its steps as they were sent while the back-office decided, and the «bank opened» hint stood over it, where there is nothing to do; it belongs after Go to Home, or on both screens with different words. Accepted my proposal («sounds great»):

- **The screen after sending follows the application** (`InReview` takes a `Verdict` read live from the store): in review — as before; verified — «You're Verified!», every step done («Documents checked»); asked again — «One More Step», «We need again: the face check …»; rejected — «We Could Not Verify You», the second step failed. Go to Home stays. The success mark stays the same picture for all four (a look for the owner: rejected under a tick).
- **A phone hint points at the next move on the screen the client is on:** still on that screen, at Go to Home with words of its own («Verified. The client's bank account is open. Go to Home on the phone to use it.»; asked: «The bank asks for a few things again. Go to Home on the phone to see what.»); on Home, at Request or Send Again as before. Two moments each (`verified-home` → `verified`, `asked-home` → `asked`).

Checks: `pnpm check`; the demo 45 of 45; the hints **26 of 26** (the screen changes on each decision, each hint first at Go to Home, then at its move).

### The full browser run at the end of the day (2026-11-25)

`pnpm check:browser`, everything, before a push: the application screen **2057 of 2057**, the queue **68 of 68**, the demo **45 of 45**, the hints **26 of 26**, the client **392 of 392** (run on its own after the full run printed no line for it; it passed first time).

`pnpm check` green; looked at in the dev server at 1680 × 1050. The browser checks were not run again.


## The owner's next remarks (2026-11-25, evening)

### The result mark, as a vector, in the outcome's colour

The owner: rebuild the big mark of the result screens; «the waves» around it should take the colour of the icon inside and move like waves; keep the confetti. The mockups' component («check_icon / big», 100 px) is a filled centre of 60 and two rings of 80 and 100 (#4D4D4D and #262626 over #111111, which read as white at about 24 % and 10 %).

**Done:** `ResultMark` in the kit, drawn as SVG from the mockups' sizes: the centre in the outcome's fill, two waves in the same colour at 24 % and 10 % (`result.*-wave-near/far`, six roles from new alpha primitives of lime, lavender and red; decorative, not checked). Success: lime with the mockups' check; asked again: lavender, the action's colour, with the «again» arrow; rejected: red with a cross. The waves swell and settle, the outer a beat later; asked again slower; rejected still (nothing to celebrate). The old picture (`success-check.svg`) and the brand-coloured ripples are gone; the confetti stays as it was (it was already a vector).

### Toasts that never left

Base UI pauses a toast's timer while its window has no focus; the demo's phone is a frame that rarely has it, so «… paid your request» stayed and covered the contacts. **Done:** our own five-second timer, waiting only while the pointer is over the toasts or the focus is in them; an error still stays until closed.

### Smaller

- **Asked again, the action is a button:** Rescan, Redo Face Check and Edit of an asked block are block buttons under the block, primary while they wait, secondary once redone (were links in the block's corner).
- **Copy is an icon right after the number** (account and routing numbers), turning into a check for two seconds; `CopyIcon` added to the kit's set.
- **The picture in Profile:** the avatar is the button, with a camera badge at its corner (`AvatarButton` in the kit, `CameraIcon`), as most apps do; the «Add Photo» button that covered the name and e-mail is gone.
- «On Home» → «On the Home screen» in the result screen's notes.
- **Link Phone** in Profile is a block button under the card's text (was a small tonal one in its corner, read as a tag).

### Contact Support for a rejected application

The owner: a client who was not verified is told to contact support, and nothing lets them. Chosen from three options (the others: Start Again, or only the texts): **as for the bank's alerts.**

- **Model** (`transitions.ts`): `appeal` by the client, once, right after a rejection (`mayAppeal`), at most 280 characters; then `reopen` (→ In review, the three checks again) or `keep-rejected` (an internal note; final, no second request) by the operator, only while a request waits (`appealWaiting`). The self-test: the table with three new rows, and nine rules of the flow (342 checks).
- **Phone:** the status card of a rejection says «If you think this is a mistake, ask us to look again» with Contact Support → «Ask Us to Look Again» (the same screen as for a restricted account, now one component) → «We have your request and will answer here within a working day»; kept: «We looked at your application again. The decision stands.»
- **Back-office:** a case with a waiting request is in the queue's «In review» with the badge «Asks for review»; its history shows the client's words; the decision bar has them, an internal note, **Keep Rejected** (needs the note) and **Reopen**. A demo hint «The client asks for a review» at the case's row.
- Walked by hand in the demo: reject → Contact Support → the row → Reopen (in review, three checks open, the phone «In review»); and reject → request → keep (the phone's «The decision stands», the case closed).

Checks: `pnpm check` (the case 342, the bank 140, tokens 530); browser: the queue 68 of 68, the client 392 of 392, the demo 45 of 45, the hints 26 of 26. The appeal of a rejected application is walked by hand, not yet by a browser check.

### Deployed, and three more from my list (2026-11-25)

The demo, the back-office and the client are live on Vercel (`neon-bank-demo`, `neon-bank-backoffice`, `neon-bank-client`, `.vercel.app`, noindex), each push to `main` deploying all three; the README links them. The first CI run failed in setup (`actions/setup-node@v5` calls pnpm for its own cache before Corepack is on: `package-manager-cache: false`); the second passed everything on Linux, the browser checks included, so they are now a gate (025).

From the list of UI points I keep for the owner, the three they took:

- **The small tonal buttons read as tags:** Show / Hide Details and Change Limit (was «Change») are the card's block buttons under their content (secondary); See All is a link in History's head, with its chevron; Cancel of a request is a small secondary button beside Pay.
- **The queue's «Waiting» for a rejection the client asked to look at again** counts from the request, not the day of the rejection; after Reopen the wait starts at the reopening.
- **The client alone** has Reopen and Keep Rejected in the prototype panel's «Operator answers» while a request waits, so the path works without the demo.

Left on the list: a slow breath for the rejected mark's waves (the owner to decide).

## After the owner's look at the buttons (2026-11-30)

### The small buttons back, told apart from tags

The owner: the block buttons look right only for Change Limit; bring the small ones back. Why they read as tags was in the tokens, not the size: the tonal button used `tag.fill` and `tag.on-fill`, the same grey fill, the same ink and the same pill as `Badge` «tag». Two components drawing one role pair look like one component.

**Done:**

- **Two roles of its own** in the palette: `action.tonal`, the fill a step lighter than the tag's (light `neutral.75`, dark `neutral.800`; the tag is `neutral.100` / `neutral.850`), and `action.on-tonal`, the text in the action's colour (light `lavender.800`, dark `lavender.300`). The button reads them through `button.tonal.bg` / `button.tonal.fg`; the tag stays a grey label.
- **Why lavender.300 in dark, not the primary fill's lavender.200:** the pale step is 18 ΔE from the tag's white text, under the 20 that the field edges use for «clearly different at a glance». One step richer it is 21.9 (light: 26.2). **Why lavender.800 in light:** the action's light step (lavender.400) is too pale for text on grey; 800 gives 7.3:1 and still holds 4.5 under hover and pressed.
- **Checks in the build:** the text on the tonal fill at rest, hover and pressed (≥ 4.5:1, both themes); the fill against the card (and against a glass block, dark); the tonal text against the tag's text by perceived colour (ΔE2000 ≥ 20). The fills differ by 1.06 (light) and 1.16 (dark): the hue of the ink carries the difference, not the grey.
- **Back to small tonal buttons** (as before `9a70540`): Show / Hide Details in the head of Card details, See All with its chevron in History's head, Cancel beside Pay in a request's row.
- **Change Limit stays the block button under its block** (secondary): it opens an editing sheet, a step of its own, not a quick toggle in the head.
- Link Phone in Profile stays a block button (changed earlier and not asked about).
- The client's browser check reads See All's computed colours: in the small density, the tonal token's text, neither the tag's text nor the tag's fill.

### The demo's phone larger by the header's height

The owner: the phone can be as much larger as the page's header is tall. The scale took the window's height minus everything above the phone (the header and the scroll), so it was sized for the unscrolled page. **Done:** it is sized from the column's sticky top (16 px), as if the header were already scrolled away: scrolled, the column stands 16 px from the top, and the phone with Fill This Screen fills the window. Unscrolled, the header pushes them down and Fill This Screen is below the fold until the first scroll.

- The column now sticks at 16 px whenever the phone and Fill This Screen fit (was: by its bottom whenever the column was taller than the window, which slid the top of the phone off the screen while the back-office scrolled). Auto-fill and Jump to come into sight at the end of the page, where the column leaves with its side. A window too short even for the half-size phone keeps the bottom stick.
- Measured, scrolled past the header: 1440 × 900, the phone 291 → 371 px wide, Fill This Screen ends at 884 of 900; 1920 × 1080, 395 → 454 px, at 1064 of 1080.
- The hints measure the phone's frame each time (its place and scale), so they follow. The hints' walk takes a window size (`HINTS_SIZE`) and passed at 1440 × 900 and 1920 × 1080, 26 of 26 each.

### The back-office no longer throws the page after a decision

The owner, on a phone: after Confirm the page jumped up by hundreds of pixels. Two causes, both on the decision that closes the case (the third approval, or the bar's request or rejection):

- **Every card loses its decision at once** (four rows each), so all that stood above the card pressed got shorter and the card moved up under the finger; the pressed button was gone and the focus fell to the page.
- **The focus then went to the bar's status with a plain `focus()`.** The bar is sticky at the bottom; focusing it scrolls the page to it.

**Done:**

- Before the decision is applied, the card it came from (for the bar's send: the first card in sight) notes where its top stands; once the closed case is drawn (a layout effect, before the paint), the page is scrolled by however far that card moved, so its head stays under the eye. If the card, shorter now, would end above the window, its head goes to the top instead. Where the page has become too short to scroll that far, it ends where the browser can put it; nothing jumps up.
- **Focus without scrolling** (`preventScroll`): after a card's decision on that card's title (its badge says what happened; the bar's live region says it aloud); after the bar's send on the bar's status, as before; after a send that failed, on Try Again (the pressed button may have been replaced).
- **The alert's screen** likewise: the card in sight stays; after Clear or Ask the focus is on the bar's line that says what happens now; after Restrict on the note that Lift needs; after a failure on Try Again. The same component runs inside the demo, so the demo has it too.
- A browser check, at 375 × 812 and 1440 × 900, by real presses: the closing Confirm in the middle card (its head within 2 px, the focus on its title, never the page), the bar's request (the card in sight within 2 px, the focus on the result), a failed send and Try Again (the focus on Try Again, the page in place; after it, the card never moves up), an alert's Ask, Restrict and Lift (the page in place, the focus where said).

### Five more on the client (2026-11-30)

From the owner's walk through the live client at about 390 wide:

- **A skeleton while a part loads.** The bank and the verification load apart from the first screens (031); on a first visit straight to the bank, Home or Card was an empty page for about a second, only the background lines. Suspense now shows the coming screen in the kit's Skeleton, laid out with the Screen's own bar and padding: Home's greeting, card, three actions and History; a tab's title over the card or over blocks; anything else a title and two blocks (`screen-skeleton.tsx`, eager, so it never waits itself). Read once as «Loading…».
- **A request's note readable.** «Asks you · Your…» and «Requested · …» were cut: the amount and Pay / Cancel stood side by side and took the width. The amount now stands over its button, and the row's detail may take two lines (`detailLines` on the kit's `ListRow`; a note is up to 140 characters, so not unlimited).
- **No year on this year's dates.** «28 Nov» for the current year, «28 Nov 2025» for another, from the client's one formatter (`dayLabel`, `whenLong`): History, Home's rows, a payment's details, «Last transfer» in Send. The back-office keeps its full dates (`22/11/2026, 12:00 UTC`): an operator's record names its year. Spending's «Spent in November 2026» is a month title, not from this formatter: left for the owner.
- **The card's eye.** It hides every amount in the app, yet it was a pale 20 px glyph. Now a 44 px target round a 32 px chip in the card's chip grey with the card's ink (a new rule: the ink on the chip at least 3:1, it is 14:1), labelled «Hide amounts» / «Show amounts».
- **The lines stay in the content.** They ran through «9:41» and seemed to go on under the tabs. They are now clipped to the content (under the status bar and above the bottom bar and the home indicator, wherever these are drawn) with a 24 px fade at both edges; the drawing keeps the phone's coordinates.
- The client's browser check: the eye's size and name, no current year in History, a request's note not cut on one line, the lines above the bottom bar.

### Ten from my pass of Spending, Profile and Send (2026-11-30, the owner took all)

- **Spending's title by the dates' rule:** «Spent in November» this year, «Spent in December 2025» another.
- **A small kind never reads as none:** «<1%» where the share rounds to zero, and the bar keeps a sliver (2 %) whenever there is money in it; the bar's name says «less than 1%».
- **Profile's camera badge** sits at the circle's edge, smaller (20 px, the icon 14), clear of the initials (it covered the M of «AM»).
- **The routing number grouped** like the account number, in threes as American banks print it («994 627 280»); copy still gives the bare digits.
- **«Account holder»** for «Name» in the account details: the name a transfer must carry, not a repeat of the profile's.
- **Copy icons have a 44 px target** (the icon stays 20 px; negative margins keep the row's height).
- **A customer known only by a card** has a card glyph in their round mark (the kit's `Avatar` takes `card`), not a lone «•».
- **Recents in Send say what was last sent and when** («Last sent $25.00 · Today»), never money received: the green «+$12,345.67» read as «you got this» in a list to send to. Someone who only paid the client shows their phone (or the card ending).
- **A long name takes two lines** in the recipients' lists and on the amount and request screens (`titleLines` on `ListRow`), so «Alexandria Montgomery-Vasquez de la Cruz» reads in full.
- **Nothing runs under «9:41»:** the status bar has the page's fill, and the content fades in over 12 px under it as it scrolls (the lines were already clipped).
- The client's browser check: the title without the year and no «0%» or empty bar; the badge clear of the initials; the routing number in threes, «Account holder», each copy icon 44 px; Recents with «Last sent» and no «+$», the card glyph, the long name not cut.

## Five from the owner's walk through the live demo (2026-11-30)

### Large money in from $2,000.00

The rule opened at $5,000.00, which is exactly one transfer's limit (`LIMITS.perTransfer`): only the largest payment the app allows could trip it. **Done:** from $2,000.00, as the new-payee rule. The rule's words are made from its threshold (`RULES.explain`), and so is the line over the Alerts table; the demo's hint asks for «$2,000 or more». The self-test holds every threshold under one transfer's limit and the words to the number. The examples cross nothing new (their credits are $12,345.67 and $65.00). The demo's and the hints' walks request $2,000.00.

### Change Phone in Profile

The Phone block had no action once a phone was linked. **Done:** **Change Phone**, a secondary block button under the block (primary Link Phone while nothing is linked, as an asked block's button turns secondary once redone). It runs the same three screens as inside Send (`LinkPhone`, `PhoneCode` in `send.tsx`, through `PhoneLinking`), worded for a change: «Change Your Phone», «Linked now: …», the field «New phone number»; the number linked now is refused («This is the number linked now.»); it ends on «Phone Number Changed» and Done back to Profile. The block shows the number as a value, as the account's numbers above it, with its sentence under it. Fill This Screen gives another test number there (555-01xx, the fictional range). The client's browser check walks it.

### The card's details on the card

The owner, showing another bank's card screen (the number in a frame with a copy icon, the expiry, a CVV button): no block of Card details. **Done** in the kit's `BankCard`, with `details` (the Card tab only):

- the full number, grouped, in a frame of the chip's grey (`card-face.chip`; the number on it is checked at 4.5:1, it is 14:1), the copy icon at its end with a 44 px target, a check for two seconds, the bare digits copied (as the account number in Profile);
- under it the expiry («EX 10/30», read as «Expires») and **CVV** at the right, a 32 px pill in a 44 px target as the eye: pressed, it asks the prototype's server (Error and No response as before), shows the code in the pill and hides it after the same 30 seconds or on a second press;
- the balance and the eye under them; the eye hides amounts, never the number. Home keeps its card: the last four, the balance, the expiry.

The block «Card details» with Show / Hide Details is gone; the Card tab starts with the card and Freeze card. The client's browser check reads the number, the expiry, both targets, Copy's check and the CVV on the card, and the eye leaving the number.

### Glass that blurs

The owner: the blur is hardly seen, the blocks read as opaque. **The cause was not the strength:** the fade under the status bar (`c164322`) was a `mask-image` on the scroll area, and a mask makes its element the *backdrop root* of everything inside: the glass blocks' `backdrop-filter` saw only the scroll area's own content, never the lines behind it, so the lines showed through the 80 % fill sharp, as through tinted plastic.

**Done:**

- The fade is now a strip of the page's fill over the content's top 12 px (`bg-linear-to-b from-surface-page`), the same look, no mask on the scroll area; nothing between a block and the lines starts a backdrop root. The client's browser check walks the block's ancestors for a mask, a filter, opacity, a clip, a blend or another backdrop (it caught the old mask when it was put back by hand).
- `blur.glass` 16 → 64 px, as asked; the dark fill 5 % darker (`alpha.glass-dark-80`: the card's grey at 0.95 of its lightness, 80 %). Light keeps white at 80 %: a darker block would sink below its near-white page.
- Contrast on glass, dark, as if the blur did nothing (over the page, over a line, over the lime spark): every text and money colour passes, the lowest 5.76:1 (negative money over the spark), secondary 5.83:1; tokens 545 of 545.
- Safari: Tailwind writes `-webkit-backdrop-filter` beside `backdrop-filter` (read in the served CSS).
- Seen in the preview: a line now runs to a block's edge and dissolves under it into a faint glow, instead of crossing it sharp. At 64 px a 1 px line at 40 % leaves almost nothing inside the block; if the owner wants streaks to stay visible inside, the lever is the fill's opacity, not more blur.

### The back-office no longer throws the demo to the phone

Opening an alert or an application in the demo jumped the page up to the phone: `navigate()` called `window.scrollTo(0, 0)`, and in the demo the back-office is drawn in the page's own document (only the phone is a frame), so the whole demo scrolled. **Done:** a new page opens at the back-office's top, its first element (the prototype strip, `data-backoffice-top`), and only when that top is above the window; when it is in sight nothing moves. Alone, the back-office's top is the page's, so a new page opens at the top as before. Back and Forward (`popstate`) do the same, and the browser's own scroll restoring is off (`scrollRestoration = "manual"`): it would put the demo where the last page had left it. Measured in the preview: in the demo, the case opened with the page in place (the top in sight), and from 520 px below it the case, Back and Forward each put it at the window's top; the back-office alone, at 0 after a case and after Back. The demo's walk checks the first case it opens.

### No list of the card's payments on the Card tab

The owner asked what «Card payments» on the Card tab was for, and noted that nothing in the flow makes a card payment: a card payment is the shop's request, and only the example month (Jump to: Bank) holds any. From sign-up the block always said «No card payments yet», and a button in the prototype to play a shop was more than the tab is worth. **Done:** the block is gone; the tab is the card, Freeze card and the monthly limit. Card payments stay in the model and in History (its Card filter) and Spending, where the example month shows them; decision 028's list of the tab no longer has them.

### A picture opened in the viewer stands still

The owner: an opened picture jumped, a horizontal scrollbar coming and going. **The cause:** at 100 % the viewer's spacer was exactly the frame's measured size inside a frame that could scroll; half a pixel of rounding showed a scrollbar, the scrollbar narrowed the frame, the measured frame shrank the spacer, the scrollbar went, and round again. **Done** in the kit's `Viewer`: at 100 % the frame does not scroll at all and the spacer simply fills it, the picture fitted to it; a scrollbar appears only once the picture is zoomed (150 % and up, where the spacer is larger than the frame either way). The back-office's browser check now also reads the scrollbar's width at 100 %, several times over: none.
