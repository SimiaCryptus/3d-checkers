(() => {
  const STORAGE_KEY = '3d-checkers-demo-theme';
  const THEME_GROUPS = [
    {
      label: 'Dark',
      options: [
        { id: 'midnight', label: 'Midnight' },
        { id: 'classic', label: 'Classic' },
        { id: 'neon', label: 'Neon' },
        { id: 'forest', label: 'Forest' },
        { id: 'blueprint', label: 'Blueprint' },
        { id: 'rosewood', label: 'Rosewood' },
        { id: 'marble', label: 'Marble' },
        { id: 'ivory', label: 'Ivory' },
        { id: 'highContrast', label: 'High Contrast' },
      ],
    },
    {
      label: 'Light',
      options: [
        { id: 'glass', label: 'Glass' },
        { id: 'terracotta', label: 'Terracotta' },
        { id: 'matcha', label: 'Matcha' },
      ],
    },
  ];

  const LIGHT_THEMES = new Set(['glass', 'terracotta', 'matcha']);

  function applyTheme(themeId) {
    const root = document.documentElement;
    if (!themeId || themeId === 'system') {
      root.setAttribute('data-theme', 'midnight');
      root.style.colorScheme = 'dark';
    } else {
      root.setAttribute('data-theme', themeId);
      root.style.colorScheme = LIGHT_THEMES.has(themeId) ? 'light' : 'dark';
    }
  }

  function initialTheme() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) return saved;
    } catch {
      // Ignore storage restrictions on file:// or private mode
    }
    return (
      document.documentElement.getAttribute('data-default-theme') ||
      document.documentElement.getAttribute('data-theme') ||
      'midnight'
    );
  }

  const active = initialTheme();
  applyTheme(active);

  function bindSwitcher() {
    const select = document.getElementById('demo-theme-select');
    if (!select) return;

    if (select.options.length === 0) {
      for (const group of THEME_GROUPS) {
        const optgroup = document.createElement('optgroup');
        optgroup.label = group.label;
        for (const opt of group.options) {
          const el = document.createElement('option');
          el.value = opt.id;
          el.textContent = opt.label;
          optgroup.appendChild(el);
        }
        select.appendChild(optgroup);
      }
    }

    select.value = active;
    select.addEventListener('change', () => {
      const next = select.value;
      applyTheme(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindSwitcher, { once: true });
  } else {
    bindSwitcher();
  }
})();
