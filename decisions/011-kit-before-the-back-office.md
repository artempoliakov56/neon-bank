# 011 — The kit made ready for the back-office

**Date:** 2026-11-22 · **Status:** accepted (the owner: fix the shared layer before the back-office, screens after)

## Question

The client had parts drawn in screens against our own rule, and the kit had only been looked at at rest and as a touch app. What must be true of it before a second app, light, dense and driven by a mouse, is built on it?

## Decision

1. **Nothing in the client is drawn past the kit.** New: `StatusMark`, `Spinner`, `RoundButton`, `DetailList`, `camera` (CameraView, CameraFrame, ShutterButton, PhotoPreview). Card takes `variant` (outlined, filled) and `as`; Button takes `action`, the mockups' lime text action. The one exception: sizes inside the drawn specimen document and face, which are pictures.
2. **A status mark is not a control:** done is the checked colour (lime in dark, olive in light, so it shows on white), an empty one keeps the quiet ring (decision 008).
3. **Every control answers to the pointer:** hover and pressed are washes on every control; a text field answers to hover, its press is focus.
4. **A field with an error shows the focus ring outside its red edge.** Before, a keyboard user could not see where focus was.
5. **A pop-up keeps the theme and density of the block it was opened from** (`lib/surroundings.ts`): it is rendered into `<body>` and used to take the page's.
6. **Everything follows the density:** switch (20 · 24 · 32), padding and icon of option, task and outlined cards (`option-p` 8 · 12 · 16, `option-icon` 24 · 32 · 40). L keeps the mockups' values. In S a chosen select shows the value without a caption (decision 006).
7. **The disabled fill is a utility on the component,** not a rule in the components layer, where a `bg-*` utility always beat it: disabled fields looked enabled.
8. **A camera is dark in both themes.**
9. **One variable name, one meaning:** the build fails when a size and a colour share a name; the self-test breaks it on purpose.

## Checked

- Six panels (2 themes × 3 densities), 270 state cells with real mouse and key events: each differs from the state before it.
- 12 pop-ups keep their panel's theme and density; 132 controls, none with text spilling out; no component CSS declaration that a plain utility overrides.
- The client against a capture taken before the change, 36 states at two sizes: 68 of 72 identical to the pixel; the 4 others are the new focus ring of point 4.
- The flow by keyboard, every server answer, types, lint, 449 token checks, the build.

## Not taken and why

- **A second set of dense components for the back-office:** two things under one name; density tokens already carry the difference.
- **Rendering pop-ups inside their panel instead of `<body>`:** they would be clipped by scrolling tables and cards.

## Cost

Five new components and five density rows to maintain. The checks by browser are one-off scripts: the dead-CSS scan and the state probe belong in `tools/audit` and CI (stage 3).
