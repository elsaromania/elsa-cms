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

  // Exact 9-tab sidebar (duplicate Copertă arie removed!)
  const ICN_PAGES = [
    { key: 'covers', label: '1. Coperți (12)' },
    { key: 'general-schedule', label: '2. Program General' },
    { key: 'letter', label: '3. Scrisoare deschidere' },
    { key: 'info-icn', label: '4. Ce este ICN?' },
    { key: 'info-spirit', label: '5. ELSA Spirit & Rules' },
    { key: 'areas-list', label: '6. Lista atelierelor' },
    { key: 'area-schedule', label: '7. Orar arie' },
    { key: 'area-letter', label: '8. Scrisoare arie' },
    { key: 'breakdown', label: '9. Breakdown ateliere' }
  ];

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
      activeIcnPage: 'covers',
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
        return raw;
      }
    } catch (_) {}
    return defaultState();
  }

  function save() {
    try {
      localStorage.setItem(DOCS_KEY, JSON.stringify(docState));
    } catch (_) {
      toast('Spațiul local al browserului este plin pentru imagini atât de mari. Coperta rămâne activă în sesiunea curentă până la sincronizarea pe Drive (Faza 6).', 'warn');
    }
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

  // ---------------- SIDEBAR (NO EMBEDDED IFRAME TOGGLE — CLEAN EXTERNAL BUTTON!) ----------------
  function renderSidebar(side) {
    const isIcn = docState.activeTpl === 'icn';
    const docUrl = activeDocUrl();

    side.innerHTML = `
      <div class="ds-side-scroll">
        <div class="sidebar-intro">
          <h2>Document Studio</h2>
          <p class="muted small">${isIcn ? `Materiale ICN ${esc(docState.icn.edition)} · ${esc(docState.icn.location)}` : `Activity Report ICN ${esc(docState.report.edition)}`}</p>
        </div>

        ${isIcn ? `
          <div class="tool-group">
            <div class="group-label">Antet global</div>
            <div class="ds-side-meta-grid">
              <label class="field"><span>Ediție</span><input type="text" id="dsEdition" value="${esc(docState.icn.edition)}" /></label>
              <label class="field"><span>Locație</span><input type="text" id="dsLocation" value="${esc(docState.icn.location)}" /></label>
            </div>
          </div>

          <div class="tool-group">
            <div class="group-label">Pagini (1–9)</div>
            <div class="ds-page-nav">
              ${ICN_PAGES.map(pg => `<button class="side-item ${docState.activeIcnPage === pg.key ? 'is-active' : ''}" data-ds-page="${pg.key}" type="button"><span>${pg.label}</span></button>`).join('')}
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
      docState.activeIcnPage = b.dataset.dsPage;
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

  // ---------------- TOP 11-AREA BAR (REPLACES SITE BAR) ----------------
  function renderTopBar() {
    const docUrl = activeDocUrl();
    return `
      <div class="ds-area-strip">
        <div class="ds-area-pills">
          ${AREAS.map(a => {
            const cnt = getAreaWorkshops(a.code).length;
            const active = docState.activeArea === a.code;
            return `<button class="route-pill ${active ? 'is-active' : ''}" data-ds-jump-area="${a.code}" type="button">${a.code}${cnt ? ` <span class="ds-pill-cnt">${cnt}</span>` : ''}</button>`;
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
      bodyHtml = a4Wrap(`<h2 class="ds-a4-h-center">PROGRAM GENERAL</h2><p class="ds-a4-p" style="text-align:center;color:#475569;">Grila 08:00–00:00 (32 sloturi × 4 zile) cu <strong>Merge / Unmerge</strong>, preseturi și schemă unică de culori se activează în <strong>Faza 3</strong>.</p>`);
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

    canvas.innerHTML = `${topBar}<div class="ds-pages-stack">${bodyHtml}</div>`;

    canvas.querySelectorAll('[data-ds-jump-area]').forEach(btn => btn.addEventListener('click', () => {
      docState.activeArea = btn.dataset.dsJumpArea;
      if (!['area-schedule', 'area-letter', 'breakdown'].includes(docState.activeIcnPage)) {
        docState.activeIcnPage = 'breakdown';
      }
      save();
      renderAll();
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
      save();
      renderCanvas();
      toast('Coperțile au fost golite.', 'info');
    });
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
