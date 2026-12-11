// Extensible theme catalog backed by the ThemeCAD-generated manifest
// (`./theme-manifest.js`) and `styles/tokens.css`.
//
// Adding a `theme` block to `theme.themecad.js` and re-running
// `npm run themes` (`node .themecad/themecad.mjs solve theme.themecad.js --strict --json`)
// updates every theme picker, swatch chip, and the `T` shortcut automatically.
//
// A "style" is a flat object of colours ('#rrggbb' strings), numbers and
// booleans. The renderer modules (SceneManager, LatticeView, PieceView,
// HighlightLayer) each read the keys they care about in their setStyle().
// Colours come from `styles/tokens.css` (via `core/cssTheme.js`); non-colour
// 3D material & lighting scalars live in `SCENE_SCALARS` below.

import {
  themes as MANIFEST_THEMES,
  themeIds as MANIFEST_THEME_IDS,
  defaultTheme,
  getTheme as getManifestTheme,
  applyTheme as applyManifestTheme,
} from './theme-manifest.js';

export const DEFAULT_THEME = defaultTheme;
export const THEME_LIST = MANIFEST_THEMES;
export const THEME_IDS = MANIFEST_THEME_IDS;

const DARK_THEMES = MANIFEST_THEMES.filter((t) => t.colorScheme === 'dark');
const LIGHT_THEMES = MANIFEST_THEMES.filter((t) => t.colorScheme === 'light');

/** Grouped theme entries for pickers and popovers. */
export const THEME_GROUPS = Object.freeze(
  [
    DARK_THEMES.length ? ['Dark themes', DARK_THEMES] : null,
    LIGHT_THEMES.length ? ['Light themes', LIGHT_THEMES] : null,
  ].filter(Boolean)
);

/** Legacy theme id aliases so saved localStorage settings migrate cleanly. */
const LEGACY_ALIASES = Object.freeze({
  midnight: 'mainMenu',
  dark: 'mainMenu',
  slate: 'mainMenu',
  cosmic: 'mainMenu',
  glass: 'newGame',
  light: 'newGame',
  paper: 'newGame',
  contrast: 'hardcoreMode',
  highContrast: 'hardcoreMode',
  neon: 'synthwave',
  vaporwave: 'synthwave',
  blueprint: 'hydroZone',
  aegean: 'hydroZone',
  nile: 'hydroZone',
  forest: 'jungleBiome',
  emeraldCavern: 'jungleBiome',
  amazonia: 'jungleBiome',
  terracotta: 'questLog',
  ochrePaper: 'questLog',
  matcha: 'powerUp',
  solarpunk: 'powerUp',
  saveRoom: 'hydroZone',
  voidRunner: 'mainMenu',
  finalBoss: 'synthwave',
  lavaLevel: 'synthwave',
  rainbowRoad: 'questLog',
});

/** Normalize a theme id (resolving legacy aliases and falling back to DEFAULT_THEME). */
export function normalizeThemeId(name) {
  const mapped = LEGACY_ALIASES[name] ?? name;
  return getManifestTheme(mapped) ? mapped : DEFAULT_THEME;
}

export function getTheme(name) {
  return getManifestTheme(normalizeThemeId(name));
}

/** Apply a theme onto <html> (sets data-theme and color-scheme) via ThemeCAD manifest. */
export function applyTheme(name, root = globalThis.document?.documentElement) {
  const id = normalizeThemeId(name);
  if (root) applyManifestTheme(id, root);
  return id;
}

/** Every tweakable setting, grouped the way the Appearance dialog shows them. */
export const STYLE_FIELDS = [
  // Board
  { key: 'background', group: 'Board', label: 'Background', type: 'color' },
  { key: 'fog', group: 'Board', label: 'Depth fog', type: 'check' },
  { key: 'latticeColor', group: 'Board', label: 'Cell colour', type: 'color' },
  {
    key: 'latticeOpacity',
    group: 'Board',
    label: 'Cell opacity',
    type: 'range',
    min: 0,
    max: 1,
    step: 0.01,
  },
  { key: 'frameColor', group: 'Board', label: 'Frame', type: 'color' },
  { key: 'plateColor', group: 'Board', label: 'Level plates', type: 'color' },
  {
    key: 'plateOpacity',
    group: 'Board',
    label: 'Plate opacity',
    type: 'range',
    min: 0,
    max: 1,
    step: 0.01,
  },
  {
    key: 'ghostLevel',
    group: 'Board',
    label: 'Ghosted visibility',
    type: 'range',
    min: 0,
    max: 0.8,
    step: 0.01,
  },
  // Pieces
  { key: 'redColor', group: 'Pieces', label: 'Red pieces', type: 'color' },
  { key: 'blackColor', group: 'Pieces', label: 'Black pieces', type: 'color' },
  {
    key: 'pieceRoughness',
    group: 'Pieces',
    label: 'Roughness',
    type: 'range',
    min: 0,
    max: 1,
    step: 0.01,
  },
  {
    key: 'pieceMetalness',
    group: 'Pieces',
    label: 'Metalness',
    type: 'range',
    min: 0,
    max: 1,
    step: 0.01,
  },
  { key: 'kingGlowColor', group: 'Pieces', label: 'King glow colour', type: 'color' },
  {
    key: 'kingGlow',
    group: 'Pieces',
    label: 'King glow',
    type: 'range',
    min: 0,
    max: 2,
    step: 0.05,
  },
  // Highlights
  { key: 'moveColor', group: 'Highlights', label: 'Legal move', type: 'color' },
  { key: 'captureColor', group: 'Highlights', label: 'Capture', type: 'color' },
  { key: 'finalColor', group: 'Highlights', label: 'Chain end', type: 'color' },
  { key: 'hoverColor', group: 'Highlights', label: 'Hover', type: 'color' },
  { key: 'lastMoveColor', group: 'Highlights', label: 'Last move trail', type: 'color' },
  {
    key: 'highlightOpacity',
    group: 'Highlights',
    label: 'Highlight opacity',
    type: 'range',
    min: 0.1,
    max: 1,
    step: 0.01,
  },
  // Lighting
  { key: 'skyColor', group: 'Lighting', label: 'Ambient (sky)', type: 'color' },
  { key: 'groundColor', group: 'Lighting', label: 'Ambient (ground)', type: 'color' },
  {
    key: 'ambientIntensity',
    group: 'Lighting',
    label: 'Ambient intensity',
    type: 'range',
    min: 0,
    max: 3,
    step: 0.05,
  },
  { key: 'sunColor', group: 'Lighting', label: 'Key light', type: 'color' },
  {
    key: 'sunIntensity',
    group: 'Lighting',
    label: 'Key intensity',
    type: 'range',
    min: 0,
    max: 4,
    step: 0.05,
  },
  { key: 'fillColor', group: 'Lighting', label: 'Fill light', type: 'color' },
  {
    key: 'fillIntensity',
    group: 'Lighting',
    label: 'Fill intensity',
    type: 'range',
    min: 0,
    max: 2,
    step: 0.05,
  },
  {
    key: 'exposure',
    group: 'Lighting',
    label: 'Exposure',
    type: 'range',
    min: 0.3,
    max: 2.5,
    step: 0.05,
  },
  { key: 'shadows', group: 'Lighting', label: 'Shadows', type: 'check' },
];

// Default scalar & fallback colour baseline (mainMenu); colours are overridden
// by styles/tokens.css via core/cssTheme.js for every theme in the manifest.
const BASE = {
  background: '#15181f',
  fog: true,
  latticeColor: '#8fb3d9',
  latticeOpacity: 0.26,
  frameColor: '#8a7a66',
  plateColor: '#2b313d',
  plateOpacity: 0.35,
  ghostLevel: 0.2,
  redColor: '#c93b30',
  blackColor: '#2b2b32',
  pieceRoughness: 0.42,
  pieceMetalness: 0.2,
  kingGlowColor: '#ffd27a',
  kingGlow: 0.35,
  moveColor: '#5cff9a',
  captureColor: '#ffb347',
  finalColor: '#a8ffd0',
  hoverColor: '#e8f4ff',
  lastMoveColor: '#6fa8ff',
  highlightOpacity: 0.9,
  skyColor: '#dfe8ff',
  groundColor: '#2a2320',
  ambientIntensity: 0.9,
  sunColor: '#ffffff',
  sunIntensity: 1.7,
  fillColor: '#9db4ff',
  fillIntensity: 0.4,
  exposure: 1,
  shadows: true,
};

/** Optional per-theme 3D material & lighting scalar overrides (non-colour). */
const SCENE_SCALARS = {
  classic: {
    latticeOpacity: 0.3,
    plateOpacity: 0.5,
    pieceRoughness: 0.55,
    pieceMetalness: 0.05,
    kingGlow: 0.3,
    ambientIntensity: 0.95,
    sunIntensity: 1.6,
    fillIntensity: 0.35,
    exposure: 1.05,
  },
  synthwave: {
    latticeOpacity: 0.16,
    plateOpacity: 0.55,
    ghostLevel: 0.12,
    pieceRoughness: 0.2,
    pieceMetalness: 0.6,
    kingGlow: 1.3,
    highlightOpacity: 1,
    ambientIntensity: 0.8,
    sunIntensity: 1.2,
    fillIntensity: 0.9,
    exposure: 1.15,
    shadows: false,
  },
  jungleBiome: {
    latticeOpacity: 0.22,
    plateOpacity: 0.5,
    pieceRoughness: 0.5,
    pieceMetalness: 0.1,
    kingGlow: 0.4,
    sunIntensity: 1.6,
  },
  hydroZone: {
    latticeOpacity: 0.22,
    plateOpacity: 0.42,
    pieceRoughness: 0.34,
    pieceMetalness: 0.28,
    kingGlow: 0.55,
    ambientIntensity: 0.95,
    sunIntensity: 1.6,
    fillIntensity: 0.55,
    exposure: 1.05,
  },
  rosewood: {
    latticeOpacity: 0.24,
    plateOpacity: 0.48,
    pieceRoughness: 0.38,
    pieceMetalness: 0.22,
    kingGlow: 0.45,
    ambientIntensity: 0.95,
    sunIntensity: 1.65,
    fillIntensity: 0.45,
    exposure: 1.04,
  },
  marble: {
    latticeOpacity: 0.2,
    plateOpacity: 0.4,
    ghostLevel: 0.25,
    pieceRoughness: 0.3,
    pieceMetalness: 0.1,
    kingGlow: 0.3,
    ambientIntensity: 1.0,
    sunIntensity: 1.5,
    fillIntensity: 0.45,
  },
  ivory: {
    latticeOpacity: 0.28,
    plateOpacity: 0.45,
    pieceRoughness: 0.55,
    pieceMetalness: 0,
    kingGlow: 0.3,
    ambientIntensity: 1.0,
    sunIntensity: 1.6,
    fillIntensity: 0.3,
    exposure: 1.05,
  },
  hardcoreMode: {
    fog: false,
    latticeOpacity: 0.5,
    plateOpacity: 0.7,
    ghostLevel: 0.08,
    pieceRoughness: 0.6,
    pieceMetalness: 0,
    kingGlow: 1.2,
    highlightOpacity: 1,
    ambientIntensity: 1.6,
    sunIntensity: 2.0,
    fillIntensity: 0.8,
    exposure: 1.1,
    shadows: false,
  },
  newGame: {
    fog: false,
    latticeOpacity: 0.35,
    plateOpacity: 0.45,
    ghostLevel: 0.4,
    pieceRoughness: 0.15,
    pieceMetalness: 0.1,
    kingGlow: 0.25,
    highlightOpacity: 0.85,
    ambientIntensity: 1.2,
    sunIntensity: 1.3,
    fillIntensity: 0.5,
  },
  questLog: {
    fog: false,
    latticeOpacity: 0.32,
    plateOpacity: 0.48,
    ghostLevel: 0.35,
    pieceRoughness: 0.52,
    pieceMetalness: 0.06,
    kingGlow: 0.3,
    highlightOpacity: 0.88,
    ambientIntensity: 1.15,
    sunIntensity: 1.45,
    fillIntensity: 0.45,
  },
  powerUp: {
    fog: false,
    latticeOpacity: 0.32,
    plateOpacity: 0.46,
    ghostLevel: 0.36,
    pieceRoughness: 0.48,
    pieceMetalness: 0.08,
    kingGlow: 0.3,
    highlightOpacity: 0.88,
    ambientIntensity: 1.15,
    sunIntensity: 1.4,
    fillIntensity: 0.48,
  },
};

/** Dynamic theme dictionary generated from theme-manifest.js + scalar profiles. */
export const THEMES = Object.freeze(
  Object.fromEntries(
    MANIFEST_THEMES.map((t) => {
      const lightDefaults =
        t.colorScheme === 'light'
          ? { fog: false, ambientIntensity: 1.15, sunIntensity: 1.4, ghostLevel: 0.36 }
          : null;
      return [
        t.id,
        {
          ...BASE,
          ...lightDefaults,
          ...SCENE_SCALARS[t.id],
          id: t.id,
          label: t.label,
          colorScheme: t.colorScheme,
          swatches: t.swatches,
        },
      ];
    })
  )
);

/**
 * Merge a preset with an optional CSS token layer and per-key user overrides
 * (unknown keys are ignored). Precedence: BASE → preset → css → overrides.
 */
export function resolveStyle(theme = DEFAULT_THEME, overrides = {}, css = null) {
  const id = normalizeThemeId(theme);
  const base = THEMES[id] ?? THEMES[DEFAULT_THEME];
  const out = { ...BASE, ...base };
  for (const layer of [css, overrides]) {
    if (!layer) continue;
    for (const f of STYLE_FIELDS) if (layer[f.key] !== undefined) out[f.key] = layer[f.key];
  }
  return out;
}

/** Name of the preset after `name` in the manifest (wraps around). */
export function nextTheme(name) {
  const id = normalizeThemeId(name);
  const i = MANIFEST_THEME_IDS.indexOf(id);
  return MANIFEST_THEME_IDS[(i + 1) % MANIFEST_THEME_IDS.length];
}
