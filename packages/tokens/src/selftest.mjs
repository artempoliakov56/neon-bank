/*
 * Self-test: break each kind of rule on purpose and make sure the checks fail.
 * A check that cannot fail is worse than none: it reports green while the rule is broken.
 *
 *   node src/selftest.mjs   (part of `pnpm check`)
 */
import { createChecks } from './lib/checks.mjs';
import { ROLES, checkPalette } from './palette.mjs';
import { DENSITY, checkShape } from './shape.mjs';
import { STEPS, checkType } from './type.mjs';

const cases = [
  ['secondary text too light in light theme', () => swap(ROLES, 'text.secondary', 1, 'neutral.400'), checkPalette, 'contrast · light'],
  ['placeholder as light as disabled in dark theme', () => swap(ROLES, 'text.placeholder', 2, 'neutral.650'), checkPalette, 'order · dark'],
  ['card the same fill as the panel', () => swap(ROLES, 'surface.card', 1, 'neutral.75'), checkPalette, 'distinct · light'],
  ['density s copied from m', () => swap(DENSITY, 'control-h', 2, 40), checkShape, 'shape'],
  ['text size below 12 px', () => swap(STEPS, 'xs', 1, 11), checkType, 'type'],
];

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
