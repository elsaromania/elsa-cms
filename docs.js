/* ELSA Studio — Document Studio (WBS Fazele 1–4: Seamless Shell, Coperți, Program General, Pagini Text A4 + Semnături) */
(function () {
  const DOCS_KEY = 'elsa_docs_studio_v3';
  const ELSA_LOGO_URL = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiRESU8AEGCcgAtOeDUyCsyXfAATdJ3mAbzPoiAAMyociPPBYNwFPR6KbGjL7PrcDeDPzV4Wxv5N4BfCxJbOx6QAWl2vbEutQGxPFDSQIQO9o0qC8NAzhfaX8dIjlKahmFJH-_7av8I_3ILlM2VGDYCFrloPgHfNbA-ZGxnq0vRZsM65yMqWMe6FJ5lGDZR/s1600/Sigla%20ELSA%20Romania%20Albastra%20RGB%20(1).png';

  // Exact PPTX order (Slides 6–110) with Romanian role phrasing + Slide 6 defaults
  const AREAS = [
    { code: 'BEE', label: 'Președinți (BEE)', role: 'President', roRole: 'Președintele ELSA România', members: 'toți Președinții prezenți', defName: 'Mihai-Bogdan Raicu' },
    { code: 'IM', label: 'Secretari Generali (IM)', role: 'Secretary General', roRole: 'Secretarul General ELSA România', members: 'toți Secretarii Generali prezenți', defName: 'Tania Deak' },
    { code: 'FM', label: 'Trezorieri (FM)', role: 'Treasurer', roRole: 'Trezorierul ELSA România', members: 'toți Trezorierii prezenți', defName: 'Tudor-Ștefan Bujeniță' },
    { code: 'AA', label: 'Activități Academice (AA)', role: 'VP Academic Activities', roRole: 'Vicepreședintele Activități Academice ELSA România', members: 'toți membrii AA prezenți', defName: 'Eduard Șovan' },
    { code: 'S&C', label: 'Seminare și Conferințe (S&C)', role: 'VP Seminars & Conferences', roRole: 'Vicepreședintele Interimar Seminare și Conferințe ELSA România', members: 'toți membrii S&C prezenți', defName: 'Iordan-Iulian Mihalache' },
    { code: 'PD', label: 'Professional Development (PD)', role: 'VP Professional Development', roRole: 'Vicepreședintele Interimar Professional Development ELSA România', members: 'toți membrii PD prezenți', defName: 'Anastasia Grecu' },
    { code: 'MKT', label: 'Marketing (MKT)', role: 'VP Marketing', roRole: 'Vicepreședintele Marketing ELSA România', members: 'toți membrii MKT prezenți', defName: 'Alexandru-Petru Drăguș' },
    { code: 'RU', label: 'Resurse Umane (RU)', role: 'VP Human Resources', roRole: 'Vicepreședintele Resurse Umane ELSA România', members: 'toți membrii RU prezenți', defName: 'Alexia Herman' },
    { code: 'C', label: 'Competitions (C)', role: 'Director for Competitions', roRole: 'Directorul Interimar for Competitions ELSA România', members: 'toți Directorii for Competitions prezenți', defName: 'Eliza-Valentina Munteanu' },
    { code: 'FR', label: 'Fundraising (FR)', role: 'Director for Fundraising', roRole: 'Directorul for Fundraising ELSA România', members: 'toți Directorii for Fundraising prezenți', defName: 'Gabriel-Daniel Manițiu' },
    { code: 'PR', label: 'Public Relations (PR)', role: 'Director for Public Relations', roRole: 'Directorul for Public Relations ELSA România', members: 'toți Directorii for Public Relations prezenți', defName: 'Rareș-Valeriu Pătroi' }
  ];

  // Exact PPTX Slide 3 / 4 / 5 / 6 templates (typo LVIIIII cleaned!)
  function defaultOpeningLetterHtml() {
    return `<p><em>Dragii ELSAci,</em></p>
<p>Scrie aici mesajul de deschidere al Biroului Național pentru participanții acestei Întruniri a Consiliului Național.</p>
<p>Contăm pe implicarea voastră activă pentru ca rețeaua să prospere și vă așteptăm cu deschidere, idei noi și energie!</p>
<p><em>Cu aleasă considerație,</em></p>`;
  }

  function defaultInfoIcnHtml(edition = 'LVIII') {
    return `<h2 class="ds-sec-title" style="margin-bottom:18px;">Ce reprezintă Întrunirea Consiliului Național ELSA România?</h2>
<p class="ds-a4-p" style="margin-bottom:26px;">Întrunirea Consiliului Național (ICN) reprezintă adunarea reprezentanților și membrilor Grupurilor Locale ELSA România și a Biroului Național, ce are loc de două ori pe an, în fiecare semestru al anului universitar. Acest eveniment are ca scop instruirea participanților conform ariei de activitate pe care o coordonează sau în care activează, pentru a contribui la perfecționarea, respectiv la asigurarea unui minim de cunoștințe generale referitoare fiecărei funcții sau arie. Instruirea oferită îmbracă forma atelierelor coordonate de către reprezentantul fiecărei funcții din cadrul Biroului Național, pentru omologii lor de la nivel local. Totodată, ICN oferă cadrul ideal pentru dialogul dintre reprezentanții și membrii Grupurilor Locale și Biroul Național, prin intermediul plenarelor. Astfel, în cadrul Plenarei de Deschidere și al Plenarei de Închidere, Consiliul Național poate lua decizii ce urmează a fi puse în aplicare de către ELSA România.</p>
<h2 class="ds-sec-title" style="margin-top:8px;margin-bottom:18px;">Informații despre Atelierele ICN ${esc(edition)}</h2>
<p class="ds-a4-p" style="margin-bottom:18px;"><strong>Ce este Atelierul de Lucru?</strong> Atelierul de Lucru este cadrul general de transmitere și dezbatere a detaliilor specifice unei arii de activitate. Discuțiile din Atelierul de Lucru sunt menite să permită schimbul de cunoștințe și experiență, cu rolul fixării informațiilor esențiale necesare în desfășurarea activității aferente mandatului.</p>
<p class="ds-a4-p" style="margin-bottom:18px;"><strong>Cine poate participa la un Atelier de Lucru?</strong> La un Atelier de Lucru poate participa orice membru ELSA România, indiferent de funcția ocupată în cadrul Grupului Local, precum și un reprezentant al Biroului Național. De asemenea, la Atelierul de Lucru pot participa invitați din afara ELSA România. Este recomandat ca la Atelierul de Lucru să participe reprezentantul Biroului Național și omologii săi de la nivel local care activează pe aria respectivă, cât și membrii Echipei Naționale în funcție de aria de activitate specifică. În cazul în care un membru al Biroului Local nu poate participa, este încurajat să aibă un delegat.</p>
<p class="ds-a4-p" style="margin-bottom:18px;"><strong>Cine conduce Atelierul de Lucru?</strong> Atelierul de lucru este condus de către un moderator ales în acest sens dintre participanți. De regulă, moderatorul ales este membrul de Birou Național participant la atelier.</p>
<p class="ds-a4-p" style="margin-bottom:18px;"><strong>Cine sunt secretarii Atelierelor de Lucru?</strong> Procesele-verbale scrise din cadrul Atelierelor de Lucru sunt întocmite de secretarii Atelierelor de Lucru, aleși în acest sens dintre participanți. Secretarii Atelierelor vor ține legătura cu Secretarul General ELSA România în vederea redactării proceselor-verbale de la eveniment.</p>
<p class="ds-a4-p" style="margin-bottom:18px;"><strong>Ce este procesul-verbal?</strong> Procesul-verbal reprezintă actul intern întocmit de Secretarul General sau secretarul de ședință în vederea consemnării tuturor discuțiilor din ședința respectivă, menționându-se numele fiecărui participant la discuție.</p>`;
  }

  function defaultInfoSpiritHtml() {
    return `<p class="ds-a4-p" style="margin-bottom:22px;"><strong>Cine este ELSA Spirit?</strong> ELSA Spirit este ales dintre participanții din cadrul unui atelier, acesta având un dublu rol, anume să mențină nivelul ridicat de entuziasm și energie și să îi „sancționeze” pe acei participanți care perturbă buna desfășurare a atelierelor sau nu respectă regulile stabilite anterior. Aceste lucruri sunt făcute prin activități specifice, care pot fi propuse de către Vicepreședintele Resurse Umane ELSA România, alături de membrul specific din Echipa Națională.</p>
<p class="ds-a4-p" style="margin-bottom:22px;"><strong>Ce sunt Atelierele Officers?</strong> În cadrul Atelierelor Officers, membrii ce au fost aleși Secretari de Atelier, respectiv ELSA Spirits, vor fi instruiți de către Secretarul General ELSA România, respectiv de către Vicepreședintele Resurse Umane ELSA România. Scopul acestei instruiri este de a stabili o serie de reguli pe care persoanele alese le vor pune în aplicare în timpul Atelierelor de Lucru. Cele două Ateliere Officers sunt obligatorii pentru Secretarii de Atelier/ELSA Spirits.</p>
<p class="ds-a4-p" style="margin-bottom:22px;"><strong>Ce este Atelierul Newbies?</strong> Acest atelier este susținut de Președintele ELSA România și este dedicat tuturor membrilor care participă pentru prima dată la Întrunirea Consiliului Național, pentru a se familiariza cu programul, cu natura activităților, cu scopul evenimentului și cu structura ELSA România. Obiectivul Atelierului Newbies este acela de a facilita înțelegerea evenimentului național, având în vedere volumul mare de informații transmise.</p>
<h2 class="ds-sec-title" style="margin-top:46px;margin-bottom:24px;padding-left:28px;">Reguli de semnalare prin folosirea degetelor (finger rules)</h2>
<p class="ds-a4-p" style="margin-bottom:18px;"><em><strong>De ce?</strong></em> Pentru a lucra mai eficient în timpul atelierelor și pentru a lua cuvântul într-un mod ordonat.</p>
<div class="ds-finger-rules">
  <p><em><strong>Ridicarea degetului arătător și mijlociu: Idee nouă;</strong></em></p>
  <p><em><strong>Ridicarea degetului arătător: Directă/Replică;</strong></em></p>
  <p><em><strong>Ridicarea a trei degete: Neimportant/ Redundant;</strong></em></p>
  <p><em><strong>Ridicarea degetului mic: Comentariu de natură tehnică;</strong></em></p>
  <p><em><strong>Ridicarea/Coborârea degetului mare: Sunt de acord cu ideea/Nu sunt de acord cu ideea.</strong></em></p>
</div>
<p class="ds-a4-p" style="margin-top:24px;margin-bottom:14px;">Prioritatea gesturilor se acordă în următoarea ordine:</p>
<ol class="ds-a4-ol">
  <li>Ridicarea degetului mic;</li>
  <li>Ridicarea a trei degete;</li>
  <li>Ridicarea degetului arătător;</li>
  <li>Ridicarea degetului arătător și a degetului mijlociu.</li>
</ol>`;
  }

  function readBoardNamesFromCms() {
    const out = {};
    try {
      const board = window.ELSA_API?.loadState?.()?.nationalBoard || [];
      for (const a of AREAS) {
        const hit = board.find(m => (m.role || '').toLowerCase() === a.role.toLowerCase());
        const nm = (hit?.name || '').trim();
        if (nm && nm.toLowerCase() !== 'nume prenume') out[a.code] = nm;
      }
    } catch (_) {}
    return out;
  }

  function defaultAreaNames() {
    const fromCms = readBoardNamesFromCms();
    const map = {};
    AREAS.forEach(a => { map[a.code] = fromCms[a.code] || a.defName; });
    return map;
  }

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

  const RO_MONTHS = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
  const RO_WEEKDAYS_JS = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];

  function buildFourDaysFromIso(isoStr) {
    const m = String(isoStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    const out = [];
    for (let i = 0; i < 4; i++) {
      const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + i);
      out.push(`${RO_WEEKDAYS_JS[dt.getDay()]}, ${dt.getDate()} ${RO_MONTHS[dt.getMonth()]}`);
    }
    return out;
  }

  function inferStartDateIso() {
    if (/^\d{4}-\d{2}-\d{2}$/.test(docState?.icn?.startDate || '')) return docState.icn.startDate;
    const first = String(docState?.icn?.days?.[0] || '');
    const m = first.match(/(\d{1,2})\s+([a-zăâîșț]+)/i);
    if (m) {
      const moIdx = RO_MONTHS.findIndex(x => x.toLowerCase() === m[2].toLowerCase());
      const yrMatch = String(docState?.icn?.term || '').match(/(20\d{2})/);
      const yr = yrMatch ? Number(yrMatch[1]) : new Date().getFullYear();
      if (moIdx >= 0) {
        return `${yr}-${String(moIdx + 1).padStart(2, '0')}-${String(Math.min(31, Number(m[1]))).padStart(2, '0')}`;
      }
    }
    return '2026-11-19';
  }

  // Per-page review / approval workflow (restricted silently to designated accounts)
  const DOC_REVIEWER_EMAILS = new Set([
    'marketing@ro.elsa.org',
    'publicrelations@ro.elsa.org',
    'president@ro.elsa.org'
  ]);

  function isDocReviewer() {
    const email = (window.getElsaActiveUser?.()?.email || '').toLowerCase();
    return DOC_REVIEWER_EMAILS.has(email);
  }

  function getReviewKey(scope, page, tpl = docState.activeTpl) {
    if (tpl === 'report') return 'report:main';
    if (scope === 'GENERAL') return `general:${page}`;
    return `area:${scope}:${page}`;
  }

  function currentReviewKey() {
    return getReviewKey(docState.activeScope, docState.activeIcnPage);
  }

  function getPageReview(key) {
    return docState.icn?.pageReviews?.[key] || null;
  }

  function getAllIcnReviewKeys() {
    const keys = GENERAL_PAGES.map(p => getReviewKey('GENERAL', p.key, 'icn'));
    AREAS.forEach(a => AREA_PAGES.forEach(p => keys.push(getReviewKey(a.code, p.key, 'icn'))));
    return keys;
  }

  function getApprovedPageProgress() {
    if (docState.activeTpl === 'report') {
      const ok = getPageReview('report:main')?.status === 'approved' ? 1 : 0;
      return { done: ok, total: 1 };
    }
    const keys = getAllIcnReviewKeys();
    const done = keys.filter(k => getPageReview(k)?.status === 'approved').length;
    return { done, total: keys.length };
  }

  function isDocumentFullyApproved() {
    const p = getApprovedPageProgress();
    return p.total > 0 && p.done === p.total;
  }

  function isScopeFullyApproved(scope) {
    const list = scope === 'GENERAL' ? GENERAL_PAGES : AREA_PAGES;
    return list.length > 0 && list.every(pg => getPageReview(getReviewKey(scope, pg.key, 'icn'))?.status === 'approved');
  }

  function formatShortStamp(d = new Date()) {
    const pad = n => String(n).padStart(2, '0');
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function buildReviewControlHtml(key = currentReviewKey()) {
    const rev = getPageReview(key);
    const canRev = isDocReviewer();
    const isOk = rev?.status === 'approved';
    const isStale = !isOk && rev?.modifiedAfterReview;
    const allOk = isDocumentFullyApproved();
    const at = esc(rev?.at || '');

    if (canRev) {
      if (isOk) {
        return `<button class="ds-rev-btn is-ok" id="dsToggleReviewBtn" type="button" title="Verificat${at ? ` · ${at}` : ''} — click pentru a anula"><span class="ds-rev-ic">✓</span> ${allOk ? 'Gata de export' : 'Verificat'}</button>`;
      }
      if (isStale) {
        return `<button class="ds-rev-btn is-stale" id="dsToggleReviewBtn" type="button" title="Pagină modificată după verificare — apasă pentru reconfirmare"><span class="ds-rev-ic">↻</span> Re-verifică</button>`;
      }
      return `<button class="ds-rev-btn is-pending" id="dsToggleReviewBtn" type="button" title="Confirmă că această pagină este verificată"><span class="ds-rev-ic">○</span> Verifică</button>`;
    }

    if (allOk) {
      return `<span class="ds-rev-badge is-ok" title="Toate paginile sunt verificate"><span class="ds-rev-ic">✓</span> Gata de export</span>`;
    }
    if (isOk) {
      return `<span class="ds-rev-badge is-ok" title="Pagină verificată${at ? ` · ${at}` : ''}"><span class="ds-rev-ic">✓</span> Verificată</span>`;
    }
    if (isStale) {
      return `<span class="ds-rev-badge is-stale" title="Modificat după verificare — așteaptă reconfirmare"><span class="ds-rev-ic">↻</span> În așteptare</span>`;
    }
    return `<span class="ds-rev-badge is-pending" title="În așteptare verificare"><span class="ds-rev-ic">⏳</span> În așteptare</span>`;
  }

  function buildReviewSidebarNoteHtml(key = currentReviewKey()) {
    if (isDocReviewer()) return '';
    const rev = getPageReview(key);
    const { done, total } = getApprovedPageProgress();
    if (done === total && total > 0) {
      return `<div class="ds-rev-note is-ok"><strong>✓ Gata de export</strong><span>Toate cele ${total} de pagini sunt verificate.</span></div>`;
    }
    if (rev?.status === 'approved') {
      return `<div class="ds-rev-note is-ok"><strong>✓ Pagină verificată</strong><span>Confirmare salvată${rev.at ? ` · ${esc(rev.at)}` : ''} (${done}/${total} pagini).</span></div>`;
    }
    if (rev?.modifiedAfterReview) {
      return `<div class="ds-rev-note is-stale"><strong>↻ Modificat după verificare</strong><span>Modificările noi așteaptă reconfirmare.</span></div>`;
    }
    return `<div class="ds-rev-note is-pending"><strong>⏳ În așteptare verificare</strong><span>Textul așteaptă confirmarea finală (${done}/${total}).</span></div>`;
  }

  function pageRevBadgeChar(key) {
    const rev = getPageReview(key);
    if (rev?.status === 'approved') return `<span class="ds-pg-rev is-ok" title="Pagină verificată${rev.at ? ` · ${esc(rev.at)}` : ''}">✓</span>`;
    if (rev?.modifiedAfterReview) return `<span class="ds-pg-rev is-stale" title="Modificat după verificare">↻</span>`;
    return `<span class="ds-pg-rev is-pending" title="În așteptare verificare"></span>`;
  }

  function updateReviewUiInline() {
    const slot = document.getElementById('dsPageReviewSlot');
    if (slot) {
      slot.innerHTML = buildReviewControlHtml();
      bindReviewToggle(document.getElementById('docStudioCanvas'));
    }
    const note = document.getElementById('dsSidebarReviewNote');
    if (note) {
      const html = buildReviewSidebarNoteHtml();
      note.innerHTML = html;
      note.classList.toggle('is-hidden', !html);
    }
    document.querySelectorAll('#docsSidebar [data-ds-page]').forEach(btn => {
      const pgKey = btn.dataset.dsPage;
      const old = btn.querySelector('.ds-pg-rev');
      const html = pageRevBadgeChar(getReviewKey(docState.activeScope, pgKey));
      if (old) old.outerHTML = html;
    });
    const canvas = document.getElementById('docStudioCanvas');
    if (canvas) refreshAreaPillCounts(canvas);
  }

  function activeDocTitle() {
    return docState.activeTpl === 'report'
      ? `Activity Report ICN ${docState.report.edition} (${docState.report.term})`
      : `Materiale ICN ${docState.icn.edition} — ${docState.icn.location}`;
  }

  function activeDocProofKey() {
    return `doc-proof:${docState.activeTpl}:${docState.activeTpl === 'report' ? docState.report.edition : docState.icn.edition}`;
  }

  function markReviewKeysStale(keys) {
    if (!keys?.length || isDocReviewer() || docState.activeTpl !== 'icn') return;
    if (!docState.icn.pageReviews) docState.icn.pageReviews = {};
    const now = Date.now();
    let changed = false;
    keys.forEach(k => {
      const prev = docState.icn.pageReviews[k];
      if (prev && prev.status === 'approved') {
        docState.icn.pageReviews[k] = {
          status: 'pending',
          modifiedAfterReview: true,
          byName: '',
          byRole: '',
          byEmail: '',
          at: formatShortStamp()
        };
        ensureSyncMeta();
        docState.icn.fieldTs[`pageReviews:${k}`] = now;
        changed = true;
      }
    });
    if (changed) {
      updateReviewUiInline();
      window.ELSA_PM?.setTaskDoneByDedupeKey?.(activeDocProofKey(), false);
    }
  }

  function markFieldKeyStale(fieldKey) {
    if (!fieldKey || fieldKey.startsWith('pageReviews:')) return;
    if (fieldKey.startsWith('covers:')) return markReviewKeysStale(['general:covers']);
    if (fieldKey === 'scheduleBlocks' || fieldKey === 'colorScheme' || fieldKey === 'days') return markReviewKeysStale(['general:general-schedule']);
    if (fieldKey === 'openingLetterHtml' || fieldKey === 'openingSignName' || fieldKey === 'openingSignRole' || fieldKey === 'signatures:main') return markReviewKeysStale(['general:letter']);
    if (fieldKey === 'infoIcnHtml') return markReviewKeysStale(['general:info-icn']);
    if (fieldKey === 'infoSpiritHtml') return markReviewKeysStale(['general:info-spirit']);
    if (fieldKey.startsWith('areaNames:')) {
      const code = fieldKey.split(':')[1];
      return markReviewKeysStale(['general:areas-list', ...(code ? [`area:${code}:area-letter`] : [])]);
    }
    if (fieldKey.startsWith('areaLettersHtml:') || fieldKey.startsWith('areaSignRoles:') || fieldKey.startsWith('signatures:')) {
      const code = fieldKey.split(':')[1];
      if (code) return markReviewKeysStale([`area:${code}:area-letter`]);
    }
    if (fieldKey.startsWith('areaSplits:')) {
      const code = fieldKey.split(':')[1];
      if (code) return markReviewKeysStale([`area:${code}:area-schedule`]);
    }
  }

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
        startDate: '2026-11-19',
        days: ['Joi, 19 noiembrie', 'Vineri, 20 noiembrie', 'Sâmbătă, 21 noiembrie', 'Duminică, 22 noiembrie'],
        colorScheme: { ...DEFAULT_COLOR_SCHEME },
        covers,
        signatures,
        scheduleBlocks: defaultScheduleBlocks(),
        generalSlots: [],
        openingLetter: 'Dragii ELSAci,\n\n[Scrie aici scrisoarea de deschidere]\n\nCu drag,',
        openingLetterHtml: defaultOpeningLetterHtml(),
        openingSignName: 'Biroul Național 2026/2027',
        openingSignRole: 'Biroul Național ELSA România 2026/2027',
        infoIcnHtml: defaultInfoIcnHtml('LVIII'),
        infoSpiritHtml: defaultInfoSpiritHtml(),
        areaLetters,
        areaLettersHtml: {},
        areaSignRoles: {},
        areaNames: defaultAreaNames(),
        pageReviews: {},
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
        // Faza 4 seamless migration to rich editable PPTX A4 HTML + signatures + real Board names
        if (!raw.icn.signatures) raw.icn.signatures = { main: '' };
        if (!raw.icn.openingLetterHtml) raw.icn.openingLetterHtml = defaultOpeningLetterHtml();
        if (!raw.icn.openingSignName) raw.icn.openingSignName = `Biroul Național ${raw.icn.term || '2026/2027'}`;
        if (!raw.icn.openingSignRole) raw.icn.openingSignRole = `Biroul Național ELSA România ${raw.icn.term || '2026/2027'}`;
        if (!raw.icn.infoIcnHtml || !raw.icn.infoIcnHtml.includes('margin-bottom:26px')) {
          raw.icn.infoIcnHtml = defaultInfoIcnHtml(raw.icn.edition || 'LVIII');
        }
        if (!raw.icn.infoSpiritHtml || raw.icn.infoSpiritHtml.includes('<li><strong>Ridicarea degetului')) {
          raw.icn.infoSpiritHtml = defaultInfoSpiritHtml();
        }
        if (!raw.icn.areaNames || !Object.keys(raw.icn.areaNames).length) {
          raw.icn.areaNames = defaultAreaNames();
        }
        if (!raw.icn.areaLettersHtml) raw.icn.areaLettersHtml = {};
        if (!raw.icn.areaSignRoles) raw.icn.areaSignRoles = {};
        if (!raw.icn.areaSplits) raw.icn.areaSplits = {};
        if (!raw.icn.pageReviews || typeof raw.icn.pageReviews !== 'object') raw.icn.pageReviews = {};
        if (!Array.isArray(raw.icn.jointRequests)) raw.icn.jointRequests = [];
        if (!Array.isArray(raw.icn.workshops)) raw.icn.workshops = [];
        return raw;
      }
    } catch (_) {}
    return defaultState();
  }

  // ---------------- FAZA 6: MULTI-DEVICE DRIVE SYNC, PRESENCE, PDF & GOOGLE DOCS EXPORT ----------------
  let syncStatus = { mode: 'local', label: 'Mod local (conectează Google)', lastModTime: '', busy: false, pendingPull: false };
  let driveDirty = false;
  let onlinePeers = [];
  let drivePushTimer = 0;
  let drivePollTimer = 0;
  let presenceTimer = 0;
  let syncStarted = false;

  function ensureSyncMeta() {
    if (!docState.icn.fieldTs || typeof docState.icn.fieldTs !== 'object') docState.icn.fieldTs = {};
    if (!docState.icn.deletedWsIds || typeof docState.icn.deletedWsIds !== 'object') docState.icn.deletedWsIds = {};
    if (!docState.icn.resolvedReqIds || typeof docState.icn.resolvedReqIds !== 'object') docState.icn.resolvedReqIds = {};
  }

  function touchField(key) {
    ensureSyncMeta();
    docState.icn.fieldTs[key] = Date.now();
    markFieldKeyStale(key);
  }

  function touchWorkshop(w) {
    if (!w) return;
    w.updatedAt = Date.now();
    const areas = [w.ownerArea, ...(w.jointAreas || [])].filter(Boolean);
    const keys = [];
    areas.forEach(code => { keys.push(`area:${code}:area-schedule`, `area:${code}:breakdown`); });
    markReviewKeysStale(keys);
  }

  function buildSyncPayload() {
    ensureSyncMeta();
    const clean = JSON.parse(JSON.stringify(docState.icn));
    // Never bloat shared Drive JSON with giant inline base64 strings (>180KB)
    ['covers', 'signatures'].forEach(mapKey => {
      if (!clean[mapKey]) return;
      Object.keys(clean[mapKey]).forEach(k => {
        const v = clean[mapKey][k];
        if (typeof v === 'string' && v.startsWith('data:') && v.length > 180000) {
          delete clean[mapKey][k];
        }
      });
    });
    clean.updatedAt = Date.now();
    clean.updatedBy = window.getElsaActiveUser?.()?.email || '';
    return clean;
  }

  function mergeRemoteDocIcn(remote) {
    if (!remote || typeof remote !== 'object') return false;
    ensureSyncMeta();
    const rTs = remote.fieldTs || {};
    const lTs = docState.icn.fieldTs;
    let changed = false;

    const scalarKeys = ['eventName', 'edition', 'location', 'term', 'startDate', 'days', 'colorScheme', 'scheduleBlocks', 'openingLetterHtml', 'openingSignName', 'openingSignRole', 'infoIcnHtml', 'infoSpiritHtml'];
    scalarKeys.forEach(k => {
      if (remote[k] === undefined) return;
      const rt = Number(rTs[k] || 0);
      const lt = Number(lTs[k] || 0);
      if (rt > lt) {
        docState.icn[k] = remote[k];
        lTs[k] = rt;
        changed = true;
      }
    });

    ['covers', 'signatures', 'areaLettersHtml', 'areaSignRoles', 'areaNames', 'areaSplits', 'pageReviews'].forEach(mapKey => {
      if (!remote[mapKey] || typeof remote[mapKey] !== 'object') return;
      if (!docState.icn[mapKey]) docState.icn[mapKey] = {};
      Object.keys(remote[mapKey]).forEach(subKey => {
        const fKey = `${mapKey}:${subKey}`;
        const rt = Number(rTs[fKey] || 0);
        const lt = Number(lTs[fKey] || 0);
        if (rt > lt) {
          docState.icn[mapKey][subKey] = remote[mapKey][subKey];
          lTs[fKey] = rt;
          changed = true;
        }
      });
    });

    // Merge tombstones for deleted workshops & resolved Joint requests
    const cutoff = Date.now() - 30 * 86400000;
    const delWs = Object.assign({}, remote.deletedWsIds || {}, docState.icn.deletedWsIds || {});
    Object.keys(delWs).forEach(id => { if (Number(delWs[id]) < cutoff) delete delWs[id]; });
    docState.icn.deletedWsIds = delWs;

    const resReqs = Object.assign({}, remote.resolvedReqIds || {}, docState.icn.resolvedReqIds || {});
    Object.keys(resReqs).forEach(id => { if (Number(resReqs[id]) < cutoff) delete resReqs[id]; });
    docState.icn.resolvedReqIds = resReqs;

    // Per-workshop ID merge (newest updatedAt wins, never resurrects deleted!)
    const wsMap = new Map();
    (docState.icn.workshops || []).forEach(w => {
      if (!delWs[w.id]) wsMap.set(w.id, w);
      else changed = true;
    });
    (remote.workshops || []).forEach(rw => {
      if (!rw?.id || delWs[rw.id]) return;
      const lw = wsMap.get(rw.id);
      if (!lw || Number(rw.updatedAt || 0) > Number(lw.updatedAt || 0)) {
        wsMap.set(rw.id, rw);
        changed = true;
      }
    });
    docState.icn.workshops = Array.from(wsMap.values());

    // Per-request ID merge (honors resolved tombstones)
    const reqMap = new Map();
    (docState.icn.jointRequests || []).forEach(r => {
      if (!resReqs[r.id]) reqMap.set(r.id, r);
      else changed = true;
    });
    (remote.jointRequests || []).forEach(rr => {
      if (!rr?.id || resReqs[rr.id]) return;
      if (!reqMap.has(rr.id)) {
        reqMap.set(rr.id, rr);
        changed = true;
      }
    });
    docState.icn.jointRequests = Array.from(reqMap.values());

    return changed;
  }

  function updateSyncStripDom() {
    const el = document.getElementById('dsSyncStatusWrap');
    if (!el) return;
    const dotCls = syncStatus.busy ? 'is-busy' : (syncStatus.mode === 'drive' ? 'is-ok' : 'is-off');
    const peersHtml = onlinePeers.length
      ? `<div class="ds-peers-line"><span class="ds-peer-dot"></span>Online: ${esc(onlinePeers.map(p => `${p.area === 'GENERAL' ? 'Gen' : p.area} (${p.name})`).join(', '))}</div>`
      : '';
    el.innerHTML = `
      <div class="ds-sync-row">
        <span class="ds-sync-ind ${dotCls}" title="${esc(syncStatus.label)}"><i></i><span>${esc(syncStatus.label)}</span></span>
        <button class="ds-sync-btn" id="dsManualSyncBtn" type="button" title="Sincronizează acum cu echipa (Google Drive)">↻</button>
      </div>
      ${peersHtml}`;
    el.querySelector('#dsManualSyncBtn')?.addEventListener('click', () => syncWithDriveNow(true));
  }

  function isUserActivelyEditingText() {
    const ae = document.activeElement;
    if (!ae) return false;
    const canvas = document.getElementById('docStudioCanvas');
    if (!canvas || !canvas.contains(ae)) return false;
    return ae.isContentEditable || ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA';
  }

  function fmtNowTime() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  async function syncWithDriveNow(manual = false) {
    if (!window.ELSA_API?.accessToken) {
      syncStatus = { ...syncStatus, mode: 'local', label: 'Mod local (conectează Google)', busy: false };
      updateSyncStripDom();
      if (manual) toast('Conectează-te cu Google pentru sincronizare între dispozitive.', 'info');
      return;
    }
    if (syncStatus.busy) return;
    syncStatus.busy = true;
    syncStatus.label = 'Se sincronizează...';
    updateSyncStripDom();
    try {
      const cfg = window.ELSA_API.loadConfig();
      const remoteObj = await window.ELSA_API.loadDocStudioFromDrive(cfg);
      let wroteInitial = false;
      if (remoteObj?.data) {
        const changed = mergeRemoteDocIcn(remoteObj.data);
        syncStatus.lastModTime = remoteObj.modifiedTime || '';
        localStorage.setItem(DOCS_KEY, JSON.stringify(docState));
        if (changed) {
          if (isUserActivelyEditingText() && !manual) {
            syncStatus.pendingPull = true;
          } else {
            renderAll();
          }
        }
      } else {
        wroteInitial = true;
      }
      // Write back to Drive ONLY on real local edits, initial file creation, or manual Sync button
      if (driveDirty || wroteInitial || manual) {
        const saved = await window.ELSA_API.saveDocStudioToDrive(cfg, buildSyncPayload());
        driveDirty = false;
        syncStatus.lastModTime = saved?.modifiedTime || syncStatus.lastModTime;
        syncStatus.label = `Salvat Drive · ${fmtNowTime()}`;
        if (manual) toast('Sincronizat cu întreaga echipă (Google Drive)!', 'success');
      } else {
        syncStatus.label = `Sincronizat Drive · ${fmtNowTime()}`;
      }
      syncStatus.mode = 'drive';
    } catch (err) {
      const msg = String(err?.message || '');
      if (/401|unauth|token|expir/i.test(msg)) {
        syncStatus.mode = 'local';
        syncStatus.label = 'Token expirat — reconectează';
      } else {
        syncStatus.label = 'Eroare sync Drive';
      }
      if (manual) toast(`Sync Drive: ${msg}`, 'warn');
    } finally {
      syncStatus.busy = false;
      updateSyncStripDom();
    }
  }

  function scheduleDrivePush() {
    if (!window.ELSA_API?.accessToken) return;
    clearTimeout(drivePushTimer);
    drivePushTimer = setTimeout(() => { syncWithDriveNow(false); }, 1500);
  }

  async function pollDriveChanges() {
    if (document.hidden || !window.ELSA_API?.accessToken || syncStatus.busy) return;
    const canvas = document.getElementById('docStudioCanvas');
    if (!canvas || canvas.classList.contains('is-hidden')) return;
    try {
      const cfg = window.ELSA_API.loadConfig();
      const meta = await window.ELSA_API.getDocStudioMetaFromDrive(cfg);
      if (meta?.modifiedTime && meta.modifiedTime !== syncStatus.lastModTime) {
        const remoteObj = await window.ELSA_API.loadDocStudioFromDrive(cfg);
        if (remoteObj?.data) {
          syncStatus.lastModTime = remoteObj.modifiedTime || meta.modifiedTime;
          const changed = mergeRemoteDocIcn(remoteObj.data);
          localStorage.setItem(DOCS_KEY, JSON.stringify(docState));
          syncStatus.mode = 'drive';
          syncStatus.label = `Actualizat · ${fmtNowTime()}`;
          if (changed) {
            if (isUserActivelyEditingText()) syncStatus.pendingPull = true;
            else renderAll();
          }
          updateSyncStripDom();
        }
      }
    } catch (err) {
      const msg = String(err?.message || '');
      if (/401|unauth|token|expir/i.test(msg)) {
        syncStatus.mode = 'local';
        syncStatus.label = 'Token expirat — reconectează';
        updateSyncStripDom();
      }
    }
  }
  async function heartbeatPresence() {
    if (document.hidden || !window.ELSA_API?.accessToken) return;
    const canvas = document.getElementById('docStudioCanvas');
    if (!canvas || canvas.classList.contains('is-hidden')) return;
    try {
      const user = window.getElsaActiveUser?.() || {};
      const email = (user.email || '').toLowerCase();
      if (!email) return;
      const cfg = window.ELSA_API.loadConfig();
      const cur = (await window.ELSA_API.loadDocPresenceFromDrive(cfg)) || {};
      const now = Date.now();
      cur[email] = {
        name: user.name || email.split('@')[0],
        area: docState.activeScope === 'GENERAL' ? 'GENERAL' : docState.activeArea,
        page: docState.activeIcnPage,
        ts: now
      };
      // Prune stale entries > 2 min
      Object.keys(cur).forEach(k => { if (!cur[k]?.ts || now - cur[k].ts > 120000) delete cur[k]; });
      await window.ELSA_API.saveDocPresenceToDrive(cfg, cur);
      onlinePeers = Object.keys(cur)
        .filter(k => k !== email && now - cur[k].ts < 90000)
        .map(k => cur[k]);
      updateSyncStripDom();
    } catch (_) {}
  }

  function startCollabSync() {
    if (!syncStarted) {
      syncStarted = true;
      drivePollTimer = setInterval(pollDriveChanges, 12000);
      presenceTimer = setInterval(heartbeatPresence, 28000);
      document.addEventListener('focusout', () => {
        if (syncStatus.pendingPull) {
          syncStatus.pendingPull = false;
          setTimeout(() => { if (!isUserActivelyEditingText()) renderAll(); }, 100);
        }
      });
    }
    if (window.ELSA_API?.accessToken) {
      syncWithDriveNow(false);
      setTimeout(heartbeatPresence, 2000);
    } else {
      syncStatus = { ...syncStatus, mode: 'local', label: 'Mod local (conectează Google)', busy: false };
      updateSyncStripDom();
    }
  }

  // ---------------- FULL EXPORT: PRINT / PDF A4 + CLEAN GOOGLE DOCS (NO `Geo` FONT!) ----------------
  function buildScheduleTableHtmlForExport(areaCode = null, forDocs = false) {
    const cs = docState.icn.colorScheme || DEFAULT_COLOR_SCHEME;
    const dayTimelines = [0, 1, 2, 3].map(d => {
      const dayName = docState.icn.days[d];
      const genBlocks = docState.icn.scheduleBlocks[d] || [];
      const slots = Array.from({ length: 32 }, () => ({ type: 'free' }));
      for (const b of genBlocks) {
        for (let r = b.start; r < Math.min(32, b.start + b.span); r++) {
          slots[r] = areaCode && b.cat === 'workshops' ? { type: 'ws-empty' } : { type: 'blk', blk: b };
        }
      }
      if (areaCode) {
        getAreaWorkshops(areaCode).filter(w => w.day === dayName).forEach(w => {
          const tr = parseTimeRangeToSlots(w.time);
          if (!tr) return;
          for (let r = tr.start; r < tr.end; r++) slots[r] = { type: 'ws', ws: w };
        });
      }
      return slots;
    });

    const fontWrap = txt => forDocs ? `<font face="Times New Roman">${txt}</font>` : txt;
    const rows = TIME_SLOTS.map((slot, r) => {
      const tds = [0, 1, 2, 3].map(d => {
        const cur = dayTimelines[d][r];
        const prev = r > 0 ? dayTimelines[d][r - 1] : null;
        const samePrev = prev && prev.type === cur.type && (
          (cur.type === 'blk' && prev.blk === cur.blk) ||
          (cur.type === 'ws' && prev.ws.id === cur.ws.id) ||
          cur.type === 'ws-empty' || cur.type === 'free'
        );
        if (samePrev) return '';
        let endR = r + 1;
        while (endR < 32) {
          const nxt = dayTimelines[d][endR];
          const same = nxt.type === cur.type && (
            (cur.type === 'blk' && nxt.blk === cur.blk) ||
            (cur.type === 'ws' && nxt.ws.id === cur.ws.id) ||
            cur.type === 'ws-empty' || cur.type === 'free'
          );
          if (!same) break;
          endR++;
        }
        const span = endR - r;
        if (cur.type === 'blk') {
          const bg = cs[cur.blk.cat || 'free'] || '#FFFFFF';
          return `<td rowspan="${span}" style="background:${bg};color:${contrastText(bg)};border:1px solid #334155;text-align:center;vertical-align:middle;font-size:10px;padding:2px;">${fontWrap(esc(cur.blk.label || ''))}</td>`;
        }
        if (cur.type === 'ws') {
          const bg = cs.workshops || '#FFBC85';
          const jList = Array.isArray(cur.ws.jointAreas) ? cur.ws.jointAreas.filter(Boolean) : [];
          const jLine = jList.length ? `<br><i style="font-size:9px;">joint ${esc([cur.ws.ownerArea, ...jList].join(' × '))}</i>` : '';
          return `<td rowspan="${span}" style="background:${bg};color:${contrastText(bg)};border:1px solid #334155;text-align:center;vertical-align:middle;font-size:10px;font-weight:bold;padding:2px;">${fontWrap(esc(cur.ws.title || 'Atelier') + jLine)}</td>`;
        }
        return `<td rowspan="${span}" style="background:#FFFFFF;border:1px solid #334155;padding:2px;">&nbsp;</td>`;
      }).join('');
      return `<tr style="height:22px;"><th style="border:1px solid #334155;font-size:9.5px;width:82px;background:#FFFFFF;padding:1px 3px;white-space:nowrap;">${fontWrap(slot)}</th>${tds}</tr>`;
    }).join('');

    return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;"><thead><tr><th style="border:1px solid #334155;background:#f8fafc;width:82px;font-size:10.5px;padding:4px;">${fontWrap('Ora')}</th>${docState.icn.days.map(d => `<th style="border:1px solid #334155;background:#f8fafc;font-size:10.5px;padding:4px;">${fontWrap(esc(d))}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
  }

  function buildFullPrintDocumentHtml() {
    const icn = docState.icn;
    const headTop = `<div class="p-top"><div>${esc(icn.eventName)} ${esc(icn.edition)}</div><div>${esc(icn.location)}</div></div>`;
    const footLogo = `<div class="p-foot"><img src="${ELSA_LOGO_URL}" alt="ELSA România" /></div>`;
    const page = (body, cls = '') => `<section class="p-a4 ${cls}">${headTop}<div class="p-body">${body}</div>${footLogo}</section>`;
    const coverPage = url => url ? `<section class="p-a4 p-cover"><img src="${esc(url)}" alt="Copertă" /></section>` : '';

    const pages = [];
    pages.push(coverPage(icn.covers?.main));
    pages.push(page(`<h2 class="p-h-center">PROGRAM GENERAL</h2>${buildScheduleTableHtmlForExport(null, false)}`, 'p-sched'));
    pages.push(page(`
      <div class="p-text">${icn.openingLetterHtml || defaultOpeningLetterHtml()}</div>
      <div class="p-sign">
        ${icn.signatures?.main ? `<img src="${esc(icn.signatures.main)}" alt="Semnătură" />` : ''}
        <div><strong>${esc(icn.openingSignName || '')}</strong></div>
        <div><em>${esc(icn.openingSignRole || '')}</em></div>
      </div>`));
    pages.push(page(`<div class="p-text">${icn.infoIcnHtml || defaultInfoIcnHtml(icn.edition)}</div>`));
    pages.push(page(`<div class="p-text">${icn.infoSpiritHtml || defaultInfoSpiritHtml()}</div>`));
    const names = icn.areaNames || defaultAreaNames();
    pages.push(page(`
      <h2 class="ds-sec-title">Următoarele Ateliere de Lucru vor fi susținute la această Întrunire a Consiliului Național ELSA România:</h2>
      <ul class="ds-a4-ul ds-areas-ul">${AREAS.map(a => `<li><strong>${esc(a.label)}:</strong> Susținut de ${esc(a.roRole)}, ${esc(names[a.code] || a.defName)}, la care vor participa ${esc(a.members)}.</li>`).join('')}</ul>`));

    AREAS.forEach(a => {
      pages.push(coverPage(icn.covers?.[a.code]));
      pages.push(page(`<h2 class="p-h-center">PROGRAM ${esc(a.code)}</h2>${buildScheduleTableHtmlForExport(a.code, false)}`, 'p-sched'));
      pages.push(page(`
        <div class="p-text">${getAreaLetterHtml(a)}</div>
        <div class="p-sign">
          ${icn.signatures?.[a.code] ? `<img src="${esc(icn.signatures[a.code])}" alt="Semnătură" />` : ''}
          <div><strong>${esc(names[a.code] || a.defName)},</strong></div>
          <div><em>${esc(icn.areaSignRoles?.[a.code] || `${a.roRole} ${icn.term}`)}</em></div>
        </div>`));
      paginateWorkshops(getAreaWorkshops(a.code)).forEach(pObj => {
        pages.push(page(pObj.items.map(w => `
          <div style="margin-bottom:40px;">
            <div style="text-align:right;font-size:15.5px;line-height:1.45;"><strong>${esc(w.day)}</strong><br><em><strong>${esc(workshopDisplayTitle(w))}</strong>, ${esc(w.time)}</em></div>
            <div style="height:1px;background:#092F87;margin:10px 0 18px;"></div>
            <p class="ds-a4-p"><strong>Scop:</strong> ${esc(w.scope || '')}</p>
            <p class="ds-a4-p" style="margin-bottom:4px;"><strong>Mijloace:</strong></p>
            <ul class="ds-a4-ul">${(w.means || []).map(m => `<li>${esc(m)}</li>`).join('')}</ul>
          </div>`).join('')));
      });
    });

    return `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>Materiale ICN ${esc(icn.edition)} — ${esc(icn.location)}</title>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;0,700;0,800;1,400;1,700&display=swap" rel="stylesheet">
<style>
@page { size: A4 portrait; margin: 0; }
* { box-sizing: border-box; }
body { margin: 0; background: #1e293b; font-family: 'EB Garamond', 'Times New Roman', serif; color: #000; }
.p-a4 { width: 210mm; height: 297mm; margin: 10mm auto; background: #fff; padding: 12mm 18mm 10mm; display: flex; flex-direction: column; justify-content: space-between; page-break-after: always; overflow: hidden; }
.p-a4.p-sched { padding: 9mm 11mm 8mm; }
.p-a4.p-cover { padding: 0; }
.p-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
.p-top { text-align: center; font-size: 9pt; letter-spacing: 0.04em; margin-bottom: 16mm; }
.p-sched .p-top { margin-bottom: 4mm; }
.p-body { flex: 1; }
.p-foot { text-align: center; margin-top: 6mm; }
.p-foot img { height: 17mm; object-fit: contain; }
.p-sched .p-foot img { height: 13mm; }
.p-h-center { font-weight: 800; font-size: 21pt; text-align: center; margin: 0 0 4mm; }
.ds-sec-title { font-weight: 800; font-size: 14pt; color: #092F87; margin: 0 0 5mm; }
.ds-a4-p, .p-text p { font-size: 11.5pt; line-height: 1.5; margin: 0 0 4mm; }
.ds-a4-ul { padding-left: 8mm; font-size: 11.5pt; line-height: 1.5; margin: 0; }
.ds-areas-ul li { margin-bottom: 4.5mm; }
.ds-finger-rules p { margin: 0 0 1mm; font-size: 11.5pt; }
.p-sign { text-align: right; margin-top: 8mm; font-size: 11.5pt; }
.p-sign img { max-height: 20mm; display: inline-block; margin-bottom: 2mm; }
@media print { body { background: #fff; } .p-a4 { margin: 0; } }
</style></head><body>${pages.filter(Boolean).join('')}
<script>window.addEventListener('load', () => { setTimeout(() => window.print(), 350); });<\/script></body></html>`;
  }

  function openFullPrintPdf() {
    const win = window.open('', '_blank');
    if (!win) return toast('Permite ferestrele pop-up pentru a genera PDF-ul A4.', 'warn');
    win.document.open();
    win.document.write(buildFullPrintDocumentHtml());
    win.document.close();
  }

  // Google Docs export using native Times New Roman (NEVER Georgia -> prevents blocky `Geo` font bug!)
  function buildCleanGoogleDocsHtml(title, deadline) {
    const icn = docState.icn;
    const names = icn.areaNames || defaultAreaNames();
    const areaSections = AREAS.map(a => {
      const wsHtml = getAreaWorkshops(a.code).map(w => `
        <p align="right"><font face="Times New Roman"><b>${esc(w.day)}</b><br><i><b>${esc(workshopDisplayTitle(w))}</b>, ${esc(w.time)}</i></font></p>
        <hr color="#092F87">
        <p><font face="Times New Roman"><b>Scop:</b> ${esc(w.scope || '')}</font></p>
        <p><font face="Times New Roman"><b>Mijloace:</b></font></p>
        <ul>${(w.means || []).map(m => `<li><font face="Times New Roman">${esc(m)}</font></li>`).join('')}</ul>`).join('');
      return `
        <h2><font face="Times New Roman" color="#092F87">${esc(a.label)}</font></h2>
        ${buildScheduleTableHtmlForExport(a.code, true)}
        <br><div><font face="Times New Roman">${getAreaLetterHtml(a)}</font></div>
        <p align="right"><font face="Times New Roman"><b>${esc(names[a.code] || a.defName)},</b><br><i>${esc(icn.areaSignRoles?.[a.code] || `${a.roRole} ${icn.term}`)}</i></font></p>
        ${wsHtml}`;
    }).join('<br><hr><br>');

    return `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="font-family: Times New Roman; color: #000000;">
<h1 align="center"><font face="Times New Roman" color="#092F87">${esc(title)}</font></h1>
<p align="center"><font face="Times New Roman">Deadline completare Birou Național: <b>${esc(deadline)}</b></font></p>
<h2><font face="Times New Roman" color="#092F87">Program General</font></h2>
${buildScheduleTableHtmlForExport(null, true)}
<h2><font face="Times New Roman" color="#092F87">Scrisoare de deschidere</font></h2>
<div><font face="Times New Roman">${icn.openingLetterHtml || defaultOpeningLetterHtml()}</font></div>
<p align="right"><font face="Times New Roman"><b>${esc(icn.openingSignName || '')}</b><br><i>${esc(icn.openingSignRole || '')}</i></font></p>
<div><font face="Times New Roman">${icn.infoIcnHtml || defaultInfoIcnHtml(icn.edition)}</font></div>
<div><font face="Times New Roman">${icn.infoSpiritHtml || defaultInfoSpiritHtml()}</font></div>
<h2><font face="Times New Roman" color="#092F87">Lista Atelierelor</font></h2>
<ul>${AREAS.map(a => `<li><font face="Times New Roman"><b>${esc(a.label)}:</b> Susținut de ${esc(a.roRole)}, ${esc(names[a.code] || a.defName)}, la care vor participa ${esc(a.members)}.</font></li>`).join('')}</ul>
${areaSections}
</body></html>`;
  }

  let saveTimer = 0;
  let saveDirty = false;
  function save(immediate = false, localOnly = false) {
    saveDirty = true;
    if (!localOnly) driveDirty = true;
    const flush = () => {
      if (!saveDirty) return;
      saveDirty = false;
      try {
        localStorage.setItem(DOCS_KEY, JSON.stringify(docState));
      } catch (_) {
        toast('Spațiul local al browserului este plin pentru poze atât de mari. Conectează Google pentru salvare nelimitată în Drive.', 'warn');
      }
      if (!localOnly) scheduleDrivePush();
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
                  ${docState.icn.days.map((day, di) => `<th data-sg-day-th="${di}">${esc(day)}</th>`).join('')}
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

          <div class="ds-sg-card" id="dsSgDateCard">
            <div class="group-label" style="margin:0;">Perioada evenimentului</div>
            <label class="field">
              <span>Prima zi (restul se completează automat)</span>
              <input type="date" id="dsSgStartDateInp" value="${esc(inferStartDateIso())}" />
            </label>
            <div class="ds-day-preview-range" id="dsSgDateRange">${esc(docState.icn.days[0] || '')} → ${esc(docState.icn.days[3] || '')}</div>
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
        touchField('scheduleBlocks');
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
        touchField('scheduleBlocks');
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

    const startDateInp = canvas.querySelector('#dsSgStartDateInp');
    if (startDateInp) {
      startDateInp.addEventListener('change', () => {
        const iso = startDateInp.value;
        const newDays = buildFourDaysFromIso(iso);
        if (!newDays) return;
        const oldDays = [...(docState.icn.days || [])];
        docState.icn.startDate = iso;
        docState.icn.days = newDays;
        // Keep workshops attached to their column index silently (never vanish!)
        (docState.icn.workshops || []).forEach(ws => {
          const idx = oldDays.indexOf(ws.day);
          if (idx >= 0 && newDays[idx] && newDays[idx] !== ws.day) {
            ws.day = newDays[idx];
            ws.updatedAt = Date.now();
          }
        });
        touchField('startDate');
        touchField('days');
        newDays.forEach((lbl, di) => {
          const th = canvas.querySelector(`[data-sg-day-th="${di}"]`);
          if (th) th.textContent = lbl;
        });
        const rngEl = canvas.querySelector('#dsSgDateRange');
        if (rngEl) rngEl.textContent = `${newDays[0]} → ${newDays[3]}`;
        save(true);
        syncInspectorFromSelection(canvas);
      });
    }
    canvas.querySelectorAll('[data-sg-day-th]').forEach(th => {
      th.title = 'Schimbă perioada din panoul din dreapta';
      th.style.cursor = 'pointer';
      th.addEventListener('click', () => {
        const card = canvas.querySelector('#dsSgDateCard');
        const inp = canvas.querySelector('#dsSgStartDateInp');
        if (card) {
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          card.classList.remove('is-pulse-focus');
          void card.offsetWidth;
          card.classList.add('is-pulse-focus');
        }
        inp?.focus?.();
      });
    });

    canvas.querySelectorAll('[data-ds-color]').forEach(inp => {
      inp.addEventListener('input', () => {
        const cat = inp.dataset.dsColor;
        const val = inp.value;
        docState.icn.colorScheme[cat] = val;
        touchField('colorScheme');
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
      touchField('scheduleBlocks');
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
        touchField('scheduleBlocks');
        const txtEl = canvas.querySelector(`.ds-sg-cell[data-sg-d="${rng.dayIdx}"][data-sg-r="${exact.start}"] .ds-sg-txt`);
        if (txtEl) txtEl.textContent = val;
        save();
      } else if (rng.span === 1) {
        const blk = ensureSingleBlock(rng.dayIdx, rng.lo, catSel?.value || 'free');
        blk.label = val;
        touchField('scheduleBlocks');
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
        touchField('scheduleBlocks');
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
      touchField('scheduleBlocks');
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
      <div class="ds-a4-frame">
        <article class="ds-a4 ${extraClass}">
          <div class="ds-a4-top">
            <div>${esc(docState.icn.eventName)} ${esc(docState.icn.edition)}</div>
            <div>${esc(docState.icn.location)}</div>
          </div>
          <div class="ds-a4-body">${innerHtml}</div>
          <div class="ds-a4-footer">
            <img src="${ELSA_LOGO_URL}" alt="ELSA România" />
          </div>
        </article>
      </div>`;
  }

  let a4ResizeObs = null;
  let lastComputedScale = 1;
  function getZoomMode() { return docState.zoomMode === 'manual' ? 'manual' : 'fit'; }
  function getZoomLevel() {
    const v = Number(docState.zoomLevel);
    return Number.isFinite(v) ? Math.max(0.4, Math.min(1.6, v)) : 1;
  }

  function updateZoomReadout() {
    const canvas = document.getElementById('docStudioCanvas');
    if (!canvas) return;
    const isFit = getZoomMode() === 'fit';
    const pct = Math.round(lastComputedScale * 100);
    const pctBtn = canvas.querySelector('#dsZoomPct');
    const fitBtn = canvas.querySelector('#dsZoomFitBtn');
    if (pctBtn) pctBtn.textContent = `${pct}%`;
    if (fitBtn) fitBtn.classList.toggle('is-active', isFit);
  }

  function fitA4Frames() {
    const scrollEl = document.getElementById('dsPagesScroll');
    const canvas = document.getElementById('docStudioCanvas');
    if (!scrollEl || !canvas || canvas.classList.contains('is-hidden')) return;
    const availH = Math.max(360, scrollEl.clientHeight - 44);
    const isDesktopSide = window.innerWidth > 1180;
    const isManual = getZoomMode() === 'manual';
    const manualScale = getZoomLevel();

    let firstScale = null;
    canvas.querySelectorAll('.ds-a4-frame').forEach(frame => {
      const a4 = frame.querySelector('.ds-a4');
      if (!a4) return;
      a4.style.transform = '';
      const natW = 794; // Exact ISO A4 width at 96 DPI (210mm)
      const natH = Math.max(1123, a4.scrollHeight); // Exact ISO A4 height at 96 DPI (297mm)

      let scale = manualScale;
      if (!isManual) {
        const layout = frame.closest('.ds-sg-layout');
        const inspectorW = (layout && isDesktopSide) ? 276 : 0; // 256px card + 20px gap
        const availW = Math.max(300, scrollEl.clientWidth - 48 - inspectorW);
        scale = Math.max(0.32, Math.min(1, availH / natH, availW / natW));
      }

      if (firstScale === null) firstScale = scale;
      frame.style.width = `${Math.round(natW * scale)}px`;
      frame.style.height = `${Math.round(natH * scale)}px`;
      a4.style.transform = Math.abs(scale - 1) > 0.001 ? `scale(${scale.toFixed(4)})` : '';
      frame.dataset.scale = scale.toFixed(4);
    });
    if (firstScale !== null) {
      lastComputedScale = firstScale;
      updateZoomReadout();
    }
  }

  function ensureA4ResizeObserver() {
    const scrollEl = document.getElementById('dsPagesScroll');
    if (!scrollEl || typeof ResizeObserver === 'undefined') return;
    if (a4ResizeObs) a4ResizeObs.disconnect();
    let raf = 0;
    a4ResizeObs = new ResizeObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; fitA4Frames(); });
    });
    a4ResizeObs.observe(scrollEl);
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
              ${pagesList.map(pg => `<button class="side-item ${docState.activeIcnPage === pg.key ? 'is-active' : ''}" data-ds-page="${pg.key}" type="button"><span>${pg.label}</span>${pageRevBadgeChar(getReviewKey(docState.activeScope, pg.key))}</button>`).join('')}
            </div>
            <div id="dsSidebarReviewNote" class="${isDocReviewer() ? 'is-hidden' : ''}">${buildReviewSidebarNoteHtml()}</div>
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
        <div id="dsSyncStatusWrap" class="ds-sync-wrap"></div>
        <button class="btn-secondary btn-full btn-sm" id="dsExitBtn" type="button">← Documente</button>
      </div>
    `;

    updateSyncStripDom();
    side.querySelectorAll('[data-ds-page]').forEach(b => b.addEventListener('click', () => {
      const key = b.dataset.dsPage;
      docState.activeIcnPage = key;
      if (GENERAL_KEYS.has(key)) docState.lastGeneralPage = key;
      if (AREA_KEYS.has(key)) docState.lastAreaPage = key;
      save(false, true);
      renderAll();
      document.getElementById('dsPagesScroll')?.scrollTo({ top: 0, behavior: 'auto' });
    }));
    side.querySelector('#dsEdition')?.addEventListener('input', e => { docState.icn.edition = e.target.value; touchField('edition'); save(); renderCanvas(); });
    side.querySelector('#dsLocation')?.addEventListener('input', e => { docState.icn.location = e.target.value; touchField('location'); save(); renderCanvas(); });
    side.querySelector('#dsRepEd')?.addEventListener('input', e => { docState.report.edition = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsRepTerm')?.addEventListener('input', e => { docState.report.term = e.target.value; save(); renderCanvas(); });
    side.querySelector('#dsExitBtn')?.addEventListener('click', () => openDocsHub());
  }

  // ---------------- TOP BAR: GENERAL | 11 AREAS + ZOOM + PRINT + GOOGLE DOCS ----------------
  function renderTopBar() {
    const docUrl = activeDocUrl();
    const isGen = docState.activeScope === 'GENERAL';
    const isCovers = docState.activeTpl === 'icn' && docState.activeIcnPage === 'covers';
    const isFit = getZoomMode() === 'fit';
    return `
      <div class="ds-area-strip">
        <div class="ds-area-pills">
          <button class="route-pill ${isGen ? 'is-active' : ''}" data-ds-scope="GENERAL" type="button">General${isScopeFullyApproved('GENERAL') ? ' <span class="ds-pill-ok-dot" title="Toate paginile generale sunt verificate">✓</span>' : ''}</button>
          <span class="ds-pill-divider" aria-hidden="true"></span>
          ${AREAS.map(a => {
            const cnt = getAreaWorkshops(a.code).length;
            const reqCnt = getPendingJointRequestsFor(a.code).length;
            const okDot = isScopeFullyApproved(a.code) ? ' <span class="ds-pill-ok-dot" title="Toate paginile ariei sunt verificate">✓</span>' : '';
            const active = !isGen && docState.activeScope === a.code;
            return `<button class="route-pill ${active ? 'is-active' : ''}" data-ds-scope="${a.code}" type="button">${a.code}${cnt ? ` <span class="ds-pill-cnt">${cnt}</span>` : ''}${reqCnt ? ` <span class="ds-pill-req-dot" title="${reqCnt} cereri Joint primite">${reqCnt}</span>` : ''}${okDot}</button>`;
          }).join('')}
        </div>
        <div class="ds-strip-actions">
          <span id="dsPageReviewSlot">${buildReviewControlHtml()}</span>
          ${!isCovers ? `
            <div class="ds-zoom-ctrl" role="group" aria-label="Zoom pagină A4">
              <button class="ds-zoom-btn" id="dsZoomOutBtn" type="button" title="Zoom out">−</button>
              <button class="ds-zoom-pct" id="dsZoomPct" type="button" title="Click pentru 100%">${Math.round(lastComputedScale * 100)}%</button>
              <button class="ds-zoom-btn" id="dsZoomInBtn" type="button" title="Zoom in">+</button>
              <button class="ds-zoom-fit ${isFit ? 'is-active' : ''}" id="dsZoomFitBtn" type="button" title="Potrivește întreaga foaie A4 pe ecran">Fit</button>
            </div>` : ''}
          <button class="btn-secondary btn-sm" id="dsStripPrintBtn" type="button" title="Export complet PDF A4">Print / PDF ↗</button>
          ${docUrl
            ? `<a class="btn-primary btn-sm" href="${esc(docUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">Google Docs ↗</a>`
            : `<button class="btn-primary btn-sm" id="dsStripNewDoc" type="button">+ Google Docs ↗</button>`}
        </div>
      </div>`;
  }

  function renderTextPageWithInspector(pageKey, paperInnerHtml, opts = {}) {
    const sigUrl = opts.sigKey ? (docState.icn.signatures?.[opts.sigKey] || '') : '';
    return `
      <div class="ds-sg-layout">
        <div class="ds-sg-paper-col">
          ${a4Wrap(paperInnerHtml, 'ds-a4-doc')}
        </div>
        <aside class="ds-sg-inspector" aria-label="Unelte pagină A4">
          <div class="ds-sg-card">
            <div class="group-label" style="margin:0;">Formatare rapidă</div>
            <div class="ds-fmt-grid">
              <button class="btn-secondary btn-sm" type="button" data-ds-cmd="bold" title="Bold"><strong>B</strong></button>
              <button class="btn-secondary btn-sm" type="button" data-ds-cmd="italic" title="Italic"><em>I</em></button>
              <button class="btn-secondary btn-sm" type="button" data-ds-cmd="underline" title="Subliniat"><u>U</u></button>
              <button class="btn-secondary btn-sm" type="button" data-ds-cmd="insertUnorderedList" title="Listă cu buline">• Listă</button>
            </div>
            <p class="muted small ds-sg-hint">Click oriunde pe foaia A4 pentru a edita textul direct pe pagină.</p>
          </div>
          ${opts.sigKey ? `
            <div class="ds-sg-card">
              <div class="group-label" style="margin:0;">Semnătură (PNG transparent)</div>
              ${sigUrl
                ? `<div class="ds-sig-preview"><img src="${esc(sigUrl)}" alt="Semnătură" /></div>
                   <div class="ds-sg-merge-row">
                     <label class="btn-secondary btn-sm file-upload-label" style="justify-content:center;">Înlocuiește<input type="file" accept="image/*" data-ds-sig-upload="${opts.sigKey}" hidden /></label>
                     <button class="btn-danger btn-sm" type="button" data-ds-sig-del="${opts.sigKey}">Șterge</button>
                   </div>`
                : `<label class="btn-primary btn-sm file-upload-label" style="justify-content:center;">↑ Încarcă semnătură<input type="file" accept="image/*" data-ds-sig-upload="${opts.sigKey}" hidden /></label>`}
              <p class="muted small ds-sg-hint">Se păstrează formatul și transparența originală (fără conversie WebP).</p>
            </div>` : ''}
          ${opts.showSyncBoard ? `
            <div class="ds-sg-card">
              <div class="group-label" style="margin:0;">Nume Birou Național</div>
              <button class="btn-secondary btn-sm btn-full" type="button" id="dsSyncBoardNamesBtn">↻ Preia numele din National Board</button>
              <p class="muted small ds-sg-hint">Poți edita oricare nume sau linie direct pe lista din stânga.</p>
            </div>` : ''}
          ${opts.canReset ? `
            <div class="ds-sg-card">
              <button class="btn-secondary btn-sm btn-full" type="button" data-ds-reset-page="${pageKey}">↺ Restabilește textul template</button>
            </div>` : ''}
        </aside>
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

  const SLOT_TIMES = Array.from({ length: 33 }, (_, i) => {
    const mins = 8 * 60 + i * 30;
    return `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
  });

  function parseTimeRangeToSlots(timeStr) {
    const m = String(timeStr || '').match(/(\d{1,2}):(\d{2})\s*[-–—]\s*(\d{1,2}):(\d{2})/);
    if (!m) return null;
    const sm = Number(m[1]) * 60 + Number(m[2]);
    let em = Number(m[3]) * 60 + Number(m[4]);
    if (em === 0 || em <= sm) em = 24 * 60;
    const start = Math.max(0, Math.min(31, Math.floor((sm - 480) / 30)));
    const end = Math.max(start + 1, Math.min(32, Math.ceil((em - 480) / 30)));
    return { start, end, span: end - start };
  }

  function slotsToTimeRange(start, end) {
    const s = Math.max(0, Math.min(31, start));
    const e = Math.max(s + 1, Math.min(32, end));
    return `${SLOT_TIMES[s]}-${SLOT_TIMES[e]}`;
  }

  function defaultAreaLetterHtml(areaObj) {
    const greeting = areaObj.label.split(' (')[0];
    return `<p><em>Dragi ${esc(greeting)},</em></p>
<p>Abia aștept să ne revedem în cadrul Întrunirii Consiliului Național ${esc(docState.icn.edition)}! Scrie aici mesajul tău de întâmpinare pentru participanții ariei tale.</p>
<p>Veniți cu deschidere, idei noi și energie pentru ateliere. Ne vedem la ICN!</p>
<p><em>Cu aleasă considerație,</em></p>`;
  }

  function getAreaLetterHtml(areaObj) {
    const stored = docState.icn.areaLettersHtml?.[areaObj.code];
    if (stored) return stored;
    const legacy = docState.icn.areaLetters?.[areaObj.code];
    if (legacy && !legacy.includes('Scrie aici mesajul tău către participanți.')) {
      return legacy.split('\n').map(l => `<p>${esc(l) || '&nbsp;'}</p>`).join('');
    }
    return defaultAreaLetterHtml(areaObj);
  }

  function findScheduleConflict(day, timeStr, areaCodes, excludeWsId = '') {
    const tr = parseTimeRangeToSlots(timeStr);
    if (!tr) return null;
    const targets = new Set((areaCodes || []).filter(Boolean));
    for (const other of (docState.icn.workshops || [])) {
      if (other.id === excludeWsId || other.day !== day) continue;
      const otr = parseTimeRangeToSlots(other.time);
      if (!otr) continue;
      if (!(tr.start < otr.end && otr.start < tr.end)) continue;
      const otherAreas = [other.ownerArea, ...(other.jointAreas || [])].filter(Boolean);
      const hitArea = otherAreas.find(c => targets.has(c));
      if (hitArea) return { area: hitArea, ws: other };
    }
    return null;
  }

  function findGeneralBlockAt(dayIdx, row) {
    const genBlocks = docState.icn.scheduleBlocks[dayIdx] || [];
    return genBlocks.find(b => row >= b.start && row < b.start + b.span) || null;
  }

  function isWorkshopAllowedRow(dayIdx, row) {
    const b = findGeneralBlockAt(dayIdx, row);
    return !!(b && b.cat === 'workshops');
  }

  function dayHasWorkshopWindow(dayIdx) {
    return (docState.icn.scheduleBlocks[dayIdx] || []).some(b => b.cat === 'workshops' && b.span > 0);
  }

  function checkGeneralWorkshopWindow(day, timeStr) {
    const dIdx = docState.icn.days.indexOf(day);
    if (dIdx < 0) return { ok: false, reason: 'Zi invalidă.' };
    const tr = parseTimeRangeToSlots(timeStr);
    if (!tr) return { ok: false, reason: 'Interval orar invalid.' };
    for (let r = tr.start; r < tr.end; r++) {
      const b = findGeneralBlockAt(dIdx, r);
      if (!b || b.cat !== 'workshops') {
        const blkName = b?.label ? `„${b.label}”` : 'un slot care nu este Ateliere';
        return {
          ok: false,
          blockLabel: blkName,
          reason: `Nu poți pune atelier peste ${blkName} (${day.split(',')[0]}, ${slotsToTimeRange(r, r + 1)}).`
        };
      }
    }
    return { ok: true };
  }

  function checkWorkshopSlotAllowed(day, timeStr, areaCodes, excludeWsId = '') {
    const genCheck = checkGeneralWorkshopWindow(day, timeStr);
    if (!genCheck.ok) return genCheck;
    const clash = findScheduleConflict(day, timeStr, areaCodes, excludeWsId);
    if (clash) {
      return {
        ok: false,
        reason: `Conflict de orar: ${clash.area} are deja „${clash.ws.title}” (${clash.ws.time}).`
      };
    }
    return { ok: true };
  }

  function syncSelectionToWorkshop(w) {
    if (!w) { asSel = { dayIdx: -1, lo: -1, hi: -1 }; return; }
    const dIdx = docState.icn.days.indexOf(w.day);
    const tr = parseTimeRangeToSlots(w.time);
    if (dIdx >= 0 && tr) asSel = { dayIdx: dIdx, lo: tr.start, hi: tr.end - 1 };
    else asSel = { dayIdx: -1, lo: -1, hi: -1 };
  }

  function findNextFreeWorkshopSlot(areaCode) {
    // Strictly only inside open general Ateliere windows (never overwrite Trezire/Plenare/Plecare!)
    for (const minLen of [2, 1]) {
      for (let d = 0; d < docState.icn.days.length; d++) {
        const dayName = docState.icn.days[d];
        for (let r = 0; r <= 32 - minLen; r++) {
          const timeStr = slotsToTimeRange(r, r + minLen);
          if (checkWorkshopSlotAllowed(dayName, timeStr, [areaCode]).ok) {
            return { day: dayName, time: timeStr };
          }
        }
      }
    }
    return null;
  }

  function workshopDisplayTitle(w) {
    const base = (w.title || 'Atelier fără titlu').trim();
    const joints = Array.isArray(w.jointAreas) ? w.jointAreas.filter(Boolean) : [];
    if (!joints.length || /joint/i.test(base)) return base;
    const all = [w.ownerArea, ...joints].filter(Boolean);
    return `${base} (joint ${all.join(' × ')})`;
  }

  let activeWsId = '';
  let asSel = { dayIdx: -1, lo: -1, hi: -1 };
  let asDrag = { active: false, anchorDay: -1, anchorLo: -1, anchorHi: -1 };
  let asAbort = null;

  function getAreaSplitSet(areaCode, dayIdx) {
    return new Set(docState.icn.areaSplits?.[areaCode]?.[dayIdx] || []);
  }

  function updateAreaSplits(areaCode, dayIdx, addRows = [], removeRows = []) {
    if (!docState.icn.areaSplits) docState.icn.areaSplits = {};
    if (!docState.icn.areaSplits[areaCode]) docState.icn.areaSplits[areaCode] = {};
    const set = getAreaSplitSet(areaCode, dayIdx);
    addRows.forEach(r => set.add(r));
    removeRows.forEach(r => set.delete(r));
    docState.icn.areaSplits[areaCode][dayIdx] = Array.from(set).sort((a, b) => a - b);
    touchField(`areaSplits:${areaCode}`);
  }

  function isGeneralLockedRow(dayIdx, row) {
    return !isWorkshopAllowedRow(dayIdx, row);
  }

  function computeAreaMergeState(areaCode) {
    if (asSel.dayIdx < 0) return { label: 'Click sau trage pe sloturi', canMerge: false, canUnmerge: false, canAdd: false };
    const dayShort = (docState.icn.days[asSel.dayIdx] || '').split(',')[0];
    const rngStr = slotsToTimeRange(asSel.lo, asSel.hi + 1);
    const span = asSel.hi - asSel.lo + 1;
    const areaWs = getAreaWorkshops(areaCode).filter(w => w.day === docState.icn.days[asSel.dayIdx]);
    const exactWs = areaWs.find(w => {
      const tr = parseTimeRangeToSlots(w.time);
      return tr && tr.start === asSel.lo && tr.end - 1 === asSel.hi;
    });
    const splitSet = getAreaSplitSet(areaCode, asSel.dayIdx);
    let allEmpty = true;
    let allAllowed = true;
    for (let r = asSel.lo; r <= asSel.hi; r++) {
      if (!isWorkshopAllowedRow(asSel.dayIdx, r)) allAllowed = false;
      if (areaWs.some(w => { const tr = parseTimeRangeToSlots(w.time); return tr && r >= tr.start && r < tr.end; })) {
        allEmpty = false;
      }
    }
    const isSingleEmptyMerged = allEmpty && span > 1 && !Array.from({ length: span }, (_, i) => asSel.lo + i).some(r => splitSet.has(r));
    return {
      label: `${dayShort} · ${rngStr}`,
      canMerge: allAllowed && span > 1 && !exactWs && !isSingleEmptyMerged,
      canUnmerge: (exactWs && span > 1) || (allAllowed && isSingleEmptyMerged),
      canAdd: allAllowed && allEmpty
    };
  }

  function ensureActiveWorkshop(areaCode) {
    const list = getAreaWorkshops(areaCode);
    if (!list.length) { activeWsId = ''; return null; }
    let found = list.find(w => w.id === activeWsId);
    if (!found) { found = list[0]; activeWsId = found.id; }
    return found;
  }

  function findWorkshopById(id) {
    return (docState.icn.workshops || []).find(w => w.id === id) || null;
  }

  function createWorkshopForArea(areaCode, day, timeStr) {
    const ws = {
      id: `ws-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      ownerArea: areaCode,
      jointAreas: [],
      day: day || docState.icn.days[1] || docState.icn.days[0],
      time: timeStr || '10:00-12:00',
      title: 'Atelier nou',
      scope: 'Descrie pe scurt obiectivul și rezultatul așteptat al atelierului.',
      means: ['Prezentare interactivă;', 'Discuții libere;', 'Brainstorming.'],
      updatedAt: Date.now()
    };
    if (!Array.isArray(docState.icn.workshops)) docState.icn.workshops = [];
    docState.icn.workshops.push(ws);
    activeWsId = ws.id;
    save(true);
    return ws;
  }

  function getPendingJointRequestsFor(areaCode) {
    return (docState.icn.jointRequests || []).filter(r => {
      if (r.toArea !== areaCode) return false;
      const ws = findWorkshopById(r.wsId);
      if (!ws) return false;
      if ((ws.jointAreas || []).includes(areaCode) || ws.ownerArea === areaCode) return false;
      return true;
    });
  }

  function findPendingJointRequest(wsId, toArea) {
    return (docState.icn.jointRequests || []).find(r => r.wsId === wsId && r.toArea === toArea) || null;
  }

  function syncJointRequestsForWorkshop(ws) {
    if (!ws || !Array.isArray(docState.icn.jointRequests)) return;
    docState.icn.jointRequests.forEach(r => {
      if (r.wsId === ws.id) {
        r.day = ws.day;
        r.time = ws.time;
        r.wsTitle = ws.title;
      }
    });
  }

  function pruneJointRequestsForWorkshop(wsId) {
    if (!Array.isArray(docState.icn.jointRequests)) return;
    docState.icn.jointRequests = docState.icn.jointRequests.filter(r => r.wsId !== wsId);
  }

  function refreshAreaPillCounts(canvas) {
    const genBtn = canvas.querySelector('[data-ds-scope="GENERAL"]');
    if (genBtn) {
      genBtn.innerHTML = `General${isScopeFullyApproved('GENERAL') ? ' <span class="ds-pill-ok-dot" title="Toate paginile generale sunt verificate">✓</span>' : ''}`;
    }
    AREAS.forEach(a => {
      const btn = canvas.querySelector(`[data-ds-scope="${a.code}"]`);
      if (!btn) return;
      const cnt = getAreaWorkshops(a.code).length;
      const reqCnt = getPendingJointRequestsFor(a.code).length;
      const okDot = isScopeFullyApproved(a.code) ? ' <span class="ds-pill-ok-dot" title="Toate paginile ariei sunt verificate">✓</span>' : '';
      btn.innerHTML = `${a.code}${cnt ? ` <span class="ds-pill-cnt">${cnt}</span>` : ''}${reqCnt ? ` <span class="ds-pill-req-dot" title="${reqCnt} cereri Joint primite">${reqCnt}</span>` : ''}${okDot}`;
    });
  }

  function bindReviewToggle(canvas) {
    const btn = canvas?.querySelector('#dsToggleReviewBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (!isDocReviewer()) return toast('Nu ai drept de verificare pe această pagină.', 'warn');
      if (!docState.icn.pageReviews) docState.icn.pageReviews = {};
      const key = currentReviewKey();
      const prev = docState.icn.pageReviews[key];
      const user = window.getElsaActiveUser?.() || {};
      const email = (user.email || '').toLowerCase();
      const now = Date.now();
      if (prev?.status === 'approved') {
        docState.icn.pageReviews[key] = {
          status: 'pending',
          modifiedAfterReview: false,
          byName: '',
          byRole: '',
          byEmail: '',
          at: ''
        };
        ensureSyncMeta();
        docState.icn.fieldTs[`pageReviews:${key}`] = now;
        save(true);
        updateReviewUiInline();
        window.ELSA_PM?.setTaskDoneByDedupeKey?.(activeDocProofKey(), false);
        toast('Verificarea paginii a fost anulată.', 'info');
      } else {
        docState.icn.pageReviews[key] = {
          status: 'approved',
          modifiedAfterReview: false,
          byName: user.name || '',
          byRole: '',
          byEmail: email,
          at: formatShortStamp()
        };
        ensureSyncMeta();
        docState.icn.fieldTs[`pageReviews:${key}`] = now;
        save(true);
        updateReviewUiInline();
        const prog = getApprovedPageProgress();
        const allOk = prog.done === prog.total && prog.total > 0;
        window.ELSA_PM?.setTaskDoneByDedupeKey?.(activeDocProofKey(), allOk);
        if (allOk) {
          toast(`Toate paginile sunt verificate (${prog.done}/${prog.total}) — gata de export!`, 'success');
        } else {
          toast(`Pagină verificată (${prog.done}/${prog.total}).`, 'success');
        }
      }
    });
  }

  function renderJointRequestsCardHtml(areaCode) {
    const reqs = getPendingJointRequestsFor(areaCode);
    if (!reqs.length) return '';
    return `
      <div class="ds-sg-card ds-jr-card">
        <div class="ds-ws-insp-head">
          <span class="group-label" style="margin:0;color:#d97706;">Cereri Joint primite (${reqs.length})</span>
        </div>
        ${reqs.map(r => {
          const ws = findWorkshopById(r.wsId);
          if (!ws) return '';
          const particip = [ws.ownerArea, ...(ws.jointAreas || [])].filter(Boolean);
          const dayShort = (ws.day || '').split(',')[0];
          const clash = findScheduleConflict(ws.day, ws.time, [areaCode], ws.id);
          return `
            <div class="ds-jr-item" data-jr-hover-day="${esc(ws.day)}" data-jr-hover-time="${esc(ws.time)}" data-jr-id="${esc(r.id)}">
              <div class="ds-jr-meta">
                <strong>De la ${esc(r.fromArea)}</strong>
                <span class="ds-jr-time">${esc(dayShort)} · ${esc(ws.time)}</span>
              </div>
              <div class="ds-jr-title">${esc(ws.title || 'Atelier')}</div>
              <div class="ds-jr-areas">Arii: ${esc(particip.join(' × '))} → <strong>${esc(areaCode)}</strong></div>
              ${clash ? `<div class="ds-jr-replace-note">Va înlocui: <em>${esc(clash.ws.title)}</em> (${esc(clash.ws.time)})</div>` : ''}
              <div class="ds-sg-merge-row" style="margin-top:6px;">
                <button class="btn-primary btn-sm" type="button" data-jr-accept="${esc(r.id)}">Acceptă</button>
                <button class="btn-secondary btn-sm" type="button" data-jr-decline="${esc(r.id)}">Refuză</button>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  }

  function renderWorkshopInspectorCard(w, areaCode, opts = {}) {
    const reqsHtml = renderJointRequestsCardHtml(areaCode);
    const mergeHtml = opts.showMerge ? (() => {
      const ms = computeAreaMergeState(areaCode);
      return `
        <div class="ds-sg-card">
          <div class="group-label" style="margin:0;">Organizare intervale (Orar arie)</div>
          <div class="ds-sg-sel-info"><strong id="dsAsSelLabel">${esc(ms.label)}</strong></div>
          <div class="ds-sg-merge-row">
            <button class="btn-primary btn-sm" id="dsAsMergeBtn" type="button" ${ms.canMerge ? '' : 'disabled'}>Merge</button>
            <button class="btn-secondary btn-sm" id="dsAsUnmergeBtn" type="button" ${ms.canUnmerge ? '' : 'disabled'}>Unmerge</button>
          </div>
          ${ms.canAdd ? `<button class="btn-secondary btn-sm btn-full" id="dsAsCreateSelBtn" type="button">+ Creează atelier pe ${esc(ms.label.split(' · ')[1] || 'slot')}</button>` : ''}
          <p class="muted small ds-sg-hint">Trage vertical pe sloturile de ateliere pentru a uni (<strong>Merge</strong>) sau apasă <strong>Unmerge</strong> ca să împarți în bucăți de 30 min. Dublu-click pe un slot liber creează un atelier.</p>
        </div>`;
    })() : '';

    if (!w) {
      return `${reqsHtml}${mergeHtml}
        <div class="ds-sg-card">
          <div class="group-label" style="margin:0;">Atelier selectat</div>
          <p class="muted small ds-sg-hint">Apasă pe un atelier din pagină (sau pe <strong>+ Atelier nou</strong>) pentru a edita ora, ziua și sincronizarea Joint.</p>
          <button class="btn-primary btn-sm btn-full" type="button" id="dsAddWsBtn">+ Atelier nou</button>
        </div>`;
    }
    const tr = parseTimeRangeToSlots(w.time) || { start: 4, end: 8 };
    const dIdx = docState.icn.days.indexOf(w.day);
    const jointSet = new Set(Array.isArray(w.jointAreas) ? w.jointAreas : []);
    const isJointForeign = w.ownerArea !== areaCode;
    const totalJoint = 1 + jointSet.size;
    const otherAreas = AREAS.filter(a => a.code !== w.ownerArea);
    const allParticip = [w.ownerArea, ...Array.from(jointSet)];
    const curCheck = checkGeneralWorkshopWindow(w.day, w.time);

    return `${reqsHtml}${mergeHtml}
      <div class="ds-sg-card">
        <div class="ds-ws-insp-head">
          <span class="group-label" style="margin:0;">${isJointForeign ? `Joint · coord. ${esc(w.ownerArea)}` : `Atelier ${esc(w.ownerArea)}`}</span>
          ${opts.showAdd ? '<button class="btn-secondary btn-sm" type="button" id="dsAddWsBtn" style="padding:3px 8px;">+ Nou</button>' : ''}
        </div>
        ${!curCheck.ok ? `<p class="ds-conflict-note">⚠ ${esc(curCheck.reason)} Mută-l într-un slot portocaliu de <strong>Ateliere</strong>.</p>` : ''}
        ${isJointForeign ? `<p class="ds-joint-note">Coordonat de <strong>${esc(w.ownerArea)}</strong> — orice editare se sincronizează în toate ariile incluse.</p>` : ''}
        <label class="field">
          <span>Titlu atelier (live)</span>
          <input type="text" id="dsWsTitleInp" value="${esc(w.title || '')}" />
        </label>
        <label class="field">
          <span>Zi</span>
          <select id="dsWsDaySel">
            ${docState.icn.days.map((d, di) => {
              const hasWin = dayHasWorkshopWindow(di);
              const dis = !hasWin && w.day !== d;
              return `<option value="${esc(d)}" ${w.day === d ? 'selected' : ''} ${dis ? 'disabled' : ''}>${esc(d)}${!hasWin ? ' (fără ateliere)' : ''}</option>`;
            }).join('')}
          </select>
        </label>
        <div class="ds-sg-merge-row">
          <label class="field">
            <span>De la</span>
            <select id="dsWsStartSel">
              ${SLOT_TIMES.slice(0, 32).map((t, i) => {
                const ok = dIdx >= 0 && isWorkshopAllowedRow(dIdx, i);
                const clash = ok ? findScheduleConflict(w.day, slotsToTimeRange(i, i + 1), allParticip, w.id) : null;
                const dis = (!ok || !!clash) && tr.start !== i;
                return `<option value="${i}" ${tr.start === i ? 'selected' : ''} ${dis ? 'disabled' : ''}>${t}${!ok ? ' (blocat)' : (clash ? ` (${clash.area})` : '')}</option>`;
              }).join('')}
            </select>
          </label>
          <label class="field">
            <span>Până la</span>
            <select id="dsWsEndSel">
              ${SLOT_TIMES.slice(1, 33).map((t, i) => {
                const endIdx = i + 1;
                const ok = endIdx > tr.start && dIdx >= 0 && checkWorkshopSlotAllowed(w.day, slotsToTimeRange(tr.start, endIdx), allParticip, w.id).ok;
                const dis = !ok && tr.end !== endIdx;
                return `<option value="${endIdx}" ${tr.end === endIdx ? 'selected' : ''} ${dis ? 'disabled' : ''}>${t}</option>`;
              }).join('')}
            </select>
          </label>
        </div>
        <div class="ds-joint-box">
          <div class="ds-joint-label"><span>Joint cu alte arii</span><strong>${totalJoint} / 5</strong></div>
          <div class="ds-joint-chips">
            ${otherAreas.map(a => {
              const isOn = jointSet.has(a.code);
              const pending = !isOn ? findPendingJointRequest(w.id, a.code) : null;
              const clash = !isOn ? findScheduleConflict(w.day, w.time, [a.code], w.id) : null;
              const tip = pending
                ? `Cerere Joint trimisă către ${a.code} (click pentru anulare)`
                : (clash
                  ? `Ocupat: ${a.code} are „${clash.ws.title}” (${clash.ws.time}) — click pentru a trimite cerere de Joint`
                  : (isOn ? `Click pentru a scoate ${a.code} din joint` : `Click pentru Joint cu ${a.code}`));
              return `<button type="button" class="ds-joint-chip ${isOn ? 'is-on' : ''} ${pending ? 'is-pending' : (clash ? 'is-busy' : '')}" data-ds-joint="${a.code}" title="${esc(tip)}">${a.code}${pending ? ' ⏳' : ''}</button>`;
            }).join('')}
          </div>
          <small class="muted" style="font-size:10.5px;">Apare sincron în Orar &amp; Breakdown la toate ariile alese.</small>
        </div>
        <div class="ds-sg-merge-row" style="margin-top:2px;">
          ${opts.jumpBreakdown ? '<button class="btn-secondary btn-sm" type="button" id="dsJumpBreakdownBtn">Breakdown →</button>' : '<button class="btn-secondary btn-sm" type="button" id="dsJumpAreaSchedBtn">Orar →</button>'}
          <button class="btn-danger btn-sm" type="button" id="dsDelWsBtn">Șterge</button>
        </div>
      </div>`;
  }

  function renderAreaScheduleHtml(areaObj) {
    const cs = docState.icn.colorScheme || DEFAULT_COLOR_SCHEME;
    const areaWs = getAreaWorkshops(areaObj.code);
    const activeWs = ensureActiveWorkshop(areaObj.code);

    // Build per-day composite slot maps: locked general blocks + area's own/joint workshops + empty workshop windows
    const dayTimelines = [0, 1, 2, 3].map(d => {
      const dayName = docState.icn.days[d];
      const genBlocks = docState.icn.scheduleBlocks[d] || [];
      const slots = Array.from({ length: 32 }, () => ({ type: 'free' }));

      for (const b of genBlocks) {
        for (let r = b.start; r < Math.min(32, b.start + b.span); r++) {
          slots[r] = b.cat === 'workshops' ? { type: 'ws-empty' } : { type: 'locked', blk: b };
        }
      }
      const dayWs = areaWs.filter(w => w.day === dayName);
      for (const w of dayWs) {
        const tr = parseTimeRangeToSlots(w.time);
        if (!tr) continue;
        for (let r = tr.start; r < tr.end; r++) {
          const conflict = slots[r].type === 'locked';
          slots[r] = { type: 'ws', ws: w, conflict };
        }
      }
      return slots;
    });

    const rowsHtml = TIME_SLOTS.map((slot, r) => {
      const cells = [0, 1, 2, 3].map(d => {
        const splitSet = getAreaSplitSet(areaObj.code, d);
        const cur = dayTimelines[d][r];
        const prev = r > 0 ? dayTimelines[d][r - 1] : null;
        const canMergeEmpty = cur.type === 'ws-empty' && !splitSet.has(r) && !splitSet.has(r - 1);
        const canMergeFree = cur.type === 'free' && !splitSet.has(r) && !splitSet.has(r - 1);
        const sameAsPrev = prev && prev.type === cur.type && (
          (cur.type === 'locked' && prev.blk === cur.blk) ||
          (cur.type === 'ws' && prev.ws.id === cur.ws.id) ||
          canMergeEmpty ||
          canMergeFree
        );
        if (sameAsPrev) return '';

        let endR = r + 1;
        while (endR < 32) {
          const nxt = dayTimelines[d][endR];
          const same = nxt.type === cur.type && (
            (cur.type === 'locked' && nxt.blk === cur.blk) ||
            (cur.type === 'ws' && nxt.ws.id === cur.ws.id) ||
            (cur.type === 'ws-empty' && !splitSet.has(endR) && !splitSet.has(r)) ||
            (cur.type === 'free' && !splitSet.has(endR) && !splitSet.has(r))
          );
          if (!same) break;
          endR++;
        }
        const span = endR - r;
        const rangeStr = slotsToTimeRange(r, endR);
        const isRangeSel = asSel.dayIdx === d && r <= asSel.hi && (endR - 1) >= asSel.lo;

        if (cur.type === 'locked') {
          const bg = cs[cur.blk.cat || 'free'] || '#FFFFFF';
          return `<td rowspan="${span}" class="ds-as-cell is-locked" style="background:${bg};color:${contrastText(bg)};" title="Moștenit din Program General (editează în General)">${esc(cur.blk.label || '')}</td>`;
        }
        if (cur.type === 'ws') {
          const bg = cs.workshops || '#FFBC85';
          const isSel = isRangeSel || (asSel.dayIdx < 0 && activeWs && activeWs.id === cur.ws.id);
          const jointList = Array.isArray(cur.ws.jointAreas) ? cur.ws.jointAreas.filter(Boolean) : [];
          const hasJoint = jointList.length > 0;
          const jointLabel = hasJoint ? `joint ${[cur.ws.ownerArea, ...jointList].filter(Boolean).join(' × ')}` : '';
          const warnCls = cur.conflict ? 'is-conflict' : '';
          return `<td rowspan="${span}" class="ds-as-cell is-ws ${isSel ? 'is-sel' : ''} ${warnCls}" data-as-d="${d}" data-as-r="${r}" data-as-span="${span}" data-as-ws="${esc(cur.ws.id)}" style="background:${bg};color:${contrastText(bg)};" title="${cur.conflict ? 'Atenție: se suprapune cu un bloc general! ' : ''}${hasJoint ? jointLabel + ' · ' : ''}Trage pentru Merge · Dublu-click pentru redenumire"><span class="ds-sg-txt" contenteditable="false" spellcheck="false">${esc(cur.ws.title || 'Atelier')}</span>${hasJoint ? `<em class="ds-as-joint-tag">${esc(jointLabel)}</em>` : ''}</td>`;
        }
        if (cur.type === 'ws-empty') {
          const txt = span > 1 ? `+ Atelier (${rangeStr})` : '+';
          return `<td rowspan="${span}" class="ds-as-cell is-ws-empty ${isRangeSel ? 'is-sel' : ''}" data-as-d="${d}" data-as-r="${r}" data-as-span="${span}" data-as-add-d="${d}" data-as-add-range="${rangeStr}" title="Click/trage = selectează (Unmerge/Merge) · Dublu-click = creează atelier">${txt}</td>`;
        }
        return `<td rowspan="${span}" class="ds-as-cell is-locked" style="background:#ffffff;" title="Interval liber din Program General (nu este Ateliere)"></td>`;
      }).join('');
      return `<tr><th class="ds-sg-time">${slot}</th>${cells}</tr>`;
    }).join('');

    return `
      <div class="ds-sg-layout">
        <div class="ds-sg-paper-col">
          ${a4Wrap(`
            <h2 class="ds-a4-h-center" style="margin-bottom:10px;">PROGRAM ${esc(areaObj.code)}</h2>
            <table class="ds-sched-grid">
              <thead>
                <tr>
                  <th class="ds-sg-time">Ora</th>
                  ${docState.icn.days.map(day => `<th>${esc(day)}</th>`).join('')}
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          `, 'ds-a4-schedule')}
        </div>
        <aside class="ds-sg-inspector" aria-label="Editare Orar arie">
          ${renderWorkshopInspectorCard(activeWs, areaObj.code, { showAdd: true, jumpBreakdown: true, showMerge: true })}
        </aside>
      </div>`;
  }

  function renderBreakdownHtml(areaObj) {
    const list = getAreaWorkshops(areaObj.code);
    const activeWs = ensureActiveWorkshop(areaObj.code);
    const pages = paginateWorkshops(list);
    const papersHtml = pages.length
      ? pages.map(pObj => a4Wrap(pObj.items.map(w => {
          const isSel = activeWs && activeWs.id === w.id;
          const jointList = Array.isArray(w.jointAreas) ? w.jointAreas : [];
          return `
            <section class="ds-clean-ws ${isSel ? 'is-active-ws' : ''}" data-bd-ws="${esc(w.id)}">
              <div class="ds-clean-ws-head">
                <strong data-bd-day="${esc(w.id)}">${esc(w.day)}</strong><br>
                <em><strong class="ds-bd-title" contenteditable="true" spellcheck="true" data-bd-title="${esc(w.id)}">${esc(workshopDisplayTitle(w))}</strong>, <span data-bd-time="${esc(w.id)}">${esc(w.time)}</span></em>
              </div>
              <div class="ds-clean-ws-rule"></div>
              <p class="ds-a4-p"><strong>Scop:</strong> <span class="ds-bd-scope" contenteditable="true" spellcheck="true" data-bd-scope="${esc(w.id)}">${esc(w.scope || '')}</span></p>
              <p class="ds-a4-p" style="margin-bottom:4px;"><strong>Mijloace:</strong></p>
              <ul class="ds-a4-ul ds-bd-means" contenteditable="true" spellcheck="true" data-bd-means="${esc(w.id)}">${(w.means && w.means.length ? w.means : ['']).map(m => `<li>${esc(m)}</li>`).join('')}</ul>
            </section>`;
        }).join(''))).join('')
      : a4Wrap(`<p class="ds-a4-p" style="text-align:center;color:#64748b;margin-top:80px;">Niciun atelier încă pentru <strong>${esc(areaObj.label)}</strong>.<br><br>Apasă <strong>+ Atelier nou</strong> din panoul din dreapta sau adaugă-l direct din <strong>1. Orar arie</strong>.</p>`);

    return `
      <div class="ds-sg-layout">
        <div class="ds-sg-paper-col ds-bd-stack">${papersHtml}</div>
        <aside class="ds-sg-inspector" aria-label="Editare atelier și Joint">
          ${renderWorkshopInspectorCard(activeWs, areaObj.code, { showAdd: true, jumpBreakdown: false })}
          <div class="ds-sg-card">
            <div class="group-label" style="margin:0;">Regulă paginare A4</div>
            <p class="muted small ds-sg-hint">Max <strong>2 ateliere / pagină</strong>; o zi nouă începe automat pe o pagină nouă (${pages.length || 1} pag. acum). Toți membrii pot vedea și corecta orice arie.</p>
          </div>
        </aside>
      </div>`;
  }

  function bindJointRequestsPanel(canvas, areaObj) {
    const clearHover = () => {
      canvas.querySelectorAll('.is-jr-hover').forEach(el => el.classList.remove('is-jr-hover'));
      canvas.querySelectorAll('.is-jr-time-hover').forEach(el => el.classList.remove('is-jr-time-hover'));
    };

    canvas.querySelectorAll('.ds-jr-item').forEach(card => {
      card.addEventListener('mouseenter', () => {
        clearHover();
        const day = card.dataset.jrHoverDay;
        const time = card.dataset.jrHoverTime;
        const dIdx = docState.icn.days.indexOf(day);
        const tr = parseTimeRangeToSlots(time);
        if (dIdx < 0 || !tr) return;
        // Highlight exact time slots on the ruler column
        const rows = canvas.querySelectorAll('.ds-sched-grid tbody tr');
        for (let r = tr.start; r < tr.end; r++) {
          rows[r]?.querySelector('.ds-sg-time')?.classList.add('is-jr-time-hover');
        }
        // Highlight overlapping cells on this area's schedule
        canvas.querySelectorAll(`.ds-as-cell[data-as-d="${dIdx}"]`).forEach(td => {
          const r = Number(td.dataset.asR);
          const span = Number(td.dataset.asSpan || 1);
          if (r <= tr.end - 1 && (r + span - 1) >= tr.start) td.classList.add('is-jr-hover');
        });
      });
      card.addEventListener('mouseleave', clearHover);
    });

    canvas.querySelectorAll('[data-jr-accept]').forEach(btn => {
      btn.addEventListener('click', () => {
        clearHover();
        const reqId = btn.dataset.jrAccept;
        const reqs = docState.icn.jointRequests || [];
        const req = reqs.find(r => r.id === reqId);
        if (!req) return;
        const senderWs = findWorkshopById(req.wsId);
        if (!senderWs) {
          docState.icn.jointRequests = reqs.filter(r => r.id !== reqId);
          save(true);
          renderCanvas();
          refreshAreaPillCounts(canvas);
          return toast('Atelierul nu mai există.', 'info');
        }
        if (!Array.isArray(senderWs.jointAreas)) senderWs.jointAreas = [];
        if (1 + senderWs.jointAreas.length >= 5) {
          return toast('Atelierul a atins deja limita de 5 arii Joint.', 'warn');
        }

        // Snapshot replaced/detached workshops for clean 1-click Undo
        const toArea = areaObj.code;
        const tr = parseTimeRangeToSlots(senderWs.time);
        const removedOwned = [];
        const detachedJoints = [];
        if (tr) {
          (docState.icn.workshops || []).forEach(other => {
            if (other.id === senderWs.id || other.day !== senderWs.day) return;
            const otr = parseTimeRangeToSlots(other.time);
            if (!otr || !(tr.start < otr.end && otr.start < tr.end)) return;
            if (other.ownerArea === toArea) {
              removedOwned.push(JSON.parse(JSON.stringify(other)));
            } else if ((other.jointAreas || []).includes(toArea)) {
              detachedJoints.push(other.id);
            }
          });
        }
        const removedIds = new Set(removedOwned.map(x => x.id));
        ensureSyncMeta();
        removedIds.forEach(id => { docState.icn.deletedWsIds[id] = Date.now(); });
        docState.icn.resolvedReqIds[reqId] = Date.now();
        docState.icn.workshops = docState.icn.workshops.filter(x => !removedIds.has(x.id));
        removedIds.forEach(pruneJointRequestsForWorkshop);
        detachedJoints.forEach(oid => {
          const ow = findWorkshopById(oid);
          if (ow) { ow.jointAreas = (ow.jointAreas || []).filter(c => c !== toArea); touchWorkshop(ow); }
        });

        if (!senderWs.jointAreas.includes(toArea)) senderWs.jointAreas.push(toArea);
        touchWorkshop(senderWs);
        docState.icn.jointRequests = (docState.icn.jointRequests || []).filter(r => r.id !== reqId);
        activeWsId = senderWs.id;
        syncSelectionToWorkshop(senderWs);
        save(true);
        renderCanvas();
        refreshAreaPillCounts(canvas);

        if (typeof window.elsaUndoToast === 'function' && (removedOwned.length || detachedJoints.length)) {
          window.elsaUndoToast(`Cerere Joint acceptată — sincronizat cu ${senderWs.ownerArea}`, () => {
            ensureSyncMeta();
            senderWs.jointAreas = (senderWs.jointAreas || []).filter(c => c !== toArea);
            touchWorkshop(senderWs);
            removedOwned.forEach(ro => { delete docState.icn.deletedWsIds[ro.id]; touchWorkshop(ro); });
            docState.icn.workshops.push(...removedOwned);
            detachedJoints.forEach(oid => {
              const ow = findWorkshopById(oid);
              if (ow && !(ow.jointAreas || []).includes(toArea)) { ow.jointAreas.push(toArea); touchWorkshop(ow); }
            });
            save(true);
            renderCanvas();
            refreshAreaPillCounts(canvas);
          });
        } else {
          toast(`Joint acceptat! Sincronizat live cu ${senderWs.ownerArea}.`, 'success');
        }
      });
    });

    canvas.querySelectorAll('[data-jr-decline]').forEach(btn => {
      btn.addEventListener('click', () => {
        clearHover();
        const reqId = btn.dataset.jrDecline;
        ensureSyncMeta();
        docState.icn.resolvedReqIds[reqId] = Date.now();
        docState.icn.jointRequests = (docState.icn.jointRequests || []).filter(r => r.id !== reqId);
        save(true);
        renderCanvas();
        refreshAreaPillCounts(canvas);
        toast('Cererea de Joint a fost refuzată.', 'info');
      });
    });
  }

  function bindWorkshopInspector(canvas, areaObj) {
    bindJointRequestsPanel(canvas, areaObj);
    const w = findWorkshopById(activeWsId);

    canvas.querySelector('#dsAddWsBtn')?.addEventListener('click', () => {
      const slot = findNextFreeWorkshopSlot(areaObj.code);
      if (!slot) {
        return toast('Nu mai există niciun slot liber de „Ateliere” în Program General. Adaugă mai întâi un interval Ateliere în tab-ul General.', 'warn');
      }
      const ws = createWorkshopForArea(areaObj.code, slot.day, slot.time);
      syncSelectionToWorkshop(ws);
      renderCanvas();
      refreshAreaPillCounts(canvas);
      toast(`Atelier adăugat în ${areaObj.code} (${slot.day.split(',')[0]}, ${slot.time}).`, 'success');
    });

    canvas.querySelector('#dsJumpBreakdownBtn')?.addEventListener('click', () => {
      docState.activeIcnPage = 'breakdown';
      docState.lastAreaPage = 'breakdown';
      save();
      renderAll();
    });
    canvas.querySelector('#dsJumpAreaSchedBtn')?.addEventListener('click', () => {
      syncSelectionToWorkshop(findWorkshopById(activeWsId));
      docState.activeIcnPage = 'area-schedule';
      docState.lastAreaPage = 'area-schedule';
      save();
      renderAll();
    });

    if (!w) return;

    const titleInp = canvas.querySelector('#dsWsTitleInp');
    titleInp?.addEventListener('input', () => {
      w.title = titleInp.value;
      touchWorkshop(w);
      syncJointRequestsForWorkshop(w);
      // Live update title in both Orar arie and Breakdown paper!
      canvas.querySelectorAll(`[data-as-ws="${w.id}"] .ds-sg-txt`).forEach(el => { el.textContent = w.title || 'Atelier'; });
      canvas.querySelectorAll(`[data-bd-title="${w.id}"]`).forEach(el => { el.textContent = workshopDisplayTitle(w); });
      save();
    });

    canvas.querySelector('#dsWsDaySel')?.addEventListener('change', e => {
      const nextDay = e.target.value;
      const allAreas = [w.ownerArea, ...(w.jointAreas || [])];
      const check = checkWorkshopSlotAllowed(nextDay, w.time, allAreas, w.id);
      if (!check.ok) {
        e.target.value = w.day;
        return toast(check.reason, 'warn');
      }
      w.day = nextDay;
      touchWorkshop(w);
      syncJointRequestsForWorkshop(w);
      syncSelectionToWorkshop(w);
      save(true);
      renderCanvas();
    });

    const syncTime = () => {
      const sSel = canvas.querySelector('#dsWsStartSel');
      const eSel = canvas.querySelector('#dsWsEndSel');
      const curTr = parseTimeRangeToSlots(w.time) || { start: 4, end: 8 };
      const s = Number(sSel?.value ?? curTr.start);
      let e = Number(eSel?.value ?? curTr.end);
      if (e <= s) e = Math.min(32, s + 1);
      const nextTime = slotsToTimeRange(s, e);
      const allAreas = [w.ownerArea, ...(w.jointAreas || [])];
      const check = checkWorkshopSlotAllowed(w.day, nextTime, allAreas, w.id);
      if (!check.ok) {
        if (sSel) sSel.value = String(curTr.start);
        if (eSel) eSel.value = String(curTr.end);
        return toast(check.reason, 'warn');
      }
      w.time = nextTime;
      touchWorkshop(w);
      syncJointRequestsForWorkshop(w);
      syncSelectionToWorkshop(w);
      save(true);
      renderCanvas();
    };
    canvas.querySelector('#dsWsStartSel')?.addEventListener('change', syncTime);
    canvas.querySelector('#dsWsEndSel')?.addEventListener('change', syncTime);

    canvas.querySelectorAll('[data-ds-joint]').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.dsJoint;
        if (!Array.isArray(w.jointAreas)) w.jointAreas = [];
        if (!Array.isArray(docState.icn.jointRequests)) docState.icn.jointRequests = [];
        const idx = w.jointAreas.indexOf(code);
        if (idx >= 0) {
          w.jointAreas.splice(idx, 1);
          touchWorkshop(w);
          toast(`Eliminat ${code} din joint.`, 'info');
        } else {
          const existingReq = findPendingJointRequest(w.id, code);
          if (existingReq) {
            ensureSyncMeta();
            docState.icn.resolvedReqIds[existingReq.id] = Date.now();
            docState.icn.jointRequests = docState.icn.jointRequests.filter(r => r.id !== existingReq.id);
            toast(`Cerere Joint anulată pentru ${code}.`, 'info');
            save(true);
            renderCanvas();
            refreshAreaPillCounts(canvas);
            return;
          }
          if (1 + w.jointAreas.length >= 5) {
            return toast('Maxim 5 arii pot participa la același atelier Joint.', 'warn');
          }
          const clash = findScheduleConflict(w.day, w.time, [code], w.id);
          if (clash) {
            docState.icn.jointRequests.push({
              id: `jr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
              wsId: w.id,
              fromArea: areaObj.code,
              toArea: code,
              day: w.day,
              time: w.time,
              wsTitle: w.title,
              createdAt: Date.now()
            });
            save(true);
            renderCanvas();
            refreshAreaPillCounts(canvas);
            return toast(`Cerere de Joint trimisă către ${code} (${w.day.split(',')[0]}, ${w.time}).`, 'info');
          }
          w.jointAreas.push(code);
          touchWorkshop(w);
          toast(`Sincronizat Joint cu ${code}!`, 'success');
        }
        save(true);
        renderCanvas();
        refreshAreaPillCounts(canvas);
      });
    });

    canvas.querySelector('#dsDelWsBtn')?.addEventListener('click', () => {
      const snapshot = JSON.parse(JSON.stringify(w));
      ensureSyncMeta();
      docState.icn.deletedWsIds[w.id] = Date.now();
      const idx = docState.icn.workshops.findIndex(x => x.id === w.id);
      if (idx >= 0) docState.icn.workshops.splice(idx, 1);
      pruneJointRequestsForWorkshop(w.id);
      activeWsId = '';
      asSel = { dayIdx: -1, lo: -1, hi: -1 };
      save(true);
      renderCanvas();
      refreshAreaPillCounts(canvas);
      if (typeof window.elsaUndoToast === 'function') {
        window.elsaUndoToast(`Atelier „${snapshot.title}” șters`, () => {
          delete docState.icn.deletedWsIds[snapshot.id];
          touchWorkshop(snapshot);
          docState.icn.workshops.push(snapshot);
          activeWsId = snapshot.id;
          save(true);
          renderCanvas();
          refreshAreaPillCounts(canvas);
        });
      } else {
        toast('Atelier șters.', 'info');
      }
    });
  }

  function bindAreaScheduleAndBreakdown(canvas, areaObj, pg) {
    if (asAbort) asAbort.abort();
    asAbort = new AbortController();
    const { signal } = asAbort;
    bindWorkshopInspector(canvas, areaObj);

    const syncAsSelectionUI = () => {
      canvas.querySelectorAll('.ds-as-cell[data-as-d]').forEach(td => {
        const d = Number(td.dataset.asD);
        const r = Number(td.dataset.asR);
        const span = Number(td.dataset.asSpan || 1);
        const on = asSel.dayIdx === d && r <= asSel.hi && (r + span - 1) >= asSel.lo;
        td.classList.toggle('is-sel', on);
      });
      const ms = computeAreaMergeState(areaObj.code);
      const lbl = canvas.querySelector('#dsAsSelLabel');
      const mBtn = canvas.querySelector('#dsAsMergeBtn');
      const uBtn = canvas.querySelector('#dsAsUnmergeBtn');
      if (lbl) lbl.textContent = ms.label;
      if (mBtn) mBtn.disabled = !ms.canMerge;
      if (uBtn) uBtn.disabled = !ms.canUnmerge;
    };

    const bindAreaScheduleInspectorOnly = () => {
      bindWorkshopInspector(canvas, areaObj);
      canvas.querySelector('#dsAsMergeBtn')?.addEventListener('click', doAsMerge);
      canvas.querySelector('#dsAsUnmergeBtn')?.addEventListener('click', doAsUnmerge);
      canvas.querySelector('#dsAsCreateSelBtn')?.addEventListener('click', doAsCreateSel);
    };

    const doAsMerge = () => {
      if (asSel.dayIdx < 0 || asSel.hi <= asSel.lo) return;
      const d = asSel.dayIdx;
      const dayName = docState.icn.days[d];
      const removeRows = [];
      for (let r = asSel.lo; r <= asSel.hi; r++) removeRows.push(r);
      const rngStr = slotsToTimeRange(asSel.lo, asSel.hi + 1);
      const genCheck = checkGeneralWorkshopWindow(dayName, rngStr);
      if (!genCheck.ok) {
        return toast(genCheck.reason, 'warn');
      }
      const overlapping = getAreaWorkshops(areaObj.code).filter(w => {
        if (w.day !== dayName) return false;
        const tr = parseTimeRangeToSlots(w.time);
        return tr && tr.start <= asSel.hi && (tr.end - 1) >= asSel.lo;
      });

      if (!overlapping.length) {
        const clash = findScheduleConflict(dayName, rngStr, [areaObj.code]);
        if (clash) {
          return toast(`Conflict: ${areaObj.code} are deja „${clash.ws.title}” (${clash.ws.time}).`, 'warn');
        }
        updateAreaSplits(areaObj.code, d, [], removeRows);
        createWorkshopForArea(areaObj.code, dayName, rngStr);
        toast(`Atelier creat & unit pe ${rngStr}!`, 'success');
      } else {
        const primary = overlapping[0];
        const removed = overlapping.slice(1);
        const jointInRemoved = removed.find(x => (x.jointAreas || []).length > 0 || x.ownerArea !== areaObj.code);
        if (jointInRemoved) {
          return toast(`Nu poți uni peste atelierul Joint „${jointInRemoved.title}” (${jointInRemoved.ownerArea}). Scoate-l din Joint sau ajustează-l separat.`, 'warn');
        }
        const removedIds = new Set(removed.map(x => x.id));
        // Validate primary + ALL its Joint partners against every non-merged workshop!
        const checkAreas = [primary.ownerArea, ...(primary.jointAreas || [])];
        const trNew = parseTimeRangeToSlots(rngStr);
        const partnerClash = (docState.icn.workshops || []).find(other => {
          if (other.id === primary.id || removedIds.has(other.id) || other.day !== dayName) return false;
          const otr = parseTimeRangeToSlots(other.time);
          if (!otr || !(trNew.start < otr.end && otr.start < trNew.end)) return false;
          const oa = [other.ownerArea, ...(other.jointAreas || [])];
          return oa.some(c => checkAreas.includes(c));
        });
        if (partnerClash) {
          const hitA = [partnerClash.ownerArea, ...(partnerClash.jointAreas || [])].find(c => checkAreas.includes(c));
          return toast(`Nu se poate extinde: ${hitA} are deja „${partnerClash.title}” (${partnerClash.time}).`, 'warn');
        }
        updateAreaSplits(areaObj.code, d, [], removeRows);
        primary.time = rngStr;
        touchWorkshop(primary);
        syncJointRequestsForWorkshop(primary);
        activeWsId = primary.id;
        if (removed.length) {
          const snap = JSON.parse(JSON.stringify(removed));
          ensureSyncMeta();
          removedIds.forEach(id => { docState.icn.deletedWsIds[id] = Date.now(); pruneJointRequestsForWorkshop(id); });
          docState.icn.workshops = docState.icn.workshops.filter(x => !removedIds.has(x.id));
          if (typeof window.elsaUndoToast === 'function') {
            window.elsaUndoToast(`${removed.length} atelier(e) unite în „${primary.title}”`, () => {
              snap.forEach(s => { delete docState.icn.deletedWsIds[s.id]; touchWorkshop(s); });
              docState.icn.workshops.push(...snap);
              save(true);
              renderCanvas();
              refreshAreaPillCounts(canvas);
            });
          }
        } else {
          toast(`Interval unit: ${rngStr}`, 'success');
        }
      }
      save(true);
      renderCanvas();
      refreshAreaPillCounts(canvas);
    };

    const doAsUnmerge = () => {
      if (asSel.dayIdx < 0 || asSel.hi <= asSel.lo) return;
      const d = asSel.dayIdx;
      const dayName = docState.icn.days[d];
      const addRows = [];
      for (let r = asSel.lo; r <= asSel.hi; r++) addRows.push(r);
      updateAreaSplits(areaObj.code, d, addRows, []);

      const exactWs = getAreaWorkshops(areaObj.code).find(w => {
        if (w.day !== dayName) return false;
        const tr = parseTimeRangeToSlots(w.time);
        return tr && tr.start === asSel.lo && tr.end - 1 === asSel.hi;
      });
      if (exactWs) {
        exactWs.time = slotsToTimeRange(asSel.lo, asSel.lo + 1);
        touchWorkshop(exactWs);
        syncJointRequestsForWorkshop(exactWs);
        activeWsId = exactWs.id;
      }
      asSel.hi = asSel.lo;
      save(true);
      renderCanvas();
      toast('Interval împărțit în sloturi de 30 min (Unmerge)!', 'info');
    };

    const doAsCreateSel = () => {
      if (asSel.dayIdx < 0) return;
      const day = docState.icn.days[asSel.dayIdx];
      const rngStr = slotsToTimeRange(asSel.lo, asSel.hi + 1);
      const check = checkWorkshopSlotAllowed(day, rngStr, [areaObj.code]);
      if (!check.ok) return toast(check.reason, 'warn');
      const ws = createWorkshopForArea(areaObj.code, day, rngStr);
      syncSelectionToWorkshop(ws);
      renderCanvas();
      refreshAreaPillCounts(canvas);
      canvas.querySelector('#dsWsTitleInp')?.focus();
      canvas.querySelector('#dsWsTitleInp')?.select();
    };

    if (pg === 'area-schedule') {
      canvas.querySelector('#dsAsMergeBtn')?.addEventListener('click', doAsMerge);
      canvas.querySelector('#dsAsUnmergeBtn')?.addEventListener('click', doAsUnmerge);
      canvas.querySelector('#dsAsCreateSelBtn')?.addEventListener('click', doAsCreateSel);

      // Unified drag-select on all unlocked cells (workshops + empty slots)
      canvas.querySelectorAll('.ds-as-cell[data-as-d]').forEach(td => {
        td.addEventListener('pointerdown', e => {
          if (e.button !== 0) return;
          const editSpan = td.querySelector('.ds-sg-txt');
          if (editSpan && editSpan.contentEditable === 'true') return;
          e.preventDefault();
          const d = Number(td.dataset.asD);
          const r = Number(td.dataset.asR);
          const span = Number(td.dataset.asSpan || 1);
          if (td.dataset.asWs) activeWsId = td.dataset.asWs;

          if (e.shiftKey && asSel.dayIdx === d) {
            const newLo = Math.min(asSel.lo, r);
            const newHi = Math.max(asSel.hi, r + span - 1);
            // Block crossing locked general rows
            let blocked = false;
            for (let k = newLo; k <= newHi; k++) if (isGeneralLockedRow(d, k)) { blocked = true; break; }
            if (!blocked) { asSel.lo = newLo; asSel.hi = newHi; }
            syncAsSelectionUI();
            return;
          }
          asDrag = { active: true, anchorDay: d, anchorLo: r, anchorHi: r + span - 1 };
          asSel = { dayIdx: d, lo: r, hi: r + span - 1 };
          syncAsSelectionUI();
        });
      });

      window.addEventListener('pointermove', e => {
        if (!asDrag.active) return;
        const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.ds-as-cell[data-as-d]');
        if (!hit || Number(hit.dataset.asD) !== asDrag.anchorDay) return;
        const d = asDrag.anchorDay;
        const r = Number(hit.dataset.asR);
        const span = Number(hit.dataset.asSpan || 1);
        const newLo = Math.min(asDrag.anchorLo, r);
        const newHi = Math.max(asDrag.anchorHi, r + span - 1);
        for (let k = newLo; k <= newHi; k++) if (isGeneralLockedRow(d, k)) return;
        if (newLo !== asSel.lo || newHi !== asSel.hi) {
          asSel.lo = newLo;
          asSel.hi = newHi;
          syncAsSelectionUI();
        }
      }, { signal });

      window.addEventListener('pointerup', () => {
        if (!asDrag.active) return;
        asDrag.active = false;
        syncAsSelectionUI();
        // Refresh ONLY the inspector panel when selection/workshop actually changed (zero flicker/animation!)
        const insp = canvas.querySelector('.ds-sg-inspector');
        if (insp) {
          const nextKey = `${areaObj.code}|${activeWsId}|${asSel.dayIdx}|${asSel.lo}|${asSel.hi}|${getPendingJointRequestsFor(areaObj.code).length}`;
          if (insp.dataset.inspKey !== nextKey) {
            insp.dataset.inspKey = nextKey;
            insp.innerHTML = renderWorkshopInspectorCard(findWorkshopById(activeWsId), areaObj.code, { showAdd: true, jumpBreakdown: true, showMerge: true });
            bindAreaScheduleInspectorOnly();
          }
        }
      }, { signal });

      canvas.querySelectorAll('[data-as-ws]').forEach(td => {
        td.addEventListener('dblclick', e => {
          e.preventDefault();
          const ws = findWorkshopById(td.dataset.asWs);
          const span = td.querySelector('.ds-sg-txt');
          if (!ws || !span) return;
          activeWsId = ws.id;
          span.contentEditable = 'true';
          td.classList.add('is-editing');
          span.focus();
          const onIn = () => {
            ws.title = span.textContent || '';
            touchWorkshop(ws);
            const ti = canvas.querySelector('#dsWsTitleInp');
            if (ti) ti.value = ws.title;
            save();
          };
          const done = () => {
            span.removeEventListener('input', onIn);
            span.removeEventListener('keydown', onK);
            span.contentEditable = 'false';
            td.classList.remove('is-editing');
            ws.title = (span.textContent || '').trim() || 'Atelier';
            touchWorkshop(ws);
            span.textContent = ws.title;
            save(true);
          };
          const onK = ev => { if (ev.key === 'Enter') { ev.preventDefault(); span.blur(); } };
          span.addEventListener('input', onIn);
          span.addEventListener('keydown', onK);
          span.addEventListener('blur', done, { once: true });
        });
      });

      canvas.querySelectorAll('[data-as-add-d]').forEach(td => {
        td.addEventListener('dblclick', () => {
          const day = docState.icn.days[Number(td.dataset.asAddD)];
          const rngStr = td.dataset.asAddRange || '10:00-12:00';
          const check = checkWorkshopSlotAllowed(day, rngStr, [areaObj.code]);
          if (!check.ok) return toast(check.reason, 'warn');
          const ws = createWorkshopForArea(areaObj.code, day, rngStr);
          syncSelectionToWorkshop(ws);
          renderCanvas();
          refreshAreaPillCounts(canvas);
          canvas.querySelector('#dsWsTitleInp')?.focus();
          canvas.querySelector('#dsWsTitleInp')?.select();
        });
      });
    } else if (pg === 'breakdown') {
      canvas.querySelectorAll('[data-bd-ws]').forEach(sec => {
        sec.addEventListener('click', () => {
          if (activeWsId === sec.dataset.bdWs) return;
          activeWsId = sec.dataset.bdWs;
          // Refresh only inspector + active highlight without losing focus inside contenteditable!
          canvas.querySelectorAll('.ds-clean-ws').forEach(s => s.classList.toggle('is-active-ws', s.dataset.bdWs === activeWsId));
          const insp = canvas.querySelector('.ds-sg-inspector');
          if (insp) {
            const w = findWorkshopById(activeWsId);
            const firstCard = insp.querySelector('.ds-sg-card');
            if (firstCard) {
              firstCard.outerHTML = renderWorkshopInspectorCard(w, areaObj.code, { showAdd: true, jumpBreakdown: false });
              bindWorkshopInspector(canvas, areaObj);
            }
          }
        });
      });

      canvas.querySelectorAll('[data-bd-title]').forEach(el => {
        el.addEventListener('input', () => {
          const ws = findWorkshopById(el.dataset.bdTitle);
          if (!ws) return;
          ws.title = (el.textContent || '').replace(/\s*\(joint [^)]+\)\s*/i, '').trim();
          touchWorkshop(ws);
          const ti = canvas.querySelector('#dsWsTitleInp');
          if (ti && activeWsId === ws.id) ti.value = ws.title;
          save();
        });
      });

      canvas.querySelectorAll('[data-bd-scope]').forEach(el => {
        el.addEventListener('input', () => {
          const ws = findWorkshopById(el.dataset.bdScope);
          if (!ws) return;
          ws.scope = el.textContent || '';
          touchWorkshop(ws);
          save();
        });
      });

      canvas.querySelectorAll('[data-bd-means]').forEach(ul => {
        ul.addEventListener('input', () => {
          const ws = findWorkshopById(ul.dataset.bdMeans);
          if (!ws) return;
          const items = Array.from(ul.querySelectorAll('li')).map(li => (li.textContent || '').trim()).filter(Boolean);
          ws.means = items.length ? items : [ul.textContent.trim()].filter(Boolean);
          touchWorkshop(ws);
          save();
        });
      });
    }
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
    } else if (pg === 'letter') {
      const sigUrl = docState.icn.signatures?.main || '';
      const letterInner = `
        <div class="ds-a4-editable" id="dsEditableBody" contenteditable="true" spellcheck="true">${docState.icn.openingLetterHtml || defaultOpeningLetterHtml()}</div>
        <div class="ds-a4-sign">
          ${sigUrl ? `<img class="ds-a4-sig-img" src="${esc(sigUrl)}" alt="Semnătură" />` : `<div class="ds-a4-sig-empty">Spațiu semnătură</div>`}
          <div class="ds-sig-line-name" id="dsSignName" contenteditable="true" spellcheck="false">${esc(docState.icn.openingSignName || `Biroul Național ${docState.icn.term}`)}</div>
          <div class="ds-sig-line-role" id="dsSignRole" contenteditable="true" spellcheck="false">${esc(docState.icn.openingSignRole || `Biroul Național ELSA România ${docState.icn.term}`)}</div>
        </div>`;
      bodyHtml = renderTextPageWithInspector('letter', letterInner, { sigKey: 'main', canReset: true });
    } else if (pg === 'info-icn') {
      const inner = `<div class="ds-a4-editable" id="dsEditableBody" contenteditable="true" spellcheck="true">${docState.icn.infoIcnHtml || defaultInfoIcnHtml(docState.icn.edition)}</div>`;
      bodyHtml = renderTextPageWithInspector('info-icn', inner, { canReset: true });
    } else if (pg === 'info-spirit') {
      const inner = `<div class="ds-a4-editable" id="dsEditableBody" contenteditable="true" spellcheck="true">${docState.icn.infoSpiritHtml || defaultInfoSpiritHtml()}</div>`;
      bodyHtml = renderTextPageWithInspector('info-spirit', inner, { canReset: true });
    } else if (pg === 'areas-list') {
      const names = docState.icn.areaNames || (docState.icn.areaNames = defaultAreaNames());
      const inner = `
        <h2 class="ds-sec-title">Următoarele Ateliere de Lucru vor fi susținute la această Întrunire a Consiliului Național ELSA România:</h2>
        <ul class="ds-a4-ul ds-areas-ul">
          ${AREAS.map(a => `
            <li>
              <strong>${esc(a.label)}:</strong> Susținut de ${esc(a.roRole)}, <span class="ds-inline-name" contenteditable="true" data-ds-area-name="${a.code}" spellcheck="false">${esc(names[a.code] || a.defName)}</span>, la care vor participa ${esc(a.members)}.
            </li>`).join('')}
        </ul>`;
      bodyHtml = renderTextPageWithInspector('areas-list', inner, { showSyncBoard: true, canReset: true });
    } else if (pg === 'area-schedule') {
      bodyHtml = renderAreaScheduleHtml(areaObj);
    } else if (pg === 'area-letter') {
      const sigUrl = docState.icn.signatures?.[areaObj.code] || '';
      const signName = docState.icn.areaNames?.[areaObj.code] || areaObj.defName;
      const signRole = docState.icn.areaSignRoles?.[areaObj.code] || `${areaObj.roRole} ${docState.icn.term}`;
      const letterInner = `
        <div class="ds-a4-editable" id="dsAreaLetterBody" contenteditable="true" spellcheck="true">${getAreaLetterHtml(areaObj)}</div>
        <div class="ds-a4-sign">
          ${sigUrl ? `<img class="ds-a4-sig-img" src="${esc(sigUrl)}" alt="Semnătură ${esc(areaObj.code)}" />` : `<div class="ds-a4-sig-empty">Spațiu semnătură</div>`}
          <div class="ds-sig-line-name" id="dsAreaSignName" contenteditable="true" spellcheck="false">${esc(signName)},</div>
          <div class="ds-sig-line-role" id="dsAreaSignRole" contenteditable="true" spellcheck="false">${esc(signRole)}</div>
        </div>`;
      bodyHtml = renderTextPageWithInspector('area-letter', letterInner, { sigKey: areaObj.code, showSyncBoard: true, canReset: true });
    } else {
      bodyHtml = renderBreakdownHtml(areaObj);
    }

    const isWide = docState.activeTpl === 'icn' && pg !== 'covers';
    canvas.innerHTML = `${topBar}<div class="ds-pages-scroll" id="dsPagesScroll"><div class="ds-pages-stack ${isWide ? 'is-wide' : ''}">${bodyHtml}</div></div>`;

    canvas.querySelectorAll('[data-ds-scope]').forEach(btn => btn.addEventListener('click', () => {
      const scope = btn.dataset.dsScope;
      docState.activeScope = scope;
      asSel = { dayIdx: -1, lo: -1, hi: -1 };
      if (scope === 'GENERAL') {
        docState.activeIcnPage = GENERAL_KEYS.has(docState.lastGeneralPage) ? docState.lastGeneralPage : 'covers';
      } else {
        docState.activeArea = scope;
        docState.activeIcnPage = AREA_KEYS.has(docState.lastAreaPage) ? docState.lastAreaPage : 'area-schedule';
      }
      save(false, true);
      renderAll();
      document.getElementById('dsPagesScroll')?.scrollTo({ top: 0, behavior: 'auto' });
    }));
    canvas.querySelector('#dsStripNewDoc')?.addEventListener('click', createLiveGoogleDocNow);
    canvas.querySelector('#dsStripPrintBtn')?.addEventListener('click', openFullPrintPdf);
    bindReviewToggle(canvas);

    // Zoom controls (Fit / 100% / − / + / Ctrl+Wheel)
    const setZoom = (mode, level) => {
      docState.zoomMode = mode;
      if (typeof level === 'number') docState.zoomLevel = Math.max(0.4, Math.min(1.6, Math.round(level * 20) / 20));
      save(false, true);
      fitA4Frames();
    };
    canvas.querySelector('#dsZoomOutBtn')?.addEventListener('click', () => {
      const base = getZoomMode() === 'fit' ? lastComputedScale : getZoomLevel();
      setZoom('manual', base - 0.15);
    });
    canvas.querySelector('#dsZoomInBtn')?.addEventListener('click', () => {
      const base = getZoomMode() === 'fit' ? lastComputedScale : getZoomLevel();
      setZoom('manual', base + 0.15);
    });
    canvas.querySelector('#dsZoomPct')?.addEventListener('click', () => setZoom('manual', 1));
    canvas.querySelector('#dsZoomFitBtn')?.addEventListener('click', () => setZoom('fit'));
    canvas.querySelector('#dsPagesScroll')?.addEventListener('wheel', e => {
      if (!e.ctrlKey && !e.metaKey) return;
      if (docState.activeTpl === 'icn' && docState.activeIcnPage === 'covers') return;
      e.preventDefault();
      const base = getZoomMode() === 'fit' ? lastComputedScale : getZoomLevel();
      setZoom('manual', base + (e.deltaY < 0 ? 0.1 : -0.1));
    }, { passive: false });

    // Bind Faza 4: A4 inline editing, quick formatting, signatures & Board name sync
    const editBody = canvas.querySelector('#dsEditableBody');
    if (editBody) {
      let lastH = editBody.closest('.ds-a4')?.scrollHeight || 1060;
      editBody.addEventListener('input', () => {
        if (pg === 'letter') { docState.icn.openingLetterHtml = editBody.innerHTML; touchField('openingLetterHtml'); }
        else if (pg === 'info-icn') { docState.icn.infoIcnHtml = editBody.innerHTML; touchField('infoIcnHtml'); }
        else if (pg === 'info-spirit') { docState.icn.infoSpiritHtml = editBody.innerHTML; touchField('infoSpiritHtml'); }
        save();
        const curH = editBody.closest('.ds-a4')?.scrollHeight || lastH;
        if (Math.abs(curH - lastH) > 18) { lastH = curH; fitA4Frames(); }
      });
    }
    canvas.querySelector('#dsSignName')?.addEventListener('input', e => {
      docState.icn.openingSignName = e.target.textContent || '';
      touchField('openingSignName');
      save();
    });
    canvas.querySelector('#dsSignRole')?.addEventListener('input', e => {
      docState.icn.openingSignRole = e.target.textContent || '';
      touchField('openingSignRole');
      save();
    });
    canvas.querySelectorAll('[data-ds-area-name]').forEach(el => {
      el.addEventListener('input', () => {
        docState.icn.areaNames[el.dataset.dsAreaName] = el.textContent || '';
        touchField(`areaNames:${el.dataset.dsAreaName}`);
        save();
      });
    });
    canvas.querySelectorAll('[data-ds-cmd]').forEach(btn => {
      btn.addEventListener('mousedown', e => e.preventDefault()); // keep selection inside contenteditable!
      btn.addEventListener('click', () => {
        document.execCommand(btn.dataset.dsCmd, false, null);
        (editBody || areaLetterBody)?.dispatchEvent(new Event('input'));
      });
    });
    const areaLetterBody = canvas.querySelector('#dsAreaLetterBody');
    if (areaLetterBody) {
      let lastH = areaLetterBody.closest('.ds-a4')?.scrollHeight || 1123;
      areaLetterBody.addEventListener('input', () => {
        docState.icn.areaLettersHtml[areaObj.code] = areaLetterBody.innerHTML;
        touchField(`areaLettersHtml:${areaObj.code}`);
        save();
        const curH = areaLetterBody.closest('.ds-a4')?.scrollHeight || lastH;
        if (Math.abs(curH - lastH) > 18) { lastH = curH; fitA4Frames(); }
      });
    }
    canvas.querySelector('#dsAreaSignName')?.addEventListener('input', e => {
      docState.icn.areaNames[areaObj.code] = (e.target.textContent || '').replace(/,\s*$/, '').trim();
      touchField(`areaNames:${areaObj.code}`);
      save();
    });
    canvas.querySelector('#dsAreaSignRole')?.addEventListener('input', e => {
      docState.icn.areaSignRoles[areaObj.code] = e.target.textContent || '';
      touchField(`areaSignRoles:${areaObj.code}`);
      save();
    });
    canvas.querySelectorAll('[data-ds-sig-upload]').forEach(inp => {
      inp.addEventListener('change', async () => {
        const f = inp.files?.[0];
        if (!f || !f.type.startsWith('image/')) return;
        const key = inp.dataset.dsSigUpload;
        try {
          let finalUrl = '';
          if (window.ELSA_API?.accessToken) {
            toast(`Se încarcă semnătura în Drive (${f.name})...`, 'info');
            const uploaded = await window.ELSA_API.uploadOriginalAssetToDrive(f, window.ELSA_API.loadConfig(), 'covers');
            finalUrl = uploaded?.url || '';
          }
          if (!finalUrl) finalUrl = await readFileOriginalDataUrl(f);
          if (!docState.icn.signatures) docState.icn.signatures = { main: '' };
          docState.icn.signatures[key] = finalUrl;
          touchField(`signatures:${key}`);
          save(true);
          renderCanvas();
          toast(`Semnătură salvată la calitate originală${finalUrl.startsWith('http') ? ' (Drive — vizibilă tuturor)' : ''}!`, 'success');
        } catch (_) {
          toast('Nu s-a putut citi fișierul semnăturii.', 'warn');
        }
      });
    });
    canvas.querySelectorAll('[data-ds-sig-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.dsSigDel;
        if (docState.icn.signatures) docState.icn.signatures[key] = '';
        touchField(`signatures:${key}`);
        save(true);
        renderCanvas();
      });
    });
    canvas.querySelector('#dsSyncBoardNamesBtn')?.addEventListener('click', () => {
      const fromCms = readBoardNamesFromCms();
      const count = Object.keys(fromCms).length;
      if (!count) return toast('Nu există nume completate încă în National Board (CMS).', 'info');
      Object.keys(fromCms).forEach(code => {
        docState.icn.areaNames[code] = fromCms[code];
        touchField(`areaNames:${code}`);
      });
      save(true);
      renderCanvas();
      toast(`${count} nume preluate din National Board!`, 'success');
    });
    canvas.querySelector('[data-ds-reset-page]')?.addEventListener('click', () => {
      if (pg === 'letter') { docState.icn.openingLetterHtml = defaultOpeningLetterHtml(); touchField('openingLetterHtml'); }
      else if (pg === 'info-icn') { docState.icn.infoIcnHtml = defaultInfoIcnHtml(docState.icn.edition); touchField('infoIcnHtml'); }
      else if (pg === 'info-spirit') { docState.icn.infoSpiritHtml = defaultInfoSpiritHtml(); touchField('infoSpiritHtml'); }
      else if (pg === 'areas-list') { docState.icn.areaNames = defaultAreaNames(); AREAS.forEach(a => touchField(`areaNames:${a.code}`)); }
      else if (pg === 'area-letter') { docState.icn.areaLettersHtml[areaObj.code] = defaultAreaLetterHtml(areaObj); touchField(`areaLettersHtml:${areaObj.code}`); }
      save(true);
      renderCanvas();
      toast('Textul paginii a fost restabilit din template.', 'info');
    });

    // Bind Faza 2 + 6: Covers upload (original binary -> Drive ELSA_CMS_DATA/covers) + drag & drop + delete
    const applyCoverFile = async (key, file) => {
      if (!file || !file.type.startsWith('image/')) return;
      try {
        let finalUrl = '';
        if (window.ELSA_API?.accessToken) {
          toast(`Se urcă coperta ${key === 'main' ? 'principală' : key} în Google Drive...`, 'info');
          const uploaded = await window.ELSA_API.uploadOriginalAssetToDrive(file, window.ELSA_API.loadConfig(), 'covers');
          finalUrl = uploaded?.url || '';
        }
        if (!finalUrl) finalUrl = await readFileOriginalDataUrl(file);
        docState.icn.covers[key] = finalUrl;
        touchField(`covers:${key}`);
        save(true);
        renderCanvas();
        toast(`Coperta ${key === 'main' ? 'principală' : key} salvată la calitate originală${finalUrl.startsWith('http') ? ' (Drive — vizibilă tuturor)' : ''}!`, 'success');
      } catch (err) {
        toast(`Copertă: ${err.message || 'Nu s-a putut încărca.'}`, 'warn');
      }
    };
    canvas.querySelectorAll('[data-cover-upload]').forEach(inp => {
      inp.addEventListener('change', () => applyCoverFile(inp.dataset.coverUpload, inp.files?.[0]));
    });
    canvas.querySelectorAll('[data-cover-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.coverDel;
        docState.icn.covers[key] = '';
        touchField(`covers:${key}`);
        save(true);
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
      touchField('covers:main');
      AREAS.forEach(a => { docState.icn.covers[a.code] = ''; touchField(`covers:${a.code}`); });
      save(true);
      renderCanvas();
      toast('Coperțile au fost golite.', 'info');
    });
    if (pg === 'general-schedule') bindGeneralSchedule(canvas);
    if (pg === 'area-schedule' || pg === 'breakdown') bindAreaScheduleAndBreakdown(canvas, areaObj, pg);
    ensureA4ResizeObserver();
    fitA4Frames();
    requestAnimationFrame(fitA4Frames);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(fitA4Frames));
    }
  }

  async function createLiveGoogleDocNow() {
    if (!window.ELSA_API?.accessToken) {
      return toast('Conectează-te cu Google pentru a genera copia în Google Docs.', 'warn');
    }
    const title = activeDocTitle();
    try {
      toast('Se creează copia în Google Docs...', 'info');
      const cfg = window.ELSA_API.loadConfig();
      const html = docState.activeTpl === 'report'
        ? `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family: Times New Roman;"><h1 align="center"><font face="Times New Roman" color="#092F87">${esc(title)}</font></h1></body></html>`
        : buildCleanGoogleDocsHtml(title, '');
      const gdoc = await window.ELSA_API.createGoogleDocFromHtml(cfg, title, html);
      docState.liveDocs.unshift({ id: gdoc.id, title: gdoc.name, url: gdoc.url, deadline: '' });
      save(true);
      window.ELSA_API.saveGeneratedDocsToDrive(cfg, docState.liveDocs).catch(() => {});
      renderCanvas();
      window.open(gdoc.url, '_blank', 'noopener');
      toast('Google Doc creat în tab nou!', 'success');
    } catch (err) {
      toast(`Google Doc: ${err.message || 'Eroare la creare.'}`, 'warn');
    }
  }

  function openNewDocSetup() {
    const modal = document.getElementById('formModal');
    modal.querySelector('.modal-dialog')?.classList.remove('pm-task-dialog');
    const form = document.getElementById('formModalBody');
    const meta = currentUserMeta();
    document.getElementById('formModalTitle').textContent = 'Creează Document';
    const selectedAreas = new Set();
    form.innerHTML = `
      <label class="field"><span>Template</span>
        <select id="dsSetupTpl">
          <option value="icn">Materiale de Lucru (ICN)</option>
          <option value="report">Activity Report</option>
          <option value="note">Document / Notă liberă</option>
        </select>
      </label>
      <div id="dsSetupNoteFields" class="is-hidden">
        <label class="field"><span>Titlu document</span><input type="text" id="dsSetupTitle" placeholder="Ex: Memo parteneri primăvară" /></label>
      </div>
      <div id="dsSetupIcnFields">
        <div class="form-grid-2">
          <label class="field"><span>Ediție</span><input type="text" id="dsSetupEd" value="${esc(docState.icn.edition)}" /></label>
          <label class="field"><span id="dsSetupLocLbl">Locație</span><input type="text" id="dsSetupLoc" value="${esc(docState.icn.location)}" /></label>
        </div>
        <label class="field"><span>Deadline pentru BN</span><input type="date" id="dsSetupDue" value="${new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)}" /></label>
      </div>
      <div id="dsSetupVisWrap" class="is-hidden">
        <label class="field"><span>Vizibilitate</span>
          <select id="dsSetupVis">
            <option value="private">Profilul ariei (privat · ${esc(meta.docCode)})</option>
            <option value="shared">Partajat cu colegii</option>
          </select>
        </label>
        <div id="dsSetupShareAreas" class="is-hidden">
          <span class="group-label" style="display:block;margin:8px 0 6px;">Arii cu acces (gol = tot BN)</span>
          <div class="ds-share-chips">
            ${AREAS.map(a => `<button type="button" class="ds-share-chip" data-setup-area="${a.code}">${a.code}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="panel-actions" style="justify-content:flex-end;gap:8px;margin-top:12px;">
        <button class="btn-primary btn-sm" type="submit">Creează</button>
      </div>
    `;
    const tplSel = form.querySelector('#dsSetupTpl');
    const icnFields = form.querySelector('#dsSetupIcnFields');
    const noteFields = form.querySelector('#dsSetupNoteFields');
    const visWrap = form.querySelector('#dsSetupVisWrap');
    const visSel = form.querySelector('#dsSetupVis');
    const shareWrap = form.querySelector('#dsSetupShareAreas');
    const titleInp = form.querySelector('#dsSetupTitle');
    const edInp = form.querySelector('#dsSetupEd');
    const locLbl = form.querySelector('#dsSetupLocLbl');
    const locInp = form.querySelector('#dsSetupLoc');

    const syncTpl = () => {
      const v = tplSel.value;
      const isIcn = v === 'icn';
      icnFields.classList.toggle('is-hidden', v === 'note');
      noteFields.classList.toggle('is-hidden', isIcn);
      visWrap.classList.toggle('is-hidden', isIcn);
      if (v === 'report') {
        edInp.value = docState.report.edition || '58';
        locLbl.textContent = 'Mandat';
        locInp.value = docState.report.term || '2026-2027';
        if (!titleInp.value.trim()) titleInp.value = `Activity Report ICN ${edInp.value}`;
      } else if (v === 'icn') {
        edInp.value = docState.icn.edition || 'LVIII';
        locLbl.textContent = 'Locație';
        locInp.value = docState.icn.location || 'BUZIAȘ';
      }
    };
    tplSel.addEventListener('change', syncTpl);
    visSel.addEventListener('change', () => shareWrap.classList.toggle('is-hidden', visSel.value !== 'shared'));
    form.querySelectorAll('[data-setup-area]').forEach(btn => btn.addEventListener('click', () => {
      const c = btn.dataset.setupArea;
      if (selectedAreas.has(c)) selectedAreas.delete(c);
      else selectedAreas.add(c);
      btn.classList.toggle('is-on', selectedAreas.has(c));
    }));

    form.onsubmit = e => {
      e.preventDefault();
      const tpl = tplSel.value;
      if (tpl === 'icn') {
        docState.hasActiveDoc = true;
        docState.activeTpl = 'icn';
        docState.icn.edition = edInp.value.trim() || docState.icn.edition;
        docState.icn.location = locInp.value.trim() || docState.icn.location;
        const deadline = form.querySelector('#dsSetupDue').value;
        const title = `Materiale ICN ${docState.icn.edition} — ${docState.icn.location}`;
        save(true);
        window.ELSA_PM?.addTask?.({
          title: `[Document] ${title}`,
          area: 'BN',
          priority: 'high',
          dueDate: deadline,
          dedupeKey: `doc-main:icn:${docState.icn.edition}`,
          desc: 'Completează secțiunile și orarele din Documente (Materiale de lucru) până la deadline.'
        });
        window.ELSA_PM?.addTask?.({
          title: `[Proofreading] ${title}`,
          area: 'MKT / PR / BEE',
          sharedAreas: ['MKT', 'PR', 'BEE'],
          priority: 'high',
          dueDate: deadline,
          dedupeKey: `doc-proof:icn:${docState.icn.edition}`,
          desc: 'Verifică textul și bifează fiecare pagină în Materiale de lucru. Bifarea de către o persoană finalizează taskul pentru MKT, PR și BEE.'
        });
        modal.classList.add('is-hidden');
        openStudio();
        toast('Materiale ICN create + taskurile BN și Proofreading adăugate în Management.', 'success');
      } else {
        const docTitle = titleInp.value.trim() || (tpl === 'report' ? `Activity Report ICN ${edInp.value.trim() || '58'}` : 'Document nou');
        const vis = visSel.value;
        const newDoc = {
          id: 'cdoc-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5),
          title: docTitle,
          template: tpl,
          ownerArea: meta.docCode,
          ownerEmail: meta.email,
          visibility: vis,
          sharedAreas: vis === 'shared' ? Array.from(selectedAreas) : [],
          bodyHtml: tpl === 'report'
            ? `<h2>${esc(docTitle)}</h2><p>Mandat: ${esc(locInp.value.trim() || '2026-2027')}</p><p>Completează realizările și proiectele ariei tale aici.</p>`
            : `<p>Scrie conținutul documentului „${esc(docTitle)}” aici...</p>`,
          googleDocUrl: '',
          updatedAt: Date.now(),
          updatedBy: meta.name
        };
        ensureCustomDocs().unshift(newDoc);
        save(true, true);
        scheduleCustomDocsPush(true);
        modal.classList.add('is-hidden');
        openCustomDocEditor(newDoc.id);
        toast(vis === 'shared' ? 'Document partajat creat!' : `Document salvat pe profilul ariei ${meta.docCode}.`, 'success');
      }
    };
    modal.classList.remove('is-hidden');
  }

  function renderAll() {
    const side = document.getElementById('docsSidebar');
    if (side) renderSidebar(side);
    renderCanvas();
  }

  function hasActiveDocument() {
    return docState.hasActiveDoc !== false;
  }

  function getActiveDocumentSummary() {
    if (!hasActiveDocument()) return '';
    return docState.activeTpl === 'report'
      ? `Activity Report ICN ${docState.report.edition}`
      : `Materiale ICN ${docState.icn.edition} · ${docState.icn.location}`;
  }

  function confirmDeleteCurrentDocument() {
    const modal = document.getElementById('formModal');
    if (!modal) return;
    modal.querySelector('.modal-dialog')?.classList.remove('pm-task-dialog');
    const form = document.getElementById('formModalBody');
    document.getElementById('formModalTitle').textContent = 'Șterge Materialele de lucru';
    form.innerHTML = `
      <p class="muted" style="line-height:1.5;margin-bottom:14px;">Ești sigur că vrei să ștergi <strong>${esc(getActiveDocumentSummary() || 'Materialele de lucru')}</strong>? Toate coperțile, orarele, scrisorile, atelierele și cererile Joint curente vor fi eliminate.</p>
      <div class="panel-actions" style="justify-content:flex-end;gap:8px;">
        <button class="btn-secondary btn-sm" type="button" data-cancel-del-doc>Anulează</button>
        <button class="btn-danger btn-sm" type="submit">Șterge definitiv</button>
      </div>`;
    form.querySelector('[data-cancel-del-doc]')?.addEventListener('click', () => modal.classList.add('is-hidden'));
    form.onsubmit = e => {
      e.preventDefault();
      const now = Date.now();
      const delWs = Object.assign({}, docState.icn.deletedWsIds || {});
      (docState.icn.workshops || []).forEach(ws => { if (ws?.id) delWs[ws.id] = now; });
      const resReqs = Object.assign({}, docState.icn.resolvedReqIds || {});
      (docState.icn.jointRequests || []).forEach(r => { if (r?.id) resReqs[r.id] = now; });

      const fresh = defaultState();
      fresh.hasActiveDoc = false;
      fresh.icn.workshops = [];
      fresh.icn.jointRequests = [];
      fresh.icn.deletedWsIds = delWs;
      fresh.icn.resolvedReqIds = resReqs;
      fresh.icn.fieldTs = {
        scheduleBlocks: now, colorScheme: now, days: now, edition: now, location: now,
        openingLetterHtml: now, openingSignName: now, openingSignRole: now,
        infoIcnHtml: now, infoSpiritHtml: now
      };
      ['main', ...AREAS.map(a => a.code)].forEach(k => {
        fresh.icn.fieldTs[`covers:${k}`] = now;
        fresh.icn.fieldTs[`signatures:${k}`] = now;
      });
      AREAS.forEach(a => {
        fresh.icn.fieldTs[`areaLettersHtml:${a.code}`] = now;
        fresh.icn.fieldTs[`areaSignRoles:${a.code}`] = now;
        fresh.icn.fieldTs[`areaNames:${a.code}`] = now;
        fresh.icn.fieldTs[`areaSplits:${a.code}`] = now;
      });
      fresh.icn.pageReviews = {};
      GENERAL_PAGES.forEach(p => { fresh.icn.fieldTs[`pageReviews:general:${p.key}`] = now; });
      AREAS.forEach(a => AREA_PAGES.forEach(p => { fresh.icn.fieldTs[`pageReviews:area:${a.code}:${p.key}`] = now; }));
      fresh.liveDocs = [];
      docState = fresh;
      activeWsId = '';
      asSel = { dayIdx: -1, lo: -1, hi: -1 };
      selState = { dayIdx: -1, startRow: -1, endRow: -1 };
      save(true);
      modal.classList.add('is-hidden');
      window.elsaRefreshHomeDocButton?.();
      openDocsHub();
      toast('Materialele de lucru au fost șterse.', 'info');
    };
    modal.classList.remove('is-hidden');
  }

  document.getElementById('dsFloatingTrashBtn')?.addEventListener('click', confirmDeleteCurrentDocument);


  // ---------------- INTERACTIVE TUTORIAL (20 CRISP STEPS + DRAG CURSOR ANIMATION + DEMO JOINT CARD) ----------------
  const DS_ONB_PREFIX = 'elsa_docs_onb_done_';

  function cleanupTutorialDemos() {
    document.querySelectorAll('.ds-demo-cursor, .ds-demo-sel-box, .ds-demo-stage, .ds-jr-card.is-demo').forEach(el => el.remove());
    document.querySelectorAll('.is-jr-hover').forEach(el => el.classList.remove('is-jr-hover'));
    document.querySelectorAll('.is-jr-time-hover').forEach(el => el.classList.remove('is-jr-time-hover'));
  }

  // Zoomed-in elevated spotlight mockup card demonstrating BOTH Merge AND Unmerge with a looping cursor!
  function playScheduleDragDemo(isAreaMode) {
    cleanupTutorialDemos();
    const cardEl = document.getElementById('coachCard');
    const cRect = cardEl ? cardEl.getBoundingClientRect() : { left: window.innerWidth - 410, top: 180 };
    const spaceLeft = cRect.left;
    let stageW = Math.min(440, Math.max(300, window.innerWidth - 48));

    const stage = document.createElement('div');
    stage.className = 'ds-demo-stage';
    // Position cleanly centered in the dark space left of #coachCard (adaptive width so laptop viewports never collide)
    if (window.innerWidth > 920 && spaceLeft > 320) {
      stageW = Math.min(440, Math.max(296, Math.round(spaceLeft - 36)));
      stage.style.width = `${stageW}px`;
      stage.style.left = `${Math.round(Math.max(16, (spaceLeft - stageW) / 2))}px`;
      stage.style.top = `${Math.round(Math.max(68, (window.innerHeight - 260) / 2))}px`;
    } else {
      stage.style.width = `${stageW}px`;
      stage.style.left = `${Math.round(Math.max(12, (window.innerWidth - stageW) / 2))}px`;
      stage.style.top = `${window.innerWidth <= 680 ? 28 : Math.round(Math.max(16, Math.min(72, cRect.top - 250)))}px`;
    }

    stage.innerHTML = `
      <div class="ds-demo-stage-head">
        <span>Cum funcționează</span>
      </div>
      <div class="ds-demo-stage-body">
        <div class="ds-demo-mini-table">
          <div class="ds-demo-time-col">
            <div>10:00-10:30</div>
            <div>10:30-11:00</div>
            <div>11:00-11:30</div>
          </div>
          <div class="ds-demo-cells-col">
            <div class="ds-demo-row-cell" data-dr="0">+</div>
            <div class="ds-demo-row-cell" data-dr="1">+</div>
            <div class="ds-demo-row-cell" data-dr="2">+</div>
            <div class="ds-demo-merged-cell" id="dsDemoMergedCell">${isAreaMode ? 'Atelier (10:00–11:30)' : 'Ateliere (10:00–11:30)'}</div>
            <div class="ds-demo-drag-overlay" id="dsDemoDragOv"></div>
          </div>
        </div>
        <div class="ds-demo-btns-col">
          <button type="button" class="btn-primary btn-sm" id="dsDemoMergeBtn">Merge</button>
          <button type="button" class="btn-secondary btn-sm" id="dsDemoUnmergeBtn">Unmerge</button>
          <div class="ds-demo-step-cap" id="dsDemoStepCap">1. Ține click &amp; trage</div>
        </div>
      </div>
      <div class="ds-demo-ptr" id="dsDemoPtr">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="#ffffff" stroke="#092F87" stroke-width="1.8"><path d="M5 3l14 9-6.5 1.5L9 20z"/></svg>
      </div>`;
    document.body.appendChild(stage);

    const ptr = stage.querySelector('#dsDemoPtr');
    const ov = stage.querySelector('#dsDemoDragOv');
    const merged = stage.querySelector('#dsDemoMergedCell');
    const mBtn = stage.querySelector('#dsDemoMergeBtn');
    const uBtn = stage.querySelector('#dsDemoUnmergeBtn');
    const cap = stage.querySelector('#dsDemoStepCap');
    const cellsCol = stage.querySelector('.ds-demo-cells-col');
    if (!ptr || !cellsCol) return;

    const sRect = stage.getBoundingClientRect();
    const cellRect = cellsCol.getBoundingClientRect();
    const mr = mBtn.getBoundingClientRect();
    const ur = uBtn.getBoundingClientRect();

    const cx = Math.round(cellRect.left - sRect.left + cellRect.width / 2);
    const cyTop = Math.round(cellRect.top - sRect.top + 20);
    const cyBot = Math.round(cellRect.top - sRect.top + cellRect.height - 20);
    const mx = Math.round(mr.left - sRect.left + mr.width / 2);
    const my = Math.round(mr.top - sRect.top + mr.height / 2);
    const ux = Math.round(ur.left - sRect.left + ur.width / 2);
    const uy = Math.round(ur.top - sRect.top + ur.height / 2);

    const DUR = 5400;
    const startTs = performance.now();
    const frame = now => {
      if (!stage.isConnected) return;
      const p = ((now - startTs) % DUR) / DUR;
      const lerp = (a, b, t) => a + (b - a) * (1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3));

      let px = cx, py = cyTop, press = 1;
      let ovH = 0, ovOp = 0, mergedOn = false, mPress = false, uPress = false;
      let caption = '1. Ține click & trage';

      if (p < 0.14) {
        px = cx; py = cyTop;
        press = p > 0.08 ? 0.84 : 1;
      } else if (p < 0.34) {
        const t = (p - 0.14) / 0.20;
        px = cx; py = lerp(cyTop, cyBot, t); press = 0.84;
        ovH = Math.round(lerp(38, 126, t)); ovOp = 1;
      } else if (p < 0.48) {
        const t = (p - 0.34) / 0.14;
        px = lerp(cx, mx, t); py = lerp(cyBot, my, t);
        ovH = 126; ovOp = 1; caption = '2. Apasă Merge';
      } else if (p < 0.56) {
        px = mx; py = my; press = 0.82; mPress = true;
        ovH = 126; ovOp = 0; mergedOn = true; caption = '✓ Celule unite!';
      } else if (p < 0.68) {
        px = mx; py = my; mergedOn = true; caption = '✓ Celule unite!';
      } else if (p < 0.80) {
        const t = (p - 0.68) / 0.12;
        px = lerp(mx, ux, t); py = lerp(my, uy, t);
        mergedOn = true; caption = '3. Apasă Unmerge';
      } else if (p < 0.88) {
        px = ux; py = uy; press = 0.82; uPress = true;
        mergedOn = false; caption = '✓ Împărțit la 30 min!';
      } else {
        const t = (p - 0.88) / 0.12;
        px = lerp(ux, cx, t); py = lerp(uy, cyTop, t);
        mergedOn = false; caption = '✓ Împărțit la 30 min!';
      }

      ptr.style.transform = `translate3d(${Math.round(px - 5)}px, ${Math.round(py - 3)}px, 0) scale(${press})`;
      ov.style.height = `${ovH}px`;
      ov.style.opacity = String(ovOp);
      merged.classList.toggle('is-on', mergedOn);
      mBtn.classList.toggle('is-tap', mPress);
      uBtn.classList.toggle('is-tap', uPress);
      if (cap.textContent !== caption) cap.textContent = caption;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // Zoomed-in spotlight mockup showing Joint chip sync + busy amber areas with looping cursor!
  function playJointChipsDemo() {
    cleanupTutorialDemos();
    const cardEl = document.getElementById('coachCard');
    const cRect = cardEl ? cardEl.getBoundingClientRect() : { left: window.innerWidth - 410, top: 180 };
    const spaceLeft = cRect.left;
    let stageW = Math.min(430, Math.max(300, window.innerWidth - 48));

    const stage = document.createElement('div');
    stage.className = 'ds-demo-stage';
    if (window.innerWidth > 920 && spaceLeft > 320) {
      stageW = Math.min(430, Math.max(296, Math.round(spaceLeft - 36)));
      stage.style.width = `${stageW}px`;
      stage.style.left = `${Math.round(Math.max(16, (spaceLeft - stageW) / 2))}px`;
      stage.style.top = `${Math.round(Math.max(68, (window.innerHeight - 280) / 2))}px`;
    } else {
      stage.style.width = `${stageW}px`;
      stage.style.left = `${Math.round(Math.max(12, (window.innerWidth - stageW) / 2))}px`;
      stage.style.top = `${window.innerWidth <= 680 ? 24 : 68}px`;
    }

    const demoChips = ['IM', 'FM', 'AA', 'S&C', 'PD', 'MKT', 'RU', 'C', 'FR', 'PR'];
    const preOn = new Set(['AA', 'S&C', 'PD']);
    const busySet = new Set(['IM', 'C']);

    stage.innerHTML = `
      <div class="ds-demo-stage-head">
        <span>Cum funcționează</span>
        <span class="ds-demo-count" id="dsJointDemoCnt">4 / 5</span>
      </div>
      <div class="ds-joint-demo-chips">
        ${demoChips.map(code => {
          const cls = preOn.has(code) ? 'is-on' : (busySet.has(code) ? 'is-busy' : '');
          return `<span class="ds-jd-chip ${cls}" data-jd-chip="${code}">${code}</span>`;
        }).join('')}
      </div>
      <div class="ds-joint-demo-legend">
        <span><i class="is-on"></i> Activă</span>
        <span><i class="is-busy"></i> Ocupată (trimite cerere ⏳)</span>
      </div>
      <div class="ds-joint-demo-preview" id="dsJointDemoPrev">joint BEE × AA × S&amp;C × PD</div>
      <div class="ds-demo-step-cap" id="dsJointDemoCap" style="margin-top:10px;">1. Click pe o arie liberă (ex: MKT)</div>
      <div class="ds-demo-ptr" id="dsJointDemoPtr">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="#ffffff" stroke="#092F87" stroke-width="1.8"><path d="M5 3l14 9-6.5 1.5L9 20z"/></svg>
      </div>`;
    document.body.appendChild(stage);

    const ptr = stage.querySelector('#dsJointDemoPtr');
    const mkt = stage.querySelector('[data-jd-chip="MKT"]');
    const cnt = stage.querySelector('#dsJointDemoCnt');
    const prev = stage.querySelector('#dsJointDemoPrev');
    const cap = stage.querySelector('#dsJointDemoCap');
    if (!ptr || !mkt) return;

    const sRect = stage.getBoundingClientRect();
    const mRect = mkt.getBoundingClientRect();
    const prRect = stage.querySelector('[data-jd-chip="PR"]').getBoundingClientRect();
    const startX = Math.round(prRect.left - sRect.left + prRect.width / 2);
    const startY = Math.round(prRect.top - sRect.top + prRect.height / 2 + 8);
    const targetX = Math.round(mRect.left - sRect.left + mRect.width / 2);
    const targetY = Math.round(mRect.top - sRect.top + mRect.height / 2);

    const DUR = 4200;
    const t0 = performance.now();
    const frame = now => {
      if (!stage.isConnected) return;
      const p = ((now - t0) % DUR) / DUR;
      const ease = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
      let px = startX, py = startY, press = 1, active = false, label = '1. Click pe o arie liberă (ex: MKT)';
      if (p < 0.30) {
        const t = ease(p / 0.30);
        px = startX + (targetX - startX) * t;
        py = startY + (targetY - startY) * t;
      } else if (p < 0.42) {
        px = targetX; py = targetY; press = 0.82; active = true; label = '✓ Sincronizat în ambele orare!';
      } else if (p < 0.82) {
        px = targetX; py = targetY; active = true; label = '✓ Sincronizat în ambele orare!';
      } else {
        const t = ease((p - 0.82) / 0.18);
        px = targetX + (startX - targetX) * t;
        py = targetY + (startY - targetY) * t;
        active = false;
      }
      ptr.style.transform = `translate3d(${Math.round(px - 5)}px, ${Math.round(py - 3)}px, 0) scale(${press})`;
      mkt.classList.toggle('is-on', active);
      mkt.classList.toggle('is-tap', p >= 0.30 && p < 0.42);
      if (cnt.textContent !== (active ? '5 / 5' : '4 / 5')) cnt.textContent = active ? '5 / 5' : '4 / 5';
      const txt = active ? 'joint BEE × AA × S&C × PD × MKT' : 'joint BEE × AA × S&C × PD';
      if (prev.textContent !== txt) prev.textContent = txt;
      if (cap.textContent !== label) cap.textContent = label;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function injectDemoJointRequestCard() {
    cleanupTutorialDemos();
    const insp = document.querySelector('#docStudioCanvas .ds-sg-inspector');
    if (!insp) return;
    const demo = document.createElement('div');
    demo.className = 'ds-sg-card ds-jr-card is-demo onb-highlight';
    demo.innerHTML = `
      <div class="ds-ws-insp-head">
        <span class="group-label" style="margin:0;color:#d97706;">Cereri Joint primite (1)</span>
        <span class="ds-demo-pill">EXEMPLU</span>
      </div>
      <div class="ds-jr-item">
        <div class="ds-jr-meta">
          <strong>De la AA</strong>
          <span class="ds-jr-time">Joi · 19:00-20:30</span>
        </div>
        <div class="ds-jr-title">Digital Law Debate</div>
        <div class="ds-jr-areas">Arii: AA × MKT → <strong>BEE</strong></div>
        <div class="ds-jr-replace-note">Va înlocui: <em>Atelier nou</em> (19:00-20:30)</div>
        <div class="ds-sg-merge-row" style="margin-top:6px;">
          <button class="btn-primary btn-sm" type="button">Acceptă</button>
          <button class="btn-secondary btn-sm" type="button">Refuză</button>
        </div>
      </div>`;
    insp.prepend(demo);

    // Highlight Joi 19:00-20:30 (rows 22..24) on the schedule live as if hovering the request!
    const gridRows = document.querySelectorAll('#docStudioCanvas .ds-sched-grid tbody tr');
    for (let r = 22; r < 25; r++) gridRows[r]?.querySelector('.ds-sg-time')?.classList.add('is-jr-time-hover');
    document.querySelectorAll('#docStudioCanvas .ds-as-cell[data-as-d="0"]').forEach(td => {
      const r = Number(td.dataset.asR);
      const span = Number(td.dataset.asSpan || 1);
      if (r <= 24 && (r + span - 1) >= 22) td.classList.add('is-jr-hover');
    });
  }

  function buildDocTutorialSteps() {
    const jump = (scope, page) => {
      cleanupTutorialDemos();
      docState.activeScope = scope;
      if (scope !== 'GENERAL') docState.activeArea = scope;
      docState.activeIcnPage = page;
      renderAll();
    };
    const ensureDemoAreaWs = () => {
      const hasBee = getAreaWorkshops('BEE').length > 0;
      if (!hasBee) {
        const firstWithWs = AREAS.find(a => getAreaWorkshops(a.code).length > 0);
        return firstWithWs ? firstWithWs.code : 'BEE';
      }
      return 'BEE';
    };

    return [
      {
        badge: 'Materiale · 1/20',
        title: 'Bun venit în Materiale de Lucru',
        body: 'Pregătește materialele ICN direct pe format A4 real — fără Canva sau PowerPoint.\n\nTot ce editezi se salvează în Google Drive și se sincronizează cu ceilalți membri BN.',
        tip: 'Poți sări oricând peste ghid sau să îl redeschizi pe butonul „?” din colțul dreapta-jos.',
        selector: null
      },
      {
        badge: 'Materiale · 2/20',
        title: 'Bara de sus: General & 11 Arii',
        body: '„General” = paginile comune întregului eveniment.\n„BEE → PR” = strict paginile fiecărei arii.\n\nCifra gri arată numărul de ateliere; bulina galbenă anunță cereri Joint primite.',
        selector: '.ds-area-pills',
        beforeShow: () => jump('GENERAL', 'covers')
      },
      {
        badge: 'Materiale · 3/20',
        title: 'Zoom, Print PDF & Google Docs',
        body: '• „− / % / + / Fit” (+ Ctrl+Scroll): zoom liber sau potrivire completă A4.\n• „Print / PDF ↗”: exportă tot documentul A4 în ordine.\n• „Google Docs ↗”: deschide varianta Docs în tab nou.',
        tip: 'Dacă browserul blochează Print / PDF, permite pop-up-urile pentru acest site.',
        selector: '.ds-strip-actions'
      },
      {
        badge: 'Materiale · 4/20',
        title: 'Ediție & Locație (Antet global)',
        body: 'Apar doar în „General”. Modifică-le o singură dată și se actualizează automat pe fiecare foaie A4 din document.',
        selector: '.ds-side-meta-grid',
        beforeShow: () => jump('GENERAL', 'covers')
      },
      {
        badge: 'Materiale · 5/20',
        title: 'Meniu lateral dinamic',
        body: 'Pe „General” vezi paginile 1–6. Pe orice arie (BEE → PR) rămân strict cele 3 pagini ei: Orar, Scrisoare și Breakdown.',
        selector: '.ds-page-nav',
        beforeShow: () => jump('GENERAL', 'covers')
      },
      {
        badge: 'Materiale · 6/20',
        title: '1. Coperți (12 sloturi)',
        body: 'Click sau drag & drop pentru coperta principală și cele 11 coperți de arie.\n\nSe păstrează la calitate originală (fără WebP) și se urcă în Google Drive.',
        tip: 'Încarcă coperțile doar când ești conectat cu Google (bulina verde jos stânga).',
        selector: '.ds-covers-grid',
        beforeShow: () => jump('GENERAL', 'covers')
      },
      {
        badge: 'Program General · 1/4',
        title: 'Selectare & Merge / Unmerge',
        body: 'Urmărește demonstrația mărită: tragi vertical peste ore → apeși „Merge” ca să le unești, sau „Unmerge” ca să le împarți înapoi la 30 min.',
        selector: '.ds-sg-merge-row',
        preferSide: 'left',
        beforeShow: () => jump('GENERAL', 'general-schedule'),
        afterShow: () => playScheduleDragDemo(false)
      },
      {
        badge: 'Program General · 2/4',
        title: 'Nume activitate & Preset rapid',
        body: 'Alege o activitate din „Preset rapid” (Mic Dejun, Prânz, Plenare, Ateliere, Party) sau scrie direct în câmpul live. Merge și dublu-click direct pe tabel.',
        selector: '#dsSgTextInp',
        beforeShow: () => jump('GENERAL', 'general-schedule')
      },
      {
        badge: 'Program General · 3/4',
        title: 'Perioada evenimentului',
        body: 'Alege o singură dată prima zi în panoul din dreapta — celelalte 3 zile se calculează și se completează automat în tabel (și în toate orarele de arie).',
        selector: '#dsSgDateCard',
        preferSide: 'left',
        beforeShow: () => jump('GENERAL', 'general-schedule')
      },
      {
        badge: 'Program General · 4/4',
        title: 'Culori unitare & regula Ateliere',
        body: 'Schimbă o culoare o singură dată aici și se aplică simultan în toate cele 11 orare de arie.',
        disclaimer: 'Ariile își pot pune ateliere DOAR în ferestrele marcate la categoria „Ateliere” (portocaliu).',
        selector: '.ds-sg-palette-grid',
        beforeShow: () => jump('GENERAL', 'general-schedule')
      },
      {
        badge: 'Materiale · 11/20',
        title: '3. Scrisoare deschidere & semnătură',
        body: 'Scrii direct pe foaia A4. În dreapta ai B / I / U / • Listă, upload semnătură PNG transparent și butonul de reset la template.',
        selector: '.ds-sg-inspector',
        beforeShow: () => jump('GENERAL', 'letter')
      },
      {
        badge: 'Materiale · 12/20',
        title: '4–5. Ce este ICN? & ELSA Spirit',
        body: 'Pre-populate complet cu textul oficial și regulile de degete (1 → 4). Poți edita orice rând direct pe foaie.',
        selector: '.ds-a4-frame',
        beforeShow: () => jump('GENERAL', 'info-spirit')
      },
      {
        badge: 'Materiale · 13/20',
        title: '6. Lista atelierelor (11 arii)',
        body: 'Apasă „↻ Preia numele din National Board” sau dă click direct pe orice nume ca să îl corectezi pe loc.',
        selector: '.ds-sg-inspector',
        beforeShow: () => jump('GENERAL', 'areas-list')
      },
      {
        badge: 'Orar arie · 14/20',
        title: '1. Orar arie — Merge & Unmerge',
        body: 'Blocurile generale sunt protejate. Pe sloturile portocalii de „Ateliere”, folosești același gest Merge / Unmerge ca la Program General. Dublu-click pe slot liber creează un atelier; dublu-click pe atelier îl redenumește.',
        selector: '.ds-sg-merge-row',
        preferSide: 'left',
        beforeShow: () => jump(ensureDemoAreaWs(), 'area-schedule')
      },
      {
        badge: 'Materiale · 15/20',
        title: '2. Scrisoare arie & semnătură',
        body: 'Scrisoarea proprie a ariei, editabilă direct pe A4 cu semnătură PNG transparentă și nume sincronizat din National Board.',
        selector: '.ds-sg-inspector',
        beforeShow: () => jump(ensureDemoAreaWs(), 'area-letter')
      },
      {
        badge: 'Materiale · 16/20',
        title: '3. Breakdown ateliere (paginare automată)',
        body: 'Editezi titlul, „Scop:” și „Mijloace:” direct pe foaia A4 albă curată (Enter adaugă bulină nouă).\n\nMaxim 2 ateliere / pagină; zi nouă = pagină nouă.',
        selector: '.ds-bd-stack',
        beforeShow: () => jump(ensureDemoAreaWs(), 'breakdown')
      },
      {
        badge: 'Joint · 1/2',
        title: 'Sincronizare Joint (arii libere, max 5)',
        body: 'Apasă chip-ul oricărei arii libere. Atelierul se sincronizează instant în orarul și breakdown-ul ambelor arii, cu participanții afișați sub titlu.',
        selector: '.ds-joint-box',
        preferSide: 'left',
        beforeShow: () => jump(ensureDemoAreaWs(), 'area-schedule'),
        afterShow: () => playJointChipsDemo()
      },
      {
        badge: 'Joint · 2/2',
        title: 'Cerere de Joint primită (Exemplu)',
        body: 'Când aria e ocupată (chenar galben punctat), click trimite o cerere (⏳).\n\nUite exact ce apare la coleg: hover luminează intervalul în galben pe orar, „Acceptă” înlocuiește atelierul vechi (cu Undo), iar „Refuză” o închide.',
        selector: '.ds-sg-inspector',
        beforeShow: () => jump(ensureDemoAreaWs(), 'area-schedule'),
        afterShow: () => injectDemoJointRequestCard()
      },
      {
        badge: 'Materiale · 19/20',
        title: 'Sincronizare Drive & Prezență',
        body: 'Bulina verde confirmă salvarea în ELSA_CMS_DATA. Echipa vede schimbările în ~12 s (sau instant pe „↻”). Tot aici vezi colegii activi la „Online:”.',
        tip: 'Folderul ELSA_CMS_DATA trebuie partajat ca Editor cu toate cele 11 adrese BN.',
        selector: '#dsSyncStatusWrap'
      },
      {
        badge: 'Materiale · 20/20',
        title: 'Ștergere document & Ajutor',
        body: 'Coșul roșu șterge documentul doar după confirmare (și te întoarce pe Homepage). Butonul „?” redeschide acest ghid oricând.',
        selector: '#dsFloatingTrashBtn'
      }
    ];
  }

  function startTutorial(force = false) {
    const user = window.getElsaActiveUser?.() || {};
    const key = DS_ONB_PREFIX + (user.email || 'anon').toLowerCase();
    if (!force && localStorage.getItem(key) === '1') return;
    if (typeof window.runCustomCoachTutorial !== 'function') return;

    const prevScope = docState.activeScope;
    const prevArea = docState.activeArea;
    const prevPage = docState.activeIcnPage;

    window.runCustomCoachTutorial(buildDocTutorialSteps(), () => {
      cleanupTutorialDemos();
      try { localStorage.setItem(key, '1'); } catch (_) {}
      docState.activeScope = prevScope;
      docState.activeArea = prevArea;
      docState.activeIcnPage = prevPage;
      renderAll();
    });
  }

  const LAST_DOC_KEY = 'elsa_last_doc_by_role_v1';
  let docsHubFilter = 'all'; // 'all' | 'private' | 'shared'
  let activeCustomDocId = '';

  function currentUserMeta() {
    const u = window.getElsaActiveUser?.() || {};
    const email = (u.email || 'anon').toLowerCase().trim();
    const map = {
      'president@ro.elsa.org': 'BEE',
      'secgen@ro.elsa.org': 'IM',
      'treasurer@ro.elsa.org': 'FM',
      'academicactivities@ro.elsa.org': 'AA',
      'seminarsconferences@ro.elsa.org': 'S&C',
      'professionaldevelopment@ro.elsa.org': 'PD',
      'marketing@ro.elsa.org': 'MKT',
      'humanresources@ro.elsa.org': 'RU',
      'competitions@ro.elsa.org': 'C',
      'fundraising@ro.elsa.org': 'FR',
      'publicrelations@ro.elsa.org': 'PR'
    };
    return { email, name: u.name || email, docCode: map[email] || 'BEE' };
  }

  function ensureCustomDocs() {
    if (!Array.isArray(docState.customDocs)) docState.customDocs = [];
    return docState.customDocs;
  }

  function recordLastDocForRole(entry) {
    try {
      const { email } = currentUserMeta();
      const map = JSON.parse(localStorage.getItem(LAST_DOC_KEY) || '{}');
      map[email] = { ...entry, at: Date.now() };
      localStorage.setItem(LAST_DOC_KEY, JSON.stringify(map));
      window.elsaRefreshHomeDocButton?.();
    } catch (_) {}
  }

  function getLastDocForRole(emailOverride) {
    try {
      const email = (emailOverride || currentUserMeta().email || 'anon').toLowerCase().trim();
      const map = JSON.parse(localStorage.getItem(LAST_DOC_KEY) || '{}');
      const e = map[email];
      if (!e) return null;
      if (e.kind === 'icn') return hasActiveDocument() ? { kind: 'icn', id: 'icn', title: getActiveDocumentSummary() } : null;
      const found = ensureCustomDocs().find(d => d.id === e.id);
      return found ? { kind: 'custom', id: found.id, title: found.title } : null;
    } catch (_) { return null; }
  }

  function isCustomDocVisibleTo(doc, meta = currentUserMeta()) {
    if (doc.ownerArea === meta.docCode || (doc.ownerEmail || '').toLowerCase() === meta.email) return true;
    if (doc.visibility === 'shared') {
      if (!Array.isArray(doc.sharedAreas) || doc.sharedAreas.length === 0) return true;
      return doc.sharedAreas.includes(meta.docCode);
    }
    return false;
  }

  function getActiveDocCountForArea(docCode) {
    const meta = { ...currentUserMeta(), docCode: docCode || currentUserMeta().docCode };
    const icnCnt = hasActiveDocument() ? 1 : 0;
    const customCnt = ensureCustomDocs().filter(d => isCustomDocVisibleTo(d, meta)).length;
    return icnCnt + customCnt;
  }

  function getRecentCustomDocsForArea(docCode, limit = 3) {
    const meta = { ...currentUserMeta(), docCode: docCode || currentUserMeta().docCode };
    return ensureCustomDocs()
      .filter(d => isCustomDocVisibleTo(d, meta))
      .sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0))
      .slice(0, limit);
  }

  function openShareDocModal(docId) {
    const doc = ensureCustomDocs().find(d => d.id === docId);
    if (!doc) return;
    const modal = document.getElementById('formModal');
    const form = document.getElementById('formModalBody');
    if (!modal || !form) return;
    modal.querySelector('.modal-dialog')?.classList.remove('pm-task-dialog');
    document.getElementById('formModalTitle').textContent = `Partajare · ${doc.title}`;
    const selectedSet = new Set(Array.isArray(doc.sharedAreas) ? doc.sharedAreas : []);
    form.innerHTML = `
      <label class="field"><span>Vizibilitate</span>
        <select id="dsShareVis">
          <option value="private" ${doc.visibility !== 'shared' ? 'selected' : ''}>Profilul ariei (privat · ${esc(doc.ownerArea)})</option>
          <option value="shared" ${doc.visibility === 'shared' ? 'selected' : ''}>Partajat cu echipa</option>
        </select>
      </label>
      <div id="dsShareAreasWrap" class="${doc.visibility === 'shared' ? '' : 'is-hidden'}">
        <span class="group-label" style="display:block;margin:8px 0 6px;">Arii cu acces (gol = tot BN)</span>
        <div class="ds-share-chips">
          ${AREAS.map(a => `<button type="button" class="ds-share-chip ${selectedSet.has(a.code) ? 'is-on' : ''}" data-share-area="${a.code}">${a.code}</button>`).join('')}
        </div>
      </div>
      <div class="panel-actions" style="justify-content:flex-end;gap:8px;margin-top:14px;">
        <button class="btn-secondary btn-sm" type="button" data-cancel-share>Anulează</button>
        <button class="btn-primary btn-sm" type="submit">Salvează</button>
      </div>`;
    const visSel = form.querySelector('#dsShareVis');
    const wrap = form.querySelector('#dsShareAreasWrap');
    visSel.addEventListener('change', () => wrap.classList.toggle('is-hidden', visSel.value !== 'shared'));
    form.querySelectorAll('[data-share-area]').forEach(btn => btn.addEventListener('click', () => {
      const code = btn.dataset.shareArea;
      if (selectedSet.has(code)) selectedSet.delete(code);
      else selectedSet.add(code);
      btn.classList.toggle('is-on', selectedSet.has(code));
    }));
    form.querySelector('[data-cancel-share]')?.addEventListener('click', () => modal.classList.add('is-hidden'));
    form.onsubmit = e => {
      e.preventDefault();
      doc.visibility = visSel.value;
      doc.sharedAreas = visSel.value === 'shared' ? Array.from(selectedSet) : [];
      doc.updatedAt = Date.now();
      save(true);
      modal.classList.add('is-hidden');
      renderDocsHub();
      toast(doc.visibility === 'shared' ? 'Setări de partajare actualizate.' : `Mutat pe profilul ariei ${doc.ownerArea}.`, 'success');
      scheduleCustomDocsPush(true);
    };
    modal.classList.remove('is-hidden');
  }

  function openCustomDocEditor(docId) {
    const doc = ensureCustomDocs().find(d => d.id === docId);
    if (!doc) return openDocsHub();
    activeCustomDocId = doc.id;
    recordLastDocForRole({ kind: 'custom', id: doc.id, title: doc.title });
    window.elsaSwitchTab?.('docs', { fromDocs: true });
    document.getElementById('docsHubShell')?.classList.add('is-hidden');
    document.getElementById('docsEditorShell')?.classList.add('is-hidden');
    const shell = document.getElementById('customDocEditorShell');
    if (!shell) return;
    shell.classList.remove('is-hidden');

    const visLabel = doc.visibility === 'shared'
      ? (doc.sharedAreas?.length ? `Partajat · ${doc.sharedAreas.join(', ')}` : 'Partajat · Tot BN')
      : `Profil ${doc.ownerArea}`;

    shell.innerHTML = `
      <div class="cdoc-topbar">
        <div class="cdoc-top-left">
          <button class="btn-secondary btn-sm" id="cdocBackBtn" type="button">← Documente</button>
          <input class="cdoc-title-inp" id="cdocTitleInp" type="text" value="${esc(doc.title)}" aria-label="Titlu document" />
          <span class="hub-chip ${doc.visibility === 'shared' ? 'is-blue' : 'is-muted'}">${esc(visLabel)}</span>
        </div>
        <div class="cdoc-top-right">
          <button class="btn-secondary btn-sm" id="cdocShareBtn" type="button">Partajare</button>
          <button class="btn-secondary btn-sm" id="cdocPrintBtn" type="button">Print / PDF ↗</button>
          ${doc.googleDocUrl
            ? `<a class="btn-primary btn-sm" href="${esc(doc.googleDocUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">Google Docs ↗</a>`
            : `<button class="btn-primary btn-sm" id="cdocGdocBtn" type="button">+ Google Docs ↗</button>`}
        </div>
      </div>
      <div class="cdoc-scroll">
        <div class="cdoc-paper">
          <div class="cdoc-fmt">
            <button type="button" data-cdoc-cmd="bold"><strong>B</strong></button>
            <button type="button" data-cdoc-cmd="italic"><em>I</em></button>
            <button type="button" data-cdoc-cmd="underline"><u>U</u></button>
            <button type="button" data-cdoc-cmd="insertUnorderedList">• Listă</button>
            <button type="button" data-cdoc-cmd="insertOrderedList">1. Listă</button>
          </div>
          <div class="cdoc-body" id="cdocBody" contenteditable="true" spellcheck="true">${doc.bodyHtml || '<p>Scrie conținutul documentului aici...</p>'}</div>
        </div>
      </div>`;

    shell.querySelector('#cdocBackBtn')?.addEventListener('click', openDocsHub);
    shell.querySelector('#cdocShareBtn')?.addEventListener('click', () => openShareDocModal(doc.id));
    shell.querySelector('#cdocTitleInp')?.addEventListener('input', e => {
      doc.title = e.target.value.trim() || 'Document';
      doc.updatedAt = Date.now();
      recordLastDocForRole({ kind: 'custom', id: doc.id, title: doc.title });
      save(false, true);
      scheduleCustomDocsPush(false);
    });
    const bodyEl = shell.querySelector('#cdocBody');
    bodyEl?.addEventListener('input', () => {
      doc.bodyHtml = bodyEl.innerHTML;
      doc.updatedAt = Date.now();
      doc.updatedBy = currentUserMeta().name;
      save(false, true);
      scheduleCustomDocsPush(false);
    });
    shell.querySelectorAll('[data-cdoc-cmd]').forEach(btn => {
      btn.addEventListener('mousedown', e => e.preventDefault());
      btn.addEventListener('click', () => {
        document.execCommand(btn.dataset.cdocCmd, false, null);
        bodyEl?.dispatchEvent(new Event('input'));
      });
    });
    shell.querySelector('#cdocPrintBtn')?.addEventListener('click', () => {
      const win = window.open('', '_blank');
      if (!win) return toast('Permite pop-up-urile pentru Print / PDF.', 'warn');
      win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(doc.title)}</title><style>@page{size:A4;margin:20mm}body{font-family:'Times New Roman',serif;font-size:12pt;line-height:1.5;color:#111}h1{color:#092F87;margin-bottom:14pt}</style></head><body><h1>${esc(doc.title)}</h1>${doc.bodyHtml || ''}</body></html>`);
      win.document.close();
      setTimeout(() => win.print(), 250);
    });
    shell.querySelector('#cdocGdocBtn')?.addEventListener('click', async () => {
      if (!window.ELSA_API?.accessToken) return toast('Conectează-te cu Google pentru a genera fișierul în Drive.', 'warn');
      try {
        toast('Se creează copia în Google Docs...', 'info');
        const cfg = window.ELSA_API.loadConfig();
        const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family:Times New Roman;"><h1><font face="Times New Roman" color="#092F87">${esc(doc.title)}</font></h1>${doc.bodyHtml || ''}</body></html>`;
        const gdoc = await window.ELSA_API.createGoogleDocFromHtml(cfg, doc.title, html);
        doc.googleDocUrl = gdoc.url;
        doc.updatedAt = Date.now();
        save(true, true);
        scheduleCustomDocsPush(true);
        openCustomDocEditor(doc.id);
        window.open(gdoc.url, '_blank', 'noopener');
      } catch (err) { toast(`Google Doc: ${err.message}`, 'warn'); }
    });
  }

  function renderDocsHub() {
    const hub = document.getElementById('docsHubShell');
    if (!hub) return;
    const meta = currentUserMeta();
    const icnActive = hasActiveDocument();
    const prog = getApprovedPageProgress();
    const visibleCustom = ensureCustomDocs()
      .filter(d => isCustomDocVisibleTo(d, meta))
      .sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0));

    const showIcn = icnActive && (docsHubFilter === 'all' || docsHubFilter === 'shared');
    const filteredCustom = visibleCustom.filter(d => {
      if (docsHubFilter === 'private') return d.visibility !== 'shared';
      if (docsHubFilter === 'shared') return d.visibility === 'shared';
      return true;
    });

    const typeLbl = t => t === 'report' ? 'Activity Report' : (t === 'gdoc' ? 'Google Doc' : 'Notă / Memo');

    hub.innerHTML = `
      <div class="dhub-inner">
        <header class="dhub-head">
          <div>
            <div class="hub-eyebrow">Documente · ${esc(meta.docCode)}</div>
            <h1>Spațiul de documente</h1>
            <p class="muted small">Păstrează documente pe profilul ariei tale sau partajează-le cu echipa.</p>
          </div>
          <div class="dhub-head-actions">
            <div class="dhub-filters" role="group" aria-label="Filtrare documente">
              <button class="route-pill ${docsHubFilter === 'all' ? 'is-active' : ''}" data-dhub-flt="all" type="button">Toate</button>
              <button class="route-pill ${docsHubFilter === 'private' ? 'is-active' : ''}" data-dhub-flt="private" type="button">Profil ${esc(meta.docCode)}</button>
              <button class="route-pill ${docsHubFilter === 'shared' ? 'is-active' : ''}" data-dhub-flt="shared" type="button">Partajate</button>
            </div>
            <button class="btn-primary btn-sm" id="dhubNewBtn" type="button">+ Document nou</button>
          </div>
        </header>

        <div class="dhub-grid">
          ${showIcn ? `
            <article class="dhub-card is-featured">
              <div class="dhub-card-top">
                <span class="hub-chip is-blue">Partajat · Tot BN</span>
                <span class="hub-chip ${prog.done === prog.total && prog.total > 0 ? 'is-ok' : 'is-muted'}">${prog.done}/${prog.total} verificate</span>
              </div>
              <h3>${esc(getActiveDocumentSummary())}</h3>
              <p class="muted small">Editor A4 colaborativ cu coperți, orar general, orare de arie, scrisori și breakdown-uri sincronizate.</p>
              <div class="dhub-card-actions">
                <button class="btn-primary btn-sm" id="dhubOpenIcnBtn" type="button">Deschide →</button>
                <button class="btn-danger btn-sm" id="dhubDelIcnBtn" type="button">Șterge</button>
              </div>
            </article>
          ` : ''}

          ${filteredCustom.map(d => {
            const visChip = d.visibility === 'shared'
              ? `<span class="hub-chip is-blue">${esc(d.sharedAreas?.length ? `Partajat · ${d.sharedAreas.join(', ')}` : 'Partajat · Tot BN')}</span>`
              : `<span class="hub-chip is-muted">Profil ${esc(d.ownerArea)}</span>`;
            const dt = d.updatedAt ? new Date(d.updatedAt).toLocaleDateString('ro-RO') : '';
            return `
              <article class="dhub-card">
                <div class="dhub-card-top">
                  ${visChip}
                  <span class="hub-chip is-muted">${esc(typeLbl(d.template))}</span>
                </div>
                <h3>${esc(d.title)}</h3>
                <p class="muted small">${dt ? `Actualizat: ${esc(dt)}` : 'Document nou'}${d.updatedBy ? ` · ${esc(d.updatedBy)}` : ''}</p>
                <div class="dhub-card-actions">
                  <button class="btn-secondary btn-sm" data-dhub-open-cdoc="${esc(d.id)}" type="button">Deschide →</button>
                  <button class="btn-secondary btn-sm" data-dhub-share-cdoc="${esc(d.id)}" type="button">Partajare</button>
                  <button class="btn-danger btn-sm" data-dhub-del-cdoc="${esc(d.id)}" type="button">×</button>
                </div>
              </article>`;
          }).join('')}
        </div>

        ${(!showIcn && !filteredCustom.length) ? `
          <div class="dhub-empty">
            <p class="muted">Niciun document în această categorie încă.</p>
            <button class="btn-primary btn-sm" id="dhubEmptyNewBtn" type="button">+ Creează primul document</button>
          </div>
        ` : ''}
      </div>`;

    hub.querySelectorAll('[data-dhub-flt]').forEach(btn => btn.addEventListener('click', () => {
      docsHubFilter = btn.dataset.dhubFlt;
      renderDocsHub();
    }));
    hub.querySelector('#dhubNewBtn')?.addEventListener('click', openNewDocSetup);
    hub.querySelector('#dhubEmptyNewBtn')?.addEventListener('click', openNewDocSetup);
    hub.querySelector('#dhubOpenIcnBtn')?.addEventListener('click', openStudio);
    hub.querySelector('#dhubDelIcnBtn')?.addEventListener('click', confirmDeleteCurrentDocument);
    hub.querySelectorAll('[data-dhub-open-cdoc]').forEach(b => b.addEventListener('click', () => openCustomDocEditor(b.dataset.dhubOpenCdoc)));
    hub.querySelectorAll('[data-dhub-share-cdoc]').forEach(b => b.addEventListener('click', () => openShareDocModal(b.dataset.dhubShareCdoc)));
    hub.querySelectorAll('[data-dhub-del-cdoc]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.dhubDelCdoc;
      const hit = ensureCustomDocs().find(d => d.id === id);
      if (!hit) return;
      if (!docState.deletedCustomDocIds) docState.deletedCustomDocIds = {};
      docState.deletedCustomDocIds[id] = Date.now();
      docState.customDocs = ensureCustomDocs().filter(d => d.id !== id);
      save(true, true);
      scheduleCustomDocsPush(true);
      renderDocsHub();
      window.elsaRefreshHomeDocButton?.();
      toast(`Documentul „${hit.title}” a fost șters.`, 'info');
    }));
  }

  function openDocsHub() {
    window.elsaSwitchTab?.('docs', { fromDocs: true });
    document.getElementById('docsEditorShell')?.classList.add('is-hidden');
    document.getElementById('customDocEditorShell')?.classList.add('is-hidden');
    document.getElementById('docsHubShell')?.classList.remove('is-hidden');
    renderDocsHub();
    syncCustomDocsNow(false);
  }

  function openStudio() {
    docState.hasActiveDoc = true;
    recordLastDocForRole({ kind: 'icn', id: 'icn', title: getActiveDocumentSummary() });
    window.elsaSwitchTab?.('docs', { fromDocs: true });
    document.getElementById('docsHubShell')?.classList.add('is-hidden');
    document.getElementById('customDocEditorShell')?.classList.add('is-hidden');
    document.getElementById('docsEditorShell')?.classList.remove('is-hidden');
    window.elsaRefreshHomeDocButton?.();
    renderAll();
    startCollabSync();
    setTimeout(() => {
      const editorVisible = !document.getElementById('docsEditorShell')?.classList.contains('is-hidden');
      const dsActive = document.getElementById('view-docs')?.classList.contains('is-active');
      const locked = document.body.classList.contains('is-locked');
      if (dsActive && editorVisible && !locked) startTutorial(false);
    }, 350);
  }

  function openLastForCurrentRole() {
    const last = getLastDocForRole();
    if (!last) { openDocsHub(); return; }
    if (last.kind === 'icn' && hasActiveDocument()) openStudio();
    else if (last.kind === 'custom') openCustomDocEditor(last.id);
    else openDocsHub();
  }

  function openAreaPage(docAreaCode, pageKey = 'area-schedule') {
    if (!hasActiveDocument()) {
      openNewDocSetup();
      return;
    }
    docState.activeTpl = 'icn';
    if (docAreaCode === 'GENERAL') {
      docState.activeScope = 'GENERAL';
      docState.activeIcnPage = GENERAL_KEYS.has(pageKey) ? pageKey : 'covers';
      docState.lastGeneralPage = docState.activeIcnPage;
    } else {
      const validArea = AREAS.some(a => a.code === docAreaCode) ? docAreaCode : 'BEE';
      docState.activeScope = validArea;
      docState.activeArea = validArea;
      docState.activeIcnPage = AREA_KEYS.has(pageKey) ? pageKey : 'area-schedule';
      docState.lastAreaPage = docState.activeIcnPage;
    }
    save(false, true);
    openStudio();
  }

  function getHubSummary(docAreaCode) {
    const active = hasActiveDocument();
    const areaObj = AREAS.find(a => a.code === docAreaCode) || null;
    const isRev = isDocReviewer();
    const allProg = getApprovedPageProgress();
    if (!active) {
      return {
        hasActiveDoc: false,
        title: '',
        edition: docState.icn.edition || '',
        location: docState.icn.location || '',
        docCode: docAreaCode,
        wsCount: 0,
        pages: [],
        pagesApproved: 0,
        pagesTotal: 3,
        pendingJointRequests: [],
        isReviewer: isRev,
        allApproved: false,
        allDone: allProg.done,
        allTotal: allProg.total,
        onlinePeersCount: onlinePeers.length
      };
    }
    const targetCode = areaObj ? areaObj.code : 'BEE';
    const pages = AREA_PAGES.map(p => {
      const rev = getPageReview(getReviewKey(targetCode, p.key, 'icn'));
      const status = rev?.status === 'approved' ? 'approved' : (rev?.modifiedAfterReview ? 'stale' : 'pending');
      return { key: p.key, label: p.label.replace(/^\d+\.\s*/, ''), status };
    });
    const pendingJointRequests = areaObj ? getPendingJointRequestsFor(areaObj.code).map(r => {
      const ws = findWorkshopById(r.wsId);
      return {
        id: r.id,
        fromArea: r.fromArea || ws?.ownerArea || '?',
        wsTitle: ws?.title || r.wsTitle || 'Atelier',
        day: ws?.day || r.day || '',
        time: ws?.time || r.time || ''
      };
    }) : [];
    return {
      hasActiveDoc: true,
      title: getActiveDocumentSummary(),
      edition: docState.icn.edition || '',
      location: docState.icn.location || '',
      docCode: targetCode,
      wsCount: areaObj ? getAreaWorkshops(areaObj.code).length : 0,
      pages,
      pagesApproved: pages.filter(p => p.status === 'approved').length,
      pagesTotal: pages.length,
      pendingJointRequests,
      isReviewer: isRev,
      allApproved: allProg.total > 0 && allProg.done === allProg.total,
      allDone: allProg.done,
      allTotal: allProg.total,
      onlinePeersCount: onlinePeers.length
    };
  }

  // ---------------- CUSTOM DOCS LIVE DRIVE SYNC (custom-docs.json + APPEND-SAFE FEEDBACK) ----------------
  let cdocsSync = { lastModTime: '', busy: false, dirty: false, pushTimer: 0, pollTimer: 0, started: false };

  function renderFeedbackBodyHtml(items) {
    const sorted = [...(items || [])].sort((a, b) => Number(b.at || 0) - Number(a.at || 0));
    return sorted.map(it => {
      const col = it.kind === 'bug' ? '#ef4444' : '#0d99ff';
      const msgHtml = esc(it.message || '').replace(/\r?\n/g, '<br/>');
      return `<div style="border-left:3px solid ${col};padding:8px 12px;margin:10px 0;background:#f8fafc;border-radius:4px;">
<p style="margin:0 0 4px;"><strong>${esc(it.fromLabel || 'BN')}</strong> · <span style="color:#64748b;font-size:12px;">${esc(it.stamp || '')}</span></p>
<p style="margin:0;">${msgHtml}</p>
</div>`;
    }).join('');
  }

  function mergeRemoteCustomDocs(remote) {
    if (!remote || typeof remote !== 'object') return false;
    const cutoff = Date.now() - 60 * 86400000;
    const delIds = Object.assign({}, remote.deletedIds || {}, docState.deletedCustomDocIds || {});
    Object.keys(delIds).forEach(k => { if (Number(delIds[k]) < cutoff) delete delIds[k]; });
    docState.deletedCustomDocIds = delIds;

    const map = new Map();
    let changed = false;
    ensureCustomDocs().forEach(d => {
      if (d?.id && !delIds[d.id]) map.set(d.id, d);
      else changed = true;
    });
    const rList = Array.isArray(remote.docs) ? remote.docs : [];
    rList.forEach(rd => {
      if (!rd?.id || delIds[rd.id]) return;
      const ld = map.get(rd.id);
      const isFeedback = rd.id === 'cdoc-mkt-requested-features' || rd.id === 'cdoc-mkt-bug-reports';
      if (!ld) {
        map.set(rd.id, rd);
        changed = true;
      } else if (isFeedback && (Array.isArray(rd.items) || Array.isArray(ld.items))) {
        const iMap = new Map();
        (ld.items || []).forEach(it => { if (it?.id) iMap.set(it.id, it); });
        const before = iMap.size;
        (rd.items || []).forEach(it => { if (it?.id && !iMap.has(it.id)) iMap.set(it.id, it); });
        if (iMap.size > before || Number(rd.updatedAt || 0) > Number(ld.updatedAt || 0)) {
          ld.items = Array.from(iMap.values()).sort((a, b) => Number(b.at || 0) - Number(a.at || 0));
          ld.bodyHtml = renderFeedbackBodyHtml(ld.items);
          ld.updatedAt = Math.max(Number(ld.updatedAt || 0), Number(rd.updatedAt || 0));
          ld.updatedBy = ld.items[0]?.fromLabel || rd.updatedBy || ld.updatedBy;
          changed = true;
        }
      } else if (Number(rd.updatedAt || 0) > Number(ld.updatedAt || 0)) {
        map.set(rd.id, rd);
        changed = true;
      }
    });
    if (changed) {
      docState.customDocs = Array.from(map.values()).sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0));
    }
    return changed;
  }

  async function syncCustomDocsNow(forcePush = false) {
    if (!window.ELSA_API?.accessToken || cdocsSync.busy) return;
    cdocsSync.busy = true;
    try {
      const cfg = window.ELSA_API.loadConfig();
      const remoteObj = await window.ELSA_API.loadCustomDocsFromDrive(cfg);
      if (remoteObj?.data) {
        cdocsSync.lastModTime = remoteObj.modifiedTime || cdocsSync.lastModTime;
        const changed = mergeRemoteCustomDocs(remoteObj.data);
        if (changed) {
          localStorage.setItem(DOCS_KEY, JSON.stringify(docState));
          if (document.getElementById('view-docs')?.classList.contains('is-active') && !document.getElementById('docsHubShell')?.classList.contains('is-hidden')) {
            renderDocsHub();
          }
          window.elsaRefreshHomeHub?.();
        }
      }
      if (cdocsSync.dirty || forcePush) {
        cdocsSync.dirty = false;
        const payload = {
          docs: ensureCustomDocs(),
          deletedIds: docState.deletedCustomDocIds || {},
          updatedAt: Date.now()
        };
        const saved = await window.ELSA_API.saveCustomDocsToDrive(cfg, payload);
        if (saved?.modifiedTime) cdocsSync.lastModTime = saved.modifiedTime;
      }
    } catch (_) {
      // Keep local dirty flag so next cycle retries cleanly
      if (forcePush) cdocsSync.dirty = true;
    } finally {
      cdocsSync.busy = false;
    }
  }

  function scheduleCustomDocsPush(immediate = false) {
    cdocsSync.dirty = true;
    if (!window.ELSA_API?.accessToken) return;
    clearTimeout(cdocsSync.pushTimer);
    cdocsSync.pushTimer = setTimeout(() => { syncCustomDocsNow(true); }, immediate ? 80 : 1200);
  }

  async function pollCustomDocsChanges() {
    if (document.hidden || !window.ELSA_API?.accessToken || cdocsSync.busy) return;
    if (cdocsSync.dirty) { syncCustomDocsNow(true); return; }
    try {
      const cfg = window.ELSA_API.loadConfig();
      const meta = await window.ELSA_API.getCustomDocsMetaFromDrive(cfg);
      if (meta?.modifiedTime && meta.modifiedTime !== cdocsSync.lastModTime) {
        await syncCustomDocsNow(false);
      }
    } catch (_) {}
  }

  function startCustomDocsSync() {
    if (!cdocsSync.started) {
      cdocsSync.started = true;
      cdocsSync.pollTimer = setInterval(pollCustomDocsChanges, 15000);
    }
    if (window.ELSA_API?.accessToken) syncCustomDocsNow(false);
  }

  function appendFeedbackNote({ kind = 'feature', message = '', fromLabel = 'BN' } = {}) {
    const cleanMsg = String(message || '').trim();
    if (!cleanMsg) return null;
    const isBug = kind === 'bug';
    const docId = isBug ? 'cdoc-mkt-bug-reports' : 'cdoc-mkt-requested-features';
    const docTitle = isBug ? 'Bug Reports' : 'Requested Features';
    const list = ensureCustomDocs();
    let doc = list.find(d => d.id === docId);
    if (!doc) {
      doc = {
        id: docId,
        title: docTitle,
        template: 'note',
        ownerArea: 'MKT',
        ownerEmail: 'marketing@ro.elsa.org',
        visibility: 'private',
        sharedAreas: [],
        items: [],
        bodyHtml: '',
        googleDocUrl: '',
        updatedAt: Date.now(),
        updatedBy: fromLabel
      };
      list.unshift(doc);
    }
    if (!Array.isArray(doc.items)) doc.items = [];
    doc.items.unshift({
      id: 'fb-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      kind: isBug ? 'bug' : 'feature',
      fromLabel,
      stamp: formatShortStamp(),
      message: cleanMsg,
      at: Date.now()
    });
    doc.bodyHtml = renderFeedbackBodyHtml(doc.items);
    doc.updatedAt = Date.now();
    doc.updatedBy = fromLabel;
    // Un-tombstone in case Marketing previously deleted the note before a new report arrived
    if (docState.deletedCustomDocIds) delete docState.deletedCustomDocIds[docId];
    save(true, true);
    scheduleCustomDocsPush(true);
    if (document.getElementById('view-docs')?.classList.contains('is-active') && !document.getElementById('docsHubShell')?.classList.contains('is-hidden')) {
      renderDocsHub();
    }
    return doc;
  }

  function openOrCreate() {
    openDocsHub();
  }

  window.ELSA_DOCS = {
    open: openDocsHub,
    openHub: openDocsHub,
    openStudio,
    openCustomDocEditor,
    openLastForCurrentRole,
    getLastDocForRole,
    getActiveDocCountForArea,
    getRecentCustomDocsForArea,
    appendFeedbackNote,
    syncCustomDocsNow,
    startCustomDocsSync,
    openAreaPage,
    getHubSummary,
    renderAll,
    openNewDocSetup,
    hasActiveDocument,
    getActiveDocumentSummary,
    confirmDeleteCurrentDocument,
    syncWithDriveNow,
    startTutorial
  };
})();
