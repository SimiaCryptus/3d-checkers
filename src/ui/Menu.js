import { SETUPS, piecesPerSide, setupRanks } from '../engine/setups.js';
import { THEME_GROUPS, normalizeThemeId } from '../core/themes.js';
import { DEFAULT_DIFFICULTY, DIFFICULTY_LEVELS, normalizeDifficulty } from '../difficultySync.js';

export function initMenu({
  store,
  difficultySync = null,
  getTheme = null,
  getRecord = null,
  onHelp = null,
  onReset = null,
  onStart,
}) {
  const el = document.getElementById('menu');
  const form = document.getElementById('menu-form');
  const cancel = document.getElementById('menu-cancel');
  const startBtn = document.getElementById('menu-start');
  const helpBtn = document.getElementById('menu-help');
  const resetBtn = document.getElementById('menu-reset');
  const variantToggle = document.getElementById('variant-toggle');
  const variantDesc = document.getElementById('variant-desc');
  const recordEl = document.getElementById('menu-record');
  const classicInput = document.getElementById('cfg-classic');

  const VARIANT_DESC = {
    signature: 'Multi-layer 3D stack · 3D diagonal jumps · slice & X-ray views',
    classic: 'Flat 8×8×1 board · locked overhead view · standard 2D checkers',
  };

  const fields = () => [...form.elements].filter((i) => i.name);
  // Fields are optional in the markup; fall back to stored settings/defaults.
  const field = (name) => form.elements[name] || null;
  const numField = (name, fallback) => +(field(name)?.value ?? store.get(name)) || fallback;
  const isClassicSelected = () => Boolean(classicInput?.checked);
  const levelCount = () => (isClassicSelected() ? 1 : numField('levels', 2));
  const boardSize = () => (isClassicSelected() ? 8 : numField('size', 8));

  const updateRecordBanner = () => {
    if (!recordEl || !getRecord) return;
    const mode = field('mode')?.value ?? store.get('mode') ?? 'cpu';
    const difficulty = normalizeDifficulty(
      field('difficulty')?.value ?? store.get('difficulty') ?? DEFAULT_DIFFICULTY
    );
    const text = getRecord({ classic: isClassicSelected(), mode, difficulty });
    recordEl.textContent = text || '';
    recordEl.classList.toggle('hidden', !text);
  };

  const syncVariantUi = (classic, { restoreLevels = false } = {}) => {
    const isClassic = !!classic;
    if (classicInput) classicInput.checked = isClassic;
    form.classList.toggle('classic-mode', isClassic);
    if (variantToggle) {
      for (const btn of variantToggle.querySelectorAll('button[data-classic]')) {
        const active = (btn.dataset.classic === '1') === isClassic;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
    }
    if (variantDesc) {
      variantDesc.textContent = isClassic ? VARIANT_DESC.classic : VARIANT_DESC.signature;
    }
    const levelsEl = field('levels');
    const sizeEl = field('size');
    const forcedEl = field('forcedCapture');
    const sidewaysEl = field('menSideways');
    const xrayEl = field('xrayAuto');
    if (isClassic) {
      if (levelsEl && +levelsEl.value > 1) store.set('saved3dLevels', +levelsEl.value);
      if (sizeEl) sizeEl.value = '8';
      if (levelsEl) levelsEl.value = '1';
      if (forcedEl) forcedEl.checked = true;
      if (sidewaysEl) sidewaysEl.checked = false;
      if (xrayEl) xrayEl.checked = false;
    } else if (restoreLevels) {
      const savedLevels = Math.max(2, +store.get('saved3dLevels') || 2);
      if (levelsEl && +levelsEl.value <= 1) levelsEl.value = String(savedLevels);
    }
    updateSetupLabels();
    updateRecordBanner();
  };
  /** The row (label) wrapping a control — works for radio groups too. */
  const rowOf = (ctrl) => {
    const el = ctrl && (ctrl.closest ? ctrl : ctrl[0]);
    return el?.closest?.('label, .row') ?? null;
  };
  /** The markup may predate autoplay — add the 0-player mode option on demand. */
  const ensureAutoMode = () => {
    const mode = field('mode');
    if (!mode) return;
    if (mode.tagName === 'SELECT') {
      if (![...mode.options].some((o) => o.value === 'auto'))
        mode.add(new Option('CPU vs CPU (autoplay)', 'auto'));
      return;
    }
    const radios = [...form.querySelectorAll('input[name=mode]')];
    if (!radios.length || radios.some((r) => r.value === 'auto')) return;
    const template = radios[radios.length - 1].closest('label');
    const wrap = document.createElement('label');
    wrap.className = template?.className ?? '';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'mode';
    input.value = 'auto';
    wrap.append(input, document.createTextNode(' CPU vs CPU (autoplay)'));
    (template?.parentElement ?? form).insertBefore(wrap, template ? template.nextSibling : null);
    input.addEventListener('change', toggleCpu);
  };
  const populateDifficultySelect = (sel, currentVal) => {
    if (!sel) return;
    if (difficultySync?.populateSelect) {
      difficultySync.populateSelect(sel);
    } else {
      sel.innerHTML = '';
      const gradeGroup = document.createElement('optgroup');
      gradeGroup.label = 'US Grade Levels (3–10)';
      const challengeGroup = document.createElement('optgroup');
      challengeGroup.label = 'Challenge Levels';
      for (const lvl of DIFFICULTY_LEVELS) {
        const opt = new Option(lvl.label, lvl.id);
        if (lvl.tier === 'grade') gradeGroup.appendChild(opt);
        else challengeGroup.appendChild(opt);
      }
      sel.append(gradeGroup, challengeGroup);
    }
    sel.value = normalizeDifficulty(currentVal ?? DEFAULT_DIFFICULTY);
  };
  let difficultyPopulated = false;
  const ensureDifficultyOptions = () => {
    if (difficultyPopulated) return;
    const sel = field('difficulty');
    if (sel) {
      populateDifficultySelect(
        sel,
        difficultySync ? difficultySync.get() : (store.get('difficulty') ?? DEFAULT_DIFFICULTY)
      );
    }
    difficultyPopulated = true;
  };
  /** Per-side engine strength pickers, used only by the 0-player mode. */
  const ensureAutoFields = () => {
    if (form.querySelector('.auto-only')) return;
    const anchor = rowOf(field('difficulty')) ?? rowOf(field('setup'));
    const host = anchor?.parentElement ?? form;
    let after = anchor;
    for (const [name, label] of [
      ['redDifficulty', 'Red CPU'],
      ['blackDifficulty', 'Black CPU'],
    ]) {
      const row = document.createElement('label');
      row.className = 'row auto-only hidden';
      row.textContent = `${label} `;
      const sel = document.createElement('select');
      sel.name = name;
      populateDifficultySelect(
        sel,
        store.get(name) ?? store.get('difficulty') ?? DEFAULT_DIFFICULTY
      );
      row.appendChild(sel);
      host.insertBefore(row, after ? after.nextSibling : null);
      after = row;
    }
  };

  // Piece counts depend on the board size and number of levels, so label the setups on the fly.
  const updateSetupLabels = () => {
    const setup = field('setup');
    if (!setup?.options) return;
    const size = boardSize(),
      levels = levelCount();
    for (const opt of setup.options) {
      const s = SETUPS[opt.value];
      if (!s) continue;
      const ranks = setupRanks(opt.value, size);
      const n = piecesPerSide(opt.value, size, levels);
      opt.textContent = `${s.label} — ${n} v ${n} (${ranks} rank${ranks > 1 ? 's' : ''})`;
    }
  };
  const ensureThemeOptions = () => {
    const sel = field('theme');
    if (!sel || sel.options.length > 0) return;
    for (const [groupLabel, list] of THEME_GROUPS) {
      const og = document.createElement('optgroup');
      og.label = groupLabel;
      for (const t of list) og.appendChild(new Option(t.label, t.id));
      sel.appendChild(og);
    }
  };
  const prefill = () => {
    ensureAutoMode();
    ensureDifficultyOptions();
    ensureAutoFields();
    ensureThemeOptions();
    for (const input of fields()) {
      const raw =
        input.name === 'theme' && getTheme
          ? getTheme()
          : input.name === 'difficulty' && difficultySync
            ? difficultySync.get()
            : store.get(input.name);
      if (raw === undefined) continue;
      const v =
        input.name === 'theme'
          ? normalizeThemeId(raw)
          : input.name === 'difficulty' ||
              input.name === 'redDifficulty' ||
              input.name === 'blackDifficulty'
            ? normalizeDifficulty(raw)
            : raw;
      if (input.type === 'checkbox') input.checked = !!v;
      else if (input.type === 'radio') input.checked = String(v) === input.value;
      else input.value = v;
    }
    syncVariantUi(!!store.get('classic'));
    toggleCpu();
    updateSetupLabels();
    updateRecordBanner();
  };
  const toggleCpu = () => {
    const mode = field('mode')?.value ?? store.get('mode');
    const cpu = mode === 'cpu';
    const auto = mode === 'auto';
    // Engine settings are relevant to both CPU modes; the human side is not.
    form.querySelectorAll('.cpu-only').forEach((r) => r.classList.toggle('hidden', !cpu && !auto));
    form.querySelectorAll('.auto-only').forEach((r) => r.classList.toggle('hidden', !auto));
    rowOf(field('humanSide'))?.classList.toggle('hidden', auto);
    rowOf(field('difficulty'))?.classList.toggle('hidden', auto);
    updateRecordBanner();
  };
  form
    .querySelectorAll('input[name=mode], select[name=mode]')
    .forEach((r) => r.addEventListener('change', toggleCpu));
  field('difficulty')?.addEventListener('change', (e) => {
    const nextId = normalizeDifficulty(e.target.value);
    if (difficultySync) difficultySync.set(nextId);
    updateRecordBanner();
  });
  variantToggle?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-classic]');
    if (!btn) return;
    const nextClassic = btn.dataset.classic === '1';
    syncVariantUi(nextClassic, { restoreLevels: !nextClassic });
  });
  for (const name of ['levels', 'size']) {
    field(name)?.addEventListener('change', updateSetupLabels);
    field(name)?.addEventListener('input', updateSetupLabels);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {};
    for (const input of fields()) {
      if (input.type === 'checkbox') data[input.name] = input.checked;
      else if (input.type === 'radio') {
        if (input.checked) data[input.name] = input.value;
      } else data[input.name] = input.type === 'number' ? +input.value : input.value;
    }
    const classic = Boolean(data.classic);
    if (classic) {
      data.size = 8;
      data.levels = 1;
      data.forcedCapture = true;
      data.menSideways = false;
      data.xrayAuto = false;
    } else if (+data.levels > 1) {
      store.set('saved3dLevels', +data.levels);
    }
    const nextDifficulty = normalizeDifficulty(
      data.difficulty ?? store.get('difficulty') ?? DEFAULT_DIFFICULTY
    );
    data.difficulty = nextDifficulty;
    if (data.redDifficulty !== undefined) {
      data.redDifficulty = normalizeDifficulty(data.redDifficulty);
    }
    if (data.blackDifficulty !== undefined) {
      data.blackDifficulty = normalizeDifficulty(data.blackDifficulty);
    }
    for (const k of Object.keys(data)) {
      if (k === 'theme' && getTheme) continue;
      store.set(k, data[k]);
    }
    if (difficultySync && difficultySync.get() !== nextDifficulty) {
      difficultySync.set(nextDifficulty);
    }
    api.hide();
    onStart({
      classic,
      mode: data.mode ?? store.get('mode') ?? 'cpu',
      humanSide: +(data.humanSide ?? store.get('humanSide') ?? 0),
      difficulty: nextDifficulty,
      redDifficulty: normalizeDifficulty(
        data.redDifficulty ?? store.get('redDifficulty') ?? nextDifficulty
      ),
      blackDifficulty: normalizeDifficulty(
        data.blackDifficulty ?? store.get('blackDifficulty') ?? nextDifficulty
      ),
      setup: data.setup ?? store.get('setup') ?? 'standard',
      size: classic ? 8 : +(data.size ?? store.get('size')) || 8,
      levels: classic ? 1 : +(data.levels ?? store.get('levels')) || 2,
      redName: data.redName || store.get('redName') || 'Red',
      blackName: data.blackName || store.get('blackName') || 'Black',
      theme: normalizeThemeId(data.theme ?? (getTheme ? getTheme() : store.get('theme'))),
    });
  });

  const api = {
    show() {
      prefill();
      el.classList.remove('hidden');
      cancel.disabled = !api.canCancel;
      startBtn?.focus();
    },
    hide() {
      el.classList.add('hidden');
    },
    isOpen() {
      return !el.classList.contains('hidden');
    },
    syncDifficulty(id) {
      const sel = field('difficulty');
      if (sel) sel.value = normalizeDifficulty(id);
      updateRecordBanner();
    },
    canCancel: false,
  };
  cancel.addEventListener('click', () => api.hide());
  helpBtn?.addEventListener('click', () => onHelp?.());
  resetBtn?.addEventListener('click', () => {
    onReset?.();
    prefill();
  });
  el.addEventListener('click', (e) => {
    if (e.target === el && api.canCancel) api.hide();
  });
  prefill();
  return api;
}
