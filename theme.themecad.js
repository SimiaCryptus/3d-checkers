// ThemeCAD theme module for 3D Checkers — open in https://pcad.cognotik.com/
// or solve directly with: node .themecad/themecad.mjs solve theme.themecad.js --strict --json
export default {
  project: '3D Checkers',

  output: {
    css: 'styles/tokens.css',
    manifest: 'src/core/theme-manifest.js',
    prefix: 'color-',
    format: 'oklch',
    scope: ':root',
    switchMode: ['attribute'],
    defaultTheme: 'midnight',
    fallback: false,
  },

  pcad: `# 3D Checkers — parametric OKLab colour system (12 themes across dark & light polarities)
# Controls both the HUD stylesheets and the Three.js 3D scene via CSS custom properties.
space oklab
units none deg
gamut srgb

var s1Step       = -0.02  locked  # canvas -> surface1 (side panel / view controls)
var s2Step       = 0.04   locked  # canvas -> surface2 (dialogs / dropdown lists)
var accentDH     = 155    locked  # colour-theory hue harmony from brand (180 comp, +-150 split, +-120 triadic)
var accentC      = 0.13   locked  # secondary accent chroma
var accentL      = 0.78   locked  # target lightness for secondary accent
var textL        = 0.94   locked  # target lightness for primary body text
var mutedL       = 0.74   locked  # target lightness for muted labels & hints
var borderL      = 0.54   locked  # target lightness for UI borders
var onBrandL     = 0.18   locked  # target lightness for text on primary buttons
var textFloor    = 7      locked  # AAA body text
var mutedFloor   = 4.5    locked  # AA muted labels & hints
var borderFloor  = 3      locked  # UI borders
var onBrandFloor = 4.5    locked  # AA text on primary buttons

# ---- inputs (midnight = default) ----------------------------------------
point canvas          at #15181f              anchor      # html/body & 3D scene background
point brand           at #5cff9a              anchor      # primary buttons, active tabs, thinking label
point playerRed       at #c93b30              anchor      # Red player pieces & HUD stripe
point playerBlack     at #6f7485              anchor      # Black player HUD stripe
point scenePieceBlack at #2b2b32              anchor      # Black 3D pieces
point sceneLattice    at #8fb3d9              anchor      # 3D board cells
point sceneFrame      at #8a7a66              anchor      # 3D wireframe cage
point scenePlate      at #2b313d              anchor      # 3D level plates
point sceneKingGlow   at #ffd27a              anchor      # King emissive glow
point sceneMove       at #5cff9a              anchor      # Legal move highlight
point sceneCapture    at #ffb347              anchor      # Capture highlight
point sceneFinal      at #a8ffd0              anchor      # Multi-jump chain end
point sceneHover      at #e8f4ff              anchor      # Hover highlight
point sceneLastMove   at #6fa8ff              anchor      # Last move trail
point sceneSky        at #dfe8ff              anchor      # Hemisphere sky light
point sceneGround     at #2a2320              anchor      # Hemisphere ground light
point sceneSun        at #ffffff              anchor      # Key directional light
point sceneFill       at #9db4ff              anchor      # Fill directional light
point readingGray     at oklch(90% 0.01 260)  orientation # Hue/chroma family for text & borders

# ---- derived outputs (seeds = midnight) ---------------------------------
point surface1  at oklch(19% 0.015 267)  derived  # side panel & view controls
point surface2  at oklch(25% 0.015 267)  derived  # modal dialogs & select lists
point text      at oklch(94% 0.01 260)   derived  # primary HUD copy
point textMuted at oklch(74% 0.01 260)   derived  # secondary captions & hints
point border    at oklch(54% 0.01 260)   derived  # panel & control outlines
point accent    at oklch(78% 0.13 308)   derived  # colour-theory harmony secondary accent
point onBrand   at oklch(18% 0.015 153)  derived  # text on primary / active buttons

# ---- surfaces: lightness offsets from canvas, canvas hue & chroma -------
dL canvas surface1 = s1Step
dL canvas surface2 = s2Step
lock H canvas surface1 surface2 weight 0.3
lock C canvas surface1 surface2 weight 0.3

# ---- reading family: tinted neutral text, muted & borders ---------------
lock H readingGray text textMuted border weight 0.3
lock C readingGray text textMuted border weight 0.3
L text      = textL   weight 0.2
L textMuted = mutedL  weight 0.2
L border    = borderL weight 0.2
contrast text canvas      >= textFloor
contrast textMuted canvas >= mutedFloor
contrast border canvas    >= borderFloor

# ---- colour-theory secondary accent -------------------------------------
dH brand accent = accentDH
C accent = accentC
L accent = accentL weight 0.2
contrast accent canvas >= 4.5

# ---- on-brand foreground ------------------------------------------------
lock H brand onBrand weight 0.2
C onBrand = 0.015
L onBrand = onBrandL weight 0.2
contrast onBrand brand >= onBrandFloor

# =========================================================================
# DARK THEMES
# =========================================================================

theme midnight {
  canvas at #15181f
  brand  at #5cff9a
}

theme classic {
  canvas          at #1b1510
  brand           at #d6a86e
  playerRed       at #b3332a
  playerBlack     at #7a6a55
  scenePieceBlack at #2a2420
  sceneLattice    at #d6a86e
  sceneFrame      at #6b4a2b
  scenePlate      at #3d2c1c
  sceneKingGlow   at #ffcf70
  sceneMove       at #5cff9a
  sceneCapture    at #ffb347
  sceneFinal      at #a8ffd0
  sceneHover      at #fff1d8
  sceneLastMove   at #7fb2ff
  sceneSky        at #ffe7c6
  sceneGround     at #3a2a1c
  sceneSun        at #fff0dc
  sceneFill       at #b8c6e6
  readingGray     at oklch(94% 0.012 60)
  var s1Step   = 0.025
  var s2Step   = 0.07
  var accentDH = 180
  var accentC  = 0.12
  var accentL  = 0.76
  surface1  at oklch(23% 0.014 62)
  surface2  at oklch(27% 0.014 62)
  text      at oklch(94% 0.012 60)
  textMuted at oklch(74% 0.012 60)
  border    at oklch(54% 0.012 60)
  accent    at oklch(76% 0.12 252)
  onBrand   at oklch(18% 0.015 72)
}

theme neon {
  canvas          at #06080f
  brand           at #00ffb3
  playerRed       at #ff2f6d
  playerBlack     at #5468a3
  scenePieceBlack at #1c2140
  sceneLattice    at #2fb6ff
  sceneFrame      at #ff3fd0
  scenePlate      at #0c1430
  sceneKingGlow   at #00ffe1
  sceneMove       at #00ffb3
  sceneCapture    at #ff8a00
  sceneFinal      at #c8fff0
  sceneHover      at #ffffff
  sceneLastMove   at #8a7dff
  sceneSky        at #3a5bff
  sceneGround     at #12001f
  sceneSun        at #c8f0ff
  sceneFill       at #ff40c0
  readingGray     at oklch(95% 0.02 260)
  var s1Step   = 0.03
  var s2Step   = 0.07
  var accentDH = 180
  var accentC  = 0.20
  var accentL  = 0.72
  surface1  at oklch(17% 0.016 269)
  surface2  at oklch(21% 0.016 269)
  text      at oklch(94% 0.02 260)
  textMuted at oklch(74% 0.02 260)
  border    at oklch(54% 0.02 260)
  accent    at oklch(72% 0.20 343)
  onBrand   at oklch(18% 0.015 163)
}

theme forest {
  canvas          at #0f1e18
  brand           at #b6ff5c
  playerRed       at #c6463a
  playerBlack     at #4d695b
  scenePieceBlack at #1c2620
  sceneLattice    at #7fcaa2
  sceneFrame      at #3b5b45
  scenePlate      at #163021
  sceneKingGlow   at #ffe28a
  sceneMove       at #b6ff5c
  sceneCapture    at #ff9f43
  sceneFinal      at #e0ffb0
  sceneHover      at #f0fff4
  sceneLastMove   at #7bd6ff
  sceneSky        at #d6f0dc
  sceneGround     at #14261b
  sceneSun        at #fff6d8
  sceneFill       at #6fb08a
  readingGray     at oklch(96% 0.015 160)
  var s1Step   = -0.03
  var s2Step   = 0.035
  var accentDH = 120
  var accentC  = 0.13
  var accentL  = 0.78
  surface1  at oklch(19% 0.024 167)
  surface2  at oklch(25% 0.024 167)
  text      at oklch(94% 0.015 160)
  textMuted at oklch(74% 0.015 160)
  border    at oklch(54% 0.015 160)
  accent    at oklch(78% 0.13 250)
  onBrand   at oklch(18% 0.015 130)
}

theme blueprint {
  canvas          at oklch(22% 0.062 252)
  brand           at oklch(84% 0.135 202)
  playerRed       at oklch(66% 0.185 38)
  playerBlack     at oklch(72% 0.06 235)
  scenePieceBlack at oklch(28% 0.055 256)
  sceneLattice    at oklch(86% 0.055 225)
  sceneFrame      at oklch(74% 0.11 205)
  scenePlate      at oklch(29% 0.068 250)
  sceneKingGlow   at oklch(88% 0.145 84)
  sceneMove       at oklch(84% 0.135 202)
  sceneCapture    at oklch(80% 0.165 65)
  sceneFinal      at oklch(92% 0.09 195)
  sceneHover      at oklch(97% 0.02 220)
  sceneLastMove   at oklch(82% 0.13 92)
  sceneSky        at oklch(92% 0.045 235)
  sceneGround     at oklch(24% 0.05 255)
  sceneSun        at oklch(98% 0.015 220)
  sceneFill       at oklch(78% 0.11 210)
  readingGray     at oklch(94% 0.022 242)
  var s1Step   = 0.035
  var s2Step   = 0.075
  var accentDH = 180
  var accentC  = 0.14
  var accentL  = 0.80
  surface1  at oklch(25.5% 0.062 252)
  surface2  at oklch(29.5% 0.062 252)
  text      at oklch(94% 0.022 242)
  textMuted at oklch(76% 0.022 242)
  border    at oklch(56% 0.022 242)
  accent    at oklch(80% 0.14 22)
  onBrand   at oklch(18% 0.015 202)
}

theme rosewood {
  canvas          at oklch(20% 0.052 350)
  brand           at oklch(82% 0.115 62)
  playerRed       at oklch(60% 0.195 18)
  playerBlack     at oklch(64% 0.045 345)
  scenePieceBlack at oklch(24% 0.032 340)
  sceneLattice    at oklch(84% 0.065 28)
  sceneFrame      at oklch(64% 0.085 45)
  scenePlate      at oklch(28% 0.058 352)
  sceneKingGlow   at oklch(90% 0.125 84)
  sceneMove       at oklch(82% 0.13 175)
  sceneCapture    at oklch(82% 0.155 68)
  sceneFinal      at oklch(92% 0.08 175)
  sceneHover      at oklch(97% 0.025 35)
  sceneLastMove   at oklch(78% 0.115 320)
  sceneSky        at oklch(94% 0.038 35)
  sceneGround     at oklch(24% 0.045 352)
  sceneSun        at oklch(97% 0.022 65)
  sceneFill       at oklch(76% 0.095 340)
  readingGray     at oklch(94% 0.016 15)
  var s1Step   = 0.03
  var s2Step   = 0.07
  var accentDH = 150
  var accentC  = 0.12
  var accentL  = 0.78
  surface1  at oklch(23% 0.052 350)
  surface2  at oklch(27% 0.052 350)
  text      at oklch(94% 0.016 15)
  textMuted at oklch(74% 0.016 15)
  border    at oklch(54% 0.016 15)
  accent    at oklch(78% 0.12 212)
  onBrand   at oklch(18% 0.015 62)
}

theme marble {
  canvas          at #2c2b2f
  brand           at #3ddc84
  playerRed       at #8f2626
  playerBlack     at #6b6973
  scenePieceBlack at #1f1f22
  sceneLattice    at #efe9df
  sceneFrame      at #8d8781
  scenePlate      at #3e3b3f
  sceneKingGlow   at #f2d59b
  sceneMove       at #3ddc84
  sceneCapture    at #ffa62b
  sceneFinal      at #9ff0c4
  sceneHover      at #ffffff
  sceneLastMove   at #8eb4ff
  sceneSky        at #fff8f0
  sceneGround     at #4a4644
  sceneSun        at #fff7ea
  sceneFill       at #d0d8e8
  readingGray     at oklch(96% 0.005 300)
  var s1Step   = -0.03
  var s2Step   = 0.035
  var accentDH = 145
  var accentC  = 0.13
  var accentL  = 0.80
  var mutedL   = 0.78
  var borderL  = 0.62
  surface1  at oklch(26% 0.007 297)
  surface2  at oklch(32.5% 0.007 297)
  text      at oklch(95% 0.005 300)
  textMuted at oklch(78% 0.005 300)
  border    at oklch(62% 0.005 300)
  accent    at oklch(80% 0.13 299)
  onBrand   at oklch(18% 0.015 154)
}

theme ivory {
  canvas          at #2a2621
  brand           at #7fe0a8
  playerRed       at #f0e4c9
  playerBlack     at #7a6a55
  scenePieceBlack at #171310
  sceneLattice    at #e6dcc3
  sceneFrame      at #7a6a55
  scenePlate      at #3a342c
  sceneKingGlow   at #ffe9b0
  sceneMove       at #7fe0a8
  sceneCapture    at #ffb84d
  sceneFinal      at #c8f5dd
  sceneHover      at #fff6e6
  sceneLastMove   at #8fb0e0
  sceneSky        at #fff4e0
  sceneGround     at #4a4036
  sceneSun        at #fff5e5
  sceneFill       at #a8b8d8
  readingGray     at oklch(95% 0.01 70)
  var s1Step   = -0.03
  var s2Step   = 0.035
  var accentDH = 180
  var accentC  = 0.12
  var accentL  = 0.80
  var mutedL   = 0.76
  var borderL  = 0.60
  surface1  at oklch(24% 0.011 73)
  surface2  at oklch(30.5% 0.011 73)
  text      at oklch(95% 0.01 70)
  textMuted at oklch(76% 0.01 70)
  border    at oklch(60% 0.01 70)
  accent    at oklch(80% 0.12 337)
  onBrand   at oklch(18% 0.015 157)
}

theme highContrast {
  canvas          at #000000
  brand           at #00ff00
  playerRed       at #ff1a1a
  playerBlack     at #ffffff
  scenePieceBlack at #f5f5f5
  sceneLattice    at #ffffff
  sceneFrame      at #ffffff
  scenePlate      at #202020
  sceneKingGlow   at #ffff00
  sceneMove       at #00ff00
  sceneCapture    at #ffff00
  sceneFinal      at #00ffff
  sceneHover      at #ffffff
  sceneLastMove   at #ff00ff
  sceneSky        at #ffffff
  sceneGround     at #404040
  sceneSun        at #ffffff
  sceneFill       at #ffffff
  readingGray     at oklch(100% 0 0)
  var s1Step   = 0.17
  var s2Step   = 0.25
  var accentDH = 180
  var accentC  = 0.24
  var accentL  = 0.74
  var textL    = 0.99
  var mutedL   = 0.84
  var borderL  = 0.70
  var onBrandL = 0.12
  surface1  at oklch(17% 0 0)
  surface2  at oklch(25% 0 0)
  text      at oklch(99% 0 0)
  textMuted at oklch(84% 0 0)
  border    at oklch(70% 0 0)
  accent    at oklch(74% 0.24 322)
  onBrand   at oklch(12% 0.015 142)
}

# =========================================================================
# LIGHT THEMES
# =========================================================================

theme glass {
  canvas          at #dfe6ee
  brand           at oklch(54% 0.145 154)
  playerRed       at #e2503f
  playerBlack     at #556275
  scenePieceBlack at #2d3340
  sceneLattice    at #ffffff
  sceneFrame      at #7c8a99
  scenePlate      at #c4cfdb
  sceneKingGlow   at #ffffff
  sceneMove       at #12b364
  sceneCapture    at #e57c00
  sceneFinal      at #3fd18f
  sceneHover      at #ffffff
  sceneLastMove   at #2b6fe0
  sceneSky        at #ffffff
  sceneGround     at #9aa7b8
  sceneSun        at #fff9f0
  sceneFill       at #c9d8f0
  readingGray     at oklch(25% 0.02 255)
  var s1Step   = -0.03
  var s2Step   = 0.04
  var accentDH = 155
  var accentC  = 0.13
  var accentL  = 0.44
  var textL    = 0.22
  var mutedL   = 0.44
  var borderL  = 0.54
  var onBrandL = 0.98
  surface1  at oklch(89% 0.013 252)
  surface2  at oklch(96% 0.013 252)
  text      at oklch(22% 0.02 255)
  textMuted at oklch(44% 0.02 255)
  border    at oklch(54% 0.02 255)
  accent    at oklch(44% 0.13 309)
  onBrand   at oklch(98% 0.015 154)
}

theme terracotta {
  canvas          at oklch(92% 0.032 68)
  brand           at oklch(48% 0.145 36)
  playerRed       at oklch(52% 0.175 28)
  playerBlack     at oklch(40% 0.035 55)
  scenePieceBlack at oklch(28% 0.032 50)
  sceneLattice    at oklch(98% 0.015 72)
  sceneFrame      at oklch(52% 0.068 55)
  scenePlate      at oklch(82% 0.042 66)
  sceneKingGlow   at oklch(88% 0.14 86)
  sceneMove       at oklch(54% 0.14 155)
  sceneCapture    at oklch(62% 0.17 52)
  sceneFinal      at oklch(64% 0.13 162)
  sceneHover      at oklch(99% 0.01 75)
  sceneLastMove   at oklch(48% 0.15 248)
  sceneSky        at oklch(98% 0.018 75)
  sceneGround     at oklch(74% 0.045 64)
  sceneSun        at oklch(99% 0.016 80)
  sceneFill       at oklch(86% 0.04 235)
  readingGray     at oklch(26% 0.025 52)
  var s1Step   = -0.035
  var s2Step   = 0.04
  var accentDH = 180
  var accentC  = 0.13
  var accentL  = 0.44
  var textL    = 0.22
  var mutedL   = 0.44
  var borderL  = 0.54
  var onBrandL = 0.98
  surface1  at oklch(88.5% 0.032 68)
  surface2  at oklch(96% 0.032 68)
  text      at oklch(22% 0.025 52)
  textMuted at oklch(44% 0.025 52)
  border    at oklch(54% 0.025 52)
  accent    at oklch(44% 0.13 216)
  onBrand   at oklch(98% 0.015 36)
}

theme matcha {
  canvas          at oklch(93% 0.028 128)
  brand           at oklch(44% 0.125 148)
  playerRed       at oklch(54% 0.185 28)
  playerBlack     at oklch(38% 0.03 145)
  scenePieceBlack at oklch(26% 0.025 148)
  sceneLattice    at oklch(99% 0.012 125)
  sceneFrame      at oklch(48% 0.055 138)
  scenePlate      at oklch(84% 0.038 130)
  sceneKingGlow   at oklch(90% 0.13 92)
  sceneMove       at oklch(52% 0.145 148)
  sceneCapture    at oklch(60% 0.175 45)
  sceneFinal      at oklch(62% 0.13 162)
  sceneHover      at oklch(99% 0.01 128)
  sceneLastMove   at oklch(48% 0.14 252)
  sceneSky        at oklch(99% 0.012 125)
  sceneGround     at oklch(76% 0.04 132)
  sceneSun        at oklch(99% 0.015 95)
  sceneFill       at oklch(88% 0.035 155)
  readingGray     at oklch(24% 0.022 145)
  var s1Step   = -0.035
  var s2Step   = 0.04
  var accentDH = 180
  var accentC  = 0.14
  var accentL  = 0.44
  var textL    = 0.22
  var mutedL   = 0.44
  var borderL  = 0.54
  var onBrandL = 0.98
  surface1  at oklch(89.5% 0.028 128)
  surface2  at oklch(97% 0.028 128)
  text      at oklch(22% 0.022 145)
  textMuted at oklch(44% 0.022 145)
  border    at oklch(54% 0.022 145)
  accent    at oklch(44% 0.14 328)
  onBrand   at oklch(98% 0.015 148)
}

solver gauss-newton iterations 200 tolerance 1e-6`,

  preview: {
    html: `<div class="panel">
  <div class="head"><strong>3D Checkers</strong><span class="muted">Red to move</span></div>
  <div class="card red"><b>Red</b> <span class="muted">12 men · 0 kings</span></div>
  <div class="card black"><b>Black</b> <span class="muted">12 men · 0 kings</span></div>
  <div class="actions">
    <span class="btn primary">Start</span>
    <span class="btn accent">Style…</span>
  </div>
</div>
<div class="dialog">
  <strong>Appearance</strong>
  <p>Primary text on <code>surface2</code> meets 7:1 AAA contrast; <span class="muted">muted captions</span> meet 4.5:1 AA.</p>
</div>`,
    css: `body { margin: 0; padding: 20px; font: 14px/1.5 system-ui, sans-serif; background: var(--color-canvas); color: var(--color-text); }
.panel { background: var(--color-surface-1); border: 1px solid color-mix(in oklab, var(--color-border) 50%, transparent); border-radius: 12px; padding: 12px; margin-bottom: 12px; }
.head { display: flex; justify-content: space-between; margin-bottom: 8px; }
.muted { color: var(--color-text-muted); font-size: 12px; }
.card { padding: 6px 10px; border-left: 4px solid; border-radius: 8px; margin: 6px 0; background: color-mix(in oklab, var(--color-text) 6%, transparent); }
.red { border-left-color: var(--color-player-red); }
.black { border-left-color: var(--color-player-black); }
.actions { display: flex; gap: 8px; margin-top: 10px; }
.btn { display: inline-block; border-radius: 6px; padding: 5px 10px; font-weight: 600; font-size: 13px; }
.btn.primary { background: var(--color-brand); color: var(--color-on-brand); }
.btn.accent { background: color-mix(in oklab, var(--color-accent) 18%, transparent); color: var(--color-accent); border: 1px solid color-mix(in oklab, var(--color-accent) 45%, transparent); }
.dialog { background: var(--color-surface-2); border: 1px solid color-mix(in oklab, var(--color-border) 55%, transparent); border-radius: 14px; padding: 14px; }`,
  },
};
