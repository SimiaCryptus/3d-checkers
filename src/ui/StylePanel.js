import {
  THEMES,
  THEME_GROUPS,
  STYLE_FIELDS,
  normalizeThemeId,
  resolveStyle,
  nextTheme,
} from '../core/themes.js';
import { readSceneStyle } from '../core/cssTheme.js';
import { toast } from './Toast.js';

const fmt = (v) => (typeof v === 'number' ? v.toFixed(2).replace(/\.?0+$/, '') : '');

/**
 * "Appearance" dialog: pick a preset theme (with live swatch chips), then
 * fine-tune individual style settings (colours, transparency, lighting).
 * Tweaks are stored in the settings store as `style` overrides on top of the
 * chosen `theme`, so "Reset to theme" can always return to the preset.
 * Every change is applied live.
 */
export function initStylePanel({ store, themeSync = null, onApply }) {
  const el = document.getElementById('style');
  const form = document.getElementById('style-form');
  const groupsEl = document.getElementById('style-groups');
  const resetBtn = document.getElementById('style-reset');
  const closeBtn = document.getElementById('style-close');
  const themeSel = form.elements.theme;

  themeSel.innerHTML = '';
  for (const [groupLabel, list] of THEME_GROUPS) {
    const og = document.createElement('optgroup');
    og.label = groupLabel;
    for (const t of list) og.appendChild(new Option(t.label, t.id));
    themeSel.appendChild(og);
  }

  // Swatch grid directly beneath the Theme select row for one-click visual switching.
  const swatchGrid = document.createElement('div');
  swatchGrid.className = 'style-theme-grid';
  const swatchButtons = new Map();
  for (const [, list] of THEME_GROUPS) {
    for (const t of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'style-theme-card';
      btn.dataset.themeId = t.id;
      const chips = document.createElement('span');
      chips.className = 'theme-chips';
      chips.setAttribute('aria-hidden', 'true');
      if (t.swatches) {
        for (const k of ['canvas', 'surface', 'brand', 'accent']) {
          if (!t.swatches[k]) continue;
          const i = document.createElement('i');
          i.style.background = t.swatches[k];
          chips.appendChild(i);
        }
      }
      const name = document.createElement('span');
      name.className = 'style-theme-name';
      name.textContent = t.label;
      btn.append(chips, name);
      btn.addEventListener('click', () => setTheme(t.id));
      swatchGrid.appendChild(btn);
      swatchButtons.set(t.id, btn);
    }
  }
  const themeRow = themeSel.closest('.row');
  if (themeRow && themeRow.parentElement) {
    themeRow.parentElement.insertBefore(swatchGrid, themeRow.nextSibling);
  }

  const themeName = () => normalizeThemeId(themeSync ? themeSync.getTheme() : store.get('theme'));
  const overrides = () => ({ ...(store.get('style') || {}) });
  const current = () => resolveStyle(themeName(), store.get('style'), readSceneStyle(themeName()));
  const apply = () => onApply(current());

  // Build one control per STYLE_FIELDS entry, grouped into fieldsets.
  const inputs = new Map();
  const groups = new Map();
  for (const f of STYLE_FIELDS) {
    let fs = groups.get(f.group);
    if (!fs) {
      fs = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = f.group;
      fs.appendChild(legend);
      groups.set(f.group, fs);
      groupsEl.appendChild(fs);
    }
    const row = document.createElement('label');
    row.className = 'row';
    const text = document.createElement('span');
    text.textContent = f.label;
    const input = document.createElement('input');
    input.name = f.key;
    if (f.type === 'color') input.type = 'color';
    else if (f.type === 'check') input.type = 'checkbox';
    else Object.assign(input, { type: 'range', min: f.min, max: f.max, step: f.step });
    const out = f.type === 'range' ? document.createElement('output') : null;
    row.append(text, input);
    if (out) row.appendChild(out);
    fs.appendChild(row);
    inputs.set(f.key, { input, out, field: f });
    input.addEventListener('input', () => {
      const v =
        f.type === 'check' ? input.checked : f.type === 'color' ? input.value : +input.value;
      if (out) out.value = fmt(v);
      const o = overrides();
      o[f.key] = v;
      store.set('style', o);
      resetBtn.disabled = false;
      apply();
    });
  }

  function fill() {
    const id = themeName();
    const s = current();
    themeSel.value = id;
    for (const [tid, btn] of swatchButtons) {
      btn.classList.toggle('active', tid === id);
      btn.setAttribute('aria-pressed', String(tid === id));
    }
    for (const { input, out, field } of inputs.values()) {
      if (field.type === 'check') input.checked = !!s[field.key];
      else input.value = s[field.key];
      if (out) out.value = fmt(s[field.key]);
    }
    resetBtn.disabled = Object.keys(store.get('style') || {}).length === 0;
  }

  function setTheme(name, announce = false) {
    const id = normalizeThemeId(name);
    store.set('style', {}); // a fresh preset discards previous tweaks
    if (themeSync) {
      themeSync.select(id);
    } else {
      store.set('theme', id);
      fill();
      apply();
    }
    if (announce) toast(`Theme: ${THEMES[themeName()].label}`);
  }

  themeSel.addEventListener('change', () => setTheme(themeSel.value));
  resetBtn.addEventListener('click', () => setTheme(themeName()));
  closeBtn.addEventListener('click', () => api.hide());
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    api.hide();
  });

  const api = {
    show() {
      fill();
      el.classList.remove('hidden');
    },
    hide() {
      el.classList.add('hidden');
    },
    isOpen() {
      return !el.classList.contains('hidden');
    },
    /** Step to the next preset in the manifest (keyboard `T`). */
    cycle() {
      setTheme(nextTheme(themeName()), true);
    },
    setTheme,
    getTheme: themeName,
    fill,
    current,
    apply,
  };
  fill();
  return api;
}
