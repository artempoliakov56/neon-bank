/*
 * Build: runs every value script's checks, then writes the tokens.
 *
 *   node src/build.mjs   →  dist/json/*.json   W3C Design Tokens (DTCG): primitives, roles per theme, components,
 *                                              shape, type; roles are aliases of primitives ({color.lime.200})
 *                           dist/tokens.css    CSS variables: roles per theme, density modes, component tokens
 *                           dist/theme.css     Tailwind v4 theme: utilities read the roles; the default palette,
 *                                              radii, shadows and text sizes are removed, so only ours exist
 *                           dist/report.md     every check with its value: the contrast report
 *                           dist/styles.html   the Styles page: both themes, roles, states, densities, type, checks
 *
 * Outputs are written even when a check fails (the report shows what failed); the exit code is 1.
 * Generated files are never edited by hand: fix the value here.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createChecks } from './lib/checks.mjs';
import { css, hex, inGamut } from './lib/color.mjs';
import { PRIMITIVES, ROLES, SHADOWS, THEMES, checkPalette, primitive } from './palette.mjs';
import { DENSITY, DENSITIES, DENSITY_USE, RADIUS, SPACE, ICON, FOCUS, BORDER, BLUR, FIELD_FLOAT, MOTION, EASE, checkShape } from './shape.mjs';
import { FONT, STEPS, WEIGHTS, ROLES as TYPE_ROLES, FIELD_TEXT, BUTTON_TEXT, HINT_TEXT, checkType } from './type.mjs';
import { COMPONENT_COLOR, COMPONENT_SHAPE } from './component.mjs';
import { renderStylesPage } from './styles-page.mjs';
import { checkCss } from './css-check.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const write = (rel, text) => {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text.endsWith('\n') ? text : text + '\n');
};
const json = (v) => JSON.stringify(v, null, 2);
const dash = (dotted) => dotted.replaceAll('.', '-');

/* ---------- Checks ---------- */

const checks = createChecks();
const contrastRows = checkPalette(checks);
checkShape(checks);
checkType(checks);

/* ---------- Names ---------- */

const roleVar = (role) => `--nb-color-${dash(role)}`;
// Tailwind colour names: `text.*` becomes `fg-*` and `border.*` becomes `line-*`, so utilities read cleanly
// (text-fg-primary, border-line-input, bg-surface-card, bg-action-primary).
const twColor = (role) => {
  const [group, ...rest] = role.split('.');
  const g = { text: 'fg', border: 'line' }[group] ?? group;
  return [g, ...rest].join('-');
};

/* ---------- DTCG JSON ---------- */

const dtcgColor = (c) => {
  const g = inGamut(c);
  return {
    colorSpace: 'oklch',
    components: [+g.l.toFixed(4), +g.c.toFixed(4), +(Number.isFinite(g.h) ? g.h : 0).toFixed(2)],
    alpha: c.alpha ?? 1,
    hex: hex(c),
  };
};
const setPath = (obj, dotted, value) => {
  const keys = dotted.split('.');
  let o = obj;
  for (const k of keys.slice(0, -1)) o = o[k] ??= {};
  o[keys.at(-1)] = value;
};

const primitivesJson = { color: {} };
for (const [group, steps] of Object.entries(PRIMITIVES)) {
  for (const [step, c] of Object.entries(steps)) setPath(primitivesJson.color, `${group}.${step}`, { $type: 'color', $value: dtcgColor(c) });
}
write('json/primitives.json', json(primitivesJson));

for (const theme of THEMES) {
  const out = { color: {} };
  for (const [role, light, dark, what] of ROLES) {
    setPath(out.color, role, { $type: 'color', $value: `{color.${theme === 'light' ? light : dark}}`, $description: what });
  }
  write(`json/roles.${theme}.json`, json(out));
}

const componentsJson = { component: {} };
for (const [token, role, what] of COMPONENT_COLOR) setPath(componentsJson.component, token, { $type: 'color', $value: `{color.${role}}`, $description: what });
for (const [token, ref, what] of COMPONENT_SHAPE) setPath(componentsJson.component, token, { $type: 'dimension', $value: `{shape.${ref}}`, $description: what });
write('json/components.json', json(componentsJson));

const px = (v) => ({ value: v, unit: 'px' });
const shapeJson = { density: {}, radius: {}, space: {}, icon: {} };
for (const d of DENSITIES) {
  shapeJson.density[d] = { $description: DENSITY_USE[d] };
  for (const [k, what, ...v] of DENSITY) shapeJson.density[d][k] = { $type: 'dimension', $value: px(v[DENSITIES.indexOf(d)]), $description: what };
}
for (const [k, v, what] of RADIUS) shapeJson.radius[k] = { $type: 'dimension', $value: px(v), $description: what };
for (const v of SPACE) shapeJson.space[v] = { $type: 'dimension', $value: px(v) };
for (const v of ICON) shapeJson.icon[v] = { $type: 'dimension', $value: px(v) };
write('json/shape.json', json(shapeJson));

const stepOf = Object.fromEntries(STEPS.map(([k, s, lh]) => [k, { s, lh }]));
const weightOf = Object.fromEntries(WEIGHTS);
const typeJson = {
  font: { sans: { $type: 'fontFamily', $value: FONT.sans }, mono: { $type: 'fontFamily', $value: FONT.mono } },
  role: Object.fromEntries(
    TYPE_ROLES.map(([role, step, weight, what]) => [
      role,
      {
        $type: 'typography',
        $value: { fontFamily: '{font.sans}', fontSize: px(stepOf[step].s), lineHeight: stepOf[step].lh / stepOf[step].s, fontWeight: weightOf[weight] },
        $description: what,
      },
    ]),
  ),
};
write('json/type.json', json(typeJson));

/* ---------- tokens.css ---------- */

const lines = [];
const block = (selector, decls) => lines.push(`${selector} {`, ...decls.map((d) => `  ${d}`), '}', '');
lines.push('/* Generated by packages/tokens/src/build.mjs. Do not edit: change the value scripts and rebuild. */', '');

// A custom property that reads another one (`--a: var(--b)`) is resolved on the element that declares it, and its
// children inherit the finished value. So every token that reads a theme or density variable is declared again in
// that theme's or density's own block: declared once on :root, a dark panel would inherit the light values and a
// dense block the M sizes (2026-11-22: secondary-button text was invisible in the dark panel). checkCss() below
// fails the build if a reference is declared outside the block of what it reads.
const componentColorDecls = COMPONENT_COLOR.map(([t, role]) => `--nb-${dash(t)}: var(${roleVar(role)});`);
const componentShapeDecls = COMPONENT_SHAPE.map(([t, ref]) => `--nb-${dash(t)}: var(--nb-${ref});`);

const themeDecls = {};
for (const theme of THEMES) {
  const selector = theme === 'light' ? ':root,\n[data-theme="light"]' : '[data-theme="dark"],\n.dark';
  themeDecls[theme] = [
    `color-scheme: ${theme};`,
    ...ROLES.map(([role, light, dark]) => `${roleVar(role)}: ${css(primitive(theme === 'light' ? light : dark))};`),
    ...Object.entries(SHADOWS).map(([k, v]) => `--nb-shadow-${k}: ${v[theme]};`),
    ...componentColorDecls,
  ];
  block(selector, themeDecls[theme]);
}
for (const d of DENSITIES) {
  const selector = d === 'm' ? ':root,\n[data-density="m"]' : `[data-density="${d}"]`;
  block(selector, [
    `/* ${DENSITY_USE[d]} */`,
    ...DENSITY.map(([k, , ...v]) => `--nb-${k}: ${v[DENSITIES.indexOf(d)]}px;`),
    // A caption inside a field needs two lines: none in S (decision 006).
    `--nb-field-caption: ${d === 's' ? 'none' : 'block'};`,
    `--nb-field-text: ${stepOf[FIELD_TEXT[d]].s}px;`,
    `--nb-button-text: ${stepOf[BUTTON_TEXT[d]].s}px;`,
    `--nb-button-leading: ${stepOf[BUTTON_TEXT[d]].lh}px;`,
    `--nb-hint-text: ${stepOf[HINT_TEXT[d][0]].s}px;`,
    `--nb-hint-leading: ${stepOf[HINT_TEXT[d][0]].lh}px;`,
    `--nb-hint-weight: ${weightOf[HINT_TEXT[d][1]]};`,
    ...componentShapeDecls,
  ]);
}
block(':root', [
  ...RADIUS.map(([k, v]) => `--nb-radius-${k}: ${v}px;`),
  ...Object.entries(BORDER).map(([k, v]) => `--nb-border-${k}: ${v}px;`),
  ...Object.entries(BLUR).map(([k, v]) => `--nb-blur-${k}: ${v}px;`),
  `--nb-field-float-label: ${FIELD_FLOAT.label}px;`,
  `--nb-field-float-gap: ${FIELD_FLOAT.gap}px;`,
  `--nb-field-float-value: ${FIELD_FLOAT.value}px;`,
  ...Object.entries(MOTION).map(([k, v]) => `--nb-motion-${k}: ${v}ms;`),
  ...Object.entries(EASE).map(([k, v]) => `--nb-ease-${k}: ${v};`),
  `--nb-focus-width: ${FOCUS.width}px;`,
  `--nb-focus-offset: ${FOCUS.offset}px;`,
  `--nb-font-sans: ${FONT.sans};`,
  `--nb-font-mono: ${FONT.mono};`,
]);
const tokensCss = lines.join('\n');
checkCss(tokensCss, checks);
write('tokens.css', tokensCss);

/* ---------- theme.css (Tailwind v4) ---------- */

const tw = [
  '/* Generated by packages/tokens/src/build.mjs. Do not edit. */',
  '/* Tailwind v4 theme: only our roles and scales exist; the default palette, radii, shadows and sizes are removed. */',
  '@theme inline {',
  '  --color-*: initial;',
  '  --color-transparent: transparent;',
  '  --color-current: currentColor;',
  ...ROLES.map(([role]) => `  --color-${twColor(role)}: var(${roleVar(role)});`),
  '',
  '  --radius-*: initial;',
  ...RADIUS.map(([k]) => `  --radius-${k}: var(--nb-radius-${k});`),
  '  --radius-control: var(--nb-radius-control);',
  '  --radius-block: var(--nb-radius-block);',
  '',
  '  --blur-*: initial;',
  ...Object.keys(BLUR).map((k) => `  --blur-${k}: var(--nb-blur-${k});`),
  '',
  '  --shadow-*: initial;',
  ...Object.keys(SHADOWS).map((k) => `  --shadow-${k}: var(--nb-shadow-${k});`),
  '',
  '  --font-*: initial;',
  '  --font-sans: var(--nb-font-sans);',
  '  --font-mono: var(--nb-font-mono);',
  '',
  '  --text-*: initial;',
  ...STEPS.flatMap(([k, s, lh]) => [`  --text-${k}: ${s}px;`, `  --text-${k}--line-height: ${lh}px;`]),
  '',
  '  --font-weight-*: initial;',
  ...WEIGHTS.map(([k, v]) => `  --font-weight-${k}: ${v};`),
  '}',
];
write('theme.css', tw.join('\n'));

/* ---------- report.md ---------- */

const groups = [...new Set(checks.rows.map((r) => r.group))];
const report = [
  '# Token checks',
  '',
  'Generated by `packages/tokens/src/build.mjs`. Every rule the value scripts enforce, with its value.',
  '',
  `**${checks.rows.length - checks.failed.length} of ${checks.rows.length} pass.**`,
  '',
];
for (const theme of THEMES) {
  report.push(`## Contrast · ${theme}`, '', '| | Pair | Foreground | Ground | Ratio | Min |', '|---|---|---|---|---|---|');
  for (const r of contrastRows[theme]) {
    report.push(`| ${r.ok ? '✓' : '✗'} | ${r.what} | \`${r.fg}\` | \`${r.bg}\` | ${r.ratio.toFixed(2)} | ${r.min} |`);
  }
  report.push('');
}
for (const g of groups.filter((x) => !x.startsWith('contrast') && !x.startsWith('distinct'))) {
  report.push(`## ${g}`, '', '| | Rule | Value |', '|---|---|---|');
  for (const r of checks.rows.filter((x) => x.group === g)) report.push(`| ${r.ok ? '✓' : '✗'} | ${r.what} | ${r.detail} |`);
  report.push('');
}
write('report.md', report.join('\n'));

/* ---------- styles.html ---------- */

write('styles.html', renderStylesPage({ tokensCss, darkDecls: themeDecls.dark.join(' '), checks, contrast: contrastRows }));

/* ---------- Result ---------- */

const failed = checks.failed;
console.log(`tokens: ${ROLES.length} roles × ${THEMES.length} themes, ${DENSITY.length} shape tokens × ${DENSITIES.length} densities, ${TYPE_ROLES.length} type roles`);
console.log(`checks: ${checks.rows.length - failed.length} of ${checks.rows.length} pass`);
for (const r of failed) console.log(`  FAIL ${r.group} · ${r.what} · ${r.detail}`);
process.exitCode = failed.length ? 1 : 0;
