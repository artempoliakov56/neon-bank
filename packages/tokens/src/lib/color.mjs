/*
 * Colour helpers shared by the value scripts.
 *
 * Colours are authored in OKLCH (perceptual lightness, chroma, hue). Out-of-gamut colours are brought into sRGB by
 * lowering chroma only, so lightness and hue stay as authored. Contrast is WCAG 2 (the ratio browsers and audits use).
 * The maths comes from culori; this file only fixes how we use it.
 */
import { clampChroma, converter, differenceCiede2000, formatHex, wcagContrast } from 'culori';

const ciede2000 = differenceCiede2000();

/** Perceived colour difference (CIEDE2000): sees hue, which a contrast ratio does not (lime vs white ≈ same luminance). */
export const deltaE = (a, b) => ciede2000(inGamut({ ...a, alpha: 1 }), inGamut({ ...b, alpha: 1 }));

const toRgb = converter('rgb');

/** An OKLCH colour. `alpha` below 1 makes a translucent role (hover washes, overlays). */
export const oklch = (l, c, h, alpha = 1) => ({ mode: 'oklch', l, c, h, alpha });

/** The colour inside sRGB, chroma lowered if needed. */
export const inGamut = (color) => clampChroma(color, 'oklch');

/** `#rrggbb` of the opaque part (for reports and Figma). */
export const hex = (color) => formatHex(inGamut({ ...color, alpha: 1 }));

/** CSS `oklch()` of the colour as shipped. */
export function css(color) {
  const g = inGamut(color);
  const a = color.alpha ?? 1;
  const h = Number.isFinite(g.h) ? g.h : 0;
  return `oklch(${(g.l * 100).toFixed(2)}% ${g.c.toFixed(4)} ${h.toFixed(2)}${a < 1 ? ` / ${a}` : ''})`;
}

/** A translucent colour laid over an opaque ground, as the browser composites it (in sRGB). */
export function over(fg, ground) {
  const a = fg.alpha ?? 1;
  const f = toRgb(inGamut({ ...fg, alpha: 1 }));
  const b = toRgb(inGamut({ ...ground, alpha: 1 }));
  const mix = (x, y) => x * a + y * (1 - a);
  return { mode: 'rgb', r: mix(f.r, b.r), g: mix(f.g, b.g), b: mix(f.b, b.b), alpha: 1 };
}

/** WCAG 2 contrast ratio of two opaque colours. */
export const contrast = (a, b) => wcagContrast(inGamut({ ...a, alpha: 1 }), inGamut({ ...b, alpha: 1 }));
