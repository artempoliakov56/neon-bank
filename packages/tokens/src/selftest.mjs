/*
 * Self-test: break each kind of rule on purpose and make sure the checks fail.
 * A check that cannot fail is worse than none: it reports green while the rule is broken.
 *
 *   node src/selftest.mjs   (part of `pnpm check`)
 */
import { createChecks } from './lib/checks.mjs';
import { ROLES, checkPalette } from './palette.mjs';
import { BLUR, DENSITY, FIELD_FLOAT, checkShape } from './shape.mjs';
import { STEPS, checkType } from './type.mjs';
import { checkCss } from './css-check.mjs';

const cases = [
  ['secondary text too light in light theme', () => swap(ROLES, 'text.secondary', 1, 'neutral.400'), checkPalette, 'contrast · light'],
  ['placeholder as light as disabled in dark theme', () => swap(ROLES, 'text.placeholder', 2, 'neutral.650'), checkPalette, 'order · dark'],
  ['card the same fill as the panel', () => swap(ROLES, 'surface.card', 1, 'neutral.75'), checkPalette, 'distinct · light'],
  // Glass made too thin (036): the lime under a dark block shows through the text.
  ['glass at 6 % in dark', () => swap(ROLES, 'surface.glass', 2, 'alpha.white-6'), checkPalette, 'contrast · dark'],
  ['blur of the glass off the grid', () => { const was = BLUR.glass; BLUR.glass = was - 1; return () => (BLUR.glass = was); }, checkShape, 'shape'],
  ['density s copied from m', () => swap(DENSITY, 'control-h', 2, 40), checkShape, 'shape'],
  // The complaint of 2026-11-22: label and value too tight in a 48 px field.
  ['touch field too low for a floating label', () => swap(DENSITY, 'field-h', 4, 48), checkShape, 'shape'],
  ['label glued to the value', () => { FIELD_FLOAT.gap = 2; return () => (FIELD_FLOAT.gap = 4); }, checkShape, 'shape'],
  ['text size below 12 px', () => swap(STEPS, 'xs', 1, 11), checkType, 'type'],
  // The bug of 2026-11-22: a component token declared once on :root, reading a theme variable.
  ['component token declared on :root only', () => () => {}, (c) => checkCss(BROKEN_CSS, c), 'css'],
  // The bug of the same day: a component token named like the shape token it reads.
  ['a variable that reads itself', () => () => {}, (c) => checkCss(':root { --nb-field-px: var(--nb-field-px); }', c), 'css'],
  // The bug of 2026-11-22: a size token and a colour token with one variable name.
  ['a size and a colour under one name', () => () => {}, (c) => checkCss('[data-theme="dark"] { --nb-switch-thumb: white; } [data-density="l"] { --nb-switch-thumb: 28px; }', c), 'css'],
];

const BROKEN_CSS = `
:root, [data-theme="light"] { --nb-color-text-primary: black; }
[data-theme="dark"] { --nb-color-text-primary: white; }
:root { --nb-button-fg: var(--nb-color-text-primary); }`;

// Replace one cell of a row (found by its first cell) and return the undo.
function swap(rows, key, index, value) {
  const row = rows.find((r) => r[0] === key);
  const before = row[index];
  row[index] = value;
  return () => (row[index] = before);
}

let broken = 0;
for (const [what, breakIt, check, group] of cases) {
  const undo = breakIt();
  const checks = createChecks();
  check(checks);
  undo();
  const caught = checks.failed.some((r) => r.group === group);
  console.log(`${caught ? 'caught ' : 'MISSED '} ${what}`);
  if (!caught) broken++;
}
console.log(broken ? `self-test: ${broken} rule(s) did not fail when broken` : 'self-test: every broken rule was caught');
process.exitCode = broken ? 1 : 0;
