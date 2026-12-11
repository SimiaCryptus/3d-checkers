import { LEVELS } from '../engine/geometry.js';
import { getLevelGap } from '../core/constants.js';
import { THEME_GROUPS, getTheme } from '../core/themes.js';

/** Attach a listener only when the element actually exists. */
function on(el, type, fn) {
  if (el) el.addEventListener(type, fn);
}

/** Build a row of live colour swatch chips from a ThemeCAD manifest entry. */
function buildSwatchChips(swatches, keys = ['canvas', 'brand', 'accent']) {
  const wrap = document.createElement('span');
  wrap.className = 'theme-chips';
  wrap.setAttribute('aria-hidden', 'true');
  if (!swatches) return wrap;
  for (const k of keys) {
    if (!swatches[k]) continue;
    const chip = document.createElement('i');
    chip.style.background = swatches[k];
    wrap.appendChild(chip);
  }
  return wrap;
}

/**
 * The Gap slider is optional in the markup — build it on demand so the control
 * is always available (and so a mangled/duplicated `#level-gap` can't break it).
 */
function ensureGapSlider() {
  const existing = document.getElementById('level-gap');
  if (existing) return existing;
  const explode = document.getElementById('explode');
  const host = document.getElementById('view-controls') || explode?.closest('label')?.parentElement;
  if (!host) return null;
  const label = document.createElement('label');
  label.className = 'three-d-only';
  label.textContent = 'Gap ';
  const input = document.createElement('input');
  input.type = 'range';
  input.id = 'level-gap';
  input.min = '0';
  input.max = '4';
  input.step = '0.05';
  input.value = String(getLevelGap());
  label.appendChild(input);
  const anchor = explode?.closest('label');
  if (anchor && anchor.parentElement === host) host.insertBefore(label, anchor.nextSibling);
  else host.insertBefore(label, host.firstChild);
  return input;
}

/**
 * Swatch-chip theme picker driven by `theme-manifest.js` (via `THEME_GROUPS`).
 * Any new theme added to `theme.themecad.js` appears here automatically with
 * live swatch chips.
 */
function initThemePicker({ setTheme, getTheme: getCurrentTheme }) {
  let host = document.getElementById('theme-picker');
  if (!host) {
    const level = document.getElementById('level');
    const parent =
      document.getElementById('view-controls') || level?.closest('label')?.parentElement;
    if (!parent) return null;
    host = document.createElement('div');
    host.id = 'theme-picker';
    host.className = 'theme-picker';
    const anchor = level?.closest('label');
    if (anchor && anchor.parentElement === parent) parent.insertBefore(host, anchor.nextSibling);
    else parent.appendChild(host);
  }

  host.innerHTML = '';
  const rowLabel = document.createElement('span');
  rowLabel.className = 'theme-picker-label';
  rowLabel.textContent = 'Theme';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'theme-trigger';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.title = 'Switch theme (T cycles)';

  const triggerChips = document.createElement('span');
  triggerChips.className = 'theme-chips';
  triggerChips.setAttribute('aria-hidden', 'true');
  const triggerText = document.createElement('span');
  triggerText.className = 'theme-trigger-name';
  trigger.append(triggerChips, triggerText);

  const popover = document.createElement('div');
  popover.className = 'theme-popover hidden';
  popover.setAttribute('role', 'listbox');
  popover.setAttribute('aria-label', 'Themes');

  const optionBtns = new Map();
  for (const [groupName, list] of THEME_GROUPS) {
    const heading = document.createElement('div');
    heading.className = 'theme-group-title';
    heading.textContent = groupName;
    popover.appendChild(heading);

    for (const t of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-option';
      btn.setAttribute('role', 'option');
      btn.dataset.themeId = t.id;
      btn.append(
        buildSwatchChips(t.swatches, ['canvas', 'surface', 'brand', 'accent']),
        Object.assign(document.createElement('span'), {
          className: 'theme-option-label',
          textContent: t.label,
        })
      );
      btn.addEventListener('click', () => {
        setTheme?.(t.id);
        close();
      });
      popover.appendChild(btn);
      optionBtns.set(t.id, btn);
    }
  }

  host.append(rowLabel, trigger, popover);

  const open = () => {
    popover.classList.remove('hidden');
    trigger.setAttribute('aria-expanded', 'true');
  };
  const close = () => {
    popover.classList.add('hidden');
    trigger.setAttribute('aria-expanded', 'false');
  };
  const isOpen = () => !popover.classList.contains('hidden');

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isOpen()) close();
    else open();
  });
  document.addEventListener('click', (e) => {
    if (isOpen() && !host.contains(e.target)) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) close();
  });

  function sync() {
    const id = getCurrentTheme?.();
    const t = getTheme(id);
    if (!t) return;
    triggerText.textContent = t.label;
    triggerChips.innerHTML = '';
    if (t.swatches) {
      for (const k of ['canvas', 'brand', 'accent']) {
        if (!t.swatches[k]) continue;
        const chip = document.createElement('i');
        chip.style.background = t.swatches[k];
        triggerChips.appendChild(chip);
      }
    }
    for (const [optId, btn] of optionBtns) {
      const active = optId === t.id;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    }
  }

  return { sync };
}

export function initViewControls({
  view,
  scene,
  setExplode,
  setFocusLevel,
  setXray,
  setGap,
  setTheme,
  getTheme: getCurrentTheme,
}) {
  const slider = document.getElementById('explode');
  const gapEl = ensureGapSlider();
  const modes = document.getElementById('view-modes');
  const level = document.getElementById('level');
  const themePicker = initThemePicker({ setTheme, getTheme: getCurrentTheme });
  const presets = document.getElementById('camera-presets');

  if (!slider || !gapEl || !modes || !level || !presets) {
    console.warn('[ViewControls] missing element(s):', {
      explode: !!slider,
      'level-gap': !!gapEl,
      'view-modes': !!modes,
      level: !!level,
      'camera-presets': !!presets,
    });
  }

  on(slider, 'input', () => setExplode(+slider.value, false));
  on(gapEl, 'input', () => setGap(+gapEl.value));
  on(modes, 'click', (e) => {
    const mode = e.target.dataset.mode;
    if (!mode) return;
    if (mode === 'compact') setExplode(0);
    else if (mode === 'exploded') setExplode(1);
    else if (mode === 'slice')
      setFocusLevel(view.focusLevel >= 0 ? -1 : Math.max(0, level ? +level.value : 0));
    else if (mode === 'xray') setXray(!view.xrayOn);
  });
  on(level, 'change', () => setFocusLevel(+level.value));
  on(presets, 'click', (e) => {
    if (e.target.dataset.preset) scene.setPreset(e.target.dataset.preset);
  });
  on(document.getElementById('btn-classic-flip'), 'click', () => scene.flip());
  on(document.getElementById('btn-classic-reset-cam'), 'click', () => {
    scene.setClassicCamera(true, scene.classicFacing);
  });

  /** Keep the level picker in step with the configured number of levels. */
  function rebuildLevels() {
    if (!level || level.options.length === LEVELS + 1) return;
    level.innerHTML = '';
    level.add(new Option('All', '-1'));
    for (let z = 0; z < LEVELS; z++) level.add(new Option(String(z + 1), String(z)));
  }

  function sync() {
    rebuildLevels();
    if (slider) slider.value = view.explode;
    if (gapEl) gapEl.value = getLevelGap();
    if (modes) {
      for (const b of modes.children) {
        const m = b.dataset.mode;
        b.classList.toggle(
          'active',
          (m === 'compact' && view.explode < 0.05) ||
            (m === 'exploded' && view.explode >= 0.05) ||
            (m === 'slice' && view.focusLevel >= 0) ||
            (m === 'xray' && view.xrayOn)
        );
      }
    }
    if (level) level.value = String(view.focusLevel < LEVELS ? view.focusLevel : -1);
    themePicker?.sync();
  }
  sync();
  return { sync };
}
