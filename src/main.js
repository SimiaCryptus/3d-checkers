import * as THREE from 'three';
import { EventBus } from './core/EventBus.js';
import { Store } from './core/Store.js';
import { cellWorld, setLevelGap, DEFAULT_LEVEL_GAP } from './core/constants.js';
import { tween } from './core/tween.js';
import { RED, BLACK } from './engine/Board.js';
import { CZ, LEVELS, N, configureBoard } from './engine/geometry.js';
import { GameController } from './game/GameController.js';
import { SceneManager } from './render/SceneManager.js';
import { LatticeView } from './render/LatticeView.js';
import { PieceView } from './render/PieceView.js';
import { HighlightLayer } from './render/HighlightLayer.js';
import { AnimationSystem } from './render/AnimationSystem.js';
import { Picker } from './render/Picker.js';
import { initMenu } from './ui/Menu.js';
import { initSidePanel } from './ui/SidePanel.js';
import { initViewControls } from './ui/ViewControls.js';
import { toast } from './ui/Toast.js';
import {
  showGameOver,
  confirmDialog,
  isGameOverOpen,
  closeGameOver,
  isConfirmOpen,
  cancelConfirm,
  initHelpModal,
} from './ui/Modals.js';
import { initStylePanel } from './ui/StylePanel.js';
import { DEFAULT_THEME, THEME_LIST, applyTheme } from './core/themes.js';
import { createThemeSync } from './core/themeSync.js';
import { invalidateSceneStyles } from './core/cssTheme.js';
import { createUrlSettings, parsers } from './urlSettings.js';
import { registerMultiplayer } from './multiplayer.js';
import {
  DEFAULT_DIFFICULTY,
  DIFFICULTY_STORAGE_KEY,
  createDifficultySync,
  describeDifficulty,
  normalizeDifficulty,
} from './difficultySync.js';
import { getDifficultyConfig } from './difficultyConfig.js';

const DEFAULTS = {
  classic: false,
  saved3dLevels: 2,
  mode: 'cpu',
  humanSide: 0,
  difficulty: DEFAULT_DIFFICULTY,
  setup: 'standard',
  forcedCapture: true,
  menSideways: false,
  drawMoves: 40,
  flipBoard: false,
  animSpeed: 1,
  xrayAuto: true,
  explode: 1,
  size: 8,
  levels: 2,
  levelGap: DEFAULT_LEVEL_GAP,
  redName: 'Red',
  blackName: 'Black',
  // 0-player (CPU vs CPU) autoplay
  redDifficulty: DEFAULT_DIFFICULTY,
  blackDifficulty: DEFAULT_DIFFICULTY,
  autoDelay: 500,
  // appearance: per-setting overrides (preset theme is managed by themeSync)
  style: {},
};

const STATS_KEY = 'cognotik:3d-checkers:stats';
function readStats() {
  try {
    return JSON.parse(localStorage.getItem(STATS_KEY) || '{}') || {};
  } catch {
    return {};
  }
}
function saveStats(stats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    /* ignore */
  }
}
function statsBucketKey(classic, difficulty) {
  return `${classic ? 'classic' : 'signature'}:${normalizeDifficulty(difficulty)}`;
}
function recordCpuResult({ classic, difficulty, outcome, moves }) {
  const stats = readStats();
  const key = statsBucketKey(classic, difficulty);
  const cur = stats[key] || { wins: 0, losses: 0, draws: 0, bestMoves: null };
  if (outcome === 'win') {
    cur.wins += 1;
    if (moves > 0 && (cur.bestMoves === null || moves < cur.bestMoves)) {
      cur.bestMoves = moves;
    }
  } else if (outcome === 'loss') {
    cur.losses += 1;
  } else {
    cur.draws += 1;
  }
  stats[key] = cur;
  saveStats(stats);
  return cur;
}
function formatRecord({ classic, mode, difficulty }) {
  if (mode !== 'cpu') return '';
  const stats = readStats();
  const id = normalizeDifficulty(difficulty);
  const cur = stats[statsBucketKey(classic, id)];
  if (!cur) return '';
  const info = describeDifficulty(id);
  const label = `${classic ? 'Classic 2D' : 'Signature 3D'} (${info.label})`;
  const best = cur.bestMoves ? ` · Best win: ${cur.bestMoves} moves` : '';
  return `${label}: ${cur.wins}W · ${cur.losses}L · ${cur.draws}D${best}`;
}

const VALID_SIZES = [4, 6, 8, 10, 12];
const urlSettings = createUrlSettings({
  schema: {
    classic: {
      default: DEFAULTS.classic,
      parse: parsers.bool,
      serialize: (v) => (v ? '1' : null),
    },
    mode: { default: DEFAULTS.mode, parse: parsers.enumOf(['cpu', 'h2h', 'auto'], DEFAULTS.mode) },
    humanSide: {
      key: 'side',
      default: DEFAULTS.humanSide,
      parse: parsers.int(0, 1, DEFAULTS.humanSide),
    },
    difficulty: {
      default: DEFAULTS.difficulty,
      parse: (raw) => normalizeDifficulty(raw),
    },
    redDifficulty: {
      key: 'redDiff',
      default: DEFAULTS.redDifficulty,
      parse: (raw) => normalizeDifficulty(raw),
    },
    blackDifficulty: {
      key: 'blackDiff',
      default: DEFAULTS.blackDifficulty,
      parse: (raw) => normalizeDifficulty(raw),
    },
    setup: {
      default: DEFAULTS.setup,
      parse: parsers.enumOf(['standard', 'light', 'skirmish'], DEFAULTS.setup),
    },
    size: {
      default: DEFAULTS.size,
      parse: (raw) => {
        const n = Number.parseInt(raw, 10);
        return VALID_SIZES.includes(n) ? n : DEFAULTS.size;
      },
    },
    levels: { default: DEFAULTS.levels, parse: parsers.int(1, 8, DEFAULTS.levels) },
    forcedCapture: {
      key: 'forced',
      default: DEFAULTS.forcedCapture,
      parse: parsers.bool,
      serialize: (v) => (v ? '1' : '0'),
    },
    menSideways: {
      key: 'sideways',
      default: DEFAULTS.menSideways,
      parse: parsers.bool,
      serialize: (v) => (v ? '1' : '0'),
    },
    drawMoves: {
      key: 'draw',
      default: DEFAULTS.drawMoves,
      parse: parsers.int(10, 200, DEFAULTS.drawMoves),
    },
    flipBoard: {
      key: 'flip',
      default: DEFAULTS.flipBoard,
      parse: parsers.bool,
      serialize: (v) => (v ? '1' : '0'),
    },
    xrayAuto: {
      key: 'xray',
      default: DEFAULTS.xrayAuto,
      parse: parsers.bool,
      serialize: (v) => (v ? '1' : '0'),
    },
    explode: {
      default: DEFAULTS.explode,
      parse: parsers.float(0, 1, DEFAULTS.explode),
      serialize: (v) => String(Math.round(v * 100) / 100),
      equals: (a, b) => Math.abs(a - b) < 0.005,
    },
  },
});

const bus = new EventBus();
const store = new Store('checkers3d.settings', DEFAULTS);

// Migrate any legacy difficulty strings stored in checkers3d.settings without deleting the JSON store.
{
  const storedDiff = store.get('difficulty');
  if (storedDiff !== undefined) {
    const norm = normalizeDifficulty(storedDiff);
    if (norm !== storedDiff) store.set('difficulty', norm);
    try {
      if (!localStorage.getItem(DIFFICULTY_STORAGE_KEY) && norm !== DEFAULT_DIFFICULTY) {
        localStorage.setItem(DIFFICULTY_STORAGE_KEY, norm);
      }
    } catch {
      /* storage unavailable */
    }
  }
  for (const key of ['redDifficulty', 'blackDifficulty']) {
    const val = store.get(key);
    if (val !== undefined) {
      const norm = normalizeDifficulty(val);
      if (norm !== val) store.set(key, norm);
    }
  }
}

const bootParams = new URLSearchParams(window.location.search);
if (urlSettings.hasAny()) {
  const fromUrl = urlSettings.read();
  for (const [k, v] of Object.entries(fromUrl)) {
    store.set(k, v);
  }
}
if (bootParams.has('diff') && !bootParams.has('difficulty')) {
  store.set('difficulty', normalizeDifficulty(bootParams.get('diff')));
}
if (bootParams.get('mode') === 'classic') {
  store.set('classic', true);
}
if (store.get('classic')) {
  store.set('size', 8);
  store.set('levels', 1);
  store.set('forcedCapture', true);
  store.set('menSideways', false);
  store.set('xrayAuto', false);
}

function syncUrlFromStore() {
  const classic = !!store.get('classic');
  const mode = store.get('mode') ?? DEFAULTS.mode;
  urlSettings.write({
    classic,
    mode,
    humanSide:
      mode === 'cpu' ? +(store.get('humanSide') ?? DEFAULTS.humanSide) : DEFAULTS.humanSide,
    difficulty: normalizeDifficulty(store.get('difficulty') ?? DEFAULTS.difficulty),
    redDifficulty:
      mode === 'auto'
        ? normalizeDifficulty(store.get('redDifficulty') ?? DEFAULTS.redDifficulty)
        : DEFAULTS.redDifficulty,
    blackDifficulty:
      mode === 'auto'
        ? normalizeDifficulty(store.get('blackDifficulty') ?? DEFAULTS.blackDifficulty)
        : DEFAULTS.blackDifficulty,
    setup: store.get('setup') ?? DEFAULTS.setup,
    size: classic ? DEFAULTS.size : +store.get('size') || DEFAULTS.size,
    levels: classic ? DEFAULTS.levels : +store.get('levels') || DEFAULTS.levels,
    forcedCapture: classic ? DEFAULTS.forcedCapture : store.get('forcedCapture') !== false,
    menSideways: classic ? DEFAULTS.menSideways : !!store.get('menSideways'),
    drawMoves: +store.get('drawMoves') || DEFAULTS.drawMoves,
    flipBoard: !!store.get('flipBoard'),
    xrayAuto: classic ? DEFAULTS.xrayAuto : !!store.get('xrayAuto'),
    explode: classic ? DEFAULTS.explode : +(store.get('explode') ?? DEFAULTS.explode),
  });
}
setLevelGap(store.get('levelGap') ?? DEFAULT_LEVEL_GAP);
configureBoard(
  store.get('classic') ? 8 : +store.get('size') || 8,
  store.get('classic') ? 1 : +store.get('levels') || 2
);
const game = new GameController(bus, store);

const canvas = document.getElementById('scene');
const scene = new SceneManager(canvas);
const lattice = new LatticeView(scene.scene);
const pieces = new PieceView(scene.scene);
const highlights = new HighlightLayer(scene.scene);

// ---- View state (compact / exploded / slice / x-ray) -------------------------------
const view = {
  explode: +store.get('explode'),
  focusLevel: -1,
  xrayOn: !!store.get('xrayAuto'),
  xray: null,
  dests: null,
  selected: -1,
  hover: -1,
  dirty: true,
};
const posOf = (idx, out = new THREE.Vector3()) => cellWorld(idx, view.explode, out);
const anim = new AnimationSystem(
  scene.scene,
  pieces,
  bus,
  () => +store.get('animSpeed') || 1,
  posOf
);

let current = null; // { cands, step } currently highlighted candidates
let lastMove = null;

scene.onFrame(() => {
  if (view.dirty || pieces.dirty) {
    lattice.update(view);
    pieces.update(view);
    view.dirty = false;
  }
});

function refreshHighlights() {
  if (current) highlights.showCandidates(current.cands, current.step, posOf);
  if (lastMove) highlights.setLastMove(lastMove, posOf);
}
function onViewChanged() {
  view.dirty = true;
  refreshHighlights();
  controls.sync();
}
/** Push a resolved style (theme + user overrides) into every renderer module. */
function applyStyle(style) {
  const curTheme = (stylePanel ? stylePanel.getTheme() : themeSync.getTheme()) || DEFAULT_THEME;
  applyTheme(curTheme);
  scene.setStyle(style);
  lattice.setStyle(style);
  pieces.setStyle(style);
  highlights.setStyle(style);
  view.dirty = true;
  refreshHighlights(); // re-tint any markers / trails already on screen
  controls?.sync();
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function isClassicActive() {
  return Boolean(game.config?.classic ?? store.get('classic'));
}

function applyClassicUi(isClassic) {
  document.body.classList.toggle('classic-mode', !!isClassic);
  document.getElementById('classic-badge')?.classList.toggle('hidden', !isClassic);
}

function setExplode(target, animate = true) {
  store.set('explode', target);
  syncUrlFromStore();
  if (!animate || prefersReducedMotion()) {
    view.explode = target;
    onViewChanged();
    return;
  }
  const from = view.explode;
  tween({
    duration: 550,
    onUpdate: (k) => {
      view.explode = from + (target - from) * k;
      onViewChanged();
    },
  });
}
function setFocusLevel(level) {
  view.focusLevel = level;
  onViewChanged();
}
function setGap(gap) {
  store.set('levelGap', gap);
  setLevelGap(gap);
  onViewChanged();
}
function setXray(on) {
  view.xrayOn = on;
  store.set('xrayAuto', on);
  syncUrlFromStore();
  view.xray = on && current ? buildXraySet(current.cands) : null;
  onViewChanged();
}
function buildXraySet(cands) {
  const set = new Set();
  for (const c of cands) {
    c.path.forEach((i) => set.add(i));
    c.captured.forEach((i) => set.add(i));
  }
  return set;
}
function setCandidates(cands, chain) {
  const step = chain.length;
  current = { cands, step };
  view.dests = new Map();
  for (const c of cands) {
    const kind = c.captured.length ? 'capture' : 'move';
    if (!view.dests.has(c.path[step])) view.dests.set(c.path[step], kind);
    if (c.to !== c.path[step] && !view.dests.has(c.to)) view.dests.set(c.to, 'final');
  }
  view.xray = view.xrayOn ? buildXraySet(cands) : null;
  highlights.showCandidates(cands, step, posOf);
  view.dirty = true;
}
function clearCandidates() {
  current = null;
  view.selected = -1;
  view.dests = null;
  view.xray = null;
  highlights.clear();
  view.dirty = true;
}

// ---- Game events ---------------------------------------------------------------------
const ILLEGAL = {
  mustCapture: 'You must capture!',
  noMoves: 'That piece has no legal moves.',
  notYours: "That's not your piece.",
  continueChain: 'Continue jumping — pick a highlighted cell.',
  badTarget: 'Pick a highlighted destination (for branching chains, click the next jump).',
  undoDisabled: 'Undo is disabled on Insane difficulty.',
};
bus.on('illegal', ({ reason }) => toast(ILLEGAL[reason] ?? 'Illegal move'));
bus.on('pieceSelected', ({ from, candidates, chain }) => {
  view.selected = from;
  setCandidates(candidates, chain);
});
bus.on('chainContinued', ({ candidates, chain }) => {
  setCandidates(candidates, chain);
  toast('Continue jumping');
});
bus.on('selectionCleared', clearCandidates);

bus.on('newGame', ({ state, config }) => {
  const isClassic = Boolean(config.classic);
  applyClassicUi(isClassic);
  clearCandidates();
  lastMove = null;
  highlights.clearAll();
  if (isClassic) {
    view.explode = 0;
    view.focusLevel = -1;
    view.xrayOn = false;
  } else {
    view.explode = +(store.get('explode') ?? DEFAULTS.explode);
    view.xrayOn = !!store.get('xrayAuto');
  }
  if (view.focusLevel >= LEVELS) view.focusLevel = -1;
  view.dirty = true;
  controls.sync();
  anim.then(() => {
    pieces.setBoard(state.board, new Set());
  });
  scene.setBoardScale(Math.max(N, 5) / 8);
  const facing =
    config.mode === 'auto'
      ? isClassic
        ? 'red'
        : 'iso' // nobody is sitting behind a side in a 0-player game
      : config.mode === 'mp'
        ? config.localSide === BLACK
          ? 'black'
          : 'red'
        : config.mode === 'cpu' && config.humanSide === BLACK
          ? 'black'
          : 'red';
  scene.setClassicCamera(isClassic, facing);
});

bus.on('moveMade', (ev) => {
  clearCandidates();
  lastMove = ev.move;
  if (ev.animate === false) return;
  if (!game.previewing) {
    highlights.setLastMove(ev.move, posOf);
    anim.play(ev);
  }
});

bus.on('undone', ({ state }) => {
  clearCandidates();
  lastMove = game.history.length ? game.history[game.history.length - 1].move : null;
  highlights.clearAll();
  anim.then(() => {
    pieces.setBoard(state.board, new Set());
    refreshHighlights();
  });
});

let lastFlipTurn = -1;
bus.on('turnChanged', ({ state, legal, status }) => {
  if (status !== 'playing') return;
  if (game.config.mode === 'h2h' && store.get('flipBoard') && lastFlipTurn !== state.turn) {
    const targetSide = state.turn === RED ? 'red' : 'black';
    anim.then(() => {
      if (game.config.classic) scene.setClassicCamera(true, targetSide);
      else scene.setPreset(targetSide);
    });
  }
  lastFlipTurn = state.turn;
  if (game.isHumanTurn() && legal.length && legal[0].captured.length)
    anim.then(() => toast('You must capture!'));
});
bus.on('autoplay', ({ running }) => toast(running ? 'Autoplay running' : 'Autoplay paused'));

const STATUS_TEXT = {
  noPieces: 'All enemy pieces captured.',
  noMoves: 'The opponent has no legal move.',
  resign: 'By resignation.',
  agreed: 'Draw by agreement.',
  quietMoves: 'No capture or man move for too long.',
  repetition: 'Threefold repetition.',
};
bus.on('gameOver', ({ status, reason }) => {
  let recordText = '';
  if (game.config?.mode === 'cpu') {
    const humanWon =
      (status === 'red_wins' && game.config.humanSide === RED) ||
      (status === 'black_wins' && game.config.humanSide === BLACK);
    const outcome = status === 'draw' ? 'draw' : humanWon ? 'win' : 'loss';
    recordCpuResult({
      classic: !!game.config.classic,
      difficulty: game.config.difficulty,
      outcome,
      moves: Math.ceil(game.history.length / 2),
    });
    recordText = formatRecord({
      classic: !!game.config.classic,
      mode: 'cpu',
      difficulty: game.config.difficulty,
    });
  }
  anim.then(() => {
    const names = {
      red_wins: `${store.get('redName')} wins!`,
      black_wins: `${store.get('blackName')} wins!`,
      draw: 'Draw',
    };
    showGameOver(
      { title: names[status], text: STATUS_TEXT[reason] ?? '', record: recordText },
      { onNew: () => menu.show(), onClose: () => {} }
    );
  });
});

// ---- Picking -------------------------------------------------------------------------
// Only pieces and destination markers are pickable. The lattice voxels are NOT: they
// occlude each other far too much in the compact view to be useful click targets.
const picker = new Picker(canvas, scene.camera, {
  pickables: () => [...pieces.pickables, ...highlights.pickables],
  resolve: (obj, id) =>
    highlights.pickables.includes(obj)
      ? { idx: highlights.cellOf(obj, id), isPiece: false }
      : { idx: pieces.cellOf(obj, id), isPiece: true },
  // Destination markers are always clickable; pieces only when on the focused level.
  accept: (idx, isPiece) => !isPiece || view.focusLevel < 0 || CZ[idx] === view.focusLevel,
  onHover: (idx) => {
    if (view.hover === idx) return;
    view.hover = idx;
    view.dirty = true;
    canvas.style.cursor = idx >= 0 ? 'pointer' : 'default';
  },
  onClick: (idx) => {
    if (idx < 0) game.clearSelection();
    else game.clickCell(idx);
  },
});

// ---- UI ------------------------------------------------------------------------------
let stylePanel = null;
let controls = null;
let menu = null;
let sidePanel = null;

const difficultySync = createDifficultySync({
  onApply: (info, { source }) => {
    const cfg = getDifficultyConfig(info.id);
    store.set('difficulty', cfg.id);
    if (game.config) {
      game.config.difficulty = cfg.id;
    }
    menu?.syncDifficulty(cfg.id);
    sidePanel?.update();
    if (source !== 'boot') {
      syncUrlFromStore();
    }
    if (source === 'bar' || source === 'storage') {
      toast(`Difficulty: ${info.label}`);
    }
  },
});

const themeSync = createThemeSync({
  gameId: '3d-checkers',
  themes: THEME_LIST,
  legacyJsonStorage: { key: 'checkers3d.settings', field: 'theme' },
  onApply: (themeId, { source }) => {
    applyTheme(themeId);
    if (stylePanel) {
      if (source !== 'game' && source !== 'boot') {
        store.set('style', {});
      }
      stylePanel.fill();
      applyStyle(stylePanel.current());
    }
  },
});

stylePanel = initStylePanel({ store, themeSync, onApply: applyStyle });
controls = initViewControls({
  view,
  scene,
  setExplode,
  setFocusLevel,
  setXray,
  setGap,
  setTheme: (t) => stylePanel.setTheme(t),
  getTheme: () => stylePanel.getTheme(),
});
applyStyle(stylePanel.current());
document.getElementById('btn-style')?.addEventListener('click', () => stylePanel.show());
// Live link with styles/theme_design.html: the designer can push exported CSS
// (colour + scene tokens) or switch themes in every open game tab.
if (typeof BroadcastChannel !== 'undefined') {
  const themeChannel = new BroadcastChannel('checkers3d-theme');
  let liveCss = null;
  themeChannel.onmessage = ({ data }) => {
    if (data?.type === 'css') {
      if (!liveCss) {
        liveCss = document.createElement('style');
        liveCss.id = 'theme-live';
        document.head.appendChild(liveCss);
      }
      liveCss.textContent = data.css || '';
      invalidateSceneStyles();
      stylePanel.apply();
    } else if (data?.type === 'theme' && data.name) {
      stylePanel.setTheme(data.name, true);
    }
  };
}

const helpModal = initHelpModal();
document.getElementById('btn-help')?.addEventListener('click', () => helpModal.toggle());

function startConfigFromStore() {
  const classic = !!store.get('classic');
  return {
    classic,
    mode: store.get('mode') ?? DEFAULTS.mode,
    humanSide: +(store.get('humanSide') ?? DEFAULTS.humanSide),
    difficulty: store.get('difficulty') ?? DEFAULTS.difficulty,
    redDifficulty: store.get('redDifficulty') ?? DEFAULTS.redDifficulty,
    blackDifficulty: store.get('blackDifficulty') ?? DEFAULTS.blackDifficulty,
    setup: store.get('setup') ?? DEFAULTS.setup,
    size: classic ? 8 : +store.get('size') || DEFAULTS.size,
    levels: classic ? 1 : +store.get('levels') || DEFAULTS.levels,
    redName: store.get('redName') || DEFAULTS.redName,
    blackName: store.get('blackName') || DEFAULTS.blackName,
    theme: themeSync.getTheme(),
  };
}

menu = initMenu({
  store,
  difficultySync,
  getTheme: () => themeSync.getTheme(),
  getRecord: formatRecord,
  onHelp: () => helpModal.show(),
  onReset: () => {
    for (const [k, v] of Object.entries(DEFAULTS)) {
      if (k === 'style') continue;
      store.set(k, v);
    }
    difficultySync.set(DEFAULT_DIFFICULTY);
    syncUrlFromStore();
    toast('Settings reset to defaults');
  },
  onStart: (config) => {
    menu.canCancel = true;
    syncUrlFromStore();
    if (config.theme && config.theme !== stylePanel.getTheme()) {
      stylePanel.setTheme(config.theme);
    }
    game.newGame(config);
  },
});

let mpCtrl = null;
sidePanel = initSidePanel({
  bus,
  game,
  store,
  onPreview: (i) => {
    game.setPreview(true);
    const st = i + 1 < game.history.length ? game.history[i + 1].prev : game.state;
    clearCandidates();
    anim.then(() => {
      pieces.setBoard(st.board, new Set());
      highlights.setLastMove(game.history[i].move, posOf);
    });
  },
  onLive: () => {
    game.setPreview(false);
    anim.then(() => {
      pieces.setBoard(game.state.board, new Set());
      highlights.setLastMove(lastMove, posOf);
    });
  },
  onUndo: () => game.undo(),
  onToggleAuto: () => game.toggleAutoplay(),
  onStep: () => game.stepMove(),
  onResign: async () => {
    if (game.status !== 'playing') return;
    if (!(await confirmDialog('Resign this game?'))) return;
    if (mpCtrl?.isActive()) mpCtrl.resignOnline();
    else game.resign();
  },
  onDraw: async () => {
    if (game.status !== 'playing') return;
    if (mpCtrl?.isActive()) {
      if (await confirmDialog('Offer a draw to your opponent?')) mpCtrl.offerDraw();
      return;
    }
    const q =
      game.config.mode === 'cpu'
        ? 'Agree a draw with the CPU?'
        : 'Does the opponent accept the draw offer?';
    if (await confirmDialog(q)) game.agreeDraw();
  },
  onMenu: () => menu.show(),
  onAcceptDraw: () => mpCtrl?.respondDraw(true),
  onDeclineDraw: () => mpCtrl?.respondDraw(false),
  onRematch: () => mpCtrl?.voteRematch(),
  onCopyInvite: () => mpCtrl?.copyInviteLink(),
});

mpCtrl = registerMultiplayer({
  game,
  bus,
  store,
  scene,
  pieces,
  highlights,
  posOf,
  menu,
  toast,
  onUiUpdate: (mpState) => sidePanel.setMultiplayerState(mpState),
});

addEventListener('keydown', (e) => {
  const target = e.target;
  const inEditable =
    target instanceof HTMLElement &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'SELECT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable);

  if (e.key === 'Escape') {
    if (inEditable && target instanceof HTMLElement) target.blur();
    if (helpModal.isOpen()) helpModal.hide();
    else if (isConfirmOpen()) cancelConfirm();
    else if (isGameOverOpen()) closeGameOver();
    else if (stylePanel.isOpen()) stylePanel.hide();
    else if (game.selection) game.clearSelection();
    else if (menu.isOpen() && menu.canCancel) menu.hide();
    else menu.show();
    e.preventDefault();
    return;
  }

  if (inEditable) return;

  // Allow Ctrl/Cmd+Z for Undo, but never swallow other browser shortcuts (Ctrl+R, Alt+G, etc.).
  if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'z' || e.key === 'Z')) {
    if (!game.isMp) game.undo();
    e.preventDefault();
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  if (e.key === '?' || e.key === 'F1') {
    helpModal.toggle();
    e.preventDefault();
    return;
  }

  // While a modal is open, don't trigger background gameplay shortcuts.
  if (
    helpModal.isOpen() ||
    isConfirmOpen() ||
    isGameOverOpen() ||
    stylePanel.isOpen() ||
    menu.isOpen()
  ) {
    return;
  }

  const classic = isClassicActive();
  switch (e.key) {
    case 'e':
    case 'E':
      if (classic) return;
      setExplode(view.explode > 0.5 ? 0 : 1);
      break;
    case 'x':
    case 'X':
      if (classic) return;
      setXray(!view.xrayOn);
      break;
    case '[':
      if (classic) return;
      setFocusLevel(view.focusLevel < 0 ? LEVELS - 1 : view.focusLevel - 1);
      break;
    case ']':
      if (classic) return;
      setFocusLevel(view.focusLevel >= LEVELS - 1 ? -1 : view.focusLevel + 1);
      break;
    case 'u':
    case 'U':
    case 'z':
    case 'Z':
      if (!game.isMp) game.undo();
      break;
    case 'p':
    case 'P':
      game.toggleAutoplay();
      break;
    case '.':
      game.stepMove();
      break;
    case 'f':
    case 'F':
      scene.flip();
      break;
    case 't':
    case 'T':
      stylePanel.cycle();
      break;
    case '1':
      if (classic) return;
      scene.setPreset('red');
      break;
    case '2':
      if (classic) return;
      scene.setPreset('black');
      break;
    case '3':
      if (classic) return;
      scene.setPreset('top');
      break;
    case '4':
      if (classic) return;
      scene.setPreset('iso');
      break;
    case '5':
      if (classic) return;
      scene.setPreset('side');
      break;
    default:
      return;
  }
  e.preventDefault();
});

// Auto-pause live CPU-vs-CPU autoplay when the browser tab becomes hidden.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.isAuto && game.autoPlay) {
    game.setAutoplay(false);
  }
});

urlSettings.onNavigate((fromUrl) => {
  for (const [k, v] of Object.entries(fromUrl)) {
    store.set(k, v);
  }
  if (fromUrl.difficulty && fromUrl.difficulty !== difficultySync.get()) {
    difficultySync.set(fromUrl.difficulty);
  }
  const classic = !!store.get('classic');
  applyClassicUi(classic);
  view.explode = classic ? 0 : +store.get('explode');
  view.xrayOn = classic ? false : !!store.get('xrayAuto');
  onViewChanged();
});

window.__checkers3d = {
  game,
  scene,
  view,
  picker,
  posOf,
  pieces,
  highlights,
  stylePanel,
  themeSync,
  difficultySync,
  urlSettings,
  controls,
  menu,
  helpModal,
  mp: mpCtrl,
};

// Standardized read-only playtest observation adapter (visible state only; no cheating)
window.__cognotikPlaytest = Object.freeze({
  version: 1,
  gameId: '3d-checkers',
  getConfig() {
    const diffId = difficultySync.get();
    const isClassic = Boolean(store.get('classic'));
    const size = store.get('size') || 8;
    const levels = store.get('levels') || 2;
    const params = new URLSearchParams();
    if (diffId && diffId !== DEFAULT_DIFFICULTY) params.set('difficulty', diffId);
    if (isClassic) params.set('classic', '1');
    if (size && size !== 8) params.set('size', String(size));
    const seed = new URLSearchParams(window.location.search).get('seed');
    if (seed) params.set('seed', seed);
    const qs = params.toString();
    const cfg = getDifficultyConfig(diffId);
    return {
      difficultyId: diffId,
      levelOrMode: isClassic ? 'classic-2d' : `3d-${size}x${size}x${levels}`,
      seed: seed || undefined,
      params: {
        aiDepth: cfg.depth ?? cfg.aiDepth,
        randomness: cfg.randomness ?? cfg.noise,
        size,
        levels: isClassic ? 1 : levels,
      },
      shareUrl: qs ? `../../index.html?${qs}` : '../../index.html',
    };
  },
  getPhase() {
    if (!game.state || !game.state.board) return 'title';
    if (game.status === 'playing') return 'playing';
    const humanSide = store.get('humanSide') ?? RED;
    if (game.status === 'draw') return 'lost';
    const winner = game.status === 'red' ? RED : game.status === 'black' ? BLACK : -1;
    return winner === humanSide ? 'won' : 'lost';
  },
  getMetrics() {
    const board = game.state?.board;
    const humanSide = store.get('humanSide') ?? RED;
    let humanCount = 0;
    let cpuCount = 0;
    if (board && board.cells) {
      for (const c of board.cells) {
        if (!c) continue;
        if (c.side === humanSide) humanCount += c.king ? 2 : 1;
        else cpuCount += c.king ? 2 : 1;
      }
    }
    const totalPlies = game.history?.length || 0;
    return {
      score: (humanCount - cpuCount) * 100 + (this.getPhase() === 'won' ? 500 : 0),
      elapsedMs: totalPlies * 450,
      moves: Math.ceil(totalPlies / 2),
      progress: Math.min(1, totalPlies / 60),
      mistakes: 0,
      custom: { humanMaterial: humanCount, cpuMaterial: cpuCount, status: game.status },
    };
  },
  getVisibleState() {
    const isHumanTurn =
      game.status === 'playing' && !game.locked && !game.thinking && game.isHumanTurn();
    return {
      status: game.status,
      isHumanTurn,
      historyLength: game.history?.length || 0,
      legalMoves: isHumanTurn
        ? (game.legal || []).map((m, i) => ({
            index: i,
            from: m.from,
            to: m.to,
            captures: (m.captured || m.captures || []).length,
            promotes: Boolean(m.promotes),
          }))
        : [],
    };
  },
});

applyClassicUi(!!store.get('classic'));
const hasRoomParam = bootParams.has('room') && Boolean(window.CognotikMultiplayer);
const shouldAutostart = bootParams.get('autostart') === '1';
if (hasRoomParam) {
  // Defer game.newGame() until CognotikMultiplayer receives sys:welcome -> applyRoomConfig
  menu.canCancel = true;
  menu.hide();
} else if (shouldAutostart) {
  menu.canCancel = true;
  menu.hide();
  syncUrlFromStore();
  game.newGame(startConfigFromStore());
} else {
  menu.show();
}

// ---- WebXR (Lazy-loaded via CognotikXR) ----------------------------------------------
let xrSession = null;
let xrUnsubFrame = null;

async function enter3DCheckersXR(ctx = {}) {
  const { CognotikXR } = await import('cognotik-xr');
  if (menu && typeof menu.hide === 'function') {
    menu.canCancel = true;
    menu.hide();
  }
  if (!game.state || !game.state.board) {
    game.newGame(startConfigFromStore());
  }
  const contentObjects = [lattice.group, highlights.group, ...pieces.pickables];
  xrSession = await CognotikXR.start({
    renderer: scene.renderer,
    scene: scene.scene,
    camera: scene.camera,
    controls: scene.controls,
    contentObjects,
    tabletopSizeMeters: 0.78,
    simulator: Boolean(ctx.simulator),
    onHover: (raycaster) => {
      const idx = picker.pickRay(raycaster);
      if (view.hover !== idx) {
        view.hover = idx;
        view.dirty = true;
      }
    },
    onSelect: (raycaster) => {
      const idx = picker.pickRay(raycaster);
      if (idx < 0) game.clearSelection();
      else game.clickCell(idx);
    },
    hud: {
      controls: [
        { id: 'undo', label: 'Undo', onClick: () => game.undo() },
        {
          id: 'explode',
          label: 'Explode',
          onClick: () => setExplode(view.explode > 0.5 ? 0 : 1),
        },
        {
          id: 'xray',
          label: 'X-Ray',
          onClick: () => setXray(!view.xrayOn),
        },
        {
          id: 'new',
          label: 'New Game',
          onClick: () => game.newGame(startConfigFromStore()),
        },
      ],
    },
    onSessionEnd: () => {
      if (xrUnsubFrame) {
        xrUnsubFrame();
        xrUnsubFrame = null;
      }
      xrSession = null;
    },
  });
  xrUnsubFrame = scene.onFrame((dt) => {
    if (xrSession) xrSession.update(dt);
  });
  return xrSession;
}

if (window.CognotikGameBar && typeof window.CognotikGameBar.registerXR === 'function') {
  window.CognotikGameBar.registerXR({
    enter: enter3DCheckersXR,
    exit: () => xrSession && xrSession.end(),
  });
}
document.addEventListener('cognotik:xrrequest', (ev) => {
  enter3DCheckersXR((ev && ev.detail) || {}).catch((err) => console.warn('[3d-checkers XR]', err));
});
