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
      title: 'Bun venit în Management, President!',
      body: 'Din contul president@ro.elsa.org urmărești activitatea întregului Birou Național (inclusiv aria BEE), jaloanele strategice și calendarul comun.'
    },
    'marketing@ro.elsa.org': {
      title: 'Bun venit în Management, Marketing!',
      body: 'Din contul marketing@ro.elsa.org coordonezi campaniile vizuale, livrabilele MKT, calendarul de postări și sincronizarea comună a BN.'
    },
    'publicrelations@ro.elsa.org': {
      title: 'Bun venit în Management, Public Relations!',
      body: 'Din contul publicrelations@ro.elsa.org urmărești campaniile PR, comunicatele, articolele programate și termenele limită ale întregii echipe.'
    },
    'academicactivities@ro.elsa.org': {
      title: 'Bun venit în Management, Academic Activities!',
      body: 'Din contul academicactivities@ro.elsa.org planifici proiectele AA, cercetările, articolele academice și deadline-urile dedicate ariei tale.'
    },
    'competitions@ro.elsa.org': {
      title: 'Bun venit în Management, Competitions!',
      body: 'Din contul competitions@ro.elsa.org gestionezi etapele NSCE, MCC, termenele de înscriere și activitățile grupurilor locale din aria C.'
    },
    'seminarsconferences@ro.elsa.org': {
      title: 'Bun venit în Management, Seminars & Conferences!',
      body: 'Din contul seminarsconferences@ro.elsa.org organizezi conferințe, traininguri, speakeri și logistica evenimentelor S&C.'
    },
    'professionaldevelopment@ro.elsa.org': {
      title: 'Bun venit în Management, Professional Development!',
      body: 'Din contul professionaldevelopment@ro.elsa.org coordonezi oportunitățile PD, stagiile, apelurile de aplicații și termenele cheie.'
    },
    'humanresources@ro.elsa.org': {
      title: 'Bun venit în Management, Human Resources!',
      body: 'Din contul humanresources@ro.elsa.org urmărești recrutările, sesiunile de training intern, evaluările și implicarea membrilor HR.'
    },
    'fundraising@ro.elsa.org': {
      title: 'Bun venit în Management, Fundraising!',
      body: 'Din contul fundraising@ro.elsa.org monitorizezi contactarea partenerilor, propunerile de sponsorizare și termenele de follow-up FR.'
    },
    'treasurer@ro.elsa.org': {
      title: 'Bun venit în Management, Treasurer!',
      body: 'Din contul treasurer@ro.elsa.org gestionezi termenele financiare FM, rapoartele, bugetele aprobate și verificările administrative.'
    },
    'secgen@ro.elsa.org': {
      title: 'Bun venit în Management, Secretary General!',
      body: 'Din contul secgen@ro.elsa.org coordonezi documentele oficiale SG, ședințele de Birou Național, termenele legale și comunicarea cu grupurile locale.'
    }
  };

  const TEMPLATES = [
    {
      id: 'campaign',
      name: 'Lansare Campanie Națională',
      desc: '6 taskuri de la concept până la raportul final (T-14 → T+0).',
      tasks: [
        { offset: -14, title: 'Stabilire concept & calendar comunicare', area: 'PR', priority: 'high', milestone: true },
        { offset: -10, title: 'Realizare grafică & materiale vizuale', area: 'MKT', priority: 'high' },
        { offset: -7, title: 'Redacție pagină campanie în CMS', area: 'MKT', priority: 'medium' },
        { offset: -4, title: 'Brief grupuri locale & toolkit', area: 'SG', priority: 'medium' },
        { offset: -1, title: 'Review final & verificare linkuri', area: 'BEE', priority: 'urgent' },
        { offset: 0, title: 'Publicare & lansare oficială', area: 'PR', priority: 'urgent', milestone: true }
      ]
    },
    {
      id: 'conference',
      name: 'Organizare Conferință / Eveniment',
      desc: '7 taskuri esențiale (T-21 → T+1).',
      tasks: [
        { offset: -21, title: 'Confirmare sală & speakeri', area: 'S&C', priority: 'urgent', milestone: true },
        { offset: -16, title: 'Aprobare buget estimativ', area: 'FM', priority: 'high' },
        { offset: -14, title: 'Deschidere formular înscrieri', area: 'S&C', priority: 'high', milestone: true },
        { offset: -10, title: 'Contact parteneri & sponsori', area: 'FR', priority: 'high' },
        { offset: -5, title: 'Confirmare listă finală participanți', area: 'HR', priority: 'medium' },
        { offset: 0, title: 'Desfășurare eveniment', area: 'S&C', priority: 'urgent', milestone: true },
        { offset: 1, title: 'Articol recap & feedback form', area: 'PR', priority: 'medium' }
      ]
    },
    {
      id: 'recruitment',
      name: 'Recrutare Asistenți / Membri',
      desc: '5 taskuri pentru recrutare internă (T-10 → T+0).',
      tasks: [
        { offset: -10, title: 'Stabilire posturi & fișe de rol', area: 'HR', priority: 'high' },
        { offset: -7, title: 'Lansare campanie recrutare & formular', area: 'MKT', priority: 'high', milestone: true },
        { offset: -3, title: 'Programare interviuri candidați', area: 'HR', priority: 'medium' },
        { offset: -1, title: 'Deliberare finală Birou Național', area: 'BEE', priority: 'high' },
        { offset: 0, title: 'Onboarding & acces ELSA Studio', area: 'SG', priority: 'medium', milestone: true }
      ]
    }
  ];

  const CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
  const CHEV_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';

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
  let viewMode = 'list'; // list | board | calendar | timeline
  let listGroupMode = 'smart'; // smart | status
  const openGroups = new Set(); // tracks explicitly toggled groups
  let groupStateInitialized = false;
  let scopeMode = 'all'; // all | area | mine
  let searchQ = '';
  let areaFilter = '';
  let calCursor = new Date();
  let dragTaskId = null;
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

  function getFilteredTasks() {
    const u = getActiveUserSafe();
    const myArea = getUserAreaCode();
    return pmState.tasks.filter(t => {
      if (scopeMode === 'area' && t.area !== myArea && t.area !== 'BN') return false;
      if (scopeMode === 'mine' && (t.assignee || '').toLowerCase() !== (u.name || '').toLowerCase()) return false;
      if (areaFilter && t.area !== areaFilter) return false;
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
          <p class="muted small">Taskuri, jaloane și calendar comun al Biroului Național${overdueCount ? ` · <span class="pm-overdue-pill">${overdueCount} întârziate</span>` : ''}${pmState.settings.lastSyncAt ? ` · Ultimul sync: ${esc(pmState.settings.lastSyncAt)}` : ''}</p>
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
          <button class="route-pill ${scopeMode === 'all' ? 'is-active' : ''}" data-pm-scope="all" type="button">Toate BN</button>
          <button class="route-pill ${scopeMode === 'area' ? 'is-active' : ''}" data-pm-scope="area" type="button">Aria mea (${esc(myArea)})</button>
          <button class="route-pill ${scopeMode === 'mine' ? 'is-active' : ''}" data-pm-scope="mine" type="button">Taskurile mele</button>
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
      <div class="pm-list-row ${isDone ? 'is-done' : ''}" data-pm-open="${esc(t.id)}">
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

  function buildGroups(tasks) {
    if (listGroupMode === 'status') {
      return STATUSES.map(st => ({
        key: 'st-' + st.key,
        label: st.label,
        iconHtml: `<span class="pm-status-dot" style="background:${st.color}"></span>`,
        statusKey: st.key,
        items: tasks.filter(t => t.status === st.key).sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))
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
        items: buckets.get(g.key).sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))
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
      <div id="pmGroupsContainer">
        ${groups.map(g => {
          const isOpen = openGroups.has(g.key) || !!searchQ;
          const doneCount = g.items.filter(t => t.status === 'done').length;
          const pct = g.items.length ? Math.round((doneCount / g.items.length) * 100) : 0;
          const nextTask = g.items.find(t => t.status !== 'done' && t.dueDate && t.dueDate >= today) || g.items.find(t => t.dueDate);
          return `
            <div class="panel-card pm-list-group ${isOpen ? 'is-open' : 'is-collapsed'}" data-pm-grp="${esc(g.key)}">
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
      if (e.target.closest('[data-pm-toggle-done], .pm-doc-chip')) return;
      openTaskModal(el.dataset.pmOpen);
    }));
    body.querySelectorAll('[data-pm-quick-add]').forEach(btn => btn.addEventListener('click', e => {
      e.stopPropagation();
      openTaskModal(null, { status: btn.dataset.pmQuickAdd });
    }));
  }

  function renderKanban(body, tasks) {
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
    const y = calCursor.getFullYear();
    const m = calCursor.getMonth();
    const names = ['Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie', 'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'];
    const first = new Date(y, m, 1);
    const startPad = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startPad; i++) cells.push('');
    for (let d = 1; d <= daysInMonth; d++) cells.push(`${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);

    body.innerHTML = `
      <div class="pm-cal-head">
        <div class="pm-cal-nav">
          <button class="btn-secondary btn-sm" id="pmCalPrev" type="button" aria-label="Luna anterioară">←</button>
          <button class="btn-secondary btn-sm" id="pmCalToday" type="button">Astăzi</button>
          <button class="btn-secondary btn-sm" id="pmCalNext" type="button" aria-label="Luna următoare">→</button>
        </div>
        <strong class="pm-cal-month-label">${names[m]} ${y}</strong>
      </div>
      <div class="pm-cal-grid">
        ${['LUN', 'MAR', 'MIE', 'JOI', 'VIN', 'SÂM', 'DUM'].map(d => `<div class="pm-cal-dow">${d}</div>`).join('')}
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
    body.querySelectorAll('[data-pm-cal-add]').forEach(b => b.addEventListener('click', () => openTaskModal(null, { startDate: b.dataset.pmCalAdd, dueDate: b.dataset.pmCalAdd })));
    body.querySelectorAll('[data-pm-open]').forEach(b => b.addEventListener('click', () => openTaskModal(b.dataset.pmOpen)));
  }

  function renderTimeline(body, tasks) {
    const start = addDays(todayIso(), -5);
    const totalDays = 28;
    const days = Array.from({ length: totalDays }, (_, i) => addDays(start, i));
    const dated = tasks.filter(t => t.dueDate || t.startDate).sort((a, b) => (a.startDate || a.dueDate).localeCompare(b.startDate || b.dueDate));

    body.innerHTML = `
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
          ${dated.map(t => {
            const s = t.startDate || t.dueDate;
            const e = t.dueDate || t.startDate;
            const sIdx = Math.max(0, days.indexOf(s) >= 0 ? days.indexOf(s) : (s < start ? 0 : totalDays - 1));
            const eIdx = Math.min(totalDays - 1, days.indexOf(e) >= 0 ? days.indexOf(e) : (e > days[totalDays - 1] ? totalDays - 1 : 0));
            const leftPct = (sIdx / totalDays) * 100;
            const widthPct = Math.max(3.5, ((Math.max(eIdx, sIdx) - sIdx + 1) / totalDays) * 100);
            const p = priorityObj(t.priority);
            return `
              <div class="pm-tl-row" data-pm-open="${esc(t.id)}">
                <div class="pm-tl-name-col" title="${esc(t.title)}">
                  <span class="badge-soft">${esc(t.area || 'BN')}</span>
                  <strong>${esc(t.title)}</strong>
                  <div class="pm-tl-resizer" data-tl-resize-handle></div>
                </div>
                <div class="pm-tl-track">
                  <div class="pm-tl-bar ${t.milestone ? 'is-milestone' : ''}" style="left:${leftPct}%;width:${widthPct}%;background:${p.color};" title="${esc(t.title)} · ${esc(s)} → ${esc(e)}"></div>
                </div>
              </div>`;
          }).join('') || '<p class="muted small" style="padding:16px;">Adaugă date de start/deadline taskurilor pentru a le vedea pe Timeline.</p>'}
        </div>
      </div>`;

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
      const stDone = t.subtasks.filter(s => s.done).length;
      const stPct = t.subtasks.length ? Math.round((stDone / t.subtasks.length) * 100) : 0;

      form.innerHTML = `
        <div class="pm-modal-topbar">
          <button class="pm-modal-complete-btn ${isDone ? 'is-done' : ''}" id="pmToggleCompleteBtn" type="button">
            ${CHECK_SVG}
            <span>${isDone ? 'Finalizat' : 'Marchează finalizat'}</span>
          </button>
          ${t.googleEventId ? '<span class="pm-gcal-chip">Sincronizat cu Google Calendar</span>' : ''}
        </div>

        <input class="pm-modal-title-input" type="text" id="pmfTitle" value="${esc(t.title)}" required placeholder="Scrie titlul taskului..." />

        <div class="pm-modal-props">
          <div class="form-grid-2">
            <label class="field"><span>Status</span><select id="pmfStatus">${STATUSES.map(s => `<option value="${s.key}" ${t.status === s.key ? 'selected' : ''}>${s.label}</option>`).join('')}</select></label>
            <label class="field"><span>Prioritate</span><select id="pmfPrio">${PRIORITIES.map(p => `<option value="${p.key}" ${t.priority === p.key ? 'selected' : ''}>${p.label}</option>`).join('')}</select></label>
          </div>
          <div class="form-grid-2">
            <label class="field"><span>Arie</span><select id="pmfArea">${AREAS.map(a => `<option value="${a}" ${t.area === a ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
            <label class="field"><span>Responsabil</span><input type="text" id="pmfAssignee" list="pmAssignDl" value="${esc(t.assignee || '')}" placeholder="Alege sau scrie..." /><datalist id="pmAssignDl">${members.map(m => `<option value="${esc(m)}"></option>`).join('')}</datalist></label>
          </div>
          <div class="form-grid-2">
            <label class="field"><span>Start</span><input type="date" id="pmfStart" value="${esc(t.startDate || '')}" /></label>
            <label class="field"><span>Deadline</span><input type="date" id="pmfDue" value="${esc(t.dueDate || '')}" /></label>
          </div>
          <label class="pm-milestone-toggle">
            <div><strong>Milestone (jalon ◆)</strong><small>Evidențiat cu chihlimbar pe Calendar &amp; Timeline</small></div>
            <input type="checkbox" id="pmfMilestone" ${t.milestone ? 'checked' : ''} />
          </label>
        </div>

        <label class="field"><span>Descriere</span><textarea class="compact" id="pmfDesc" placeholder="Adaugă detalii, linkuri sau note pentru colegi...">${esc(t.desc || '')}</textarea></label>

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
            <input type="url" id="pmNewLinkUrl" placeholder="Lipește link Google Docs / Sheets / Slides..." />
            <input type="text" id="pmNewLinkLabel" placeholder="Nume scurt (opțional)" />
            <button class="btn-secondary btn-sm" id="pmAddLinkBtn" type="button">+ Atașează</button>
          </div>
        </div>

        <div class="pm-subtasks-box">
          <div class="card-head" style="margin-bottom:6px;">
            <strong class="small">Subtaskuri (${stDone}/${t.subtasks.length})</strong>
            ${t.subtasks.length ? `<span class="muted small">${stPct}%</span>` : ''}
          </div>
          ${t.subtasks.length ? `<div class="pm-sub-progress"><span style="width:${stPct}%"></span></div>` : ''}
          <div id="pmSubList">
            ${t.subtasks.map((s, i) => `
              <div class="pm-sub-row">
                <input type="checkbox" data-pm-st-toggle="${i}" ${s.done ? 'checked' : ''} />
                <span class="${s.done ? 'is-done' : ''}">${esc(s.text)}</span>
                <button class="btn-danger btn-sm" data-pm-st-del="${i}" type="button" aria-label="Șterge subtask">×</button>
              </div>
            `).join('')}
          </div>
          <div class="input-with-upload" style="margin-top:8px;">
            <input type="text" id="pmNewSubInp" placeholder="Adaugă un pas (subtask) și apasă Enter..." />
            <button class="btn-secondary btn-sm" id="pmAddSubBtn" type="button">+ Adaugă</button>
          </div>
        </div>

        <div class="panel-actions" style="justify-content:space-between;margin-top:12px;">
          ${existing ? '<button class="btn-danger btn-sm" id="pmDelTaskBtn" type="button">Șterge task</button>' : '<span></span>'}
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
        t.area = form.querySelector('#pmfArea').value;
        t.assignee = form.querySelector('#pmfAssignee').value;
        t.startDate = form.querySelector('#pmfStart').value;
        t.dueDate = form.querySelector('#pmfDue').value;
        t.milestone = form.querySelector('#pmfMilestone').checked;
      };

      const addSub = () => {
        syncFields();
        const txt = form.querySelector('#pmNewSubInp').value.trim();
        if (!txt) return;
        t.subtasks.push({ id: 'st-' + Date.now(), text: txt, done: false });
        drawModal();
        form.querySelector('#pmNewSubInp')?.focus();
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
      form.querySelector('#pmAddSubBtn').addEventListener('click', addSub);
      form.querySelector('#pmNewSubInp').addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); addSub(); }
      });
      form.querySelectorAll('[data-pm-st-toggle]').forEach(cb => cb.addEventListener('change', () => {
        syncFields();
        t.subtasks[Number(cb.dataset.pmStToggle)].done = cb.checked;
        drawModal();
      }));
      form.querySelectorAll('[data-pm-st-del]').forEach(btn => btn.addEventListener('click', () => {
        syncFields();
        t.subtasks.splice(Number(btn.dataset.pmStDel), 1);
        drawModal();
      }));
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
    modal.querySelector('.modal-dialog')?.classList.remove('pm-task-dialog');
    const form = document.getElementById('formModalBody');
    document.getElementById('formModalTitle').textContent = 'Template-uri de proiect';
    form.innerHTML = `
      <p class="muted small" style="margin-bottom:10px;">Generează automat un set complet de taskuri relative la data evenimentului.</p>
      <label class="field"><span>Data de referință (T+0)</span><input type="date" id="pmTplDate" value="${addDays(todayIso(), 14)}" /></label>
      <div class="pm-tpl-list">
        ${TEMPLATES.map(tpl => `
          <div class="pm-tpl-card">
            <div>
              <strong>${esc(tpl.name)}</strong>
              <p class="muted small">${esc(tpl.desc)}</p>
            </div>
            <button class="btn-primary btn-sm" data-pm-apply-tpl="${tpl.id}" type="button">Generează</button>
          </div>
        `).join('')}
      </div>
      <div class="panel-actions" style="justify-content:flex-end;margin-top:12px;">
        <button class="btn-secondary btn-sm" type="button" data-cancel-form>Închide</button>
      </div>
    `;
    form.querySelector('[data-cancel-form]').addEventListener('click', closeFormModalClean);
    form.querySelectorAll('[data-pm-apply-tpl]').forEach(btn => btn.addEventListener('click', () => {
      const tpl = TEMPLATES.find(x => x.id === btn.dataset.pmApplyTpl);
      const refDate = form.querySelector('#pmTplDate').value || addDays(todayIso(), 14);
      if (!tpl) return;
      tpl.tasks.forEach((tt, idx) => {
        const due = addDays(refDate, tt.offset);
        pmState.tasks.unshift({
          id: `t-${Date.now()}-${idx}`,
          title: tt.title,
          desc: `Generat din template: ${tpl.name}`,
          status: 'todo',
          priority: tt.priority || 'medium',
          area: tt.area || 'BN',
          assignee: '',
          startDate: addDays(due, -2),
          dueDate: due,
          milestone: !!tt.milestone,
          subtasks: [],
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
            area: areaMatch ? areaMatch[1] : 'BN',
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

  // ===================== PERSONALIZED PM ONBOARDING TUTORIAL =====================
  function buildTutorialSteps() {
    const u = getActiveUserSafe();
    const em = (u.email || '').toLowerCase();
    const custom = WELCOME_BY_EMAIL[em];
    const welcomeTitle = custom ? custom.title : `Bun venit în Management, ${u.name || 'Coleg'}!`;
    const welcomeBody = custom
      ? custom.body
      : `Din contul ${em || 'ELSA Studio'} poți urmări taskurile Biroului Național și comuta între Listă (grupată smart), Kanban, Calendar și Timeline.`;

    return [
      {
        badge: 'Management · 1/5',
        title: welcomeTitle,
        body: welcomeBody,
        selector: '#pmViewSwitch'
      },
      {
        badge: 'Management · 2/5',
        title: 'Vedere comună sau doar Aria ta',
        body: 'Schimbă rapid între „Toate BN” (transparență completă), „Aria mea” sau „Taskurile mele” pentru a rămâne concentrat pe ce ai de făcut.',
        selector: '#pmScopeSwitch'
      },
      {
        badge: 'Management · 3/5',
        title: 'Taskuri, Subtaskuri & Milestone-uri',
        body: 'Apasă „+ Task nou” pentru a seta responsabilul, prioritatea, data limită, subtaskurile cu progres automat și marcajul Milestone (◆).',
        selector: '#pmNewTaskBtn'
      },
      {
        badge: 'Management · 4/5',
        title: 'Template-uri de proiect',
        body: 'Cu un click generezi tot planul de taskuri pentru o Campanie, o Conferință sau o Recrutare, cu deadline-uri calculate automat față de data evenimentului.',
        selector: '#pmTemplateBtn'
      },
      {
        badge: 'Management · 5/5',
        title: 'Sincronizare bidirecțională Google Calendar',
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
        if (remote && Array.isArray(remote.tasks) && remote.tasks.length) {
          pmState = remote;
          saveLocal(false);
          render();
        }
      } catch (_) {}
    }
    setTimeout(() => startTutorial(false), 260);
  }

  window.ELSA_PM = { open, render, startTutorial, syncBidirectionalCalendar };
})();
