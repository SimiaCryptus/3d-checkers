// Bridge between the CSS theme tokens (styles/themes.css, designed in
// styles/theme_design.html) and the renderer "style" objects used by
// SceneManager / LatticeView / PieceView / HighlightLayer.
//
// Two kinds of custom property are read:
//   --color-*  colour tokens (exported by the Point-CAD designer)
//   --scene-*  scalar tokens: opacities, intensities, on/off flags
//
// Themes are read by probing a hidden element carrying data-theme="<name>",
// so any theme can be resolved regardless of which one is active on <html>.
// Precedence (see resolveStyle): BASE → JS preset → CSS tokens → user overrides.

import { STYLE_FIELDS, normalizeThemeId } from './themes.js';

/** style key → CSS custom property. */
export const SCENE_TOKENS = {
  background: '--color-canvas', // shared with the HUD body background
  fog: '--scene-fog',
  latticeColor: '--color-scene-lattice',
  latticeOpacity: '--scene-lattice-opacity',
  frameColor: '--color-scene-frame',
  plateColor: '--color-scene-plate',
  plateOpacity: '--scene-plate-opacity',
  ghostLevel: '--scene-ghost-level',
  redColor: '--color-player-red', // shared with the HUD red stripe
  blackColor: '--color-scene-piece-black',
  pieceRoughness: '--scene-piece-roughness',
  pieceMetalness: '--scene-piece-metalness',
  kingGlowColor: '--color-scene-king-glow',
  kingGlow: '--scene-king-glow',
  moveColor: '--color-scene-move',
  captureColor: '--color-scene-capture',
  finalColor: '--color-scene-final',
  hoverColor: '--color-scene-hover',
  lastMoveColor: '--color-scene-last-move',
  highlightOpacity: '--scene-highlight-opacity',
  skyColor: '--color-scene-sky',
  groundColor: '--color-scene-ground',
  ambientIntensity: '--scene-ambient-intensity',
  sunColor: '--color-scene-sun',
  sunIntensity: '--scene-sun-intensity',
  fillColor: '--color-scene-fill',
  fillIntensity: '--scene-fill-intensity',
  exposure: '--scene-exposure',
  shadows: '--scene-shadows',
};

/** Tokens owned by the HUD part of the palette (not re-emitted by sceneCss by default). */
export const SHARED_TOKENS = new Set(['--color-canvas', '--color-player-red']);

const FIELD_BY_KEY = new Map(STYLE_FIELDS.map((f) => [f.key, f]));
const hasDom = () => typeof document !== 'undefined' && !!document.body;

let ctx2d = null;
/** Any CSS colour (hex, rgb, oklch, color-mix, …) → '#rrggbb', or undefined. */
export function cssColorToHex(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return undefined;
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
  if (m) {
    let h = m[1].toLowerCase();
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    return '#' + h;
  }
  if (typeof CSS !== 'undefined' && CSS.supports && !CSS.supports('color', s)) return undefined;
  if (!hasDom()) return undefined;
  if (!ctx2d) {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    ctx2d = c.getContext('2d', { willReadFrequently: true });
    if (!ctx2d) return undefined;
  }
  ctx2d.clearRect(0, 0, 1, 1);
  ctx2d.fillStyle = '#000';
  ctx2d.fillStyle = s; // gamut-mapped to sRGB by the canvas
  ctx2d.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx2d.getImageData(0, 0, 1, 1).data;
  return '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('');
}

/** Parse one raw custom-property value according to its STYLE_FIELDS entry. */
export function parseToken(raw, field) {
  const s = String(raw ?? '').trim();
  if (!s) return undefined;
  if (field.type === 'color') return cssColorToHex(s);
  if (field.type === 'check') return !/^(0|false|off|no|none)$/i.test(s);
  const n = parseFloat(s);
  if (!Number.isFinite(n)) return undefined;
  return Math.max(field.min ?? -Infinity, Math.min(field.max ?? Infinity, n));
}

/** Format a style value as a custom-property value. */
export function formatToken(value, field) {
  if (field.type === 'check') return value ? '1' : '0';
  if (field.type === 'range') return String(+(+value).toFixed(3));
  return String(value);
}

const cache = new Map();
/** Forget cached reads (call after injecting / editing theme CSS at runtime). */
export function invalidateSceneStyles() {
  cache.clear();
}

/**
 * Read the scene style keys a CSS theme defines. Returns a partial style
 * object (only keys whose token is present and valid); {} without a DOM.
 */
export function readSceneStyle(theme) {
  if (!hasDom()) return {};
  const id = normalizeThemeId(theme);
  if (cache.has(id)) return cache.get(id);
  const probe = document.createElement('div');
  probe.setAttribute('data-theme', id);
  probe.setAttribute('aria-hidden', 'true');
  probe.hidden = true; // computed custom properties still resolve under display:none
  document.body.appendChild(probe);
  const cs = getComputedStyle(probe);
  const out = {};
  for (const [key, prop] of Object.entries(SCENE_TOKENS)) {
    const field = FIELD_BY_KEY.get(key);
    if (!field) continue;
    const v = parseToken(cs.getPropertyValue(prop), field);
    if (v !== undefined) out[key] = v;
  }
  probe.remove();
  cache.set(id, out);
  return out;
}

/**
 * Emit a [data-theme] block for the given style object.
 * { colors, scalars } choose token kinds; `shared` also emits the HUD-owned tokens.
 */
export function sceneCss(theme, style, { colors = true, scalars = true, shared = false } = {}) {
  const lines = [];
  for (const f of STYLE_FIELDS) {
    const prop = SCENE_TOKENS[f.key];
    if (!prop || style[f.key] === undefined) continue;
    const isColor = f.type === 'color';
    if ((isColor && !colors) || (!isColor && !scalars)) continue;
    if (!shared && SHARED_TOKENS.has(prop)) continue;
    lines.push(`    ${prop}: ${formatToken(style[f.key], f)};`);
  }
  return `[data-theme="${theme}"] {\n${lines.join('\n')}\n}\n`;
}
