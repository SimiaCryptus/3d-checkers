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
    defaultTheme: 'mainMenu',
    fallback: false,
  },

  pcad: `# 3D Checkers — parametric OKLab colour system
# 8 Canonical Core Cognotik themes + 4 classic 3D Checkers signature themes.
# Controls both the HUD stylesheets (14 Core UI Tokens) and the Three.js 3D scene.
space oklab
units none deg
gamut srgb

var s1Step       = -0.02  locked  # canvas -> surface1 (side panel / view controls)
var s2Step       = 0.04   locked  # canvas -> surface2 (dialogs / dropdown lists)
var hoverStep    = -0.06  locked  # brand -> brandHover lightness delta
var accentDH     = 155    locked  # colour-theory hue harmony from brand
var accentC      = 0.13   locked  # secondary accent chroma
var accentL      = 0.78   locked  # target lightness for secondary accent
var linkL        = 0.78   locked  # target lightness for links
var linkC        = 0.13   locked  # target chroma for links
var statusL      = 0.78   locked  # target lightness for success/warning/danger
var textL        = 0.94   locked  # target lightness for primary body text
var mutedL       = 0.74   locked  # target lightness for muted labels & hints
var borderL      = 0.54   locked  # target lightness for UI borders
var onBrandL     = 0.18   locked  # target lightness for text on primary buttons
var onAccentL    = 0.16   locked  # target lightness for text on accent chips
var textFloor    = 7      locked  # AAA body text
var mutedFloor   = 4.5    locked  # AA muted labels & hints
var borderFloor  = 3      locked  # UI borders
var onBrandFloor = 4.5    locked  # AA text on primary buttons

# ---- inputs (mainMenu = default dark) -----------------------------------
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

# ---- derived outputs (seeds = mainMenu) ---------------------------------
point surface1   at oklch(19% 0.015 267)  derived  # side panel & view controls
point surface2   at oklch(25% 0.015 267)  derived  # modal dialogs & select lists
point text       at oklch(94% 0.01 260)   derived  # primary HUD copy
point textMuted  at oklch(74% 0.01 260)   derived  # secondary captions & hints
point border     at oklch(54% 0.01 260)   derived  # panel & control outlines
point brandHover at oklch(83% 0.16 153)   derived  # primary button hover
point accent     at oklch(78% 0.13 308)   derived  # colour-theory harmony secondary accent
point onBrand    at oklch(18% 0.015 153)  derived  # text on primary / active buttons
point onAccent   at oklch(16% 0.015 308)  derived  # text on accent fills
point link       at oklch(78% 0.13 153)   derived  # inline links
point success    at oklch(78% 0.14 148)   derived  # semantic success
point warning    at oklch(78% 0.14 68)    derived  # semantic warning
point danger     at oklch(74% 0.16 25)    derived  # semantic danger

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

# ---- brand hover & link -------------------------------------------------
dL brand brandHover = hoverStep weight 0.5
lock H brand brandHover weight 0.5
lock C brand brandHover weight 0.2

lock H brand link weight 0.5
C link = linkC weight 0.2
L link = linkL weight 0.2
contrast link canvas >= 4.5

# ---- colour-theory secondary accent -------------------------------------
dH brand accent = accentDH weight 0.5
C accent = accentC weight 0.3
L accent = accentL weight 0.2
contrast accent canvas >= 4.5

# ---- on-brand & on-accent foregrounds -----------------------------------
lock H brand onBrand weight 0.2
C onBrand = 0.015 weight 0.3
L onBrand = onBrandL weight 0.2
contrast onBrand brand >= onBrandFloor

lock H accent onAccent weight 0.2
C onAccent = 0.015 weight 0.3
L onAccent = onAccentL weight 0.2
contrast onAccent accent >= 4.5

# ---- semantic status tokens ---------------------------------------------
H success = 148 weight 0.5
C success = 0.14 weight 0.2
L success = statusL weight 0.2
contrast success canvas >= 4.5

H warning = 68 weight 0.5
C warning = 0.14 weight 0.2
L warning = statusL weight 0.2
contrast warning canvas >= 4.5

H danger = 25 weight 0.5
C danger = 0.16 weight 0.2
L danger = statusL weight 0.2
contrast danger canvas >= 4.5

# =========================================================================
# CANONICAL CORE THEMES (8 REQUIRED)
# =========================================================================

theme mainMenu {
  canvas at #15181f
  brand  at #5cff9a
}

theme newGame {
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
  var s1Step    = -0.03
  var s2Step    = 0.04
  var hoverStep = -0.06
  var accentDH  = 155
  var accentC   = 0.13
  var accentL   = 0.44
  var linkL     = 0.44
  var statusL   = 0.46
  var textL     = 0.22
  var mutedL    = 0.44
  var borderL   = 0.54
  var onBrandL  = 0.98
  var onAccentL = 0.98
  surface1   at oklch(89% 0.013 252)
  surface2   at oklch(96% 0.013 252)
  text       at oklch(22% 0.02 255)
  textMuted  at oklch(44% 0.02 255)
  border     at oklch(54% 0.02 255)
  brandHover at oklch(48% 0.145 154)
  accent     at oklch(44% 0.13 309)
  onBrand    at oklch(98% 0.015 154)
  onAccent   at oklch(98% 0.015 309)
  link       at oklch(44% 0.13 154)
  success    at oklch(46% 0.13 148)
  warning    at oklch(46% 0.13 68)
  danger     at oklch(46% 0.16 25)
}

theme hardcoreMode {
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
  var s1Step    = 0.17
  var s2Step    = 0.25
  var hoverStep = -0.06
  var accentDH  = 180
  var accentC   = 0.20
  var accentL   = 0.76
  var linkL     = 0.84
  var statusL   = 0.80
  var textL     = 0.99
  var mutedL    = 0.84
  var borderL   = 0.70
  var onBrandL  = 0.12
  var onAccentL = 0.12
  surface1   at oklch(17% 0 0)
  surface2   at oklch(25% 0 0)
  text       at oklch(99% 0 0)
  textMuted  at oklch(84% 0 0)
  border     at oklch(70% 0 0)
  brandHover at oklch(80% 0.24 142)
  accent     at oklch(76% 0.20 322)
  onBrand    at oklch(12% 0.015 142)
  onAccent   at oklch(12% 0.015 322)
  link       at oklch(84% 0.16 142)
  success    at oklch(80% 0.16 148)
  warning    at oklch(84% 0.16 68)
  danger     at oklch(74% 0.18 25)
}

theme synthwave {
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
  var s1Step    = 0.03
  var s2Step    = 0.07
  var hoverStep = -0.06
  var accentDH  = 180
  var accentC   = 0.18
  var accentL   = 0.72
  surface1   at oklch(17% 0.016 269)
  surface2   at oklch(21% 0.016 269)
  text       at oklch(94% 0.02 260)
  textMuted  at oklch(74% 0.02 260)
  border     at oklch(54% 0.02 260)
  brandHover at oklch(82% 0.17 163)
  accent     at oklch(72% 0.18 343)
  onBrand    at oklch(18% 0.015 163)
  onAccent   at oklch(16% 0.015 343)
  link       at oklch(78% 0.13 163)
  success    at oklch(78% 0.14 148)
  warning    at oklch(78% 0.14 68)
  danger     at oklch(74% 0.16 25)
}

theme hydroZone {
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
  var s1Step    = 0.035
  var s2Step    = 0.075
  var hoverStep = -0.06
  var accentDH  = 180
  var accentC   = 0.14
  var accentL   = 0.78
  surface1   at oklch(25.5% 0.062 252)
  surface2   at oklch(29.5% 0.062 252)
  text       at oklch(94% 0.022 242)
  textMuted  at oklch(76% 0.022 242)
  border     at oklch(56% 0.022 242)
  brandHover at oklch(78% 0.13 202)
  accent     at oklch(78% 0.14 22)
  onBrand    at oklch(18% 0.015 202)
  onAccent   at oklch(16% 0.015 22)
  link       at oklch(78% 0.13 202)
  success    at oklch(78% 0.14 148)
  warning    at oklch(78% 0.14 68)
  danger     at oklch(74% 0.16 25)
}

theme jungleBiome {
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
  var s1Step    = -0.03
  var s2Step    = 0.035
  var hoverStep = -0.06
  var accentDH  = 120
  var accentC   = 0.13
  var accentL   = 0.78
  surface1   at oklch(19% 0.024 167)
  surface2   at oklch(25% 0.024 167)
  text       at oklch(94% 0.015 160)
  textMuted  at oklch(74% 0.015 160)
  border     at oklch(54% 0.015 160)
  brandHover at oklch(86% 0.18 130)
  accent     at oklch(78% 0.13 250)
  onBrand    at oklch(18% 0.015 130)
  onAccent   at oklch(16% 0.015 250)
  link       at oklch(78% 0.13 130)
  success    at oklch(78% 0.14 148)
  warning    at oklch(78% 0.14 68)
  danger     at oklch(74% 0.16 25)
}

theme questLog {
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
  var s1Step    = -0.035
  var s2Step    = 0.04
  var hoverStep = -0.06
  var accentDH  = 180
  var accentC   = 0.13
  var accentL   = 0.42
  var linkL     = 0.44
  var statusL   = 0.46
  var textL     = 0.22
  var mutedL    = 0.44
  var borderL   = 0.54
  var onBrandL  = 0.98
  var onAccentL = 0.98
  surface1   at oklch(88.5% 0.032 68)
  surface2   at oklch(96% 0.032 68)
  text       at oklch(22% 0.025 52)
  textMuted  at oklch(44% 0.025 52)
  border     at oklch(54% 0.025 52)
  brandHover at oklch(42% 0.13 36)
  accent     at oklch(42% 0.13 216)
  onBrand    at oklch(98% 0.015 36)
  onAccent   at oklch(98% 0.015 216)
  link       at oklch(44% 0.13 36)
  success    at oklch(46% 0.13 148)
  warning    at oklch(46% 0.13 68)
  danger     at oklch(46% 0.16 25)
}

theme powerUp {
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
  var s1Step    = -0.035
  var s2Step    = 0.04
  var hoverStep = -0.06
  var accentDH  = 180
  var accentC   = 0.14
  var accentL   = 0.44
  var linkL     = 0.44
  var statusL   = 0.46
  var textL     = 0.22
  var mutedL    = 0.44
  var borderL   = 0.54
  var onBrandL  = 0.98
  var onAccentL = 0.98
  surface1   at oklch(89.5% 0.028 128)
  surface2   at oklch(97% 0.028 128)
  text       at oklch(22% 0.022 145)
  textMuted  at oklch(44% 0.022 145)
  border     at oklch(54% 0.022 145)
  brandHover at oklch(38% 0.115 148)
  accent     at oklch(44% 0.14 328)
  onBrand    at oklch(98% 0.015 148)
  onAccent   at oklch(98% 0.015 328)
  link       at oklch(44% 0.125 148)
  success    at oklch(46% 0.13 148)
  warning    at oklch(46% 0.13 68)
  danger     at oklch(46% 0.16 25)
}

# =========================================================================
# TIER C — 3D CHECKERS SIGNATURE THEMES
# =========================================================================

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
  var s1Step    = 0.025
  var s2Step    = 0.07
  var hoverStep = 0.06
  var accentDH  = 180
  var accentC   = 0.12
  var accentL   = 0.76
  surface1   at oklch(23% 0.014 62)
  surface2   at oklch(27% 0.014 62)
  text       at oklch(94% 0.012 60)
  textMuted  at oklch(74% 0.012 60)
  border     at oklch(54% 0.012 60)
  brandHover at oklch(82% 0.09 72)
  accent     at oklch(76% 0.12 252)
  onBrand    at oklch(18% 0.015 72)
  onAccent   at oklch(16% 0.015 252)
  link       at oklch(78% 0.11 72)
  success    at oklch(78% 0.14 148)
  warning    at oklch(78% 0.14 68)
  danger     at oklch(74% 0.16 25)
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
  var s1Step    = 0.03
  var s2Step    = 0.07
  var hoverStep = 0.06
  var accentDH  = 150
  var accentC   = 0.12
  var accentL   = 0.78
  surface1   at oklch(23% 0.052 350)
  surface2   at oklch(27% 0.052 350)
  text       at oklch(94% 0.016 15)
  textMuted  at oklch(74% 0.016 15)
  border     at oklch(54% 0.016 15)
  brandHover at oklch(88% 0.10 62)
  accent     at oklch(78% 0.12 212)
  onBrand    at oklch(18% 0.015 62)
  onAccent   at oklch(16% 0.015 212)
  link       at oklch(78% 0.115 62)
  success    at oklch(78% 0.14 148)
  warning    at oklch(78% 0.14 68)
  danger     at oklch(74% 0.16 25)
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
  var s1Step    = -0.03
  var s2Step    = 0.035
  var hoverStep = 0.06
  var accentDH  = 145
  var accentC   = 0.13
  var accentL   = 0.80
  var mutedL    = 0.78
  var borderL   = 0.62
  surface1   at oklch(26% 0.007 297)
  surface2   at oklch(32.5% 0.007 297)
  text       at oklch(95% 0.005 300)
  textMuted  at oklch(78% 0.005 300)
  border     at oklch(62% 0.005 300)
  brandHover at oklch(85% 0.16 154)
  accent     at oklch(80% 0.13 299)
  onBrand    at oklch(18% 0.015 154)
  onAccent   at oklch(16% 0.015 299)
  link       at oklch(80% 0.13 154)
  success    at oklch(80% 0.14 148)
  warning    at oklch(80% 0.14 68)
  danger     at oklch(76% 0.16 25)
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
  var s1Step    = -0.03
  var s2Step    = 0.035
  var hoverStep = 0.06
  var accentDH  = 180
  var accentC   = 0.12
  var accentL   = 0.80
  var mutedL    = 0.76
  var borderL   = 0.60
  surface1   at oklch(24% 0.011 73)
  surface2   at oklch(30.5% 0.011 73)
  text       at oklch(95% 0.01 70)
  textMuted  at oklch(76% 0.01 70)
  border     at oklch(60% 0.01 70)
  brandHover at oklch(89% 0.11 157)
  accent     at oklch(80% 0.12 337)
  onBrand    at oklch(18% 0.015 157)
  onAccent   at oklch(16% 0.015 337)
  link       at oklch(80% 0.12 157)
  success    at oklch(80% 0.14 148)
  warning    at oklch(80% 0.14 68)
  danger     at oklch(76% 0.16 25)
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
