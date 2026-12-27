/* ELSA Studio — Document Studio (Exact PPTX ICN LVIII & Activity Report Engine) */
(function () {
  const DOCS_KEY = 'elsa_docs_studio_v2';

  // Exact order & Romanian codes from Materiale ICN LVIII PPTX (Slides 6–110)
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

  const DEFAULT_GENERAL_ACTIVITIES = [
    'Am participat la Tranziția Biroului Național, mandatul 2026/2027;',
    'Am organizat și participat la interviuri în vederea ocupării funcțiilor din cadrul Echipei Naționale ELSA România;',
    'Am elaborat materialele de lucru aferente fiecărei arii și am moderat atelierele specifice;',
    'Am participat la ședințele săptămânale ale Biroului Național;',
    'Am organizat call-uri individuale cu omologii din cele 12 Grupuri Locale;',
    'Am redactat și centralizat State of the Network și Activity Report-urile rețelei.'
  ];

  const DEFAULT_INFO_ICN = `Ce reprezintă Întrunirea Consiliului Național ELSA România?
Întrunirea Consiliului Național (ICN) reprezintă adunarea reprezentanților și membrilor Grupurilor Locale ELSA România și a Biroului Național, ce are loc de două ori pe an, în fiecare semestru al anului universitar. Acest eveniment are ca scop instruirea participanților conform ariei de activitate pe care o coordonează sau în care activează.

Ce este Atelierul de Lucru?
Atelierul de Lucru este cadrul general de transmitere și dezbatere a detaliilor specifice unei arii de activitate. Discuțiile sunt menite să permită schimbul de cunoștințe și experiență, cu rolul fixării informațiilor esențiale aferente mandatului.

Cine poate participa la un Atelier de Lucru?
Orice membru ELSA România, indiferent de funcția ocupată în cadrul Grupului Local, reprezentant al Biroului Național, membrii Echipei Naționale sau invitați din afara ELSA România.

Cine conduce Atelierul de Lucru?
Un moderator ales în acest sens dintre participanți (de regulă, membrul de Birou Național responsabil de arie).

Cine sunt secretarii Atelierelor de Lucru?
Procesele-verbale scrise sunt întocmite de secretarii Atelierelor de Lucru, aleși dintre participanți. Aceștia țin legătura cu Secretarul General ELSA România.

Ce este procesul-verbal?
Actul intern întocmit de Secretarul General sau secretarul de ședință pentru consemnarea tuturor discuțiilor și a numelui fiecărui participant.`;

  const DEFAULT_INFO_SPIRIT = `Cine este ELSA Spirit?
ELSA Spirit este ales dintre participanții din cadrul unui atelier, având un dublu rol: să mențină nivelul ridicat de entuziasm și energie și să îi „sancționeze” pe participanții care perturbă buna desfășurare a atelierelor sau nu respectă regulile stabilite.

Ce sunt Atelierele Officers?
În cadrul Atelierelor Officers, membrii aleși Secretari de Atelier și ELSA Spirits sunt instruiți de Secretarul General, respectiv VP Resurse Umane. Participarea este obligatorie.

Ce este Atelierul Newbies?
Susținut de Președintele ELSA România și dedicat membrilor aflați la primul ICN, pentru a se familiariza cu programul, scopul evenimentului și structura ELSA România.

Reguli de semnalare prin folosirea degetelor (finger rules):
• Degetul arătător și mijlociu: Idee nouă;
• Degetul arătător: Directă / Replică;
• Trei degete: Neimportant / Redundant;
• Degetul mic: Comentariu de natură tehnică;
• Degetul mare sus / jos: De acord / Nu sunt de acord.

Prioritatea gesturilor:
1. Ridicarea degetului mic;
2. Ridicarea a trei degete;
3. Ridicarea degetului arătător;
4. Ridicarea degetului arătător și a degetului mijlociu.`;

  function cellBgByText(txt) {
    const t = String(txt || '').toLowerCase();
    if (!t || t === '—') return '#FFFFFF';
    if (t.includes('atelier')) return '#B3C8F9';
    if (t.includes('dejun') || t.includes('prânz') || t.includes('pranz') || t.includes('cin')) return '#FFBC85';
    if (t.includes('plenar')) return '#B6D7A8';
    if (t.includes('party') || t.includes('social')) return '#F4CCCC';
    if (t.includes('autorizare') || t.includes('free')) return '#FFE599';
    return '#CCCCCC';
  }

  function defaultState() {
    const areaLetters = {};
    const areaCovers = {};
    AREAS.forEach(a => {
      areaLetters[a.code] = `Dragi ${a.label.split(' (')[0]},\n\nAbia aștept să ne revedem la această ediție! Vom lucra împreună pe obiectivele mandatului, vom împărtăși provocările și vom construi soluții concrete pentru întreaga rețea.\n\nCu drag,\nBirou Național ELSA România`;
      areaCovers[a.code] = '';
    });

    return {
      activeTpl: 'icn',
      activeIcnPage: 'breakdown',
      activeArea: 'BEE',
      liveDocs: [],
      icn: {
        eventName: 'ÎNTRUNIREA CONSILIULUI NAȚIONAL',
        edition: 'LVIII',
        location: 'BUZIAȘ',
        coverUrl: '',
        days: ['Joi, 19 noiembrie', 'Vineri, 20 noiembrie', 'Sâmbătă, 21 noiembrie', 'Duminică, 22 noiembrie'],
        generalSlots: [
          { time: '09:00-09:30', cells: ['Sosire Participanți', 'Mic Dejun', 'Mic Dejun', 'Mic Dejun'] },
          { time: '10:00-12:30', cells: ['Sosire Participanți', 'Ateliere de Lucru', 'Ateliere de Lucru', 'Plecare Participanți'] },
          { time: '13:00-14:00', cells: ['Scrisoarea de Autorizare', 'Prânz', 'Prânz', '—'] },
          { time: '14:00-15:00', cells: ['Plenara de Deschidere', '—', 'Plenara de Închidere', '—'] },
          { time: '15:00-17:00', cells: ['Free Time', 'Ateliere de Lucru', 'Free Time', '—'] }
        ],
        openingLetter: 'Dragii ELSAci,\n\nEste o onoare pentru noi să vă primim cu porțile deschise în cadrul Întrunirii Consiliului Național! Prezența voastră alături de noi, dincolo de toate provocările mandatului, reprezintă adevărata putere a rețelei ELSA România.',
        infoIcn: DEFAULT_INFO_ICN,
        infoSpirit: DEFAULT_INFO_SPIRIT,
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
        sections: AREAS.map(a => ({ code: a.code, role: a.role, name: '', coverUrl: '', items: [''] }))
      }
    };
  }

  let docState = load();
  let viewMode = 'structured'; // 'structured' | 'gdoc'
  let activeLiveDocId = '';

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
    try { localStorage.setItem(DOCS_KEY, JSON.stringify(docState)); } catch (_) {}
  }

  function esc(v) {
    return window.ELSA_API ? window.ELSA_API.escapeHtml(v) : String(v || '');
  }

  function toast(msg, kind = 'info') {
    if (typeof window.elsaToast === 'function') window.elsaToast(msg, kind);
  }

  function addDaysIso(delta) {
    const d = new Date();
    d.setDate(d.getDate() + delta);
    return d.toISOString().slice(0, 10);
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

  // Strict pagination: MAX 2 workshops per page AND new day => ALWAYS new page!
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

  // ---------------- GOOGLE DOCS NATIVE-SAFE HTML (NO Georgia -> Geo bug, REAL TABLE BORDERS!) ----------------
  function buildWorkshopTableForDocs(w) {
    const meansHtml = (w.means || []).filter(Boolean).map(m => `<li style="margin:2pt 0;">${esc(m)}</li>`).join('');
    return `
      <table style="width:100%;border-collapse:collapse;border:1pt solid #595959;margin:14pt 0 18pt 0;font-family:'Times New Roman',serif;">
        <tr>
          <td style="border-bottom:1.5pt solid #092F87;padding:8pt 12pt;text-align:right;">
            <p style="margin:0;font-size:12pt;font-weight:bold;color:#000000;">${esc(w.day)}</p>
            <p style="margin:2pt 0 0 0;font-size:11.5pt;font-style:italic;color:#000000;"><strong>${esc(w.title)}${esc(formatJointSuffix(w))}</strong>, ${esc(w.time)}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:10pt 12pt;font-size:11pt;line-height:1.45;color:#000000;">
            <p style="margin:0 0 8pt 0;"><strong>Scop:</strong> ${esc(w.scope || '')}</p>
            <p style="margin:0 0 3pt 0;"><strong>Mijloace:</strong></p>
            <ul style="margin:0;padding-left:18pt;">${meansHtml || '<li>—</li>'}</ul>
          </td>
        </tr>
      </table>`;
  }

  function buildFullDocumentHtml(tpl, meta = {}) {
    const baseStyle = `font-family:'Times New Roman',serif;color:#000000;font-size:11pt;line-height:1.45;`;
    const pageBreak = `<p style="page-break-before:always;break-before:page;margin:0;font-size:1pt;">&nbsp;</p>`;
    const docHdr = (name, ed, loc) => `<p style="text-align:center;font-size:9pt;color:#092F87;letter-spacing:0.04em;margin:0 0 14pt 0;"><strong>${esc(name)} ${esc(ed)}</strong><br>${esc(loc)}</p>`;

    if (tpl === 'report') {
      const r = docState.report;
      const ed = meta.edition || r.edition;
      const tm = meta.term || r.term;
      return `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>${esc(meta.title || r.title)}</title></head>
      <body style="${baseStyle}">
        <h1 style="text-align:center;color:#092F87;font-size:22pt;margin:40pt 0 6pt 0;">${esc(r.title)} ${esc(ed)}</h1>
        <p style="text-align:center;font-size:12pt;color:#333333;margin:0 0 16pt 0;">Mandat ${esc(tm)}${meta.deadline ? ` · Deadline BN: ${esc(meta.deadline)}` : ''}</p>
        ${pageBreak}
        <h2 style="color:#092F87;font-size:14pt;border-bottom:1.5pt solid #092F87;padding-bottom:3pt;">Generale</h2>
        <ul>${r.generalItems.filter(Boolean).map(x => `<li style="margin:2pt 0;">${esc(x)}</li>`).join('')}</ul>
        ${r.sections.map(s => `
          <h2 style="color:#092F87;font-size:13pt;margin:18pt 0 2pt 0;">${esc(s.name || 'Nume Prenume')}</h2>
          <p style="margin:0 0 6pt 0;font-size:11pt;font-weight:bold;color:#000000;">${esc(s.role)}</p>
          <ul>${(s.items || []).filter(Boolean).map(x => `<li style="margin:2pt 0;">${esc(x)}</li>`).join('') || '<li>[Completează activitățile mandatului]</li>'}</ul>
        `).join('')}
      </body></html>`;
    }

    const icn = docState.icn;
    const ed = meta.edition || icn.edition;
    const loc = meta.location || icn.location;

    const areaHtml = AREAS.map(a => {
      const wsList = getAreaWorkshops(a.code);
      const wsPages = paginateWorkshops(wsList);
      return `
        ${pageBreak}
        ${docHdr(icn.eventName, ed, loc)}
        <h1 style="text-align:center;color:#092F87;font-size:20pt;margin:30pt 0 10pt 0;">${esc(a.label)}</h1>
        <p style="margin:12pt 0 0 0;font-size:11pt;">${esc(icn.areaLetters[a.code] || '').replace(/\n/g, '<br>')}</p>
        ${wsList.length ? `
          <h3 style="color:#092F87;font-size:12pt;margin:16pt 0 6pt 0;">PROGRAM ${esc(a.code)}</h3>
          <table style="width:100%;border-collapse:collapse;border:1pt solid #595959;font-size:10pt;">
            <tr>
              <th style="background:#092F87;color:#FFFFFF;padding:5pt 8pt;border:1pt solid #595959;text-align:left;">Zi</th>
              <th style="background:#092F87;color:#FFFFFF;padding:5pt 8pt;border:1pt solid #595959;text-align:left;">Ora</th>
              <th style="background:#092F87;color:#FFFFFF;padding:5pt 8pt;border:1pt solid #595959;text-align:left;">Atelier</th>
            </tr>
            ${wsList.map(w => `<tr>
              <td style="padding:5pt 8pt;border:1pt solid #999999;">${esc(w.day)}</td>
              <td style="padding:5pt 8pt;border:1pt solid #999999;">${esc(w.time)}</td>
              <td style="padding:5pt 8pt;border:1pt solid #999999;background:#B3C8F9;"><strong>${esc(w.title)}${esc(formatJointSuffix(w))}</strong></td>
            </tr>`).join('')}
          </table>
        ` : ''}
        ${wsPages.map(pg => `
          ${pageBreak}
          ${docHdr(icn.eventName, ed, loc)}
          ${pg.items.map(buildWorkshopTableForDocs).join('')}
        `).join('')}
      `;
    }).join('');

    return `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>${esc(meta.title || 'Materiale ICN')}</title></head>
    <body style="${baseStyle}">
      <h1 style="text-align:center;color:#092F87;font-size:24pt;margin:50pt 0 8pt 0;">${esc(icn.eventName)} ${esc(ed)}</h1>
      <p style="text-align:center;font-size:14pt;color:#333333;margin:0 0 10pt 0;">${esc(loc)}</p>
      ${meta.deadline ? `<p style="text-align:center;font-size:10.5pt;color:#555555;">Deadline completare BN: <strong>${esc(meta.deadline)}</strong></p>` : ''}
      ${pageBreak}
      ${docHdr(icn.eventName, ed, loc)}
      <h2 style="color:#092F87;font-size:16pt;text-align:center;">PROGRAM GENERAL</h2>
      <table style="width:100%;border-collapse:collapse;border:1pt solid #595959;font-size:9.5pt;">
        <tr>
          <th style="background:#092F87;color:#FFFFFF;padding:5pt;border:1pt solid #595959;">Ora</th>
          ${icn.days.map(d => `<th style="background:#092F87;color:#FFFFFF;padding:5pt;border:1pt solid #595959;">${esc(d)}</th>`).join('')}
        </tr>
        ${icn.generalSlots.map(r => `<tr>
          <td style="padding:5pt;border:1pt solid #999999;font-weight:bold;">${esc(r.time)}</td>
          ${icn.days.map((_, ci) => {
            const val = r.cells[ci] || '';
            return `<td style="padding:5pt;border:1pt solid #999999;background:${cellBgByText(val)};">${esc(val)}</td>`;
          }).join('')}
        </tr>`).join('')}
      </table>
      ${pageBreak}
      ${docHdr(icn.eventName, ed, loc)}
      <p style="font-size:11.5pt;line-height:1.55;">${esc(icn.openingLetter).replace(/\n/g, '<br>')}</p>
      ${pageBreak}
      ${docHdr(icn.eventName, ed, loc)}
      <p style="font-size:10.5pt;line-height:1.45;">${esc(icn.infoIcn).replace(/\n/g, '<br>')}</p>
      ${pageBreak}
      ${docHdr(icn.eventName, ed, loc)}
      <p style="font-size:10.5pt;line-height:1.45;">${esc(icn.infoSpirit).replace(/\n/g, '<br>')}</p>
      ${pageBreak}
      ${docHdr(icn.eventName, ed, loc)}
      <h2 style="color:#092F87;font-size:14pt;">Ateliere de Lucru</h2>
      <ul>${AREAS.map(a => `<li style="margin:3pt 0;"><strong>${esc(a.label)}:</strong> ${getAreaWorkshops(a.code).length} ateliere programate.</li>`).join('')}</ul>
      ${areaHtml}
    </body></html>`;
  }

  // ---------------- SETUP MODAL (AUTO-CREATES GOOGLE DOC + BN TASK IN MANAGEMENT) ----------------
  function openNewDocSetup() {
    const modal = document.getElementById('formModal');
    modal.querySelector('.modal-dialog')?.classList.remove('pm-task-dialog');
    const form = document.getElementById('formModalBody');
    document.getElementById('formModalTitle').textContent = 'Creează Document Live (Google Docs)';
    form.innerHTML = `
      <p class="muted small" style="margin-bottom:10px;">Creează automat un <strong>Google Doc colaborativ</strong> (formatat exact cu <em>EB Garamond / Times New Roman</em> și tabele cu borduri) și un task general în <strong>Management</strong> pentru tot Biroul Național.</p>
      <label class="field"><span>Template</span>
        <select id="dsSetupTpl">
          <option value="icn">Materiale de Lucru (ICN — toate cele 11 arii)</option>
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
            title, edition,
            location: tpl === 'icn' ? metaVal : '',
            term: tpl === 'report' ? metaVal : '',
            deadline
          });
          gdoc = await window.ELSA_API.createGoogleDocFromHtml(cfg, title, html);
          docState.liveDocs.unshift({ id: gdoc.id, title: gdoc.name, url: gdoc.url, tpl, deadline, createdAt: new Date().toISOString() });
          save();
          window.ELSA_API.saveGeneratedDocsToDrive(cfg, docState.liveDocs).catch(() => {});
        } catch (err) {
          toast(`Google Doc: ${err.message}`, 'warn');
        }
      } else {
        toast('Conectează-te cu Google pentru a genera Google Doc colaborativ live.', 'warn');
      }

      if (window.ELSA_PM?.addTask) {
        window.ELSA_PM.addTask({
          title: `[Document] ${title}`,
          desc: gdoc ? 'Document colaborativ creat automat pentru tot Biroul Național.' : 'Completare document colaborativ BN.',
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
        toast(`Google Doc creat + task adăugat în Management (${deadline})!`, 'success');
      } else {
        viewMode = 'structured';
      }
      openStudio();
    };
    modal.classList.remove('is-hidden');
  }

  // ---------------- SIDEBAR ----------------
  function renderSidebar(side) {
    const isIcn = docState.activeTpl === 'icn';
    const icnPages = [
      { key: 'cover', label: '1. Copertă eveniment' },
      { key: 'general-schedule', label: '2. Program general' },
      { key: 'letter', label: '3. Scrisoare deschidere' },
      { key: 'info-icn', label: '4. Ce este ICN?' },
      { key: 'info-spirit', label: '5. ELSA Spirit & Rules' },
      { key: 'areas-list', label: '6. Lista atelierelor (11)' },
      { key: 'area-cover', label: '7. Copertă arie' },
      { key: 'area-schedule', label: '8. Program arie' },
      { key: 'area-letter', label: '9. Scrisoare arie' },
      { key: 'breakdown', label: '10. Breakdown ateliere' }
    ];

    side.innerHTML = `
      <div class="sidebar-intro">
        <h2>Document Studio</h2>
        <p class="muted small">Toate cele 11 arii pregătite · EB Garamond · Export Docs &amp; PDF.</p>
      </div>

      <div class="tool-group">
        <div class="group-label">Mod lucru</div>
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
        <div class="group-label">Template</div>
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

      <div class="sidebar-footer" style="display:flex;flex-direction:column;gap:6px;">
        <button class="btn-primary btn-full btn-sm" id="dsNewLiveDocBtn" type="button">+ Google Doc nou (Live)</button>
        <button class="btn-secondary btn-full btn-sm" id="dsOpenPrintTab" type="button">Print / PDF ↗</button>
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
    side.querySelectorAll('[data-ds-tpl]').forEach(b => b.addEventListener('click', () => { docState.activeTpl = b.dataset.dsTpl; save(); renderAll(); }));
    side.querySelector('#dsEdition')?.addEventListener('input', e => { docState.icn.edition = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsLocation')?.addEventListener('input', e => { docState.icn.location = e.target.value; save(); renderCanvas(); });
    side.querySelectorAll('[data-ds-page]').forEach(b => b.addEventListener('click', () => {
      docState.activeIcnPage = b.dataset.dsPage;
      viewMode = 'structured';
      save();
      renderAll();
    }));
    side.querySelector('#dsRepEd')?.addEventListener('input', e => { docState.report.edition = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsRepTerm')?.addEventListener('input', e => { docState.report.term = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsOpenPrintTab')?.addEventListener('click', openPrintPreviewTab);
    side.querySelector('#dsExitBtn')?.addEventListener('click', () => window.exitElsaDocStudio?.());
  }

  // ---------------- TOP 11-AREA JUMP BAR (REPLACES SITE URL BAR!) ----------------
  function renderTopAreaBarHtml() {
    if (docState.activeTpl === 'report') {
      return `
        <div class="ds-area-strip">
          <div class="ds-area-pills">
            <button class="route-pill is-active" data-ds-rep-jump="general" type="button">Generale</button>
            ${AREAS.map(a => `<button class="route-pill" data-ds-rep-jump="${a.code}" type="button">${a.code}</button>`).join('')}
          </div>
          <div class="ds-strip-actions">
            ${activeLiveDocUrl() ? `<a class="btn-secondary btn-sm" href="${esc(activeLiveDocUrl())}" target="_blank" rel="noopener" style="text-decoration:none;">Google Doc ↗</a>` : ''}
          </div>
        </div>`;
    }
    return `
      <div class="ds-area-strip">
        <div class="ds-area-pills" title="Sari instant la oricare din cele 11 arii">
          ${AREAS.map(a => {
            const count = getAreaWorkshops(a.code).length;
            const active = docState.activeArea === a.code;
            return `<button class="route-pill ${active ? 'is-active' : ''}" data-ds-jump-area="${a.code}" type="button">${a.code}${count ? ` <span class="ds-pill-cnt">${count}</span>` : ''}</button>`;
          }).join('')}
        </div>
        <div class="ds-strip-actions">
          <span class="ds-font-tag">EB Garamond</span>
          ${activeLiveDocUrl() ? `<a class="btn-secondary btn-sm" href="${esc(activeLiveDocUrl())}" target="_blank" rel="noopener" style="text-decoration:none;">Google Doc ↗</a>` : ''}
        </div>
      </div>`;
  }

  function activeLiveDocUrl() {
    const doc = docState.liveDocs.find(d => d.id === activeLiveDocId) || docState.liveDocs[0];
    return doc?.url || '';
  }

  function bindTopAreaBar(canvas) {
    canvas.querySelectorAll('[data-ds-jump-area]').forEach(btn => btn.addEventListener('click', () => {
      docState.activeArea = btn.dataset.dsJumpArea;
      viewMode = 'structured';
      if (!['area-cover', 'area-schedule', 'area-letter', 'breakdown'].includes(docState.activeIcnPage)) {
        docState.activeIcnPage = 'breakdown';
      }
      save();
      renderAll();
    }));
    canvas.querySelectorAll('[data-ds-rep-jump]').forEach(btn => btn.addEventListener('click', () => {
      const target = document.getElementById('ds-rep-sec-' + btn.dataset.dsRepJump);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  }

  // ---------------- CANVAS ----------------
  function renderCanvas() {
    const canvas = document.getElementById('docStudioCanvas');
    if (!canvas) return;
    const topBar = renderTopAreaBarHtml();

    if (viewMode === 'gdoc') {
      const doc = docState.liveDocs.find(d => d.id === activeLiveDocId) || docState.liveDocs[0];
      if (!doc) {
        canvas.innerHTML = `${topBar}<div class="ds-paper" style="text-align:center;padding:48px 24px;">
          <h2 class="ds-sec-title">Niciun Google Doc live creat încă</h2>
          <p class="ds-note">Apasă <strong>+ Google Doc nou (Live)</strong> pentru a genera un document colaborativ formatat exact cu <em>EB Garamond / Times New Roman</em> și tabele cu borduri.</p>
          <button class="btn-primary btn-sm" id="dsEmptyNewDoc" type="button">+ Google Doc nou (Live)</button>
        </div>`;
        bindTopAreaBar(canvas);
        canvas.querySelector('#dsEmptyNewDoc')?.addEventListener('click', openNewDocSetup);
        return;
      }
      canvas.innerHTML = `
        ${topBar}
        <div class="ds-toolbar-top">
          <div>
            <strong>${esc(doc.title)}</strong>
            <small class="muted" style="display:block;">Colaborativ live în Google Docs · Deadline BN: <strong>${esc(doc.deadline || '—')}</strong></small>
          </div>
          <a class="btn-primary btn-sm" href="${esc(doc.url)}" target="_blank" rel="noopener" style="text-decoration:none;">Deschide ecran complet ↗</a>
        </div>
        <iframe class="ds-gdoc-iframe" src="${esc(doc.url)}" title="${esc(doc.title)}" allow="clipboard-read; clipboard-write"></iframe>
      `;
      bindTopAreaBar(canvas);
      return;
    }

    if (docState.activeTpl === 'report') {
      renderReportCanvas(canvas, topBar);
      return;
    }

    const pg = docState.activeIcnPage;
    const areaObj = AREAS.find(a => a.code === docState.activeArea) || AREAS[0];

    if (pg === 'cover') {
      canvas.innerHTML = `${topBar}
        <div class="ds-paper ds-cover-paper">
          ${docState.icn.coverUrl ? `<img class="ds-cover-img" src="${esc(docState.icn.coverUrl)}" alt="Copertă" />` : '<div class="ds-cover-placeholder">Adaugă imagine de copertă sau folosește antetul implicit</div>'}
          <input class="ds-inline-h1" id="dsCovName" value="${esc(docState.icn.eventName)}" />
          <div class="ds-inline-sub">Ediția ${esc(docState.icn.edition)} · ${esc(docState.icn.location)}</div>
          <label class="field" style="max-width:420px;margin:16px auto 0;text-align:left;">
            <span>URL imagine copertă (opțional)</span>
            <input type="url" id="dsCovUrl" value="${esc(docState.icn.coverUrl)}" placeholder="https://..." />
          </label>
        </div>`;
      bindTopAreaBar(canvas);
      canvas.querySelector('#dsCovName').addEventListener('input', e => { docState.icn.eventName = e.target.value; save(); });
      canvas.querySelector('#dsCovUrl').addEventListener('change', e => { docState.icn.coverUrl = e.target.value; save(); renderCanvas(); });
      return;
    }

    if (pg === 'general-schedule') {
      canvas.innerHTML = `${topBar}
        <div class="ds-paper">
          ${icnHeaderHtml()}
          <h2 class="ds-sec-title" style="text-align:center;">PROGRAM GENERAL</h2>
          <table class="ds-sched-table">
            <thead><tr><th>Ora</th>${docState.icn.days.map(d => `<th>${esc(d)}</th>`).join('')}</tr></thead>
            <tbody>
              ${docState.icn.generalSlots.map((row, ri) => `
                <tr>
                  <td><input class="ds-cell-inp" style="font-weight:700;" data-gs-time="${ri}" value="${esc(row.time)}" /></td>
                  ${docState.icn.days.map((_, ci) => {
                    const val = row.cells[ci] || '';
                    return `<td style="background:${cellBgByText(val)}"><input class="ds-cell-inp" data-gs-cell="${ri}-${ci}" value="${esc(val)}" /></td>`;
                  }).join('')}
                </tr>`).join('')}
            </tbody>
          </table>
          <button class="btn-secondary btn-sm" id="dsAddGenSlot" type="button" style="margin-top:10px;">+ Adaugă interval orar</button>
        </div>`;
      bindTopAreaBar(canvas);
      canvas.querySelectorAll('[data-gs-time]').forEach(i => i.addEventListener('input', () => { docState.icn.generalSlots[Number(i.dataset.gsTime)].time = i.value; save(); }));
      canvas.querySelectorAll('[data-gs-cell]').forEach(i => i.addEventListener('change', () => {
        const [r, c] = i.dataset.gsCell.split('-').map(Number);
        docState.icn.generalSlots[r].cells[c] = i.value;
        save();
        renderCanvas();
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
        'info-icn': { title: 'Informații despre ICN & Ateliere', field: 'infoIcn' },
        'info-spirit': { title: 'ELSA Spirit, Officers, Newbies & Finger Rules', field: 'infoSpirit' }
      }[pg];
      canvas.innerHTML = `${topBar}
        <div class="ds-paper">
          ${icnHeaderHtml()}
          <h2 class="ds-sec-title">${cfg.title}</h2>
          <textarea class="ds-letter-area" id="dsTextBlock" style="min-height:360px;">${esc(docState.icn[cfg.field])}</textarea>
        </div>`;
      bindTopAreaBar(canvas);
      canvas.querySelector('#dsTextBlock').addEventListener('input', e => { docState.icn[cfg.field] = e.target.value; save(); });
      return;
    }

    if (pg === 'areas-list') {
      canvas.innerHTML = `${topBar}
        <div class="ds-paper">
          ${icnHeaderHtml()}
          <h2 class="ds-sec-title">Ateliere de Lucru (toate cele 11 arii)</h2>
          <p class="ds-note">Dă click pe orice arie pentru a deschide instant programul și breakdown-ul ei.</p>
          <ul class="ds-areas-ul">
            ${AREAS.map(a => `<li><a href="#" data-ds-list-jump="${a.code}" style="color:#092F87;font-weight:700;text-decoration:none;">${esc(a.label)}</a> — ${getAreaWorkshops(a.code).length} ateliere programate.</li>`).join('')}
          </ul>
        </div>`;
      bindTopAreaBar(canvas);
      canvas.querySelectorAll('[data-ds-list-jump]').forEach(l => l.addEventListener('click', e => {
        e.preventDefault();
        docState.activeArea = l.dataset.dsListJump;
        docState.activeIcnPage = 'breakdown';
        save();
        renderAll();
      }));
      return;
    }

    if (pg === 'area-cover') {
      const cov = docState.icn.areaCovers[areaObj.code] || '';
      canvas.innerHTML = `${topBar}
        <div class="ds-paper ds-cover-paper">
          ${icnHeaderHtml()}
          ${cov ? `<img class="ds-cover-img" src="${esc(cov)}" alt="${esc(areaObj.label)}" />` : '<div class="ds-cover-placeholder">Copertă arie</div>'}
          <h2 class="ds-sec-title" style="margin-top:16px;">${esc(areaObj.label)}</h2>
          <label class="field" style="max-width:420px;margin:12px auto 0;text-align:left;">
            <span>URL imagine copertă arie</span>
            <input type="url" id="dsAreaCovUrl" value="${esc(cov)}" placeholder="https://..." />
          </label>
        </div>`;
      bindTopAreaBar(canvas);
      canvas.querySelector('#dsAreaCovUrl').addEventListener('change', e => { docState.icn.areaCovers[areaObj.code] = e.target.value; save(); renderCanvas(); });
      return;
    }

    if (pg === 'area-letter') {
      canvas.innerHTML = `${topBar}
        <div class="ds-paper">
          ${icnHeaderHtml()}
          <h2 class="ds-sec-title">Scrisoare — ${esc(areaObj.label)}</h2>
          <textarea class="ds-letter-area" id="dsAreaLetter">${esc(docState.icn.areaLetters[areaObj.code] || '')}</textarea>
        </div>`;
      bindTopAreaBar(canvas);
      canvas.querySelector('#dsAreaLetter').addEventListener('input', e => { docState.icn.areaLetters[areaObj.code] = e.target.value; save(); });
      return;
    }

    if (pg === 'area-schedule') {
      const list = getAreaWorkshops(areaObj.code);
      canvas.innerHTML = `${topBar}
        <div class="ds-paper">
          ${icnHeaderHtml()}
          <div class="ds-head-bar">
            <h2 class="ds-sec-title" style="margin:0;">PROGRAM ${esc(areaObj.code)}</h2>
            <button class="btn-primary btn-sm" id="dsAddWsQuick" type="button">+ Adaugă atelier</button>
          </div>
          <p class="ds-note">Orice modificare aici se actualizează <strong>instant</strong> în paginile de breakdown și în toate ariile <em>joint</em>.</p>
          <table class="ds-sched-table">
            <thead><tr><th>Zi</th><th>Ora</th><th>Atelier</th><th>Joint cu</th></tr></thead>
            <tbody>
              ${list.map(w => `
                <tr>
                  <td><select class="ds-cell-inp" data-ws-day="${w.id}">${docState.icn.days.map(d => `<option value="${esc(d)}" ${w.day === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select></td>
                  <td><input class="ds-cell-inp" data-ws-time="${w.id}" value="${esc(w.time)}" /></td>
                  <td style="background:#B3C8F9;"><input class="ds-cell-inp" style="font-weight:700;" data-ws-title="${w.id}" value="${esc(w.title)}" /></td>
                  <td style="font-size:11.5px;color:#334155;">${esc((w.jointAreas || []).join(', ') || '—')}</td>
                </tr>`).join('') || '<tr><td colspan="4" style="text-align:center;color:#64748b;padding:14px;">Niciun atelier încă pentru această arie.</td></tr>'}
            </tbody>
          </table>
        </div>`;
      bindTopAreaBar(canvas);
      bindWorkshopInlineInputs(canvas);
      canvas.querySelector('#dsAddWsQuick').addEventListener('click', () => addWorkshop(areaObj.code));
      return;
    }

    // 10. Breakdown ateliere (EXACT PPTX style: EB Garamond, #092F87 rule, max 2/page, new day => new page!)
    const wsList = getAreaWorkshops(areaObj.code);
    const pages = paginateWorkshops(wsList);

    canvas.innerHTML = `
      ${topBar}
      <div class="ds-toolbar-top">
        <div>
          <strong>${esc(areaObj.label)} — Breakdown ateliere (${wsList.length})</strong>
          <small class="muted" style="display:block;">Max 2/pagină · Zi nouă = pagină nouă · Font nativ <em>EB Garamond</em> · Sincronizat cu Program ${esc(areaObj.code)} &amp; Joint.</small>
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
            </div>`).join('')}
        </div>`).join('') || `<div class="ds-paper"><p class="ds-note" style="text-align:center;margin:20px 0;">Niciun atelier încă pentru <strong>${esc(areaObj.label)}</strong>. Apasă <strong>+ Atelier nou</strong>.</p></div>`}
    `;

    bindTopAreaBar(canvas);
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
      renderAll();
      toast(el.checked ? `Sincronizat automat și în aria ${area}!` : `Scos din aria ${area}.`, 'success');
    }));
  }

  function renderReportCanvas(canvas, topBar) {
    const r = docState.report;
    canvas.innerHTML = `${topBar}
      <div class="ds-paper" id="ds-rep-sec-general">
        <div class="ds-a4-head"><div>${esc(r.title)} ${esc(r.edition)}</div><div>MANDAT ${esc(r.term)}</div></div>
        <h2 class="ds-sec-title">Generale</h2>
        <textarea class="ds-letter-area" id="dsRepGeneral">${esc(r.generalItems.join('\n'))}</textarea>
      </div>
      ${r.sections.map((sec, idx) => `
        <div class="ds-paper" id="ds-rep-sec-${sec.code}" style="margin-top:4px;">
          <div class="ds-rep-head">
            <input class="ds-rep-name" data-rep-name="${idx}" value="${esc(sec.name)}" placeholder="Nume Prenume" />
            <div class="ds-rep-role">${esc(sec.role)}</div>
          </div>
          <textarea class="ds-letter-area" style="min-height:140px;" data-rep-items="${idx}" placeholder="Completează activitățile mandatului (câte un punct pe linie)...">${esc((sec.items || []).join('\n'))}</textarea>
        </div>`).join('')}`;
    bindTopAreaBar(canvas);
    canvas.querySelector('#dsRepGeneral').addEventListener('input', e => { r.generalItems = e.target.value.split('\n'); save(); });
    canvas.querySelectorAll('[data-rep-name]').forEach(i => i.addEventListener('input', () => { r.sections[Number(i.dataset.repName)].name = i.value; save(); }));
    canvas.querySelectorAll('[data-rep-items]').forEach(i => i.addEventListener('input', () => { r.sections[Number(i.dataset.repItems)].items = i.value.split('\n'); save(); }));
  }

  function openPrintPreviewTab() {
    const win = window.open('', '_blank');
    if (!win) return toast('Permite ferestrele pop-up pentru a deschide documentul.', 'warn');
    win.document.write(buildFullDocumentHtml(docState.activeTpl, { title: 'ELSA Studio Document' }));
    win.document.close();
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
