/*
 * Type: one short scale, named roles, weights.
 *
 * Inter Variable throughout (to confirm against the mockups, decision 002 «Open»). Nothing below 12 px. Line heights
 * on the 4 px grid. Digits of one width (tabular-nums) where numbers line up: code cells, timers, amounts, tables (not on
 * the whole page: Inter's tabular figures widen the hyphen, decision 008).
 * In the touch density field text is 16 px: iOS zooms into any input set smaller.
 */

export const FONT = {
  sans: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, sans-serif",
  mono: "ui-monospace, 'SF Mono', 'Cascadia Mono', 'Roboto Mono', monospace",
};

// [step, size px, line height px]
export const STEPS = [
  ['xs', 12, 16],
  ['sm', 14, 20],
  ['base', 16, 24],
  ['lg', 18, 28],
  ['xl', 20, 28],
  ['2xl', 24, 36], // 150 % as in the mockups' screen titles (decision 008)
  ['3xl', 32, 40],
  ['4xl', 48, 56], // the amount being typed, measured from the mockups' «$200.00» (decision 023)
];

export const WEIGHTS = [
  ['normal', 400],
  ['medium', 500],
  ['semibold', 600],
];

// [role, step, weight, what it is for]
export const ROLES = [
  ['display', '3xl', 'semibold', 'Hero numbers and success screens: balance, «Account verified»'],
  ['amount', '4xl', 'semibold', 'The amount on Add Money and Send To, while typed and after'],
  ['heading', '2xl', 'normal', 'Screen title in the client app (regular, as in the mockups)'],
  ['title-lg', 'xl', 'semibold', 'Page title in the back-office, dialog and sheet titles'],
  ['title', 'base', 'semibold', 'Card and section titles'],
  ['body', 'base', 'normal', 'Body text and field values in the client app'],
  ['body-sm', 'sm', 'normal', 'Body text, field values and table cells in the back-office'],
  ['label', 'sm', 'medium', 'Tabs, menu items, field labels; button text in S and M'],
  ['button', 'base', 'semibold', 'Button text in the touch density (L), as in the mockups'],
  ['caption', 'xs', 'normal', 'Hints, helper and error text, timestamps'],
  ['caption-strong', 'xs', 'semibold', 'Badges, table header'],
];

// Text size inside fields, by density
export const FIELD_TEXT = { s: 'sm', m: 'sm', l: 'base' };

// Button text size by density: 16 px on touch screens, as in the mockups (decision 008); weight is semibold everywhere.
export const BUTTON_TEXT = { s: 'sm', m: 'sm', l: 'base' };

// Hint and error text under a field, by density: [step, weight]. Touch screens use the mockups' 14 px semibold.
export const HINT_TEXT = { s: ['xs', 'normal'], m: ['xs', 'normal'], l: ['sm', 'semibold'] };

const size = (step) => STEPS.find(([k]) => k === step)?.[1];

export function checkType(checks) {
  const g = 'type';
  STEPS.forEach(([k, s, lh], i) => {
    checks.expect(g, `${k}: not below 12 px`, s >= 12, `${s}`);
    checks.expect(g, `${k}: line height on the 4 px grid`, lh % 4 === 0, `${lh}`);
    checks.expect(g, `${k}: line height not smaller than the size`, lh >= s, `${lh} ≥ ${s}`);
    if (i) checks.expect(g, `${k}: sizes in order`, s > STEPS[i - 1][1], `${STEPS[i - 1][1]} < ${s}`);
  });
  for (const [role, step, weight] of ROLES) {
    checks.expect(g, `role ${role}: step ${step} exists`, size(step) !== undefined, step);
    checks.expect(g, `role ${role}: weight ${weight} exists`, WEIGHTS.some(([w]) => w === weight), weight);
  }
  checks.expect(g, 'touch field text ≥ 16 px (iOS zooms into smaller inputs)', size(FIELD_TEXT.l) >= 16, `${size(FIELD_TEXT.l)}`);
}

export const stepSize = size;
