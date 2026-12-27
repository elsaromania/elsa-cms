/* ELSA Studio — Per-User Theme Engine (Dark + Light, WCAG 2.2 AA+, Distinct Brand Mapping) */
(function () {
  const THEME_KEY_PREFIX = 'elsa_user_theme_v1_';
  const THEME_ONB_PREFIX = 'elsa_theme_onb_done_';

  const DEFAULT_THEME = {
    id: 'default',
    name: 'ELSA Studio (Dark)',
    source: 'Default',
    mode: 'dark',
    accent: '#0d99ff',
    secondary: '#ff7400',
    tintCanvas: false
  };

  const LIGHT_THEME = {
    id: 'elsa-light',
    name: 'ELSA Studio (Alb)',
    source: 'White Theme',
    mode: 'light',
    accent: '#0a3087',
    secondary: '#ff7400',
    tintCanvas: false
  };

  // Distinct signature colors so projects with blue primaries don't look identical
  const BRAND_SIGNATURE_MAP = [
    { match: /\b01\b|\blrg\b|research group/i, accent: '#ff7400', secondary: '#334155', canvasHue: 25, label: 'Orange · LRG' },
    { match: /\b02\b|\belr\b|law review/i, accent: '#cd950c', secondary: '#e8b931', canvasHue: 42, label: 'Gold · ELR' },
    { match: /\b03\b|\brole\b|rule of law/i, accent: '#79cf07', secondary: '#2563eb', canvasHue: 92, label: 'Lime & Cobalt' },
    { match: /\b04\b|\bahrc\b|human rights/i, accent: '#f02f7f', secondary: '#9d062d', canvasHue: 338, label: 'Magenta & Ruby' },
    { match: /\b05\b|\bifp\b|focus programme/i, accent: '#2ec49c', secondary: '#344999', canvasHue: 164, label: 'Mint & Indigo' },
    { match: /\b06\b|\bjhjmcc\b|john h/i, accent: '#ff6a1a', secondary: '#1d4ed8', canvasHue: 224, label: 'Navy & Orange' },
    { match: /\b07\b|\bhpmcc\b|helga pedersen/i, accent: '#d9384a', secondary: '#cbd5e1', canvasHue: 353, label: 'Crimson · HPMCC' },
    { match: /\b08\b|traineeship/i, accent: '#4da852', secondary: '#166534', canvasHue: 125, label: 'Forest Green' },
    { match: /\b09\b|\bsels\b|summer elsa/i, accent: '#0ea5c6', secondary: '#f24619', canvasHue: 192, label: 'Cyan & Coral' },
    { match: /\b10\b|\bwels\b|winter elsa/i, accent: '#9fb8c4', secondary: '#475569', canvasHue: 202, label: 'Arctic Ice' }
  ];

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
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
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

  function computePalette(accentHex, tintCanvas = false, mode = 'dark', canvasHueOverride = null) {
    const base = normalizeHex(accentHex);
    const rgb = hexToRgb(base);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const hue = typeof canvasHueOverride === 'number' ? canvasHueOverride : hsl.h;
    const isLight = mode === 'light';

    const surfaceRef = isLight ? '#f4f6fa' : '#1e1e1e';
    let readableAccent = base;
    let tryL = hsl.l;
    if (isLight) {
      while (contrastRatio(readableAccent, surfaceRef) < 4.5 && tryL > 22) {
        tryL -= 3;
        readableAccent = hslToHex(hsl.h, Math.min(92, hsl.s), tryL);
      }
    } else {
      while (contrastRatio(readableAccent, surfaceRef) < 4.5 && tryL < 86) {
        tryL += 3;
        readableAccent = hslToHex(hsl.h, Math.min(92, hsl.s), tryL);
      }
    }

    const rHsl = rgbToHsl(hexToRgb(readableAccent).r, hexToRgb(readableAccent).g, hexToRgb(readableAccent).b);
    const hover = isLight
      ? hslToHex(rHsl.h, Math.min(96, rHsl.s), Math.max(18, rHsl.l - 7))
      : hslToHex(rHsl.h, Math.min(96, rHsl.s), Math.min(88, rHsl.l + 8));

    const cWhite = contrastRatio(readableAccent, '#ffffff');
    const cDark = contrastRatio(readableAccent, '#0b1220');
    const onAccent = cWhite >= cDark ? '#ffffff' : '#0b1220';
    const bestRatio = Math.max(cWhite, cDark);
    const wcagGrade = bestRatio >= 7 ? 'AAA' : (bestRatio >= 4.5 ? 'AA' : 'AA Large');

    if (isLight) {
      return {
        mode: 'light',
        accent: readableAccent,
        hover,
        onAccent,
        bestRatio: bestRatio.toFixed(1),
        darkRatio: contrastRatio(readableAccent, '#ffffff').toFixed(1),
        wcagGrade,
        canvas: tintCanvas ? hslToHex(hue, 22, 95.5) : '#f4f6fa',
        panel: tintCanvas ? hslToHex(hue, 20, 99) : '#ffffff',
        card: tintCanvas ? hslToHex(hue, 18, 97) : '#f8fafc',
        input: tintCanvas ? hslToHex(hue, 16, 93.5) : '#eef1f6',
        hoverBg: tintCanvas ? hslToHex(hue, 18, 91.5) : '#e6ebf2',
        border: tintCanvas ? hslToHex(hue, 18, 86) : '#dce1ea',
        borderStrong: tintCanvas ? hslToHex(hue, 20, 78) : '#c8d0de',
        textPrimary: '#0f172a',
        textSecondary: '#475569',
        textMuted: '#64748b'
      };
    }

    return {
      mode: 'dark',
      accent: readableAccent,
      hover,
      onAccent,
      bestRatio: bestRatio.toFixed(1),
      darkRatio: contrastRatio(readableAccent, tintCanvas ? hslToHex(hue, 20, 11.5) : '#1e1e1e').toFixed(1),
      wcagGrade,
      canvas: tintCanvas ? hslToHex(hue, 22, 10.5) : '#1e1e1e',
      panel: tintCanvas ? hslToHex(hue, 19, 15.5) : '#2c2c2c',
      card: tintCanvas ? hslToHex(hue, 18, 19.5) : '#333333',
      input: tintCanvas ? hslToHex(hue, 20, 12.5) : '#232323',
      hoverBg: tintCanvas ? hslToHex(hue, 18, 24) : '#3c3c3c',
      border: tintCanvas ? hslToHex(hue, 20, 24) : '#3d3d3d',
      borderStrong: tintCanvas ? hslToHex(hue, 22, 32) : '#4e4e4e',
      textPrimary: '#f5f5f5',
      textSecondary: '#b3b3b3',
      textMuted: '#8c8c8c'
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
      if (raw && raw.accent) return { mode: 'dark', ...raw };
    } catch (_) {}
    return DEFAULT_THEME;
  }

  function saveUserTheme(theme) {
    try { localStorage.setItem(THEME_KEY_PREFIX + getUserEmail(), JSON.stringify(theme)); } catch (_) {}
  }

  let transitionTimer = 0;
  function applyTheme(theme, animate = false) {
    const t = theme || DEFAULT_THEME;
    const p = computePalette(t.accent, !!t.tintCanvas, t.mode || 'dark', t.canvasHue);
    const root = document.documentElement;

    if (animate) {
      root.classList.add('theme-transitioning');
      clearTimeout(transitionTimer);
      transitionTimer = setTimeout(() => root.classList.remove('theme-transitioning'), 420);
    }

    root.dataset.themeMode = p.mode;
    root.style.colorScheme = p.mode;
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
    root.style.setProperty('--text-primary', p.textPrimary);
    root.style.setProperty('--text-secondary', p.textSecondary);
    root.style.setProperty('--text-muted', p.textMuted);
    root.style.setProperty('--elsa-orange', normalizeHex(t.secondary || '#ff7400'));
    return p;
  }

  function applyForCurrentUser() {
    return applyTheme(loadUserTheme(), false);
  }

  function pickDistinctSeed(br, usedHues) {
    const candidates = [...(Array.isArray(br.palette) ? br.palette : []), br.accent, br.secondary, br.primary]
      .filter(Boolean)
      .map(normalizeHex)
      .filter(hex => {
        const { r, g, b } = hexToRgb(hex);
        const { s, l } = rgbToHsl(r, g, b);
        return l > 14 && l < 90 && s > 16;
      });
    if (!candidates.length) return normalizeHex(br.primary || '#0d99ff');
    // Pick candidate with max circular hue distance from already-used hues
    let best = candidates[0];
    let bestScore = -1;
    candidates.forEach(hex => {
      const { r, g, b } = hexToRgb(hex);
      const h = rgbToHsl(r, g, b).h;
      const minDist = usedHues.length
        ? Math.min(...usedHues.map(u => { const d = Math.abs(h - u); return Math.min(d, 360 - d); }))
        : 180;
      if (minDist > bestScore) { bestScore = minDist; best = hex; }
    });
    return best;
  }

  function getDynamicBrandPresets() {
    const list = [DEFAULT_THEME, LIGHT_THEME];
    const usedHues = [205];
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

        const sig = BRAND_SIGNATURE_MAP.find(s => s.match.test(b.name));
        let accent, secondary, canvasHue, source;
        if (sig) {
          accent = sig.accent;
          secondary = sig.secondary;
          canvasHue = sig.canvasHue;
          source = sig.label;
        } else {
          accent = pickDistinctSeed(b, usedHues);
          const { r, g, b: bl } = hexToRgb(accent);
          canvasHue = rgbToHsl(r, g, bl).h;
          secondary = normalizeHex(b.accent || b.secondary || '#ff7400');
          source = `Primary ${String(b.primary || accent).toUpperCase()}`;
        }
        usedHues.push(canvasHue);
        list.push({
          id: 'br-' + (b.id || b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
          name: b.name,
          source,
          accent,
          secondary,
          canvasHue,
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
        title: 'Dark sau Light, strict pe contul tău',
        body: 'Poți comuta oricând între modul Întunecat și Luminos (Alb) și alege paleta oricărui proiect ELSA.',
        selector: '#themeModeSwitch'
      },
      {
        badge: 'Temă · 2/3',
        title: 'Generator live cu contrast verificat',
        body: 'Alege orice culoare de accent și aplicația calculează automat contrastul optim pentru butoane și text (WCAG AA/AAA).',
        selector: '#themeCustomGen'
      },
      {
        badge: 'Temă · 3/3',
        title: 'Revenire la Default oricând',
        body: 'Dacă vrei să revii la culorile oficiale ELSA Studio, apasă „Resetează la Default”.',
        selector: '#themeResetBtn'
      }
    ], () => { localStorage.setItem(key, '1'); });
  }

  // ---------------- MODAL UI ----------------
  function openModal() {
    const modal = document.getElementById('themeModal');
    const body = document.getElementById('themeModalBody');
    if (!modal || !body) return;

    let current = loadUserTheme();
    const brandPresets = getDynamicBrandPresets();

    function renderModal() {
      const mode = current.mode || 'dark';
      const p = computePalette(current.accent, !!current.tintCanvas, mode, current.canvasHue);
      const isDefault = current.id === 'default' && mode === 'dark' && !current.tintCanvas;
      const swatchCard = pr => {
        const active = current.id === pr.id;
        const cardMode = pr.mode || mode;
        const cp = computePalette(pr.accent, !!pr.tintCanvas, cardMode, pr.canvasHue);
        const dots = (Array.isArray(pr.swatches) && pr.swatches.length)
          ? pr.swatches.map(hex => `<span class="theme-swatch-dot" style="background:${hex};border:1px solid rgba(128,128,128,0.28)"></span>`).join('')
          : `<span class="theme-swatch-dot" style="background:${cp.canvas};border:1px solid ${cp.borderStrong}"></span><span class="theme-swatch-dot" style="background:${cp.accent}"></span><span class="theme-swatch-dot" style="background:${pr.secondary || '#ff7400'}"></span>`;
        return `
          <button class="theme-preset-card ${active ? 'is-active' : ''}" data-theme-preset="${pr.id}" type="button">
            <span class="theme-swatch-row">${dots}</span>
            <strong>${pr.name}</strong>
            <small class="muted">${pr.source}</small>
          </button>`;
      };

      body.innerHTML = `
        <div class="theme-mode-bar">
          <strong class="small">Mod interfață</strong>
          <div class="segmented" id="themeModeSwitch">
            <button class="seg-btn ${mode === 'dark' ? 'is-active' : ''}" data-theme-mode="dark" type="button">Întunecat</button>
            <button class="seg-btn ${mode === 'light' ? 'is-active' : ''}" data-theme-mode="light" type="button">Luminos (Alb)</button>
          </div>
        </div>

        <div class="theme-section">
          <div class="theme-sec-head">
            <strong>Branding &amp; Proiecte (${brandPresets.length})</strong>
            <span class="badge-soft">Culori diferențiate smart</span>
          </div>
          <div class="theme-grid" id="themePresetsBrand">
            ${brandPresets.map(swatchCard).join('')}
          </div>
        </div>

        <div class="theme-section">
          <div class="theme-sec-head"><strong>Teme suplimentare</strong></div>
          <div class="theme-grid">${EXTRA_PRESETS.map(swatchCard).join('')}</div>
        </div>

        <div class="theme-section theme-gen-box" id="themeCustomGen">
          <div class="theme-sec-head">
            <strong>Generator personal de temă</strong>
            <span class="theme-wcag-badge" style="background:${p.accent};color:${p.onAccent}">Contrast ${p.bestRatio}:1 · ${p.wcagGrade}</span>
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
              <div><strong>Nuanțează subtil fundalul</strong><small>Adaptează suprafețele la culoarea aleasă</small></div>
              <input type="checkbox" id="themeTintCanvas" ${current.tintCanvas ? 'checked' : ''} />
            </label>
          </div>

          <div class="theme-live-preview" style="background:${p.canvas};border-color:${p.borderStrong};color:${p.textPrimary}">
            <div class="theme-lp-bar" style="background:${p.panel};border-color:${p.border}">
              <span class="theme-lp-pill" style="background:${p.accent};color:${p.onAccent}">Buton principal</span>
              <span class="theme-lp-link" style="color:${p.accent}">Accent (${p.darkRatio}:1)</span>
            </div>
            <div class="theme-lp-card" style="background:${p.card};border-color:${p.border}">
              <strong>Previzualizare live</strong>
              <small style="color:${p.textSecondary}">Tranziție fluidă, salvată strict pe contul tău.</small>
            </div>
          </div>
        </div>

        <div class="panel-actions" style="justify-content:space-between;margin-top:12px;">
          <button class="btn-secondary btn-sm" id="themeResetBtn" type="button" ${isDefault ? 'disabled' : ''}>Resetează la Default</button>
          <button class="btn-primary btn-sm" id="themeDoneBtn" type="button">Gata</button>
        </div>
      `;

      body.querySelectorAll('[data-theme-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          current = { ...current, mode: btn.dataset.themeMode };
          saveUserTheme(current);
          applyTheme(current, true);
          renderModal();
        });
      });

      body.querySelectorAll('[data-theme-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const all = [...brandPresets, ...EXTRA_PRESETS];
          const found = all.find(x => x.id === btn.dataset.themePreset);
          if (!found) return;
          current = { ...found, mode: found.mode || current.mode || 'dark' };
          saveUserTheme(current);
          applyTheme(current, true);
          renderModal();
          if (current.id !== 'default') maybeRunThemeTutorial(false);
        });
      });

      const picker = body.querySelector('#themeColorPicker');
      const hexInp = body.querySelector('#themeColorHex');
      const tintChk = body.querySelector('#themeTintCanvas');

      const updateCustom = (hex, tint) => {
        current = { id: 'custom', name: 'Temă personalizată', source: 'Custom', mode: current.mode || 'dark', accent: normalizeHex(hex), secondary: '#ff7400', tintCanvas: tint };
        saveUserTheme(current);
        applyTheme(current, true);
        const np = computePalette(current.accent, tint, current.mode);
        const badge = body.querySelector('.theme-wcag-badge');
        if (badge) { badge.style.background = np.accent; badge.style.color = np.onAccent; badge.textContent = `Contrast ${np.bestRatio}:1 · ${np.wcagGrade}`; }
        const lp = body.querySelector('.theme-live-preview');
        if (lp) {
          lp.style.background = np.canvas; lp.style.borderColor = np.borderStrong; lp.style.color = np.textPrimary;
          lp.querySelector('.theme-lp-bar').style.background = np.panel;
          lp.querySelector('.theme-lp-bar').style.borderColor = np.border;
          const pill = lp.querySelector('.theme-lp-pill'); pill.style.background = np.accent; pill.style.color = np.onAccent;
          const lnk = lp.querySelector('.theme-lp-link'); lnk.style.color = np.accent; lnk.textContent = `Accent (${np.darkRatio}:1)`;
          const crd = lp.querySelector('.theme-lp-card'); crd.style.background = np.card; crd.style.borderColor = np.border;
        }
        const resetBtn = body.querySelector('#themeResetBtn');
        if (resetBtn) resetBtn.disabled = false;
      };

      picker.addEventListener('input', () => { hexInp.value = picker.value; updateCustom(picker.value, tintChk.checked); });
      hexInp.addEventListener('change', () => { const val = normalizeHex(hexInp.value); hexInp.value = val; picker.value = val; updateCustom(val, tintChk.checked); });
      tintChk.addEventListener('change', () => { updateCustom(picker.value, tintChk.checked); maybeRunThemeTutorial(false); });
      body.querySelector('#themeResetBtn').addEventListener('click', () => { current = { ...DEFAULT_THEME }; saveUserTheme(current); applyTheme(current, true); renderModal(); });
      body.querySelector('#themeDoneBtn').addEventListener('click', () => modal.classList.add('is-hidden'));
    }

    renderModal();
    modal.classList.remove('is-hidden');
  }

  window.ELSA_THEMES = { applyForCurrentUser, openModal, computePalette };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyForCurrentUser);
  else applyForCurrentUser();
})();
