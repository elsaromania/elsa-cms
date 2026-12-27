/* ELSA Studio — Document Studio (WBS Faza 1: Seamless Shell, Fixed Scroll, Real A4 + ELSA Footer Logo) */
(function () {
  const DOCS_KEY = 'elsa_docs_studio_v3';
  const ELSA_LOGO_URL = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiRESU8AEGCcgAtOeDUyCsyXfAATdJ3mAbzPoiAAMyociPPBYNwFPR6KbGjL7PrcDeDPzV4Wxv5N4BfCxJbOx6QAWl2vbEutQGxPFDSQIQO9o0qC8NAzhfaX8dIjlKahmFJH-_7av8I_3ILlM2VGDYCFrloPgHfNbA-ZGxnq0vRZsM65yMqWMe6FJ5lGDZR/s1600/Sigla%20ELSA%20Romania%20Albastra%20RGB%20(1).png';

  // Exact PPTX order (Slides 6–110)
  const AREAS = [
    { code: 'BEE', label: 'Președinți (BEE)', role: 'President' },
    { code: 'IM', label: 'Secretari Generali (IM)', role: 'Secretary General' },
    { code: 'FM', label: 'Trezorieri (FM)', role: 'Treasurer' },
    { code: 'AA', label: 'Activități Academice (AA)', role: 'VP Academic Activities' },
    { code: 'S&C', label: 'Seminare și Conferințe (S&C)', role: 'VP Seminars & Conferences' },
    { code: 'PD', label: 'Professional Development (PD)', role: 'VP Professional Development' },
    { code: 'MKT', label: 'Marketing (MKT)', role: 'VP Marketing' },
    { code: 'RU', label: 'Resurse Umane (RU)', role: 'VP Human Resources' },
    { code: 'C', label: 'Competitions (C)', role: 'Director for Competitions' },
    { code: 'FR', label: 'Fundraising (FR)', role: 'Director for Fundraising' },
    { code: 'PR', label: 'Public Relations (PR)', role: 'Director for Public Relations' }
  ];

  // Scoped sidebar menus: General (1–6) vs Area (1–3)
  const GENERAL_PAGES = [
    { key: 'covers', label: '1. Coperți (12)' },
    { key: 'general-schedule', label: '2. Program General' },
    { key: 'letter', label: '3. Scrisoare deschidere' },
    { key: 'info-icn', label: '4. Ce este ICN?' },
    { key: 'info-spirit', label: '5. ELSA Spirit & Rules' },
    { key: 'areas-list', label: '6. Lista atelierelor' }
  ];

  const AREA_PAGES = [
    { key: 'area-schedule', label: '1. Orar arie' },
    { key: 'area-letter', label: '2. Scrisoare arie' },
    { key: 'breakdown', label: '3. Breakdown ateliere' }
  ];

  const GENERAL_KEYS = new Set(GENERAL_PAGES.map(p => p.key));
  const AREA_KEYS = new Set(AREA_PAGES.map(p => p.key));

  const DEFAULT_COLOR_SCHEME = {
    arrival: '#B3C8F9',
    meals: '#CCCCCC',
    plenary: '#FFE599',
    workshops: '#FFBC85',
    training: '#D5A6BD',
    auth: '#F4CCCC',
    party: '#B6D7A8',
    free: '#FFFFFF'
  };

  const CAT_META = [
    { key: 'arrival', label: 'Sosire / Plecare' },
    { key: 'meals', label: 'Mese & Pauze' },
    { key: 'plenary', label: 'Plenare' },
    { key: 'workshops', label: 'Ateliere' },
    { key: 'training', label: 'Training' },
    { key: 'auth', label: 'Autorizare' },
    { key: 'party', label: 'Party / Gală' },
    { key: 'free', label: 'Liber' }
  ];

  const PRESET_ACTIVITIES = [
    { label: 'Sosire Participanți', cat: 'arrival' },
    { label: 'Trezire Participanți', cat: 'free' },
    { label: 'Mic Dejun', cat: 'meals' },
    { label: 'Prânz', cat: 'meals' },
    { label: 'Cină', cat: 'meals' },
    { label: 'Coffee Break', cat: 'meals' },
    { label: 'Scrisoarea de Autorizare', cat: 'auth' },
    { label: 'Plenara de Deschidere', cat: 'plenary' },
    { label: 'Plenara de Închidere', cat: 'plenary' },
    { label: 'Ateliere', cat: 'workshops' },
    { label: 'Ateliere Officers/Newbies', cat: 'workshops' },
    { label: 'Training', cat: 'training' },
    { label: 'Free Time', cat: 'free' },
    { label: 'Reporting Time', cat: 'free' },
    { label: 'Pregătire Gală', cat: 'free' },
    { label: 'Party', cat: 'party' },
    { label: 'Gala', cat: 'party' },
    { label: 'Plecare Participanți', cat: 'arrival' }
  ];

  // 32 half-hour rows: 08:00 - 08:30 through 23:30 - 00:00
  const TIME_SLOTS = Array.from({ length: 32 }, (_, i) => {
    const startMin = 8 * 60 + i * 30;
    const endMin = startMin + 30;
    const fmt = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    return `${fmt(startMin)} - ${fmt(endMin)}`;
  });

  function defaultScheduleBlocks() {
    const mk = (s, span, label, cat) => ({ id: `b-${s}-${Math.random().toString(36).slice(2, 6)}`, start: s, span, label, cat });
    return [
      [mk(0, 10, 'Sosire Participanți', 'arrival'), mk(10, 2, 'Scrisoarea de Autorizare', 'auth'), mk(12, 10, 'Plenara de Deschidere', 'plenary'), mk(22, 3, 'Ateliere', 'workshops'), mk(25, 1, 'Ateliere Officers/Newbies', 'workshops'), mk(26, 2, 'Cină', 'meals'), mk(28, 2, 'Reporting Time', 'free'), mk(30, 2, 'Party', 'party')],
      [mk(0, 2, 'Trezire Participanți', 'free'), mk(2, 2, 'Mic Dejun', 'meals'), mk(4, 4, 'Training', 'training'), mk(8, 4, 'Ateliere', 'workshops'), mk(12, 2, 'Prânz', 'meals'), mk(14, 4, 'Ateliere', 'workshops'), mk(18, 1, 'Coffee Break', 'meals'), mk(19, 7, 'Ateliere', 'workshops'), mk(26, 2, 'Cină', 'meals'), mk(28, 2, 'Reporting Time', 'free'), mk(30, 2, 'Party', 'party')],
      [mk(0, 2, 'Mic Dejun', 'meals'), mk(2, 10, 'Plenara de Închidere', 'plenary'), mk(12, 2, 'Prânz', 'meals'), mk(14, 12, 'Plenara de Închidere', 'plenary'), mk(26, 2, 'Cină', 'meals'), mk(28, 1, 'Pregătire Gală', 'free'), mk(29, 3, 'Gala', 'party')],
      [mk(0, 2, 'Trezire Participanți', 'free'), mk(2, 2, 'Mic Dejun', 'meals'), mk(4, 28, 'Plecare Participanți', 'arrival')]
    ];
  }

  function defaultState() {
    const areaLetters = {};
    const covers = { main: '' };
    const signatures = { main: '' };
    AREAS.forEach(a => {
      areaLetters[a.code] = `Dragi ${a.label.split(' (')[0]},\n\nAbia aștept să ne revedem! Scrie aici mesajul tău către participanți.\n\nVă îmbrățișez,`;
      covers[a.code] = '';
      signatures[a.code] = '';
    });

    return {
      activeTpl: 'icn', // 'icn' | 'report'
      activeScope: 'GENERAL', // 'GENERAL' | area code ('BEE'..'PR')
      activeIcnPage: 'covers',
      lastGeneralPage: 'covers',
      lastAreaPage: 'area-schedule',
      activeArea: 'BEE',
      liveDocs: [],
      icn: {
        eventName: 'ÎNTRUNIREA CONSILIULUI NAȚIONAL',
        edition: 'LVIII',
        location: 'BUZIAȘ',
        term: '2026/2027',
        days: ['Joi, 19 noiembrie', 'Vineri, 20 noiembrie', 'Sâmbătă, 21 noiembrie', 'Duminică, 22 noiembrie'],
        colorScheme: { ...DEFAULT_COLOR_SCHEME },
        covers,
        signatures,
        scheduleBlocks: defaultScheduleBlocks(),
        generalSlots: [],
        openingLetter: 'Dragii ELSAci,\n\n[Scrie aici scrisoarea de deschidere]\n\nCu drag,',
        infoIcn: 'Întrunirea Consiliului Național (ICN) reprezintă adunarea reprezentanților și membrilor Grupurilor Locale ELSA România și a Biroului Național, ce are loc de două ori pe an, în fiecare semestru al anului universitar.',
        infoSpirit: 'ELSA Spirit este ales dintre participanții din cadrul unui atelier, având rolul de a menține energia ridicată și buna desfășurare a lucrărilor.\n\nReguli de semnalare prin folosirea degetelor (finger rules):\n• Degetul arătător și mijlociu: Idee nouă;\n• Degetul arătător: Directă / Replică;\n• Trei degete: Neimportant / Redundant;\n• Degetul mic: Comentariu de natură tehnică;\n• Degetul mare sus / jos: De acord / Nu sunt de acord.',
        areaLetters,
        areaNames: {},
        workshops: [
          {
            id: 'ws-1',
            ownerArea: 'BEE',
            jointAreas: [],
            day: 'Joi, 19 noiembrie',
            time: '19:00-20:30',
            title: 'Heart of Glass (atelier închis)',
            scope: 'Reîntâlnirea Președinților din Rețea, stabilirea modului de lucru și a ofițerilor de ateliere.',
            means: ['Votarea agendei de lucru și a moderatorului;', 'Alegerea Secretarilor de Ateliere și a ELSA Spirit;', 'Discuții libere;', 'Brainstorming.']
          }
        ]
      },
      report: {
        title: 'Activity Report ICN',
        edition: '58',
        term: '2026-2027',
        generalItems: ['Am participat la ședințele săptămânale ale Biroului Național;'],
        sections: AREAS.map(a => ({ code: a.code, role: a.role, name: '', items: [''] }))
      }
    };
  }

  let docState = load();

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(DOCS_KEY) || 'null');
      if (raw && raw.icn && raw.report) {
        if (!Array.isArray(raw.liveDocs)) raw.liveDocs = [];
        if (!Array.isArray(raw.icn.scheduleBlocks) || raw.icn.scheduleBlocks.length !== 4) {
          raw.icn.scheduleBlocks = defaultScheduleBlocks();
        }
        if (!raw.icn.colorScheme) raw.icn.colorScheme = { ...DEFAULT_COLOR_SCHEME };
        if (!raw.activeScope) {
          raw.activeScope = AREA_KEYS.has(raw.activeIcnPage) ? (raw.activeArea || 'BEE') : 'GENERAL';
        }
        if (!GENERAL_KEYS.has(raw.lastGeneralPage)) {
          raw.lastGeneralPage = GENERAL_KEYS.has(raw.activeIcnPage) ? raw.activeIcnPage : 'covers';
        }
        if (!AREA_KEYS.has(raw.lastAreaPage)) {
          raw.lastAreaPage = AREA_KEYS.has(raw.activeIcnPage) ? raw.activeIcnPage : 'area-schedule';
        }
        return raw;
      }
    } catch (_) {}
    return defaultState();
  }

  let saveTimer = 0;
  let saveDirty = false;
  function save(immediate = false) {
    saveDirty = true;
    const flush = () => {
      if (!saveDirty) return;
      saveDirty = false;
      try {
        localStorage.setItem(DOCS_KEY, JSON.stringify(docState));
      } catch (_) {
        toast('Spațiul local al browserului este plin pentru imagini atât de mari. Coperta rămâne activă în sesiunea curentă până la sincronizarea pe Drive (Faza 6).', 'warn');
      }
    };
    clearTimeout(saveTimer);
    if (immediate) flush();
    else saveTimer = setTimeout(flush, 180);
  }
  window.addEventListener('beforeunload', () => save(true));

  function contrastText(hex) {
    const clean = String(hex || '').replace('#', '');
    if (clean.length !== 6) return '#0f172a';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) < 145 ? '#ffffff' : '#0f172a';
  }

  // Selection & drag state for Program General Merge/Unmerge (zero-rebuild live drag!)
  let selState = { dayIdx: -1, startRow: -1, endRow: -1 };
  let sgDrag = { active: false, anchorDay: -1, anchorLo: -1, anchorHi: -1 };
  let sgAbort = null;

  function buildDayCellMap(dayIdx) {
    const blocks = docState.icn.scheduleBlocks[dayIdx] || [];
    const byStart = new Map();
    const covered = new Set();
    for (const b of blocks) {
      byStart.set(b.start, b);
      for (let r = b.start + 1; r < Math.min(32, b.start + b.span); r++) covered.add(r);
    }
    return { byStart, covered };
  }

  function getSelectedRange() {
    if (selState.dayIdx < 0) return null;
    const lo = Math.min(selState.startRow, selState.endRow);
    const hi = Math.max(selState.startRow, selState.endRow);
    return { dayIdx: selState.dayIdx, lo, hi, span: hi - lo + 1 };
  }

  function findExactBlock(dayIdx, lo, hi) {
    const blocks = docState.icn.scheduleBlocks[dayIdx] || [];
    return blocks.find(b => b.start === lo && b.start + b.span - 1 === hi) || null;
  }

  function ensureSingleBlock(dayIdx, row, defaultCat = 'free') {
    const blocks = docState.icn.scheduleBlocks[dayIdx] || (docState.icn.scheduleBlocks[dayIdx] = []);
    let blk = blocks.find(b => b.start === row);
    if (!blk) {
      blk = { id: `b-${row}-${Date.now().toString(36)}`, start: row, span: 1, label: '', cat: defaultCat };
      blocks.push(blk);
      blocks.sort((a, b) => a.start - b.start);
    }
    return blk;
  }

  function describeSelection(rng) {
    if (!rng) return { label: 'Click sau trage pe celule', canMerge: false, canUnmerge: false, text: '', cat: 'free', exact: null };
    const exact = findExactBlock(rng.dayIdx, rng.lo, rng.hi);
    const dayShort = (docState.icn.days[rng.dayIdx] || '').split(',')[0];
    if (exact) {
      const startH = TIME_SLOTS[exact.start].slice(0, 5);
      const endH = TIME_SLOTS[Math.min(31, exact.start + exact.span - 1)].slice(-5);
      return {
        label: `${dayShort} · ${startH}–${endH}`,
        canMerge: false,
        canUnmerge: exact.span > 1,
        text: exact.label || '',
        cat: exact.cat || 'free',
        exact
      };
    }
    return {
      label: `${dayShort} · ${rng.span} sloturi selectate`,
      canMerge: rng.span > 1,
      canUnmerge: false,
      text: '',
      cat: 'free',
      exact: null
    };
  }

  function renderGeneralScheduleHtml() {
    const cs = docState.icn.colorScheme || DEFAULT_COLOR_SCHEME;
    const maps = [0, 1, 2, 3].map(buildDayCellMap);
    const rng = getSelectedRange();
    const info = describeSelection(rng);

    const rowsHtml = TIME_SLOTS.map((slot, r) => {
      const cells = [0, 1, 2, 3].map(d => {
        if (maps[d].covered.has(r)) return '';
        const b = maps[d].byStart.get(r);
        const span = b ? b.span : 1;
        const cat = b ? (b.cat || 'free') : 'free';
        const bg = cs[cat] || '#FFFFFF';
        const isSel = rng && rng.dayIdx === d && r <= rng.hi && (r + span - 1) >= rng.lo;
        return `<td rowspan="${span}" class="ds-sg-cell ${isSel ? 'is-sel' : ''}" data-sg-d="${d}" data-sg-r="${r}" data-sg-span="${span}" data-sg-cat="${cat}" style="background:${bg};color:${contrastText(bg)};"><span class="ds-sg-txt" contenteditable="false" spellcheck="false">${esc(b?.label || '')}</span></td>`;
      }).join('');
      return `<tr><th class="ds-sg-time">${slot}</th>${cells}</tr>`;
    }).join('');

    return `
      <div class="ds-sg-layout">
        <div class="ds-sg-paper-col">
          ${a4Wrap(`
            <h2 class="ds-a4-h-center" style="margin-bottom:10px;">PROGRAM GENERAL</h2>
            <table class="ds-sched-grid">
              <thead>
                <tr>
                  <th class="ds-sg-time">Ora</th>
                  ${docState.icn.days.map((day, di) => `<th><input class="ds-sg-day-inp" data-sg-day-lbl="${di}" value="${esc(day)}" /></th>`).join('')}
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          `, 'ds-a4-schedule')}
        </div>

        <aside class="ds-sg-inspector" aria-label="Editare Program General">
          <div class="ds-sg-card">
            <div class="group-label" style="margin:0;">Selecție activă</div>
            <div class="ds-sg-sel-info"><strong id="dsSgSelLabel">${esc(info.label)}</strong></div>
            <label class="field">
              <span>Text celulă (live)</span>
              <input type="text" id="dsSgTextInp" placeholder="Scrie direct numele..." value="${esc(info.text)}" ${rng ? '' : 'disabled'} />
            </label>
            <label class="field">
              <span>Preset rapid</span>
              <select id="dsSgPresetSel" ${rng ? '' : 'disabled'}>
                <option value="">Alege activitate...</option>
                ${PRESET_ACTIVITIES.map(p => `<option value="${esc(p.label)}|${p.cat}">${esc(p.label)}</option>`).join('')}
              </select>
            </label>
            <label class="field">
              <span>Categorie / culoare</span>
              <select id="dsSgCatSel" ${rng ? '' : 'disabled'}>
                ${CAT_META.map(c => `<option value="${c.key}" ${info.cat === c.key ? 'selected' : ''}>${c.label}</option>`).join('')}
              </select>
            </label>
            <div class="ds-sg-merge-row">
              <button class="btn-primary btn-sm" id="dsSgMergeBtn" type="button" ${info.canMerge ? '' : 'disabled'}>Merge</button>
              <button class="btn-secondary btn-sm" id="dsSgUnmergeBtn" type="button" ${info.canUnmerge ? '' : 'disabled'}>Unmerge</button>
            </div>
            <p class="muted small ds-sg-hint">Trage cu mouse-ul în jos pe celule pentru selecție multiplă. Click pe textul selectat (sau dublu-click) pentru editare directă pe tabel.</p>
          </div>

          <div class="ds-sg-card">
            <div class="group-label" style="margin:0;">Culori unitare (toate orarele)</div>
            <div class="ds-sg-palette-grid">
              ${CAT_META.map(c => `
                <label class="ds-color-chip" title="${c.label}">
                  <input type="color" data-ds-color="${c.key}" value="${cs[c.key] || '#FFFFFF'}" />
                  <span>${c.label}</span>
                </label>`).join('')}
            </div>
          </div>
        </aside>
      </div>`;
  }

  function syncSelectionVisuals(canvas) {
    const rng = getSelectedRange();
    canvas.querySelectorAll('.ds-sg-cell').forEach(td => {
      const d = Number(td.dataset.sgD);
      const r = Number(td.dataset.sgR);
      const span = Number(td.dataset.sgSpan || 1);
      const isSel = !!(rng && rng.dayIdx === d && r <= rng.hi && (r + span - 1) >= rng.lo);
      td.classList.toggle('is-sel', isSel);
    });
    const lblEl = canvas.querySelector('#dsSgSelLabel');
    const mergeBtn = canvas.querySelector('#dsSgMergeBtn');
    const unmergeBtn = canvas.querySelector('#dsSgUnmergeBtn');
    const info = describeSelection(rng);
    if (lblEl) lblEl.textContent = info.label;
    if (mergeBtn) mergeBtn.disabled = !info.canMerge;
    if (unmergeBtn) unmergeBtn.disabled = !info.canUnmerge;
  }

  function syncInspectorFromSelection(canvas) {
    const rng = getSelectedRange();
    const info = describeSelection(rng);
    const lblEl = canvas.querySelector('#dsSgSelLabel');
    const txtInp = canvas.querySelector('#dsSgTextInp');
    const presetSel = canvas.querySelector('#dsSgPresetSel');
    const catSel = canvas.querySelector('#dsSgCatSel');
    const mergeBtn = canvas.querySelector('#dsSgMergeBtn');
    const unmergeBtn = canvas.querySelector('#dsSgUnmergeBtn');
    if (lblEl) lblEl.textContent = info.label;
    if (txtInp) {
      txtInp.disabled = !rng;
      if (document.activeElement !== txtInp) txtInp.value = info.text;
    }
    if (presetSel) { presetSel.disabled = !rng; presetSel.value = ''; }
    if (catSel) { catSel.disabled = !rng; catSel.value = info.cat; }
    if (mergeBtn) mergeBtn.disabled = !info.canMerge;
    if (unmergeBtn) unmergeBtn.disabled = !info.canUnmerge;
  }

  function bindGeneralSchedule(canvas) {
    if (sgAbort) sgAbort.abort();
    sgAbort = new AbortController();
    const { signal } = sgAbort;

    const txtInp = canvas.querySelector('#dsSgTextInp');
    const catSel = canvas.querySelector('#dsSgCatSel');

    const startInlineEdit = td => {
      const spanEl = td.querySelector('.ds-sg-txt');
      if (!spanEl || spanEl.contentEditable === 'true') return;
      const d = Number(td.dataset.sgD);
      const r = Number(td.dataset.sgR);
      const span = Number(td.dataset.sgSpan || 1);
      selState = { dayIdx: d, startRow: r, endRow: r + span - 1 };
      syncSelectionVisuals(canvas);
      syncInspectorFromSelection(canvas);

      const blk = ensureSingleBlock(d, r, td.dataset.sgCat || 'free');
      const prev = spanEl.textContent || '';
      spanEl.contentEditable = 'true';
      td.classList.add('is-editing');
      spanEl.focus();

      // Place caret at end of text
      try {
        const range = document.createRange();
        range.selectNodeContents(spanEl);
        range.collapse(false);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } catch (_) {}

      const onInput = () => {
        const val = spanEl.textContent || '';
        blk.label = val;
        if (txtInp) txtInp.value = val;
        save();
      };
      const finish = (restore = false) => {
        spanEl.removeEventListener('input', onInput);
        spanEl.removeEventListener('keydown', onKey);
        spanEl.removeEventListener('blur', onBlur);
        spanEl.contentEditable = 'false';
        td.classList.remove('is-editing');
        const finalVal = (restore ? prev : (spanEl.textContent || '')).trim();
        spanEl.textContent = finalVal;
        blk.label = finalVal;
        if (txtInp) txtInp.value = finalVal;
        save(true);
      };
      const onKey = e => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); spanEl.blur(); }
        else if (e.key === 'Escape') { e.preventDefault(); finish(true); }
      };
      const onBlur = () => finish(false);
      spanEl.addEventListener('input', onInput);
      spanEl.addEventListener('keydown', onKey);
      spanEl.addEventListener('blur', onBlur);
    };

    canvas.querySelectorAll('[data-sg-day-lbl]').forEach(inp => {
      inp.addEventListener('change', () => {
        docState.icn.days[Number(inp.dataset.sgDayLbl)] = inp.value.trim() || docState.icn.days[Number(inp.dataset.sgDayLbl)];
        save(true);
        syncInspectorFromSelection(canvas);
      });
    });

    canvas.querySelectorAll('[data-ds-color]').forEach(inp => {
      inp.addEventListener('input', () => {
        const cat = inp.dataset.dsColor;
        const val = inp.value;
        docState.icn.colorScheme[cat] = val;
        const fg = contrastText(val);
        // Patch matching cells in place so dragging the native color picker never tears down the DOM
        canvas.querySelectorAll(`.ds-sg-cell[data-sg-cat="${cat}"]`).forEach(td => {
          td.style.background = val;
          td.style.color = fg;
        });
        save();
      });
    });

    canvas.querySelectorAll('.ds-sg-cell').forEach(td => {
      td.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        const activeEdit = td.querySelector('.ds-sg-txt');
        if (activeEdit && activeEdit.contentEditable === 'true') return;

        const d = Number(td.dataset.sgD);
        const r = Number(td.dataset.sgR);
        const span = Number(td.dataset.sgSpan || 1);
        const alreadyExact = selState.dayIdx === d && selState.startRow === r && selState.endRow === r + span - 1;

        // Direct click on text inside an already-selected cell enters inline edit mode!
        if (!e.shiftKey && alreadyExact && e.target.closest('.ds-sg-txt')) {
          e.preventDefault();
          startInlineEdit(td);
          return;
        }

        e.preventDefault();
        if (e.shiftKey && selState.dayIdx === d) {
          selState.endRow = r + span - 1;
          syncSelectionVisuals(canvas);
          syncInspectorFromSelection(canvas);
          return;
        }

        sgDrag = { active: true, anchorDay: d, anchorLo: r, anchorHi: r + span - 1 };
        selState = { dayIdx: d, startRow: r, endRow: r + span - 1 };
        syncSelectionVisuals(canvas);
        syncInspectorFromSelection(canvas);
      });

      td.addEventListener('dblclick', e => {
        e.preventDefault();
        sgDrag.active = false;
        startInlineEdit(td);
      });
    });

    window.addEventListener('pointermove', e => {
      if (!sgDrag.active) return;
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.ds-sg-cell');
      if (!hit || Number(hit.dataset.sgD) !== sgDrag.anchorDay) return;
      const r = Number(hit.dataset.sgR);
      const span = Number(hit.dataset.sgSpan || 1);
      const newLo = Math.min(sgDrag.anchorLo, r);
      const newHi = Math.max(sgDrag.anchorHi, r + span - 1);
      if (newLo !== selState.startRow || newHi !== selState.endRow) {
        selState.startRow = newLo;
        selState.endRow = newHi;
        syncSelectionVisuals(canvas);
      }
    }, { signal });

    window.addEventListener('pointerup', () => {
      if (!sgDrag.active) return;
      sgDrag.active = false;
      syncInspectorFromSelection(canvas);
    }, { signal });

    const applyToSelection = (label, cat) => {
      const rng = getSelectedRange();
      if (!rng) return;
      const list = (docState.icn.scheduleBlocks[rng.dayIdx] || []).filter(b => b.start + b.span - 1 < rng.lo || b.start > rng.hi);
      list.push({ id: `b-${rng.lo}-${Date.now().toString(36)}`, start: rng.lo, span: rng.span, label, cat });
      list.sort((a, b) => a.start - b.start);
      docState.icn.scheduleBlocks[rng.dayIdx] = list;
      save(true);
      renderCanvas();
    };

    // LIVE two-way update: typing a custom name updates the table cell on every keystroke!
    txtInp?.addEventListener('input', () => {
      const rng = getSelectedRange();
      if (!rng) return;
      const val = txtInp.value;
      const exact = findExactBlock(rng.dayIdx, rng.lo, rng.hi);
      if (exact) {
        exact.label = val;
        const txtEl = canvas.querySelector(`.ds-sg-cell[data-sg-d="${rng.dayIdx}"][data-sg-r="${exact.start}"] .ds-sg-txt`);
        if (txtEl) txtEl.textContent = val;
        save();
      } else if (rng.span === 1) {
        const blk = ensureSingleBlock(rng.dayIdx, rng.lo, catSel?.value || 'free');
        blk.label = val;
        const td = canvas.querySelector(`.ds-sg-cell[data-sg-d="${rng.dayIdx}"][data-sg-r="${rng.lo}"]`);
        const txtEl = td?.querySelector('.ds-sg-txt');
        if (txtEl) txtEl.textContent = val;
        save();
      }
    });
    txtInp?.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const rng = getSelectedRange();
        if (rng && !findExactBlock(rng.dayIdx, rng.lo, rng.hi)) {
          applyToSelection(txtInp.value.trim(), catSel?.value || 'free');
        } else {
          txtInp.blur();
          save(true);
        }
      }
    });
    catSel?.addEventListener('change', () => {
      const rng = getSelectedRange();
      if (!rng) return;
      const exact = findExactBlock(rng.dayIdx, rng.lo, rng.hi);
      if (exact) {
        exact.cat = catSel.value;
        const td = canvas.querySelector(`.ds-sg-cell[data-sg-d="${rng.dayIdx}"][data-sg-r="${exact.start}"]`);
        if (td) {
          const bg = (docState.icn.colorScheme || DEFAULT_COLOR_SCHEME)[catSel.value] || '#FFFFFF';
          td.dataset.sgCat = catSel.value;
          td.style.background = bg;
          td.style.color = contrastText(bg);
        }
        save(true);
      } else {
        applyToSelection(txtInp?.value.trim() || '', catSel.value);
      }
    });
    canvas.querySelector('#dsSgPresetSel')?.addEventListener('change', e => {
      if (!e.target.value) return;
      const [label, cat] = e.target.value.split('|');
      applyToSelection(label, cat);
    });
    canvas.querySelector('#dsSgMergeBtn')?.addEventListener('click', () => {
      const rng = getSelectedRange();
      if (!rng || rng.span < 2) return;
      const existing = (docState.icn.scheduleBlocks[rng.dayIdx] || []).find(b => b.start === rng.lo);
      applyToSelection(txtInp?.value.trim() || existing?.label || 'Activitate', catSel?.value || existing?.cat || 'free');
      toast('Celule unite (Merge)!', 'success');
    });
    canvas.querySelector('#dsSgUnmergeBtn')?.addEventListener('click', () => {
      const rng = getSelectedRange();
      if (!rng) return;
      const targetBlk = findExactBlock(rng.dayIdx, rng.lo, rng.hi);
      const list = (docState.icn.scheduleBlocks[rng.dayIdx] || []).filter(b => b !== targetBlk);
      for (let r = rng.lo; r <= rng.hi; r++) {
        const keep = r === rng.lo && targetBlk;
        list.push({ id: `b-${r}-${Math.random().toString(36).slice(2, 5)}`, start: r, span: 1, label: keep ? targetBlk.label : '', cat: keep ? targetBlk.cat : 'free' });
      }
      list.sort((a, b) => a.start - b.start);
      docState.icn.scheduleBlocks[rng.dayIdx] = list;
      selState.endRow = rng.lo;
      save(true);
      renderCanvas();
      toast('Celule separate (Unmerge)!', 'info');
    });
  }

  function esc(v) {
    return window.ELSA_API ? window.ELSA_API.escapeHtml(v) : String(v || '');
  }

  function toast(msg, kind = 'info') {
    if (typeof window.elsaToast === 'function') window.elsaToast(msg, kind);
  }

  function activeDocUrl() {
    const first = (docState.liveDocs || [])[0];
    return first?.url || '';
  }

  function getAreaWorkshops(areaCode) {
    return (docState.icn.workshops || [])
      .filter(w => w.ownerArea === areaCode || (w.jointAreas || []).includes(areaCode))
      .sort((a, b) => {
        const di = docState.icn.days.indexOf(a.day);
        const dj = docState.icn.days.indexOf(b.day);
        if (di !== dj) return (di < 0 ? 99 : di) - (dj < 0 ? 99 : dj);
        return (a.time || '').localeCompare(b.time || '');
      });
  }

  function paginateWorkshops(workshops) {
    const pages = [];
    let currentDay = null;
    let bucket = [];
    for (const w of workshops) {
      if (w.day !== currentDay || bucket.length >= 2) {
        if (bucket.length) pages.push({ day: currentDay, items: bucket });
        currentDay = w.day;
        bucket = [w];
      } else {
        bucket.push(w);
      }
    }
    if (bucket.length) pages.push({ day: currentDay, items: bucket });
    return pages;
  }

  function a4Wrap(innerHtml, extraClass = '') {
    return `
      <article class="ds-a4 ${extraClass}">
        <div class="ds-a4-top">
          <div>${esc(docState.icn.eventName)} ${esc(docState.icn.edition)}</div>
          <div>${esc(docState.icn.location)}</div>
        </div>
        <div class="ds-a4-body">${innerHtml}</div>
        <div class="ds-a4-footer">
          <img src="${ELSA_LOGO_URL}" alt="ELSA România" />
        </div>
      </article>`;
  }

  // ---------------- SIDEBAR (SCOPED: GENERAL vs ACTIVE AREA) ----------------
  function ensureValidScopePage() {
    if (docState.activeScope === 'GENERAL') {
      if (!GENERAL_KEYS.has(docState.activeIcnPage)) {
        docState.activeIcnPage = GENERAL_KEYS.has(docState.lastGeneralPage) ? docState.lastGeneralPage : 'covers';
      }
    } else {
      if (!AREAS.some(a => a.code === docState.activeScope)) docState.activeScope = 'BEE';
      docState.activeArea = docState.activeScope;
      if (!AREA_KEYS.has(docState.activeIcnPage)) {
        docState.activeIcnPage = AREA_KEYS.has(docState.lastAreaPage) ? docState.lastAreaPage : 'area-schedule';
      }
    }
  }

  function renderSidebar(side) {
    ensureValidScopePage();
    const isIcn = docState.activeTpl === 'icn';
    const isGeneral = docState.activeScope === 'GENERAL';
    const areaObj = AREAS.find(a => a.code === docState.activeArea) || AREAS[0];
    const pagesList = isGeneral ? GENERAL_PAGES : AREA_PAGES;
    const docUrl = activeDocUrl();

    side.innerHTML = `
      <div class="ds-side-scroll">
        <div class="sidebar-intro">
          <h2>Document Studio</h2>
          <p class="muted small">${isIcn
            ? (isGeneral
              ? `General · Materiale ICN ${esc(docState.icn.edition)} · ${esc(docState.icn.location)}`
              : `${esc(areaObj.label)} · ICN ${esc(docState.icn.edition)}`)
            : `Activity Report ICN ${esc(docState.report.edition)}`}</p>
        </div>

        ${isIcn ? `
          ${isGeneral ? `
            <div class="tool-group">
              <div class="group-label">Antet global</div>
              <div class="ds-side-meta-grid">
                <label class="field"><span>Ediție</span><input type="text" id="dsEdition" value="${esc(docState.icn.edition)}" /></label>
                <label class="field"><span>Locație</span><input type="text" id="dsLocation" value="${esc(docState.icn.location)}" /></label>
              </div>
            </div>
          ` : ''}

          <div class="tool-group">
            <div class="group-label">${isGeneral ? 'Pagini Generale (1–6)' : `${esc(areaObj.code)} — Pagini Arie (1–3)`}</div>
            <div class="ds-page-nav">
              ${pagesList.map(pg => `<button class="side-item ${docState.activeIcnPage === pg.key ? 'is-active' : ''}" data-ds-page="${pg.key}" type="button"><span>${pg.label}</span></button>`).join('')}
            </div>
          </div>
        ` : `
          <div class="tool-group">
            <div class="group-label">Antet raport</div>
            <div class="ds-side-meta-grid">
              <label class="field"><span>Ediție</span><input type="text" id="dsRepEd" value="${esc(docState.report.edition)}" /></label>
              <label class="field"><span>Mandat</span><input type="text" id="dsRepTerm" value="${esc(docState.report.term)}" /></label>
            </div>
          </div>
        `}
      </div>

      <div class="ds-side-footer">
        ${docUrl
          ? `<a class="btn-primary btn-full btn-sm" href="${esc(docUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">Google Docs Live ↗</a>`
          : `<button class="btn-primary btn-full btn-sm" id="dsNewDocBtn" type="button">+ Creează Google Docs ↗</button>`}
        <button class="btn-secondary btn-full btn-sm" id="dsOpenPrintTab" type="button">Print / PDF A4 ↗</button>
        <button class="btn-secondary btn-full btn-sm" id="dsExitBtn" type="button">← Înapoi la Home</button>
      </div>
    `;

    side.querySelectorAll('[data-ds-page]').forEach(b => b.addEventListener('click', () => {
      const key = b.dataset.dsPage;
      docState.activeIcnPage = key;
      if (GENERAL_KEYS.has(key)) docState.lastGeneralPage = key;
      if (AREA_KEYS.has(key)) docState.lastAreaPage = key;
      save();
      renderAll();
      document.getElementById('previewCanvas')?.scrollTo({ top: 0, behavior: 'smooth' });
    }));
    side.querySelector('#dsEdition')?.addEventListener('input', e => { docState.icn.edition = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsLocation')?.addEventListener('input', e => { docState.icn.location = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsRepEd')?.addEventListener('input', e => { docState.report.edition = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsRepTerm')?.addEventListener('input', e => { docState.report.term = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsNewDocBtn')?.addEventListener('click', openNewDocSetup);
    side.querySelector('#dsOpenPrintTab')?.addEventListener('click', () => toast('Exportul complet PDF A4 se activează în Faza 6.', 'info'));
    side.querySelector('#dsExitBtn')?.addEventListener('click', () => window.exitElsaDocStudio?.());
  }

  // ---------------- TOP BAR: GENERAL | 11 AREAS ----------------
  function renderTopBar() {
    const docUrl = activeDocUrl();
    const isGen = docState.activeScope === 'GENERAL';
    return `
      <div class="ds-area-strip">
        <div class="ds-area-pills">
          <button class="route-pill ${isGen ? 'is-active' : ''}" data-ds-scope="GENERAL" type="button">General</button>
          <span class="ds-pill-divider" aria-hidden="true"></span>
          ${AREAS.map(a => {
            const cnt = getAreaWorkshops(a.code).length;
            const active = !isGen && docState.activeScope === a.code;
            return `<button class="route-pill ${active ? 'is-active' : ''}" data-ds-scope="${a.code}" type="button">${a.code}${cnt ? ` <span class="ds-pill-cnt">${cnt}</span>` : ''}</button>`;
          }).join('')}
        </div>
        <div class="ds-strip-actions">
          <button class="btn-secondary btn-sm" id="dsSwitchToSiteBtn" type="button" title="Comută temporar pe site fără a pierde munca din document">Site live</button>
          ${docUrl
            ? `<a class="btn-primary btn-sm" href="${esc(docUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">Google Docs ↗</a>`
            : `<button class="btn-primary btn-sm" id="dsStripNewDoc" type="button">+ Google Docs ↗</button>`}
        </div>
      </div>`;
  }

  // Keep original cover file verbatim (PNG / JPG / WebP / SVG) with zero compression or conversion
  function readFileOriginalDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
    });
  }

  function renderCanvas() {
    ensureValidScopePage();
    const canvas = document.getElementById('docStudioCanvas');
    if (!canvas) return;
    const topBar = renderTopBar();
    const pg = docState.activeIcnPage;
    const areaObj = AREAS.find(a => a.code === docState.activeArea) || AREAS[0];

    let bodyHtml = '';

    if (docState.activeTpl === 'report') {
      bodyHtml = a4Wrap(`<h2 class="ds-sec-title">Activity Report ICN ${esc(docState.report.edition)}</h2><p class="ds-a4-p">Mandat ${esc(docState.report.term)} — format A4 gata de completare. Toate secțiunile BN se extind în Fazele 4–6.</p>`);
    } else if (pg === 'covers') {
      const covers = docState.icn.covers || (docState.icn.covers = { main: '' });
      const uploadedCount = (covers.main ? 1 : 0) + AREAS.filter(a => covers[a.code]).length;
      const slotCard = (key, title, sub, isMain = false) => {
        const imgUrl = covers[key] || '';
        return `
          <div class="ds-cover-slot ${isMain ? 'is-main' : ''} ${imgUrl ? 'has-img' : ''}" data-cover-drop="${key}">
            ${imgUrl
              ? `<img class="ds-cover-thumb" src="${esc(imgUrl)}" alt="${esc(title)}" />
                 <div class="ds-cover-overlay">
                   <label class="btn-secondary btn-sm file-upload-label">Înlocuiește<input type="file" accept="image/*" data-cover-upload="${key}" hidden /></label>
                   <button class="btn-danger btn-sm" data-cover-del="${key}" type="button">×</button>
                 </div>
                 <div class="ds-cover-cap"><strong>${esc(title)}</strong></div>`
              : `<span class="ds-cover-badge">${esc(title)}</span>
                 <small>${esc(sub)}</small>
                 <label class="btn-secondary btn-sm file-upload-label" style="margin-top:8px;">↑ Încarcă copertă<input type="file" accept="image/*" data-cover-upload="${key}" hidden /></label>`}
          </div>`;
      };
      bodyHtml = `
        <div class="ds-phase-banner">
          <div>
            <strong>1. Coperți (${uploadedCount} / 12 încărcate)</strong>
            <small class="muted">Se inserează automat în ordinea exactă (Copertă eveniment → BEE → IM → ... → PR) la export. Poți da și drag &amp; drop.</small>
          </div>
          ${uploadedCount ? '<button class="btn-secondary btn-sm" id="dsClearCoversBtn" type="button">Golește toate</button>' : ''}
        </div>
        <div class="ds-covers-grid">
          ${slotCard('main', 'Copertă eveniment', `${docState.icn.eventName} ${docState.icn.edition}`, true)}
          ${AREAS.map(a => slotCard(a.code, a.code, a.label.split(' (')[0])).join('')}
        </div>`;
    } else if (pg === 'general-schedule') {
      bodyHtml = renderGeneralScheduleHtml();
    } else if (pg === 'letter' || pg === 'info-icn' || pg === 'info-spirit') {
      const textMap = { letter: docState.icn.openingLetter, 'info-icn': docState.icn.infoIcn, 'info-spirit': docState.icn.infoSpirit };
      bodyHtml = a4Wrap(`<div class="ds-a4-text">${esc(textMap[pg]).replace(/\n/g, '<br>')}</div>`);
    } else if (pg === 'areas-list') {
      bodyHtml = a4Wrap(`
        <h2 class="ds-sec-title">Următoarele Ateliere de Lucru vor fi susținute la această Întrunire a Consiliului Național ELSA România:</h2>
        <ul class="ds-a4-ul">
          ${AREAS.map(a => `<li><strong>${esc(a.label)}:</strong> Susținut de reprezentantul ELSA România, <em>[Nume]</em>, la care vor participa toți membrii prezenți.</li>`).join('')}
        </ul>`);
    } else if (pg === 'area-schedule') {
      bodyHtml = a4Wrap(`<h2 class="ds-a4-h-center">PROGRAM ${esc(areaObj.code)}</h2><p class="ds-a4-p" style="text-align:center;color:#475569;">Orarul complet 08:00–00:00 care moștenește automat blocurile generale și sincronizează atelierele se activează în <strong>Faza 5</strong>.</p>`);
    } else if (pg === 'area-letter') {
      bodyHtml = a4Wrap(`
        <div class="ds-a4-text">${esc(docState.icn.areaLetters[areaObj.code] || '').replace(/\n/g, '<br>')}</div>
        <div class="ds-a4-sign">
          <strong>[Nume Prenume],</strong><br>
          <em>${esc(areaObj.role)} ELSA România ${esc(docState.icn.term)}</em>
        </div>`);
    } else {
      // 9. Breakdown ateliere — PURE clean A4 (NO inner box border!), faithful to Venus ICN LVII screenshot!
      const pages = paginateWorkshops(getAreaWorkshops(areaObj.code));
      bodyHtml = pages.length
        ? pages.map(pObj => a4Wrap(pObj.items.map(w => `
            <section class="ds-clean-ws">
              <div class="ds-clean-ws-head">
                <strong>${esc(w.day)}</strong><br>
                <em><strong>${esc(w.title)}</strong>, ${esc(w.time)}</em>
              </div>
              <div class="ds-clean-ws-rule"></div>
              <p class="ds-a4-p"><strong>Scop:</strong> ${esc(w.scope)}</p>
              <p class="ds-a4-p" style="margin-bottom:4px;"><strong>Mijloace:</strong></p>
              <ul class="ds-a4-ul">${(w.means || []).map(m => `<li>${esc(m)}</li>`).join('')}</ul>
            </section>`).join(''))).join('')
        : a4Wrap(`<p class="ds-a4-p" style="text-align:center;color:#64748b;margin-top:40px;">Niciun atelier încă pentru <strong>${esc(areaObj.label)}</strong>.</p>`);
    }

    canvas.innerHTML = `${topBar}<div class="ds-pages-stack ${pg === 'general-schedule' && docState.activeTpl === 'icn' ? 'is-wide' : ''}">${bodyHtml}</div>`;

    canvas.querySelectorAll('[data-ds-scope]').forEach(btn => btn.addEventListener('click', () => {
      const scope = btn.dataset.dsScope;
      docState.activeScope = scope;
      if (scope === 'GENERAL') {
        docState.activeIcnPage = GENERAL_KEYS.has(docState.lastGeneralPage) ? docState.lastGeneralPage : 'covers';
      } else {
        docState.activeArea = scope;
        docState.activeIcnPage = AREA_KEYS.has(docState.lastAreaPage) ? docState.lastAreaPage : 'area-schedule';
      }
      save();
      renderAll();
      document.getElementById('previewCanvas')?.scrollTo({ top: 0, behavior: 'smooth' });
    }));
    canvas.querySelector('#dsStripNewDoc')?.addEventListener('click', openNewDocSetup);
    canvas.querySelector('#dsSwitchToSiteBtn')?.addEventListener('click', () => window.elsaOpenSiteFromDocs?.());

    // Bind Faza 2: Covers upload + drag & drop + delete
    const applyCoverFile = async (key, file) => {
      if (!file || !file.type.startsWith('image/')) return;
      try {
        const dataUrl = await readFileOriginalDataUrl(file);
        docState.icn.covers[key] = dataUrl;
        save();
        renderCanvas();
        toast(`Coperta ${key === 'main' ? 'principală' : key} încărcată la calitate originală (${file.name})!`, 'success');
      } catch (err) {
        toast('Nu s-a putut citi fișierul.', 'warn');
      }
    };
    canvas.querySelectorAll('[data-cover-upload]').forEach(inp => {
      inp.addEventListener('change', () => applyCoverFile(inp.dataset.coverUpload, inp.files?.[0]));
    });
    canvas.querySelectorAll('[data-cover-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        docState.icn.covers[btn.dataset.coverDel] = '';
        save();
        renderCanvas();
      });
    });
    canvas.querySelectorAll('[data-cover-drop]').forEach(slot => {
      slot.addEventListener('dragover', e => { e.preventDefault(); slot.classList.add('is-drag-over'); });
      slot.addEventListener('dragleave', () => slot.classList.remove('is-drag-over'));
      slot.addEventListener('drop', e => {
        e.preventDefault();
        slot.classList.remove('is-drag-over');
        const f = e.dataTransfer?.files?.[0];
        if (f) applyCoverFile(slot.dataset.coverDrop, f);
      });
    });
    canvas.querySelector('#dsClearCoversBtn')?.addEventListener('click', () => {
      docState.icn.covers = { main: '' };
      AREAS.forEach(a => { docState.icn.covers[a.code] = ''; });
      save(true);
      renderCanvas();
      toast('Coperțile au fost golite.', 'info');
    });
    if (pg === 'general-schedule') bindGeneralSchedule(canvas);
  }

  function openNewDocSetup() {
    const modal = document.getElementById('formModal');
    modal.querySelector('.modal-dialog')?.classList.remove('pm-task-dialog');
    const form = document.getElementById('formModalBody');
    document.getElementById('formModalTitle').textContent = 'Creează Document (Google Docs)';
    form.innerHTML = `
      <p class="muted small" style="margin-bottom:10px;">Alege template-ul documentului. Se creează instant un <strong>Google Doc colaborativ</strong> în Drive (tab nou, zero lag) și un task general în <strong>Management</strong>.</p>
      <label class="field"><span>Template</span>
        <select id="dsSetupTpl">
          <option value="icn" ${docState.activeTpl === 'icn' ? 'selected' : ''}>Materiale de Lucru (ICN)</option>
          <option value="report" ${docState.activeTpl === 'report' ? 'selected' : ''}>Activity Report (BN)</option>
        </select>
      </label>
      <div class="form-grid-2">
        <label class="field"><span>Ediție</span><input type="text" id="dsSetupEd" value="${esc(docState.icn.edition)}" required /></label>
        <label class="field"><span id="dsSetupLocLbl">Locație</span><input type="text" id="dsSetupLoc" value="${esc(docState.icn.location)}" required /></label>
      </div>
      <label class="field"><span>Deadline pentru BN</span><input type="date" id="dsSetupDue" value="${new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)}" required /></label>
      <div class="panel-actions" style="justify-content:flex-end;gap:8px;margin-top:12px;">
        <button class="btn-secondary btn-sm" type="button" data-cancel-setup>Doar editorul</button>
        <button class="btn-primary btn-sm" type="submit">Creează Google Docs ↗</button>
      </div>
    `;
    const tplSel = form.querySelector('#dsSetupTpl');
    const edInp = form.querySelector('#dsSetupEd');
    const locLbl = form.querySelector('#dsSetupLocLbl');
    const locInp = form.querySelector('#dsSetupLoc');
    tplSel.addEventListener('change', () => {
      if (tplSel.value === 'report') {
        edInp.value = docState.report.edition || '58';
        locLbl.textContent = 'Mandat';
        locInp.value = docState.report.term || '2026-2027';
      } else {
        edInp.value = docState.icn.edition || 'LVIII';
        locLbl.textContent = 'Locație';
        locInp.value = docState.icn.location || 'BUZIAȘ';
      }
    });
    form.querySelector('[data-cancel-setup]').addEventListener('click', () => { modal.classList.add('is-hidden'); openStudio(); });
    form.onsubmit = async e => {
      e.preventDefault();
      const tpl = tplSel.value;
      docState.activeTpl = tpl;
      if (tpl === 'report') {
        docState.report.edition = edInp.value.trim();
        docState.report.term = locInp.value.trim();
      } else {
        docState.icn.edition = edInp.value.trim();
        docState.icn.location = locInp.value.trim();
      }
      const deadline = form.querySelector('#dsSetupDue').value;
      const title = tpl === 'report'
        ? `Activity Report ICN ${docState.report.edition} (${docState.report.term})`
        : `Materiale ICN ${docState.icn.edition} — ${docState.icn.location}`;
      save();

      if (window.ELSA_API?.accessToken) {
        try {
          const cfg = window.ELSA_API.loadConfig();
          const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><h1>${esc(title)}</h1><p>Deadline BN: ${esc(deadline)}</p></body></html>`;
          const gdoc = await window.ELSA_API.createGoogleDocFromHtml(cfg, title, html);
          docState.liveDocs.unshift({ id: gdoc.id, title: gdoc.name, url: gdoc.url, deadline });
          save();
          window.ELSA_API.saveGeneratedDocsToDrive(cfg, docState.liveDocs).catch(() => {});
          window.ELSA_PM?.addTask?.({ title: `[Document] ${title}`, area: 'BN', priority: 'high', dueDate: deadline, links: [{ id: 'lnk-' + Date.now(), type: 'docs', label: 'Google Doc Live', url: gdoc.url }] });
          window.open(gdoc.url, '_blank', 'noopener');
          toast('Google Doc creat în tab nou + task adăugat în Management!', 'success');
        } catch (err) {
          toast(`Google Doc: ${err.message}`, 'warn');
        }
      }
      modal.classList.add('is-hidden');
      openStudio();
    };
    modal.classList.remove('is-hidden');
  }

  function renderAll() {
    const side = document.getElementById('browserSidebarContextual');
    if (side) renderSidebar(side);
    renderCanvas();
  }

  function hasActiveDocument() {
    return true; // Collaborative Materiale de lucru workspace is always ready as primary Home view
  }

  function openStudio() {
    document.getElementById('browserSidebarDefault')?.classList.add('is-hidden');
    document.getElementById('browserSidebarContextual')?.classList.remove('is-hidden');
    document.getElementById('livePreviewIframe')?.classList.add('is-hidden');
    document.getElementById('pageBuilderCanvas')?.classList.add('is-hidden');
    document.getElementById('easyArticleCanvas')?.classList.add('is-hidden');
    document.getElementById('docStudioCanvas')?.classList.remove('is-hidden');
    try { localStorage.setItem('elsa_home_mode_v1', 'docs'); } catch (_) {}
    renderAll();
  }

  window.ELSA_DOCS = { open: openStudio, openStudio, renderAll, openNewDocSetup, hasActiveDocument };
})();
