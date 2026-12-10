let activeConfirmDone = null;
let activeGameOverClose = null;

export function showGameOver({ title, text, record = '' }, { onNew, onClose }) {
  const el = document.getElementById('gameover');
  el.querySelector('#gameover-title').textContent = title;
  el.querySelector('#gameover-text').textContent = text;
  const recEl = el.querySelector('#gameover-record');
  if (recEl) {
    recEl.textContent = record;
    recEl.classList.toggle('hidden', !record);
  }
  el.classList.remove('hidden');
  const close = () => {
    el.classList.add('hidden');
    activeGameOverClose = null;
    onClose?.();
  };
  activeGameOverClose = close;
  const newBtn = el.querySelector('#gameover-new');
  newBtn.onclick = () => {
    el.classList.add('hidden');
    activeGameOverClose = null;
    onNew?.();
  };
  el.querySelector('#gameover-close').onclick = close;
  newBtn?.focus();
}

export function isGameOverOpen() {
  const el = document.getElementById('gameover');
  return Boolean(el && !el.classList.contains('hidden'));
}

export function closeGameOver() {
  activeGameOverClose?.();
}

export function confirmDialog(text) {
  return new Promise((resolve) => {
    const el = document.getElementById('confirm');
    el.querySelector('#confirm-text').textContent = text;
    el.classList.remove('hidden');
    const done = (v) => {
      el.classList.add('hidden');
      activeConfirmDone = null;
      resolve(v);
    };
    activeConfirmDone = done;
    const okBtn = el.querySelector('#confirm-ok');
    okBtn.onclick = () => done(true);
    el.querySelector('#confirm-cancel').onclick = () => done(false);
    okBtn?.focus();
  });
}

export function isConfirmOpen() {
  const el = document.getElementById('confirm');
  return Boolean(el && !el.classList.contains('hidden'));
}

export function cancelConfirm() {
  activeConfirmDone?.(false);
}

export function initHelpModal() {
  const el = document.getElementById('help-modal');
  const closeBtn = document.getElementById('help-close');
  let returnFocusTo = null;

  const api = {
    show() {
      if (!el) return;
      returnFocusTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      el.classList.remove('hidden');
      closeBtn?.focus();
    },
    hide() {
      if (!el) return;
      el.classList.add('hidden');
      returnFocusTo?.focus?.();
      returnFocusTo = null;
    },
    toggle() {
      if (api.isOpen()) api.hide();
      else api.show();
    },
    isOpen() {
      return Boolean(el && !el.classList.contains('hidden'));
    },
  };

  closeBtn?.addEventListener('click', () => api.hide());
  el?.addEventListener('click', (e) => {
    if (e.target === el) api.hide();
  });
  return api;
}
