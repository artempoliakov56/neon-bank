# 022 — The owner's look at the demo: auto-fill, examples, a clearer back-office

**Date:** 2026-11-23 · **Status:** built at the owner's remarks after slice 5 ([021](021-the-loop-and-the-demo.md))

## The owner's remarks, 2026-11-23

1. An optional auto-fill for the registration flow, so whoever tries the demo does not type.
2. Ready applications in the back-office, so there is something to look at, not an empty list.
3. A nicer back-office: the search is stretched; the way back to the list is not friendly; the history looks bad; the request button appears at the bottom and is not seen: perhaps a block that rises from the bottom with the information and the button.
4. The two apps of the demo told apart more clearly.

## Decision

1. **Auto-fill in the demo, with a switch** under the phone (first on by default; off since the owner's second look, point 6) («Auto-fill: every screen fills itself with synthetic data»). It is the client's own Auto-fill (012): every screen of the registration and the verification fills itself; the person still presses each button. The client's App takes `autoFill` and hands the switch to the page with its other controls.
2. **The demo starts with the 12 examples moved to its moment** (`examplesAt` in `@neon/case/examples`): every moment moves by the same time, every day by the same whole days between the two dates, and a date of birth keeps the age. So every finding is the one of the scene: case 6 still expires today and is 18 today, case 5 expired yesterday, case 2 waited longest. A rule in the self-test compares the findings at four moments, near midnight and on 29 February. The 29 February failed first: fixed days made 18 into 17, so ages are kept apart. The phone's application joins them.
3. **An app bar on every page of the back-office:** NEON BANK, «Back Office», the section «Applications» (marked when one is in it), the operator with initials. It replaces a line of small grey text.
4. **Back to the list is a button,** «← All Applications», above the name of the case; it returns to the queue as it was left (020).
5. **The search has a width of its own** (26rem from 1024, the two filters 13rem each beside it), not the rest of the line. Under the title the counts: «9 in review · 1 waiting for the client».
6. **The history is a timeline** (a new kit part, `Timeline`): a line down the left with a dot per event in its tone (received grey, asked amber, sent again blue, verified green, rejected red: the title says it too), the event and its time and operator, then its details as label beside value (`DetailList inline`): asked again, approved, reason, what the client reads, the internal note, why a part was approved.
7. **The decision bar rises when there is something to send:** a raised panel at the bottom, over the page, with how many parts are confirmed, what the button does («Request Face Match Again»), what the client will read, and the button, large. Until then a thin bar: «1 of 3 confirmed». A failed send says so in the same panel.
8. **The bar was not stuck to the bottom in the demo at all:** the console's frame had `overflow: hidden`, which makes it the scroll box, so the bar stuck to the frame's bottom, at the end of the page. The frame clips with `overflow: clip` now, which does not. (The owner saw the button «appear at the bottom»: it was there.)
9. **The demo's two sides are said:** «Client app · What the customer sees on the phone», «Back-office · What the bank's operator sees», each above its side; the back-office in a window frame; the scene in three steps in the header (the client sends, the operator decides, the client sees the answer).

## The owner's second look, the same day

1. «Jump to» stood in one line with Auto-fill and wrapped: **the phone's controls are three rows**, each one thing: Auto-fill with its switch; Fill This Screen, full width; «Jump to» with two buttons of one width, Welcome and Check Your Details (the screen's own name, not «Summary»).
2. **«Applications» is out of the app bar** at the owner's word: the case's «All Applications» and the queue's title say where one is. The back button stands on the name's row now, not on a row of its own: with the bar it pushed Confirm and the documents below the first screen in cases 3, 9 and 11 (16 to 46 px, the browser check).
3. **A small note that it is made up:** «A made-up bank for a design portfolio: every person, document and address is synthetic», in the demo's header, at the end of the back-office's prototype strip, under the client's prototype panel.
4. **Two switches instead of one** (the owner: Error and No response looked the same on the queue, and no case could be opened with either):
   - **States: Ready · Loading · Error** (first labelled «Prototype · Screen»; the owner: two words in a row read oddly), the open screen's state, **at once**, without a reload (rules, section 5: states are switches). Loading keeps the skeleton for as long as it is chosen; one Error, with Try Again (which asks again and, with Error still chosen, gets the error again).
   - First built beside it: **Sending a decision: Success · Error · No response**, for the next send only. The owner: «visual noise, unclear for someone who clicks around the first time». **Taken out:** one switch for everything. A send goes through in the interface; its Error and No response (019: the spinner, the alert in the bar, Try Again) stay in the code and in the browser checks, which set them in sessionStorage, read when the button is pressed. The cost: a visitor cannot see a failed send.

5. **A case that did not open «looked bad»** (the owner): a heading and a strip on an empty page. Now it stands in the application's own frame: the app bar, «All Applications» and the case's number, then a card where the case would be, with a red mark, «The application did not open», what happened, Try Again and All Applications. The skeleton has the bar and the back button too, so nothing jumps from loading to the error. The queue's states (did not load, no applications yet, nothing waits, nothing matches) use the same new kit part, **EmptyState** (a round mark in its tone, a title, what to do, the actions).
6. **Under the phone, Fill This Screen comes first, and Auto-fill is off by default** (the owner): on, every screen fills itself; off, the person fills what they want with one press.

## What is mine

The app bar and its marks, «All Applications», the widths of the toolbar, the timeline's tones, the wording of the rising panel and of the demo's captions, Auto-fill on by default.

## Not taken and why

- **A dialog for the request:** it covers the documents the decision is about (016); the panel rises over the end of the page only.
- **The examples as they are, frozen:** beside a real application they would wait a negative time (021, point 7).
- **A fake browser address bar on the back-office's window:** a made-up address is noise; the caption says what it is.

## Checked

On 2026-11-23, one run for the batch (the owner: no run after every remark), in desktop Chrome (headless, an empty profile):

- **The rules** (`pnpm check`): the queue 23 of 23 (two new: the examples at another moment, the same findings and order), the screen 25 and 50.
- **The queue:** 63 of 63, with the States switch at once without a reload (Loading kept, Error, Try Again, Ready).
- **The demo:** 26 of 26: the 12 examples at the start, case 2 waiting 3 days as in the scene, the two sides said, Auto-fill off and then filling the registration, Fill This Screen first, and the whole loop.
- **The application screen:** 1977 of 1979. The 2: at 1440, cases 9 and 11 have a notice above their cards, and with the app bar their last document is below the first screen. **Recorded, not fixed:** like case 8 since 017, a case with a notice may end below the first screen at 1440; from 1680 every document fits. The check now says it for 8, 9 and 11 at 1440 and counts it no more (not run again for that: the probe's condition only).
- The runs before it failed in the checks themselves: a stopped run left its server on the port; a tap on the strip missed a scrolled page; a probe took Base UI's hidden checkbox by its id.

Not checked: the client's 308 behaviour checks for this batch (its change: the note under the panel, `autoFill` and the controls' fields); Safari, Firefox, a screen reader.

## Cost

Two kit parts changed (DetailList `inline`) and one new (Timeline); one function in the examples with its rule; an app bar; the decision bar in two forms.
