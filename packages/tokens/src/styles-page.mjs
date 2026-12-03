/*
 * The Styles page: the design system in use, generated from the same values as the tokens.
 * Both themes side by side, every role with its value, the components' states, the three densities, the type
 * scale, the primitive ramps and every check with its value. Written by build.mjs to dist/styles.html.
 *
 * The page carries tokens.css inline and reads only its variables, so what it shows is what the products get.
 */
import { hex } from './lib/color.mjs';
import { PRIMITIVES, ROLES, THEMES, resolve } from './palette.mjs';
import { DENSITIES, DENSITY_USE, densityValue } from './shape.mjs';
import { STEPS, WEIGHTS, ROLES as TYPE_ROLES } from './type.mjs';

const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const v = (role) => `var(--nb-color-${role.replaceAll('.', '-')})`;

const PAGE_CSS = `
/* Layout: a header, then sections; each theme section is a pair of panels, light and dark, side by side. */
:root { --gutter: 24px; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { DARK_DECLS } }
html, body { background: var(--nb-color-surface-page); color: var(--nb-color-text-primary); }
body { font: 400 14px/20px var(--nb-font-sans); font-variant-numeric: tabular-nums;
  padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px));
  padding-block: 32px 64px; }
.wrap { max-width: 1240px; margin: 0 auto; display: grid; gap: 48px; }
header.top { display: grid; gap: 12px; }
.brand { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.brand b { font-size: 32px; line-height: 40px; font-weight: 600; letter-spacing: 0.18em; }
.brand b i { font-style: normal; color: var(--nb-color-brand-strong); }
.lede { max-width: 70ch; color: var(--nb-color-text-secondary); font-size: 16px; line-height: 24px; }
.summary { display: flex; gap: 8px; flex-wrap: wrap; }
h2 { font-size: 20px; line-height: 28px; font-weight: 600; margin: 0; text-wrap: balance; }
h3 { font-size: 16px; line-height: 24px; font-weight: 600; margin: 0; }
h4 { font-size: 12px; line-height: 16px; font-weight: 600; margin: 0; text-transform: uppercase; letter-spacing: 0.06em; color: var(--nb-color-text-secondary); }
p { margin: 0; }
section.block { display: grid; gap: 16px; }
.note { color: var(--nb-color-text-secondary); max-width: 75ch; }
.pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 16px; }
.theme { background: var(--nb-color-surface-page); color: var(--nb-color-text-primary); border-radius: 16px; padding: 20px;
  display: grid; gap: 20px; box-shadow: 0 0 0 1px var(--nb-color-border-subtle); min-width: 0; }
.theme-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.row { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
.stack { display: grid; gap: 8px; }
.muted { color: var(--nb-color-text-secondary); }
code, .mono { font-family: var(--nb-font-mono); font-size: 12px; line-height: 16px; }

/* Surfaces ladder */
.ladder { background: var(--nb-color-surface-panel); border-radius: 12px; padding: 12px; display: grid; gap: 8px; }
.ladder .card { background: var(--nb-color-surface-card); box-shadow: var(--nb-shadow-card); border-radius: 12px; padding: 12px; display: grid; gap: 8px; }
.ladder .inset { background: var(--nb-color-surface-inset); border-radius: 8px; padding: 12px; }
.lbl { font-size: 12px; line-height: 16px; color: var(--nb-color-text-secondary); }

/* Text ramp */
.ramp { display: grid; gap: 4px; }
.ramp div { display: flex; justify-content: space-between; gap: 12px; }

/* Components read the component tokens only */
.btn { height: var(--nb-button-height); padding: 0 var(--nb-button-padding-x); border-radius: var(--nb-button-radius);
  font: 500 14px/20px var(--nb-font-sans); border: var(--nb-button-border-width) solid transparent; display: inline-flex; align-items: center; gap: 8px; cursor: default; }
.btn-primary { background-color: var(--nb-button-primary-bg); color: var(--nb-button-primary-fg); }
.btn-secondary { background-color: var(--nb-button-secondary-bg); border-color: var(--nb-button-secondary-border); color: var(--nb-button-secondary-fg); }
.btn-destructive { background-color: var(--nb-button-destructive-bg); color: var(--nb-button-destructive-fg); }
.btn-disabled { background-color: var(--nb-button-disabled-bg); color: var(--nb-button-disabled-fg); }
.btn-primary.hover, .btn-destructive.hover { background-image: linear-gradient(var(--nb-color-state-fill-hover), var(--nb-color-state-fill-hover)); }
.btn-primary.pressed, .btn-destructive.pressed { background-image: linear-gradient(var(--nb-color-state-fill-pressed), var(--nb-color-state-fill-pressed)); }
.btn-secondary.hover { background-image: linear-gradient(var(--nb-color-state-hover), var(--nb-color-state-hover)); }
.btn-secondary.pressed { background-color: var(--nb-button-secondary-bg-pressed); border-color: var(--nb-button-secondary-bg-pressed); color: var(--nb-button-secondary-fg-pressed); }
.focus { outline: var(--nb-focus-width) solid var(--nb-focus-ring); outline-offset: var(--nb-focus-offset); }
.cell { display: grid; gap: 6px; justify-items: start; }
.cell span { font-size: 12px; line-height: 16px; color: var(--nb-color-text-secondary); }

.field-wrap { display: grid; gap: 4px; min-width: 0; }
.field { height: var(--nb-field-height); padding: 0 var(--nb-field-padding-x); border-radius: var(--nb-field-radius);
  border: var(--nb-field-border-width) solid var(--nb-field-border); background: var(--nb-field-bg); color: var(--nb-field-fg);
  font: 400 var(--nb-field-text)/1 var(--nb-font-sans); display: flex; align-items: center; gap: 8px; min-width: 0; overflow: hidden; white-space: nowrap; }
.field .ico { color: var(--nb-field-icon); font-size: 14px; }
.field .caret { width: 1.5px; height: 1.2em; background: var(--nb-field-caret); display: inline-block; }
.field.empty { color: var(--nb-field-placeholder); }
.field.focused { border-color: var(--nb-field-border-focus); }
.field.valid { border-color: var(--nb-field-border-valid); }
.field.invalid { border-color: var(--nb-field-border-error); }
.done { width: 20px; height: 20px; border-radius: var(--nb-radius-full); display: inline-grid; place-items: center;
  background: var(--nb-step-done); color: var(--nb-step-done-mark); font-size: 12px; font-weight: 700; }
.progress { height: 4px; border-radius: var(--nb-radius-full); background: var(--nb-color-surface-skeleton); width: 160px; overflow: hidden; }
.progress i { display: block; height: 100%; width: 64%; background: var(--nb-step-done); }
.field.off { background: var(--nb-color-action-disabled); color: var(--nb-color-text-disabled); border-color: transparent; }
.hint { font-size: 12px; line-height: 16px; color: var(--nb-color-text-secondary); }
.hint.err { color: var(--nb-color-error-text); }
.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 170px), 1fr)); gap: var(--nb-stack-gap); }

.badge { height: 24px; padding: 0 10px; border-radius: var(--nb-radius-full); display: inline-flex; align-items: center;
  font-size: 12px; line-height: 16px; font-weight: 600; }
.list { background: var(--nb-color-surface-card); border-radius: 12px; box-shadow: var(--nb-shadow-card); overflow: hidden; }
.list div { display: flex; justify-content: space-between; gap: 12px; padding: 10px 12px; }
.list .hov { background: var(--nb-color-state-hover); }
.list .sel { background: var(--nb-color-action-selected); }
.link { color: var(--nb-link-fg); text-decoration: underline; text-underline-offset: 3px; }
.check { width: 20px; height: 20px; border-radius: var(--nb-radius-sm); display: inline-grid; place-items: center;
  background: var(--nb-checkbox-checked); color: var(--nb-checkbox-mark); font-size: 13px; font-weight: 700; }
.box { width: 20px; height: 20px; border-radius: var(--nb-radius-sm); border: 1.5px solid var(--nb-color-border-input); display: inline-block; }

/* Swatches */
.swatches { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; font-size: 13px; line-height: 18px; }
th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--nb-color-border-subtle); vertical-align: middle; }
th { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--nb-color-text-secondary); }
.chip { display: inline-flex; align-items: center; gap: 8px; }
.chip i { width: 28px; height: 20px; border-radius: 6px; display: inline-block; box-shadow: inset 0 0 0 1px oklch(50% 0 0 / 0.25); }

/* Density and type */
.dens { display: grid; gap: 12px; }
.dens > div { display: grid; grid-template-columns: minmax(0, 220px) 1fr; gap: 16px; align-items: center; padding: var(--nb-block-p);
  background: var(--nb-color-surface-card); border-radius: var(--nb-radius-block); box-shadow: var(--nb-shadow-card); }
@media (max-width: 640px) { .dens > div { grid-template-columns: 1fr; } }
.type { display: grid; gap: 4px; }
.type > div { display: grid; grid-template-columns: minmax(0, 200px) 1fr; gap: 16px; align-items: baseline; padding: 10px 0; border-bottom: 1px solid var(--nb-color-border-subtle); }
@media (max-width: 640px) { .type > div { grid-template-columns: 1fr; gap: 4px; } }

/* Ramps */
.ramps { display: grid; gap: 10px; }
.ramp-row { display: grid; grid-template-columns: 90px 1fr; gap: 12px; align-items: center; }
.ramp-steps { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); border-radius: 8px; overflow: hidden; min-width: 0; }
.ramp-steps i { height: 40px; display: block; position: relative; }
.ramp-steps i span { position: absolute; left: 4px; bottom: 2px; font: 10px/12px var(--nb-font-mono); font-style: normal; }

details { background: var(--nb-color-surface-card); border-radius: 12px; box-shadow: var(--nb-shadow-card); padding: 12px 16px; }
summary { cursor: pointer; font-weight: 600; }
details .scroll { overflow-x: auto; margin-top: 12px; }
.ok { color: var(--nb-color-success-text); font-weight: 600; }
.bad { color: var(--nb-color-error-text); font-weight: 600; }
:focus-visible { outline: var(--nb-focus-width) solid var(--nb-focus-ring); outline-offset: var(--nb-focus-offset); }
`;

function themePanel(theme, contrast) {
  const label = theme === 'light' ? 'Light · back-office default' : 'Dark · client app default';
  const r = (fg, bg) => {
    const row = contrast.find((x) => x.fg === fg && x.bg === bg);
    return row ? row.ratio.toFixed(2) : '';
  };
  const badge = (s) => `<span class="badge" style="background:${v(`${s}.fill`)};color:${v(`${s}.on-fill`)}">${s[0].toUpperCase() + s.slice(1)}</span>`;
  return `
<div class="theme" data-theme="${theme}" data-density="m">
  <div class="theme-head"><h3>${label}</h3><span class="muted mono">data-theme="${theme}"</span></div>

  <div class="stack"><h4>Surfaces</h4>
    <div class="ladder"><span class="lbl">surface.panel</span>
      <div class="card"><span class="lbl">surface.card</span>
        <div class="inset"><span class="lbl">surface.inset · a block inside a card</span></div>
      </div>
    </div>
  </div>

  <div class="stack"><h4>Text ramp on card</h4>
    <div class="ramp" style="background:${v('surface.card')};padding:12px;border-radius:12px;box-shadow:var(--nb-shadow-card)">
      <div><span>Primary · Account verified</span><span class="mono">${r('text.primary', 'surface.card')}:1</span></div>
      <div style="color:${v('text.secondary')}"><span>Secondary · Date of birth</span><span class="mono">${r('text.secondary', 'surface.card')}:1</span></div>
      <div style="color:${v('text.disabled')}"><span>Disabled · Resend code in 0:42</span><span class="mono">${r('text.disabled', 'surface.card')}:1</span></div>
    </div>
  </div>

  <div class="stack"><h4>Buttons · default, hover, pressed, focus</h4>
    <div class="row">
      <div class="cell"><button class="btn btn-primary" type="button">Verify Identity</button><span>default</span></div>
      <div class="cell"><button class="btn btn-primary hover" type="button">Verify Identity</button><span>hover</span></div>
      <div class="cell"><button class="btn btn-primary pressed" type="button">Verify Identity</button><span>pressed</span></div>
      <div class="cell"><button class="btn btn-primary focus" type="button">Verify Identity</button><span>focus</span></div>
    </div>
    <div class="row">
      <div class="cell"><button class="btn btn-secondary" type="button">Already Have an Account</button><span>secondary</span></div>
      <div class="cell"><button class="btn btn-secondary hover" type="button">Already Have an Account</button><span>hover</span></div>
      <div class="cell"><button class="btn btn-secondary pressed" type="button">Already Have an Account</button><span>pressed</span></div>
    </div>
    <div class="row">
      <div class="cell"><button class="btn btn-destructive" type="button">Reject Application</button><span>destructive</span></div>
      <div class="cell"><button class="btn btn-disabled" type="button" disabled>Continue</button><span>disabled</span></div>
    </div>
  </div>

  <div class="stack"><h4>Fields · default, active, valid, error, disabled</h4>
    <div class="fields">
      <div class="field-wrap"><div class="field empty"><span class="ico">✉</span>Enter your email</div><span class="hint">Default</span></div>
      <div class="field-wrap"><div class="field focused"><span class="ico">✉</span><span class="caret"></span></div><span class="hint">Active</span></div>
      <div class="field-wrap"><div class="field valid"><span class="ico">✉</span>lucia@example.com</div><span class="hint">Valid</span></div>
      <div class="field-wrap"><div class="field invalid"><span class="ico">✉</span>lucia@</div><span class="hint err">Enter an email like name@example.com</span></div>
      <div class="field-wrap"><div class="field off">Spain</div><span class="hint">Disabled: taken from your ID</span></div>
    </div>
    <div class="row"><span class="done">✓</span><span class="muted">8 characters minimum</span><span class="progress"><i></i></span></div>
  </div>

  <div class="stack"><h4>Selection, links, status</h4>
    <div class="list">
      <div><span>KYC-20318 · Lucía Fernández</span><span class="muted">In review</span></div>
      <div class="hov"><span>KYC-20319 · Oleksandr Bondarenko-Kravchuk</span><span class="muted">hover</span></div>
      <div class="sel"><span>KYC-20320 · Amara Okafor</span><span class="muted">selected</span></div>
    </div>
    <div class="row">
      <span class="check">✓</span><span class="box"></span>
      <a class="link" href="#tokens">Privacy Policy</a>
      ${['info', 'success', 'warning', 'error'].map(badge).join('')}
      <span class="badge" style="background:${v('tag.fill')};color:${v('tag.on-fill')}">Tag</span>
    </div>
    <div class="row mono"><span style="color:${v('money.positive')}">+€1,250.00</span><span style="color:${v('money.negative')}">−€86.40</span></div>
  </div>
</div>`;
}

function swatchTable() {
  const rows = ROLES.map(([role, light, dark, what]) => {
    const cell = (theme, ref) => {
      const c = resolve(theme, role);
      const alpha = c.alpha ?? 1;
      return `<span class="chip"><i style="background:${v(role)}" data-theme="${theme}"></i><span class="mono">${alpha < 1 ? `${ref}` : `${hex(c)}<br><span class="muted">${ref}</span>`}</span></span>`;
    };
    return `<tr><td class="mono">${esc(role)}</td><td>${cell('light', light)}</td><td>${cell('dark', dark)}</td><td class="muted">${esc(what)}</td></tr>`;
  }).join('');
  return `<div class="swatches"><table><thead><tr><th>Role</th><th>Light</th><th>Dark</th><th>For</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function densities() {
  return `<div class="dens">${DENSITIES.map((d) => `
    <div data-density="${d}">
      <div class="stack"><b>${d.toUpperCase()} · ${densityValue('control-h', d)} px controls</b><span class="muted">${esc(DENSITY_USE[d])}</span></div>
      <div class="row"><div class="field empty" style="flex:1 1 180px">Search by name or ID</div><button class="btn btn-primary" type="button">Apply</button><button class="btn btn-secondary" type="button">Reset</button></div>
    </div>`).join('')}</div>`;
}

function typeScale() {
  const step = Object.fromEntries(STEPS.map(([k, s, lh]) => [k, { s, lh }]));
  const weight = Object.fromEntries(WEIGHTS);
  const sample = {
    display: '$12,480.50', amount: '$200.00', heading: 'Verify your identity', 'title-lg': 'Application KYC-20320', title: 'Residence address',
    body: 'We need a photo of your ID and a short video selfie.', 'body-sm': 'Document matches the selfie. Address proof is older than 3 months.',
    label: 'Approve Application', button: 'Verify Identity', caption: 'Uploaded 21 Nov 2026, 14:32', 'caption-strong': 'NEED MORE INFO',
  };
  // A role added without a sample showed «undefined» on the page (found 2026-12-01 in the case study's shots).
  const missing = TYPE_ROLES.map(([role]) => role).filter((role) => !sample[role]);
  if (missing.length) throw new Error(`styles page: no type sample for ${missing.join(', ')}`);
  return `<div class="type">${TYPE_ROLES.map(([role, s, w, what]) => `
    <div><div class="stack"><b class="mono">${role}</b><span class="muted mono">${step[s].s}/${step[s].lh} · ${weight[w]}</span></div>
    <div style="font-size:${step[s].s}px;line-height:${step[s].lh}px;font-weight:${weight[w]}">${esc(sample[role])}<div class="muted" style="font-size:12px;line-height:16px;font-weight:400">${esc(what)}</div></div></div>`).join('')}</div>`;
}

function ramps() {
  return `<div class="ramps">${Object.entries(PRIMITIVES).filter(([g]) => g !== 'alpha').map(([group, steps]) => `
    <div class="ramp-row"><span class="mono">${group}</span><div class="ramp-steps">${Object.entries(steps).map(([s, c]) => {
      const ink = c.l > 0.62 ? '#000' : '#fff';
      return `<i style="background:${hex(c)}" title="${group}.${s} ${hex(c)}"><span style="color:${ink}">${s}</span></i>`;
    }).join('')}</div></div>`).join('')}</div>`;
}

function checksTables(checks, contrast) {
  const pairTable = (theme) => `<table><thead><tr><th></th><th>Rule</th><th>Foreground</th><th>Ground</th><th>Ratio</th><th>Min</th></tr></thead><tbody>${contrast[theme]
    .map((r) => `<tr><td class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓' : '✗'}</td><td>${esc(r.what)}</td><td class="mono">${esc(r.fg)}</td><td class="mono">${esc(r.bg)}</td><td class="mono">${r.ratio.toFixed(2)}</td><td class="mono">${r.min}</td></tr>`)
    .join('')}</tbody></table>`;
  const other = checks.rows.filter((r) => !r.group.startsWith('contrast') && !r.group.startsWith('distinct'));
  const otherTable = `<table><thead><tr><th></th><th>Group</th><th>Rule</th><th>Value</th></tr></thead><tbody>${other
    .map((r) => `<tr><td class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓' : '✗'}</td><td class="mono">${esc(r.group)}</td><td>${esc(r.what)}</td><td class="mono">${esc(r.detail)}</td></tr>`)
    .join('')}</tbody></table>`;
  return `
  <details><summary>Contrast and distinctness · light (${contrast.light.length})</summary><div class="scroll">${pairTable('light')}</div></details>
  <details><summary>Contrast and distinctness · dark (${contrast.dark.length})</summary><div class="scroll">${pairTable('dark')}</div></details>
  <details><summary>Order, shape and type (${other.length})</summary><div class="scroll">${otherTable}</div></details>`;
}

export function renderStylesPage({ tokensCss, darkDecls, checks, contrast }) {
  const passed = checks.rows.length - checks.failed.length;
  return `<title>NEON BANK Tokens</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap">
<style>
${tokensCss}
${PAGE_CSS.replace('DARK_DECLS', darkDecls)}
</style>
<div class="wrap">
  <header class="top">
    <div class="brand"><b>NE<i>O</i>N BANK</b><span class="muted">Design tokens</span></div>
    <p class="lede">Every colour, size and type style the client app and the back-office use, in both themes, generated from the value scripts in <code>packages/tokens</code>. Components here read the same CSS variables the products read.</p>
    <div class="summary">
      <span class="badge" style="background:${v(checks.failed.length ? 'error.fill' : 'success.fill')};color:${v(checks.failed.length ? 'error.on-fill' : 'success.on-fill')}">${passed} of ${checks.rows.length} checks pass</span>
      <span class="badge" style="background:${v('tag.fill')};color:${v('tag.on-fill')}">${ROLES.length} roles × ${THEMES.length} themes</span>
      <span class="badge" style="background:${v('tag.fill')};color:${v('tag.on-fill')}">3 densities</span>
    </div>
  </header>

  <section class="block" id="themes"><h2>The system in use</h2>
    <p class="note">From the NEON BANK design system in Figma: lavender is the action, white marks the active field and keyboard focus (near-black in light), lime means done and carries the brand (icons, caret, links, progress), red is an error. The dark theme follows the mockups; the light theme is derived. Hover exists for the back-office only. Names in the samples are invented.</p>
    <div class="pair">${THEMES.map((t) => themePanel(t, contrast[t])).join('')}</div>
  </section>

  <section class="block" id="tokens"><h2>Colour roles</h2>
    <p class="note">Components and screens use roles only; in Tailwind no other colour exists. Each role points at a primitive per theme.</p>
    ${swatchTable()}
  </section>

  <section class="block" id="density"><h2>Density</h2>
    <p class="note">A block sets its density with <code>data-density</code>; everything inside follows. Each density is designed whole, and the checks require S &lt; M &lt; L in every size.</p>
    ${densities()}
  </section>

  <section class="block" id="type"><h2>Type</h2>
    <p class="note">Inter, one short scale, nothing below 12 px, line heights on the 4 px grid.</p>
    ${typeScale()}
  </section>

  <section class="block" id="primitives"><h2>Primitives</h2>
    <p class="note">Hue ramps on shared lightness steps, so <code>lime.700</code> and <code>red.700</code> weigh the same. Never used by components directly.</p>
    ${ramps()}
  </section>

  <section class="block" id="checks"><h2>Checks</h2>
    <p class="note">The build fails on any of these. A self-test breaks one rule of each kind on purpose and fails if a check stays green.</p>
    ${checksTables(checks, contrast)}
  </section>
</div>`;
}
