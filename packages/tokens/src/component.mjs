/*
 * Component tokens: what a component reads. They point at roles (colour) and density tokens (shape), never at
 * primitives, so a theme or density switch reaches every component without touching it.
 */

// [token, role or shape token, what it is for]
export const COMPONENT_COLOR = [
  ['button.primary.bg', 'action.primary', 'Primary button fill'],
  ['button.primary.fg', 'action.on-primary', 'Primary button text'],
  ['button.secondary.border', 'border.input', 'Secondary (outline) button edge'],
  ['button.secondary.fg', 'text.primary', 'Secondary button text'],
  ['button.destructive.bg', 'destructive.fill', 'Destructive button fill'],
  ['button.destructive.fg', 'destructive.on-fill', 'Destructive button text'],
  ['button.disabled.bg', 'action.disabled', 'Disabled button fill'],
  ['button.disabled.fg', 'text.disabled', 'Disabled button text'],
  ['field.bg', 'surface.field', 'Field fill'],
  ['field.border', 'border.input', 'Field edge'],
  ['field.border-focus', 'action.strong', 'Field edge while focused'],
  ['field.border-error', 'error.text', 'Field edge when the value is wrong'],
  ['field.fg', 'text.primary', 'Field value'],
  ['field.placeholder', 'text.placeholder', 'Field placeholder'],
  ['checkbox.checked', 'action.primary', 'Checked box fill'],
  ['checkbox.mark', 'action.on-primary', 'Check mark on the fill'],
  ['focus.ring', 'focus.ring', 'Keyboard focus ring'],
  ['step.done', 'action.strong', 'Completed step mark'],
  ['badge.info.bg', 'info.fill', 'Info badge fill'],
  ['badge.info.fg', 'info.on-fill', 'Info badge text'],
  ['badge.success.bg', 'success.fill', 'Success badge fill'],
  ['badge.success.fg', 'success.on-fill', 'Success badge text'],
  ['badge.warning.bg', 'warning.fill', 'Warning badge fill'],
  ['badge.warning.fg', 'warning.on-fill', 'Warning badge text'],
  ['badge.error.bg', 'error.fill', 'Error badge fill'],
  ['badge.error.fg', 'error.on-fill', 'Error badge text'],
];

export const COMPONENT_SHAPE = [
  ['button.height', 'control-h', 'Button height'],
  ['button.padding-x', 'control-px', 'Button side padding'],
  ['button.radius', 'radius-full', 'Button radius: the brand pill'],
  ['field.height', 'control-h', 'Field height'],
  ['field.padding-x', 'field-px', 'Field side padding'],
  ['field.radius', 'radius-control', 'Field radius'],
  ['card.padding', 'block-p', 'Card padding'],
  ['card.radius', 'radius-block', 'Card radius'],
];
