/* ELSA Studio — Per-User Theme Engine & WCAG 2.2 AA+ Color Generator */
(function () {
  const THEME_KEY_PREFIX = 'elsa_user_theme_v1_';
  const THEME_ONB_PREFIX = 'elsa_theme_onb_done_';

  const DEFAULT_THEME = {
    id: 'default',
    name: 'ELSA Studio (Default)',
    source: 'ELSA România',
    accent: '#0d99ff',
    secondary: '#ff7400',
    tintCanvas: false
  };

  // Derived directly from integrated ELSA România data.js & Project Cards brand colors
  const ELSA_BRAND_PRESETS = [
    DEFAULT_THEME,
    { id: 'elsa-navy', name: 'ELSA România Navy', source: 'Brand JSON', accent: '#3a77ea', secondary: '#ff7400', tintCanvas: true },
    { id: 'elsa-elr', name: 'ELSA Law Review', source: 'Brand JSON', accent: '#1b69ee', secondary: '#ff7400', tintCanvas: true },
    { id: 'elsa-mcc', name: 'Helga Pedersen MCC', source: 'Project Card', accent: '#6d66d6', secondary: '#ff7400', tintCanvas: true },
    { id: 'elsa-hrc', name: 'Human Rights Campaign', source: 'Project Card', accent: '#d64546', secondary: '#ff7400', tintCanvas: true },
    { id: 'elsa-orange', name: 'ELSA Accent Orange', source: 'Brand JSON', accent: '#ff7400', secondary: '#3a77ea', tintCanvas: false }
  ];

  // Additional curated accessible themes
  const EXTRA_PRESETS = [
    { id: 'emerald', name: 'Emerald Focus', source: 'Curated', accent: '#10b981', secondary: '#34d399', tintCanvas: true },
    { id: 'violet', name: 'Royal Violet', source: 'Curated', accent: '#8b5cf6', secondary: '#c084fc', tintCanvas: true },
    { id: 'amber', name: 'Warm Amber', source: 'Curated', accent: '#f59e0b', secondary: '#fbbf24', tintCanvas: false },
    { id: 'teal', name: 'Nordic Teal', source: 'Curated', accent: '#14b8a6', secondary: '#38bdf8', tintCanvas: true },
    { id: 'rose', name: 'Crimson Rose', source: 'Curated', accent: '#f43f5e', secondary: '#fb7185', tintCanvas: false },
    { id: 'slate', name: 'Monochrome Slate', source: 'Curated', accent: '#94a3b8', secondary: '#cbd5e1', tintCanvas: false }
  ];

  // ---------------- COLOR & WCAG 2.2 MATH ----------------
  function normalizeHex(hex) {
    const clean = String(hex || '').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) return '#' + clean.toLowerCase();
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
      return '#' + clean.split('').map(c => c + c).join('').toLowerCase();
    }
    return '#0d99ff';
  }

  function hexToRgb(hex) {
    const h = normalizeHex(hex).slice(1);
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16)
    };
  }

  function rgbToHex(r, g, b) {
    const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return '#' + c(r) + c(g) + c(b);
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return { h: h * 360, s: s * 100, l: l * 100 };
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
  }

  function relativeLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const lin = v => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }

  function contrastRatio(hexA, hexB) {
    const l1 = relativeLuminance(hexA);
    const l2 = relativeLuminance(hexB);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function computePalette(accentHex, tintCanvas = false) {
    const base = normalizeHex(accentHex);
    const rgb = hexToRgb(base);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

    // Ensure accent is visible on dark canvas (#1e1e1e) with >= 4.5:1 ratio
    let readableAccent = base;
    let tryL = hsl.l;
    while (contrastRatio(readableAccent, '#1e1e1e') < 4.5 && tryL < 86) {
      tryL += 3;
      readableAccent = hslToHex(hsl.h, Math.min(92, hsl.s), tryL);
    }

    const rHsl = rgbToHsl(hexToRgb(readableAccent).r, hexToRgb(readableAccent).g, hexToRgb(readableAccent).b);
    const hover = hslToHex(rHsl.h, Math.min(96, rHsl.s), Math.min(88, rHsl.l + 8));

    // Choose optimal text color on accent button (white vs dark charcoal)
    const cWhite = contrastRatio(readableAccent, '#ffffff');
    const cDark = contrastRatio(readableAccent, '#0b1220');
    const onAccent = cWhite >= cDark ? '#ffffff' : '#0b1220';
    const bestRatio = Math.max(cWhite, cDark);
    const wcagGrade = bestRatio >= 7 ? 'AAA' : (bestRatio >= 4.5 ? 'AA' : 'AA Large');

    // Subtle tinted dark surfaces matching the chosen hue
    const canvas = tintCanvas ? hslToHex(hsl.h, Math.min(18, hsl.s * 0.28), 11.5) : '#1e1e1e';
    const panel = tintCanvas ? hslToHex(hsl.h, Math.min(16, hsl.s * 0.24), 16.5) : '#2c2c2c';
    const card = tintCanvas ? hslToHex(hsl.h, Math.min(15, hsl.s * 0.22), 20.5) : '#333333';
    const input = tintCanvas ? hslToHex(hsl.h, Math.min(16, hsl.s * 0.24), 13.5) : '#232323';
    const hoverBg = tintCanvas ? hslToHex(hsl.h, Math.min(15, hsl.s * 0.22), 24.5) : '#3c3c3c';
    const border = tintCanvas ? hslToHex(hsl.h, Math.min(18, hsl.s * 0.26), 25) : '#3d3d3d';
    const borderStrong = tintCanvas ? hslToHex(hsl.h, Math.min(20, hsl.s * 0.28), 32) : '#4e4e4e';

    return {
      accent: readableAccent,
      hover,
      onAccent,
      bestRatio: bestRatio.toFixed(1),
      darkRatio: contrastRatio(readableAccent, canvas).toFixed(1),
      wcagGrade,
      canvas,
      panel,
      card,
      input,
      hoverBg,
      border,
      borderStrong
    };
  }

  // ---------------- PER-USER STORAGE ----------------
  function getUserEmail() {
    const u = typeof window.getElsaActiveUser === 'function' ? window.getElsaActiveUser() : null;
    return (u?.email || 'default').toLowerCase();
  }

  function loadUserTheme() {
    try {
      const raw = JSON.parse(localStorage.getItem(THEME_KEY_PREFIX + getUserEmail()) || 'null');
      if (raw && raw.accent) return raw;
    } catch (_) {}
    return DEFAULT_THEME;
  }

  function saveUserTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY_PREFIX + getUserEmail(), JSON.stringify(theme));
    } catch (_) {}
  }

  function applyTheme(theme) {
    const t = theme || DEFAULT_THEME;
    const p = computePalette(t.accent, !!t.tintCanvas);
    const root = document.documentElement;
    root.style.setProperty('--elsa-blue', p.accent);
    root.style.setProperty('--elsa-blue-hover', p.hover);
    root.style.setProperty('--elsa-on-accent', p.onAccent);
    root.style.setProperty('--bg-canvas', p.canvas);
    root.style.setProperty('--bg-panel', p.panel);
    root.style.setProperty('--bg-card', p.card);
    root.style.setProperty('--bg-input', p.input);
    root.style.setProperty('--bg-hover', p.hoverBg);
    root.style.setProperty('--border', p.border);
    root.style.setProperty('--border-strong', p.borderStrong);
    if (t.secondary) root.style.setProperty('--elsa-orange', normalizeHex(t.secondary));
    else root.style.setProperty('--elsa-orange', '#ff7400');
    return p;
  }

  function applyForCurrentUser() {
    const t = loadUserTheme();
    return applyTheme(t);
  }

  function pickReadableSeed(br) {
    const candidates = [br.primary, br.secondary, br.accent, ...(Array.isArray(br.palette) ? br.palette : [])]
      .filter(Boolean)
      .map(normalizeHex);
    // Prefer a chromatic non-black/non-white color for primary accent
    const chromatic = candidates.find(hex => {
      const { r, g, b } = hexToRgb(hex);
      const { s, l } = rgbToHsl(r, g, b);
      return l > 10 && l < 92 && s > 12;
    });
    return chromatic || candidates[0] || '#0d99ff';
  }

  function getDynamicBrandPresets() {
    const list = [DEFAULT_THEME];
    try {
      const liveBrands = typeof window.getElsaBrands === 'function'
        ? window.getElsaBrands()
        : (window.ELSA_SEED_DATA?.brands || []);
      liveBrands.forEach(b => {
        if (!b || !b.name) return;
        if (b.id === 'br-elsa' || /elsa rom[aâ]nia \(default\)/i.test(b.name)) return;
        const swatches = (Array.isArray(b.palette) && b.palette.length)
          ? b.palette.map(normalizeHex)
          : [b.primary, b.secondary, b.accent].filter(Boolean).map(normalizeHex);
        const accent = pickReadableSeed(b);
        const secondaryRaw = normalizeHex(b.accent || b.secondary || '#ff7400');
        const secL = rgbToHsl(hexToRgb(secondaryRaw).r, hexToRgb(secondaryRaw).g, hexToRgb(secondaryRaw).b).l;
        const secondary = (secL > 12 && secL < 92) ? secondaryRaw : accent;
        list.push({
          id: 'br-' + (b.id || b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
          name: b.name,
          source: `Primary ${String(b.primary || accent).toUpperCase()}`,
          accent,
          secondary,
          swatches: swatches.slice(0, 6),
          tintCanvas: true
        });
      });
    } catch (_) {}
    return list;
  }

  // ---------------- THEME TUTORIAL ----------------
  function maybeRunThemeTutorial(force = false) {
    const em = getUserEmail();
    const key = THEME_ONB_PREFIX + em;
    if (!force && localStorage.getItem(key) === '1') return;
    if (typeof window.runCustomCoachTutorial !== 'function') return;
    window.runCustomCoachTutorial([
      {
        badge: 'Temă · 1/3',
        title: 'Personalizează-ți propriul spațiu',
        body: 'Tema aleasă se salvează strict pe contul tău — colegii tăi își păstrează propriile culori fără conflicte.',
        selector: '#themePresetsBrand'
      },
      {
        badge: 'Temă · 2/3',
        title: 'Generator live cu contrast verificat',
        body: 'Alege orice culoare de accent și aplicația calculează automat nuanța lizibilă și textul optim pentru butoane (WCAG AA/AAA).',
        selector: '#themeCustomGen'
      },
      {
        badge: 'Temă · 3/3',
        title: 'Revenire la Default oricând',
        body: 'Dacă vrei să revii la culorile oficiale ELSA Studio, apasă „Resetează la Default”.',
        selector: '#themeResetBtn'
      }
    ], () => {
      localStorage.setItem(key, '1');
    });
  }

  // ---------------- MODAL UI ----------------
  function openModal() {
    const modal = document.getElementById('themeModal');
    const body = document.getElementById('themeModalBody');
    if (!modal || !body) return;

    let current = loadUserTheme();
    const brandPresets = getDynamicBrandPresets();

    function renderModal() {
      const p = computePalette(current.accent, !!current.tintCanvas);
      const isDefault = current.id === 'default' && !current.tintCanvas;
      const swatchCard = pr => {
        const active = current.id === pr.id;
        const cp = computePalette(pr.accent, !!pr.tintCanvas);
        const dots = (Array.isArray(pr.swatches) && pr.swatches.length)
          ? pr.swatches.map(hex => `<span class="theme-swatch-dot" style="background:${hex};border:1px solid rgba(255,255,255,0.18)"></span>`).join('')
          : `<span class="theme-swatch-dot" style="background:${cp.canvas};border:1px solid ${cp.borderStrong}"></span><span class="theme-swatch-dot" style="background:${cp.accent}"></span><span class="theme-swatch-dot" style="background:${pr.secondary || '#ff7400'}"></span>`;
        return `
          <button class="theme-preset-card ${active ? 'is-active' : ''}" data-theme-preset="${pr.id}" type="button">
            <span class="theme-swatch-row">${dots}</span>
            <strong>${pr.name}</strong>
            <small class="muted">${pr.source}</small>
          </button>`;
      };

      body.innerHTML = `
        <div class="theme-section">
          <div class="theme-sec-head">
            <strong>Branding &amp; Proiecte (${brandPresets.length})</strong>
            <span class="badge-soft">Live din tabul tău</span>
          </div>
          <div class="theme-grid" id="themePresetsBrand">
            ${brandPresets.map(swatchCard).join('')}
          </div>
        </div>

        <div class="theme-section">
          <div class="theme-sec-head">
            <strong>Teme suplimentare</strong>
          </div>
          <div class="theme-grid">
            ${EXTRA_PRESETS.map(swatchCard).join('')}
          </div>
        </div>

        <div class="theme-section theme-gen-box" id="themeCustomGen">
          <div class="theme-sec-head">
            <strong>Generator personal de temă</strong>
            <span class="theme-wcag-badge" style="background:${p.accent};color:${p.onAccent}">
              Contrast ${p.bestRatio}:1 · ${p.wcagGrade}
            </span>
          </div>
          <div class="theme-gen-controls">
            <label class="field">
              <span>Culoare accent</span>
              <div class="color-hex-preview-row">
                <input type="color" id="themeColorPicker" value="${normalizeHex(current.accent)}" />
                <input type="text" id="themeColorHex" value="${normalizeHex(current.accent)}" maxlength="7" />
              </div>
            </label>
            <label class="pm-milestone-toggle" style="margin-top:20px;">
              <div><strong>Nuanțează subtil fundalul</strong><small>Adaptează griurile panourilor la culoarea aleasă</small></div>
              <input type="checkbox" id="themeTintCanvas" ${current.tintCanvas ? 'checked' : ''} />
            </label>
          </div>

          <div class="theme-live-preview" style="background:${p.canvas};border-color:${p.borderStrong}">
            <div class="theme-lp-bar" style="background:${p.panel};border-color:${p.border}">
              <span class="theme-lp-pill" style="background:${p.accent};color:${p.onAccent}">Buton principal</span>
              <span class="theme-lp-link" style="color:${p.accent}">Accent pe fundal (${p.darkRatio}:1)</span>
            </div>
            <div class="theme-lp-card" style="background:${p.card};border-color:${p.border}">
              <strong>Previzualizare live</strong>
              <small style="color:#b3b3b3">Modificarea se aplică instant doar pe contul tău.</small>
            </div>
          </div>
        </div>

        <div class="panel-actions" style="justify-content:space-between;margin-top:12px;">
          <button class="btn-secondary btn-sm" id="themeResetBtn" type="button" ${isDefault ? 'disabled' : ''}>Resetează la Default</button>
          <button class="btn-primary btn-sm" id="themeDoneBtn" type="button">Gata</button>
        </div>
      `;

      body.querySelectorAll('[data-theme-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.themePreset;
          const all = [...brandPresets, ...EXTRA_PRESETS];
          const found = all.find(x => x.id === id);
          if (!found) return;
          current = { ...found };
          saveUserTheme(current);
          applyTheme(current);
          renderModal();
          if (current.id !== 'default') maybeRunThemeTutorial(false);
        });
      });

      const picker = body.querySelector('#themeColorPicker');
      const hexInp = body.querySelector('#themeColorHex');
      const tintChk = body.querySelector('#themeTintCanvas');

      const updateCustom = (hex, tint) => {
        current = { id: 'custom', name: 'Temă personalizată', source: 'Custom', accent: normalizeHex(hex), secondary: '#ff7400', tintCanvas: tint };
        saveUserTheme(current);
        applyTheme(current);
        const np = computePalette(current.accent, tint);
        const badge = body.querySelector('.theme-wcag-badge');
        if (badge) {
          badge.style.background = np.accent;
          badge.style.color = np.onAccent;
          badge.textContent = `Contrast ${np.bestRatio}:1 · ${np.wcagGrade}`;
        }
        const lp = body.querySelector('.theme-live-preview');
        if (lp) {
          lp.style.background = np.canvas;
          lp.style.borderColor = np.borderStrong;
          lp.querySelector('.theme-lp-bar').style.background = np.panel;
          lp.querySelector('.theme-lp-bar').style.borderColor = np.border;
          const pill = lp.querySelector('.theme-lp-pill');
          pill.style.background = np.accent;
          pill.style.color = np.onAccent;
          const lnk = lp.querySelector('.theme-lp-link');
          lnk.style.color = np.accent;
          lnk.textContent = `Accent pe fundal (${np.darkRatio}:1)`;
          const crd = lp.querySelector('.theme-lp-card');
          crd.style.background = np.card;
          crd.style.borderColor = np.border;
        }
        const resetBtn = body.querySelector('#themeResetBtn');
        if (resetBtn) resetBtn.disabled = false;
      };

      picker.addEventListener('input', () => {
        hexInp.value = picker.value;
        updateCustom(picker.value, tintChk.checked);
      });
      hexInp.addEventListener('change', () => {
        const val = normalizeHex(hexInp.value);
        hexInp.value = val;
        picker.value = val;
        updateCustom(val, tintChk.checked);
      });
      tintChk.addEventListener('change', () => {
        updateCustom(picker.value, tintChk.checked);
        maybeRunThemeTutorial(false);
      });
      body.querySelector('#themeResetBtn').addEventListener('click', () => {
        current = { ...DEFAULT_THEME };
        saveUserTheme(current);
        applyTheme(current);
        renderModal();
      });
      body.querySelector('#themeDoneBtn').addEventListener('click', () => modal.classList.add('is-hidden'));
    }

    renderModal();
    modal.classList.remove('is-hidden');
  }

  window.ELSA_THEMES = { applyForCurrentUser, openModal, computePalette };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyForCurrentUser);
  else applyForCurrentUser();
})();
