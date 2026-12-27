/* ELSA Studio — Management (Asana / Linear-inspired) + Bidirectional Google Calendar Sync */
(function () {
  const PM_STORAGE_KEY = 'elsa_pm_state_v1';
  const PM_ONB_PREFIX = 'elsa_pm_onb_done_';
  const PM_TL_WIDTH_KEY = 'elsa_pm_tl_col_w';

  const STATUSES = [
    { key: 'todo', label: 'De făcut', color: '#64748b' },
    { key: 'in_progress', label: 'În lucru', color: '#0d99ff' },
    { key: 'review', label: 'Review', color: '#f59e0b' },
    { key: 'done', label: 'Finalizat', color: '#10b981' }
  ];

  const PRIORITIES = [
    { key: 'low', label: 'Scăzută', color: '#64748b' },
    { key: 'medium', label: 'Medie', color: '#0d99ff' },
    { key: 'high', label: 'Ridicată', color: '#f97316' },
    { key: 'urgent', label: 'Urgent', color: '#ef4444' }
  ];

  const AREAS = ['BN', 'BEE', 'MKT', 'PR', 'AA', 'C', 'S&C', 'PD', 'HR', 'FR', 'FM', 'SG'];

  const SMART_GROUPS = [
    {
      key: 'meetings',
      label: 'Ședințe',
      icon: '🗓️',
      color: '#3b82f6',
      keywords: ['sedint', 'ședinț', 'meeting', 'adunare', 'consiliu', 'birou national', 'birou național', 'apel bn', 'call bn']
    },
    {
      key: 'competitions',
      label: 'NSCE & Competiții',
      icon: '🏆',
      color: '#f59e0b',
      keywords: ['nsce', 'mcc', 'moot', 'competit', 'competiț', 'concurs', 'pledoari']
    },
    {
      key: 'deadlines',
      label: 'Termene limită & Zile speciale',
      icon: '⏰',
      color: '#ef4444',
      keywords: ['ddl', 'deadline', 'termen', 'day', 'xmas', 'anu nou', 'sarbator', 'sărbător', 'craciun', 'crăciun']
    },
    {
      key: 'opencall',
      label: 'Open Call & Recrutare',
      icon: '📣',
      color: '#8b5cf6',
      keywords: ['open call', 'recrut', 'interviu', 'aplicant', 'aplicati', 'aplicați', 'asistent', 'asistenț']
    },
    {
      key: 'events',
      label: 'Training & Evenimente',
      icon: '🎯',
      color: '#10b981',
      keywords: ['training', 'conferint', 'conferinț', 'seminar', 'workshop', 'webinar', 'eveniment', 'event', 'study visit', 'delegat', 'gala']
    },
    {
      key: 'content',
      label: 'Articole, Site & Comunicare',
      icon: '✍️',
      color: '#0d99ff',
      keywords: ['articol', 'blog', 'campani', 'pagin', 'postar', 'grafic', 'newsletter', 'press', 'media', 'site', 'ghid', 'regulament', 'brand']
    },
    {
      key: 'other',
      label: 'Administrativ & Altele',
      icon: '📁',
      color: '#64748b',
      keywords: []
    }
  ];

  const WELCOME_BY_EMAIL = {
    'president@ro.elsa.org': {
      title: 'Ești președinte, dar acum și project manager!',
      body: 'Din president@ro.elsa.org urmărești dintr-un singur loc activitatea întregului Birou Național, deadline-uri setate și calendarul de organizare sincronizat cu Google Calendar.'
    },
    'marketing@ro.elsa.org': {
      title: 'Ești marketeer, dar acum și project manager!',
      body: 'Din marketing@ro.elsa.org coordonezi campaniile vizuale, urmărești activitatea întregului Birou Național, deadline-uri importante și calendarul de organizare sincronizat cu Google Calendar.'
    },
    'publicrelations@ro.elsa.org': {
      title: 'Ești PR-ist, dar acum și project manager!',
      body: 'Din publicrelations@ro.elsa.org urmărești dintr-un singur loc activitatea întregului Birou Național, planifici campanii, programezi articole, vizualizezi deadline-uri importante și calendarul de organizare sincronizat cu Google Calendar.'
    },
    'academicactivities@ro.elsa.org': {
      title: 'A.A. (those who know), dar acum și project manager!',
      body: 'Din academicactivities@ro.elsa.org gestionezi proiectele ariei, articolele și urmărești dintr-un singur loc activitatea întregului Birou Național, deadline-uri importante și calendarul comun sincronizat cu Google Calendar.'
    },
    'competitions@ro.elsa.org': {
      title: 'Ești la Competitions, dar acum și project manager!',
      body: 'Din competitions@ro.elsa.org gestionezi și planifici etapele competițiilor, urmărești activitatea întregului Birou Național, deadline-uri importante și calendarul de organizare sincronizat cu Google Calendar.'
    },
    'seminarsconferences@ro.elsa.org': {
      title: 'Ești la S&C, dar acum și project manager!',
      body: 'Din seminarsconferences@ro.elsa.org gestionezi și planifici activitatea ariei, urmărești activitatea întregului Birou Național, deadline-uri importante și calendarul de organizare sincronizat cu Google Calendar.'
    },
    'professionaldevelopment@ro.elsa.org': {
      title: 'Ești PD-ist, dar acum și project manager!',
      body: 'Din professionaldevelopment@ro.elsa.org coordonezi stagiile și activitatea ariei, urmărești activitatea întregului Birou Național, deadline-uri importante și calendarul de organizare sincronizat cu Google Calendar.'
    },
    'humanresources@ro.elsa.org': {
      title: 'Ești capul Resurselor Umane, dar acum și project manager!',
      body: 'Din humanresources@ro.elsa.org gestionezi și planifici training-uri, activitatea ariei, urmărești activitatea întregului Birou Național, deadline-uri importante și calendarul de organizare sincronizat cu Google Calendar.'
    },
    'fundraising@ro.elsa.org': {
      title: 'Ești la FR, dar acum și project manager!',
      body: 'Din fundraising@ro.elsa.org gestionezi activitatea ariei, organizezi contactarea de parteneri, urmărești activitatea întregului Birou Național, deadline-uri importante și calendarul de organizare sincronizat cu Google Calendar.'
    },
    'treasurer@ro.elsa.org': {
      title: 'Ești trezo, dar acum și project manager!',
      body: 'Din treasurer@ro.elsa.org gestionezi și planifici activitatea ariei, monitorizezi termene fiscale, urmărești activitatea întregului Birou Național, deadline-uri importante și calendarul de organizare sincronizat cu Google Calendar.'
    },
    'secgen@ro.elsa.org': {
      title: 'Ești Sec Gen, dar acum și project manager!',
      body: 'Din secgen@ro.elsa.org gestionezi, planifici și urmărești activitatea întregului Birou Național, deadline-uri importante (precum materialele de lucru) și calendarul de organizare sincronizat cu Google Calendar.',
      disclaimer: '(nu ești sec, gen)'
    }
  };

  const TEMPLATES = [];

  const CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
  const CHEV_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
  const GRIP_SVG = '<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="3.5" r="1.3"/><circle cx="10.5" cy="3.5" r="1.3"/><circle cx="5.5" cy="8" r="1.3"/><circle cx="10.5" cy="8" r="1.3"/><circle cx="5.5" cy="12.5" r="1.3"/><circle cx="10.5" cy="12.5" r="1.3"/></svg>';

  function esc(v) {
    return window.ELSA_API ? window.ELSA_API.escapeHtml(v) : String(v || '');
  }

  function normText(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function addDays(isoDate, delta) {
    const d = new Date((isoDate || new Date().toISOString().slice(0, 10)) + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
  }

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function classifyTaskGroup(title) {
    const n = normText(title);
    for (const g of SMART_GROUPS) {
      if (g.key === 'other') continue;
      if (g.keywords.some(kw => n.includes(normText(kw)))) return g;
    }
    return SMART_GROUPS[SMART_GROUPS.length - 1];
  }

  function defaultPmState() {
    const t = todayIso();
    return {
      settings: { calendarId: 'primary', lastSyncAt: '' },
      tasks: [
        {
          id: 't-1',
          title: 'Actualizare pagini de campanii pentru 2026-2027',
          desc: 'Pregătirea blocurilor modulare și verificarea linkurilor din Header.',
          status: 'in_progress',
          priority: 'high',
          area: 'MKT',
          assignee: 'Marketing',
          startDate: t,
          dueDate: addDays(t, 4),
          milestone: false,
          subtasks: [
            { id: 'st-1', text: 'Selectare palete de culori brand', done: true },
            { id: 'st-2', text: 'Încărcare imagini optimizate', done: false }
          ],
          attachments: [],
          comments: [],
          googleEventId: '',
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        },
        {
          id: 't-2',
          title: 'Lansare ghid & regulamente actualizate',
          desc: 'Publicarea versiunii finale în National Documents.',
          status: 'review',
          priority: 'medium',
          area: 'SG',
          assignee: 'Secretary General',
          startDate: addDays(t, -2),
          dueDate: addDays(t, 2),
          milestone: true,
          subtasks: [{ id: 'st-3', text: 'Verificare linkuri Google Drive', done: true }],
          attachments: [],
          comments: [],
          googleEventId: '',
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        },
        {
          id: 't-3',
          title: 'Pregătire apel sponsori conferință națională',
          desc: 'Mapare parteneri potențiali și actualizare bandă Partnerships.',
          status: 'todo',
          priority: 'high',
          area: 'FR',
          assignee: 'Fundraising',
          startDate: addDays(t, 1),
          dueDate: addDays(t, 9),
          milestone: false,
          subtasks: [],
          attachments: [],
          comments: [],
          googleEventId: '',
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        },
        {
          id: 't-4',
          title: 'Articol recapitulativ competiții',
          desc: 'Publicare cu Project Card atașat și taguri relevante.',
          status: 'done',
          priority: 'low',
          area: 'C',
          assignee: 'Competitions',
          startDate: addDays(t, -5),
          dueDate: addDays(t, -1),
          milestone: false,
          subtasks: [],
          attachments: [],
          comments: [],
          googleEventId: '',
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        }
      ]
    };
  }

  let pmState = loadLocal();
  if (!Array.isArray(pmState.templates)) pmState.templates = [];
  let viewMode = 'list'; // list | board | calendar | timeline
  let calMode = 'month'; // month | week
  let listGroupMode = 'smart'; // smart | status
  let tlShowPast = false;
  const openGroups = new Set(); // tracks explicitly toggled groups
  const tlOpenGroups = new Set();
  let tlGroupInit = false;
  let groupStateInitialized = false;
  let scopeMode = 'area'; // area | mine | all (default: Aria mea)
  let searchQ = '';
  let areaFilter = '';
  let calCursor = new Date();
  let dragTaskId = null;
  let dragListTaskId = null;
  let tlColWidth = (() => {
    const saved = Number(localStorage.getItem(PM_TL_WIDTH_KEY) || 260);
    return Number.isFinite(saved) && saved >= 160 && saved <= 560 ? saved : 260;
  })();

  function loadLocal() {
    try {
      const raw = JSON.parse(localStorage.getItem(PM_STORAGE_KEY) || 'null');
      if (raw && Array.isArray(raw.tasks)) return raw;
    } catch (_) {}
    return defaultPmState();
  }

  function saveLocal(pushDrive = true) {
    try { localStorage.setItem(PM_STORAGE_KEY, JSON.stringify(pmState)); } catch (_) {}
    if (pushDrive && window.ELSA_API?.accessToken) {
      const cfg = window.ELSA_API.loadConfig();
      window.ELSA_API.savePmToDrive(cfg, pmState).catch(() => {});
    }
  }

  function toast(msg, kind = 'info') {
    if (typeof window.elsaToast === 'function') window.elsaToast(msg, kind);
  }

  function getActiveUserSafe() {
    return typeof window.getElsaActiveUser === 'function' ? window.getElsaActiveUser() : { name: 'Marketing', email: '', area: 'MKT' };
  }

  function getUserAreaCode() {
    const u = getActiveUserSafe();
    const em = (u.email || '').toLowerCase();
    const map = {
      'marketing@ro.elsa.org': 'MKT',
      'president@ro.elsa.org': 'BEE',
      'publicrelations@ro.elsa.org': 'PR',
      'academicactivities@ro.elsa.org': 'AA',
      'competitions@ro.elsa.org': 'C',
      'seminarsconferences@ro.elsa.org': 'S&C',
      'professionaldevelopment@ro.elsa.org': 'PD',
      'humanresources@ro.elsa.org': 'HR',
      'fundraising@ro.elsa.org': 'FR',
      'treasurer@ro.elsa.org': 'FM',
      'secgen@ro.elsa.org': 'SG'
    };
    return map[em] || 'BN';
  }

  function inferAreaFromTitle(title) {
    const raw = String(title || '').trim();
    const bracket = raw.match(/^\[([A-Z&]+)\]\s*/);
    if (bracket && AREAS.includes(bracket[1])) return bracket[1];
    const t = raw.toLowerCase();
    // Competitions (C)
    if (/\b(nsce|mcc|moot|elsc)\b|competit|proces\s+simulat|negociere/i.test(raw)) return 'C';
    // Marketing (MKT)
    if (/\bmkt\b|marketing|social\s+media|branding|canva|grafic/i.test(raw)) return 'MKT';
    // Public Relations (PR)
    if (/\bpr\b|public\s+relations|comunicat|pres[ăa]|blog|articol/i.test(raw)) return 'PR';
    // Professional Development (PD)
    if (/\bstep\b|\bpd\b|traineeship|internship|professional\s+dev/i.test(raw)) return 'PD';
    // Seminars & Conferences (S&C)
    if (/s&c|\bsls\b|\bwls\b|seminar|conferin[țt]/i.test(raw)) return 'S&C';
    // Academic Activities (AA)
    if (/\baa\b|\blrg\b|academic|legal\s+research|human\s+rights|women['’]s\s+day|solidarity\s+day|racial\s+discrimination|drepturile\s+omului/i.test(raw)) return 'AA';
    // Human Resources (HR)
    if (/\bhr\b|\bru\b|human\s+resources|resurse\s+umane|recrut|teambuilding|evaluare/i.test(raw)) return 'HR';
    // Fundraising (FR)
    if (/\bfr\b|fundrais|sponsor|parteneriat|parteneri/i.test(raw)) return 'FR';
    // Financial Management (FM)
    if (/\bfm\b|buget|financ|fiscal|factur[ăa]|decont|treasur/i.test(raw)) return 'FM';
    // Secretary General (SG)
    if (/\bsg\b|secgen|proces[- ]verbal|statut|adunare\s+general/i.test(raw)) return 'SG';
    return 'BN';
  }

  function reclassifyGenericGCalTasks() {
    let changed = false;
    (pmState.tasks || []).forEach(t => {
      if (t.googleEventId && (!t.area || t.area === 'BN') && !(Array.isArray(t.sharedAreas) && t.sharedAreas.length)) {
        const inferred = inferAreaFromTitle(t.title);
        if (inferred && inferred !== 'BN') {
          t.area = inferred;
          changed = true;
        }
      }
    });
    if (changed) saveLocal(false);
  }
  reclassifyGenericGCalTasks();

  function getFilteredTasks() {
    const u = getActiveUserSafe();
    const myArea = getUserAreaCode();
    return pmState.tasks.filter(t => {
      const inShared = Array.isArray(t.sharedAreas) && t.sharedAreas.includes(myArea);
      const isDocTask = typeof t.dedupeKey === 'string' && t.dedupeKey.startsWith('doc-main:');
      // Strict Aria mea: my area's tasks + shared tasks assigned to me + active [Document] BN deadline (general BN stays in Toate BN!)
      if (scopeMode === 'area' && t.area !== myArea && !inShared && !(isDocTask && t.area === 'BN')) return false;
      if (scopeMode === 'mine' && (t.assignee || '').toLowerCase() !== (u.name || '').toLowerCase() && !inShared) return false;
      if (areaFilter && t.area !== areaFilter && !(Array.isArray(t.sharedAreas) && t.sharedAreas.includes(areaFilter))) return false;
      if (searchQ) {
        const hay = `${t.title} ${t.desc} ${t.area} ${t.assignee}`.toLowerCase();
        if (!hay.includes(searchQ.toLowerCase())) return false;
      }
      return true;
    });
  }

  function subtaskStats(t) {
    const total = (t.subtasks || []).length;
    const done = (t.subtasks || []).filter(s => s.done).length;
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function priorityObj(key) {
    return PRIORITIES.find(p => p.key === key) || PRIORITIES[1];
  }

  function detectLinkMeta(url) {
    const u = String(url || '').toLowerCase();
    if (u.includes('docs.google.com/document')) return { type: 'docs', label: 'Docs', color: '#4285F4', short: 'D' };
    if (u.includes('docs.google.com/spreadsheets')) return { type: 'sheets', label: 'Sheets', color: '#0F9D58', short: 'S' };
    if (u.includes('docs.google.com/presentation')) return { type: 'slides', label: 'Slides', color: '#F4B400', short: 'P' };
    if (u.includes('drive.google.com')) return { type: 'drive', label: 'Drive', color: '#14b8a6', short: 'Dr' };
    return { type: 'link', label: 'Link', color: '#94a3b8', short: '↗' };
  }

  function safeHref(url) {
    const trimmed = String(url || '').trim();
    if (!trimmed) return '#';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return 'https://' + trimmed;
  }

  function renderDocChips(t) {
    const links = Array.isArray(t.links) ? t.links : [];
    if (!links.length) return '';
    return links.slice(0, 3).map(lnk => {
      const m = detectLinkMeta(lnk.url);
      const txt = lnk.label || m.label;
      return `<a class="pm-doc-chip" style="border-color:${m.color}55;background:${m.color}1e;color:${m.color}" href="${esc(safeHref(lnk.url))}" target="_blank" rel="noopener" title="${esc(txt)} — ${esc(lnk.url)}"><span class="pm-doc-dot" style="background:${m.color}"></span><span>${esc(txt)}</span></a>`;
    }).join('') + (links.length > 3 ? `<span class="pm-sub-chip">+${links.length - 3}</span>` : '');
  }

  function toggleTaskDone(taskId, e) {
    if (e) e.stopPropagation();
    const t = pmState.tasks.find(x => x.id === taskId);
    if (!t) return;
    t.status = t.status === 'done' ? 'todo' : 'done';
    t.updatedAt = new Date().toISOString();
    saveLocal();
    renderBodyOnly();
  }

  function closeFormModalClean() {
    const modal = document.getElementById('formModal');
    modal.classList.add('is-hidden');
    modal.querySelector('.modal-dialog')?.classList.remove('pm-task-dialog');
  }

  function render() {
    const root = document.getElementById('pmRoot');
    if (!root) return;
    const tasks = getFilteredTasks();
    const myArea = getUserAreaCode();
    const overdueCount = tasks.filter(t => t.dueDate && t.dueDate < todayIso() && t.status !== 'done').length;

    root.innerHTML = `
      <div class="pm-header">
        <div>
          <h1>Management</h1>
          <p class="muted small">Organizarea taskurilor, activității și calendarul Biroului Național${overdueCount ? ` · <span class="pm-overdue-pill">${overdueCount} întârziate</span>` : ''}${pmState.settings.lastSyncAt ? ` · Ultimul sync: ${esc(pmState.settings.lastSyncAt)}` : ''}</p>
        </div>
        <div class="head-actions">
          <button class="btn-secondary btn-sm" id="pmCalCfgBtn" type="button" title="Configurează ID-ul Google Calendar al BN">Calendar BN</button>
          <button class="btn-secondary btn-sm" id="pmSyncCalBtn" type="button">↻ Sync Calendar</button>
          <button class="btn-secondary btn-sm" id="pmTemplateBtn" type="button">+ Template</button>
          <button class="btn-primary btn-sm" id="pmNewTaskBtn" type="button">+ Task nou</button>
        </div>
      </div>

      <div class="pm-toolbar" id="pmToolbar">
        <div class="segmented" id="pmViewSwitch" role="tablist">
          <button class="seg-btn ${viewMode === 'list' ? 'is-active' : ''}" data-pm-view="list" type="button">Listă</button>
          <button class="seg-btn ${viewMode === 'board' ? 'is-active' : ''}" data-pm-view="board" type="button">Kanban</button>
          <button class="seg-btn ${viewMode === 'calendar' ? 'is-active' : ''}" data-pm-view="calendar" type="button">Calendar</button>
          <button class="seg-btn ${viewMode === 'timeline' ? 'is-active' : ''}" data-pm-view="timeline" type="button">Timeline</button>
        </div>

        <div class="pm-scope-group" id="pmScopeSwitch">
          <button class="route-pill ${scopeMode === 'area' ? 'is-active' : ''}" data-pm-scope="area" type="button">Aria mea (${esc(myArea)})</button>
          <button class="route-pill ${scopeMode === 'mine' ? 'is-active' : ''}" data-pm-scope="mine" type="button">Taskurile mele</button>
          <button class="route-pill ${scopeMode === 'all' ? 'is-active' : ''}" data-pm-scope="all" type="button">Toate BN</button>
        </div>

        <div class="pm-filters-right">
          <select id="pmAreaFilter">
            <option value="">Toate ariile</option>
            ${AREAS.map(a => `<option value="${a}" ${areaFilter === a ? 'selected' : ''}>${a}</option>`).join('')}
          </select>
          <input type="search" id="pmSearchInput" placeholder="Caută task..." value="${esc(searchQ)}" />
        </div>
      </div>

      <div class="pm-body" id="pmBody"></div>
    `;

    root.querySelectorAll('[data-pm-view]').forEach(b => b.addEventListener('click', () => { viewMode = b.dataset.pmView; render(); }));
    root.querySelectorAll('[data-pm-scope]').forEach(b => b.addEventListener('click', () => { scopeMode = b.dataset.pmScope; render(); }));
    root.querySelector('#pmAreaFilter').addEventListener('change', e => { areaFilter = e.target.value; render(); });
    root.querySelector('#pmSearchInput').addEventListener('input', e => { searchQ = e.target.value; renderBodyOnly(); });
    root.querySelector('#pmNewTaskBtn').addEventListener('click', () => openTaskModal(null));
    root.querySelector('#pmTemplateBtn').addEventListener('click', openTemplateModal);
    root.querySelector('#pmCalCfgBtn').addEventListener('click', openCalendarConfigModal);
    root.querySelector('#pmSyncCalBtn').addEventListener('click', syncBidirectionalCalendar);

    renderBodyOnly();
  }

  function renderBodyOnly() {
    const body = document.getElementById('pmBody');
    if (!body) return;
    const tasks = getFilteredTasks();
    if (viewMode === 'list') renderList(body, tasks);
    else if (viewMode === 'board') renderKanban(body, tasks);
    else if (viewMode === 'calendar') renderCalendar(body, tasks);
    else renderTimeline(body, tasks);
  }

  function renderTaskMeta(t) {
    const p = priorityObj(t.priority);
    const st = subtaskStats(t);
    const overdue = t.dueDate && t.dueDate < todayIso() && t.status !== 'done';
    return `
      <div class="pm-card-meta">
        <span class="pm-prio-dot" style="background:${p.color}" title="Prioritate: ${p.label}"></span>
        <span class="badge-soft">${esc(t.area || 'BN')}</span>
        ${t.milestone ? '<span class="pm-milestone-chip" title="Milestone">◆</span>' : ''}
        ${t.googleEventId ? '<span class="pm-gcal-chip" title="Sincronizat cu Google Calendar">GCal</span>' : ''}
        ${t.dueDate ? `<span class="pm-due ${overdue ? 'is-overdue' : ''}">${esc(t.dueDate.slice(5))}</span>` : ''}
        ${st.total ? `<span class="pm-sub-chip">${st.done}/${st.total}</span>` : ''}
        ${renderDocChips(t)}
      </div>`;
  }

  function renderListRow(t) {
    const p = priorityObj(t.priority);
    const s = subtaskStats(t);
    const isDone = t.status === 'done';
    const overdue = t.dueDate && t.dueDate < todayIso() && !isDone;
    return `
      <div class="pm-list-row ${isDone ? 'is-done' : ''}" draggable="true" data-pm-open="${esc(t.id)}" data-pm-list-row="${esc(t.id)}">
        <span class="pm-row-grip" title="Trage pentru a reordona">${GRIP_SVG}</span>
        <button class="pm-check-btn ${isDone ? 'is-done' : ''}" data-pm-toggle-done="${esc(t.id)}" type="button" title="${isDone ? 'Redeschide task' : 'Marchează finalizat'}" aria-label="Bifează finalizat">${CHECK_SVG}</button>
        <span class="pm-prio-dot" style="background:${p.color}" title="Prioritate: ${p.label}"></span>
        <div class="pm-list-title">
          <strong>${t.milestone ? '◆ ' : ''}${esc(t.title)}</strong>
          ${(s.total || (t.links || []).length) ? `<div class="pm-list-subrow">${s.total ? `<div class="pm-mini-prog"><span style="width:${s.pct}%"></span></div>` : ''}${renderDocChips(t)}</div>` : ''}
        </div>
        <span class="badge-soft">${esc(t.area || 'BN')}</span>
        <span class="muted small pm-hide-sm">${esc(t.assignee || 'Nealocat')}</span>
        <span class="pm-due ${overdue ? 'is-overdue' : ''}">${esc(t.dueDate || '—')}</span>
        ${t.googleEventId ? '<span class="pm-gcal-chip">GCal</span>' : '<span class="pm-gcal-placeholder"></span>'}
      </div>`;
  }

  function taskSortCmp(a, b) {
    const oa = typeof a.order === 'number' ? a.order : 999999;
    const ob = typeof b.order === 'number' ? b.order : 999999;
    if (oa !== ob) return oa - ob;
    return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
  }

  function buildGroups(tasks) {
    if (listGroupMode === 'status') {
      return STATUSES.map(st => ({
        key: 'st-' + st.key,
        label: st.label,
        iconHtml: `<span class="pm-status-dot" style="background:${st.color}"></span>`,
        statusKey: st.key,
        items: tasks.filter(t => t.status === st.key).sort(taskSortCmp)
      }));
    }
    const buckets = new Map();
    for (const g of SMART_GROUPS) buckets.set(g.key, []);
    for (const t of tasks) {
      const g = classifyTaskGroup(t.title);
      buckets.get(g.key).push(t);
    }
    return SMART_GROUPS
      .map(g => ({
        key: 'sg-' + g.key,
        label: g.label,
        iconHtml: `<span class="pm-group-icon" style="background:${g.color}22">${g.icon}</span>`,
        items: buckets.get(g.key).sort(taskSortCmp)
      }))
      .filter(g => g.items.length > 0);
  }

  function renderList(body, tasks) {
    const groups = buildGroups(tasks);

    // Initialize smart collapse state once: groups with <= 3 items open, larger ones collapsed for clean overview
    if (!groupStateInitialized) {
      groups.forEach(g => {
        if (g.items.length <= 3) openGroups.add(g.key);
      });
      groupStateInitialized = true;
    }

    const today = todayIso();

    body.innerHTML = `
      <div class="pm-list-top-bar">
        <div class="pm-quick-add-bar">
          <input type="text" id="pmQuickAddInput" placeholder="+ Adaugă un task rapid și apasă Enter..." aria-label="Task rapid" />
          <button class="btn-primary btn-sm" id="pmQuickAddSubmit" type="button">Adaugă</button>
        </div>
        <div class="pm-group-controls">
          <div class="segmented">
            <button class="seg-btn ${listGroupMode === 'smart' ? 'is-active' : ''}" data-pm-gmode="smart" type="button">Grupare smart</button>
            <button class="seg-btn ${listGroupMode === 'status' ? 'is-active' : ''}" data-pm-gmode="status" type="button">După status</button>
          </div>
          <button class="btn-secondary btn-sm" id="pmExpandAllBtn" type="button">Extinde</button>
          <button class="btn-secondary btn-sm" id="pmCollapseAllBtn" type="button">Restrânge</button>
        </div>
      </div>
      <div class="pm-list-groups-wrap" id="pmGroupsContainer">
        ${groups.map(g => {
          const isOpen = openGroups.has(g.key) || !!searchQ;
          const doneCount = g.items.filter(t => t.status === 'done').length;
          const pct = g.items.length ? Math.round((doneCount / g.items.length) * 100) : 0;
          const nextTask = g.items.find(t => t.status !== 'done' && t.dueDate && t.dueDate >= today) || g.items.find(t => t.dueDate);
          return `
            <div class="pm-list-group ${isOpen ? 'is-open' : 'is-collapsed'}" data-pm-grp="${esc(g.key)}">
              <div class="pm-list-head" data-pm-grp-toggle="${esc(g.key)}">
                <span class="pm-group-chev">${CHEV_SVG}</span>
                ${g.iconHtml}
                <strong>${esc(g.label)}</strong>
                <span class="badge-soft">${g.items.length}</span>
                <div class="pm-group-meta-right">
                  ${nextTask ? `<span class="pm-group-next">Următor: ${esc(nextTask.dueDate)}</span>` : ''}
                  ${g.items.length ? `
                    <span class="pm-group-prog" title="${doneCount} din ${g.items.length} finalizate">
                      <span class="pm-group-prog-bar"><span style="width:${pct}%"></span></span>
                      ${doneCount}/${g.items.length}
                    </span>` : ''}
                  ${g.statusKey ? `<button class="btn-secondary btn-sm" data-pm-quick-add="${g.statusKey}" type="button">+ Adaugă</button>` : ''}
                </div>
              </div>
              <div class="pm-list-rows">
                ${g.items.map(renderListRow).join('') || '<div class="muted small" style="padding:12px 14px;">Niciun task în această secțiune.</div>'}
              </div>
            </div>`;
        }).join('') || '<div class="panel-card muted small" style="padding:20px;text-align:center;">Niciun task nu corespunde filtrelor curente.</div>'}
      </div>`;

    const doQuickAdd = () => {
      const inp = body.querySelector('#pmQuickAddInput');
      const title = (inp?.value || '').trim();
      if (!title) return;
      const newTask = {
        id: 't-' + Date.now(),
        title,
        desc: '',
        status: 'todo',
        priority: 'medium',
        area: getUserAreaCode(),
        assignee: getActiveUserSafe().name || 'Marketing',
        startDate: todayIso(),
        dueDate: addDays(todayIso(), 3),
        milestone: false,
        subtasks: [],
        attachments: [],
        comments: [],
        googleEventId: '',
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };
      pmState.tasks.unshift(newTask);
      const targetGrp = classifyTaskGroup(title);
      openGroups.add('sg-' + targetGrp.key);
      saveLocal();
      renderBodyOnly();
      toast(`Task adăugat în „${targetGrp.label}”`, 'success');
    };

    body.querySelector('#pmQuickAddSubmit').addEventListener('click', doQuickAdd);
    body.querySelector('#pmQuickAddInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); doQuickAdd(); }
    });

    body.querySelectorAll('[data-pm-gmode]').forEach(btn => btn.addEventListener('click', () => {
      listGroupMode = btn.dataset.pmGmode;
      groupStateInitialized = false;
      openGroups.clear();
      renderBodyOnly();
    }));

    body.querySelector('#pmExpandAllBtn').addEventListener('click', () => {
      groups.forEach(g => openGroups.add(g.key));
      renderBodyOnly();
    });
    body.querySelector('#pmCollapseAllBtn').addEventListener('click', () => {
      openGroups.clear();
      renderBodyOnly();
    });

    body.querySelectorAll('[data-pm-grp-toggle]').forEach(head => {
      head.addEventListener('click', e => {
        if (e.target.closest('[data-pm-quick-add]')) return;
        const key = head.dataset.pmGrpToggle;
        if (openGroups.has(key)) openGroups.delete(key);
        else openGroups.add(key);
        const card = head.closest('.pm-list-group');
        card.classList.toggle('is-open', openGroups.has(key));
        card.classList.toggle('is-collapsed', !openGroups.has(key));
      });
    });

    body.querySelectorAll('[data-pm-toggle-done]').forEach(btn => btn.addEventListener('click', e => toggleTaskDone(btn.dataset.pmToggleDone, e)));
    body.querySelectorAll('[data-pm-open]').forEach(el => el.addEventListener('click', e => {
      if (e.target.closest('[data-pm-toggle-done], .pm-doc-chip, .pm-row-grip')) return;
      openTaskModal(el.dataset.pmOpen);
    }));
    // Drag & Drop reordering within list rows
    body.querySelectorAll('.pm-list-row').forEach(row => {
      row.addEventListener('dragstart', e => {
        dragListTaskId = row.dataset.pmListRow;
        row.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', dragListTaskId);
      });
      row.addEventListener('dragend', () => {
        dragListTaskId = null;
        body.querySelectorAll('.pm-list-row').forEach(r => r.classList.remove('is-dragging', 'is-drag-over'));
      });
      row.addEventListener('dragover', e => {
        if (!dragListTaskId || dragListTaskId === row.dataset.pmListRow) return;
        e.preventDefault();
        body.querySelectorAll('.pm-list-row').forEach(r => r.classList.remove('is-drag-over'));
        row.classList.add('is-drag-over');
      });
      row.addEventListener('drop', e => {
        if (!dragListTaskId || dragListTaskId === row.dataset.pmListRow) return;
        e.preventDefault();
        const srcId = dragListTaskId;
        const dstId = row.dataset.pmListRow;
        const srcTask = pmState.tasks.find(x => x.id === srcId);
        const dstTask = pmState.tasks.find(x => x.id === dstId);
        if (!srcTask || !dstTask) return;
        // Re-index all tasks currently rendered in this group for clean deterministic order
        const grpEl = row.closest('.pm-list-group');
        const orderedIds = Array.from(grpEl.querySelectorAll('.pm-list-row')).map(r => r.dataset.pmListRow);
        const fromIdx = orderedIds.indexOf(srcId);
        const toIdx = orderedIds.indexOf(dstId);
        if (fromIdx >= 0 && toIdx >= 0) {
          orderedIds.splice(fromIdx, 1);
          orderedIds.splice(toIdx, 0, srcId);
          orderedIds.forEach((id, idx) => {
            const item = pmState.tasks.find(x => x.id === id);
            if (item) item.order = idx;
          });
          if (listGroupMode === 'status') srcTask.status = dstTask.status;
        } else {
          if (listGroupMode === 'status') srcTask.status = dstTask.status;
          srcTask.order = (typeof dstTask.order === 'number' ? dstTask.order : 0) - 0.5;
        }
        srcTask.updatedAt = new Date().toISOString();
        saveLocal();
        renderBodyOnly();
      });
    });
    body.querySelectorAll('[data-pm-quick-add]').forEach(btn => btn.addEventListener('click', e => {
      e.stopPropagation();
      openTaskModal(null, { status: btn.dataset.pmQuickAdd });
    }));
  }

  function isMeetingTask(t) {
    return classifyTaskGroup(t.title).key === 'meetings';
  }

  function renderKanban(body, tasks) {
    tasks = tasks.filter(t => !isMeetingTask(t));
    body.innerHTML = `<div class="pm-kanban">
      ${STATUSES.map(st => {
        const col = tasks.filter(t => t.status === st.key);
        return `
          <div class="pm-col" data-pm-col="${st.key}">
            <div class="pm-col-head">
              <div><span class="pm-status-dot" style="background:${st.color}"></span><strong>${st.label}</strong> <span class="badge-soft">${col.length}</span></div>
              <button class="mini-icon-btn" data-pm-quick-add="${st.key}" type="button" title="Task nou în ${st.label}">+</button>
            </div>
            <div class="pm-col-cards">
              ${col.map(t => {
                const isDone = t.status === 'done';
                return `
                  <div class="pm-card ${isDone ? 'is-done' : ''}" draggable="true" data-pm-card="${esc(t.id)}">
                    <div class="pm-card-top">
                      <button class="pm-check-btn ${isDone ? 'is-done' : ''}" data-pm-toggle-done="${esc(t.id)}" type="button" title="${isDone ? 'Redeschide' : 'Finalizat'}">${CHECK_SVG}</button>
                      <div class="pm-card-title">${esc(t.title)}</div>
                    </div>
                    ${t.desc ? `<div class="pm-card-desc">${esc(t.desc)}</div>` : ''}
                    ${renderTaskMeta(t)}
                    <div class="pm-card-foot">
                      <small class="muted">${esc(t.assignee || 'Nealocat')}</small>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          </div>`;
      }).join('')}
    </div>`;

    body.querySelectorAll('[data-pm-quick-add]').forEach(btn => btn.addEventListener('click', () => openTaskModal(null, { status: btn.dataset.pmQuickAdd })));
    body.querySelectorAll('[data-pm-toggle-done]').forEach(btn => btn.addEventListener('click', e => toggleTaskDone(btn.dataset.pmToggleDone, e)));
    body.querySelectorAll('.pm-card').forEach(card => {
      card.addEventListener('click', e => {
        if (e.target.closest('[data-pm-toggle-done], .pm-doc-chip')) return;
        openTaskModal(card.dataset.pmCard);
      });
      card.addEventListener('dragstart', e => {
        dragTaskId = card.dataset.pmCard;
        card.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', dragTaskId);
      });
      card.addEventListener('dragend', () => {
        dragTaskId = null;
        body.querySelectorAll('.pm-card, .pm-col').forEach(x => x.classList.remove('is-dragging', 'is-drag-over'));
      });
    });
    body.querySelectorAll('.pm-col').forEach(col => {
      col.addEventListener('dragover', e => { if (!dragTaskId) return; e.preventDefault(); col.classList.add('is-drag-over'); });
      col.addEventListener('dragleave', () => col.classList.remove('is-drag-over'));
      col.addEventListener('drop', e => {
        if (!dragTaskId) return;
        e.preventDefault();
        col.classList.remove('is-drag-over');
        const task = pmState.tasks.find(x => x.id === dragTaskId);
        if (task && task.status !== col.dataset.pmCol) {
          task.status = col.dataset.pmCol;
          task.updatedAt = new Date().toISOString();
          saveLocal();
          renderBodyOnly();
        }
      });
    });
  }

  function renderCalendar(body, tasks) {
    const names = ['Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie', 'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'];
    const dows = ['LUN', 'MAR', 'MIE', 'JOI', 'VIN', 'SÂM', 'DUM'];

    if (calMode === 'week') {
      const ref = new Date(calCursor);
      const dayOfWeek = (ref.getDay() + 6) % 7; // Mon=0..Sun=6
      ref.setDate(ref.getDate() - dayOfWeek);
      const weekDates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(ref);
        d.setDate(ref.getDate() + i);
        return {
          iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
          day: d.getDate(),
          dow: dows[i],
          monthLabel: names[d.getMonth()].slice(0, 3)
        };
      });
      const rangeLabel = `${weekDates[0].day} ${weekDates[0].monthLabel} – ${weekDates[6].day} ${weekDates[6].monthLabel} ${ref.getFullYear()}`;
      body.innerHTML = `
        <div class="pm-cal-head">
          <div class="pm-cal-head-left">
            <div class="pm-cal-nav">
              <button class="btn-secondary btn-sm" id="pmCalPrev" type="button" aria-label="Săptămâna anterioară">←</button>
              <button class="btn-secondary btn-sm" id="pmCalToday" type="button">Astăzi</button>
              <button class="btn-secondary btn-sm" id="pmCalNext" type="button" aria-label="Săptămâna următoare">→</button>
            </div>
            <strong class="pm-cal-month-label">${rangeLabel}</strong>
          </div>
          <div class="segmented">
            <button class="seg-btn" data-pm-calmode="month" type="button">Lună</button>
            <button class="seg-btn is-active" data-pm-calmode="week" type="button">Săptămână</button>
          </div>
        </div>
        <div class="pm-cal-week-grid">
          ${weekDates.map(wd => {
            const isToday = wd.iso === todayIso();
            const dayTasks = tasks.filter(t => t.dueDate === wd.iso);
            return `
              <div class="pm-week-col ${isToday ? 'is-today' : ''}">
                <div class="pm-week-head">
                  <div><small>${wd.dow}</small><strong>${wd.day}</strong></div>
                  <button class="cal-add-btn" style="opacity:1" data-pm-cal-add="${wd.iso}" type="button" title="Task nou pe ${wd.iso}">+</button>
                </div>
                <div class="pm-week-body">
                  ${dayTasks.map(t => {
                    const p = priorityObj(t.priority);
                    const isDone = t.status === 'done';
                    const tint = t.milestone ? '#f59e0b' : p.color;
                    return `
                      <div class="pm-week-card ${isDone ? 'is-done' : ''}" style="border-left-color:${tint}" data-pm-open="${esc(t.id)}">
                        <div style="display:flex;align-items:flex-start;gap:6px;">
                          <button class="pm-check-btn ${isDone ? 'is-done' : ''}" data-pm-toggle-done="${esc(t.id)}" type="button">${CHECK_SVG}</button>
                          <strong>${t.milestone ? '◆ ' : ''}${esc(t.title)}</strong>
                        </div>
                        <div class="pm-card-meta">
                          <span class="badge-soft">${esc(t.area || 'BN')}</span>
                          ${renderDocChips(t)}
                        </div>
                      </div>`;
                  }).join('')}
                </div>
              </div>`;
          }).join('')}
        </div>`;

      body.querySelector('#pmCalPrev').addEventListener('click', () => { calCursor.setDate(calCursor.getDate() - 7); renderBodyOnly(); });
      body.querySelector('#pmCalToday').addEventListener('click', () => { calCursor = new Date(); renderBodyOnly(); });
      body.querySelector('#pmCalNext').addEventListener('click', () => { calCursor.setDate(calCursor.getDate() + 7); renderBodyOnly(); });
      body.querySelectorAll('[data-pm-calmode]').forEach(b => b.addEventListener('click', () => { calMode = b.dataset.pmCalmode; renderBodyOnly(); }));
      body.querySelectorAll('[data-pm-toggle-done]').forEach(b => b.addEventListener('click', e => toggleTaskDone(b.dataset.pmToggleDone, e)));
      body.querySelectorAll('[data-pm-cal-add]').forEach(b => b.addEventListener('click', () => openTaskModal(null, { startDate: b.dataset.pmCalAdd, dueDate: b.dataset.pmCalAdd })));
      body.querySelectorAll('[data-pm-open]').forEach(b => b.addEventListener('click', e => {
        if (e.target.closest('[data-pm-toggle-done], .pm-doc-chip')) return;
        openTaskModal(b.dataset.pmOpen);
      }));
      return;
    }

    const y = calCursor.getFullYear();
    const m = calCursor.getMonth();
    const first = new Date(y, m, 1);
    const startPad = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startPad; i++) cells.push('');
    for (let d = 1; d <= daysInMonth; d++) cells.push(`${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);

    body.innerHTML = `
      <div class="pm-cal-head">
        <div class="pm-cal-head-left">
          <div class="pm-cal-nav">
            <button class="btn-secondary btn-sm" id="pmCalPrev" type="button" aria-label="Luna anterioară">←</button>
            <button class="btn-secondary btn-sm" id="pmCalToday" type="button">Astăzi</button>
            <button class="btn-secondary btn-sm" id="pmCalNext" type="button" aria-label="Luna următoare">→</button>
          </div>
          <strong class="pm-cal-month-label">${names[m]} ${y}</strong>
        </div>
        <div class="segmented">
          <button class="seg-btn is-active" data-pm-calmode="month" type="button">Lună</button>
          <button class="seg-btn" data-pm-calmode="week" type="button">Săptămână</button>
        </div>
      </div>
      <div class="pm-cal-grid">
        ${dows.map(d => `<div class="pm-cal-dow">${d}</div>`).join('')}
        ${cells.map(iso => {
          if (!iso) return '<div class="pm-cal-cell is-empty"></div>';
          const dayNum = Number(iso.slice(8));
          const dayTasks = tasks.filter(t => t.dueDate === iso);
          const isToday = iso === todayIso();
          return `
            <div class="pm-cal-cell ${isToday ? 'is-today' : ''}">
              <div class="pm-cal-cell-top">
                <span class="cal-day-num">${dayNum}</span>
                <button class="cal-add-btn" data-pm-cal-add="${iso}" type="button" title="Task nou pe ${iso}">+</button>
              </div>
              <div class="pm-cal-events">
                ${dayTasks.map(t => {
                  const p = priorityObj(t.priority);
                  const isDone = t.status === 'done';
                  const tint = t.milestone ? '#f59e0b' : p.color;
                  return `
                    <button class="pm-cal-event ${isDone ? 'is-done' : ''}" style="background:${tint}22;border-color:${tint}44;" data-pm-open="${esc(t.id)}" type="button" title="${esc(t.title)}">
                      <span class="pm-cal-event-dot" style="background:${tint}"></span>
                      <span class="pm-cal-event-text">${t.milestone ? '◆ ' : ''}${esc(t.title)}</span>
                    </button>`;
                }).join('')}
              </div>
            </div>`;
        }).join('')}
      </div>
    `;

    body.querySelector('#pmCalPrev').addEventListener('click', () => { calCursor.setMonth(calCursor.getMonth() - 1); renderBodyOnly(); });
    body.querySelector('#pmCalToday').addEventListener('click', () => { calCursor = new Date(); renderBodyOnly(); });
    body.querySelector('#pmCalNext').addEventListener('click', () => { calCursor.setMonth(calCursor.getMonth() + 1); renderBodyOnly(); });
    body.querySelectorAll('[data-pm-calmode]').forEach(b => b.addEventListener('click', () => { calMode = b.dataset.pmCalmode; renderBodyOnly(); }));
    body.querySelectorAll('[data-pm-cal-add]').forEach(b => b.addEventListener('click', () => openTaskModal(null, { startDate: b.dataset.pmCalAdd, dueDate: b.dataset.pmCalAdd })));
    body.querySelectorAll('[data-pm-open]').forEach(b => b.addEventListener('click', () => openTaskModal(b.dataset.pmOpen)));
  }

  function renderTimeline(body, tasks) {
    tasks = tasks.filter(t => !isMeetingTask(t));
    const start = addDays(todayIso(), -3);
    const totalDays = 28;
    const days = Array.from({ length: totalDays }, (_, i) => addDays(start, i));
    const endWin = days[totalDays - 1];
    const todayIdx = days.indexOf(todayIso());
    const todayLeftPct = todayIdx >= 0 ? ((todayIdx + 0.5) / totalDays) * 100 : -1;

    const allDated = tasks.filter(t => t.dueDate || t.startDate);
    const pastCount = allDated.filter(t => (t.dueDate || t.startDate) < start).length;
    const visible = (tlShowPast ? allDated : allDated.filter(t => (t.dueDate || t.startDate) >= start))
      .sort((a, b) => (a.startDate || a.dueDate).localeCompare(b.startDate || b.dueDate));

    const buckets = new Map();
    SMART_GROUPS.forEach(g => buckets.set(g.key, []));
    visible.forEach(t => buckets.get(classifyTaskGroup(t.title).key).push(t));
    const tlGroups = SMART_GROUPS.map(g => ({ ...g, items: buckets.get(g.key) })).filter(g => g.items.length > 0);

    if (!tlGroupInit) {
      tlGroups.forEach(g => { if (g.items.length <= 4) tlOpenGroups.add(g.key); });
      tlGroupInit = true;
    }

    body.innerHTML = `
      <div class="pm-tl-toolbar">
        <span class="muted small">Fereastră: <strong>${esc(start)}</strong> → <strong>${esc(endWin)}</strong> (${visible.length} taskuri active)</span>
        <div class="panel-actions" style="gap:6px;">
          ${pastCount ? `<button class="route-pill ${tlShowPast ? 'is-active' : ''}" id="pmTlTogglePast" type="button">${tlShowPast ? 'Ascunde' : 'Arată'} trecute (${pastCount})</button>` : ''}
        </div>
      </div>
      <div class="panel-card pm-timeline-wrap" id="pmTlWrap" style="--pm-tl-col-w:${tlColWidth}px">
        <div class="pm-tl-grid">
          <div class="pm-tl-head-row">
            <div class="pm-tl-name-col">
              <span>Task</span>
              <div class="pm-tl-resizer" id="pmTlResizer" title="Trage pentru a redimensiona coloana (dublu-click pentru reset)"></div>
            </div>
            <div class="pm-tl-days">
              ${days.map(d => `<div class="pm-tl-day ${d === todayIso() ? 'is-today' : ''}">${d.slice(8)}</div>`).join('')}
            </div>
          </div>
          ${tlGroups.map(g => {
            const isOpen = tlOpenGroups.has(g.key);
            return `
              <div class="pm-tl-group-head" data-pm-tl-grp="${g.key}">
                <span class="pm-group-chev" style="transform:${isOpen ? 'rotate(90deg)' : 'none'}">${CHEV_SVG}</span>
                <span>${g.icon}</span>
                <strong>${esc(g.label)}</strong>
                <span class="badge-soft">${g.items.length}</span>
              </div>
              ${isOpen ? g.items.map(t => {
                const s = t.startDate || t.dueDate;
                const e = t.dueDate || t.startDate;
                const sIdx = Math.max(0, days.indexOf(s) >= 0 ? days.indexOf(s) : (s < start ? 0 : totalDays - 1));
                const eIdx = Math.min(totalDays - 1, days.indexOf(e) >= 0 ? days.indexOf(e) : (e > endWin ? totalDays - 1 : 0));
                const leftPct = (sIdx / totalDays) * 100;
                const widthPct = Math.max(3.6, ((Math.max(eIdx, sIdx) - sIdx + 1) / totalDays) * 100);
                const p = priorityObj(t.priority);
                const tint = t.milestone ? '#f59e0b' : p.color;
                return `
                  <div class="pm-tl-row" data-pm-open="${esc(t.id)}">
                    <div class="pm-tl-name-col" title="${esc(t.title)}">
                      <span class="badge-soft">${esc(t.area || 'BN')}</span>
                      <strong>${esc(t.title)}</strong>
                      <div class="pm-tl-resizer" data-tl-resize-handle></div>
                    </div>
                    <div class="pm-tl-track">
                      ${todayLeftPct >= 0 ? `<div class="pm-tl-today-line" style="left:${todayLeftPct}%"></div>` : ''}
                      <div class="pm-tl-bar ${t.milestone ? 'is-milestone' : ''}" style="left:${leftPct}%;width:${widthPct}%;background:${tint};" title="${esc(t.title)} · ${esc(s)} → ${esc(e)}">
                        ${widthPct >= 10 ? `<span class="pm-tl-bar-date">${esc(e.slice(5))}</span>` : ''}
                      </div>
                    </div>
                  </div>`;
              }).join('') : ''}`;
          }).join('') || '<p class="muted small" style="padding:18px;text-align:center;">Niciun task activ în următoarele 4 săptămâni.</p>'}
        </div>
      </div>`;

    body.querySelector('#pmTlTogglePast')?.addEventListener('click', () => { tlShowPast = !tlShowPast; renderBodyOnly(); });
    body.querySelectorAll('[data-pm-tl-grp]').forEach(h => h.addEventListener('click', () => {
      const k = h.dataset.pmTlGrp;
      if (tlOpenGroups.has(k)) tlOpenGroups.delete(k); else tlOpenGroups.add(k);
      renderBodyOnly();
    }));

    const wrap = body.querySelector('#pmTlWrap');
    body.querySelectorAll('.pm-tl-resizer').forEach(handle => {
      handle.addEventListener('click', e => e.stopPropagation());
      handle.addEventListener('dblclick', e => {
        e.stopPropagation();
        tlColWidth = 260;
        wrap.style.setProperty('--pm-tl-col-w', `${tlColWidth}px`);
        try { localStorage.setItem(PM_TL_WIDTH_KEY, String(tlColWidth)); } catch (_) {}
      });
      handle.addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
        const startX = e.clientX;
        const startW = tlColWidth;
        handle.classList.add('is-resizing');
        document.body.style.cursor = 'col-resize';

        const onMove = ev => {
          tlColWidth = Math.max(160, Math.min(560, startW + (ev.clientX - startX)));
          wrap.style.setProperty('--pm-tl-col-w', `${tlColWidth}px`);
        };
        const onUp = () => {
          handle.classList.remove('is-resizing');
          document.body.style.cursor = '';
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          try { localStorage.setItem(PM_TL_WIDTH_KEY, String(tlColWidth)); } catch (_) {}
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    });

    body.querySelectorAll('[data-pm-open]').forEach(el => el.addEventListener('click', e => {
      if (e.target.closest('.pm-tl-resizer')) return;
      openTaskModal(el.dataset.pmOpen);
    }));
  }

  function openTaskModal(taskId, preset = {}) {
    const existing = taskId ? pmState.tasks.find(x => x.id === taskId) : null;
    const t = existing ? JSON.parse(JSON.stringify(existing)) : {
      id: 't-' + Date.now(),
      title: '',
      desc: '',
      status: preset.status || 'todo',
      priority: 'medium',
      area: getUserAreaCode(),
      assignee: getActiveUserSafe().name || 'Marketing',
      startDate: preset.startDate || todayIso(),
      dueDate: preset.dueDate || addDays(todayIso(), 3),
      milestone: false,
      subtasks: [],
      links: [],
      attachments: [],
      comments: [],
      googleEventId: '',
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    if (!Array.isArray(t.links)) t.links = [];

    const modal = document.getElementById('formModal');
    const dialog = modal.querySelector('.modal-dialog');
    dialog?.classList.add('pm-task-dialog');
    const form = document.getElementById('formModalBody');
    document.getElementById('formModalTitle').textContent = existing ? 'Detalii task' : 'Task nou';

    const members = (window.ELSA_INITIAL_STATE?.users || []).map(u => u.name);

    function drawModal() {
      const isDone = t.status === 'done';

      form.innerHTML = `
        <div class="pm-modal-title-row">
          <input class="pm-modal-title-input" type="text" id="pmfTitle" value="${esc(t.title)}" required placeholder="Scrie titlul taskului..." />
          ${t.googleEventId ? '<span class="pm-gcal-chip">GCal</span>' : ''}
        </div>

        <div class="pm-modal-grid">
          <div class="pm-modal-col-main">
            <label class="field pm-desc-field"><span>Descriere</span><textarea class="pm-desc-area" id="pmfDesc" placeholder="Adaugă detalii, context sau note pentru colegi...">${esc(t.desc || '')}</textarea></label>

            <div class="pm-links-box">
              <div class="card-head" style="margin-bottom:6px;">
                <strong class="small">Documente &amp; linkuri (${t.links.length})</strong>
                <span class="muted small">Docs · Sheets · Slides · Drive</span>
              </div>
              <div id="pmLinksList">
                ${t.links.map((lnk, i) => {
                  const m = detectLinkMeta(lnk.url);
                  return `
                    <div class="pm-link-row">
                      <span class="pm-doc-dot" style="background:${m.color}"></span>
                      <a href="${esc(safeHref(lnk.url))}" target="_blank" rel="noopener">${esc(lnk.label || m.label)} ↗</a>
                      <span class="muted small">${esc(m.label)}</span>
                      <button class="btn-danger btn-sm" data-pm-lnk-del="${i}" type="button" aria-label="Elimină link">×</button>
                    </div>`;
                }).join('') || '<div class="muted small" style="padding:2px 0;">Niciun document atașat încă.</div>'}
              </div>
              <div class="pm-link-add-grid">
                <input type="url" id="pmNewLinkUrl" placeholder="Link Google Docs / Sheets / Slides..." />
                <input type="text" id="pmNewLinkLabel" placeholder="Etichetă (opțional)" />
                <button class="btn-secondary btn-sm" id="pmAddLinkBtn" type="button">+ Atașează</button>
              </div>
            </div>
          </div>

          <div class="pm-modal-props">
            <label class="field"><span>Status</span><select id="pmfStatus">${STATUSES.map(s => `<option value="${s.key}" ${t.status === s.key ? 'selected' : ''}>${s.label}</option>`).join('')}</select></label>
            <label class="field"><span>Prioritate</span><select id="pmfPrio">${PRIORITIES.map(p => `<option value="${p.key}" ${t.priority === p.key ? 'selected' : ''}>${p.label}</option>`).join('')}</select></label>
            <label class="field"><span>Arie</span><select id="pmfArea">${(!AREAS.includes(t.area) && t.area ? `<option value="${esc(t.area)}" selected>${esc(t.area)}</option>` : '')}${AREAS.map(a => `<option value="${a}" ${t.area === a ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
            <label class="field"><span>Responsabil</span><input type="text" id="pmfAssignee" list="pmAssignDl" value="${esc(t.assignee || '')}" placeholder="Alege sau scrie..." /><datalist id="pmAssignDl">${members.map(m => `<option value="${esc(m)}"></option>`).join('')}</datalist></label>
            <div class="form-grid-2">
              <label class="field"><span>Start</span><input type="date" id="pmfStart" value="${esc(t.startDate || '')}" /></label>
              <label class="field"><span>Deadline</span><input type="date" id="pmfDue" value="${esc(t.dueDate || '')}" /></label>
            </div>
          </div>
        </div>

        <div class="pm-modal-footer">
          <div class="panel-actions" style="gap:8px;">
            ${existing ? '<button class="btn-danger btn-sm" id="pmDelTaskBtn" type="button">Șterge task</button>' : ''}
            <button class="pm-modal-complete-btn ${isDone ? 'is-done' : ''}" id="pmToggleCompleteBtn" type="button">
              ${CHECK_SVG}
              <span>${isDone ? 'Finalizat' : 'Marchează finalizat'}</span>
            </button>
          </div>
          <div class="panel-actions" style="gap:8px;">
            <button class="btn-secondary btn-sm" type="button" data-cancel-form>Anulează</button>
            <button class="btn-primary btn-sm" type="submit">Salvează</button>
          </div>
        </div>
      `;

      const syncFields = () => {
        t.title = form.querySelector('#pmfTitle').value;
        t.desc = form.querySelector('#pmfDesc').value;
        t.status = form.querySelector('#pmfStatus').value;
        t.priority = form.querySelector('#pmfPrio').value;
        const newArea = form.querySelector('#pmfArea').value;
        if (newArea !== t.area) {
          t.area = newArea;
          if (AREAS.includes(newArea)) t.sharedAreas = [];
        }
        t.assignee = form.querySelector('#pmfAssignee').value;
        t.startDate = form.querySelector('#pmfStart').value;
        t.dueDate = form.querySelector('#pmfDue').value;
      };

      const addLink = () => {
        syncFields();
        const url = (form.querySelector('#pmNewLinkUrl').value || '').trim();
        if (!url) return;
        const m = detectLinkMeta(url);
        const label = (form.querySelector('#pmNewLinkLabel').value || '').trim() || m.label;
        t.links.push({ id: 'lnk-' + Date.now(), type: m.type, label, url: safeHref(url) });
        drawModal();
        form.querySelector('#pmNewLinkUrl')?.focus();
      };

      form.querySelector('#pmAddLinkBtn').addEventListener('click', addLink);
      form.querySelector('#pmNewLinkUrl').addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); addLink(); }
      });
      form.querySelector('#pmNewLinkLabel').addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); addLink(); }
      });
      form.querySelectorAll('[data-pm-lnk-del]').forEach(btn => btn.addEventListener('click', () => {
        syncFields();
        t.links.splice(Number(btn.dataset.pmLnkDel), 1);
        drawModal();
      }));

      form.querySelector('#pmToggleCompleteBtn').addEventListener('click', () => {
        syncFields();
        t.status = t.status === 'done' ? 'todo' : 'done';
        drawModal();
      });
      form.querySelector('[data-cancel-form]').addEventListener('click', closeFormModalClean);
      form.querySelector('#pmDelTaskBtn')?.addEventListener('click', () => {
        const idx = pmState.tasks.findIndex(x => x.id === existing.id);
        if (idx < 0) return;
        const removed = pmState.tasks[idx];
        const rowEl = document.querySelector(`.pm-list-row[data-pm-open="${existing.id}"], .pm-card[data-pm-card="${existing.id}"]`);
        if (rowEl) rowEl.classList.add('motion-row-exit');

        setTimeout(() => {
          pmState.tasks = pmState.tasks.filter(x => x.id !== existing.id);
          saveLocal();
          closeFormModalClean();
          render();

          let restored = false;
          const deleteTimer = setTimeout(() => {
            if (!restored && removed.googleEventId && window.ELSA_API?.accessToken) {
              window.ELSA_API.deleteGoogleCalendarEvent(pmState.settings.calendarId || 'primary', removed.googleEventId);
            }
          }, 6200);

          if (typeof window.elsaUndoToast === 'function') {
            window.elsaUndoToast(`Task șters: „${esc(removed.title)}”`, () => {
              restored = true;
              clearTimeout(deleteTimer);
              pmState.tasks.splice(Math.min(idx, pmState.tasks.length), 0, removed);
              saveLocal();
              render();
              const restoredEl = document.querySelector(`.pm-list-row[data-pm-open="${removed.id}"], .pm-card[data-pm-card="${removed.id}"]`);
              restoredEl?.classList.add('motion-row-enter');
            });
          } else {
            toast('Task șters!', 'success');
          }
        }, rowEl ? 150 : 0);
      });

      form.onsubmit = e => {
        e.preventDefault();
        syncFields();
        t.title = t.title.trim();
        if (!t.title) return;
        t.updatedAt = new Date().toISOString();
        if (existing) {
          const idx = pmState.tasks.findIndex(x => x.id === existing.id);
          if (idx >= 0) pmState.tasks[idx] = t;
        } else {
          pmState.tasks.unshift(t);
        }
        saveLocal();
        closeFormModalClean();
        render();
        toast(existing ? 'Task actualizat!' : 'Task adăugat!', 'success');
      };
    }

    drawModal();
    modal.classList.remove('is-hidden');
    setTimeout(() => form.querySelector('#pmfTitle')?.focus(), 40);
  }

  function openTemplateModal() {
    const modal = document.getElementById('formModal');
    const dialog = modal.querySelector('.modal-dialog');
    dialog?.classList.add('pm-task-dialog');
    const form = document.getElementById('formModalBody');
    document.getElementById('formModalTitle').textContent = 'Template-uri personalizate';
    if (!Array.isArray(pmState.templates)) pmState.templates = [];

    let editingTpl = null;

    function drawTemplates() {
      if (editingTpl) {
        form.innerHTML = `
          <div class="pm-tpl-editor">
            <label class="field"><span>Nume template</span><input type="text" id="pmTplName" value="${esc(editingTpl.name)}" placeholder="Ex: Campanie Recruiting 2027" required /></label>
            <label class="field"><span>Descriere scurtă (opțional)</span><input type="text" id="pmTplDesc" value="${esc(editingTpl.desc || '')}" placeholder="Ex: Pașii standard ai ariei" /></label>
            <div class="card-head" style="margin-top:4px;">
              <strong class="small">Pași / taskuri (${editingTpl.tasks.length})</strong>
              <span class="muted small">Zi relativă față de T+0 (ex: -7 sau +2)</span>
            </div>
            <div id="pmTplStepsList">
              ${editingTpl.tasks.map((st, idx) => `
                <div class="pm-tpl-step-row">
                  <input type="text" data-tpl-title="${idx}" value="${esc(st.title)}" placeholder="Titlu task..." />
                  <input type="number" data-tpl-offset="${idx}" value="${Number(st.offset) || 0}" title="Zile față de T+0" />
                  <select data-tpl-area="${idx}">${AREAS.map(a => `<option value="${a}" ${st.area === a ? 'selected' : ''}>${a}</option>`).join('')}</select>
                  <select data-tpl-prio="${idx}">${PRIORITIES.map(p => `<option value="${p.key}" ${st.priority === p.key ? 'selected' : ''}>${p.label}</option>`).join('')}</select>
                  <button class="btn-danger btn-sm" data-tpl-rm="${idx}" type="button">×</button>
                </div>
              `).join('')}
            </div>
            <button class="btn-secondary btn-sm" id="pmTplAddStep" type="button">+ Adaugă pas</button>
          </div>
          <div class="panel-actions" style="justify-content:space-between;margin-top:12px;">
            <button class="btn-secondary btn-sm" id="pmTplBack" type="button">← Înapoi</button>
            <button class="btn-primary btn-sm" id="pmTplSave" type="button">Salvează template</button>
          </div>
        `;

        const syncTpl = () => {
          editingTpl.name = form.querySelector('#pmTplName').value;
          editingTpl.desc = form.querySelector('#pmTplDesc').value;
          editingTpl.tasks.forEach((st, idx) => {
            st.title = form.querySelector(`[data-tpl-title="${idx}"]`)?.value || '';
            st.offset = Number(form.querySelector(`[data-tpl-offset="${idx}"]`)?.value || 0);
            st.area = form.querySelector(`[data-tpl-area="${idx}"]`)?.value || getUserAreaCode();
            st.priority = form.querySelector(`[data-tpl-prio="${idx}"]`)?.value || 'medium';
          });
        };

        form.querySelector('#pmTplAddStep').addEventListener('click', () => {
          syncTpl();
          editingTpl.tasks.push({ title: '', offset: 0, area: getUserAreaCode(), priority: 'medium' });
          drawTemplates();
        });
        form.querySelectorAll('[data-tpl-rm]').forEach(b => b.addEventListener('click', () => {
          syncTpl();
          editingTpl.tasks.splice(Number(b.dataset.tplRm), 1);
          drawTemplates();
        }));
        form.querySelector('#pmTplBack').addEventListener('click', () => { editingTpl = null; drawTemplates(); });
        form.querySelector('#pmTplSave').addEventListener('click', () => {
          syncTpl();
          const name = (editingTpl.name || '').trim();
          const cleanTasks = editingTpl.tasks.filter(x => (x.title || '').trim());
          if (!name || !cleanTasks.length) return toast('Adaugă un nume și cel puțin un task.', 'warn');
          const saved = { id: editingTpl.id || ('tpl-' + Date.now()), name, desc: (editingTpl.desc || '').trim(), tasks: cleanTasks };
          const exIdx = pmState.templates.findIndex(x => x.id === saved.id);
          if (exIdx >= 0) pmState.templates[exIdx] = saved;
          else pmState.templates.unshift(saved);
          saveLocal();
          editingTpl = null;
          drawTemplates();
          toast('Template salvat!', 'success');
        });
        return;
      }

      form.innerHTML = `
        <p class="muted small" style="margin-bottom:10px;">Creează-ți propriile seturi de taskuri și generează-le automat față de data de referință (T+0).</p>
        <div class="form-grid-2" style="align-items:end;margin-bottom:10px;">
          <label class="field"><span>Data de referință (T+0)</span><input type="date" id="pmTplDate" value="${addDays(todayIso(), 14)}" /></label>
          <button class="btn-primary btn-sm" id="pmTplCreateBtn" type="button">+ Creează template nou</button>
        </div>
        <div class="pm-tpl-list">
          ${pmState.templates.map(tpl => `
            <div class="pm-tpl-card">
              <div style="min-width:0;">
                <strong>${esc(tpl.name)}</strong>
                <p class="muted small">${esc(tpl.desc || `${tpl.tasks.length} taskuri configurate`)}</p>
              </div>
              <div class="panel-actions" style="gap:6px;flex-shrink:0;">
                <button class="btn-secondary btn-sm" data-pm-edit-tpl="${esc(tpl.id)}" type="button">Editează</button>
                <button class="btn-danger btn-sm" data-pm-del-tpl="${esc(tpl.id)}" type="button">×</button>
                <button class="btn-primary btn-sm" data-pm-apply-tpl="${esc(tpl.id)}" type="button">Generează</button>
              </div>
            </div>
          `).join('') || '<div class="muted small" style="padding:18px;text-align:center;border:1px dashed var(--border-strong);border-radius:8px;">Nu ai încă niciun template personalizat. Apasă „+ Creează template nou”.</div>'}
        </div>
        <div class="panel-actions" style="justify-content:flex-end;margin-top:12px;">
          <button class="btn-secondary btn-sm" type="button" data-cancel-form>Închide</button>
        </div>
      `;

      form.querySelector('[data-cancel-form]').addEventListener('click', closeFormModalClean);
      form.querySelector('#pmTplCreateBtn').addEventListener('click', () => {
        editingTpl = { id: '', name: '', desc: '', tasks: [{ title: '', offset: -7, area: getUserAreaCode(), priority: 'medium' }] };
        drawTemplates();
      });
      form.querySelectorAll('[data-pm-edit-tpl]').forEach(btn => btn.addEventListener('click', () => {
        const found = pmState.templates.find(x => x.id === btn.dataset.pmEditTpl);
        if (found) { editingTpl = JSON.parse(JSON.stringify(found)); drawTemplates(); }
      }));
      form.querySelectorAll('[data-pm-del-tpl]').forEach(btn => btn.addEventListener('click', () => {
        const id = btn.dataset.pmDelTpl;
        pmState.templates = pmState.templates.filter(x => x.id !== id);
        saveLocal();
        drawTemplates();
        toast('Template șters.', 'success');
      }));
      form.querySelectorAll('[data-pm-apply-tpl]').forEach(btn => btn.addEventListener('click', () => {
        const tpl = pmState.templates.find(x => x.id === btn.dataset.pmApplyTpl);
        const refDate = form.querySelector('#pmTplDate').value || addDays(todayIso(), 14);
        if (!tpl) return;
        tpl.tasks.forEach((tt, idx) => {
          const due = addDays(refDate, Number(tt.offset) || 0);
          pmState.tasks.unshift({
            id: `t-${Date.now()}-${idx}`,
            title: tt.title,
            desc: `Generat din template: ${tpl.name}`,
            status: 'todo',
            priority: tt.priority || 'medium',
            area: tt.area || getUserAreaCode(),
            assignee: '',
            startDate: addDays(due, -2),
            dueDate: due,
            milestone: !!tt.milestone,
            subtasks: [],
            links: [],
            attachments: [],
            comments: [],
            googleEventId: '',
            updatedAt: new Date().toISOString(),
            createdAt: new Date().toISOString()
          });
        });
        saveLocal();
        closeFormModalClean();
        render();
        toast(`Adăugate ${tpl.tasks.length} taskuri din „${tpl.name}”!`, 'success');
      }));
    }

    drawTemplates();
    form.onsubmit = e => { e.preventDefault(); closeFormModalClean(); };
    modal.classList.remove('is-hidden');
  }

  function openCalendarConfigModal() {
    const modal = document.getElementById('formModal');
    modal.querySelector('.modal-dialog')?.classList.remove('pm-task-dialog');
    const form = document.getElementById('formModalBody');
    document.getElementById('formModalTitle').textContent = 'Calendar comun BN (Google Calendar)';
    form.innerHTML = `
      <p class="muted small" style="margin-bottom:10px;">Introdu ID-ul calendarului Google comun al Biroului Național (îl găsești în Google Calendar → Settings → Integrate calendar → Calendar ID). Lasă <code>primary</code> pentru calendarul principal al contului conectat.</p>
      <label class="field"><span>Google Calendar ID</span><input type="text" id="pmCalIdInp" value="${esc(pmState.settings.calendarId || 'primary')}" placeholder="primary sau xxxx@group.calendar.google.com" /></label>
      <div class="panel-actions" style="justify-content:flex-end;margin-top:10px;">
        <button class="btn-secondary btn-sm" type="button" data-cancel-form>Anulează</button>
        <button class="btn-primary btn-sm" type="submit">Salvează</button>
      </div>
    `;
    form.querySelector('[data-cancel-form]').addEventListener('click', closeFormModalClean);
    form.onsubmit = e => {
      e.preventDefault();
      pmState.settings.calendarId = form.querySelector('#pmCalIdInp').value.trim() || 'primary';
      saveLocal();
      closeFormModalClean();
      toast('Calendar ID salvat!', 'success');
    };
    modal.classList.remove('is-hidden');
  }

  async function syncBidirectionalCalendar() {
    if (!window.ELSA_API?.accessToken) {
      return toast('Conectează-te cu Google (Admin → API / Reconectează Google) pentru sync cu Google Calendar.', 'warn');
    }
    const calId = pmState.settings.calendarId || 'primary';
    toast('Se sincronizează bidirecțional cu Google Calendar...');
    let pushed = 0, updated = 0, imported = 0;

    try {
      const timeMin = new Date(Date.now() - 30 * 86400000).toISOString();
      const timeMax = new Date(Date.now() + 90 * 86400000).toISOString();
      const events = await window.ELSA_API.fetchGoogleCalendarEvents(calId, timeMin, timeMax);

      // 1. PULL: Google Calendar -> CMS
      for (const ev of events) {
        if (!ev || ev.status === 'cancelled') continue;
        const startDate = ev.start?.date || (ev.start?.dateTime ? ev.start.dateTime.slice(0, 10) : '');
        const rawEnd = ev.end?.date || (ev.end?.dateTime ? ev.end.dateTime.slice(0, 10) : startDate);
        const dueDate = ev.end?.date ? addDays(rawEnd, -1) : rawEnd;
        const evUpdated = ev.updated || '';

        const match = pmState.tasks.find(t => t.googleEventId === ev.id);
        if (match) {
          if (evUpdated && (!match.updatedAt || evUpdated > match.updatedAt)) {
            match.title = (ev.summary || match.title).replace(/^\[[A-Z&]+\]\s*/, '');
            if (startDate) match.startDate = startDate;
            if (dueDate) match.dueDate = dueDate;
            match.updatedAt = evUpdated;
            updated++;
          }
        } else if (ev.summary) {
          const areaMatch = ev.summary.match(/^\[([A-Z&]+)\]\s*/);
          pmState.tasks.unshift({
            id: 't-gcal-' + ev.id.slice(0, 12),
            title: ev.summary.replace(/^\[[A-Z&]+\]\s*/, ''),
            desc: (ev.description || '').replace(/ELSA_TASK_ID:.+/g, '').trim(),
            status: 'todo',
            priority: 'medium',
            area: areaMatch ? areaMatch[1] : inferAreaFromTitle(ev.summary),
            assignee: '',
            startDate: startDate || todayIso(),
            dueDate: dueDate || startDate || todayIso(),
            milestone: false,
            subtasks: [],
            attachments: [],
            comments: [],
            googleEventId: ev.id,
            updatedAt: evUpdated || new Date().toISOString(),
            createdAt: new Date().toISOString()
          });
          imported++;
        }
      }

      // 2. PUSH: CMS -> Google Calendar
      for (const task of pmState.tasks) {
        if (!task.dueDate) continue;
        if (!task.googleEventId || (task.updatedAt && task.googleSyncedAt && task.updatedAt > task.googleSyncedAt)) {
          const res = await window.ELSA_API.upsertGoogleCalendarEvent(calId, task);
          if (res?.id) {
            task.googleEventId = res.id;
            task.googleSyncedAt = new Date().toISOString();
            pushed++;
          }
        }
      }

      pmState.settings.lastSyncAt = new Date().toTimeString().slice(0, 5);
      saveLocal();
      render();
      toast(`Sync complet: ${pushed} trimise, ${updated} actualizate, ${imported} importate!`, 'success');
    } catch (err) {
      toast(`Eroare sync Calendar: ${err.message}`, 'warn');
    }
  }

  // ===================== PERSONALIZED PM ONBOARDING TUTORIAL (1/6 CENTERED) =====================
  function buildTutorialSteps() {
    const u = getActiveUserSafe();
    const em = (u.email || '').toLowerCase();
    const custom = WELCOME_BY_EMAIL[em];
    const welcomeTitle = custom ? custom.title : 'Ești în Echipa Națională, felicitări!\nAcum, uite cum stă treaba:';
    const welcomeBody = custom
      ? custom.body
      : 'Din contul tău urmărești taskurile pentru care ești responsabil, și documentele atașate.';

    return [
      {
        badge: 'Management · 1/6',
        title: welcomeTitle,
        body: welcomeBody,
        disclaimer: custom?.disclaimer || '',
        selector: null
      },
      {
        badge: 'Management · 2/6',
        title: '4 moduri de a-ți vedea munca',
        body: 'Comută oricând între Listă (grupată smart + drag & drop), Kanban, Calendar (Lună / Săptămână) și Timeline. Ședințele recurente stau doar în Listă și Calendar ca să nu aglomereze restul.',
        selector: '#pmViewSwitch'
      },
      {
        badge: 'Management · 3/6',
        title: 'Începe cu aria ta',
        body: 'Implicit vezi Aria mea. Poți trece rapid la Taskurile mele sau la Toate BN pentru transparență completă asupra echipei.',
        selector: '#pmScopeSwitch'
      },
      {
        badge: 'Management · 4/6',
        title: 'Taskuri & Documente atașate',
        body: 'Apasă „+ Task nou” pentru a seta responsabilul, prioritatea, datele și linkurile directe către Google Docs, Sheets sau Slides (accesibile cu un click direct din listă).',
        selector: '#pmNewTaskBtn'
      },
      {
        badge: 'Management · 5/6',
        title: 'Template-urile tale personalizate',
        body: 'Creează-ți propriile șabloane de proiect (pași cu zile relative T±X) și generează-le instant pentru orice eveniment viitor.',
        selector: '#pmTemplateBtn'
      },
      {
        badge: 'Management · 6/6',
        title: 'Sincronizare cu Google Calendar',
        body: 'Setează ID-ul calendarului comun al BN din „Calendar BN” și apasă „↻ Sync Calendar” pentru a sincroniza modificările în ambele sensuri.',
        selector: '#pmSyncCalBtn'
      }
    ];
  }

  function startTutorial(force = false) {
    const u = getActiveUserSafe();
    const key = PM_ONB_PREFIX + (u.email || 'anon').toLowerCase();
    if (!force && localStorage.getItem(key) === '1') return;
    if (typeof window.runCustomCoachTutorial === 'function') {
      window.runCustomCoachTutorial(buildTutorialSteps(), () => {
        localStorage.setItem(key, '1');
      });
    }
  }

  async function open() {
    render();
    if (window.ELSA_API?.accessToken) {
      try {
        const cfg = window.ELSA_API.loadConfig();
        const remote = await window.ELSA_API.loadPmFromDrive(cfg);
        if (remote && Array.isArray(remote.tasks)) {
          // Safe merge by id (newest updatedAt wins) so newly added local tasks never vanish!
          const map = new Map();
          (pmState.tasks || []).forEach(t => { if (t?.id) map.set(t.id, t); });
          remote.tasks.forEach(rt => {
            if (!rt?.id) return;
            const lt = map.get(rt.id);
            const rTs = Date.parse(rt.updatedAt || 0) || 0;
            const lTs = Date.parse(lt?.updatedAt || 0) || 0;
            if (!lt || rTs > lTs) map.set(rt.id, rt);
          });
          pmState = Object.assign({}, remote, pmState, {
            tasks: Array.from(map.values()),
            templates: (pmState.templates && pmState.templates.length) ? pmState.templates : (remote.templates || [])
          });
          saveLocal(false);
          reclassifyGenericGCalTasks();
          render();
        }
      } catch (_) {}
    }
    setTimeout(() => startTutorial(false), 260);
  }

  function addTask(task) {
    if (!task || !task.title) return null;
    const nowIso = new Date().toISOString();
    if (task.dedupeKey) {
      const existing = pmState.tasks.find(t => t.dedupeKey === task.dedupeKey);
      if (existing) {
        existing.title = task.title;
        if (task.desc) existing.desc = task.desc;
        if (task.dueDate) existing.dueDate = task.dueDate;
        if (Array.isArray(task.sharedAreas)) existing.sharedAreas = [...task.sharedAreas];
        existing.updatedAt = nowIso;
        saveLocal();
        return existing;
      }
    }
    const newTask = {
      id: task.id || ('t-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6)),
      title: task.title,
      desc: task.desc || '',
      status: task.status || 'todo',
      priority: task.priority || 'high',
      area: task.area || 'BN',
      sharedAreas: Array.isArray(task.sharedAreas) ? [...task.sharedAreas] : [],
      dedupeKey: task.dedupeKey || '',
      assignee: task.assignee || '',
      startDate: task.startDate || todayIso(),
      dueDate: task.dueDate || todayIso(),
      milestone: false,
      subtasks: [],
      links: Array.isArray(task.links) ? task.links : [],
      attachments: [],
      comments: [],
      googleEventId: '',
      updatedAt: nowIso,
      createdAt: nowIso
    };
    pmState.tasks.unshift(newTask);
    saveLocal();
    return newTask;
  }

  function setTaskDoneByDedupeKey(dedupeKey, isDone) {
    if (!dedupeKey) return false;
    const hit = pmState.tasks.find(t => t.dedupeKey === dedupeKey);
    if (!hit) return false;
    const targetStatus = isDone ? 'done' : 'todo';
    if (hit.status === targetStatus) return false;
    hit.status = targetStatus;
    hit.updatedAt = new Date().toISOString();
    saveLocal();
    return true;
  }

  function getHubTasks(pmAreaCode, limit = 5) {
    const today = todayIso();
    const plus7 = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const matchesArea = t => {
      if (!pmAreaCode || pmAreaCode === 'BN') return true;
      if (t.area === pmAreaCode) return true;
      if (Array.isArray(t.sharedAreas) && t.sharedAreas.includes(pmAreaCode)) return true;
      if (typeof t.dedupeKey === 'string' && t.dedupeKey.startsWith('doc-main:') && t.area === 'BN') return true;
      return false;
    };
    const openMine = pmState.tasks.filter(t => t.status !== 'done' && matchesArea(t));
    openMine.sort((a, b) => {
      const aProof = Array.isArray(a.sharedAreas) && a.sharedAreas.includes(pmAreaCode) ? 0 : 1;
      const bProof = Array.isArray(b.sharedAreas) && b.sharedAreas.includes(pmAreaCode) ? 0 : 1;
      if (aProof !== bProof) return aProof - bProof;
      return String(a.dueDate || '9999-99-99').localeCompare(String(b.dueDate || '9999-99-99'));
    });
    const upcoming7 = openMine.filter(t => t.dueDate && t.dueDate <= plus7);
    const overdueCount = openMine.filter(t => t.dueDate && t.dueDate < today).length;
    return {
      totalOpen: openMine.length,
      upcomingCount: upcoming7.length,
      overdueCount,
      tasks: openMine.slice(0, limit),
      upcoming7Days: upcoming7.slice(0, 5)
    };
  }

  function toggleTaskDoneById(taskId) {
    const hit = pmState.tasks.find(t => t.id === taskId);
    if (!hit) return false;
    hit.status = hit.status === 'done' ? 'todo' : 'done';
    hit.updatedAt = new Date().toISOString();
    saveLocal();
    return hit.status === 'done';
  }

  window.ELSA_PM = { open, render, startTutorial, syncBidirectionalCalendar, addTask, setTaskDoneByDedupeKey, getHubTasks, toggleTaskDoneById };
})();
