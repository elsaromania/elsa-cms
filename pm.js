/* ELSA Studio — Project Management (Asana / Linear-inspired) + Bidirectional Google Calendar Sync */
(function () {
  const PM_STORAGE_KEY = 'elsa_pm_state_v1';
  const PM_ONB_PREFIX = 'elsa_pm_onb_done_';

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

  function esc(v) {
    return window.ELSA_API ? window.ELSA_API.escapeHtml(v) : String(v || '');
  }

  function addDays(isoDate, delta) {
    const d = new Date((isoDate || new Date().toISOString().slice(0, 10)) + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
  }

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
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
          dependsOn: '',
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
          dependsOn: '',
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
          dependsOn: '',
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
          dependsOn: '',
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
  let viewMode = 'board'; // list | board | calendar | timeline
  let scopeMode = 'all'; // all | area | mine
  let searchQ = '';
  let areaFilter = '';
  let calCursor = new Date();
  let dragTaskId = null;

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

  function render() {
    const root = document.getElementById('pmRoot');
    if (!root) return;
    const tasks = getFilteredTasks();
    const myArea = getUserAreaCode();
    const overdueCount = tasks.filter(t => t.dueDate && t.dueDate < todayIso() && t.status !== 'done').length;

    root.innerHTML = `
      <div class="pm-header">
        <div>
          <h1>Project Management</h1>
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
      </div>`;
  }

  function renderList(body, tasks) {
    body.innerHTML = STATUSES.map(st => {
      const group = tasks.filter(t => t.status === st.key);
      return `
        <div class="panel-card pm-list-group">
          <div class="pm-list-head">
            <span class="pm-status-dot" style="background:${st.color}"></span>
            <strong>${st.label}</strong>
            <span class="badge-soft">${group.length}</span>
            <button class="btn-secondary btn-sm pm-add-inline-btn" data-pm-quick-add="${st.key}" type="button">+ Adaugă</button>
          </div>
          <div class="pm-list-rows">
            ${group.map(t => {
              const p = priorityObj(t.priority);
              const s = subtaskStats(t);
              return `
                <div class="pm-list-row" data-pm-open="${esc(t.id)}">
                  <span class="pm-prio-dot" style="background:${p.color}"></span>
                  <div class="pm-list-title">
                    <strong>${t.milestone ? '◆ ' : ''}${esc(t.title)}</strong>
                    ${s.total ? `<div class="pm-mini-prog"><span style="width:${s.pct}%"></span></div>` : ''}
                  </div>
                  <span class="badge-soft">${esc(t.area || 'BN')}</span>
                  <span class="muted small pm-hide-sm">${esc(t.assignee || 'Nealocat')}</span>
                  <span class="pm-due ${t.dueDate && t.dueDate < todayIso() && t.status !== 'done' ? 'is-overdue' : ''}">${esc(t.dueDate || '—')}</span>
                  ${t.googleEventId ? '<span class="pm-gcal-chip">GCal</span>' : '<span class="pm-gcal-placeholder"></span>'}
                </div>`;
            }).join('') || '<div class="muted small" style="padding:10px 14px;">Niciun task în această secțiune.</div>'}
          </div>
        </div>`;
    }).join('');

    body.querySelectorAll('[data-pm-open]').forEach(el => el.addEventListener('click', () => openTaskModal(el.dataset.pmOpen)));
    body.querySelectorAll('[data-pm-quick-add]').forEach(btn => btn.addEventListener('click', () => openTaskModal(null, { status: btn.dataset.pmQuickAdd })));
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
              ${col.map(t => `
                <div class="pm-card" draggable="true" data-pm-card="${esc(t.id)}">
                  <div class="pm-card-title">${esc(t.title)}</div>
                  ${t.desc ? `<div class="pm-card-desc">${esc(t.desc)}</div>` : ''}
                  ${renderTaskMeta(t)}
                  <div class="pm-card-foot">
                    <small class="muted">${esc(t.assignee || 'Nealocat')}</small>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>`;
      }).join('')}
    </div>`;

    body.querySelectorAll('[data-pm-quick-add]').forEach(btn => btn.addEventListener('click', () => openTaskModal(null, { status: btn.dataset.pmQuickAdd })));
    body.querySelectorAll('.pm-card').forEach(card => {
      card.addEventListener('click', () => openTaskModal(card.dataset.pmCard));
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
        <button class="btn-secondary btn-sm" id="pmCalPrev" type="button">←</button>
        <strong>${names[m]} ${y}</strong>
        <button class="btn-secondary btn-sm" id="pmCalNext" type="button">→</button>
      </div>
      <div class="pm-cal-grid">
        ${['LUN', 'MAR', 'MIE', 'JOI', 'VIN', 'SÂM', 'DUM'].map(d => `<div class="cal-dow">${d}</div>`).join('')}
        ${cells.map(iso => {
          if (!iso) return '<div class="cal-cell is-empty"></div>';
          const dayNum = Number(iso.slice(8));
          const dayTasks = tasks.filter(t => t.dueDate === iso);
          const isToday = iso === todayIso();
          return `
            <div class="cal-cell ${isToday ? 'is-today' : ''}">
              <div class="cal-cell-top">
                <span class="cal-day-num">${dayNum}</span>
                <button class="cal-add-btn" data-pm-cal-add="${iso}" type="button" title="Task nou pe ${iso}">+</button>
              </div>
              <div class="cal-events">
                ${dayTasks.map(t => {
                  const p = priorityObj(t.priority);
                  return `<button class="cal-event" style="border-left:3px solid ${p.color}" data-pm-open="${esc(t.id)}" type="button">${t.milestone ? '◆ ' : ''}${esc(t.title)}</button>`;
                }).join('')}
              </div>
            </div>`;
        }).join('')}
      </div>
    `;

    body.querySelector('#pmCalPrev').addEventListener('click', () => { calCursor.setMonth(calCursor.getMonth() - 1); renderBodyOnly(); });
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
      <div class="panel-card pm-timeline-wrap">
        <div class="pm-tl-grid">
          <div class="pm-tl-head-row">
            <div class="pm-tl-name-col">Task</div>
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
                </div>
                <div class="pm-tl-track">
                  <div class="pm-tl-bar ${t.milestone ? 'is-milestone' : ''}" style="left:${leftPct}%;width:${widthPct}%;background:${p.color};" title="${esc(s)} → ${esc(e)}"></div>
                </div>
              </div>`;
          }).join('') || '<p class="muted small" style="padding:16px;">Adaugă date de start/deadline taskurilor pentru a le vedea pe Timeline.</p>'}
        </div>
      </div>`;

    body.querySelectorAll('[data-pm-open]').forEach(el => el.addEventListener('click', () => openTaskModal(el.dataset.pmOpen)));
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
      dependsOn: '',
      subtasks: [],
      attachments: [],
      comments: [],
      googleEventId: '',
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    const modal = document.getElementById('formModal');
    const form = document.getElementById('formModalBody');
    document.getElementById('formModalTitle').textContent = existing ? 'Editează task' : 'Task nou';

    const members = (window.ELSA_INITIAL_STATE?.users || []).map(u => u.name);
    const otherTasks = pmState.tasks.filter(x => x.id !== t.id);

    function drawModal() {
      form.innerHTML = `
        <label class="field"><span>Titlu task</span><input type="text" id="pmfTitle" value="${esc(t.title)}" required placeholder="ex: Finalizare postări lansare" /></label>
        <label class="field"><span>Descriere</span><textarea class="compact" id="pmfDesc" placeholder="Detalii, context, linkuri utile...">${esc(t.desc || '')}</textarea></label>
        <div class="form-grid-2">
          <label class="field"><span>Status</span><select id="pmfStatus">${STATUSES.map(s => `<option value="${s.key}" ${t.status === s.key ? 'selected' : ''}>${s.label}</option>`).join('')}</select></label>
          <label class="field"><span>Prioritate</span><select id="pmfPrio">${PRIORITIES.map(p => `<option value="${p.key}" ${t.priority === p.key ? 'selected' : ''}>${p.label}</option>`).join('')}</select></label>
        </div>
        <div class="form-grid-2">
          <label class="field"><span>Arie</span><select id="pmfArea">${AREAS.map(a => `<option value="${a}" ${t.area === a ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
          <label class="field"><span>Responsabil</span><input type="text" id="pmfAssignee" list="pmAssignDl" value="${esc(t.assignee || '')}" /><datalist id="pmAssignDl">${members.map(m => `<option value="${esc(m)}"></option>`).join('')}</datalist></label>
        </div>
        <div class="form-grid-2">
          <label class="field"><span>Start</span><input type="date" id="pmfStart" value="${esc(t.startDate || '')}" /></label>
          <label class="field"><span>Deadline</span><input type="date" id="pmfDue" value="${esc(t.dueDate || '')}" /></label>
        </div>
        <div class="form-grid-2">
          <label class="field"><span>Depinde de task</span><select id="pmfDep"><option value="">— Fără dependență —</option>${otherTasks.map(o => `<option value="${esc(o.id)}" ${t.dependsOn === o.id ? 'selected' : ''}>${esc(o.title)}</option>`).join('')}</select></label>
          <label class="toggle-row" style="margin-top:18px;"><div><strong>Milestone (jalon ◆)</strong><small>Evidențiat pe Calendar &amp; Timeline</small></div><input type="checkbox" id="pmfMilestone" ${t.milestone ? 'checked' : ''} /></label>
        </div>

        <div class="pm-subtasks-box">
          <div class="card-head" style="margin-bottom:6px;"><strong class="small">Subtaskuri (${t.subtasks.filter(s => s.done).length}/${t.subtasks.length})</strong></div>
          <div id="pmSubList">
            ${t.subtasks.map((s, i) => `
              <div class="pm-sub-row">
                <input type="checkbox" data-pm-st-toggle="${i}" ${s.done ? 'checked' : ''} />
                <span class="${s.done ? 'is-done' : ''}">${esc(s.text)}</span>
                <button class="btn-danger btn-sm" data-pm-st-del="${i}" type="button">×</button>
              </div>
            `).join('')}
          </div>
          <div class="input-with-upload" style="margin-top:6px;">
            <input type="text" id="pmNewSubInp" placeholder="Adaugă subtask..." />
            <button class="btn-secondary btn-sm" id="pmAddSubBtn" type="button">+ Adaugă</button>
          </div>
        </div>

        <div class="panel-actions" style="justify-content:space-between;margin-top:10px;">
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
        t.dependsOn = form.querySelector('#pmfDep').value;
        t.milestone = form.querySelector('#pmfMilestone').checked;
      };

      form.querySelector('#pmAddSubBtn').addEventListener('click', () => {
        syncFields();
        const txt = form.querySelector('#pmNewSubInp').value.trim();
        if (!txt) return;
        t.subtasks.push({ id: 'st-' + Date.now(), text: txt, done: false });
        drawModal();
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
      form.querySelector('[data-cancel-form]').addEventListener('click', () => modal.classList.add('is-hidden'));
      form.querySelector('#pmDelTaskBtn')?.addEventListener('click', async () => {
        if (!confirm(`Ștergi taskul „${existing.title}”?`)) return;
        if (existing.googleEventId && window.ELSA_API?.accessToken) {
          window.ELSA_API.deleteGoogleCalendarEvent(pmState.settings.calendarId || 'primary', existing.googleEventId);
        }
        pmState.tasks = pmState.tasks.filter(x => x.id !== existing.id);
        saveLocal();
        modal.classList.add('is-hidden');
        render();
        toast('Task șters!', 'success');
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
        modal.classList.add('is-hidden');
        render();
        toast(existing ? 'Task actualizat!' : 'Task adăugat!', 'success');
      };
    }

    drawModal();
    modal.classList.remove('is-hidden');
  }

  function openTemplateModal() {
    const modal = document.getElementById('formModal');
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
      <div class="panel-actions" style="justify-content:flex-end;margin-top:10px;">
        <button class="btn-secondary btn-sm" type="button" data-cancel-form>Închide</button>
      </div>
    `;
    form.querySelector('[data-cancel-form]').addEventListener('click', () => modal.classList.add('is-hidden'));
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
          dependsOn: '',
          subtasks: [],
          attachments: [],
          comments: [],
          googleEventId: '',
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        });
      });
      saveLocal();
      modal.classList.add('is-hidden');
      render();
      toast(`Adăugate ${tpl.tasks.length} taskuri din „${tpl.name}”!`, 'success');
    }));
    form.onsubmit = e => { e.preventDefault(); modal.classList.add('is-hidden'); };
    modal.classList.remove('is-hidden');
  }

  function openCalendarConfigModal() {
    const modal = document.getElementById('formModal');
    const form = document.getElementById('formModalBody');
    document.getElementById('formModalTitle').textContent = 'Calendar comun BN (Google Calendar)';
    form.innerHTML = `
      <p class="muted small" style="margin-bottom:10px;">Introdu ID-ul calendarului Google comun al Biroului Național (îl găsești în Google Calendar → Settings → Integrate calendar → Calendar ID). Lasă <code>primary</code> pentru calendarul principal al contului conectat.</p>
      <label class="field"><span>Google Calendar ID</span><input type="text" id="pmCalIdInp" value="${esc(pmState.settings.calendarId || 'primary')}" placeholder="primary sau xxxx@group.calendar.google.com" /></label>
      <div class="panel-actions" style="justify-content:flex-end;margin-top:8px;">
        <button class="btn-secondary btn-sm" type="button" data-cancel-form>Anulează</button>
        <button class="btn-primary btn-sm" type="submit">Salvează</button>
      </div>
    `;
    form.querySelector('[data-cancel-form]').addEventListener('click', () => modal.classList.add('is-hidden'));
    form.onsubmit = e => {
      e.preventDefault();
      pmState.settings.calendarId = form.querySelector('#pmCalIdInp').value.trim() || 'primary';
      saveLocal();
      modal.classList.add('is-hidden');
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
            dependsOn: '',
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

  // ===================== SEPARATE PM ONBOARDING TUTORIAL =====================
  const PM_TUTORIAL_STEPS = [
    {
      badge: 'Proiecte · 1/5',
      title: 'Bun venit în Project Management',
      body: 'Aici gestionezi toate taskurile Biroului Național. Poți comuta oricând între 4 vederi: Listă, Kanban (drag & drop), Calendar și Timeline.',
      selector: '#pmViewSwitch'
    },
    {
      badge: 'Proiecte · 2/5',
      title: 'Vedere comună sau doar Aria ta',
      body: 'Schimbă rapid între „Toate BN” (transparență completă), „Aria mea” sau „Taskurile mele” pentru a rămâne concentrat pe ce ai de făcut.',
      selector: '#pmScopeSwitch'
    },
    {
      badge: 'Proiecte · 3/5',
      title: 'Taskuri, Subtaskuri & Milestone-uri',
      body: 'Apasă „+ Task nou” pentru a seta responsabilul, prioritatea, subtaskurile cu progres automat, dependențele între taskuri și marcajul Milestone (◆).',
      selector: '#pmNewTaskBtn'
    },
    {
      badge: 'Proiecte · 4/5',
      title: 'Template-uri de proiect',
      body: 'Cu un click generezi tot planul de taskuri pentru o Campanie, o Conferință sau o Recrutare, cu deadline-uri calculate automat față de data evenimentului.',
      selector: '#pmTemplateBtn'
    },
    {
      badge: 'Proiecte · 5/5',
      title: 'Sincronizare bidirecțională Google Calendar',
      body: 'Setează ID-ul calendarului comun al BN din „Calendar BN” și apasă „↻ Sync Calendar” pentru a sincroniza modificările în ambele sensuri.',
      selector: '#pmSyncCalBtn'
    }
  ];

  function startTutorial(force = false) {
    const u = getActiveUserSafe();
    const key = PM_ONB_PREFIX + (u.email || 'anon').toLowerCase();
    if (!force && localStorage.getItem(key) === '1') return;
    if (typeof window.runCustomCoachTutorial === 'function') {
      window.runCustomCoachTutorial(PM_TUTORIAL_STEPS, () => {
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
