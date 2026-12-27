/* ELSA Studio — Live Document Generator (Materiale ICN & Activity Report) */
(function () {
  const DOCS_KEY = 'elsa_docs_studio_v1';

  const AREAS = [
    { code: 'BEE', label: 'Președinți (BEE)', role: 'President' },
    { code: 'IM', label: 'Secretari Generali (IM)', role: 'Secretary General' },
    { code: 'FM', label: 'Trezorieri (FM)', role: 'Treasurer' },
    { code: 'AA', label: 'Activități Academice (AA)', role: 'VP Academic Activities' },
    { code: 'C', label: 'Competiții (C)', role: 'Director for Competitions' },
    { code: 'S&C', label: 'Seminare & Conferințe (S&C)', role: 'VP Seminars & Conferences' },
    { code: 'PD', label: 'Dezvoltare Profesională (PD)', role: 'VP Professional Development' },
    { code: 'MKT', label: 'Marketing (MKT)', role: 'VP Marketing' },
    { code: 'PR', label: 'Public Relations (PR)', role: 'Director for Public Relations' },
    { code: 'HR', label: 'Resurse Umane (HR)', role: 'VP Human Resources' },
    { code: 'FR', label: 'Fundraising (FR)', role: 'Director for Fundraising' }
  ];

  const DEFAULT_GENERAL_ACTIVITIES = [
    'Am participat la Tranziția Biroului Național, mandatul 2026/2027;',
    'Am organizat și participat la interviuri în vederea ocupării funcțiilor din cadrul Echipei Naționale ELSA România;',
    'Am elaborat materialele de lucru aferente fiecărei arii și am moderat atelierele specifice;',
    'Am participat la ședințele săptămânale ale Biroului Național;',
    'Am organizat call-uri individuale cu omologii din cele 12 Grupuri Locale;',
    'Am completat și centralizat State of the Network și Activity Report-urile rețelei.'
  ];

  function defaultState() {
    const areaLetters = {};
    const areaCovers = {};
    AREAS.forEach(a => {
      areaLetters[a.code] = `Dragi ${a.label.split(' (')[0]},\n\nVă așteptăm cu entuziasm la această ediție! Vom lucra împreună pe obiectivele mandatului, vom împărtăși provocările și soluțiile din rețea.\n\nCu drag,\nBirou Național ELSA România`;
      areaCovers[a.code] = '';
    });

    const reportSections = AREAS.map(a => ({
      code: a.code,
      role: a.role,
      name: '',
      coverUrl: '',
      items: ['']
    }));

    return {
      activeTpl: 'icn', // 'icn' | 'report'
      activeIcnPage: 'breakdown', // 'cover' | 'general-schedule' | 'letter' | 'info-icn' | 'info-spirit' | 'areas-list' | 'area-cover' | 'area-schedule' | 'area-letter' | 'breakdown'
      activeArea: 'BEE',
      icn: {
        eventName: 'ÎNTRUNIREA CONSILIULUI NAȚIONAL',
        edition: 'LVIII',
        location: 'BUZIAȘ',
        coverUrl: '',
        days: ['Joi, 19 noiembrie', 'Vineri, 20 noiembrie', 'Sâmbătă, 21 noiembrie', 'Duminică, 22 noiembrie'],
        generalSlots: [
          { time: '09:00-09:30', cells: ['Sosire Participanți', 'Mic Dejun', 'Mic Dejun', 'Mic Dejun'] },
          { time: '10:00-12:30', cells: ['—', 'Ateliere de Lucru I', 'Ateliere de Lucru III', 'Plenară Finală'] },
          { time: '15:00-17:00', cells: ['Deschidere Oficială', 'Ateliere de Lucru II', 'Ateliere de Lucru IV', 'Plecare'] }
        ],
        openingLetter: 'Dragii ELSAci,\n\nEste o onoare pentru noi să vă primim cu porțile deschise în cadrul Întrunirii Consiliului Național! Prezența voastră alături de noi, dincolo de toate provocările mandatului, reprezintă adevărata putere a rețelei ELSA România.',
        infoIcn: 'Întrunirea Consiliului Național (ICN) reprezintă adunarea reprezentanților și membrilor Grupurilor Locale ELSA România și a Biroului Național, ce are loc de două ori pe an, în fiecare semestru al anului universitar.',
        infoSpirit: 'ELSA Spirit este ales dintre participanții din cadrul unui atelier, având un dublu rol: să mențină nivelul ridicat de entuziasm și energie și să „sancționeze” jovial participanții care perturbă buna desfășurare a atelierelor.',
        areaLetters,
        areaCovers,
        workshops: [
          {
            id: 'ws-1',
            ownerArea: 'BEE',
            jointAreas: [],
            day: 'Joi, 19 noiembrie',
            time: '17:30-18:30',
            title: 'Welcome to the Keep',
            scope: 'Întâmpinarea Președinților din rețea în cadrul ICN LVIII, stabilirea modului de lucru din cadrul activităților propuse și alegerea ofițerilor de ateliere.',
            means: ['Votarea agendei de lucru și a moderatorului;', 'Alegerea Secretarilor de Ateliere și a ELSA Spirit;', 'Discuții libere;', 'Brainstorming.']
          },
          {
            id: 'ws-2',
            ownerArea: 'BEE',
            jointAreas: ['AA', 'C'],
            day: 'Vineri, 20 noiembrie',
            time: '10:00-12:30',
            title: 'The Great Houses',
            scope: 'Prezentarea strategiei realizate de Biroul Național cu privire la implementarea scindării Ariilor AA și C în cadrul Grupurilor Locale.',
            means: ['Prezentare ELSA România;', 'Dezbatere și Q&A;', 'Studiu de caz pe grupuri locale.']
          }
        ]
      },
      report: {
        title: 'Activity Report ICN',
        edition: '58',
        term: '2026-2027',
        coverUrl: '',
        generalItems: [...DEFAULT_GENERAL_ACTIVITIES],
        sections: reportSections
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
    const s = defaultState();
    s.liveDocs = [];
    return s;
  }

  let viewMode = 'structured'; // 'structured' | 'gdoc'
  let activeLiveDocId = '';

  function addDaysIso(delta) {
    const d = new Date();
    d.setDate(d.getDate() + delta);
    return d.toISOString().slice(0, 10);
  }

  function buildFullDocumentHtml(tpl, meta) {
    if (tpl === 'report') {
      const r = docState.report;
      return `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>${esc(meta.title)}</title>
      <style>body{font-family:Georgia,serif;color:#111;line-height:1.5}h1,h2{color:#0a3087}ul{padding-left:20px}</style></head>
      <body><h1>${esc(r.title)} ${esc(meta.edition || r.edition)} · Mandat ${esc(meta.term || r.term)}</h1>
      ${meta.deadline ? `<p><strong>Deadline completare Birou Național:</strong> ${esc(meta.deadline)}</p>` : ''}
      <h2>Generale</h2><ul>${r.generalItems.filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${r.sections.map(s => `<h2>${esc(s.name || 'Nume Prenume')} — ${esc(s.role)}</h2><ul>${(s.items || []).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('') || '<li>[Completează activitățile realizate]</li>'}</ul>`).join('')}
      </body></html>`;
    }
    const icn = docState.icn;
    const ed = meta.edition || icn.edition;
    const loc = meta.location || icn.location;
    return `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>${esc(meta.title)}</title>
    <style>body{font-family:Georgia,serif;color:#111;line-height:1.5}h1,h2{color:#0a3087}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:6px;text-align:left}th{background:#0a3087;color:#fff}.ws{border:1px solid #666;padding:10px 14px;margin:14px 0}</style></head>
    <body>
      <h1>${esc(icn.eventName)} ${esc(ed)} — ${esc(loc)}</h1>
      ${meta.deadline ? `<p><strong>Deadline completare Birou Național:</strong> ${esc(meta.deadline)}</p>` : ''}
      <h2>Program General</h2>
      <table><tr><th>Ora</th>${icn.days.map(d => `<th>${esc(d)}</th>`).join('')}</tr>
      ${icn.generalSlots.map(r => `<tr><td>${esc(r.time)}</td>${icn.days.map((_, ci) => `<td>${esc(r.cells[ci] || '')}</td>`).join('')}</tr>`).join('')}</table>
      <h2>Scrisoare de deschidere</h2><p>${esc(icn.openingLetter).replace(/\n/g, '<br>')}</p>
      <h2>Ce reprezintă Întrunirea Consiliului Național?</h2><p>${esc(icn.infoIcn).replace(/\n/g, '<br>')}</p>
      <h2>Cine este ELSA Spirit?</h2><p>${esc(icn.infoSpirit).replace(/\n/g, '<br>')}</p>
      ${AREAS.map(a => {
        const ws = getAreaWorkshops(a.code);
        return `<hr><h2>${esc(a.label)}</h2>
        <p>${esc(icn.areaLetters[a.code] || '').replace(/\n/g, '<br>')}</p>
        ${ws.map(w => `<div class="ws"><p style="text-align:right"><strong>${esc(w.day)}</strong><br><em>${esc(w.title)}${esc(formatJointSuffix(w))}, ${esc(w.time)}</em></p><p><strong>Scop:</strong> ${esc(w.scope)}</p><p><strong>Mijloace:</strong></p><ul>${(w.means || []).map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>`).join('')}`;
      }).join('')}
    </body></html>`;
  }

  function openNewDocSetup() {
    const modal = document.getElementById('formModal');
    const dialog = modal.querySelector('.modal-dialog');
    dialog?.classList.remove('pm-task-dialog');
    const form = document.getElementById('formModalBody');
    document.getElementById('formModalTitle').textContent = 'Creează Document Live (Google Docs)';
    form.innerHTML = `
      <p class="muted small" style="margin-bottom:10px;">Se creează automat un <strong>Google Doc colaborativ</strong> în Drive și un task general în <strong>Management</strong> pentru tot Biroul Național.</p>
      <label class="field"><span>Template</span>
        <select id="dsSetupTpl">
          <option value="icn">Materiale de Lucru (ICN)</option>
          <option value="report">Activity Report (BN)</option>
        </select>
      </label>
      <div class="form-grid-2">
        <label class="field"><span>Ediție</span><input type="text" id="dsSetupEd" value="${esc(docState.icn.edition || 'LVIII')}" required /></label>
        <label class="field"><span id="dsSetupMetaLbl">Locație</span><input type="text" id="dsSetupMeta" value="${esc(docState.icn.location || 'BUZIAȘ')}" /></label>
      </div>
      <label class="field"><span>Deadline pentru Biroul Național</span><input type="date" id="dsSetupDue" value="${addDaysIso(7)}" required /></label>
      <div class="panel-actions" style="justify-content:flex-end;gap:8px;margin-top:12px;">
        <button class="btn-secondary btn-sm" type="button" data-cancel-setup>Anulează</button>
        <button class="btn-primary btn-sm" id="dsSetupSubmit" type="submit">Creează &amp; Deschide Live</button>
      </div>
    `;

    const tplSel = form.querySelector('#dsSetupTpl');
    const edInp = form.querySelector('#dsSetupEd');
    const metaLbl = form.querySelector('#dsSetupMetaLbl');
    const metaInp = form.querySelector('#dsSetupMeta');

    tplSel.addEventListener('change', () => {
      if (tplSel.value === 'report') {
        edInp.value = docState.report.edition || '58';
        metaLbl.textContent = 'Mandat';
        metaInp.value = docState.report.term || '2026-2027';
      } else {
        edInp.value = docState.icn.edition || 'LVIII';
        metaLbl.textContent = 'Locație';
        metaInp.value = docState.icn.location || 'BUZIAȘ';
      }
    });

    form.querySelector('[data-cancel-setup]').addEventListener('click', () => modal.classList.add('is-hidden'));
    form.onsubmit = async e => {
      e.preventDefault();
      const tpl = tplSel.value;
      const edition = edInp.value.trim();
      const metaVal = metaInp.value.trim();
      const deadline = form.querySelector('#dsSetupDue').value || addDaysIso(7);
      const title = tpl === 'report'
        ? `Activity Report ICN ${edition} (${metaVal})`
        : `Materiale ICN ${edition} — ${metaVal}`;

      if (tpl === 'report') {
        docState.report.edition = edition;
        docState.report.term = metaVal;
      } else {
        docState.icn.edition = edition;
        docState.icn.location = metaVal;
      }
      docState.activeTpl = tpl;
      save();

      const submitBtn = form.querySelector('#dsSetupSubmit');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Se creează Google Doc...';

      let gdoc = null;
      if (window.ELSA_API?.accessToken) {
        try {
          const cfg = window.ELSA_API.loadConfig();
          const html = buildFullDocumentHtml(tpl, {
            title,
            edition,
            location: tpl === 'icn' ? metaVal : '',
            term: tpl === 'report' ? metaVal : '',
            deadline
          });
          gdoc = await window.ELSA_API.createGoogleDocFromHtml(cfg, title, html);
          docState.liveDocs.unshift({
            id: gdoc.id,
            title: gdoc.name,
            url: gdoc.url,
            tpl,
            deadline,
            createdAt: new Date().toISOString()
          });
          save();
          window.ELSA_API.saveGeneratedDocsToDrive(cfg, docState.liveDocs).catch(() => {});
        } catch (err) {
          toast(`Google Doc: ${err.message}`, 'warn');
        }
      } else {
        toast('Conectează-te cu Google pentru a genera Google Doc colaborativ live.', 'warn');
      }

      // Auto-add general BN task inside Management tab
      if (window.ELSA_PM?.addTask) {
        window.ELSA_PM.addTask({
          title: `[Document] ${title}`,
          desc: gdoc
            ? `Document colaborativ creat automat pentru tot Biroul Național. Editează live în Google Docs până la deadline.`
            : `Completare document colaborativ pentru Biroul Național.`,
          area: 'BN',
          priority: 'high',
          dueDate: deadline,
          links: gdoc ? [{ id: 'lnk-' + Date.now(), type: 'docs', label: 'Google Doc Live', url: gdoc.url }] : []
        });
      }

      modal.classList.add('is-hidden');
      if (gdoc) {
        activeLiveDocId = gdoc.id;
        viewMode = 'gdoc';
        toast(`Google Doc creat + task adăugat în Management (deadline ${deadline})!`, 'success');
      } else {
        viewMode = 'structured';
      }
      openStudio();
    };
    modal.classList.remove('is-hidden');
  }

  function save() {
    try { localStorage.setItem(DOCS_KEY, JSON.stringify(docState)); } catch (_) {}
  }

  function esc(v) {
    return window.ELSA_API ? window.ELSA_API.escapeHtml(v) : String(v || '');
  }

  function toast(msg, kind = 'info') {
    if (typeof window.elsaToast === 'function') window.elsaToast(msg, kind);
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

  // Group workshops into print pages: MAX 2 per page AND new day => ALWAYS new page!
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

  function formatJointSuffix(w) {
    const others = (w.jointAreas || []).filter(a => a && a !== w.ownerArea);
    if (!others.length) return '';
    return ` (joint ${[w.ownerArea, ...others].join(' x ')})`;
  }

  function icnHeaderHtml() {
    return `
      <div class="ds-a4-head">
        <div>${esc(docState.icn.eventName)} ${esc(docState.icn.edition)}</div>
        <div>${esc(docState.icn.location)}</div>
      </div>`;
  }

  // ---------------- SIDEBAR ----------------
  function renderSidebar(side) {
    const isIcn = docState.activeTpl === 'icn';
    const icnPages = [
      { key: 'cover', label: '1. Copertă eveniment' },
      { key: 'general-schedule', label: '2. Program general' },
      { key: 'letter', label: '3. Scrisoare deschidere' },
      { key: 'info-icn', label: '4. Ce este ICN?' },
      { key: 'info-spirit', label: '5. ELSA Spirit' },
      { key: 'areas-list', label: '6. Lista atelierelor' },
      { key: 'area-cover', label: '7. Copertă arie' },
      { key: 'area-schedule', label: '8. Program arie' },
      { key: 'area-letter', label: '9. Scrisoare arie' },
      { key: 'breakdown', label: '10. Breakdown ateliere' }
    ];

    side.innerHTML = `
      <div class="sidebar-intro">
        <h2>Documente &amp; Template-uri</h2>
        <p class="muted small">Editează live și exportă print-ready sau pentru Google Docs.</p>
      </div>

      <div class="tool-group">
        <div class="group-label">Mod vizualizare</div>
        <div class="segmented" style="width:100%;display:grid;grid-template-columns:1fr 1fr;">
          <button class="seg-btn ${viewMode === 'structured' ? 'is-active' : ''}" data-ds-view="structured" type="button">Editor șablon</button>
          <button class="seg-btn ${viewMode === 'gdoc' ? 'is-active' : ''}" data-ds-view="gdoc" type="button">Google Doc (${docState.liveDocs.length})</button>
        </div>
      </div>

      ${docState.liveDocs.length ? `
        <div class="tool-group">
          <div class="group-label">Documente live BN</div>
          <div class="ds-page-nav">
            ${docState.liveDocs.slice(0, 6).map(d => `<button class="side-item ${viewMode === 'gdoc' && activeLiveDocId === d.id ? 'is-active' : ''}" data-ds-open-gdoc="${esc(d.id)}" type="button"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(d.title)}</span></button>`).join('')}
          </div>
        </div>
      ` : ''}

      <div class="tool-group">
        <div class="group-label">Template activ</div>
        <div class="segmented" style="width:100%;display:grid;grid-template-columns:1fr 1fr;">
          <button class="seg-btn ${isIcn ? 'is-active' : ''}" data-ds-tpl="icn" type="button">Materiale ICN</button>
          <button class="seg-btn ${!isIcn ? 'is-active' : ''}" data-ds-tpl="report" type="button">Activity Report</button>
        </div>
      </div>

      ${isIcn ? `
        <div class="tool-group">
          <div class="group-label">Antet global (toate paginile)</div>
          <label class="field"><span>Ediție</span><input type="text" id="dsEdition" value="${esc(docState.icn.edition)}" /></label>
          <label class="field"><span>Locație</span><input type="text" id="dsLocation" value="${esc(docState.icn.location)}" /></label>
        </div>

        <div class="tool-group">
          <div class="group-label">Arie activă (paginile 7–10)</div>
          <select id="dsAreaSel" style="background:var(--bg-input);border:1px solid var(--border-strong);border-radius:6px;padding:7px 9px;color:var(--text-primary);">
            ${AREAS.map(a => `<option value="${a.code}" ${docState.activeArea === a.code ? 'selected' : ''}>${esc(a.label)}</option>`).join('')}
          </select>
        </div>

        <div class="tool-group">
          <div class="group-label">Pagini template</div>
          <div class="ds-page-nav">
            ${icnPages.map(pg => `<button class="side-item ${docState.activeIcnPage === pg.key ? 'is-active' : ''}" data-ds-page="${pg.key}" type="button"><span>${pg.label}</span></button>`).join('')}
          </div>
        </div>
      ` : `
        <div class="tool-group">
          <div class="group-label">Antet raport</div>
          <label class="field"><span>Ediție</span><input type="text" id="dsRepEd" value="${esc(docState.report.edition)}" /></label>
          <label class="field"><span>Mandat</span><input type="text" id="dsRepTerm" value="${esc(docState.report.term)}" /></label>
        </div>
      `}

      <div class="sidebar-footer" style="display:flex;flex-direction:column;gap:7px;">
        <button class="btn-primary btn-full btn-sm" id="dsNewLiveDocBtn" type="button">+ Document nou (Google Docs)</button>
        <button class="btn-secondary btn-full btn-sm" id="dsOpenPrintTab" type="button">Deschide Print / PDF ↗</button>
        <button class="btn-secondary btn-full btn-sm" id="dsCopyDocsBtn" type="button">Copiază text pentru Docs</button>
        <button class="btn-secondary btn-full btn-sm" id="dsExitBtn" type="button">← Înapoi la Home</button>
      </div>
    `;

    side.querySelectorAll('[data-ds-view]').forEach(b => b.addEventListener('click', () => {
      viewMode = b.dataset.dsView;
      if (viewMode === 'gdoc' && !activeLiveDocId && docState.liveDocs[0]) activeLiveDocId = docState.liveDocs[0].id;
      renderAll();
    }));
    side.querySelectorAll('[data-ds-open-gdoc]').forEach(b => b.addEventListener('click', () => {
      activeLiveDocId = b.dataset.dsOpenGdoc;
      viewMode = 'gdoc';
      renderAll();
    }));
    side.querySelector('#dsNewLiveDocBtn')?.addEventListener('click', openNewDocSetup);

    side.querySelectorAll('[data-ds-tpl]').forEach(b => b.addEventListener('click', () => {
      docState.activeTpl = b.dataset.dsTpl;
      save();
      renderAll();
    }));
    side.querySelector('#dsEdition')?.addEventListener('input', e => { docState.icn.edition = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsLocation')?.addEventListener('input', e => { docState.icn.location = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsAreaSel')?.addEventListener('change', e => { docState.activeArea = e.target.value; save(); renderCanvas(); });
    side.querySelectorAll('[data-ds-page]').forEach(b => b.addEventListener('click', () => {
      docState.activeIcnPage = b.dataset.dsPage;
      save();
      renderAll();
    }));
    side.querySelector('#dsRepEd')?.addEventListener('input', e => { docState.report.edition = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsRepTerm')?.addEventListener('input', e => { docState.report.term = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsOpenPrintTab')?.addEventListener('click', openPrintPreviewTab);
    side.querySelector('#dsCopyDocsBtn')?.addEventListener('click', copyAsPlainText);
    side.querySelector('#dsExitBtn')?.addEventListener('click', () => {
      if (typeof window.exitElsaDocStudio === 'function') window.exitElsaDocStudio();
    });
  }

  // ---------------- CANVAS ----------------
  function renderCanvas() {
    const canvas = document.getElementById('docStudioCanvas');
    if (!canvas) return;
    if (viewMode === 'gdoc') {
      const doc = docState.liveDocs.find(d => d.id === activeLiveDocId) || docState.liveDocs[0];
      if (!doc) {
        canvas.innerHTML = `<div class="ds-paper" style="text-align:center;padding:48px 24px;">
          <h2 class="ds-sec-title">Niciun Google Doc live creat încă</h2>
          <p class="ds-note">Apasă <strong>+ Document nou (Google Docs)</strong> pentru a genera un document colaborativ și a-l adăuga automat în <strong>Management</strong> cu deadline.</p>
          <button class="btn-primary btn-sm" id="dsEmptyNewDoc" type="button">+ Document nou (Google Docs)</button>
        </div>`;
        canvas.querySelector('#dsEmptyNewDoc')?.addEventListener('click', openNewDocSetup);
        return;
      }
      canvas.innerHTML = `
        <div class="ds-toolbar-top">
          <div>
            <strong>${esc(doc.title)}</strong>
            <small class="muted" style="display:block;">Colaborativ live în Google Docs · Deadline BN: <strong>${esc(doc.deadline || '—')}</strong></small>
          </div>
          <a class="btn-primary btn-sm" href="${esc(doc.url)}" target="_blank" rel="noopener" style="text-decoration:none;">Deschide în tab nou ↗</a>
        </div>
        <iframe class="ds-gdoc-iframe" src="${esc(doc.url)}" title="${esc(doc.title)}" allow="clipboard-read; clipboard-write"></iframe>
      `;
      return;
    }
    if (docState.activeTpl === 'report') {
      renderReportCanvas(canvas);
      return;
    }
    const pg = docState.activeIcnPage;
    const areaObj = AREAS.find(a => a.code === docState.activeArea) || AREAS[0];

    if (pg === 'cover') {
      canvas.innerHTML = `
        <div class="ds-paper ds-cover-paper">
          ${docState.icn.coverUrl ? `<img class="ds-cover-img" src="${esc(docState.icn.coverUrl)}" alt="Copertă" />` : '<div class="ds-cover-placeholder">Adaugă imagine de copertă sau folosește antetul implicit</div>'}
          <input class="ds-inline-h1" id="dsCovName" value="${esc(docState.icn.eventName)}" />
          <div class="ds-inline-sub">Ediția ${esc(docState.icn.edition)} · ${esc(docState.icn.location)}</div>
          <label class="field" style="max-width:420px;margin:16px auto 0;text-align:left;">
            <span>URL imagine copertă (opțional)</span>
            <input type="url" id="dsCovUrl" value="${esc(docState.icn.coverUrl)}" placeholder="https://..." />
          </label>
        </div>`;
      canvas.querySelector('#dsCovName').addEventListener('input', e => { docState.icn.eventName = e.target.value; save(); });
      canvas.querySelector('#dsCovUrl').addEventListener('change', e => { docState.icn.coverUrl = e.target.value; save(); renderCanvas(); });
      return;
    }

    if (pg === 'general-schedule') {
      canvas.innerHTML = `
        <div class="ds-paper">
          ${icnHeaderHtml()}
          <h2 class="ds-sec-title">PROGRAM GENERAL</h2>
          <table class="ds-sched-table">
            <thead>
              <tr><th>Ora</th>${docState.icn.days.map(d => `<th>${esc(d)}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${docState.icn.generalSlots.map((row, ri) => `
                <tr>
                  <td><input class="ds-cell-inp" data-gs-time="${ri}" value="${esc(row.time)}" /></td>
                  ${docState.icn.days.map((_, ci) => `<td><input class="ds-cell-inp" data-gs-cell="${ri}-${ci}" value="${esc(row.cells[ci] || '')}" /></td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
          <button class="btn-secondary btn-sm" id="dsAddGenSlot" type="button" style="margin-top:10px;">+ Adaugă interval orar</button>
        </div>`;
      canvas.querySelectorAll('[data-gs-time]').forEach(i => i.addEventListener('input', () => { docState.icn.generalSlots[Number(i.dataset.gsTime)].time = i.value; save(); }));
      canvas.querySelectorAll('[data-gs-cell]').forEach(i => i.addEventListener('input', () => {
        const [r, c] = i.dataset.gsCell.split('-').map(Number);
        docState.icn.generalSlots[r].cells[c] = i.value;
        save();
      }));
      canvas.querySelector('#dsAddGenSlot').addEventListener('click', () => {
        docState.icn.generalSlots.push({ time: '17:00-18:30', cells: docState.icn.days.map(() => '') });
        save();
        renderCanvas();
      });
      return;
    }

    if (pg === 'letter' || pg === 'info-icn' || pg === 'info-spirit') {
      const cfg = {
        letter: { title: 'Scrisoare de deschidere', field: 'openingLetter' },
        'info-icn': { title: 'Ce reprezintă Întrunirea Consiliului Național?', field: 'infoIcn' },
        'info-spirit': { title: 'Cine este ELSA Spirit?', field: 'infoSpirit' }
      }[pg];
      canvas.innerHTML = `
        <div class="ds-paper">
          ${icnHeaderHtml()}
          <h2 class="ds-sec-title">${cfg.title}</h2>
          <textarea class="ds-letter-area" id="dsTextBlock">${esc(docState.icn[cfg.field])}</textarea>
        </div>`;
      canvas.querySelector('#dsTextBlock').addEventListener('input', e => { docState.icn[cfg.field] = e.target.value; save(); });
      return;
    }

    if (pg === 'areas-list') {
      canvas.innerHTML = `
        <div class="ds-paper">
          ${icnHeaderHtml()}
          <h2 class="ds-sec-title">Ateliere de Lucru</h2>
          <p class="ds-lead">Următoarele Ateliere de Lucru vor fi susținute la această Întrunire a Consiliului Național ELSA România:</p>
          <ul class="ds-areas-ul">
            ${AREAS.map(a => `<li><strong>${esc(a.label)}:</strong> ${getAreaWorkshops(a.code).length} ateliere programate.</li>`).join('')}
          </ul>
        </div>`;
      return;
    }

    if (pg === 'area-cover') {
      const cov = docState.icn.areaCovers[areaObj.code] || '';
      canvas.innerHTML = `
        <div class="ds-paper ds-cover-paper">
          ${icnHeaderHtml()}
          ${cov ? `<img class="ds-cover-img" src="${esc(cov)}" alt="${esc(areaObj.label)}" />` : '<div class="ds-cover-placeholder">Copertă arie</div>'}
          <h2 class="ds-sec-title" style="margin-top:16px;">${esc(areaObj.label)}</h2>
          <label class="field" style="max-width:420px;margin:12px auto 0;text-align:left;">
            <span>URL imagine copertă arie</span>
            <input type="url" id="dsAreaCovUrl" value="${esc(cov)}" placeholder="https://..." />
          </label>
        </div>`;
      canvas.querySelector('#dsAreaCovUrl').addEventListener('change', e => { docState.icn.areaCovers[areaObj.code] = e.target.value; save(); renderCanvas(); });
      return;
    }

    if (pg === 'area-letter') {
      canvas.innerHTML = `
        <div class="ds-paper">
          ${icnHeaderHtml()}
          <h2 class="ds-sec-title">Scrisoare — ${esc(areaObj.label)}</h2>
          <textarea class="ds-letter-area" id="dsAreaLetter">${esc(docState.icn.areaLetters[areaObj.code] || '')}</textarea>
        </div>`;
      canvas.querySelector('#dsAreaLetter').addEventListener('input', e => { docState.icn.areaLetters[areaObj.code] = e.target.value; save(); });
      return;
    }

    if (pg === 'area-schedule') {
      const list = getAreaWorkshops(areaObj.code);
      canvas.innerHTML = `
        <div class="ds-paper">
          ${icnHeaderHtml()}
          <div class="ds-head-bar">
            <h2 class="ds-sec-title" style="margin:0;">PROGRAM ${esc(areaObj.code)}</h2>
            <button class="btn-primary btn-sm" id="dsAddWsQuick" type="button">+ Adaugă atelier</button>
          </div>
          <p class="ds-note">Orice modificare de titlu, zi sau oră aici se actualizează <strong>instant</strong> în paginile de breakdown (inclusiv pentru atelierele <em>joint</em>).</p>
          <table class="ds-sched-table">
            <thead><tr><th>Zi</th><th>Ora</th><th>Atelier</th><th>Joint cu</th></tr></thead>
            <tbody>
              ${list.map(w => `
                <tr>
                  <td>
                    <select class="ds-cell-inp" data-ws-day="${w.id}">
                      ${docState.icn.days.map(d => `<option value="${esc(d)}" ${w.day === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}
                    </select>
                  </td>
                  <td><input class="ds-cell-inp" data-ws-time="${w.id}" value="${esc(w.time)}" /></td>
                  <td><input class="ds-cell-inp" data-ws-title="${w.id}" value="${esc(w.title)}" /></td>
                  <td style="font-size:11.5px;color:#334155;">${esc((w.jointAreas || []).join(', ') || '—')}</td>
                </tr>`).join('') || '<tr><td colspan="4" style="text-align:center;color:#64748b;padding:14px;">Niciun atelier încă pentru această arie.</td></tr>'}
            </tbody>
          </table>
        </div>`;
      bindWorkshopInlineInputs(canvas);
      canvas.querySelector('#dsAddWsQuick').addEventListener('click', () => addWorkshop(areaObj.code));
      return;
    }

    // Default: 10. Breakdown ateliere (EXACT layout from user screenshot, max 2 per page, new day => new page!)
    const wsList = getAreaWorkshops(areaObj.code);
    const pages = paginateWorkshops(wsList);

    canvas.innerHTML = `
      <div class="ds-toolbar-top">
        <div>
          <strong>Breakdown Ateliere — ${esc(areaObj.label)}</strong>
          <small class="muted" style="display:block;">Max 2 ateliere/pagină · Zi nouă = pagină nouă · Sincronizare automată cu Program ${esc(areaObj.code)} și atelierele Joint.</small>
        </div>
        <button class="btn-primary btn-sm" id="dsAddWsBtn" type="button">+ Atelier nou</button>
      </div>
      ${pages.map((pObj, pIdx) => `
        <div class="ds-paper ds-breakdown-paper">
          ${icnHeaderHtml()}
          <div class="ds-page-tag">Pagina ${pIdx + 1} · ${esc(pObj.day)}</div>
          ${pObj.items.map(w => `
            <div class="ds-ws-box">
              <div class="ds-ws-box-top">
                <div class="ds-ws-head-left">
                  <select class="ds-ws-day-sel" data-ws-day="${w.id}">
                    ${docState.icn.days.map(d => `<option value="${esc(d)}" ${w.day === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}
                  </select>
                  <button class="ds-ws-del" data-ws-del="${w.id}" type="button" title="Șterge atelier">×</button>
                </div>
                <div class="ds-ws-head-right">
                  <strong>${esc(w.day)}</strong>
                  <div class="ds-ws-italic-row">
                    <input class="ds-ws-title-inp" data-ws-title="${w.id}" value="${esc(w.title)}" placeholder="Nume atelier" />
                    <span class="ds-ws-joint-tag">${esc(formatJointSuffix(w))}</span>,
                    <input class="ds-ws-time-inp" data-ws-time="${w.id}" value="${esc(w.time)}" placeholder="17:30-18:30" />
                  </div>
                </div>
              </div>
              <div class="ds-ws-blue-rule"></div>
              <div class="ds-ws-body">
                <div class="ds-ws-field"><strong>Scop:</strong> <textarea class="ds-ws-scope-inp" data-ws-scope="${w.id}">${esc(w.scope)}</textarea></div>
                <div class="ds-ws-field" style="margin-top:8px;">
                  <strong>Mijloace:</strong>
                  <textarea class="ds-ws-means-inp" data-ws-means="${w.id}" placeholder="Câte un punct pe linie...">${esc((w.means || []).join('\n'))}</textarea>
                </div>
                <div class="ds-joint-bar">
                  <span class="ds-joint-label">Joint cu:</span>
                  ${AREAS.filter(a => a.code !== w.ownerArea).map(a => {
                    const checked = (w.jointAreas || []).includes(a.code);
                    return `<label class="ds-joint-chip ${checked ? 'is-on' : ''}"><input type="checkbox" data-ws-joint="${w.id}:${a.code}" ${checked ? 'checked' : ''} />${a.code}</label>`;
                  }).join('')}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `).join('') || '<div class="ds-paper"><p class="muted" style="text-align:center;">Apasă „+ Atelier nou” pentru a crea primul atelier al ariei.</p></div>'}
    `;

    canvas.querySelector('#dsAddWsBtn').addEventListener('click', () => addWorkshop(areaObj.code));
    bindWorkshopInlineInputs(canvas);
    canvas.querySelectorAll('[data-ws-del]').forEach(btn => btn.addEventListener('click', () => {
      docState.icn.workshops = docState.icn.workshops.filter(x => x.id !== btn.dataset.wsDel);
      save();
      renderCanvas();
    }));
  }

  function addWorkshop(areaCode) {
    docState.icn.workshops.push({
      id: 'ws-' + Date.now(),
      ownerArea: areaCode,
      jointAreas: [],
      day: docState.icn.days[0],
      time: '10:00-11:30',
      title: 'Atelier nou',
      scope: '',
      means: ['Discuții libere;', 'Brainstorming.']
    });
    save();
    renderCanvas();
  }

  function bindWorkshopInlineInputs(canvas) {
    canvas.querySelectorAll('[data-ws-day]').forEach(el => el.addEventListener('change', () => {
      const w = docState.icn.workshops.find(x => x.id === el.dataset.wsDay);
      if (w) { w.day = el.value; save(); renderCanvas(); }
    }));
    canvas.querySelectorAll('[data-ws-title]').forEach(el => el.addEventListener('input', () => {
      const w = docState.icn.workshops.find(x => x.id === el.dataset.wsTitle);
      if (w) { w.title = el.value; save(); }
    }));
    canvas.querySelectorAll('[data-ws-time]').forEach(el => el.addEventListener('input', () => {
      const w = docState.icn.workshops.find(x => x.id === el.dataset.wsTime);
      if (w) { w.time = el.value; save(); }
    }));
    canvas.querySelectorAll('[data-ws-scope]').forEach(el => el.addEventListener('input', () => {
      const w = docState.icn.workshops.find(x => x.id === el.dataset.wsScope);
      if (w) { w.scope = el.value; save(); }
    }));
    canvas.querySelectorAll('[data-ws-means]').forEach(el => el.addEventListener('input', () => {
      const w = docState.icn.workshops.find(x => x.id === el.dataset.wsMeans);
      if (w) { w.means = el.value.split('\n').filter(Boolean); save(); }
    }));
    canvas.querySelectorAll('[data-ws-joint]').forEach(el => el.addEventListener('change', () => {
      const [id, area] = el.dataset.wsJoint.split(':');
      const w = docState.icn.workshops.find(x => x.id === id);
      if (!w) return;
      if (!Array.isArray(w.jointAreas)) w.jointAreas = [];
      if (el.checked && !w.jointAreas.includes(area)) w.jointAreas.push(area);
      if (!el.checked) w.jointAreas = w.jointAreas.filter(x => x !== area);
      save();
      renderCanvas();
      toast(el.checked ? `Atelier sincronizat automat și în aria ${area}!` : `Scos din aria ${area}.`, 'success');
    }));
  }

  function renderReportCanvas(canvas) {
    const r = docState.report;
    canvas.innerHTML = `
      <div class="ds-paper">
        <div class="ds-a4-head"><div>${esc(r.title)} ${esc(r.edition)}</div><div>MANDAT ${esc(r.term)}</div></div>
        <h2 class="ds-sec-title">Generale</h2>
        <textarea class="ds-letter-area" id="dsRepGeneral" placeholder="Câte o activitate pe linie...">${esc(r.generalItems.join('\n'))}</textarea>
      </div>
      ${r.sections.map((sec, idx) => `
        <div class="ds-paper" style="margin-top:16px;">
          <div class="ds-rep-head">
            <input class="ds-rep-name" data-rep-name="${idx}" value="${esc(sec.name)}" placeholder="Nume Prenume" />
            <div class="ds-rep-role">${esc(sec.role)}</div>
          </div>
          <textarea class="ds-letter-area" style="min-height:140px;" data-rep-items="${idx}" placeholder="Completează activitățile mandatului (câte un punct pe linie)...">${esc((sec.items || []).join('\n'))}</textarea>
        </div>
      `).join('')}
    `;
    canvas.querySelector('#dsRepGeneral').addEventListener('input', e => { r.generalItems = e.target.value.split('\n'); save(); });
    canvas.querySelectorAll('[data-rep-name]').forEach(i => i.addEventListener('input', () => { r.sections[Number(i.dataset.repName)].name = i.value; save(); }));
    canvas.querySelectorAll('[data-rep-items]').forEach(i => i.addEventListener('input', () => { r.sections[Number(i.dataset.repItems)].items = i.value.split('\n'); save(); }));
  }

  function buildPrintHtml() {
    if (docState.activeTpl === 'report') {
      const r = docState.report;
      return `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>${esc(r.title)} ${esc(r.edition)}</title>
      <style>body{font-family:Georgia,serif;color:#111;max-width:780px;margin:28px auto;line-height:1.5}h1,h2{color:#0a3087}ul{padding-left:20px}.sec{page-break-inside:avoid;margin-bottom:24px}</style></head>
      <body><h1>${esc(r.title)} ${esc(r.edition)} · Mandat ${esc(r.term)}</h1>
      <div class="sec"><h2>Generale</h2><ul>${r.generalItems.filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      ${r.sections.map(s => `<div class="sec"><h2>${esc(s.name || 'Nume Prenume')} — <small>${esc(s.role)}</small></h2><ul>${(s.items || []).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
      </body></html>`;
    }
    const aObj = AREAS.find(a => a.code === docState.activeArea) || AREAS[0];
    const pages = paginateWorkshops(getAreaWorkshops(aObj.code));
    return `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>Materiale ${esc(docState.icn.edition)} — ${esc(aObj.code)}</title>
    <style>body{font-family:Georgia,serif;color:#111;margin:0;padding:0}.page{page-break-after:always;padding:28px 40px;max-width:820px;margin:0 auto}.hdr{text-align:center;font-size:12px;letter-spacing:.04em;margin-bottom:22px}.ws{border:1px solid #666;margin-bottom:20px;padding:12px 16px}.wsh{text-align:right}.rule{height:1.5px;background:#0a3087;margin:8px 0 12px}</style></head>
    <body>${pages.map(p => `<div class="page"><div class="hdr">${esc(docState.icn.eventName)} ${esc(docState.icn.edition)}<br>${esc(docState.icn.location)}</div>
      ${p.items.map(w => `<div class="ws"><div class="wsh"><strong>${esc(w.day)}</strong><br><em>${esc(w.title)}${esc(formatJointSuffix(w))}, ${esc(w.time)}</em></div><div class="rule"></div>
      <p><strong>Scop:</strong> ${esc(w.scope)}</p><p><strong>Mijloace:</strong></p><ul>${(w.means || []).map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>`).join('')}</div>`).join('')}</body></html>`;
  }

  function openPrintPreviewTab() {
    const win = window.open('', '_blank');
    if (!win) return toast('Permite ferestrele pop-up pentru a deschide documentul.', 'warn');
    win.document.write(buildPrintHtml());
    win.document.close();
  }

  async function copyAsPlainText() {
    let txt = '';
    if (docState.activeTpl === 'report') {
      const r = docState.report;
      txt = `${r.title} ${r.edition} (${r.term})\n\nGenerale\n` + r.generalItems.filter(Boolean).map(x => `• ${x}`).join('\n')
        + '\n\n' + r.sections.map(s => `${s.name || 'Nume Prenume'} — ${s.role}\n` + (s.items || []).filter(Boolean).map(x => `• ${x}`).join('\n')).join('\n\n');
    } else {
      const aObj = AREAS.find(a => a.code === docState.activeArea) || AREAS[0];
      txt = `${docState.icn.eventName} ${docState.icn.edition} · ${docState.icn.location}\n${aObj.label}\n\n`
        + getAreaWorkshops(aObj.code).map(w => `${w.day} | ${w.title}${formatJointSuffix(w)}, ${w.time}\nScop: ${w.scope}\nMijloace:\n${(w.means || []).map(m => `• ${m}`).join('\n')}`).join('\n\n---\n\n');
    }
    try { await navigator.clipboard.writeText(txt); toast('Text copiat! Lipește-l direct în Google Docs.', 'success'); }
    catch (_) { toast('Nu s-a putut copia automat.', 'warn'); }
  }

  function renderAll() {
    const side = document.getElementById('browserSidebarContextual');
    if (side) renderSidebar(side);
    renderCanvas();
  }

  async function openStudio() {
    document.getElementById('browserSidebarDefault')?.classList.add('is-hidden');
    document.getElementById('browserSidebarContextual')?.classList.remove('is-hidden');
    document.getElementById('livePreviewIframe')?.classList.add('is-hidden');
    document.getElementById('pageBuilderCanvas')?.classList.add('is-hidden');
    document.getElementById('easyArticleCanvas')?.classList.add('is-hidden');
    document.getElementById('docStudioCanvas')?.classList.remove('is-hidden');
    renderAll();
    if (window.ELSA_API?.accessToken) {
      try {
        const cfg = window.ELSA_API.loadConfig();
        const remote = await window.ELSA_API.loadGeneratedDocsFromDrive(cfg);
        if (Array.isArray(remote) && remote.length) {
          docState.liveDocs = remote;
          save();
          renderAll();
        }
      } catch (_) {}
    }
  }

  function open() {
    openNewDocSetup();
  }

  window.ELSA_DOCS = { open, openStudio, renderAll, openNewDocSetup };
})();
