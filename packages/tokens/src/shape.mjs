/*
 * Shape: control sizes, spacing, radii, by density.
 *
 * Three densities, each designed whole (own heights, paddings, gaps and radii), set by a block with `data-density`:
 *   s — dense back-office blocks: filter bars, table toolbars, controls inside table rows;
 *   m — the back-office default;
 *   l — touch: the client app (44 px is the smallest comfortable touch target).
 * Everything is a multiple of 4. Buttons and chips are pills (`radius.full`, the brand shape of the mockups);
 * fields, cards and menus are not.
 */

// [token, what it is for, s, m, l] in px
export const DENSITY = [
  ['control-h', 'Height of fields, selects and buttons', 32, 40, 48],
  ['control-px', 'Side padding of a text button', 12, 16, 24],
  ['field-px', 'Side padding inside a field', 8, 12, 16],
  ['block-p', 'Padding of a card or block, the same on every side', 12, 16, 20],
  ['section-gap', 'Between cards, blocks and columns', 12, 16, 20],
  ['stack-gap', 'Between the fields of a form', 8, 12, 16],
  ['radius-control', 'Radius of fields, selects, menu items', 4, 8, 12],
  ['radius-block', 'Radius of cards, panels, dialogs, sheets', 8, 12, 16],
];
export const DENSITIES = ['s', 'm', 'l'];
export const DENSITY_USE = {
  s: 'Dense back-office blocks: filter bars, table toolbars, controls inside table rows',
  m: 'Back-office default',
  l: 'Touch: the client app',
};

// Fixed radii (not by density)
export const RADIUS = [
  ['sm', 4, 'Checkbox, small marks'],
  ['full', 9999, 'Buttons, chips, avatars, switches: the brand pill'],
];

// Spacing steps (Tailwind's 4 px step: gap-N = N × 4). Whole steps only.
export const SPACE = [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80];

// Icon sizes (Lucide)
export const ICON = [12, 16, 20, 24];

// Edge widths. Buttons carry a 2 px edge: at 1 px the outline of a pill read as too thin (owner, 2026-11-22).
export const BORDER = { field: 1, button: 2 };

// Keyboard focus: a 3 px ring 2 px off the control, so it reads on any fill and never merges with a border.
export const FOCUS = { width: 3, offset: 2 };

const row = (k) => DENSITY.find(([t]) => t === k);
const at = (k, d) => row(k)[2 + DENSITIES.indexOf(d)];

export function checkShape(checks) {
  const g = 'shape';
  for (const [k, , ...values] of DENSITY) {
    values.forEach((v, i) => checks.expect(g, `${k} ${DENSITIES[i]} on the 4 px grid`, v % 4 === 0, `${v}`));
    checks.expect(g, `${k}: s < m < l (each density designed, not copied)`, values[0] < values[1] && values[1] < values[2], values.join(' < '));
  }
  checks.expect(g, 'control-h s ≥ 24 (WCAG 2.5.8 target size)', at('control-h', 's') >= 24, `${at('control-h', 's')}`);
  checks.expect(g, 'control-h l ≥ 44 (touch target)', at('control-h', 'l') >= 44, `${at('control-h', 'l')}`);
  for (const d of DENSITIES) {
    const h = at('control-h', d), rc = at('radius-control', d), rb = at('radius-block', d);
    checks.expect(g, `radius-control ${d} ≤ ⅓ of control height (a field is not a pill)`, rc <= h / 3, `${rc} ≤ ${(h / 3).toFixed(1)}`);
    checks.expect(g, `radius-block ${d} > radius-control (a card is rounder than its controls)`, rb > rc, `${rb} > ${rc}`);
    checks.expect(g, `section-gap ${d} ≥ block-p (the gap between cards is not smaller than the padding inside)`, at('section-gap', d) >= at('block-p', d), `${at('section-gap', d)} ≥ ${at('block-p', d)}`);
    checks.expect(g, `stack-gap ${d} < section-gap (inside a group closer than to the neighbour)`, at('stack-gap', d) < at('section-gap', d), `${at('stack-gap', d)} < ${at('section-gap', d)}`);
  }
  SPACE.forEach((v, i) => checks.expect(g, `space ${v} whole step of 4, in order`, v % 4 === 0 && (i === 0 || v > SPACE[i - 1]), `${v}`));
  RADIUS.forEach(([k, v]) => checks.expect(g, `radius-${k} on the 4 px grid`, v % 4 === 0 || v === 9999, `${v}`));
  ICON.forEach((v) => checks.expect(g, `icon ${v} on the 4 px grid`, v % 4 === 0, `${v}`));
  Object.entries(BORDER).forEach(([k, v]) => checks.expect(g, `border-${k} is a whole pixel from 1 to 2`, Number.isInteger(v) && v >= 1 && v <= 2, `${v}`));
  checks.expect(g, 'focus ring thicker than any edge (it must not read as one more border)', FOCUS.width > Math.max(...Object.values(BORDER)), `${FOCUS.width} > ${Math.max(...Object.values(BORDER))}`);
  checks.expect(g, 'focus ring ≥ 2 px thick with a gap (WCAG 2.4.13 focus appearance)', FOCUS.width >= 2 && FOCUS.offset >= 1, `${FOCUS.width} px, offset ${FOCUS.offset} px`);
}

export const densityValue = at;
