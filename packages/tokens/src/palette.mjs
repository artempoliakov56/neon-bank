/*
 * Palette: primitives → semantic roles for the light and dark themes, and the rules every pair must pass.
 *
 * Decision 002: lime is the action colour, lavender is information and decoration, status colours are separate from
 * both. The client app opens dark, the back-office light; both themes exist everywhere.
 *
 * Tiers (docs/architecture.md, section 3):
 *   primitives — ramps by hue (`lime.200`), never used by components directly;
 *   roles      — what a colour is for (`action.primary`, `text.secondary`), one value per theme;
 *   components — read roles (component.mjs).
 *
 * Every pair the interface draws is listed in PAIRS with its minimum; fills that must be told apart are in DISTINCT.
 * The build fails on any miss. A new role comes with its rows here, in the same change.
 */
import { oklch, over, contrast } from './lib/color.mjs';

/* ---------- Primitives ---------- */

// Lightness of each step of a hue ramp. The same steps for every hue, so `x.700` means the same weight everywhere.
const RAMP_L = { 50: 0.975, 100: 0.945, 200: 0.9, 300: 0.85, 400: 0.78, 500: 0.7, 600: 0.61, 700: 0.52, 800: 0.43, 900: 0.34, 950: 0.27 };

// Chroma peaks at `lPeak` and falls off towards white and black; sRGB clamps what remains out of gamut.
function ramp(hue, cPeak, lPeak) {
  return Object.fromEntries(
    Object.entries(RAMP_L).map(([step, l]) => {
      const k = Math.max(0.2, 1 - ((l - lPeak) / 0.6) ** 2);
      return [step, oklch(l, +(cPeak * k).toFixed(4), hue)];
    }),
  );
}

// Neutrals: a hair of the brand hue (119), so greys sit with the lime instead of looking blue or brown.
const NEUTRAL_L = {
  0: 1, 25: 0.985, 50: 0.97, 75: 0.955, 100: 0.935, 200: 0.9, 300: 0.82, 400: 0.76, 450: 0.71, 500: 0.68, 550: 0.62,
  600: 0.56, 650: 0.51, 700: 0.45, 750: 0.4, 800: 0.36, 850: 0.31, 875: 0.28, 900: 0.25, 925: 0.215, 950: 0.185, 975: 0.16,
};
const neutral = Object.fromEntries(Object.entries(NEUTRAL_L).map(([s, l]) => [s, oklch(l, s === '0' ? 0 : 0.003, 119)]));

export const PRIMITIVES = {
  neutral,
  lime: ramp(119, 0.21, 0.93), // brand: lime.100 ≈ #E4FF4D of the logo
  'lime-soft': ramp(119, 0.07, 0.9), // low-chroma lime for large fills (selected rows), where the neon would shout
  lavender: ramp(291, 0.12, 0.8),
  green: ramp(150, 0.17, 0.72),
  amber: ramp(75, 0.17, 0.82),
  red: ramp(25, 0.21, 0.62),
  alpha: {
    'black-4': oklch(0, 0, 0, 0.04),
    'black-8': oklch(0, 0, 0, 0.08),
    'black-12': oklch(0, 0, 0, 0.12),
    'black-20': oklch(0, 0, 0, 0.2),
    'black-48': oklch(0, 0, 0, 0.48),
    'black-64': oklch(0, 0, 0, 0.64),
    'white-6': oklch(1, 0, 0, 0.06),
    'white-10': oklch(1, 0, 0, 0.1),
  },
};

/* ---------- Roles: [role, light, dark, what it is for] ---------- */

export const ROLES = [
  // Surfaces: page → panel → card → block inside a card. A child never has its parent's fill.
  ['surface.page', 'neutral.25', 'neutral.950', 'Page, level 0'],
  ['surface.panel', 'neutral.75', 'neutral.925', 'Panel or side area, level 1'],
  ['surface.card', 'neutral.0', 'neutral.900', 'Card, level 2'],
  ['surface.inset', 'neutral.50', 'neutral.875', 'Block inside a card, level 3'],
  ['surface.popover', 'neutral.0', 'neutral.850', 'Menus, dialogs, sheets; in dark one step above the card'],
  ['surface.field', 'neutral.0', 'neutral.850', 'Input fill, the same on every layer'],
  ['surface.skeleton', 'neutral.100', 'neutral.800', 'Loading placeholder'],
  ['surface.overlay', 'alpha.black-48', 'alpha.black-64', 'Dims the page under a dialog or sheet'],

  // Borders
  ['border.subtle', 'neutral.100', 'neutral.850', 'Dividers and card hairlines; decorative, not checked'],
  ['border.input', 'neutral.550', 'neutral.550', 'Field and secondary-button edge (3:1)'],

  // Text ramp: primary → secondary → placeholder → disabled, each step visible.
  ['text.primary', 'neutral.950', 'neutral.50', 'Values, titles, body'],
  ['text.secondary', 'neutral.700', 'neutral.300', 'Labels, hints, secondary text'],
  ['text.placeholder', 'neutral.600', 'neutral.500', 'Placeholder in an empty field'],
  ['text.disabled', 'neutral.450', 'neutral.650', 'Disabled controls (WCAG-exempt, kept visible)'],

  // Action (lime)
  ['action.primary', 'lime.200', 'lime.200', 'Primary button fill, checked control, progress'],
  ['action.on-primary', 'neutral.975', 'neutral.975', 'Text and icons on a lime fill'],
  ['action.strong', 'lime.800', 'lime.200', 'Lime as a line or text: links, active field border, step check marks'],
  ['action.selected', 'lime-soft.200', 'lime.950', 'Selected item background'],
  ['action.disabled', 'neutral.75', 'neutral.850', 'Disabled button or control fill'],

  // Keyboard focus: its own role, the strongest line on the page. Olive read as a grey border in light (2026-11-22).
  ['focus.ring', 'neutral.975', 'lime.200', 'Keyboard focus ring: near-black in light, lime in dark'],

  // States: washes laid over whatever fill is there.
  ['state.hover', 'alpha.black-4', 'alpha.white-6', 'Hover over a neutral surface'],
  ['state.pressed', 'alpha.black-8', 'alpha.white-10', 'Pressed over a neutral surface'],
  ['state.fill-hover', 'alpha.black-12', 'alpha.black-12', 'Hover over a coloured fill (buttons)'],
  ['state.fill-pressed', 'alpha.black-20', 'alpha.black-20', 'Pressed over a coloured fill'],

  // Destructive
  ['destructive.fill', 'red.700', 'red.400', 'Destructive button fill'],
  ['destructive.on-fill', 'neutral.0', 'neutral.975', 'Text on the destructive fill'],

  // Information and decoration (lavender): never an action.
  ['info.text', 'lavender.700', 'lavender.300', 'Info text and icons'],
  ['info.fill', 'lavender.100', 'lavender.900', 'Info badge and alert fill'],
  ['info.on-fill', 'lavender.800', 'lavender.200', 'Text on the info fill'],
  ['decor.fill', 'lavender.200', 'lavender.800', 'Chips, tags, illustration blocks'],
  ['decor.on-fill', 'lavender.900', 'lavender.50', 'Text on the decor fill'],

  // Status
  ['success.text', 'green.700', 'green.300', 'Success text and icons'],
  ['success.fill', 'green.100', 'green.900', 'Success badge and alert fill'],
  ['success.on-fill', 'green.800', 'green.200', 'Text on the success fill'],
  ['warning.text', 'amber.700', 'amber.300', 'Warning text and icons'],
  ['warning.fill', 'amber.100', 'amber.900', 'Warning badge and alert fill'],
  ['warning.on-fill', 'amber.800', 'amber.200', 'Text on the warning fill'],
  ['error.text', 'red.700', 'red.300', 'Error text, invalid field border'],
  ['error.fill', 'red.100', 'red.900', 'Error badge and alert fill'],
  ['error.on-fill', 'red.800', 'red.200', 'Text on the error fill'],

  // Money: credited and debited amounts. Same values as success / error text, separate names.
  ['money.positive', 'green.700', 'green.300', 'Credited amount'],
  ['money.negative', 'red.700', 'red.300', 'Debited amount'],
];

/* ---------- Shadows (per theme; dark relies on hairlines, shadows do not read on dark) ---------- */

export const SHADOWS = {
  card: {
    light: '0 1px 2px oklch(0% 0 0 / 0.06), 0 0 0 1px oklch(0% 0 0 / 0.04)',
    dark: '0 0 0 1px oklch(100% 0 0 / 0.06)',
  },
  popover: {
    light: '0 12px 32px oklch(0% 0 0 / 0.12), 0 0 0 1px oklch(0% 0 0 / 0.05)',
    dark: '0 0 0 1px oklch(100% 0 0 / 0.08)',
  },
};

export const THEMES = ['light', 'dark'];

/* ---------- Resolution ---------- */

// Looked up live (not indexed once), so the self-test can break a role on purpose and see the checks fail.
const roleOf = (key) => ROLES.find(([role]) => role === key);

/** A primitive by its path (`lime.200`). */
export function primitive(path) {
  const [group, step] = path.split('.');
  const value = PRIMITIVES[group]?.[step];
  if (!value) throw new Error(`no primitive ${path}`);
  return value;
}

/** A role's colour in a theme. `a@b` is role a laid over role b (`state.hover@surface.card`), nests to the right. */
export function resolve(theme, key) {
  const at = key.indexOf('@');
  if (at > -1) return over(resolve(theme, key.slice(0, at)), resolve(theme, key.slice(at + 1)));
  const role = roleOf(key);
  if (!role) throw new Error(`no role ${key}`);
  return primitive(theme === 'light' ? role[1] : role[2]);
}

/* ---------- Rules ---------- */

const SURF = ['surface.page', 'surface.panel', 'surface.card', 'surface.inset', 'surface.popover'];
const on = (fg, min, what, grounds = SURF) => grounds.map((g) => [fg, g, min, `${what} on ${g.split('.')[1]}`]);
const STATUS = ['info', 'success', 'warning', 'error'];

// [foreground, ground, minimum, what, themes?]
export const PAIRS = [
  ...on('text.primary', 4.5, 'text', [...SURF, 'surface.field', 'action.selected', 'state.hover@surface.card', 'state.pressed@surface.card', 'state.hover@surface.popover']),
  ...on('text.secondary', 4.5, 'secondary text', [...SURF, 'surface.field', 'action.selected', 'state.hover@surface.card', 'state.hover@surface.popover']),
  ['text.placeholder', 'surface.field', 4.5, 'placeholder in a field'],
  ...on('text.disabled', 2.2, 'disabled text (exempt from WCAG, kept visible)', [...SURF, 'surface.field', 'action.disabled']),
  ['text.secondary', 'text.disabled', 1.6, 'disabled must not read as secondary text'],

  ...on('action.strong', 4.5, 'link / lime text', [...SURF, 'surface.field', 'action.selected']),
  ...on('focus.ring', 4.5, 'focus ring (aimed above the 3:1 minimum: it must be obvious)', [...SURF, 'surface.field', 'action.selected']),
  ...on('border.input', 3, 'field and secondary-button edge', [...SURF, 'surface.field']),

  ['action.on-primary', 'action.primary', 4.5, 'primary button'],
  ['action.on-primary', 'state.fill-hover@action.primary', 4.5, 'primary button, hover'],
  ['action.on-primary', 'state.fill-pressed@action.primary', 4.5, 'primary button, pressed'],
  ['destructive.on-fill', 'destructive.fill', 4.5, 'destructive button'],
  ['destructive.on-fill', 'state.fill-hover@destructive.fill', 4.5, 'destructive button, hover'],
  ['destructive.on-fill', 'state.fill-pressed@destructive.fill', 4.5, 'destructive button, pressed'],
  ...on('destructive.fill', 3, 'destructive button edge', ['surface.card', 'surface.popover']),

  ...STATUS.flatMap((s) => [
    ...on(`${s}.text`, 4.5, `${s} text`, ['surface.page', 'surface.panel', 'surface.card', 'surface.inset', 'surface.popover']),
    [`${s}.on-fill`, `${s}.fill`, 4.5, `${s} badge`],
  ]),
  ['decor.on-fill', 'decor.fill', 4.5, 'chip / tag'],
  ...on('money.positive', 4.5, 'credited amount', ['surface.card', 'surface.inset', 'surface.panel']),
  ...on('money.negative', 4.5, 'debited amount', ['surface.card', 'surface.inset', 'surface.panel']),
];

// [a, b, what, themes?] — must differ by ≥ 1.06:1 (a heuristic floor: two fills that look the same are one fill).
export const DISTINCT = [
  ['surface.panel', 'surface.page', 'panel vs page'],
  ['surface.card', 'surface.panel', 'card vs panel'],
  ['surface.inset', 'surface.card', 'inset vs card'],
  ['surface.popover', 'surface.card', 'pop-up vs card', ['dark']], // light: white on white, the shadow carries it
  ['surface.field', 'surface.card', 'field vs card', ['dark']], // light: white field, its 3:1 border carries it
  ['surface.skeleton', 'surface.card', 'skeleton vs card'],
  ['surface.skeleton', 'surface.inset', 'skeleton vs inset'],
  ['state.hover@surface.card', 'surface.card', 'hover vs card'],
  ['state.pressed@surface.card', 'state.hover@surface.card', 'pressed vs hover on card'],
  ['state.hover@surface.popover', 'surface.popover', 'hover vs pop-up'],
  ['state.fill-hover@action.primary', 'action.primary', 'primary hover vs default'],
  ['state.fill-pressed@action.primary', 'state.fill-hover@action.primary', 'primary pressed vs hover'],
  ['state.fill-hover@destructive.fill', 'destructive.fill', 'destructive hover vs default'],
  ['action.selected', 'surface.card', 'selected item vs card'],
  ['action.selected', 'state.hover@surface.card', 'selected vs hovered item'],
  ['action.disabled', 'surface.card', 'disabled fill vs card'],
  ['surface.overlay@surface.card', 'surface.card', 'dimmed page vs page'],
  ['surface.popover', 'surface.overlay@surface.page', 'dialog vs dimmed page'],
  ...['info', 'success', 'warning', 'error'].map((s) => [`${s}.fill`, 'surface.card', `${s} fill vs card`]),
  ['decor.fill', 'surface.card', 'decor fill vs card'],
  ['action.primary', 'surface.card', 'primary fill vs card'],
];

// The text ramp must run in order: contrast is symmetric and would not notice two steps swapped.
const RAMP = ['text.primary', 'text.secondary', 'text.placeholder', 'text.disabled'];

export function checkPalette(checks) {
  const results = { light: [], dark: [] };
  for (const theme of THEMES) {
    for (const [fg, bg, min, what, only] of PAIRS) {
      if (only && !only.includes(theme)) continue;
      const ratio = contrast(resolve(theme, fg), resolve(theme, bg));
      const ok = ratio >= min;
      results[theme].push({ kind: 'pair', what, fg, bg, min, ratio, ok });
      checks.expect(`contrast · ${theme}`, what, ok, `${ratio.toFixed(2)} (min ${min})`);
    }
    for (const [a, b, what, only] of DISTINCT) {
      if (only && !only.includes(theme)) continue;
      const ratio = contrast(resolve(theme, a), resolve(theme, b));
      const ok = ratio >= 1.06;
      results[theme].push({ kind: 'distinct', what, fg: a, bg: b, min: 1.06, ratio, ok });
      checks.expect(`distinct · ${theme}`, what, ok, `${ratio.toFixed(3)} (min 1.06)`);
    }
    const page = resolve(theme, 'surface.page');
    const steps = RAMP.map((r) => contrast(resolve(theme, r), page));
    const inOrder = steps.every((v, i) => i === 0 || v < steps[i - 1]);
    checks.expect(`order · ${theme}`, 'text ramp primary → secondary → placeholder → disabled', inOrder, steps.map((v) => v.toFixed(2)).join(' → '));
    for (let i = 1; i < RAMP.length; i++) {
      const ratio = contrast(resolve(theme, RAMP[i - 1]), resolve(theme, RAMP[i]));
      checks.expect(`order · ${theme}`, `${RAMP[i - 1]} vs ${RAMP[i]} told apart`, ratio >= 1.4, `${ratio.toFixed(2)} (min 1.4)`);
    }
  }
  // Every role resolves in both themes (a missing primitive throws here, with its name).
  for (const [role] of ROLES) for (const theme of THEMES) resolve(theme, role);
  return results;
}
