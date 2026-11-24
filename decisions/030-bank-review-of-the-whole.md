# 030 — The bank looked at as a whole

**Date:** 2026-11-24 · **Status:** built. The owner, leaving: «think the UX through yourself, as logical and convenient as possible; look at the whole picture».

## What a client meets, walked end to end

Verified → an empty account → money in → send → the card → the history, and back from every place. Where the path broke or said something it did not keep:

| Found | Fixed |
|---|---|
| Send with $0.00: the client types an amount and only then hears there is nothing to send | Send Money says «Your balance is $0.00» before any typing, with Add Money in the alert; the «You can send up to» hint is gone when that is $0.00 |
| The empty Activity says «Add money…» and offers no button (the empty History did) | Add Money in it, once the account is open |
| A transfer's details are a dead end: to pay Priya again, back to Home, Send, search | «Send Money to Priya Raman» under any transfer with a person; it opens the amount for them, and Back from there returns Home |
| A customer who shares no name showed their e-mail on Send Money | «Card ending 4821» instead |
| «We found 6 friends» above a list where they may be under Favorites or Recents, not under Contacts | «6 of your contacts use NEON BANK. They are in your list now» |
| The card's number twice once shown: on the card and in the list | The card shows it; the list keeps the expiry and the CVC |

## Checked

The final browser run of the bank, before these fixes: the demo 26 of 26; the client 343 of 345, both misses the checks' own timing (one waited for «CVC», which the hidden state also says; one read the search before it redrew), fixed in the checks. After the fixes, the client's bank checks alone (`node tools/check/client.mjs bank`): 41 of 42, the miss again the check (it counted the star's button as a row); fixed, Send's test then 9 of 9. Not run again in full: the full run before these fixes is the baseline, and the fixes touch only bank screens.

## Open

- Requesting money; notifications; hiding the balance. (A swipe down on a sheet: built, 031.)
