# 009 — Identity verification in the client app

**Date:** 2026-11-22 · **Status:** accepted (slice 2 of the KYC flow)

## Question

What the verification part of the client flow contains, in which order, compared with the mockups (KYC, screens 2.1–2.15) and the UX audit; what the prototype does where a real app would use the camera and a server.

## Decision

The mockups' structure is kept — two overview screens with task cards («Let's continue!» for the document and the face, «Personal data» for details and address), the forms with floating labels, success screens in between — and the audit's missing steps are put inside it, not around it.

```
Account Created → Verify Your Identity ─┬─ Identity Document: Choose Your Document → Camera Access (once) → Scan → Check the Photo → [back side]
                                        └─ Face Check: Before the Face Check (consent) → Face Check
                → Congratulations (documents received) → Personal Data ─┬─ Personal Information → Background Information
                                                                        └─ Current Residence Address
                → Check Your Details → Nice Job! (in review) → Home
«Later» on both overview screens → Home (not verified, Continue Verification keeps what was given)
```

| Screen | From the mockup | Mine (UX audit) |
|---|---|---|
| Verify Your Identity (2.1.1, 2.5.1, 2.7.1) | two task cards, «Scan» → lime edge and «Retake» when done; Continue once both are done | «Skip» becomes «Later» and leads to a home that says what is limited |
| Choose Your Document | — | issuing country, then the type; ID card only where the country issues one; one or two sides by type |
| Camera Access (2.2.1, 2.3.2) | a card with a switch; a dialog on how to allow access | the dialog only when access is refused; why the camera is needed |
| Scan (2.4.1) | dimmed camera, the frame turns lime on the document, an instruction, a shutter | one side at a time, «Side 1 of 2»; a drawn specimen instead of a real-looking ID card |
| Check the Photo | — | the shot and three checks (corners, sharpness, glare); a failed check says what to fix and offers only Retake |
| Before the Face Check | — | what is taken, why, how long it is kept; explicit consent to biometric processing |
| Face Check (2.6.1, 2.6.2) | oval frame, one instruction at a time, «Face not recognised» | step counter; Try Again; a drawn face instead of a stock photo |
| Personal Data (2.9.1, 2.12.1, 2.14.1) | two task cards, «Add» → «Edit» when done | — |
| Personal Information (2.10.x) | name, middle name «if applicable», last name, gender, date of birth | prefilled from the document; date typed DD/MM/YYYY, 18 or older; Latin letters |
| Background Information (2.11.1) | residence, passport country, PEP, «information is true» | citizenship prefilled from a passport or ID card; tax residence and Tax ID; source of funds; PEP explained; «true» moves to the summary |
| Current Residence Address (2.13.x) | Latin only, two lines, town, region, postcode, «Utility bill +» | optional fields say so; country from Background; which proofs count, how recent, which files, size |
| Check Your Details | — | every block with Edit; edits return here; one «true and complete» confirmation; Submit |
| Nice Job! (2.15.1) | success screen | what happens next as three steps; Go to Home |

**Kit additions:** Select (a field with a floating label and a list), Switch (the mockups' toggle), ChoiceGroup / ChoiceCard (option cards on Base UI Radio), TaskCard (the overview cards), Dialog, FileInput (the attachment row). Tokens: `control.thumb`, `switch.*`, `choice.border-checked`, `overlay`, `popover.bg`. The switch thumb is white on lime as in the mockups; the two weigh the same, so they are checked by colour difference (ΔE2000), not contrast.

**Prototype:** there is no camera and no server. The «Server answers» switch decides every outcome: camera allowed or refused, photo sharp or blurry, face recognised or not, details sent or not, and No response everywhere. A «Jump to» row (Welcome · Verification · Personal Data · Summary) opens a part with the earlier parts filled in with the invented Alex Morgan. The scanner reads the same invented person every time.

**Rules found by the check of 2026-11-22:**

- A document being chosen or scanned is a draft. It replaces the scanned one only when its last photo is accepted; Submit also requires a scanned document and a face check.
- Back from the first verification screen keeps what was given and leads to where verification was entered from (Account created, or Home after Log in).
- A new screen starts at its top with focus on its title; a failed Next or Done focuses the first error.
- The switch sets the next answer: it never changes a result already on screen.
- Date of birth has no `bday` autofill: browsers give 1994-03-14 and the DD/MM/YYYY mask would garble it.

**Different from the mockups on purpose:** Next and Done stay enabled and show what is missing (2026-11-22); drawn document and face instead of photos; no illustration of iOS settings in the camera dialog.

*2026-12-04, Face Check:* the screen left a third of its height empty under the status. The oval is larger (280 × 380, was 244 × 332) and stands in the middle of the free height; the status sits low, above the footer, at one height for every state, with a hint while the face is being centred («Hold your phone at eye level, in good light») and a lime progress bar of the four moves under it (full while checking; gone when the check fails and Try Again takes its place).

*2026-12-04, necks:* the long-haired look had no neck on the document and in the face frames (the hair was drawn over it), the face check's drawing had none at all, and the others' necks were long. Every drawn person now has the same short neck; long hair falls behind the neck and the shoulders.

*Amended by [decision 012](012-motion-scanner-prototype-tools.md): the scanner shows the mockup's photo with a specimen card and takes the photo itself; task cards are clickable whole; autofill and the prototype panel.*

## Not taken and why

- **A real camera (getUserMedia):** permission prompts in a portfolio demo, and real faces and documents on screen; the drawn specimen shows the flow without either.
- **Date of birth as three selects or a native date picker:** a picker for a birth date is many taps back through decades; typing eight digits with the slashes added is faster, and the value comes from the document anyway.
- **A step bar across the whole flow:** the mockups have none; the two overview screens already show what is done and what is left.
- **Country lists with every country:** twenty supported countries are enough for the prototype; a real list would come from the server, with unsupported countries explained.

## Cost

A dozen screens and six kit components; the flow state lives in the app's memory and is lost on reload (Jump to rebuilds it). The back-office (stage 2) will read what this flow produces.

## Open

- Real decisions after review (approved, more documents needed, rejected) arrive with the back-office: the client shows only «In review» for now.
- Unsupported countries and expired documents: not modelled.
