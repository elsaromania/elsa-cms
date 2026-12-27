// Core controller pentru ELSA Studio CMS
// Zero prompt()-uri native, WebP automat, accesibilitate tastatură & roluri.

(function () {
  const api = window.ELSA_API;
  const esc = api.escapeHtml;

  let state = api.loadState();
  let config = api.loadConfig();

  let activeTab = 'browser';
  let activeCollection = 'dashboard';
  let activeFolderFilter = null;
  let editingArticleId = null;
  let prefillScheduleDate = '';
  let calendarCursor = new Date();
  let pageBuilderActive = false;
  let pageBuilderDraft = null;
  let selectedReviewId = state.articles.find(a => a.status === 'review')?.id || state.articles[0]?.id || null;
  let activeUserId = state.users[0]?.id;
  let authenticatedEmail = '';
  let activeCodeFile = 'config.json';
  let autosaveTimer = null;

  // Sanitizează și garantează cele 11 conturi oficiale BN + păstrează asistenții invitați (fără admin@ro.elsa.org)
  function ensureOfficialUsers() {
    if (!window.ELSA_EMAIL_PROFILES) return;
    const officialSeed = JSON.parse(JSON.stringify(window.ELSA_SEED_DATA.users));
    const officialEmails = new Set(officialSeed.map(u => u.email.toLowerCase()));
    const invited = (state.users || []).filter(u => {
      const em = (u.email || '').toLowerCase().trim();
      return em && em !== 'admin@ro.elsa.org' && !officialEmails.has(em);
    });
    state.users = officialSeed.concat(invited);
    if (!state.users.some(u => u.id === activeUserId)) {
      activeUserId = state.users[0]?.id;
    }
  }
  ensureOfficialUsers();

  // ---------------- PERMISSIONS (EMAIL-BASED PROFILE MATRIX + INVITED ASSISTANTS) ----------------
  function getActiveUser() { return state.users.find(u => u.id === activeUserId) || state.users[0]; }

  function isFullAdminEmail(email) {
    const e = (email || '').toLowerCase().trim();
    return e === 'marketing@ro.elsa.org' || e === 'president@ro.elsa.org';
  }
  function isFullAdminSession() {
    return isFullAdminEmail(authenticatedEmail || getActiveUser()?.email);
  }

  function getActiveProfile() {
    const u = getActiveUser();
    const email = (u?.email || '').toLowerCase().trim();
    const mapped = window.ELSA_EMAIL_PROFILES && window.ELSA_EMAIL_PROFILES[email];
    if (mapped) {
      const mTabs = mapped.tabs.includes('projects') ? [...mapped.tabs] : [...mapped.tabs, 'projects'];
      if (!mTabs.includes('docs')) mTabs.splice(1, 0, 'docs');
      return { ...mapped, tabs: mTabs };
    }

    // Permisiuni granulare pentru asistenții invitați manual
    const perms = Array.isArray(u?.permissions) ? u.permissions : ['documents'];
    const canWrite = perms.includes('articles');
    const canRev = perms.includes('review') || perms.includes('approveReview');
    const canApprove = perms.includes('approveReview');
    const tabs = ['browser', 'docs', 'cms', 'projects'];
    if (canWrite) tabs.push('files', 'write');
    if (canRev) tabs.push('review');
    const cols = ['dashboard'].concat(perms.filter(k => k !== 'review' && k !== 'approveReview'));

    return {
      name: u?.name || 'Asistent',
      role: u?.role || 'Asistent',
      initials: u?.initials || 'AS',
      tabs,
      collections: cols,
      docAreas: u?.docAreas && u.docAreas.length ? u.docAreas : '*',
      canWriteArticles: canWrite,
      canPublish: canApprove || cols.some(c => c !== 'dashboard' && c !== 'articles'),
      canAccessReview: canRev,
      canApproveReview: canApprove,
      canEditInReview: canWrite && canRev,
      isAdmin: false
    };
  }

  function canPublish() { return !!getActiveProfile().canPublish; }
  function canReview() { return !!getActiveProfile().canAccessReview; }
  function canApproveReview() { return !!getActiveProfile().canApproveReview; }
  function canEditInReview() { return !!getActiveProfile().canEditInReview; }
  function isAdmin() { return !!getActiveProfile().isAdmin; }
  function canAccessCollection(col) {
    const p = getActiveProfile();
    if (col === 'files') return !!p.canWriteArticles;
    if (p.collections === '*') return true;
    return Array.isArray(p.collections) && p.collections.includes(col);
  }
  function getAllowedDocAreas() { return getActiveProfile().docAreas || '*'; }
  function getAllowedArticleAreas() {
    const p = getActiveProfile();
    if (p.articleAreas !== undefined) return p.articleAreas;
    return p.docAreas || '*';
  }
  function canEditArticle(art) {
    const p = getActiveProfile();
    if (!p.canWriteArticles) return false;
    const allowed = getAllowedArticleAreas();
    if (allowed === '*') return true;
    return Array.isArray(allowed) && allowed.includes(art.area);
  }
  function getAllowedPageAreas() {
    const p = getActiveProfile();
    if (p.pageAreas === '*') return '*';
    if (Array.isArray(p.pageAreas)) return p.pageAreas;
    return [];
  }
  function canAccessPage(pg) {
    const allowed = getAllowedPageAreas();
    if (allowed === '*') return true;
    if (!allowed.length) return false;
    const pgArea = (pg.area || (pg.builderDraft && pg.builderDraft.area) || '').toUpperCase();
    if (pgArea && allowed.some(c => c.toUpperCase() === pgArea)) return true;

    const slugLow = (pg.slug || '').toLowerCase();
    const titleLow = (pg.title || '').toLowerCase();
    const tagsLow = (pg.tags || []).map(t => String(t).toLowerCase());
    const tmplLow = (pg.template || '').toLowerCase();

    return allowed.some(code => {
      const areaObj = window.ELSA_AREAS.find(a => a.code === code);
      const areaName = areaObj ? areaObj.name.toLowerCase() : code.toLowerCase();
      const areaSlug = areaObj && areaObj.slug ? areaObj.slug.toLowerCase() : '';
      return (areaSlug && slugLow === areaSlug)
        || (areaName && (titleLow.includes(areaName) || slugLow.includes(areaName.replace(/[^a-z0-9]+/g, '-'))))
        || tagsLow.includes(code.toLowerCase())
        || tagsLow.includes(areaName)
        || tmplLow.includes(`(${code.toLowerCase()})`);
    });
  }

  function applyPermissionsToUI() {
    const p = getActiveProfile();
    // 1. Top bar tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      const allowed = p.tabs.includes(btn.dataset.tab) && (btn.dataset.tab !== 'files' || p.canWriteArticles);
      btn.classList.toggle('is-hidden', !allowed);
    });
    // 2. Conexiune Blogger & Drive API + Mandat & Reset — vizibile DOAR pentru Marketing & President
    const showApi = isFullAdminSession();
    const apiTabBtn = document.querySelector('[data-admin-tab="api"]');
    if (apiTabBtn) apiTabBtn.classList.toggle('is-hidden', !showApi);
    const mandateTabBtn = document.querySelector('[data-admin-tab="mandate"]');
    if (mandateTabBtn) mandateTabBtn.classList.toggle('is-hidden', !showApi);
    const scConnectBtn = document.getElementById('scConnectGoogle');
    if (scConnectBtn) scConnectBtn.classList.toggle('is-hidden', !showApi);
    const adminBtn = document.getElementById('openAdminBtn');
    if (adminBtn) adminBtn.classList.toggle('is-hidden', !showApi);
    // 2b. Butonul „!” (Cere funcționalitate / Raportează bug) — vizibil tuturor mai puțin Marketing
    const fbBtn = document.getElementById('openFeedbackBtn');
    if (fbBtn) {
      const curEmail = (getActiveUser()?.email || '').toLowerCase().trim();
      fbBtn.classList.toggle('is-hidden', curEmail === 'marketing@ro.elsa.org');
    }

    // 4. CMS sidebar collections + ascundere automată a grupurilor goale
    const sideWrap = document.getElementById('cmsSide-collections');
    if (sideWrap) {
      sideWrap.querySelectorAll('[data-collection]').forEach(btn => {
        btn.classList.toggle('is-hidden', !canAccessCollection(btn.dataset.collection));
      });
      const children = Array.from(sideWrap.children);
      for (let i = 0; i < children.length; i++) {
        if (children[i].classList.contains('group-label')) {
          let hasVisible = false;
          for (let j = i + 1; j < children.length && !children[j].classList.contains('group-label'); j++) {
            if (!children[j].classList.contains('is-hidden')) { hasVisible = true; break; }
          }
          children[i].classList.toggle('is-hidden', !hasVisible);
        }
      }
    }

    // 5. Browser sidebar shortcuts
    const scNewArt = document.getElementById('scNewArticle');
    if (scNewArt) scNewArt.classList.toggle('is-hidden', !p.canWriteArticles);
    const scNewPg = document.getElementById('scNewPage');
    if (scNewPg) scNewPg.classList.toggle('is-hidden', !(canAccessCollection('pages') || p.canWriteArticles));
    const scRev = document.getElementById('scOpenReview');
    if (scRev) scRev.classList.toggle('is-hidden', !p.canAccessReview);
    renderFrequentSections();

    // Ascunde automat grupurile goale din Browser sidebar (ex: CREEAZĂ, FLUX DE APROBARE când nu au butoane vizibile)
    document.querySelectorAll('#browserSidebarDefault .tool-group').forEach(grp => {
      const visibleBtns = Array.from(grp.querySelectorAll('.shortcut-btn')).filter(b => !b.classList.contains('is-hidden'));
      grp.classList.toggle('is-hidden', visibleBtns.length === 0);
    });

    // Dacă tab-ul sau colecția curentă nu mai e permisă după schimbarea contului, redirecționăm curat
    if (!p.tabs.includes(activeTab) || (activeTab === 'files' && !p.canWriteArticles)) switchTab('browser');
    if (activeCollection !== 'article-editor' && !canAccessCollection(activeCollection)) {
      activeCollection = 'dashboard';
    }
  }
  function nowStamp() { return new Date().toISOString().slice(0, 16).replace('T', ' '); }

  function toast(msg, type = '') {
    const wrap = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function addBackup(target) {
    const snap = JSON.parse(JSON.stringify({
      articles: state.articles,
      documents: state.documents,
      projects: state.projects,
      banner: state.banner,
      nationalBoard: state.nationalBoard,
      nationalTeam: state.nationalTeam,
      formerBoards: state.formerBoards,
      contact: state.contact,
      about: state.about,
      legalPages: state.legalPages,
      error404: state.error404
    }));
    state.backups.unshift({ id: 'bk-' + Date.now(), target, at: nowStamp(), by: getActiveUser().name, snapshot: snap });
    state.backups = state.backups.slice(0, 15);
  }

  function persist() {
    api.saveState(state);
    refreshCounters();
  }

  function getTagUsageMap() {
    const map = {};
    state.articles.forEach(art => {
      (art.tags || []).forEach(t => {
        const clean = t.trim();
        if (clean) map[clean] = (map[clean] || 0) + 1;
      });
    });
    return map;
  }

  function renderAvatarHtml(user, fallbackInitials = 'ER') {
    const pic = user && user.picture;
    const init = esc((user && user.initials) || fallbackInitials);
    if (pic) {
      return `<img src="${esc(pic)}" alt="${esc(user.name || '')}" referrerpolicy="no-referrer" onerror="this.remove();this.parentNode.textContent='${init}'" />`;
    }
    return init;
  }

  function refreshCounters() {
    const reviewCount = state.articles.filter(a => a.status === 'review').length;
    document.getElementById('reviewCountBadge').textContent = reviewCount;
    applySavedTabOrder();
    const scRevSum = document.getElementById('scReviewSummary');
    if (scRevSum) scRevSum.textContent = String(reviewCount);
    document.getElementById('cntArticles').textContent = state.articles.length;
    document.getElementById('cntPages').textContent = state.pages.length;
    document.getElementById('cntProjects').textContent = state.projects.length;
    const cntPt = document.getElementById('cntPartners');
    if (cntPt) cntPt.textContent = (state.partners || []).length;
    document.getElementById('mediaCountBadge').textContent = `${state.media.length} fișiere`;

    const u = getActiveUser();
    const sess = api.loadStoredSession();
    const avatarUser = (sess && sess.email === (u.email || '').toLowerCase() && sess.picture)
      ? Object.assign({}, u, { picture: sess.picture })
      : u;
    document.getElementById('activeUserAvatar').innerHTML = renderAvatarHtml(avatarUser);
    document.getElementById('activeUserRole').textContent = u.name || u.role;

    const accBtn = document.getElementById('openAccountBtn');
    accBtn.classList.toggle('is-live', !!api.accessToken);
    accBtn.classList.toggle('is-stale', !api.accessToken && !!sess);
    if (api.accessToken) {
      const hrsLeft = sess ? Math.max(1, Math.ceil((sess.expiresAt - Date.now()) / 3600000)) : 1;
      accBtn.title = `${u.name} · Google Live (sesiune ~${hrsLeft}h)`;
    } else if (sess) {
      accBtn.title = `${u.name} · Token Google expirat (click pentru reconectare rapidă)`;
    } else {
      accBtn.title = `${u.name} · Deconectat`;
    }
    applyPermissionsToUI();
  }

  // ---------------- REUSABLE ACCESSIBLE FORM MODAL (ZERO prompt()) ----------------
  function openFormModal(title, fields, onSubmit) {
    const modal = document.getElementById('formModal');
    const form = document.getElementById('formModalBody');
    modal.querySelector('.modal-dialog')?.classList.remove('pm-task-dialog');
    document.getElementById('formModalTitle').textContent = title;

    form.innerHTML = fields.map((f, idx) => {
      if (f.type === 'select') {
        return `<label class="field"><span>${esc(f.label)}</span><select name="${esc(f.name)}">${f.options.map(o => `<option value="${esc(o.value)}" ${o.value === f.value ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select></label>`;
      }
      if (f.type === 'textarea') {
        return `<label class="field"><span>${esc(f.label)}</span><textarea class="compact" name="${esc(f.name)}" ${f.required ? 'required' : ''} placeholder="${esc(f.placeholder || '')}">${esc(f.value || '')}</textarea></label>`;
      }
      if (Array.isArray(f.datalist) && f.datalist.length) {
        const dlId = `formModalDl_${idx}`;
        return `<label class="field"><span>${esc(f.label)}</span><input type="${esc(f.type || 'text')}" name="${esc(f.name)}" list="${dlId}" value="${esc(f.value || '')}" ${f.required ? 'required' : ''} placeholder="${esc(f.placeholder || 'Alege sau scrie...')}" autocomplete="off" /><datalist id="${dlId}">${f.datalist.map(opt => `<option value="${esc(opt)}"></option>`).join('')}</datalist></label>`;
      }
      return `<label class="field"><span>${esc(f.label)}</span><input type="${esc(f.type || 'text')}" name="${esc(f.name)}" value="${esc(f.value || '')}" ${f.required ? 'required' : ''} placeholder="${esc(f.placeholder || '')}" /></label>`;
    }).join('') + `
      <div class="panel-actions" style="justify-content:flex-end;margin-top:4px;">
        <button class="btn-secondary btn-sm" type="button" data-cancel-form>Anulează</button>
        <button class="btn-primary btn-sm" type="submit">Salvează</button>
      </div>`;

    const close = () => modal.classList.add('is-hidden');
    form.querySelector('[data-cancel-form]').addEventListener('click', close);
    form.onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(form);
      const vals = {};
      fields.forEach(f => { vals[f.name] = String(fd.get(f.name) || '').trim(); });
      close();
      onSubmit(vals);
    };

    modal.classList.remove('is-hidden');
    setTimeout(() => form.querySelector('input, select, textarea')?.focus(), 20);
  }

  async function pushStaticPage(slugPart, title, html, opts = {}) {
    if (!api.accessToken) {
      toast('Mod Demo: salvare locală activă. Conectează Google pentru actualizare live.', 'warn');
      return { mode: 'local' };
    }
    try {
      const res = await api.pushPageToBloggerBySlug(slugPart, title, html, config, state.pages, opts);
      api.saveBackupToDrive(config, title, { title, html }).catch(() => {});
      if (res.mode === 'cms-draft') {
        toast(`Salvat în Dashboard: „${title}” (nu s-a creat pagină nouă în Blogger).`, 'success');
      } else if (res.updated) {
        toast(`Pagina „${title}” a fost actualizată live pe Blogger!`, 'success');
      } else if (res.created) {
        toast(`Pagina „${title}” a fost publicată live pe Blogger!`, 'success');
      }
      return res;
    } catch (err) {
      toast(err.message, 'warn');
      return { mode: 'error', error: err };
    }
  }

  async function publishDraftPageLive(pg, onDone) {
    if (!pg) return;
    const slug = (pg.slug || '').replace('/p/', '').replace('.html', '');
    const html = pg.rawHtml || (pg.builderDraft ? compilePageBuilderHtml(pg.builderDraft) : '');
    const res = await pushStaticPage(slug, pg.title, html, { allowCreate: true, isDraft: false });
    if (res && res.mode === 'live') {
      pg.status = 'live';
      if (res.data?.id) pg.remoteId = String(res.data.id);
      if (res.data?.url) {
        pg.url = res.data.url;
        try { pg.slug = new URL(res.data.url).pathname; } catch (e) {}
      }

      // Dacă pagina are un submeniu selectat în Header, sincronizăm automat site-chrome live!
      let headerSynced = false;
      const placement = pg.builderDraft && pg.builderDraft.headerPlacement;
      if (placement && placement.startsWith('sub:') && state.headerFooter) {
        const pIdx = Number(placement.split(':')[1]);
        const parent = state.headerFooter.navLinks && state.headerFooter.navLinks[pIdx];
        if (parent) {
          if (!Array.isArray(parent.sublinks)) parent.sublinks = [];
          const label = (pg.builderDraft.headerLabel || pg.title || 'Pagină nouă').trim();
          const finalUrl = pg.slug || `/p/${slug}.html`;
          if (!parent.sublinks.some(x => x.url === finalUrl)) {
            parent.sublinks.push({ label, url: finalUrl });
          }
        }
        try {
          const chromeRes = await api.pushPageToBloggerBySlug(
            'site-chrome',
            'Site Header & Footer Config',
            api.compileHeaderFooterHtml(state.headerFooter),
            config,
            state.pages,
            { allowCreate: false }
          );
          if (chromeRes && chromeRes.updated) headerSynced = true;
        } catch (e) {}
      }

      persist();
      if (headerSynced) {
        toast(`„${pg.title}” este live și adăugată automat în submeniul din Header!`, 'success');
      }
      if (typeof onDone === 'function') onDone();
    }
  }

  const editorCtx = {
    state,
    getConfig: () => config,
    getAllowedDocAreas,
    persist,
    toast,
    addBackup,
    openFormModal,
    pushStaticPage,
    activeLegalId: null
  };

  // Strict per-area mapping bridging PM area codes (HR/SG) & Document Studio codes (RU/IM)
  const AREA_EMAIL_MAP = {
    'president@ro.elsa.org': { pmCode: 'BEE', docCode: 'BEE', label: 'Președinți (BEE)' },
    'secgen@ro.elsa.org': { pmCode: 'SG', docCode: 'IM', label: 'Secretariat General (SG)' },
    'treasurer@ro.elsa.org': { pmCode: 'FM', docCode: 'FM', label: 'Financiar (FM)' },
    'academicactivities@ro.elsa.org': { pmCode: 'AA', docCode: 'AA', label: 'Activități Academice (AA)' },
    'seminarsconferences@ro.elsa.org': { pmCode: 'S&C', docCode: 'S&C', label: 'Seminare & Conferințe (S&C)' },
    'professionaldevelopment@ro.elsa.org': { pmCode: 'PD', docCode: 'PD', label: 'Professional Development (PD)' },
    'marketing@ro.elsa.org': { pmCode: 'MKT', docCode: 'MKT', label: 'Marketing (MKT)' },
    'humanresources@ro.elsa.org': { pmCode: 'HR', docCode: 'RU', label: 'Resurse Umane (HR)' },
    'competitions@ro.elsa.org': { pmCode: 'C', docCode: 'C', label: 'Competitions (C)' },
    'fundraising@ro.elsa.org': { pmCode: 'FR', docCode: 'FR', label: 'Fundraising (FR)' },
    'publicrelations@ro.elsa.org': { pmCode: 'PR', docCode: 'PR', label: 'Public Relations (PR)' }
  };

  function getActiveAreaInfo() {
    const u = getActiveUser();
    const em = (u?.email || '').toLowerCase().trim();
    if (AREA_EMAIL_MAP[em]) return AREA_EMAIL_MAP[em];
    const role = u?.role || 'Echipă';
    return { pmCode: 'BN', docCode: 'BEE', label: role };
  }

  function getMemberGreetingName() {
    const u = getActiveUser();
    const em = (u?.email || '').toLowerCase().trim();
    const generic = new Set(['marketing', 'president', 'secretary general', 'secgen', 'treasurer', 'academic activities', 'public relations', 'human resources', 'competitions', 'fundraising', 'seminars & conferences', 'professional development', 'admin', 'editor', 'asistent']);
    // 1. Check National Board entry for this email / mandate first
    const nb = (state.nationalBoard || []).find(m => (m.email || '').toLowerCase().trim() === em);
    const nbName = (nb?.name || '').trim();
    if (nbName && nbName.toLowerCase() !== 'nume prenume' && !generic.has(nbName.toLowerCase())) {
      return nbName;
    }
    // 2. Fallback to Google account display name stored on the user record
    const uName = (u?.name || '').trim();
    if (uName && !generic.has(uName.toLowerCase())) {
      return uName;
    }
    // 3. Fallback cleanly to role / area label
    return getActiveAreaInfo().label;
  }

  let homeViewMode = 'hub'; // 'hub' | 'site' | 'article' | 'page'
  const HOME_TASKS_OPEN_KEY = 'elsa_home_tasks_open_v1';
  const RAIL_COLLAPSED_KEY = 'elsa_sidebar_collapsed_v1';

  function renderHomeHub() {
    const host = document.getElementById('homeHubCanvas');
    if (!host) return;
    const prof = getActiveProfile();
    const area = getActiveAreaInfo();
    const revGrp = document.getElementById('homeReviewGroup');
    if (revGrp) revGrp.classList.toggle('is-hidden', !prof.canAccessReview);

    const activeDocCount = window.ELSA_DOCS?.getActiveDocCountForArea?.(area.docCode) ?? 0;
    const recentDocs = window.ELSA_DOCS?.getRecentCustomDocsForArea?.(area.docCode, 3) || [];
    const pm = window.ELSA_PM?.getHubTasks?.(area.pmCode, 6) || {
      totalOpen: 0, upcomingCount: 0, overdueCount: 0, tasks: [], upcoming7Days: []
    };

    const allowedArt = getAllowedArticleAreas();
    const myArticles = (state.articles || []).filter(a => {
      if (!prof.canWriteArticles) return false;
      if (allowedArt === '*') return (a.area || '').toUpperCase() === area.docCode || (a.area || '').toUpperCase() === area.pmCode;
      return Array.isArray(allowedArt) && allowedArt.includes(a.area);
    });
    const pendingReviewCount = (state.articles || []).filter(a => a.status === 'review').length;

    const todayIso = new Date().toISOString().slice(0, 10);
    const plus7Iso = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const schedArts = myArticles
      .filter(a => a.status === 'scheduled' && a.date && a.date.slice(0, 10) >= todayIso && a.date.slice(0, 10) <= plus7Iso)
      .map(a => ({ date: a.date.slice(0, 10), kind: 'Articol', title: a.title || 'Articol programat', artId: a.id }));
    const agenda = [
      ...(pm.upcoming7Days || []).map(t => ({ date: t.dueDate, kind: Array.isArray(t.sharedAreas) && t.sharedAreas.includes(area.pmCode) ? 'Proofreading' : 'Task', title: t.title, taskId: t.id })),
      ...schedArts
    ].sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).slice(0, 5);

    const displayName = getMemberGreetingName();
    const tasksOpen = localStorage.getItem(HOME_TASKS_OPEN_KEY) === '1';
    const fmtDate = iso => {
      const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
      return m ? `${m[3]}.${m[2]}` : (iso || '');
    };

    host.innerHTML = `
      <div class="hub-inner">
        <header class="hub-head">
          <div>
            <div class="hub-eyebrow">${esc(area.label)} · Mandat ${esc(state.mandateLabel || '2026-2027')}</div>
            <h1>Bun venit, ${esc(displayName)}</h1>
          </div>
          <div class="hub-head-actions">
            <button class="btn-secondary btn-sm" id="hubOpenSiteBtn" type="button">Site live ↗</button>
          </div>
        </header>

        <section class="hub-kpi-grid" aria-label="Sumar permanent arie">
          <button class="hub-kpi" type="button" data-hub-jump="pm">
            <span class="hub-kpi-label">Taskuri ${esc(area.pmCode)}</span>
            <strong>${pm.totalOpen}</strong>
            <small>${pm.overdueCount ? `${pm.overdueCount} întârziate` : `${pm.upcomingCount} în 7 zile`}</small>
          </button>
          <button class="hub-kpi" type="button" data-hub-jump="docs">
            <span class="hub-kpi-label">Documente active</span>
            <strong>${activeDocCount}</strong>
            <small>Profil ${esc(area.docCode)} &amp; partajate</small>
          </button>
          ${prof.canAccessReview ? `
            <button class="hub-kpi ${pendingReviewCount ? 'is-blue' : ''}" type="button" data-hub-jump="review">
              <span class="hub-kpi-label">Review</span>
              <strong>${pendingReviewCount}</strong>
              <small>${pendingReviewCount === 1 ? 'articol de aprobat' : 'articole de aprobat'}</small>
            </button>
          ` : ''}
        </section>

        <div class="hub-grid">
          <article class="hub-card">
            <div class="hub-card-head">
              <div>
                <h2>Următoarele 7 zile</h2>
                <p class="muted small">Termene și articole programate (${esc(area.pmCode)}).</p>
              </div>
              <button class="hub-link-btn" type="button" data-hub-jump="pm">Management →</button>
            </div>
            ${agenda.length ? `
              <div class="hub-agenda-list">
                ${agenda.map(item => `
                  <button class="hub-agenda-row" type="button" data-hub-agenda-kind="${item.kind}" ${item.artId ? `data-hub-art="${esc(item.artId)}"` : ''}>
                    <span class="hub-agenda-date">${esc(fmtDate(item.date))}</span>
                    <span class="hub-agenda-title">${esc(item.title)}</span>
                    <span class="hub-chip is-muted">${esc(item.kind)}</span>
                  </button>
                `).join('')}
              </div>
            ` : `<div class="hub-empty"><p class="muted small">Niciun termen în următoarele 7 zile.</p></div>`}
          </article>

          ${prof.canWriteArticles ? `
            <article class="hub-card">
              <div class="hub-card-head">
                <div>
                  <h2>Articolele ariei</h2>
                  <p class="muted small">Drafturi și publicații recente (${esc(area.docCode)}).</p>
                </div>
                <button class="hub-link-btn" type="button" id="hubNewArtBtn">+ Articol nou</button>
              </div>
              ${myArticles.length ? `
                <div class="hub-art-list">
                  ${myArticles.slice(0, 3).map(a => `
                    <button class="hub-art-row" type="button" data-hub-edit-art="${esc(a.id)}">
                      <span class="hub-art-title">${esc(a.title || 'Articol fără titlu')}</span>
                      <span class="hub-chip ${a.status === 'live' ? 'is-ok' : (a.status === 'review' ? 'is-warn' : 'is-muted')}">${esc(a.status === 'live' ? 'Publicat' : a.status === 'review' ? 'Review' : a.status === 'scheduled' ? 'Programat' : 'Draft')}</span>
                    </button>
                  `).join('')}
                </div>
              ` : `<div class="hub-empty"><p class="muted small">Niciun articol încă pentru aria ta.</p></div>`}
            </article>
          ` : `
            <article class="hub-card">
              <div class="hub-card-head">
                <div>
                  <h2>Documente recente</h2>
                  <p class="muted small">Profilul ariei ${esc(area.docCode)}.</p>
                </div>
                <button class="hub-link-btn" type="button" data-hub-jump="docs">Documente →</button>
              </div>
              ${recentDocs.length ? `
                <div class="hub-art-list">
                  ${recentDocs.map(d => `
                    <button class="hub-art-row" type="button" data-hub-open-cdoc="${esc(d.id)}">
                      <span class="hub-art-title">${esc(d.title)}</span>
                      <span class="hub-chip is-muted">${d.visibility === 'shared' ? 'Partajat' : `Profil ${esc(d.ownerArea)}`}</span>
                    </button>
                  `).join('')}
                </div>
              ` : `<div class="hub-empty"><p class="muted small">Niciun document salvat încă pe profil.</p></div>`}
            </article>
          `}
        </div>

        <section class="hub-accordion ${tasksOpen ? 'is-open' : ''}" id="hubTasksAccordion">
          <button class="hub-acc-head" id="hubTasksToggleBtn" type="button" aria-expanded="${tasksOpen ? 'true' : 'false'}">
            <span class="hub-acc-title">
              <span class="hub-acc-chev" aria-hidden="true">${tasksOpen ? '▾' : '▸'}</span>
              <strong>Taskurile ariei (${esc(area.pmCode)})</strong>
              <span class="hub-chip ${pm.overdueCount ? 'is-warn' : 'is-muted'}">${pm.totalOpen} deschise</span>
            </span>
            <span class="hub-acc-hint">${tasksOpen ? 'Restrânge' : 'Arată lista'}</span>
          </button>
          <div class="hub-acc-body ${tasksOpen ? '' : 'is-hidden'}" id="hubTasksBody">
            ${pm.tasks.length ? `
              <div class="hub-task-list">
                ${pm.tasks.map(t => {
                  const isOver = t.dueDate && t.dueDate < todayIso;
                  const isProof = Array.isArray(t.sharedAreas) && t.sharedAreas.includes(area.pmCode);
                  return `
                    <div class="hub-task-row">
                      <button class="hub-check" type="button" data-hub-toggle-task="${esc(t.id)}" title="Marchează finalizat" aria-label="Marchează finalizat"></button>
                      <div class="hub-task-body">
                        <strong>${esc(t.title)}</strong>
                        <small class="muted">${isProof ? '<span class="hub-chip is-blue">Comun</span> ' : ''}${t.dueDate ? `<span class="${isOver ? 'hub-overdue' : ''}">${isOver ? 'Întârziat · ' : 'Termen: '}${esc(fmtDate(t.dueDate))}</span>` : 'Fără termen'}</small>
                      </div>
                    </div>`;
                }).join('')}
              </div>
              <div style="display:flex;justify-content:flex-end;margin-top:8px;">
                <button class="hub-link-btn" type="button" data-hub-jump="pm">Vezi toate în Management →</button>
              </div>
            ` : `<div class="hub-empty"><p class="muted small">Nu ai taskuri deschise pentru aria ${esc(area.pmCode)}.</p></div>`}
          </div>
        </section>
      </div>`;

    host.querySelector('#hubOpenSiteBtn')?.addEventListener('click', () => toggleSitePreviewMode(true));
    host.querySelector('#hubNewArtBtn')?.addEventListener('click', openEasyArticleMode);
    host.querySelector('#hubTasksToggleBtn')?.addEventListener('click', () => {
      const next = localStorage.getItem(HOME_TASKS_OPEN_KEY) !== '1';
      try { localStorage.setItem(HOME_TASKS_OPEN_KEY, next ? '1' : '0'); } catch (_) {}
      const acc = host.querySelector('#hubTasksAccordion');
      const body = host.querySelector('#hubTasksBody');
      const btn = host.querySelector('#hubTasksToggleBtn');
      const chev = host.querySelector('.hub-acc-chev');
      const hint = host.querySelector('.hub-acc-hint');
      acc?.classList.toggle('is-open', next);
      body?.classList.toggle('is-hidden', !next);
      btn?.setAttribute('aria-expanded', next ? 'true' : 'false');
      if (chev) chev.textContent = next ? '▾' : '▸';
      if (hint) hint.textContent = next ? 'Restrânge' : 'Arată lista';
    });
    host.querySelectorAll('[data-hub-jump]').forEach(b => b.addEventListener('click', () => {
      const target = b.dataset.hubJump;
      if (target === 'pm') switchTab('projects');
      else if (target === 'review') switchTab('review');
      else if (target === 'docs') switchTab('docs');
    }));
    host.querySelectorAll('[data-hub-open-cdoc]').forEach(b => b.addEventListener('click', () => {
      window.ELSA_DOCS?.openCustomDocEditor?.(b.dataset.hubOpenCdoc);
    }));
    host.querySelectorAll('[data-hub-toggle-task]').forEach(b => b.addEventListener('click', () => {
      const done = window.ELSA_PM?.toggleTaskDoneById?.(b.dataset.hubToggleTask);
      toast(done ? 'Task marcat finalizat.' : 'Task redeschis.', done ? 'success' : 'info');
      renderHomeHub();
    }));
    host.querySelectorAll('[data-hub-edit-art]').forEach(b => b.addEventListener('click', () => {
      editingArticleId = b.dataset.hubEditArt;
      switchTab('write');
    }));
    host.querySelectorAll('[data-hub-agenda-kind]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.hubArt) {
        editingArticleId = b.dataset.hubArt;
        switchTab('write');
      } else {
        switchTab('projects');
      }
    }));
  }

  function toggleSitePreviewMode(showSite) {
    homeViewMode = showSite ? 'site' : 'hub';
    const hub = document.getElementById('homeHubCanvas');
    const site = document.getElementById('liveSiteShell');
    const sideDef = document.getElementById('browserSidebarDefault');
    const sideCtx = document.getElementById('browserSidebarContextual');
    const toggleLbl = document.getElementById('toggleSitePreviewLabel');
    const pb = document.getElementById('pageBuilderCanvas');
    const ez = document.getElementById('easyArticleCanvas');
    sideDef?.classList.remove('is-hidden');
    sideCtx?.classList.add('is-hidden');
    pb?.classList.add('is-hidden');
    ez?.classList.add('is-hidden');
    if (showSite) {
      hub?.classList.add('is-hidden');
      site?.classList.remove('is-hidden');
      if (toggleLbl) toggleLbl.textContent = '← Hub';
      try { localStorage.setItem('elsa_home_mode_v1', 'site'); } catch (_) {}
      renderBrowserPreview();
    } else {
      site?.classList.add('is-hidden');
      hub?.classList.remove('is-hidden');
      if (toggleLbl) toggleLbl.textContent = 'Site live';
      try { localStorage.setItem('elsa_home_mode_v1', 'hub'); } catch (_) {}
      renderHomeHub();
    }
  }

  // ---------------- NAVIGATION ----------------
  function switchTab(tab, opts = {}) {
    if (!getActiveProfile().tabs.includes(tab)) {
      toast('Nu ai acces la această secțiune cu contul activ.', 'warn');
      return;
    }
    activeTab = tab;
    document.querySelectorAll('.tab-btn').forEach(b => {
      const isAct = b.dataset.tab === tab;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('is-active', v.id === `view-${tab}`));
    if (tab === 'browser') {
      if (homeViewMode === 'site') renderBrowserPreview();
      else if (homeViewMode === 'hub') renderHomeHub();
    }
    if (tab === 'docs' && !opts.fromDocs) window.ELSA_DOCS?.open?.();
    if (tab === 'cms') renderCmsMain();
    if (tab === 'projects') window.ELSA_PM?.open();
    if (tab === 'files') renderFiles();
    if (tab === 'write') {
      if (!editingArticleId) editingArticleId = 'NEW';
      renderArticleEditor(document.getElementById('writerStudioRoot'), true);
    }
    if (tab === 'review') renderReview();
  }

  const USAGE_KEY = 'elsa_cms_usage_v1';
  const FREQUENT_CATALOG = {
    articles: { title: 'Articole Blog', sub: 'Publică, filtrează și setează Hero', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>' },
    documents: { title: 'National Documents', sub: 'Statute, ghiduri și PDF-uri', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>' },
    projects: { title: 'Project Cards', sub: 'Imagini & taguri atașate pe articole', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>' },
    partners: { title: 'Sigle Parteneri', sub: 'Logo-uri & ordine bandă Partnerships', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
    board: { title: 'National Board (BN)', sub: 'Echipa de conducere actuală', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></svg>' },
    team: { title: 'National Team', sub: 'Directori și asistenți pe arii', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/></svg>' },
    banner: { title: 'Home Banner', sub: 'Campania de pe prima pagină', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>' },
    'header-footer': { title: 'Header & Footer', sub: 'Meniu navigare, CTA și subsol', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="8" x2="21" y2="8"/><line x1="3" y1="16" x2="21" y2="16"/></svg>' },
    branding: { title: 'Branding & Proiecte', sub: 'Palete culori JSON și sigle', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6z"/></svg>' },
    contact: { title: 'Contact & FAQ', sub: 'Rutare emailuri și întrebări', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>' },
    legal: { title: 'Legal & Politici', sub: 'GDPR și documente legale', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' }
  };

  function loadUsageMap() {
    try { return JSON.parse(localStorage.getItem(USAGE_KEY) || '{}'); } catch (e) { return {}; }
  }
  function recordSectionVisit(col) {
    if (!FREQUENT_CATALOG[col]) return;
    const map = loadUsageMap();
    map[col] = (map[col] || 0) + 1;
    localStorage.setItem(USAGE_KEY, JSON.stringify(map));
    renderFrequentSections();
  }
  function renderFrequentSections() {
    const wrap = document.getElementById('frequentSectionsList');
    if (!wrap) return;
    const map = loadUsageMap();
    const allowedKeys = Object.keys(FREQUENT_CATALOG).filter(k => canAccessCollection(k));
    allowedKeys.sort((a, b) => (map[b] || 0) - (map[a] || 0));
    const top4 = allowedKeys.slice(0, 4);
    wrap.innerHTML = top4.map(k => {
      const item = FREQUENT_CATALOG[k];
      return `
        <button class="shortcut-btn rail-item" data-jump-collection="${k}" type="button" title="${esc(item.title)}">
          <span class="shortcut-icon" aria-hidden="true">${item.icon}</span>
          <span class="rail-item-text">${esc(item.title)}</span>
        </button>
      `;
    }).join('');
    wrap.querySelectorAll('[data-jump-collection]').forEach(b => {
      b.addEventListener('click', () => jumpToCollection(b.dataset.jumpCollection));
    });
  }

  function jumpToCollection(col) {
    recordSectionVisit(col);
    activeFolderFilter = null;
    activeCollection = col;
    document.querySelectorAll('[data-collection]').forEach(b => b.classList.toggle('is-active', b.dataset.collection === col));
    switchTab('cms');
  }

  const TAB_ORDER_PREFIX = 'elsa_tab_order_v1_';
  const DEFAULT_TAB_ORDER = ['browser', 'docs', 'cms', 'projects', 'write', 'review'];

  function getTabOrderKey() {
    const em = (getActiveUser()?.email || 'anon').toLowerCase().trim();
    return TAB_ORDER_PREFIX + em;
  }

  function applySavedTabOrder() {
    const nav = document.querySelector('.primary-tabs');
    if (!nav) return;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(getTabOrderKey()) || 'null'); } catch (_) {}
    const order = Array.isArray(saved) && saved.length ? saved : DEFAULT_TAB_ORDER;
    const btns = Array.from(nav.querySelectorAll('.tab-btn'));
    const byTab = new Map(btns.map(b => [b.dataset.tab, b]));
    const placed = new Set();
    order.forEach(key => {
      const btn = byTab.get(key);
      if (btn) { nav.appendChild(btn); placed.add(key); }
    });
    btns.forEach(b => { if (!placed.has(b.dataset.tab)) nav.appendChild(b); });
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  }

  function closeModalSmooth(modal) {
    if (!modal || modal.classList.contains('is-hidden') || modal.classList.contains('is-closing')) return;
    modal.classList.add('is-closing');
    setTimeout(() => {
      modal.classList.add('is-hidden');
      modal.classList.remove('is-closing');
    }, 170);
  }
  window.elsaCloseModalSmooth = closeModalSmooth;

  function initTopTabReorder() {
    const nav = document.querySelector('.primary-tabs');
    if (!nav || nav.dataset.reorderInit === '1') return;
    nav.dataset.reorderInit = '1';

    let holdTimer = 0;
    let dragBtn = null;
    let dragging = false;
    let suppressClick = false;
    let startX = 0;

    const flipSwap = (swapFn) => {
      const siblings = Array.from(nav.querySelectorAll('.tab-btn:not(.is-hidden)'));
      const firstMap = new Map(siblings.map(el => [el, el.getBoundingClientRect().left]));
      swapFn();
      siblings.forEach(el => {
        if (el === dragBtn) return;
        const dx = firstMap.get(el) - el.getBoundingClientRect().left;
        if (Math.abs(dx) < 1) return;
        el.style.transition = 'none';
        el.style.transform = `translate3d(${dx.toFixed(1)}px, 0, 0)`;
        void el.offsetWidth;
        el.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = '';
      });
    };

    const clearDrag = saveOrder => {
      clearTimeout(holdTimer);
      if (dragBtn) {
        dragBtn.classList.remove('is-tab-dragging');
        dragBtn.style.transform = '';
      }
      nav.classList.remove('is-reordering');
      if (dragging && saveOrder) {
        const order = Array.from(nav.querySelectorAll('.tab-btn')).map(b => b.dataset.tab);
        try { localStorage.setItem(getTabOrderKey(), JSON.stringify(order)); } catch (_) {}
        suppressClick = true;
        setTimeout(() => { suppressClick = false; }, 140);
        requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
      }
      dragBtn = null;
      dragging = false;
    };

    nav.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const btn = e.target.closest('.tab-btn');
      if (!btn || !nav.contains(btn)) return;
      dragBtn = btn;
      startX = e.clientX;
      holdTimer = setTimeout(() => {
        if (!dragBtn) return;
        dragging = true;
        dragBtn.classList.add('is-tab-dragging');
        nav.classList.add('is-reordering');
      }, 190);
    });

    window.addEventListener('pointermove', e => {
      if (!dragBtn) return;
      if (!dragging && Math.abs(e.clientX - startX) > 8) {
        clearTimeout(holdTimer);
        dragging = true;
        dragBtn.classList.add('is-tab-dragging');
        nav.classList.add('is-reordering');
      }
      if (!dragging) return;
      e.preventDefault();
      const siblings = Array.from(nav.querySelectorAll('.tab-btn:not(.is-hidden)'));
      for (const sib of siblings) {
        if (sib === dragBtn) continue;
        const r = sib.getBoundingClientRect();
        const mid = r.left + r.width / 2;
        if (e.clientX >= r.left && e.clientX <= r.right) {
          if (e.clientX < mid && dragBtn.nextElementSibling !== sib) {
            flipSwap(() => nav.insertBefore(dragBtn, sib));
          } else if (e.clientX >= mid && sib.nextElementSibling !== dragBtn) {
            flipSwap(() => nav.insertBefore(dragBtn, sib.nextSibling));
          }
          break;
        }
      }
    });

    window.addEventListener('pointerup', () => clearDrag(true));
    window.addEventListener('pointercancel', () => clearDrag(false));

    nav.addEventListener('click', e => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick = false;
      }
    }, true);
  }

  document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
  initTopTabReorder();
  applySavedTabOrder();

  // Click anywhere outside modal dialog (on backdrop) closes smoothly like Escape
  document.addEventListener('click', e => {
    const t = e.target;
    if (t && t.classList && t.classList.contains('modal-backdrop') && !t.classList.contains('is-hidden')) {
      closeModalSmooth(t);
    }
  });

  // Escape closes modals smoothly; Ctrl+K / Cmd+K toggles Command Palette
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const cm = document.getElementById('cmdModal');
      if (cm && !cm.classList.contains('is-hidden') && !cm.classList.contains('is-closing')) closeModalSmooth(cm);
      else openCommandPalette();
      return;
    }
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop:not(.is-hidden)').forEach(closeModalSmooth);
    }
  });

  // ---------------- COMMAND PALETTE (Ctrl+K) ----------------
  function getCommandItems() {
    const p = getActiveProfile();
    const base = [
      p.canWriteArticles && { title: '+ Articol nou de blog', group: 'Acțiune', run: () => { editingArticleId = 'NEW'; switchTab('write'); } },
      p.canAccessReview && { title: 'Deschide Review Queue', group: 'Navigare', run: () => switchTab('review') },
      p.canWriteArticles && { title: 'Deschide Files & WebP Media', group: 'Navigare', run: () => jumpToCollection('files') },
      { title: 'Deschide Home (Site Live)', group: 'Navigare', run: () => switchTab('browser') },
      { title: 'Deschide Management (Taskuri BN)', group: 'Navigare', run: () => switchTab('projects') },
      { title: 'Personalizează tema & culorile mele', group: 'Setări', run: () => window.ELSA_THEMES?.openModal() },
      { title: 'Setări & Conectare Google', group: 'Setări', run: () => openAdminModal('api') },
      { title: 'Backup-uri & Restaurare', group: 'Setări', run: () => openAdminModal('backups') },
      canAccessCollection('projects') && { title: 'Project Cards', group: 'Modul', run: () => jumpToCollection('projects') },
      canAccessCollection('partners') && { title: 'Sigle Parteneri', group: 'Modul', run: () => jumpToCollection('partners') },
      canAccessCollection('documents') && { title: 'National Documents', group: 'Modul', run: () => jumpToCollection('documents') },
      canAccessCollection('board') && { title: 'National Board (BN)', group: 'Modul', run: () => jumpToCollection('board') },
      canAccessCollection('team') && { title: 'National Team', group: 'Modul', run: () => jumpToCollection('team') },
      canAccessCollection('former-board') && { title: 'Former Board History', group: 'Modul', run: () => jumpToCollection('former-board') },
      canAccessCollection('local-groups') && { title: 'Local Groups', group: 'Modul', run: () => jumpToCollection('local-groups') },
      canAccessCollection('banner') && { title: 'Home Banner', group: 'Modul', run: () => jumpToCollection('banner') },
      canAccessCollection('header-footer') && { title: 'Header & Footer', group: 'Modul', run: () => jumpToCollection('header-footer') },
      canAccessCollection('about') && { title: 'About Us', group: 'Modul', run: () => jumpToCollection('about') },
      canAccessCollection('contact') && { title: 'Contact & FAQ', group: 'Modul', run: () => jumpToCollection('contact') },
      canAccessCollection('legal') && { title: 'Legal & Confidențialitate', group: 'Modul', run: () => jumpToCollection('legal') },
      canAccessCollection('error404') && { title: 'Pagina 404', group: 'Modul', run: () => jumpToCollection('error404') },
      canAccessCollection('branding') && { title: 'Branding & Teme', group: 'Modul', run: () => jumpToCollection('branding') }
    ].filter(Boolean);
    const artItems = canAccessCollection('articles')
      ? state.articles.map(a => ({ title: a.title, group: `Articol · ${a.area}`, run: () => { editingArticleId = a.id; switchTab('write'); } }))
      : [];
    return base.concat(artItems);
  }

  let cmdSelectedIdx = 0;
  function openCommandPalette() {
    const modal = document.getElementById('cmdModal');
    const inp = document.getElementById('cmdSearchInput');
    modal.classList.remove('is-hidden');
    inp.value = '';
    cmdSelectedIdx = 0;
    renderCommandResults('');
    setTimeout(() => inp.focus(), 15);
  }

  function renderCommandResults(query) {
    const listEl = document.getElementById('cmdResultsList');
    const q = (query || '').trim().toLowerCase();
    const items = getCommandItems().filter(it => !q || it.title.toLowerCase().includes(q) || it.group.toLowerCase().includes(q)).slice(0, 12);
    if (cmdSelectedIdx >= items.length) cmdSelectedIdx = 0;

    listEl.innerHTML = items.map((it, idx) => `
      <button class="cmd-item ${idx === cmdSelectedIdx ? 'is-selected' : ''}" role="option" data-cmd-idx="${idx}" type="button">
        <span>${esc(it.title)}</span>
        <small>${esc(it.group)}</small>
      </button>
    `).join('') || '<p class="muted small" style="padding:12px;">Niciun rezultat.</p>';

    listEl.querySelectorAll('[data-cmd-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = items[Number(btn.dataset.cmdIdx)];
        closeModalSmooth(document.getElementById('cmdModal'));
        if (picked) picked.run();
      });
    });
    listEl._items = items;
  }

  document.getElementById('openCmdPaletteBtn').addEventListener('click', openCommandPalette);
  document.getElementById('cmdSearchInput').addEventListener('input', e => {
    cmdSelectedIdx = 0;
    renderCommandResults(e.target.value);
  });
  document.getElementById('cmdSearchInput').addEventListener('keydown', e => {
    const listEl = document.getElementById('cmdResultsList');
    const items = listEl._items || [];
    if (!items.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      cmdSelectedIdx = (cmdSelectedIdx + 1) % items.length;
      renderCommandResults(e.target.value);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      cmdSelectedIdx = (cmdSelectedIdx - 1 + items.length) % items.length;
      renderCommandResults(e.target.value);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const picked = items[cmdSelectedIdx];
      closeModalSmooth(document.getElementById('cmdModal'));
      if (picked) picked.run();
    }
  });

  // ---------------- BROWSER (LIVE SITE ONLY) ----------------
  function normalizeUrl(u) {
    return String(u || '').trim().replace(/\/+$/, '').toLowerCase();
  }

  function loadLiveSiteUrl(url, forceReload = false) {
    const cleanUrl = (url || config.blogUrl || 'https://elsaromania.blogspot.com/').trim();
    const input = document.getElementById('previewUrlInput');
    const frame = document.getElementById('livePreviewIframe');
    const extBtn = document.getElementById('openExternalSiteBtn');
    input.value = cleanUrl;
    if (extBtn) extBtn.href = cleanUrl;
    if (frame && (forceReload || normalizeUrl(frame.getAttribute('src')) !== normalizeUrl(cleanUrl))) {
      frame.src = cleanUrl;
    }
  }

  function renderBrowserPreview() {
    const frame = document.getElementById('livePreviewIframe');
    if (!frame || document.body.classList.contains('is-locked') || window.innerWidth <= 820) return;
    if (frame.classList.contains('is-hidden')) return;
    // Nu reîncărcăm iframe-ul la simpla revenire pe tabul Browser dacă are deja un site încărcat
    if (frame.getAttribute('src') && !pageBuilderActive && !easyArticleDraft) {
      return;
    }
    const input = document.getElementById('previewUrlInput');
    loadLiveSiteUrl(input.value || frame.dataset.src || config.blogUrl);
  }

  let easyArticleDraft = null;

  document.querySelectorAll('[data-site-route]').forEach(btn => {
    btn.addEventListener('click', () => {
      exitBrowserContextualMode();
      document.querySelectorAll('[data-site-route]').forEach(b => b.classList.toggle('is-active', b === btn));
      const base = (config.blogUrl || 'https://elsaromania.blogspot.com').replace(/\/+$/, '');
      loadLiveSiteUrl(base + btn.dataset.siteRoute);
    });
  });

  document.getElementById('previewUrlInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      exitBrowserContextualMode();
      loadLiveSiteUrl(e.target.value);
    }
  });

  document.querySelectorAll('[data-vp]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-vp]').forEach(b => b.classList.toggle('is-active', b === btn));
      ['livePreviewIframe', 'pageBuilderCanvas', 'easyArticleCanvas'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.toggle('is-tablet', btn.dataset.vp === 'tablet');
        el.classList.toggle('is-mobile', btn.dataset.vp === 'mobile');
      });
    });
  });

  document.getElementById('previewReloadBtn').addEventListener('click', () => {
    if (pageBuilderActive || easyArticleDraft) {
      exitBrowserContextualMode();
      loadLiveSiteUrl(config.blogUrl);
      return;
    }
    const frame = document.getElementById('livePreviewIframe');
    const url = document.getElementById('previewUrlInput').value.trim() || config.blogUrl;
    frame.src = url;
    toast('Site live reîncărcat');
  });

  function exitBrowserContextualMode(clearDrafts = false) {
    if (clearDrafts) {
      pageBuilderActive = false;
      easyArticleDraft = null;
      pageBuilderDraft = null;
    }
    toggleSitePreviewMode(false);
  }

  // ---------------- EASY MODE: VISUAL ARTICLE EDITOR ON ELSA TEMPLATE ----------------
  function openEasyArticleMode() {
    if (!getActiveProfile().canWriteArticles) {
      return toast('Contul tău actual nu are permisiune de scriere articole.', 'warn');
    }
    const allowedAreas = getAllowedArticleAreas();
    const writerAreas = allowedAreas === '*'
      ? window.ELSA_AREAS
      : window.ELSA_AREAS.filter(a => Array.isArray(allowedAreas) && allowedAreas.includes(a.code));
    const defaultArea = getActiveProfile().defaultArea || (writerAreas[0]?.code) || 'AA';

    // Preserve active unfinished article draft! Never overwrite work unless explicitly discarded/submitted.
    if (!easyArticleDraft) {
      easyArticleDraft = {
        id: 'art-' + Date.now(),
        title: '',
        slug: '',
        slugManual: false,
        author: getActiveUser().name,
        area: defaultArea,
        project: '',
        tags: [],
        isHero: false,
        isFeatured: false,
        status: 'draft',
        coverUrl: '',
        coverAlt: '',
        coverCaption: '',
        bodyHtml: '<p>Începe să scrii articolul direct pe template-ul ELSA România...</p>',
        scheduledAt: '',
        updatedAt: nowStamp(),
        comments: []
      };
    }

    homeViewMode = 'article';
    document.getElementById('homeHubCanvas')?.classList.add('is-hidden');
    document.getElementById('liveSiteShell')?.classList.add('is-hidden');
    document.getElementById('browserSidebarDefault').classList.add('is-hidden');
    document.getElementById('browserSidebarContextual').classList.remove('is-hidden');
    document.getElementById('pageBuilderCanvas').classList.add('is-hidden');
    document.getElementById('easyArticleCanvas').classList.remove('is-hidden');
    try { localStorage.setItem('elsa_home_mode_v1', 'article'); } catch (_) {}

    renderEasyArticleEditor(writerAreas);
  }

  function renderEasyArticleEditor(writerAreas) {
    const art = easyArticleDraft;
    if (!art) return;
    const side = document.getElementById('browserSidebarContextual');
    const canvas = document.getElementById('easyArticleCanvas');
    const canPub = canPublish();
    document.getElementById('previewUrlInput').value = `Easy Mode · Articol nou (${art.area})`;

    const areasList = writerAreas && writerAreas.length ? writerAreas : window.ELSA_AREAS;

    // 1. LEFT SIDEBAR: Metadata & Checklist (exact ca în Writer Studio)
    side.innerHTML = `
      <div class="ctx-side-head">
        <button class="btn-secondary btn-sm" id="eaExitBtn" type="button">← Înapoi</button>
        <strong>Articol nou</strong>
      </div>

      <label class="field">
        <span>Autor</span>
        <input type="text" id="eaAuthor" value="${esc(art.author)}" />
      </label>

      <label class="field">
        <span>Imagine Hero (WebP)</span>
        <div class="input-with-upload">
          <input type="url" id="eaCoverUrl" value="${esc(art.coverUrl)}" placeholder="https://..." />
          <label class="btn-secondary btn-sm file-upload-label">↑ WebP<input type="file" id="eaCoverUpload" accept="image/*" hidden /></label>
        </div>
      </label>

      <label class="field">
        <span>Arie de activitate</span>
        <select id="eaArea" ${areasList.length === 1 ? 'disabled' : ''}>
          ${areasList.map(a => `<option value="${a.code}" ${art.area === a.code ? 'selected' : ''}>${a.code} · ${a.name}</option>`).join('')}
        </select>
      </label>

      <label class="field">
        <span>Proiect asociat (Project Card)</span>
        <select id="eaProject">
          <option value="">Fără proiect</option>
          ${state.projects.map(p => `<option value="${esc(p.label)}" ${art.project === p.label ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}
        </select>
      </label>

      <div class="toggle-row">
        <div><strong>Hero pentru această arie</strong><small>Primul articol afișat sus pe pagina ariei</small></div>
        <input type="checkbox" id="eaIsHero" ${art.isHero ? 'checked' : ''} />
      </div>
      <div class="hero-warning is-hidden" id="eaHeroWarn" role="alert"></div>

      <div class="toggle-row">
        <div><strong>Featured pe Blog Home</strong><small>Apare în caruselul principal din Blog</small></div>
        <input type="checkbox" id="eaIsFeatured" ${art.isFeatured ? 'checked' : ''} />
      </div>

      <div class="field tag-input-wrap">
        <span>Taguri (autocomplete + contor)</span>
        <div class="tags-selected" id="eaTagsSelected"></div>
        <input type="text" id="eaTagInput" placeholder="Scrie un tag (ex: GDPR) + Enter" autocomplete="off" />
        <div class="tag-suggestions is-hidden" id="eaTagSugg"></div>
      </div>

      <label class="field">
        <span>Programare publicare (opțional)</span>
        <input type="datetime-local" id="eaScheduledAt" value="${esc(art.scheduledAt || '')}" style="background:var(--bg-input);border:1px solid var(--border-strong);border-radius:7px;padding:7px 10px;" />
      </label>

      <div class="checklist-card" id="eaChecklist"></div>
      <div class="serp-preview" id="eaSerpPreview"></div>
    `;

    // 2. RIGHT PANE: Clean Permalink Strip + Action Bar + Live ELSA Blog Article Template
    const slugBase = () => {
      const d = art.scheduledAt ? new Date(art.scheduledAt) : new Date();
      return `https://elsaromania.blogspot.com/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/`;
    };
    const makeSlug = str => String(str || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 72) || 'articol-nou';

    canvas.innerHTML = `
      <div class="ea-permalink-bar">
        <span class="ea-perm-prefix">${esc(slugBase())}</span>
        <input type="text" id="eaSlugInp" value="${esc(art.slug || '')}" placeholder="link-articol" aria-label="Link personalizat articol" />
        <span class="ea-perm-suffix">.html</span>
      </div>
      <div class="ea-topbar">
        <div class="ea-fmt-group">
          <button class="rt-btn" data-ea-cmd="bold" type="button" title="Bold"><strong>B</strong></button>
          <button class="rt-btn" data-ea-cmd="italic" type="button" title="Italic"><em>I</em></button>
          <button class="rt-btn" data-ea-cmd="h2" type="button" title="Subtitlu H2">H2</button>
          <button class="rt-btn" data-ea-cmd="h3" type="button" title="Subtitlu H3">H3</button>
          <button class="rt-btn" data-ea-cmd="ul" type="button" title="Listă">• Listă</button>
          <button class="rt-btn" data-ea-cmd="quote" type="button" title="Citat">“ Citat</button>
          <button class="rt-btn" id="eaPickMediaBtn" type="button" title="Inserează imagine salvată cu metadate">+ Din Media</button>
          <label class="rt-btn file-upload-label" title="Inserează imagine WebP în articol">+ Imagine WebP<input type="file" id="eaInlineImgUpload" accept="image/*" hidden /></label>
        </div>
        <div class="ea-actions-group">
          <button class="btn-secondary btn-sm" id="eaSaveDraftBtn" type="button">Salvează Draft</button>
          <button class="btn-secondary btn-sm" id="eaSendReviewBtn" type="button">Trimite la Review</button>
          ${canPub ? '<button class="btn-primary btn-sm" id="eaPublishBtn" type="button">Publish</button>' : ''}
        </div>
      </div>

      <div class="ea-paper-scroll">
        <article class="ea-elsa-template">
          <div class="ea-badges-row" id="eaLiveBadges"></div>

          <h1 class="ea-editable-title" id="eaTitleLive" contenteditable="true" data-placeholder="Scrie titlul articolului aici...">${esc(art.title)}</h1>

          <div class="ea-meta-line" id="eaMetaLine"></div>

          <div class="ea-cover-slot" id="eaCoverSlot"></div>

          <div class="ea-template-grid">
            <div class="ea-editable-body" id="eaBodyLive" contenteditable="true">${art.bodyHtml}</div>
            <aside class="ea-project-slot" id="eaProjectSlot"></aside>
          </div>
        </article>
      </div>
    `;

    const titleEl = canvas.querySelector('#eaTitleLive');
    const bodyEl = canvas.querySelector('#eaBodyLive');

    function syncLiveTemplate() {
      const areaObj = window.ELSA_AREAS.find(a => a.code === art.area);
      const plainText = (bodyEl.innerText || '').trim();
      const words = plainText ? plainText.split(/\s+/).length : 0;
      const mins = Math.max(1, Math.round(words / 200));

      canvas.querySelector('#eaLiveBadges').innerHTML = `
        <span class="ea-badge area">${esc(areaObj ? areaObj.name : art.area)}</span>
        ${art.project ? `<span class="ea-badge proj">${esc(art.project)}</span>` : ''}
        ${art.isHero ? `<span class="ea-badge hero">HERO ${esc(art.area)}</span>` : ''}
        ${art.isFeatured ? '<span class="ea-badge feat">Featured</span>' : ''}
      `;

      canvas.querySelector('#eaMetaLine').innerHTML = `By <strong>${esc(art.author || 'ELSA România')}</strong> · ${art.scheduledAt ? `Programat ${esc(art.scheduledAt.replace('T', ' '))}` : 'Astăzi'} · ~${mins} min citire`;

      const coverSlot = canvas.querySelector('#eaCoverSlot');
      if (art.coverUrl) {
        coverSlot.innerHTML = `
          <div class="ea-cover-img-wrap">
            <img src="${esc(art.coverUrl)}" alt="${esc(art.coverAlt || art.title || 'Cover')}" />
            <label class="ea-cover-change-btn file-upload-label">Schimbă imaginea<input type="file" id="eaCoverSlotUpload" accept="image/*" hidden /></label>
          </div>
          <div class="ea-cover-caption" id="eaCoverCaptionLive" contenteditable="true" data-placeholder="Legendă / credit foto (se completează automat din Biblioteca Media)...">${esc(art.coverCaption || '')}</div>`;
        coverSlot.querySelector('#eaCoverCaptionLive')?.addEventListener('input', e => {
          art.coverCaption = e.currentTarget.innerText.trim();
        });
      } else {
        coverSlot.innerHTML = `
          <label class="ea-cover-empty file-upload-label">
            <span>↑ Încarcă Imagine Hero</span>
            <small>Recomandat 16:9 · apare sus pe articol și pe cardul din Blog</small>
            <input type="file" id="eaCoverSlotUpload" accept="image/*" hidden />
          </label>`;
      }
      coverSlot.querySelector('#eaCoverSlotUpload')?.addEventListener('change', e => handleEasyCoverFile(e.target.files?.[0]));

      // Live Project Card inside article template
      const pSlot = canvas.querySelector('#eaProjectSlot');
      const proj = state.projects.find(p => p.label === art.project);
      if (proj) {
        pSlot.innerHTML = `
          <div class="ea-pc-label">Project Card asociat</div>
          <div class="pc-preview-frame">
            <img src="${esc(proj.imgUrl)}" alt="${esc(proj.label)}" />
            <span class="pc-preview-btn" style="background:${esc(proj.btnBg)};color:${esc(proj.btnColor)};">${esc(proj.btnText || 'About project')}</span>
          </div>
          <button class="btn-secondary btn-sm btn-full" id="eaRemoveProjBtn" type="button" style="margin-top:8px;">Elimină Project Card</button>
        `;
        pSlot.querySelector('#eaRemoveProjBtn')?.addEventListener('click', () => {
          art.project = '';
          side.querySelector('#eaProject').value = '';
          syncLiveTemplate();
        });
      } else {
        pSlot.innerHTML = `
          <div class="ea-pc-empty">
            <strong>Project Card</strong>
            <p>Atașează un card de proiect direct pe articol.</p>
            <select id="eaInlineProjectPick">
              <option value="">+ Alege proiect...</option>
              ${state.projects.map(p => `<option value="${esc(p.label)}">${esc(p.label)}</option>`).join('')}
            </select>
          </div>
        `;
        pSlot.querySelector('#eaInlineProjectPick')?.addEventListener('change', e => {
          art.project = e.target.value;
          side.querySelector('#eaProject').value = art.project;
          syncLiveTemplate();
        });
      }

      // Hero conflict check
      const existingHero = state.articles.find(a => a.isHero && a.area === art.area && a.id !== art.id);
      const warn = side.querySelector('#eaHeroWarn');
      if (art.isHero && existingHero) {
        warn.textContent = `Atenție: „${existingHero.title}” este Hero pentru ${art.area}. La salvare îl va înlocui automat.`;
        warn.classList.remove('is-hidden');
      } else {
        warn.classList.add('is-hidden');
      }

      // Quality Checklist + SERP
      const titleLen = (art.title || '').trim().length;
      const checks = [
        { ok: titleLen >= 10 && titleLen <= 85, label: `Titlu optim (${titleLen}/85 car.)` },
        { ok: !!art.coverUrl, label: 'Imagine Hero setată (WebP)' },
        { ok: words >= 20, label: `Conținut (${words} cuvinte · ~${mins} min)` },
        { ok: art.tags.length > 0, label: `Taguri adăugate (${art.tags.length})` }
      ];
      const score = checks.filter(c => c.ok).length;
      side.querySelector('#eaChecklist').innerHTML = `
        <div class="card-head"><strong>Checklist calitate</strong><span class="badge-soft">${score}/${checks.length}</span></div>
        ${checks.map(c => `<div class="check-row ${c.ok ? 'is-ok' : ''}"><span>${c.ok ? '✓' : '!'}</span><span>${c.label}</span></div>`).join('')}
      `;
      const slug = (art.title || 'articol-nou').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      side.querySelector('#eaSerpPreview').innerHTML = `
        <div class="serp-url">elsaromania.blogspot.com › ${esc(slug || 'articol')}</div>
        <div class="serp-title">${esc(art.title || 'Titlul articolului tău')} — ELSA România</div>
        <div class="serp-desc">${esc(plainText.slice(0, 120) || 'Descrierea articolului din rezultatele Google...')}</div>
      `;
    }

    async function handleEasyCoverFile(file) {
      if (!file) return;
      try {
        toast('Se convertește imaginea Hero în WebP...');
        const up = await api.uploadWebpImage(file, config, { maxWidth: 1600, quality: 0.84 });
        art.coverUrl = up.url;
        side.querySelector('#eaCoverUrl').value = up.url;
        const newItem = { id: up.id, name: up.name, folder: 'Articole', size: up.size, alt: '', caption: '', url: up.url };
        state.media.unshift(newItem);
        art.coverAlt = '';
        art.coverCaption = '';
        persist();
        syncLiveTemplate();
        toast(`Cover încărcat (${up.summary})`, 'success');
      } catch (err) { toast(err.message, 'warn'); }
    }

    function applyMediaMetaToCover(url) {
      const m = state.media.find(x => x.url === url);
      if (m) {
        if (!art.coverAlt && m.alt) art.coverAlt = m.alt;
        if (!art.coverCaption && m.caption) art.coverCaption = m.caption;
      }
    }

    // Tags autocomplete in sidebar
    const tagSelWrap = side.querySelector('#eaTagsSelected');
    const tagInput = side.querySelector('#eaTagInput');
    const tagSugg = side.querySelector('#eaTagSugg');
    function renderEasyTags() {
      tagSelWrap.innerHTML = art.tags.map((t, i) => `<span class="tag-chip">#${esc(t)} <button type="button" data-ea-rm-tag="${i}" aria-label="Elimină ${esc(t)}">×</button></span>`).join('');
      tagSelWrap.querySelectorAll('[data-ea-rm-tag]').forEach(b => b.addEventListener('click', () => {
        art.tags.splice(Number(b.dataset.eaRmTag), 1);
        renderEasyTags();
        syncLiveTemplate();
      }));
    }
    function addEasyTag(raw) {
      const clean = raw.replace(/^#/, '').trim();
      if (clean && !art.tags.some(t => t.toLowerCase() === clean.toLowerCase())) {
        art.tags.push(clean);
        renderEasyTags();
        syncLiveTemplate();
      }
      tagInput.value = '';
      tagSugg.classList.add('is-hidden');
    }
    function showEasyTagSugg() {
      const q = tagInput.value.trim().toLowerCase();
      const matches = Object.entries(getTagUsageMap())
        .filter(([t]) => (!q || t.toLowerCase().includes(q)) && !art.tags.some(x => x.toLowerCase() === t.toLowerCase()))
        .sort((a, b) => b[1] - a[1]).slice(0, 6);
      if (!matches.length) { tagSugg.classList.add('is-hidden'); return; }
      tagSugg.innerHTML = matches.map(([t, c]) => `<button class="tag-sugg-item" data-ea-pick="${esc(t)}" type="button"><span>#${esc(t)}</span><span class="tag-count">${c}</span></button>`).join('');
      tagSugg.classList.remove('is-hidden');
      tagSugg.querySelectorAll('[data-ea-pick]').forEach(b => b.addEventListener('mousedown', e => { e.preventDefault(); addEasyTag(b.dataset.eaPick); }));
    }
    tagInput.addEventListener('focus', showEasyTagSugg);
    tagInput.addEventListener('input', showEasyTagSugg);
    tagInput.addEventListener('blur', () => setTimeout(() => tagSugg.classList.add('is-hidden'), 150));
    tagInput.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addEasyTag(tagInput.value); } });
    renderEasyTags();

    // Wire sidebar inputs
    side.querySelector('#eaExitBtn').addEventListener('click', () => { exitBrowserContextualMode(); loadLiveSiteUrl(config.blogUrl); });
    side.querySelector('#eaAuthor').addEventListener('input', e => { art.author = e.target.value; syncLiveTemplate(); });
    side.querySelector('#eaCoverUrl').addEventListener('input', e => {
      art.coverUrl = e.target.value.trim();
      applyMediaMetaToCover(art.coverUrl);
      syncLiveTemplate();
    });
    side.querySelector('#eaCoverUpload').addEventListener('change', e => handleEasyCoverFile(e.target.files?.[0]));
    side.querySelector('#eaArea').addEventListener('change', e => { art.area = e.target.value; document.getElementById('previewUrlInput').value = `Easy Mode · Articol nou (${art.area})`; syncLiveTemplate(); });
    side.querySelector('#eaProject').addEventListener('change', e => { art.project = e.target.value; syncLiveTemplate(); });
    side.querySelector('#eaIsHero').addEventListener('change', e => { art.isHero = e.target.checked; syncLiveTemplate(); });
    side.querySelector('#eaIsFeatured').addEventListener('change', e => { art.isFeatured = e.target.checked; syncLiveTemplate(); });
    side.querySelector('#eaScheduledAt').addEventListener('change', e => { art.scheduledAt = e.target.value; syncLiveTemplate(); });

    // Wire inline editing & formatting
    const slugInp = canvas.querySelector('#eaSlugInp');
    slugInp?.addEventListener('input', () => {
      art.slugManual = true;
      art.slug = slugInp.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+/, '');
    });
    slugInp?.addEventListener('blur', () => {
      art.slug = makeSlug(art.slug || art.title);
      slugInp.value = art.slug;
    });
    titleEl.addEventListener('input', () => {
      art.title = titleEl.innerText.trim();
      if (!art.slugManual && slugInp) {
        art.slug = makeSlug(art.title);
        slugInp.value = art.slug;
      }
      syncLiveTemplate();
    });
    bodyEl.addEventListener('input', () => { art.bodyHtml = bodyEl.innerHTML; syncLiveTemplate(); });

    canvas.querySelectorAll('[data-ea-cmd]').forEach(btn => {
      btn.addEventListener('click', () => {
        bodyEl.focus();
        const cmd = btn.dataset.eaCmd;
        if (cmd === 'bold') document.execCommand('bold');
        if (cmd === 'italic') document.execCommand('italic');
        if (cmd === 'h2') document.execCommand('formatBlock', false, 'H2');
        if (cmd === 'h3') document.execCommand('formatBlock', false, 'H3');
        if (cmd === 'ul') document.execCommand('insertUnorderedList');
        if (cmd === 'quote') document.execCommand('formatBlock', false, 'BLOCKQUOTE');
        art.bodyHtml = bodyEl.innerHTML;
        syncLiveTemplate();
      });
    });

    canvas.querySelector('#eaPickMediaBtn')?.addEventListener('click', () => {
      const modal = document.getElementById('formModal');
      const form = document.getElementById('formModalBody');
      document.getElementById('formModalTitle').textContent = 'Alege din Biblioteca Media';
      form.innerHTML = `
        <p class="muted small" style="margin-bottom:10px;">Selectează o imagine salvată — descrierea (alt) și legenda/creditul foto se completează automat.</p>
        <div class="media-picker-grid">
          ${state.media.map(m => `
            <button class="media-picker-item" type="button" data-pick-media="${esc(m.id)}">
              <img src="${esc(m.url)}" alt="${esc(m.alt || m.name)}" />
              <strong>${esc(m.name)}</strong>
              <small>${esc(m.caption || m.alt || 'Fără metadate')}</small>
            </button>
          `).join('')}
        </div>
        <div class="panel-actions" style="justify-content:flex-end;margin-top:10px;">
          <button class="btn-secondary btn-sm" type="button" data-cancel-form>Închide</button>
        </div>
      `;
      const closePicker = () => modal.classList.add('is-hidden');
      form.querySelector('[data-cancel-form]')?.addEventListener('click', closePicker);
      form.querySelectorAll('[data-pick-media]').forEach(btn => {
        btn.addEventListener('click', () => {
          const m = state.media.find(x => x.id === btn.dataset.pickMedia);
          if (!m) return;
          closePicker();
          bodyEl.focus();
          const capHtml = m.caption ? `<figcaption style="font-size:12.5px;color:#64748b;font-style:italic;margin-top:6px;">${esc(m.caption)}</figcaption>` : '';
          document.execCommand('insertHTML', false, `<figure class="separator" style="clear:both;text-align:center;margin:16px 0;"><img src="${esc(m.url)}" alt="${esc(m.alt || m.name)}" style="max-width:100%;border-radius:10px;" />${capHtml}</figure><p></p>`);
          art.bodyHtml = bodyEl.innerHTML;
          syncLiveTemplate();
          toast('Imagine inserată cu metadatele salvate!', 'success');
        });
      });
      form.onsubmit = e => { e.preventDefault(); closePicker(); };
      modal.classList.remove('is-hidden');
    });

    canvas.querySelector('#eaInlineImgUpload').addEventListener('change', async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        toast('Se optimizează imaginea...');
        const up = await api.uploadWebpImage(f, config, { maxWidth: 1400, quality: 0.84 });
        state.media.unshift({ id: up.id, name: up.name, folder: 'Articole', size: up.size, alt: '', caption: '', url: up.url });
        persist();
        bodyEl.focus();
        document.execCommand('insertHTML', false, `<figure class="separator" style="clear:both;text-align:center;margin:16px 0;"><img src="${esc(up.url)}" alt="${esc(up.name)}" style="max-width:100%;border-radius:10px;" /></figure><p></p>`);
        art.bodyHtml = bodyEl.innerHTML;
        syncLiveTemplate();
        toast(`Imagine inserată (${up.summary})`, 'success');
      } catch (err) { toast(err.message, 'warn'); }
    });

    async function saveEasyArticle(targetStatus) {
      art.title = titleEl.innerText.trim();
      art.body = (bodyEl.innerText || '').trim();
      art.bodyHtml = bodyEl.innerHTML;
      if (!art.title) return toast('Scrie un titlu pentru articol înainte de salvare.', 'warn');
      if (targetStatus === 'live' && !canPublish()) return toast('Contul tău poate salva Draft sau trimite la Review.', 'warn');

      if (art.isHero) {
        state.articles.forEach(other => {
          if (other.id !== art.id && other.area === art.area && other.isHero) other.isHero = false;
        });
      }
      art.status = targetStatus;
      art.updatedAt = nowStamp();
      const idx = state.articles.findIndex(x => x.id === art.id);
      if (idx >= 0) state.articles[idx] = JSON.parse(JSON.stringify(art));
      else state.articles.unshift(JSON.parse(JSON.stringify(art)));
      addBackup(`Articol: ${art.title}`);
      persist();

      if (api.accessToken && config.blogId) {
        try {
          const res = await api.pushArticleToBlogger(art, config);
          if (res.data?.id) { art.remoteId = String(res.data.id); persist(); }
          toast(targetStatus === 'live' ? 'Articol publicat live pe Blogger!' : 'Articol salvat ca Draft în Blogger!', 'success');
        } catch (err) { toast(err.message, 'warn'); }
      } else {
        toast(targetStatus === 'review' ? 'Articol trimis la Review!' : targetStatus === 'live' ? 'Articol publicat!' : 'Draft salvat!', 'success');
      }
    }

    canvas.querySelector('#eaSaveDraftBtn').addEventListener('click', () => saveEasyArticle('draft'));
    canvas.querySelector('#eaSendReviewBtn').addEventListener('click', () => saveEasyArticle('review'));
    canvas.querySelector('#eaPublishBtn')?.addEventListener('click', () => saveEasyArticle('live'));

    syncLiveTemplate();
  }

  // ---------------- PAGE BUILDER (CONTROLS IN LEFT SIDEBAR + PURE PREVIEW ON RIGHT) ----------------
  function openPageBuilderPreview() {
    pageBuilderActive = true;
    homeViewMode = 'page';
    document.getElementById('homeHubCanvas')?.classList.add('is-hidden');
    document.getElementById('liveSiteShell')?.classList.add('is-hidden');
    try { localStorage.setItem('elsa_home_mode_v1', 'page'); } catch (_) {}
    const allowedAreas = getAllowedArticleAreas();
    const defaultArea = (Array.isArray(allowedAreas) && allowedAreas[0]) || getActiveProfile().defaultArea || 'AA';
    if (!pageBuilderDraft) {
      pageBuilderDraft = {
        title: 'Campanie Nouă ELSA România',
        area: defaultArea,
        brandId: state.brands[0]?.id || '',
        throwbackProject: '',
        blocks: [
          { id: 'blk-1', type: 'hero', heading: 'Titlu Campanie / Proiect', sub: 'Descriere scurtă care prezintă obiectivul paginii.', ctaText: 'Înscrie-te acum', ctaUrl: '/p/contact.html' },
          { id: 'blk-2', type: 'text', heading: 'Despre acest proiect', body: 'Completează direct aici detaliile despre eveniment, calendar, condiții de participare și beneficii.' },
          { id: 'blk-3', type: 'cards', heading: 'Repere principale', items: ['Etapa 1 · Înscrieri', 'Etapa 2 · Selecție', 'Etapa 3 · Eveniment'] }
        ]
      };
    }
    homeViewMode = 'page';
    document.getElementById('homeHubCanvas')?.classList.add('is-hidden');
    document.getElementById('liveSiteShell')?.classList.add('is-hidden');
    document.getElementById('browserSidebarDefault').classList.add('is-hidden');
    document.getElementById('browserSidebarContextual').classList.remove('is-hidden');
    document.getElementById('easyArticleCanvas').classList.add('is-hidden');
    document.getElementById('pageBuilderCanvas').classList.remove('is-hidden');
    renderPageBuilderPreview();
  }

  function compilePageBuilderHtml(d) {
    const brand = state.brands.find(b => b.id === d.brandId) || { primary: '#0A3087', accent: '#FF7400', surface: '#F3F5F9' };
    const blocksHtml = (d.blocks || []).map(blk => {
      if (blk.type === 'hero') {
        return `<section class="pb-hero" style="background:${brand.primary};color:#fff;padding:56px 32px;border-radius:16px;text-align:center;">
  <h1 style="margin:0 0 12px;">${esc(blk.heading)}</h1>
  <p style="max-width:640px;margin:0 auto 22px;opacity:.9;">${esc(blk.sub)}</p>
  ${blk.ctaText ? `<a href="${esc(blk.ctaUrl || '#')}" style="display:inline-block;background:${brand.accent};color:#fff;padding:12px 24px;border-radius:999px;font-weight:700;text-decoration:none;">${esc(blk.ctaText)}</a>` : ''}
</section>`;
      }
      if (blk.type === 'cards') {
        return `<section class="pb-cards" style="padding:36px 0;">
  <h2 style="color:${brand.primary};margin-bottom:18px;">${esc(blk.heading)}</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">
    ${(blk.items || []).map(it => `<div style="background:${brand.surface || '#F3F5F9'};padding:20px;border-radius:12px;border:1px solid #e2e8f0;font-weight:600;color:#1e293b;">${esc(it)}</div>`).join('\n    ')}
  </div>
</section>`;
      }
      if (blk.type === 'quote') {
        return `<blockquote style="border-left:4px solid ${brand.accent};background:${brand.surface || '#F3F5F9'};padding:18px 22px;border-radius:0 12px 12px 0;font-style:italic;color:#1e293b;margin:24px 0;">${esc(blk.body || blk.heading)}</blockquote>`;
      }
      return `<section class="pb-text" style="padding:24px 0;">
  <h2 style="color:${brand.primary};margin-bottom:10px;">${esc(blk.heading)}</h2>
  <p style="line-height:1.7;color:#334155;">${esc(blk.body)}</p>
</section>`;
    }).join('\n');
    return `<div class="elsa-custom-page" data-area="${esc(d.area)}" data-project="${esc(d.throwbackProject || '')}" data-brand="${esc(brand.name || '')}">\n${blocksHtml}\n</div>`;
  }

  function renderPageBuilderPreview() {
    const side = document.getElementById('browserSidebarContextual');
    const canvas = document.getElementById('pageBuilderCanvas');
    const d = pageBuilderDraft;
    const brand = state.brands.find(b => b.id === d.brandId) || { primary: '#0A3087', accent: '#FF7400', surface: '#F3F5F9', name: 'ELSA România' };
    const slugPreview = '/p/' + (d.title || 'pagina-noua').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.html';
    document.getElementById('previewUrlInput').value = `Preview Builder · ${slugPreview}`;

    // ALL controls live cleanly in the LEFT sidebar
    const hf = state.headerFooter || window.ELSA_SEED_DATA.headerFooter || { navLinks: [] };
    const navParents = (hf.navLinks || []);
    const headerPlacement = d.headerPlacement || '';
    const navLabelVal = d.headerLabel || d.title || '';

    side.innerHTML = `
      <div class="ctx-side-head">
        <button class="btn-secondary btn-sm" id="pbExitBtn" type="button">← Site Live</button>
        <strong>Pagină nouă</strong>
      </div>

      <label class="field">
        <span>Titlu pagină</span>
        <input id="pbTitleInput" type="text" value="${esc(d.title)}" placeholder="Ex: ELSA Law School 2027" />
      </label>

      <label class="field">
        <span>Arie de activitate</span>
        <select id="pbAreaSel">
          ${window.ELSA_AREAS.map(a => `<option value="${a.code}" ${d.area === a.code ? 'selected' : ''}>${a.code} · ${a.name}</option>`).join('')}
        </select>
      </label>

      <label class="field">
        <span>Temă de brand</span>
        <select id="pbBrandSel">
          ${state.brands.map(b => `<option value="${b.id}" ${d.brandId === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}
        </select>
      </label>

      <label class="field">
        <span>Submeniu în Header (opțional)</span>
        <select id="pbHeaderPlaceSel">
          <option value="" ${headerPlacement === '' ? 'selected' : ''}>Nu adăuga în Header</option>
          ${navParents.map((nl, idx) => `<option value="sub:${idx}" ${headerPlacement === `sub:${idx}` ? 'selected' : ''}>Sub „${esc(nl.label)}”</option>`).join('')}
        </select>
      </label>

      <label class="field ${headerPlacement ? '' : 'is-hidden'}" id="pbHeaderLabelField">
        <span>Text afișat în submeniu</span>
        <input id="pbHeaderLabelInput" type="text" value="${esc(navLabelVal)}" placeholder="Ex: Campania 2027" />
      </label>

      <div class="group-label" style="margin-top:4px;">Adaugă blocuri</div>
      <div class="pb-add-grid">
        <button class="btn-secondary btn-sm" data-pb-add="hero" type="button">+ Hero</button>
        <button class="btn-secondary btn-sm" data-pb-add="text" type="button">+ Text</button>
        <button class="btn-secondary btn-sm" data-pb-add="cards" type="button">+ 3 Carduri</button>
        <button class="btn-secondary btn-sm" data-pb-add="quote" type="button">+ Citat</button>
      </div>

      <div class="group-label" style="margin-top:4px;">Ordine blocuri (${d.blocks.length})</div>
      <div class="pb-layers-list">
        ${d.blocks.map((blk, i) => `
          <div class="pb-layer-row">
            <span>${i + 1}. <strong>${esc(blk.type.toUpperCase())}</strong></span>
            <div class="panel-actions" style="gap:4px;">
              <button class="btn-secondary btn-sm" data-pb-move="${i}:-1" type="button" ${i === 0 ? 'disabled' : ''}>↑</button>
              <button class="btn-secondary btn-sm" data-pb-move="${i}:1" type="button" ${i === d.blocks.length - 1 ? 'disabled' : ''}>↓</button>
              <button class="btn-danger btn-sm" data-pb-del="${i}" type="button">×</button>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="pb-side-actions">
        <button class="btn-primary btn-full" id="pbPublishBtn" type="button">Salvează în Draft (Dashboard)</button>
        <p class="muted small" style="margin-top:8px;text-align:center;">Vezi preview complet din Dashboard înainte de publicarea live.</p>
      </div>
    `;

    // Pure live preview sheet on the RIGHT (zero clutter)
    canvas.innerHTML = `
      <div class="pb-sheet">
        ${d.blocks.map((blk, i) => `
          <div class="pb-block-wrap">
            ${blk.type === 'hero' ? `
              <div class="pb-live-hero" style="background:${esc(brand.primary)};">
                <h1 contenteditable="true" data-pb-field="${i}:heading">${esc(blk.heading)}</h1>
                <p contenteditable="true" data-pb-field="${i}:sub">${esc(blk.sub)}</p>
                <span class="pb-live-cta" style="background:${esc(brand.accent)};" contenteditable="true" data-pb-field="${i}:ctaText">${esc(blk.ctaText)}</span>
              </div>
            ` : blk.type === 'cards' ? `
              <div class="pb-live-section">
                <h2 style="color:${esc(brand.primary)};" contenteditable="true" data-pb-field="${i}:heading">${esc(blk.heading)}</h2>
                <div class="pb-live-cards-grid">
                  ${(blk.items || []).map((it, ci) => `<div class="pb-live-card" style="background:${esc(brand.surface || '#F3F5F9')};" contenteditable="true" data-pb-card="${i}:${ci}">${esc(it)}</div>`).join('')}
                </div>
              </div>
            ` : blk.type === 'quote' ? `
              <blockquote class="pb-live-quote" style="border-left-color:${esc(brand.accent)};background:${esc(brand.surface || '#F3F5F9')};" contenteditable="true" data-pb-field="${i}:body">${esc(blk.body || blk.heading)}</blockquote>
            ` : `
              <div class="pb-live-section">
                <h2 style="color:${esc(brand.primary)};" contenteditable="true" data-pb-field="${i}:heading">${esc(blk.heading)}</h2>
                <p contenteditable="true" data-pb-field="${i}:body">${esc(blk.body)}</p>
              </div>
            `}
          </div>
        `).join('')}
      </div>
    `;

    side.querySelector('#pbExitBtn').addEventListener('click', () => { exitBrowserContextualMode(); loadLiveSiteUrl(config.blogUrl); });
    side.querySelector('#pbTitleInput').addEventListener('input', e => { d.title = e.target.value; });
    side.querySelector('#pbAreaSel').addEventListener('change', e => { d.area = e.target.value; });
    side.querySelector('#pbBrandSel').addEventListener('change', e => { d.brandId = e.target.value; renderPageBuilderPreview(); });
    side.querySelector('#pbHeaderPlaceSel').addEventListener('change', e => {
      d.headerPlacement = e.target.value;
      const lblField = side.querySelector('#pbHeaderLabelField');
      if (lblField) lblField.classList.toggle('is-hidden', !d.headerPlacement);
    });
    side.querySelector('#pbHeaderLabelInput').addEventListener('input', e => { d.headerLabel = e.target.value; });

    side.querySelectorAll('[data-pb-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.pbAdd;
        if (t === 'hero') d.blocks.unshift({ id: 'blk-' + Date.now(), type: 'hero', heading: 'Titlu Campanie', sub: 'Subtitlu scurt...', ctaText: 'Află mai multe', ctaUrl: '/p/contact.html' });
        else if (t === 'cards') d.blocks.push({ id: 'blk-' + Date.now(), type: 'cards', heading: 'Secțiune Carduri', items: ['Card 1', 'Card 2', 'Card 3'] });
        else if (t === 'quote') d.blocks.push({ id: 'blk-' + Date.now(), type: 'quote', body: 'Un citat relevant sau o informație evidențiată.' });
        else d.blocks.push({ id: 'blk-' + Date.now(), type: 'text', heading: 'Secțiune nouă', body: 'Scrie aici conținutul secțiunii...' });
        renderPageBuilderPreview();
      });
    });
    side.querySelectorAll('[data-pb-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [i, dir] = btn.dataset.pbMove.split(':').map(Number);
        const tgt = i + dir;
        if (tgt < 0 || tgt >= d.blocks.length) return;
        const tmp = d.blocks[i]; d.blocks[i] = d.blocks[tgt]; d.blocks[tgt] = tmp;
        renderPageBuilderPreview();
      });
    });
    side.querySelectorAll('[data-pb-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        d.blocks.splice(Number(btn.dataset.pbDel), 1);
        renderPageBuilderPreview();
      });
    });
    side.querySelector('#pbPublishBtn').addEventListener('click', () => {
      const html = compilePageBuilderHtml(d);
      const existingIdx = state.pages.findIndex(p => p.id === d._pageId || (p.slug === slugPreview && p.status === 'draft' && p.builderDraft));
      const pageEntry = {
        id: d._pageId || ('pg-' + Date.now()),
        title: d.title || 'Pagină nouă',
        slug: slugPreview,
        area: d.area,
        tags: [d.area],
        template: `modular (${d.area})`,
        editorKey: null,
        status: 'draft',
        builderDraft: JSON.parse(JSON.stringify(d)),
        rawHtml: html,
        updatedAt: nowStamp().slice(0, 10)
      };
      d._pageId = pageEntry.id;

      if (existingIdx >= 0) state.pages[existingIdx] = pageEntry;
      else state.pages.unshift(pageEntry);

      let addedToHeader = false;
      if (d.headerPlacement && d.headerPlacement.startsWith('sub:')) {
        if (!state.headerFooter) state.headerFooter = JSON.parse(JSON.stringify(window.ELSA_SEED_DATA.headerFooter));
        const label = (d.headerLabel || d.title || 'Pagină nouă').trim();
        const pIdx = Number(d.headerPlacement.split(':')[1]);
        const parent = state.headerFooter.navLinks[pIdx];
        if (parent) {
          if (!Array.isArray(parent.sublinks)) parent.sublinks = [];
          if (!parent.sublinks.some(x => x.url === slugPreview)) {
            parent.sublinks.push({ label, url: slugPreview });
            addedToHeader = true;
          }
        }
      }

      addBackup(`Draft pagină: ${pageEntry.title}`);
      persist();
      toast(
        addedToHeader
          ? `„${pageEntry.title}” salvată ca Draft în Dashboard și adăugată în submeniul Header!`
          : `„${pageEntry.title}” salvată ca Draft în Dashboard (fără pagină creată în Blogger).`,
        'success'
      );
      jumpToCollection('dashboard');
    });

    canvas.querySelectorAll('[data-pb-field]').forEach(el => {
      el.addEventListener('blur', () => {
        const [bi, field] = el.dataset.pbField.split(':');
        if (d.blocks[Number(bi)]) d.blocks[Number(bi)][field] = el.textContent.trim();
      });
    });
    canvas.querySelectorAll('[data-pb-card]').forEach(el => {
      el.addEventListener('blur', () => {
        const [bi, ci] = el.dataset.pbCard.split(':').map(Number);
        if (d.blocks[bi]?.items) d.blocks[bi].items[ci] = el.textContent.trim();
      });
    });
  }

  function refreshHomeDocShortcut() {
    const btn = document.getElementById('scNewDocument');
    const lbl = document.getElementById('scNewDocumentLabel');
    if (!btn) return;
    const last = window.ELSA_DOCS?.getLastDocForRole?.();
    if (last && last.title) {
      if (lbl) lbl.textContent = 'Continuă doc.';
      btn.title = `Continuă: ${last.title}`;
    } else {
      if (lbl) lbl.textContent = 'Document nou';
      btn.title = 'Deschide Documente';
    }
  }
  window.elsaRefreshHomeDocButton = refreshHomeDocShortcut;
  setTimeout(refreshHomeDocShortcut, 0);

  // Collapsible left drawer rail ("sertar")
  const applyHomeRailState = collapsed => {
    const rail = document.getElementById('homeSidebar');
    if (!rail) return;
    rail.classList.toggle('is-collapsed', collapsed);
    const tBtn = document.getElementById('homeRailToggleBtn');
    if (tBtn) tBtn.title = collapsed ? 'Extinde bara' : 'Restrânge bara';
  };
  applyHomeRailState(localStorage.getItem(RAIL_COLLAPSED_KEY) === '1');
  document.getElementById('homeRailToggleBtn')?.addEventListener('click', () => {
    const rail = document.getElementById('homeSidebar');
    const next = !rail?.classList.contains('is-collapsed');
    try { localStorage.setItem(RAIL_COLLAPSED_KEY, next ? '1' : '0'); } catch (_) {}
    applyHomeRailState(next);
  });

  document.getElementById('scNewArticle').addEventListener('click', openEasyArticleMode);
  document.getElementById('scNewPage').addEventListener('click', openPageBuilderPreview);
  document.getElementById('scNewDocument')?.addEventListener('click', () => window.ELSA_DOCS?.openLastForCurrentRole?.());
  document.getElementById('toggleSitePreviewBtn')?.addEventListener('click', () => toggleSitePreviewMode(homeViewMode !== 'site'));
  document.getElementById('backToHubFromSiteBtn')?.addEventListener('click', () => toggleSitePreviewMode(false));
  document.getElementById('scOpenReview').addEventListener('click', () => switchTab('review'));
  document.getElementById('scConnectGoogle')?.addEventListener('click', () => openAdminModal('api'));

  // ---------------- CMS SIDEBAR ----------------
  document.querySelectorAll('.cms-subtab').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.cmsSide;
      document.querySelectorAll('.cms-subtab').forEach(b => {
        const act = b === btn;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', act ? 'true' : 'false');
      });
      document.querySelectorAll('.cms-side-panel').forEach(p => p.classList.toggle('is-active', p.id === `cmsSide-${target}`));
      if (target === 'folders') renderFoldersSidebar();
      if (target === 'activity') {
        renderActivitySidebar();
        activeCollection = 'calendar';
        renderEditorialCalendar(document.getElementById('cmsMainContent'));
      }
    });
  });

  document.querySelectorAll('[data-collection]').forEach(btn => {
    btn.addEventListener('click', () => {
      recordSectionVisit(btn.dataset.collection);
      activeFolderFilter = null;
      activeCollection = btn.dataset.collection;
      document.querySelectorAll('[data-collection]').forEach(b => b.classList.toggle('is-active', b === btn));
      renderCmsMain();
    });
  });

  function getArticleYear(art) {
    const m = String(art.updatedAt || '').match(/(20\d{2})/);
    return m ? m[1] : String(new Date().getFullYear());
  }

  function renderFoldersSidebar() {
    const q = (document.getElementById('folderSearchInput').value || '').toLowerCase();
    const yearsMap = {};
    state.articles.forEach(a => {
      const y = getArticleYear(a);
      yearsMap[y] = (yearsMap[y] || 0) + 1;
    });
    const years = Object.keys(yearsMap).sort((a, b) => b.localeCompare(a));
    const pendingCnt = state.articles.filter(a => a.status !== 'live').length;
    const heroCnt = state.articles.filter(a => a.isHero).length;

    const autoFolders = [
      { id: 'all', type: 'all', value: '', label: 'Toate articolele', count: state.articles.length },
      ...years.map(y => ({ id: `year-${y}`, type: 'year', value: y, label: `Articole ${y}`, count: yearsMap[y] })),
      { id: 'pending', type: 'pending', value: '', label: 'Ciorne & Review', count: pendingCnt },
      { id: 'hero', type: 'hero', value: '', label: 'Articole Hero', count: heroCnt }
    ].filter(f => !q || f.label.toLowerCase().includes(q));

    const wrap = document.getElementById('foldersList');
    wrap.innerHTML = autoFolders.map(f => {
      const isAct = activeFolderFilter && activeFolderFilter.id === f.id;
      return `
        <button class="side-folder-btn ${isAct ? 'is-active' : ''}" data-auto-folder="${f.id}" type="button">
          <span>${esc(f.label)}</span>
          <span class="tag-count">${f.count}</span>
        </button>
      `;
    }).join('') || '<p class="muted small">Nicio categorie găsită.</p>';

    wrap.querySelectorAll('[data-auto-folder]').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = autoFolders.find(x => x.id === btn.dataset.autoFolder);
        if (!picked) return;
        activeFolderFilter = picked;
        activeCollection = 'articles';
        renderFoldersSidebar();
        renderArticlesList(document.getElementById('cmsMainContent'), activeFolderFilter);
      });
    });
  }

  function renderEditorialCalendar(container) {
    const canWrite = !!getActiveProfile().canWriteArticles;
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    const monthNames = ['Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie', 'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'];
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Luni = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayStr = new Date().toISOString().slice(0, 10);

    // Map articles by YYYY-MM-DD (prefer scheduledAt, fallback updatedAt)
    const byDate = {};
    state.articles.forEach(a => {
      const raw = a.scheduledAt || a.updatedAt || '';
      const m = raw.match(/(\d{4}-\d{2}-\d{2})/);
      if (!m) return;
      if (!byDate[m[1]]) byDate[m[1]] = [];
      byDate[m[1]].push(a);
    });

    const cells = [];
    for (let i = 0; i < startOffset; i++) cells.push('<div class="cal-cell is-empty"></div>');
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const items = byDate[iso] || [];
      const isToday = iso === todayStr;
      cells.push(`
        <div class="cal-cell ${isToday ? 'is-today' : ''}">
          <div class="cal-cell-head">
            <span class="cal-day-num">${d}</span>
            ${canWrite ? `<button class="cal-add-btn" data-cal-add="${iso}" type="button" title="Programează articol pe ${iso}">+</button>` : ''}
          </div>
          <div class="cal-events">
            ${items.map(a => {
              const editable = canEditArticle(a);
              const kind = a.scheduledAt ? 'scheduled' : a.status;
              const colorStyle = a.eventColor ? `style="border-left-color:${esc(a.eventColor)};background:${esc(a.eventColor)}26;"` : '';
              return `
                <button class="cal-pill is-${kind}" ${colorStyle} data-cal-art="${a.id}" type="button" title="${esc(a.title)} (${esc(a.area)})${editable ? '' : ' · Doar citire'}">
                  <span class="cal-pill-area">${esc(a.area)}</span>
                  <span class="cal-pill-title">${esc(a.title)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `);
    }

    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>Calendar Editorial</h1>
          <p class="muted small">Programează articole direct pe zile sau verifică publicațiile planificate ale echipei.</p>
        </div>
        <div class="head-actions">
          <div class="segmented">
            <button class="seg-btn" id="calPrevBtn" type="button">←</button>
            <button class="seg-btn is-active" id="calTodayBtn" type="button">${monthNames[month]} ${year}</button>
            <button class="seg-btn" id="calNextBtn" type="button">→</button>
          </div>
          ${canWrite ? '<button class="btn-primary btn-sm" id="calQuickScheduleBtn" type="button">+ Programează</button>' : ''}
        </div>
      </div>

      <div class="cal-legend">
        <span><i class="cal-dot is-live"></i> Publicat</span>
        <span><i class="cal-dot is-scheduled"></i> Programat</span>
        <span><i class="cal-dot is-review"></i> În Review</span>
        <span><i class="cal-dot is-draft"></i> Draft</span>
      </div>

      <div class="cal-grid-wrap">
        <div class="cal-weekdays">
          <span>Lun</span><span>Mar</span><span>Mie</span><span>Joi</span><span>Vin</span><span>Sâm</span><span>Dum</span>
        </div>
        <div class="cal-grid">${cells.join('')}</div>
      </div>
    `;

    const CAL_COLORS = [
      { hex: '#0d99ff', name: 'Albastru ELSA' },
      { hex: '#14ae5c', name: 'Verde' },
      { hex: '#ff7400', name: 'Portocaliu' },
      { hex: '#9747ff', name: 'Violet' },
      { hex: '#f24822', name: 'Roșu' },
      { hex: '#64748b', name: 'Gri' }
    ];

    function openCalendarEventComposer(dateIso) {
      const modal = document.getElementById('formModal');
      const form = document.getElementById('formModalBody');
      const allowedAreas = getAllowedArticleAreas();
      const writerAreas = allowedAreas === '*'
        ? window.ELSA_AREAS
        : window.ELSA_AREAS.filter(a => Array.isArray(allowedAreas) && allowedAreas.includes(a.code));
      const defaultArea = getActiveProfile().defaultArea || (writerAreas[0]?.code) || 'AA';
      let pickedColor = CAL_COLORS[0].hex;
      let composeMode = 'easy';

      document.getElementById('formModalTitle').textContent = 'Programează articol (Calendar)';
      form.innerHTML = `
        <label class="field">
          <span>Titlu articol</span>
          <input type="text" id="calEvTitle" required placeholder="Ex: Ghid GDPR pentru proiectele studențești" />
        </label>
        <div class="form-grid-2">
          <label class="field">
            <span>Data &amp; ora publicării</span>
            <input type="datetime-local" id="calEvDate" required value="${esc(dateIso)}T10:00" style="background:var(--bg-input);border:1px solid var(--border-strong);border-radius:6px;padding:7px 10px;" />
          </label>
          <label class="field">
            <span>Arie de activitate</span>
            <select id="calEvArea" ${(writerAreas.length === 1) ? 'disabled' : ''}>
              ${(writerAreas.length ? writerAreas : window.ELSA_AREAS).map(a => `<option value="${a.code}" ${defaultArea === a.code ? 'selected' : ''}>${a.code} · ${a.name}</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="field">
          <span>Culoare eveniment</span>
          <div class="cal-color-palette" id="calColorPalette">
            ${CAL_COLORS.map((c, idx) => `<button type="button" class="cal-color-swatch ${idx === 0 ? 'is-selected' : ''}" data-cal-color="${c.hex}" title="${c.name}" aria-label="${c.name}" style="background:${c.hex};"></button>`).join('')}
          </div>
        </div>
        <div class="field">
          <span>Mod de redactare</span>
          <div class="segmented" style="width:100%;">
            <button type="button" class="seg-btn is-active" data-cal-mode="easy" style="flex:1;">Easy Compose (pe template)</button>
            <button type="button" class="seg-btn" data-cal-mode="normal" style="flex:1;">Normal Compose</button>
          </div>
        </div>
        <div class="panel-actions" style="justify-content:flex-end;margin-top:6px;">
          <button class="btn-secondary btn-sm" type="button" data-cancel-form>Anulează</button>
          <button class="btn-secondary btn-sm" type="button" id="calSaveQuickDraftBtn">Salvează rapid</button>
          <button class="btn-primary btn-sm" type="submit">Continuă în Editor</button>
        </div>
      `;

      form.querySelectorAll('[data-cal-color]').forEach(b => b.addEventListener('click', () => {
        pickedColor = b.dataset.calColor;
        form.querySelectorAll('[data-cal-color]').forEach(x => x.classList.toggle('is-selected', x === b));
      }));
      form.querySelectorAll('[data-cal-mode]').forEach(b => b.addEventListener('click', () => {
        composeMode = b.dataset.calMode;
        form.querySelectorAll('[data-cal-mode]').forEach(x => x.classList.toggle('is-active', x === b));
      }));
      form.querySelector('[data-cancel-form]').addEventListener('click', () => modal.classList.add('is-hidden'));

      const readDraft = () => ({
        id: 'art-' + Date.now(),
        title: form.querySelector('#calEvTitle').value.trim() || 'Articol programat',
        author: getActiveUser().name,
        area: form.querySelector('#calEvArea').value || defaultArea,
        project: '',
        tags: [],
        isHero: false,
        isFeatured: false,
        status: 'draft',
        coverUrl: '',
        body: '',
        bodyHtml: '<p>Începe să scrii articolul aici...</p>',
        scheduledAt: form.querySelector('#calEvDate').value || `${dateIso}T10:00`,
        eventColor: pickedColor,
        updatedAt: nowStamp(),
        comments: []
      });

      form.querySelector('#calSaveQuickDraftBtn').addEventListener('click', () => {
        const title = form.querySelector('#calEvTitle').value.trim();
        if (!title) return toast('Introdu titlul articolului.', 'warn');
        const created = readDraft();
        state.articles.unshift(created);
        persist();
        modal.classList.add('is-hidden');
        renderEditorialCalendar(container);
        toast(`Articol „${created.title}” programat în calendar!`, 'success');
      });

      form.onsubmit = e => {
        e.preventDefault();
        const created = readDraft();
        state.articles.unshift(created);
        persist();
        modal.classList.add('is-hidden');
        if (composeMode === 'easy') {
          switchTab('browser');
          openEasyArticleMode();
          if (easyArticleDraft) {
            easyArticleDraft.id = created.id;
            easyArticleDraft.title = created.title;
            easyArticleDraft.area = created.area;
            easyArticleDraft.scheduledAt = created.scheduledAt;
            easyArticleDraft.eventColor = created.eventColor;
            renderEasyArticleEditor(writerAreas);
          }
        } else {
          editingArticleId = created.id;
          prefillScheduleDate = created.scheduledAt;
          switchTab('write');
        }
      };

      modal.classList.remove('is-hidden');
      setTimeout(() => form.querySelector('#calEvTitle')?.focus(), 20);
    }

    container.querySelector('#calPrevBtn').addEventListener('click', () => { calendarCursor = new Date(year, month - 1, 1); renderEditorialCalendar(container); });
    container.querySelector('#calNextBtn').addEventListener('click', () => { calendarCursor = new Date(year, month + 1, 1); renderEditorialCalendar(container); });
    container.querySelector('#calTodayBtn').addEventListener('click', () => { calendarCursor = new Date(); renderEditorialCalendar(container); });
    container.querySelector('#calQuickScheduleBtn')?.addEventListener('click', () => openCalendarEventComposer(todayStr));
    container.querySelectorAll('[data-cal-add]').forEach(btn => {
      btn.addEventListener('click', () => openCalendarEventComposer(btn.dataset.calAdd));
    });
    container.querySelectorAll('[data-cal-art]').forEach(btn => {
      btn.addEventListener('click', () => {
        const a = state.articles.find(x => x.id === btn.dataset.calArt);
        if (!a) return;
        if (canEditArticle(a)) {
          editingArticleId = a.id;
          prefillScheduleDate = '';
          switchTab('write');
        } else if (a.url) {
          window.open(a.url, '_blank', 'noopener');
        } else {
          toast(`Articol din aria ${a.area} — acces doar în citire.`, 'warn');
        }
      });
    });
  }

  function renderActivitySidebar() {
    const wrap = document.getElementById('activitySidebarList');
    if (!wrap) return;
    const scheduled = state.articles.filter(a => a.scheduledAt).slice(0, 5);
    const reviewItems = state.articles.filter(a => a.status === 'review');
    const recent = state.backups.slice(0, 6);
    wrap.innerHTML = `
      ${reviewItems.length ? `
        <div class="side-activity-card">
          <strong>${reviewItems.length} ${reviewItems.length === 1 ? 'articol' : 'articole'} în Review</strong>
          <button class="btn-secondary btn-sm btn-full" id="sideJumpReviewBtn" type="button" style="margin-top:6px;">Deschide Review</button>
        </div>` : ''}
      ${scheduled.length ? `
        <div class="group-label" style="margin-top:10px;">Programate (${scheduled.length})</div>
        ${scheduled.map(a => `
          <div class="side-activity-row">
            <strong>${esc(a.title)}</strong>
            <span class="muted small">${esc(a.area)} · ${esc(a.scheduledAt.replace('T', ' '))}</span>
          </div>
        `).join('')}
      ` : ''}
      <div class="group-label" style="margin-top:10px;">Ultimele modificări</div>
      ${recent.map(b => `
        <div class="side-activity-row">
          <strong>${esc(b.target)}</strong>
          <span class="muted small">${esc(b.at)} · ${esc(b.by)}</span>
        </div>
      `).join('') || '<p class="muted small">Nicio activitate recentă.</p>'}
    `;
    wrap.querySelector('#sideJumpReviewBtn')?.addEventListener('click', () => switchTab('review'));
  }

  document.getElementById('folderSearchInput').addEventListener('input', renderFoldersSidebar);

  // ---------------- CMS MAIN ROUTER ----------------
  function renderCmsMain() {
    const container = document.getElementById('cmsMainContent');
    const filesPanel = document.getElementById('cmsFilesPanel');
    editorCtx.state = state;

    if (activeCollection === 'files') {
      container?.classList.add('is-hidden');
      filesPanel?.classList.remove('is-hidden');
      renderFiles();
      return;
    }
    filesPanel?.classList.add('is-hidden');
    container?.classList.remove('is-hidden');

    if (window.ELSA_EDITORS[activeCollection]) {
      window.ELSA_EDITORS[activeCollection](container, editorCtx);
      return;
    }

    if (activeCollection === 'dashboard') {
      const p = getActiveProfile();
      const area = getActiveAreaInfo();
      const allowedArt = getAllowedArticleAreas();
      const isAllArt = allowedArt === '*';
      const scopedArticles = state.articles.filter(a => isAllArt || (Array.isArray(allowedArt) && allowedArt.includes(a.area)));
      const reviewCount = scopedArticles.filter(a => a.status === 'review').length;
      const liveCount = scopedArticles.filter(a => a.status === 'live').length;
      const workItems = scopedArticles.filter(a => a.status !== 'live').slice(0, 4);

      const scopedPages = state.pages.filter(pg => canAccessPage(pg));
      const isAllPages = getAllowedPageAreas() === '*';
      const draftPages = scopedPages.filter(pg => pg.status === 'draft' && pg.builderDraft);

      const allowedDocs = getAllowedDocAreas();
      const isAllDocs = allowedDocs === '*';
      const scopedDocs = state.documents.filter(d => isAllDocs || (Array.isArray(allowedDocs) && allowedDocs.includes(d.area)));

      container.innerHTML = `
        <div class="cms-header-row" style="margin-bottom:14px;">
          <div>
            <h1>Dashboard</h1>
            <p class="muted small">${esc(area.label)} · Apasă <kbd>Ctrl K</kbd> pentru căutare instant.</p>
          </div>
        </div>

        <div class="stats-strip">
          ${p.canWriteArticles ? `<div class="stat-tile"><span>${isAllArt ? 'Articole publicate' : `Articole ${esc(area.docCode)}`}</span><strong>${liveCount}</strong></div>` : ''}
          ${p.canAccessReview ? `<div class="stat-tile"><span>În Review</span><strong>${reviewCount}</strong></div>` : ''}
          <div class="stat-tile"><span>${isAllPages ? 'Pagini conectate' : `Pagini ${esc(area.docCode)}`}</span><strong>${scopedPages.length}</strong></div>
          <div class="stat-tile"><span>${isAllDocs ? 'Documente Naționale' : `Documente ${esc(area.docCode)}`}</span><strong>${scopedDocs.length}</strong></div>
        </div>

        ${p.canWriteArticles ? `
          <div class="panel-card" style="margin-bottom:18px;">
            <div class="card-head">
              <h3>Continuă lucrul</h3>
              <button class="btn-secondary btn-sm" id="dashAllArtBtn" type="button">Toate articolele</button>
            </div>
            <div class="activity-list">
              ${draftPages.map(pg => `
                <div class="activity-row">
                  <div style="min-width:0;">
                    <strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pg.title)}</strong>
                    <span class="muted small">Pagină · ${esc(pg.slug || '')}</span>
                  </div>
                  <div class="panel-actions" style="gap:6px;">
                    <span class="status-badge draft">Draft</span>
                    <button class="btn-secondary btn-sm" data-dash-preview-page="${pg.id}" type="button">Preview</button>
                    ${p.canPublish ? `<button class="btn-primary btn-sm" data-dash-pub-page="${pg.id}" type="button">Publică live</button>` : ''}
                  </div>
                </div>
              `).join('')}
              ${workItems.map(a => `
                <div class="activity-row">
                  <div style="min-width:0;">
                    <strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(a.title)}</strong>
                    <span class="muted small">${esc(a.area)} · ${esc(a.author)}</span>
                  </div>
                  <div class="panel-actions">
                    <span class="status-badge ${a.status}">${a.status === 'review' ? 'In Review' : 'Draft'}</span>
                    <button class="btn-secondary btn-sm" data-dash-edit="${a.id}" type="button">Deschide</button>
                  </div>
                </div>
              `).join('') || (!draftPages.length ? '<p class="muted small">Nu ai ciorne în lucru pentru aria ta.</p>' : '')}
            </div>
          </div>` : ''}

        <h2 style="font-size:14.5px;margin-bottom:12px;">Module disponibile pentru contul tău</h2>
        <div class="cms-cards-grid">
          ${[
            { key: 'articles', title: 'Articole Blog', desc: 'Editor vizual, Hero pe arie, WebP & Taguri' },
            { key: 'projects', title: 'Project Cards', desc: 'Carduri cu imagini atașate automat pe articole' },
            { key: 'partners', title: 'Sigle Parteneri', desc: 'Logo-uri parteneri (WebP/SVG) pentru bandă Partnerships' },
            { key: 'board', title: 'National Board (BN)', desc: 'Portrete, roluri, emailuri și LinkedIn' },
            { key: 'team', title: 'National Team', desc: 'Directori și asistenți pe departamente' },
            { key: 'former-board', title: 'Former Board History', desc: 'Arhiva mandatelor anterioare BN' },
            { key: 'local-groups', title: 'Local Groups', desc: 'Harta filialelor și URL-urile grupurilor locale' },
            { key: 'documents', title: 'National Documents', desc: 'Statute, regulamente și ghiduri PDF' },
            { key: 'header-footer', title: 'Header & Footer', desc: 'Meniu principal, buton CTA și coloane footer' },
            { key: 'contact', title: 'Contact & FAQ', desc: 'Rutare emailuri și întrebări frecvente' },
            { key: 'about', title: 'About Us', desc: 'Misiune, valori și citat ELSA' },
            { key: 'legal', title: 'Legal & Politici', desc: 'GDPR și termeni cu cuprins automat' },
            { key: 'branding', title: 'Branding & Proiecte', desc: 'Palete culori JSON și sigle proiecte' }
          ].filter(m => canAccessCollection(m.key)).map(m => `
            <button class="collection-card" data-open-col="${m.key}" type="button"><h3>${m.title}</h3><p>${m.desc}</p></button>
          `).join('')}
        </div>
      `;
      container.querySelector('#dashNewArticle')?.addEventListener('click', () => {
        editingArticleId = 'NEW';
        switchTab('write');
      });
      container.querySelector('#dashAllArtBtn')?.addEventListener('click', () => jumpToCollection('articles'));
      container.querySelectorAll('[data-dash-edit]').forEach(b => b.addEventListener('click', () => {
        editingArticleId = b.dataset.dashEdit;
        switchTab('write');
      }));
      container.querySelectorAll('[data-dash-preview-page]').forEach(b => b.addEventListener('click', () => {
        const pg = state.pages.find(x => x.id === b.dataset.dashPreviewPage);
        if (!pg || !pg.builderDraft) return;
        pageBuilderDraft = JSON.parse(JSON.stringify(pg.builderDraft));
        pageBuilderDraft._pageId = pg.id;
        switchTab('browser');
        openPageBuilderPreview();
      }));
      container.querySelectorAll('[data-dash-pub-page]').forEach(b => b.addEventListener('click', () => {
        const pg = state.pages.find(x => x.id === b.dataset.dashPubPage);
        publishDraftPageLive(pg, () => renderCmsMain());
      }));
      container.querySelectorAll('[data-open-col]').forEach(b => b.addEventListener('click', () => jumpToCollection(b.dataset.openCol)));
      return;
    }

    if (activeCollection === 'calendar') {
      renderEditorialCalendar(container);
      return;
    }
    if (activeCollection === 'articles') {
      renderArticlesList(container, activeFolderFilter);
      return;
    }
    if (activeCollection === 'article-editor') {
      renderArticleEditor(container);
      return;
    }
    if (activeCollection === 'pages') {
      renderPagesList(container);
      return;
    }
  }

  function renderArticlesList(container, folderFilter = null) {
    const canWrite = !!getActiveProfile().canWriteArticles;
    const allowedAreas = getAllowedArticleAreas();
    const defaultAreaFilter = (!folderFilter && Array.isArray(allowedAreas) && allowedAreas.length === 1) ? allowedAreas[0] : '';
    const headingTitle = folderFilter ? folderFilter.label : 'Articole Blog';
    const headingSub = folderFilter
      ? 'Toate articolele pot fi vizualizate; poți edita articolele aferente ariei tale.'
      : 'Caută, filtrează și alege articolul <strong>Hero</strong> pentru aria ta.';

    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>${esc(headingTitle)}</h1>
          <p class="muted small">${headingSub}</p>
        </div>
        ${canWrite ? '<button class="btn-primary" id="btnNewArticle" type="button">+ Articol nou</button>' : '<span class="badge-soft">Mod citire &amp; căutare</span>'}
      </div>
      <div class="filter-bar">
        <input id="artSearchIn" type="search" placeholder="Caută după titlu, autor sau tag..." aria-label="Caută articole" />
        <select id="artAreaFilter" aria-label="Filtrează după arie">
          <option value="">Toate ariile</option>
          ${window.ELSA_AREAS.map(a => `<option value="${a.code}" ${defaultAreaFilter === a.code ? 'selected' : ''}>${a.code} · ${a.name}</option>`).join('')}
        </select>
        <select id="artStatusFilter" aria-label="Filtrează după status">
          <option value="">Toate statusurile</option>
          <option value="live">Live</option>
          <option value="review">In Review</option>
          <option value="draft">Draft</option>
        </select>
      </div>
      <div class="table-scroll-wrap">
      <table class="list-table">
        <thead><tr><th>Titlu</th><th>Arie &amp; Proiect</th><th>Autor</th><th>Taguri</th><th>Status</th><th></th></tr></thead>
        <tbody id="artTbody"></tbody>
      </table>
      </div>
    `;

    const tbody = container.querySelector('#artTbody');
    const qIn = container.querySelector('#artSearchIn');
    const areaF = container.querySelector('#artAreaFilter');
    const statF = container.querySelector('#artStatusFilter');

    function draw() {
      const q = (qIn.value || '').toLowerCase();
      const ar = areaF.value;
      const st = statF.value;
      const list = state.articles.filter(a => {
        if (folderFilter) {
          if (folderFilter.type === 'year' && getArticleYear(a) !== folderFilter.value) return false;
          if (folderFilter.type === 'pending' && a.status === 'live') return false;
          if (folderFilter.type === 'hero' && !a.isHero) return false;
        }
        return (!ar || a.area === ar) &&
          (!st || a.status === st) &&
          (!q || a.title.toLowerCase().includes(q) || a.author.toLowerCase().includes(q) || (a.tags || []).some(t => t.toLowerCase().includes(q)));
      });
      tbody.innerHTML = list.map(a => {
        const editable = canEditArticle(a);
        return `
        <tr>
          <td>
            <strong>${esc(a.title)}</strong>
            ${a.isHero ? `<span class="pill-hero">HERO ${esc(a.area)}</span>` : ''}
            ${a.isFeatured ? '<span class="pill-feat">Featured</span>' : ''}
          </td>
          <td>${esc(a.area)}<br/><span class="muted small">${esc(a.project || '—')}</span></td>
          <td>${esc(a.author)}</td>
          <td>${(a.tags || []).slice(0, 3).map(t => `<span class="badge-soft">#${esc(t)}</span>`).join(' ')}</td>
          <td><span class="status-badge ${a.status}">${a.status === 'live' ? 'Live' : a.status === 'review' ? 'In Review' : 'Draft'}</span></td>
          <td>
            <div class="panel-actions" style="justify-content:flex-end;">
              ${editable ? `
                <button class="btn-secondary btn-sm" data-edit-art="${a.id}" type="button">Editează</button>
                <button class="btn-secondary btn-sm" data-dup-art="${a.id}" type="button" title="Duplică articolul">Duplică</button>
                <button class="btn-danger btn-sm" data-del-art="${a.id}" type="button" aria-label="Șterge ${esc(a.title)}">Șterge</button>
              ` : (a.url ? `<a class="btn-secondary btn-sm" href="${esc(a.url)}" target="_blank" rel="noopener">Citește ↗</a>` : '<span class="badge-soft">Doar citire</span>')}
            </div>
          </td>
        </tr>`;
      }).join('') || '<tr><td colspan="6" class="muted">Niciun articol găsit.</td></tr>';

      tbody.querySelectorAll('[data-edit-art]').forEach(b => b.addEventListener('click', () => {
        editingArticleId = b.dataset.editArt;
        prefillScheduleDate = '';
        switchTab('write');
      }));
      tbody.querySelectorAll('[data-dup-art]').forEach(b => b.addEventListener('click', () => {
        const src = state.articles.find(x => x.id === b.dataset.dupArt);
        if (!src) return;
        const copy = JSON.parse(JSON.stringify(src));
        copy.id = 'art-' + Date.now();
        delete copy.remoteId;
        copy.title = `${src.title} (Copie)`;
        copy.status = 'draft';
        copy.isHero = false;
        copy.updatedAt = nowStamp();
        state.articles.unshift(copy);
        persist();
        draw();
        toast('Articol duplicat ca Draft!', 'success');
      }));
      tbody.querySelectorAll('[data-del-art]').forEach(b => b.addEventListener('click', () => {
        const target = state.articles.find(x => x.id === b.dataset.delArt);
        if (!target) return;
        addBackup(`Ștergere articol: ${target.title}`);
        state.articles = state.articles.filter(x => x.id !== target.id);
        persist();
        draw();
        toast('Articol eliminat (poți restaura din Backup-uri).');
      }));
    }

    qIn.addEventListener('input', draw);
    areaF.addEventListener('change', draw);
    statF.addEventListener('change', draw);
    draw();

    container.querySelector('#btnNewArticle')?.addEventListener('click', () => {
      editingArticleId = 'NEW';
      switchTab('write');
    });
  }

  let activePageCat = 'all';
  function classifyPageCategory(p) {
    if (p.pageCategory) return p.pageCategory;
    const s = (p.slug || '').toLowerCase();
    const areaSlugs = window.ELSA_AREAS.map(a => (a.slug || '').toLowerCase());
    if (areaSlugs.some(as => as && s === as)) return 'arii';
    if (p.builderDraft || s.includes('campani') || s.includes('human-rights')) return 'campanii';
    if (s.includes('moot') || s.includes('law-review') || s.includes('law-school') || s.includes('traineeship') || s.includes('delegation') || s.includes('research-group') || s.includes('project')) return 'proiecte';
    return 'sistem';
  }

  function isProtectedPage(p) {
    return !p.editorKey && !p.builderDraft;
  }

  function renderPagesList(container) {
    const canPub = canPublish();
    const cats = [
      { key: 'all', label: 'Toate' },
      { key: 'arii', label: 'Arii' },
      { key: 'proiecte', label: 'Proiecte' },
      { key: 'campanii', label: 'Campanii' },
      { key: 'sistem', label: 'Sistem' },
      { key: 'protejate', label: 'Protejate' }
    ];
    const visiblePages = state.pages.filter(p => canAccessPage(p));
    const filtered = activePageCat === 'all'
      ? visiblePages
      : activePageCat === 'protejate'
        ? visiblePages.filter(isProtectedPage)
        : visiblePages.filter(p => classifyPageCategory(p) === activePageCat);
    const isScopedPages = getAllowedPageAreas() !== '*';

    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>Pagini Statice</h1>
          <p class="muted small">${isScopedPages ? `Vezi și editezi strict paginile și campaniile asociate ariei ${esc(getAllowedPageAreas().join(', '))}.` : 'Paginile sunt grupate pe Arii, Proiecte, Campanii, Sistem și Protejate ca Dashboard-ul să rămână curat.'}</p>
        </div>
        <button class="btn-primary" id="btnAddPage" type="button">+ Pagină nouă</button>
      </div>
      <div class="page-cat-tabs" role="tablist">
        ${cats.map(c => {
          const cnt = c.key === 'all'
            ? visiblePages.length
            : c.key === 'protejate'
              ? visiblePages.filter(isProtectedPage).length
              : visiblePages.filter(p => classifyPageCategory(p) === c.key).length;
          return `<button class="route-pill ${activePageCat === c.key ? 'is-active' : ''}" data-pg-cat="${c.key}" type="button">${c.label} (${cnt})</button>`;
        }).join('')}
      </div>
      <div class="table-scroll-wrap">
      <table class="list-table">
        <thead><tr><th>Titlu</th><th>URL</th><th>Categorie</th><th>Status</th><th></th></tr></thead>
        <tbody>
          ${filtered.map(p => {
            const prot = isProtectedPage(p);
            const canModifyCampaign = !!p.builderDraft && canAccessPage(p);
            return `
            <tr>
              <td><strong>${esc(p.title)}</strong></td>
              <td><code>${esc(p.slug || '—')}</code></td>
              <td><span class="badge-soft">${prot ? 'protejat' : esc(classifyPageCategory(p))}</span></td>
              <td><span class="status-badge ${p.status}">${esc(p.status)}</span></td>
              <td style="text-align:right;">
                <div class="panel-actions" style="justify-content:flex-end;gap:6px;flex-wrap:wrap;">
                  ${canModifyCampaign ? `<button class="btn-secondary btn-sm" data-pg-preview="${p.id}" type="button">Editează</button>` : ''}
                  ${canModifyCampaign && p.status === 'draft' && canPub ? `<button class="btn-primary btn-sm" data-pg-publish="${p.id}" type="button">Publică live</button>` : ''}
                  ${canModifyCampaign ? `<button class="btn-danger btn-sm" data-pg-delete="${p.id}" type="button">Șterge</button>` : ''}
                  ${p.editorKey ? `<button class="btn-secondary btn-sm" data-open-editor="${p.editorKey}" type="button">Deschide editor</button>` : ''}
                  ${prot ? `<button class="btn-secondary btn-sm" data-pg-view="${p.id}" type="button">Vezi (read-only)</button>` : ''}
                </div>
              </td>
            </tr>`;
          }).join('') || '<tr><td colspan="5" class="muted">Nicio pagină în această categorie.</td></tr>'}
        </tbody>
      </table>
      </div>
    `;
    container.querySelectorAll('[data-pg-cat]').forEach(b => b.addEventListener('click', () => {
      activePageCat = b.dataset.pgCat;
      renderPagesList(container);
    }));
    container.querySelectorAll('[data-open-editor]').forEach(b => b.addEventListener('click', () => jumpToCollection(b.dataset.openEditor)));
    container.querySelectorAll('[data-pg-preview]').forEach(b => b.addEventListener('click', () => {
      const pg = state.pages.find(x => x.id === b.dataset.pgPreview);
      if (!pg || !pg.builderDraft) return;
      pageBuilderDraft = JSON.parse(JSON.stringify(pg.builderDraft));
      pageBuilderDraft._pageId = pg.id;
      switchTab('browser');
      openPageBuilderPreview();
    }));
    container.querySelectorAll('[data-pg-publish]').forEach(b => b.addEventListener('click', () => {
      const pg = state.pages.find(x => x.id === b.dataset.pgPublish);
      publishDraftPageLive(pg, () => renderPagesList(container));
    }));
    container.querySelectorAll('[data-pg-delete]').forEach(b => b.addEventListener('click', () => {
      const pg = state.pages.find(x => x.id === b.dataset.pgDelete);
      if (!pg || !canAccessPage(pg)) return;
      if (!confirm(`Ștergi definitiv pagina „${pg.title}” din consolă?`)) return;
      state.pages = state.pages.filter(x => x.id !== pg.id);
      addBackup(`Șters pagină: ${pg.title}`);
      persist();
      renderPagesList(container);
      toast(`Pagina „${pg.title}” a fost ștearsă.`, 'success');
    }));
    container.querySelectorAll('[data-pg-view]').forEach(b => b.addEventListener('click', () => {
      const pg = state.pages.find(x => x.id === b.dataset.pgView);
      if (!pg) return;
      const modal = document.getElementById('formModal');
      const form = document.getElementById('formModalBody');
      const liveBase = (config.blogUrl || 'https://elsaromania.blogspot.com').replace(/\/$/, '');
      const fullUrl = pg.slug ? (pg.slug.startsWith('http') ? pg.slug : `${liveBase}${pg.slug.startsWith('/') ? '' : '/'}${pg.slug}`) : liveBase;
      document.getElementById('formModalTitle').textContent = `${pg.title} (Protejat · Doar citire)`;
      form.innerHTML = `
        <p class="muted small" style="margin-bottom:10px;">Această pagină este protejată împotriva modificărilor manuale. Poți vizualiza conținutul mai jos fără opțiuni de editare.</p>
        <div class="panel-actions" style="justify-content:space-between;margin-bottom:10px;">
          <code style="font-size:12px;">${esc(pg.slug || '—')}</code>
          <a class="btn-secondary btn-sm" href="${esc(fullUrl)}" target="_blank" rel="noopener">Deschide în tab nou ↗</a>
        </div>
        <iframe src="${esc(fullUrl)}" title="${esc(pg.title)}" style="width:100%;height:52vh;border:1px solid var(--border);border-radius:10px;background:#fff;"></iframe>
        <div class="panel-actions" style="justify-content:flex-end;margin-top:10px;">
          <button class="btn-secondary btn-sm" type="button" data-cancel-form>Închide</button>
        </div>
      `;
      form.querySelector('[data-cancel-form]')?.addEventListener('click', () => modal.classList.add('is-hidden'));
      form.onsubmit = e => { e.preventDefault(); modal.classList.add('is-hidden'); };
      modal.classList.remove('is-hidden');
    }));
    container.querySelector('#btnAddPage').addEventListener('click', () => {
      pageBuilderDraft = null;
      switchTab('browser');
      openPageBuilderPreview();
    });
  }

  // ---------------- ARTICLE EDITOR / WRITER STUDIO (RICH TOOLBAR + GRAMMAR CHECK + LIVE PREVIEW) ----------------
  function renderArticleEditor(container, standalone = false) {
    const isNew = editingArticleId === 'NEW';
    const existing = isNew ? null : state.articles.find(a => a.id === editingArticleId);
    const allowedAreas = getAllowedArticleAreas();
    const writerAreas = allowedAreas === '*'
      ? window.ELSA_AREAS
      : window.ELSA_AREAS.filter(a => Array.isArray(allowedAreas) && allowedAreas.includes(a.code));
    const defaultArea = getActiveProfile().defaultArea || (writerAreas[0]?.code) || 'AA';
    const art = existing
      ? JSON.parse(JSON.stringify(existing))
      : {
          id: 'art-' + Date.now(),
          title: '',
          author: getActiveUser().name,
          area: defaultArea,
          project: '',
          tags: [],
          isHero: false,
          isFeatured: false,
          status: 'draft',
          coverUrl: '',
          body: '',
          scheduledAt: prefillScheduleDate || '',
          updatedAt: nowStamp(),
          comments: []
        };

    const currentAreaHero = () => state.articles.find(a => a.isHero && a.area === art.area && a.id !== art.id);

    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;flex-wrap:wrap;">
            <button class="btn-secondary btn-sm" id="backToArticlesBtn" type="button">← Lista articole</button>
            ${standalone ? '<button class="btn-secondary btn-sm" id="resetNewArtBtn" type="button">+ Articol gol</button>' : ''}
          </div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <h1>${isNew ? 'Articol nou' : 'Editează articolul'}</h1>
            <span class="autosave-pill" id="autosavePill">● Autosave activ</span>
          </div>
        </div>
        <div class="head-actions">
          <button class="btn-secondary" id="saveDraftBtn" type="button">Salvează Draft</button>
          <button class="btn-secondary" id="sendToReviewBtn" type="button">Trimite la Review</button>
          <button class="btn-primary" id="publishArticleBtn" type="button" ${canPublish() ? '' : 'disabled title="Contul tău trimite articolele la Review pentru publicare"'}>Publish</button>
        </div>
      </div>

      <div class="editor-layout">
        <div class="editor-card">
          <label class="field">
            <span>Titlu articol</span>
            <input type="text" id="edTitle" value="${esc(art.title)}" placeholder="Ex: Cum funcționează regulamentul AI Act în România" />
          </label>
          <div class="form-grid-2">
            <label class="field">
              <span>Autor</span>
              <input type="text" id="edAuthor" value="${esc(art.author)}" />
            </label>
            <label class="field">
              <span>Imagine Hero (conversie WebP automată)</span>
              <div class="input-with-upload">
                <input type="url" id="edCover" value="${esc(art.coverUrl)}" placeholder="https://..." />
                <label class="btn-secondary btn-sm file-upload-label">↑ WebP<input type="file" id="edCoverUpload" accept="image/*" hidden /></label>
              </div>
            </label>
          </div>

          <div class="field">
            <span style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span>Conținut articol</span>
              <div class="panel-actions">
                <select id="grammarLangSel" aria-label="Limbă verificare gramaticală" style="background:var(--bg-input);border:1px solid var(--border-strong);border-radius:5px;padding:3px 7px;font-size:11.5px;">
                  <option value="ro">Română</option>
                  <option value="en-US">English</option>
                </select>
                <button class="btn-secondary btn-sm" id="runGrammarCheckBtn" type="button">✓ Verifică gramatica</button>
                <button class="btn-secondary btn-sm" id="toggleArticlePreviewBtn" type="button">Preview articol</button>
              </div>
            </span>
            <div class="rich-toolbar" role="toolbar" aria-label="Formatare text">
              <button class="rt-btn" data-fmt="bold" type="button" title="Bold"><strong>B</strong></button>
              <button class="rt-btn" data-fmt="italic" type="button" title="Italic"><em>I</em></button>
              <button class="rt-btn" data-fmt="h2" type="button" title="Titlu secțiune">H2</button>
              <button class="rt-btn" data-fmt="h3" type="button" title="Subtitlu">H3</button>
              <button class="rt-btn" data-fmt="list" type="button" title="Listă cu buline">• Listă</button>
              <button class="rt-btn" data-fmt="ol" type="button" title="Listă numerotată">1. Listă</button>
              <button class="rt-btn" data-fmt="quote" type="button" title="Citat">“ Citat</button>
              <button class="rt-btn" data-fmt="link" type="button" title="Inserează link">🔗 Link</button>
              <button class="rt-btn" data-fmt="hr" type="button" title="Linie separatoare">—</button>
              <span class="rt-sep" aria-hidden="true"></span>
              <label class="rt-btn file-upload-label" title="Încarcă și inserează imagine WebP">+ Imagine WebP<input type="file" id="edInlineImgUpload" accept="image/*" hidden /></label>
            </div>
            <textarea id="edBody" style="min-height:300px;" placeholder="Scrie sau lipește aici conținutul articolului...">${esc(art.body)}</textarea>
            <div class="article-live-paper is-hidden" id="edLivePaper"></div>
          </div>

          <div class="grammar-panel is-hidden" id="grammarPanel"></div>
        </div>

        <aside class="editor-card">
          <label class="field">
            <span>Arie de activitate</span>
            <select id="edArea" ${writerAreas.length === 1 ? 'disabled' : ''}>
              ${(writerAreas.length ? writerAreas : window.ELSA_AREAS).map(a => `<option value="${a.code}" ${art.area === a.code ? 'selected' : ''}>${a.code} · ${a.name}</option>`).join('')}
            </select>
          </label>

          <label class="field">
            <span>Proiect asociat (Project Card)</span>
            <select id="edProject">
              <option value="">Fără proiect</option>
              ${state.projects.map(p => `<option value="${esc(p.label)}" ${art.project === p.label ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}
            </select>
          </label>
          <div id="edProjectCardPreview" class="is-hidden"></div>

          <div class="toggle-row">
            <div><strong>Hero pentru această arie</strong><small>Primul articol afișat sus pe pagina ariei</small></div>
            <input type="checkbox" id="edIsHero" ${art.isHero ? 'checked' : ''} aria-label="Hero pentru această arie" />
          </div>
          <div class="hero-warning is-hidden" id="heroConflictWarning" role="alert"></div>

          <div class="toggle-row">
            <div><strong>Featured pe Blog Home</strong><small>Apare în caruselul principal din Blog</small></div>
            <input type="checkbox" id="edIsFeatured" ${art.isFeatured ? 'checked' : ''} aria-label="Featured pe Blog Home" />
          </div>

          <div class="field tag-input-wrap">
            <span>Taguri (autocomplete + contor utilizări)</span>
            <div class="tags-selected" id="selectedTagsWrap"></div>
            <input type="text" id="tagAutoInput" placeholder="Scrie un tag (ex: GDPR) + Enter" autocomplete="off" />
            <div class="tag-suggestions is-hidden" id="tagSuggestionsBox"></div>
          </div>

          <label class="field">
            <span>Programare publicare (opțional)</span>
            <input type="datetime-local" id="edScheduledAt" value="${esc(art.scheduledAt || '')}" style="background:var(--bg-input);border:1px solid var(--border-strong);border-radius:7px;padding:7px 10px;" />
          </label>

          <div class="checklist-card" id="prePublishChecklist"></div>

          <div class="serp-preview" id="serpPreviewBox">
            <div class="serp-url">elsaromania.blogspot.com › articol</div>
            <div class="serp-title" id="serpTitle">${esc(art.title || 'Titlul articolului tău')}</div>
            <div class="serp-desc" id="serpDesc">Previzualizare în căutările Google și share pe rețele sociale.</div>
          </div>

          <div class="muted small" style="border-top:1px solid var(--border);padding-top:10px;">
            Etichete Blogger: <code id="bloggerLabelsPreview"></code>
          </div>
        </aside>
      </div>
    `;

    const bodyEl = container.querySelector('#edBody');
    const selTagsWrap = container.querySelector('#selectedTagsWrap');
    const tagInput = container.querySelector('#tagAutoInput');
    const suggBox = container.querySelector('#tagSuggestionsBox');
    const labelsPrev = container.querySelector('#bloggerLabelsPreview');
    const heroToggle = container.querySelector('#edIsHero');
    const heroWarn = container.querySelector('#heroConflictWarning');
    const areaSel = container.querySelector('#edArea');
    const projSel = container.querySelector('#edProject');
    const featToggle = container.querySelector('#edIsFeatured');
    const projPrev = container.querySelector('#edProjectCardPreview');

    // Rich toolbar helpers
    container.querySelectorAll('[data-fmt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const start = bodyEl.selectionStart;
        const end = bodyEl.selectionEnd;
        const sel = bodyEl.value.slice(start, end) || 'text';
        const mode = btn.dataset.fmt;
        if (mode === 'link') {
          openFormModal('Inserează link', [
            { name: 'label', label: 'Text afișat', required: true, value: sel },
            { name: 'url', label: 'Adresă URL', type: 'url', required: true, placeholder: 'https://...' }
          ], vals => {
            bodyEl.setRangeText(`[${vals.label}](${vals.url})`, start, end, 'end');
            bodyEl.focus();
            scheduleAutosave();
          });
          return;
        }
        let rep = sel;
        if (mode === 'bold') rep = `**${sel}**`;
        if (mode === 'italic') rep = `*${sel}*`;
        if (mode === 'h2') rep = `\n\n## ${sel}\n\n`;
        if (mode === 'h3') rep = `\n\n### ${sel}\n\n`;
        if (mode === 'list') rep = `\n\n- ${sel}\n- element 2\n\n`;
        if (mode === 'ol') rep = `\n\n1. ${sel}\n2. element 2\n\n`;
        if (mode === 'quote') rep = `\n\n> ${sel}\n\n`;
        if (mode === 'hr') rep = `\n\n---\n\n`;
        bodyEl.setRangeText(rep, start, end, 'end');
        bodyEl.focus();
        scheduleAutosave();
      });
    });

    // Toggle Live Paper Preview
    const paperEl = container.querySelector('#edLivePaper');
    const prevToggleBtn = container.querySelector('#toggleArticlePreviewBtn');
    if (prevToggleBtn && paperEl) {
      prevToggleBtn.addEventListener('click', () => {
        const showing = !paperEl.classList.contains('is-hidden');
        if (showing) {
          paperEl.classList.add('is-hidden');
          bodyEl.classList.remove('is-hidden');
          prevToggleBtn.textContent = 'Preview articol';
        } else {
          paperEl.innerHTML = api.formatRichTextBlock(bodyEl.value) || '<p style="color:#64748b;">Scrie conținut pentru a vedea previzualizarea.</p>';
          bodyEl.classList.add('is-hidden');
          paperEl.classList.remove('is-hidden');
          prevToggleBtn.textContent = 'Înapoi la editare';
        }
      });
    }

    // Grammar Check (LanguageTool RO/EN + 1-click apply)
    const gramBtn = container.querySelector('#runGrammarCheckBtn');
    const gramPanel = container.querySelector('#grammarPanel');
    if (gramBtn && gramPanel) {
      gramBtn.addEventListener('click', async () => {
        const lang = container.querySelector('#grammarLangSel')?.value || 'ro';
        const txt = bodyEl.value;
        if (!txt.trim()) return toast('Scrie mai întâi textul articolului.', 'warn');
        gramBtn.disabled = true;
        gramBtn.textContent = 'Se verifică...';
        try {
          const issues = await api.checkGrammar(txt, lang);
          gramPanel.classList.remove('is-hidden');
          if (!issues.length) {
            gramPanel.innerHTML = '<div class="card-head"><strong>✓ Nicio greșeală gramaticală detectată!</strong><button class="btn-secondary btn-sm" id="closeGramBtn" type="button">Închide</button></div>';
          } else {
            gramPanel.innerHTML = `
              <div class="card-head">
                <strong>Verificare gramaticală (${issues.length} ${issues.length === 1 ? 'sugestie' : 'sugestii'})</strong>
                <button class="btn-secondary btn-sm" id="closeGramBtn" type="button">Închide</button>
              </div>
              ${issues.slice(0, 12).map((iss, idx) => `
                <div class="grammar-item">
                  <div class="small"><strong>${esc(iss.shortMessage)}:</strong> ${esc(iss.message)} (<code>${esc(iss.badText)}</code>)</div>
                  <div class="grammar-chips">
                    ${iss.replacements.map(rep => `<button class="grammar-fix-btn" data-g-idx="${idx}" data-g-rep="${api.escapeAttr(rep)}" type="button">Înlocuiește cu „${esc(rep)}”</button>`).join('') || '<span class="muted small">Corectează manual în text.</span>'}
                  </div>
                </div>
              `).join('')}
            `;
            gramPanel.querySelectorAll('[data-g-rep]').forEach(b => {
              b.addEventListener('click', () => {
                const iss = issues[Number(b.dataset.gIdx)];
                if (!iss) return;
                const val = bodyEl.value;
                const foundPos = val.indexOf(iss.badText, Math.max(0, iss.offset - 15));
                if (foundPos !== -1) {
                  bodyEl.value = val.slice(0, foundPos) + b.dataset.gRep + val.slice(foundPos + iss.badText.length);
                  b.closest('.grammar-item')?.remove();
                  updateMetaPreview();
                  scheduleAutosave();
                  toast(`Înlocuit „${iss.badText}” → „${b.dataset.gRep}”`, 'success');
                }
              });
            });
          }
          gramPanel.querySelector('#closeGramBtn')?.addEventListener('click', () => gramPanel.classList.add('is-hidden'));
        } catch (err) {
          toast(err.message, 'warn');
        } finally {
          gramBtn.disabled = false;
          gramBtn.textContent = '✓ Verifică gramatica';
        }
      });
    }

    container.querySelector('#resetNewArtBtn')?.addEventListener('click', () => {
      editingArticleId = 'NEW';
      renderArticleEditor(container, standalone);
    });

    function updateMetaPreview() {
      art.area = areaSel.value;
      art.project = projSel.value;
      art.isHero = heroToggle.checked;
      art.isFeatured = featToggle.checked;
      labelsPrev.textContent = api.compileArticleLabels(art).join(', ') || '—';

      const matched = state.projects.find(p => p.label === art.project);
      if (matched) {
        projPrev.classList.remove('is-hidden');
        projPrev.innerHTML = `
          <div class="muted small" style="margin-bottom:5px;">Card atașat automat:</div>
          <div class="pc-preview-frame">
            ${matched.imgUrl ? `<img src="${esc(matched.imgUrl)}" alt="${esc(matched.label)}" />` : ''}
            <span class="pc-preview-btn" style="background:${esc(matched.btnBg)};color:${esc(matched.btnColor)};">${esc(matched.btnText)}</span>
          </div>`;
      } else {
        projPrev.classList.add('is-hidden');
        projPrev.innerHTML = '';
      }

      const conflict = currentAreaHero();
      if (art.isHero && conflict) {
        heroWarn.classList.remove('is-hidden');
        heroWarn.textContent = `„${conflict.title.slice(0, 42)}…” este acum Hero pe ${art.area}. Va fi înlocuit automat la salvare.`;
      } else {
        heroWarn.classList.add('is-hidden');
      }

      // Live Pre-Publish Checklist + Reading Time + Google SERP preview
      const curTitle = container.querySelector('#edTitle').value.trim();
      const curCover = container.querySelector('#edCover').value.trim();
      const curBody = bodyEl.value.trim();
      const words = curBody ? curBody.split(/\s+/).filter(Boolean).length : 0;
      const mins = Math.max(1, Math.ceil(words / 200));

      const checks = [
        { ok: curTitle.length >= 15 && curTitle.length <= 85, label: `Titlu optim (${curTitle.length}/85 car.)` },
        { ok: !!curCover, label: 'Imagine Hero setată (WebP)' },
        { ok: words >= 40, label: `Conținut (${words} cuvinte · ~${mins} min)` },
        { ok: art.tags.length > 0, label: `Taguri adăugate (${art.tags.length})` }
      ];
      const score = checks.filter(c => c.ok).length;
      const chkEl = container.querySelector('#prePublishChecklist');
      if (chkEl) {
        chkEl.innerHTML = `
          <div class="checklist-head"><span>Checklist calitate</span><span class="badge-soft">${score}/${checks.length}</span></div>
          ${checks.map(c => `<div class="chk-row ${c.ok ? 'is-ok' : ''}"><span class="chk-dot ${c.ok ? 'ok' : 'miss'}">${c.ok ? '✓' : '!'}</span><span>${c.label}</span></div>`).join('')}
        `;
      }
      const serpT = container.querySelector('#serpTitle');
      const serpD = container.querySelector('#serpDesc');
      if (serpT) serpT.textContent = curTitle || 'Titlul articolului tău — ELSA România';
      if (serpD) serpD.textContent = curBody ? curBody.replace(/[#*>`]/g, '').slice(0, 145) + (curBody.length > 145 ? '…' : '') : 'Scrie conținutul articolului pentru a previzualiza descrierea în Google.';
    }

    function scheduleAutosave() {
      const pill = container.querySelector('#autosavePill');
      if (pill) { pill.classList.remove('is-saved'); pill.textContent = '● Se salvează...'; }
      clearTimeout(autosaveTimer);
      autosaveTimer = setTimeout(() => {
        const curTitle = container.querySelector('#edTitle')?.value.trim();
        if (!curTitle) return;
        art.title = curTitle;
        art.author = container.querySelector('#edAuthor').value.trim() || getActiveUser().name;
        art.coverUrl = container.querySelector('#edCover').value.trim();
        art.body = bodyEl.value;
        art.scheduledAt = container.querySelector('#edScheduledAt')?.value || '';
        art.updatedAt = nowStamp();
        const idx = state.articles.findIndex(a => a.id === art.id);
        if (idx >= 0) state.articles[idx] = art;
        else state.articles.unshift(art);
        editingArticleId = art.id;
        persist();
        if (pill) { pill.classList.add('is-saved'); pill.textContent = `✓ Salvat automat (${new Date().toTimeString().slice(0, 5)})`; }
      }, 1000);
    }

    ['#edTitle', '#edAuthor', '#edCover', '#edBody', '#edScheduledAt'].forEach(sel => {
      const el = container.querySelector(sel);
      if (el) el.addEventListener('input', () => { updateMetaPreview(); scheduleAutosave(); });
    });

    function renderSelectedTags() {
      selTagsWrap.innerHTML = art.tags.map((t, idx) => `<span class="tag-chip">#${esc(t)} <button type="button" data-rm-tag="${idx}" aria-label="Elimină ${esc(t)}">×</button></span>`).join('');
      selTagsWrap.querySelectorAll('[data-rm-tag]').forEach(btn => btn.addEventListener('click', () => {
        art.tags.splice(Number(btn.dataset.rmTag), 1);
        renderSelectedTags();
        updateMetaPreview();
      }));
    }

    function addTag(raw) {
      const clean = (raw || '').replace(/^#/, '').trim();
      if (!clean) return;
      if (!art.tags.some(t => t.toLowerCase() === clean.toLowerCase())) art.tags.push(clean);
      tagInput.value = '';
      suggBox.classList.add('is-hidden');
      renderSelectedTags();
      updateMetaPreview();
    }

    tagInput.addEventListener('input', () => {
      const q = tagInput.value.replace(/^#/, '').trim().toLowerCase();
      const matches = Object.entries(getTagUsageMap())
        .filter(([tag]) => (!q || tag.toLowerCase().includes(q)) && !art.tags.some(t => t.toLowerCase() === tag.toLowerCase()))
        .sort((a, b) => b[1] - a[1]);

      if (!matches.length) {
        if (q) {
          suggBox.innerHTML = `<button type="button" class="tag-sugg-item" data-pick-tag="${esc(tagInput.value.trim())}"><span>+ Creează <strong>#${esc(tagInput.value.trim())}</strong></span><span class="tag-count">nou</span></button>`;
          suggBox.classList.remove('is-hidden');
          suggBox.querySelector('[data-pick-tag]').addEventListener('click', () => addTag(tagInput.value));
        } else suggBox.classList.add('is-hidden');
        return;
      }

      suggBox.innerHTML = matches.map(([tag, cnt]) => `
        <button type="button" class="tag-sugg-item" data-pick-tag="${esc(tag)}">
          <span>#${esc(tag)}</span>
          <span class="tag-count">${cnt} ${cnt === 1 ? 'utilizare' : 'utilizări'}</span>
        </button>`).join('');
      suggBox.classList.remove('is-hidden');
      suggBox.querySelectorAll('[data-pick-tag]').forEach(b => b.addEventListener('click', () => addTag(b.dataset.pickTag)));
    });
    tagInput.addEventListener('focus', () => tagInput.dispatchEvent(new Event('input')));
    tagInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addTag(tagInput.value); } });

    [areaSel, projSel, heroToggle, featToggle].forEach(el => el.addEventListener('change', updateMetaPreview));
    renderSelectedTags();
    updateMetaPreview();

    // WebP cover upload
    container.querySelector('#edCoverUpload').addEventListener('change', async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        toast(`Se convertește „${f.name}” în WebP...`);
        const up = await api.uploadWebpImage(f, config, { maxWidth: 1600, quality: 0.85 });
        container.querySelector('#edCover').value = up.url;
        state.media.unshift({ id: up.id, name: up.name, folder: 'media', size: up.size, url: up.url });
        persist();
        toast(`Imagine Hero WebP gata (${up.summary})`, 'success');
      } catch (err) { toast(err.message, 'warn'); }
    });

    // WebP inline upload
    container.querySelector('#edInlineImgUpload').addEventListener('change', async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        toast(`Se convertește „${f.name}” în WebP...`);
        const up = await api.uploadWebpImage(f, config, { maxWidth: 1400, quality: 0.84 });
        state.media.unshift({ id: up.id, name: up.name, folder: 'media', size: up.size, url: up.url });
        persist();
        const pos = bodyEl.selectionStart || bodyEl.value.length;
        bodyEl.setRangeText(`\n\n[Imagine: ${up.name}](${up.url})\n\n`, pos, pos, 'end');
        bodyEl.focus();
        toast(`Imagine inserată (${up.summary})`, 'success');
      } catch (err) { toast(err.message, 'warn'); }
    });

    async function commitArticle(newStatus) {
      art.title = container.querySelector('#edTitle').value.trim();
      art.author = container.querySelector('#edAuthor').value.trim() || getActiveUser().name;
      art.coverUrl = container.querySelector('#edCover').value.trim();
      art.body = bodyEl.value;
      art.scheduledAt = container.querySelector('#edScheduledAt')?.value || '';
      art.status = newStatus;
      art.updatedAt = nowStamp();
      if (!art.title) return toast('Introdu un titlu înainte de salvare.', 'warn');

      if (art.isHero) {
        state.articles.forEach(o => { if (o.id !== art.id && o.area === art.area && o.isHero) o.isHero = false; });
      }
      addBackup(`Articol: ${art.title}`);
      const idx = state.articles.findIndex(a => a.id === art.id);
      if (idx >= 0) state.articles[idx] = art;
      else state.articles.unshift(art);
      persist();

      if (api.accessToken) {
        api.saveBackupToDrive(config, art.title, art).catch(() => {});
        if (newStatus === 'live') {
          try {
            const pushed = await api.pushArticleToBlogger(art, config);
            if (pushed.data?.id) art.remoteId = String(pushed.data.id);
            persist();
            toast('Articol publicat live pe Blogger!', 'success');
          } catch (err) { toast(err.message, 'warn'); }
        } else {
          toast(newStatus === 'review' ? 'Trimis la Review!' : 'Salvat ca Draft!', 'success');
        }
      } else {
        toast(newStatus === 'live' ? 'Publicat (Demo Local)!' : newStatus === 'review' ? 'Trimis la Review!' : 'Salvat ca Draft!', 'success');
      }

      activeCollection = 'articles';
      renderCmsMain();
    }

    container.querySelector('#backToArticlesBtn').addEventListener('click', () => { jumpToCollection('articles'); });
    container.querySelector('#saveDraftBtn').addEventListener('click', () => commitArticle('draft'));
    container.querySelector('#sendToReviewBtn').addEventListener('click', () => commitArticle('review'));
    container.querySelector('#publishArticleBtn').addEventListener('click', () => {
      if (!canPublish()) return toast('Rolul tău actual nu are drept de Publish.', 'warn');
      commitArticle('live');
    });
  }

  // ---------------- FILES (WEBP AUTO-CONVERSION + METADATA) ----------------
  function openMediaMetaModal(mediaItem, titleOverride = 'Metadate imagine') {
    if (!mediaItem) return;
    const modal = document.getElementById('formModal');
    const titleEl = document.getElementById('formModalTitle');
    const form = document.getElementById('formModalBody');

    const folders = Array.from(new Set([...(state.folders || []), mediaItem.folder].filter(Boolean)));
    const curFolder = mediaItem.folder || folders[0] || 'Articole 2026';

    titleEl.textContent = titleOverride;
    form.innerHTML = `
      <label class="field">
        <span>Legendă / Credit foto (se inserează automat în articole)</span>
        <input type="text" id="mmCaption" value="${esc(mediaItem.caption || '')}" placeholder="ex: Foto: Marketing ELSA România" />
      </label>
      <label class="field">
        <span>Text alternativ / Descriere (Alt SEO)</span>
        <input type="text" id="mmAlt" value="${esc(mediaItem.alt || '')}" placeholder="ex: Participanții la finala națională" />
      </label>
      <label class="field">
        <span>Categorie / Folder</span>
        <select id="mmFolderSelect">
          ${folders.map(f => `<option value="${esc(f)}" ${f === curFolder ? 'selected' : ''}>${esc(f)}</option>`).join('')}
          <option value="__NEW__">+ Categorie nouă...</option>
        </select>
      </label>
      <label class="field is-hidden" id="mmNewFolderWrap">
        <span>Nume categorie nouă</span>
        <input type="text" id="mmNewFolderInput" placeholder="ex: Conferințe 2027" />
      </label>
      <div class="panel-actions" style="justify-content:flex-end;margin-top:4px;">
        <button class="btn-secondary btn-sm" type="button" data-cancel-form>Anulează</button>
        <button class="btn-primary btn-sm" type="submit">Salvează</button>
      </div>
    `;

    const sel = form.querySelector('#mmFolderSelect');
    const newWrap = form.querySelector('#mmNewFolderWrap');
    const newInp = form.querySelector('#mmNewFolderInput');
    sel.addEventListener('change', () => {
      const isNew = sel.value === '__NEW__';
      newWrap.classList.toggle('is-hidden', !isNew);
      if (isNew) newInp.focus();
    });
    form.querySelector('[data-cancel-form]').addEventListener('click', () => modal.classList.add('is-hidden'));

    form.onsubmit = e => {
      e.preventDefault();
      mediaItem.caption = form.querySelector('#mmCaption').value.trim();
      mediaItem.alt = form.querySelector('#mmAlt').value.trim();
      if (sel.value === '__NEW__') {
        const added = newInp.value.trim();
        if (added) {
          if (!Array.isArray(state.folders)) state.folders = [];
          if (!state.folders.includes(added)) state.folders.push(added);
          mediaItem.folder = added;
        }
      } else {
        mediaItem.folder = sel.value || mediaItem.folder;
      }
      modal.classList.add('is-hidden');
      persist();
      renderFiles();
      toast('Metadatele imaginii au fost salvate!', 'success');
    };

    modal.classList.remove('is-hidden');
  }

  function renderFiles() {
    document.getElementById('mediaLibraryGrid').innerHTML = state.media.map(m => {
      const metaText = m.caption || m.alt || '';
      return `
      <div class="media-tile">
        <div class="media-tile-img"><img src="${esc(m.url)}" alt="${esc(m.alt || m.name)}" /></div>
        <div class="media-tile-meta">
          <strong title="${esc(m.name)}">${esc(m.name)}</strong>
          <small>${esc(m.folder)} · ${esc(m.size)}</small>
          <div class="media-tile-caption ${metaText ? '' : 'is-empty'}" title="${esc(metaText)}">${metaText ? esc(metaText) : 'Fără metadate'}</div>
          <div class="media-tile-actions">
            <button class="btn-secondary btn-sm" data-copy-url="${esc(m.url)}" type="button">Copiază link</button>
            <button class="btn-secondary btn-sm" data-edit-media="${esc(m.id)}" type="button" title="Editează legendă / alt">Editează</button>
          </div>
        </div>
      </div>`;
    }).join('');

    document.querySelectorAll('[data-copy-url]').forEach(b => b.addEventListener('click', () => {
      navigator.clipboard?.writeText(b.dataset.copyUrl);
      toast('Link imagine copiat!', 'success');
    }));
    document.querySelectorAll('[data-edit-media]').forEach(b => b.addEventListener('click', () => {
      const item = state.media.find(x => x.id === b.dataset.editMedia);
      openMediaMetaModal(item);
    }));
  }

  document.getElementById('mediaUploadInput').addEventListener('change', async e => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      toast(`Se optimizează „${f.name}”...`);
      const up = await api.uploadWebpImage(f, config, { maxWidth: 1600, quality: 0.84 });
      const newItem = { id: up.id, name: up.name, folder: state.folders[0] || 'media', size: up.size, alt: '', caption: '', url: up.url };
      state.media.unshift(newItem);
      persist();
      renderFiles();
      toast(`Încărcat (${up.summary})`, 'success');
      openMediaMetaModal(newItem, 'Adaugă metadate pentru imagine');
    } catch (err) { toast(err.message, 'warn'); }
  });

  document.getElementById('cleanImportBtn').addEventListener('click', () => {
    const raw = document.getElementById('docsImportInput').value.trim();
    if (!raw) return toast('Lipește mai întâi textul din Google Docs.', 'warn');
    const box = document.getElementById('importOutputBox');
    box.textContent = api.formatRichTextBlock(raw);
    box.classList.remove('is-hidden');
  });

  document.getElementById('sendImportToArticleBtn').addEventListener('click', () => {
    const raw = document.getElementById('docsImportInput').value.trim();
    if (!raw) return toast('Lipește mai întâi textul din Google Docs.', 'warn');
    const lines = raw.split('\n').filter(Boolean);
    const newArt = {
      id: 'art-' + Date.now(),
      title: lines[0]?.slice(0, 90) || 'Articol importat',
      author: getActiveUser().name,
      area: 'AA',
      project: '',
      tags: [],
      isHero: false,
      isFeatured: false,
      status: 'draft',
      coverUrl: '',
      body: lines.slice(1).join('\n\n') || raw,
      updatedAt: nowStamp(),
      comments: []
    };
    state.articles.unshift(newArt);
    editingArticleId = newArt.id;
    activeCollection = 'article-editor';
    persist();
    switchTab('cms');
    toast('Draft articol creat din Google Docs!', 'success');
  });

  document.getElementById('copyCodeBtn')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(document.getElementById('advancedCodePreview')?.textContent || '');
    toast('Cod copiat!', 'success');
  });

  // ---------------- REVIEW ----------------
  function renderReview() {
    const queue = state.articles.filter(a => a.status === 'review' || a.status === 'draft');
    const listEl = document.getElementById('reviewQueueList');
    const ws = document.getElementById('reviewWorkspace');

    listEl.innerHTML = queue.map(a => `
      <button class="review-item-card ${a.id === selectedReviewId ? 'is-active' : ''}" data-rev-id="${a.id}" type="button">
        <h4>${esc(a.title)}</h4>
        <div class="muted small">${esc(a.author)} · <span class="status-badge ${a.status}">${esc(a.status)}</span></div>
      </button>
    `).join('') || '<p class="muted small">Toate articolele sunt publicate.</p>';

    listEl.querySelectorAll('[data-rev-id]').forEach(b => b.addEventListener('click', () => { selectedReviewId = b.dataset.revId; renderReview(); }));

    const art = queue.find(a => a.id === selectedReviewId) || queue[0];
    if (!art) {
      ws.innerHTML = '<div class="panel-card" style="grid-column:1/-1;text-align:center;padding:36px;"><h3>Coada de review este goală.</h3><p class="muted small">Articolele trimise spre aprobare vor apărea aici.</p></div>';
      return;
    }
    selectedReviewId = art.id;

    ws.innerHTML = `
      <div class="review-article-preview">
        <div style="margin-bottom:8px;">
          <span class="elsa-sim-badge">${esc(art.area)}</span>
          ${art.project ? `<span class="elsa-sim-badge">${esc(art.project)}</span>` : ''}
          ${art.isHero ? `<span class="elsa-sim-badge hero">HERO ${esc(art.area)}</span>` : ''}
        </div>
        <h1>${esc(art.title)}</h1>
        <div class="review-article-meta">By <strong>${esc(art.author)}</strong> · Actualizat ${esc(art.updatedAt)}</div>
        <div style="line-height:1.72;font-size:15px;">${api.formatRichTextBlock(art.body)}</div>
      </div>

      <aside class="panel-card">
        <div class="card-head"><h3>Comentarii</h3><span class="badge-soft">${(art.comments || []).length}</span></div>
        <div class="review-comments-list">
          ${(art.comments || []).map(c => `
            <div class="comment-bubble">
              <div class="comment-head"><strong>${esc(c.author)} (${esc(c.role)})</strong><span>${esc(c.at)}</span></div>
              <p>${esc(c.text)}</p>
            </div>
          `).join('') || '<p class="muted small">Niciun comentariu încă.</p>'}
        </div>
        <textarea id="newReviewComment" class="compact" placeholder="Scrie un comentariu sau o sugestie..." style="background:var(--bg-input);border:1px solid var(--border-strong);border-radius:7px;padding:9px;"></textarea>
        <div class="panel-actions">
          <button class="btn-secondary btn-sm" id="addReviewCommentBtn" type="button">Adaugă comentariu</button>
          ${canEditInReview() ? '<button class="btn-secondary btn-sm" id="editFromReviewBtn" type="button">Editează articolul</button>' : ''}
          <button class="btn-primary btn-sm" id="approvePublishBtn" type="button" ${canApproveReview() ? '' : 'disabled title="Acest cont poate citi și comenta în Review, dar nu poate aproba publicarea"'}>Aprobă &amp; Publică</button>
        </div>
      </aside>
    `;

    ws.querySelector('#editFromReviewBtn')?.addEventListener('click', () => {
      editingArticleId = art.id;
      switchTab('write');
    });

    ws.querySelector('#addReviewCommentBtn').addEventListener('click', () => {
      const txt = ws.querySelector('#newReviewComment').value.trim();
      if (!txt) return;
      if (!art.comments) art.comments = [];
      art.comments.push({ author: getActiveUser().name, role: getActiveUser().role, text: txt, at: nowStamp() });
      persist();
      if (api.accessToken) api.saveReviewsToDrive(config, state.articles).catch(() => {});
      renderReview();
      toast('Comentariu salvat!', 'success');
    });

    ws.querySelector('#approvePublishBtn').addEventListener('click', async () => {
      if (!canApproveReview()) return toast('Acest cont nu poate aproba publicarea din Review.', 'warn');
      art.status = 'live';
      art.updatedAt = nowStamp();
      addBackup(`Aprobat: ${art.title}`);
      persist();
      if (api.accessToken) {
        api.pushArticleToBlogger(art, config).catch(err => toast(err.message, 'warn'));
      }
      toast('Articol aprobat și publicat!', 'success');
      renderReview();
    });
  }

  // ---------------- ADMIN MODAL & ACCOUNT SWITCHER ----------------
  function openAdminModal(tab = 'users') {
    if ((tab === 'api' || tab === 'mandate') && !isFullAdminSession()) tab = 'users';
    document.getElementById('adminModal').classList.remove('is-hidden');
    document.querySelectorAll('[data-admin-tab]').forEach(b => b.classList.toggle('is-active', b.dataset.adminTab === tab));
    ['users', 'api', 'mandate', 'backups'].forEach(t => {
      const el = document.getElementById(`adminTab-${t}`);
      if (el) el.classList.toggle('is-hidden', t !== tab);
    });
    const mandInp = document.getElementById('mandateArchiveLabel');
    if (mandInp) {
      mandInp.value = (state.currentMandate && state.currentMandate !== '26/27') ? state.currentMandate : '2026-2027';
    }

    document.getElementById('cfgClientId').value = config.clientId;
    document.getElementById('cfgBlogId').value = config.blogId;
    document.getElementById('cfgBlogUrl').value = config.blogUrl;
    document.getElementById('cfgDriveFolderId').value = config.driveFolderId;

    ensureOfficialUsers();
    renderUsersTable();
    renderBackupsList();
  }

  function openAssistantPermissionsModal(existingUser = null) {
    if (!isFullAdminSession()) return toast('Doar VP Marketing și President pot gestiona asistenții.', 'warn');
    const modal = document.getElementById('formModal');
    const form = document.getElementById('formModalBody');
    document.getElementById('formModalTitle').textContent = existingUser
      ? `Permisiuni: ${existingUser.name}`
      : 'Invită asistent / cont adițional';

    const selectedPerms = new Set(existingUser?.permissions || ['articles', 'documents']);
    const selectedAreas = Array.isArray(existingUser?.docAreas) ? existingUser.docAreas : [];
    const allAreasChecked = !existingUser || existingUser.docAreas === '*' || !selectedAreas.length;

    form.innerHTML = `
      <div class="form-grid-2">
        <label class="field"><span>Nume complet</span><input name="name" type="text" required value="${esc(existingUser?.name || '')}" placeholder="Ex: Asistent Marketing" /></label>
        <label class="field"><span>Adresă email Google</span><input name="email" type="email" required ${existingUser ? 'readonly' : ''} value="${esc(existingUser?.email || '')}" placeholder="asistent@elsa.org" /></label>
      </div>
      <div class="field">
        <span>Acces la modulele din Dashboard</span>
        <div class="perm-checkbox-grid">
          ${(window.ELSA_PERMISSION_CATALOG || []).map(p => `
            <label class="perm-check-item">
              <input type="checkbox" name="perm" value="${esc(p.key)}" ${selectedPerms.has(p.key) ? 'checked' : ''} />
              <span><strong>${esc(p.label)}</strong><small class="muted">${esc(p.desc)}</small></span>
            </label>
          `).join('')}
        </div>
      </div>
      <div class="field">
        <span>Arii permise la National Documents</span>
        <div class="perm-areas-row">
          <label class="perm-area-chip"><input type="checkbox" id="permAllAreasChk" ${allAreasChecked ? 'checked' : ''} /> Toate ariile (*)</label>
          ${window.ELSA_AREAS.map(a => `
            <label class="perm-area-chip"><input type="checkbox" name="docArea" value="${esc(a.code)}" ${!allAreasChecked && selectedAreas.includes(a.code) ? 'checked' : ''} /> ${esc(a.code)}</label>
          `).join('')}
        </div>
      </div>
      <div class="panel-actions" style="justify-content:flex-end;margin-top:8px;">
        <button class="btn-secondary btn-sm" type="button" data-cancel-form>Anulează</button>
        <button class="btn-primary btn-sm" type="submit">${existingUser ? 'Salvează permisiunile' : 'Trimite invitația & acordă acces'}</button>
      </div>
    `;

    const allChk = form.querySelector('#permAllAreasChk');
    const areaChks = form.querySelectorAll('input[name="docArea"]');
    allChk.addEventListener('change', () => {
      if (allChk.checked) areaChks.forEach(c => { c.checked = false; });
    });
    areaChks.forEach(c => c.addEventListener('change', () => {
      if (c.checked) allChk.checked = false;
    }));

    form.querySelector('[data-cancel-form]').addEventListener('click', () => modal.classList.add('is-hidden'));
    form.onsubmit = e => {
      e.preventDefault();
      const name = form.querySelector('input[name="name"]').value.trim();
      const email = form.querySelector('input[name="email"]').value.trim().toLowerCase();
      if (!name || !email) return;
      const perms = Array.from(form.querySelectorAll('input[name="perm"]:checked')).map(c => c.value);
      const areas = allChk.checked ? '*' : Array.from(form.querySelectorAll('input[name="docArea"]:checked')).map(c => c.value);
      const finalAreas = (areas === '*' || !areas.length) ? '*' : areas;

      if (existingUser) {
        existingUser.name = name;
        existingUser.permissions = perms;
        existingUser.docAreas = finalAreas;
      } else {
        if (state.users.some(u => (u.email || '').toLowerCase() === email)) {
          return toast('Această adresă există deja în listă.', 'warn');
        }
        const initials = name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'AS';
        state.users.push({
          id: 'u-asst-' + Date.now(),
          name,
          email,
          role: 'Asistent',
          initials,
          permissions: perms,
          docAreas: finalAreas
        });
      }
      modal.classList.add('is-hidden');
      persist();
      if (api.accessToken) api.saveUsersToDrive(config, state.users).catch(() => {});
      renderUsersTable();
      toast(existingUser ? `Permisiuni actualizate pentru ${name}!` : `${name} invitat cu acces personalizat!`, 'success');
    };

    modal.classList.remove('is-hidden');
    setTimeout(() => form.querySelector('input[name="name"]')?.focus(), 20);
  }

  function renderUsersTable() {
    ensureOfficialUsers();
    const officialEmails = new Set(Object.keys(window.ELSA_EMAIL_PROFILES || {}));
    const bnUsers = state.users.filter(u => officialEmails.has((u.email || '').toLowerCase()));
    const extraUsers = state.users.filter(u => !officialEmails.has((u.email || '').toLowerCase()));
    const canManage = isFullAdminSession();

    document.getElementById('usersTableWrap').innerHTML = `
      <details class="bn-dropdown" open>
        <summary class="bn-dropdown-head">
          <span>Biroul Național — <strong>${bnUsers.length} conturi oficiale</strong> (@ro.elsa.org)</span>
          <span class="badge-soft">Acces predefinit</span>
        </summary>
        <div class="bn-dropdown-body">
          <table class="list-table">
            <thead><tr><th>Funcție BN</th><th>Email</th><th>Rol</th>${canManage ? '<th></th>' : ''}</tr></thead>
            <tbody>
              ${bnUsers.map(u => `
                <tr>
                  <td><strong>${esc(u.name)}</strong></td>
                  <td class="muted">${esc(u.email)}</td>
                  <td><span class="badge-soft">${esc(u.role)}</span></td>
                  ${canManage ? `<td style="text-align:right;"><button class="btn-secondary btn-sm" data-preview-user="${u.id}" type="button">${u.id === activeUserId ? 'Activ' : 'Vezi ca'}</button></td>` : ''}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </details>

      <div class="extra-users-section">
        <div class="card-head" style="margin-bottom:10px;">
          <div>
            <h3>Asistenți &amp; Conturi Adiționale (${extraUsers.length})</h3>
            <p class="muted small">Invită asistenți și alege manual exact ce module văd în dashboard.</p>
          </div>
          ${canManage ? '<button class="btn-primary btn-sm" id="inviteAssistantBtn" type="button">+ Invită asistent</button>' : ''}
        </div>
        ${extraUsers.length ? `
          <table class="list-table">
            <thead><tr><th>Membru</th><th>Email</th><th>Module permise</th><th></th></tr></thead>
            <tbody>
              ${extraUsers.map(u => `
                <tr>
                  <td><strong>${esc(u.name)}</strong></td>
                  <td class="muted">${esc(u.email)}</td>
                  <td><span class="muted small">${(u.permissions || []).length} module</span></td>
                  <td style="text-align:right;">
                    <div class="panel-actions" style="justify-content:flex-end;">
                      ${canManage ? `<button class="btn-secondary btn-sm" data-edit-asst="${u.id}" type="button">Permisiuni</button>` : ''}
                      ${canManage ? `<button class="btn-danger btn-sm" data-del-user="${u.id}" type="button">Elimină</button>` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        ` : '<div class="empty-inline-box">Niciun asistent invitat încă. Folosește „+ Invită asistent” pentru a acorda acces granular.</div>'}
      </div>
    `;

    document.getElementById('inviteAssistantBtn')?.addEventListener('click', () => openAssistantPermissionsModal(null));
    document.querySelectorAll('[data-edit-asst]').forEach(b => b.addEventListener('click', () => {
      const u = state.users.find(x => x.id === b.dataset.editAsst);
      if (u) openAssistantPermissionsModal(u);
    }));
    document.querySelectorAll('[data-preview-user]').forEach(b => b.addEventListener('click', () => {
      activeUserId = b.dataset.previewUser;
      document.getElementById('adminModal').classList.add('is-hidden');
      refreshCounters();
      refreshHomeDocShortcut();
      if (activeTab === 'browser' && homeViewMode === 'hub') renderHomeHub();
      if (activeTab === 'cms') renderCmsMain();
      if (activeTab === 'projects') window.ELSA_PM?.render?.();
      if (activeTab === 'review') renderReview();
      if (activeTab === 'docs') window.ELSA_DOCS?.openHub?.();
      toast(`Previzualizare dashboard: ${getActiveUser().name}`, 'success');
    }));
    document.querySelectorAll('[data-del-user]').forEach(b => b.addEventListener('click', () => {
      state.users = state.users.filter(x => x.id !== b.dataset.delUser);
      persist();
      if (api.accessToken) api.saveUsersToDrive(config, state.users).catch(() => {});
      renderUsersTable();
      toast('Acces revocat.');
    }));
  }

  function renderBackupsList() {
    document.getElementById('backupsList').innerHTML = state.backups.map(bk => `
      <div class="backup-row">
        <div><strong>${esc(bk.target)}</strong><div class="muted small">${esc(bk.at)} · ${esc(bk.by)}</div></div>
        <div class="panel-actions">
          ${bk.snapshot ? `<button class="btn-secondary btn-sm" data-restore-bk="${bk.id}" type="button">Restaurează</button>` : '<span class="badge-soft">Log</span>'}
        </div>
      </div>
    `).join('') || '<p class="muted small">Nu există backup-uri încă.</p>';

    document.querySelectorAll('[data-restore-bk]').forEach(btn => btn.addEventListener('click', () => {
      const bk = state.backups.find(x => x.id === btn.dataset.restoreBk);
      if (!bk || !bk.snapshot) return;
      Object.assign(state, JSON.parse(JSON.stringify(bk.snapshot)));
      persist();
      document.getElementById('adminModal').classList.add('is-hidden');
      if (activeTab === 'cms') renderCmsMain();
      toast(`Restaurat checkpoint: ${bk.target}`, 'success');
    }));
  }

  document.getElementById('openAdminBtn').addEventListener('click', () => openAdminModal('users'));
  document.getElementById('openFeedbackBtn')?.addEventListener('click', () => {
    const modal = document.getElementById('formModal');
    const form = document.getElementById('formModalBody');
    if (!modal || !form) return;
    modal.querySelector('.modal-dialog')?.classList.remove('pm-task-dialog');
    document.getElementById('formModalTitle').textContent = 'Feedback platformă';
    const area = getActiveAreaInfo();
    const u = getActiveUser();
    const fromLabel = (u?.name && u.name.trim()) ? `${area.label}` : area.label;
    form.innerHTML = `
      <label class="field"><span>Tip mesaj</span>
        <select id="fbKindSel">
          <option value="feature">Cere o funcționalitate</option>
          <option value="bug">Raportează un bug</option>
        </select>
      </label>
      <label class="field"><span>Detalii</span>
        <textarea id="fbMsgInp" rows="4" placeholder="Descrie ce ai vrea să vezi în platformă sau problema întâlnită..." required></textarea>
      </label>
      <div class="panel-actions" style="justify-content:flex-end;gap:8px;margin-top:10px;">
        <button class="btn-secondary btn-sm" type="button" data-fb-cancel>Anulează</button>
        <button class="btn-primary btn-sm" type="submit">Trimite</button>
      </div>`;
    form.querySelector('[data-fb-cancel]')?.addEventListener('click', () => closeModalSmooth(modal));
    form.onsubmit = e => {
      e.preventDefault();
      const kind = form.querySelector('#fbKindSel').value;
      const msg = (form.querySelector('#fbMsgInp').value || '').trim();
      if (!msg) return;
      window.ELSA_DOCS?.appendFeedbackNote?.({ kind, message: msg, fromLabel });
      closeModalSmooth(modal);
      toast(kind === 'bug' ? 'Bug trimis către Marketing (Bug Reports).' : 'Cerere trimisă către Marketing (Requested Features).', 'success');
    };
    modal.classList.remove('is-hidden');
    setTimeout(() => form.querySelector('#fbMsgInp')?.focus(), 40);
  });
  document.querySelectorAll('[data-admin-tab]').forEach(b => b.addEventListener('click', () => openAdminModal(b.dataset.adminTab)));
  document.querySelectorAll('[data-close-modal]').forEach(b => b.addEventListener('click', () => closeModalSmooth(document.getElementById(b.dataset.closeModal))));

  document.getElementById('saveApiConfigBtn').addEventListener('click', () => {
    config = {
      clientId: document.getElementById('cfgClientId').value.trim(),
      blogId: document.getElementById('cfgBlogId').value.trim(),
      blogUrl: document.getElementById('cfgBlogUrl').value.trim(),
      driveFolderId: document.getElementById('cfgDriveFolderId').value.trim()
    };
    api.saveConfig(config);
    toast('Setările API salvate.', 'success');
  });

  document.getElementById('syncDriveNowBtn').addEventListener('click', async () => {
    if (!api.accessToken) return toast('Conectează-te mai întâi cu Google.', 'warn');
    try {
      const drv = await api.syncCmsDataWithDrive(config, state);
      config.driveFolderId = drv.rootId;
      document.getElementById('cfgDriveFolderId').value = drv.rootId;
      persist();
      renderUsersTable();
      toast('Google Drive sincronizat!', 'success');
    } catch (err) {
      toast(err.message, 'warn');
    }
  });

  document.getElementById('connectGoogleOAuthBtn').addEventListener('click', async () => {
    config = {
      clientId: document.getElementById('cfgClientId').value.trim(),
      blogId: document.getElementById('cfgBlogId').value.trim(),
      blogUrl: document.getElementById('cfgBlogUrl').value.trim(),
      driveFolderId: document.getElementById('cfgDriveFolderId').value.trim()
    };
    api.saveConfig(config);
    try {
      await api.connectGoogleOAuth(config);

      const gUser = await api.fetchGoogleUserInfo();
      if (gUser && gUser.email) {
        authenticatedEmail = gUser.email.toLowerCase().trim();
        const matched = state.users.find(u => (u.email || '').toLowerCase() === authenticatedEmail);
        if (matched) activeUserId = matched.id;
      }
      refreshCounters();

      const synced = await api.syncFromBlogger(config, window.ELSA_AREAS, state.projects);
      config.blogId = synced.blogId;
      document.getElementById('cfgBlogId').value = synced.blogId;
      if (synced.articles.length) state.articles = synced.articles;
      if (synced.pages.length) state.pages = synced.pages;

      const drv = await api.syncCmsDataWithDrive(config, state);
      config.driveFolderId = drv.rootId;
      document.getElementById('cfgDriveFolderId').value = drv.rootId;

      persist();
      renderBrowserPreview();
      if (activeTab === 'cms') renderCmsMain();
      toast(`Conectat live! ${synced.articles.length} articole, ${synced.pages.length} pagini + Drive sincronizat.`, 'success');
    } catch (err) {
      toast(err.message, 'warn');
    }
  });

  document.getElementById('openAccountBtn').addEventListener('click', () => {
    ensureOfficialUsers();
    const list = document.getElementById('accountSwitchList');
    const canSwitchRoles = isFullAdminSession();
    const sess = api.loadStoredSession();
    const needsReconnect = sess && !api.accessToken;
    list.innerHTML = (needsReconnect
      ? `<button class="btn-primary btn-full" id="reconnectGoogleQuickBtn" type="button" style="margin-bottom:6px;">Reconectează Google Live</button>`
      : '')
      + `<div class="account-switch-scroll">
          ${state.users.map(u => {
            const isCurr = u.id === activeUserId;
            return canSwitchRoles
              ? `<button class="account-card ${isCurr ? 'is-active' : ''}" data-pick-user="${u.id}" type="button">
                  <div class="account-card-left">
                    <span class="avatar-circle">${renderAvatarHtml(u)}</span>
                    <div><strong>${esc(u.name)}</strong><div class="muted small">${esc(u.email)}</div></div>
                  </div>
                  <span class="badge-soft">${esc(u.role)}</span>
                </button>`
              : `<div class="account-card ${isCurr ? 'is-active' : ''}" style="cursor:default;">
                  <div class="account-card-left">
                    <span class="avatar-circle">${renderAvatarHtml(u)}</span>
                    <div><strong>${esc(u.name)}</strong><div class="muted small">${esc(u.email)}</div></div>
                  </div>
                  <span class="badge-soft">${isCurr ? 'Activ' : esc(u.role)}</span>
                </div>`;
          }).join('')}
        </div>`
      + `<div class="account-footer-bar">
          <button class="icon-btn" id="openThemeFromAccountBtn" type="button" title="Temă &amp; culori personale" aria-label="Temă și culori personale" style="border:1px solid var(--border-strong);background:var(--bg-card);">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".75" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".75" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".75" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".75" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67H16c3.31 0 6-2.69 6-6 0-4.96-4.49-8.98-10-8.98z"/></svg>
          </button>
          ${canSwitchRoles ? '<button class="btn-secondary btn-sm" id="quickInviteAsstBtn" type="button">+ Invită</button>' : ''}
          <button class="btn-secondary btn-sm" id="replayTutorialBtn" type="button">Tutorial</button>
          <button class="btn-danger btn-sm" id="logoutGoogleBtn" type="button">Sign out</button>
        </div>`;

    list.querySelector('#openThemeFromAccountBtn')?.addEventListener('click', () => {
      document.getElementById('accountModal').classList.add('is-hidden');
      window.ELSA_THEMES?.openModal();
    });

    list.querySelector('#reconnectGoogleQuickBtn')?.addEventListener('click', async () => {
      try {
        await api.connectGoogleOAuth(config, { silent: false, loginHint: sess.email });
        document.getElementById('accountModal').classList.add('is-hidden');
        refreshCounters();
        toast('Google Live reconectat!', 'success');
      } catch (err) { toast(err.message, 'warn'); }
    });

    list.querySelector('#replayTutorialBtn')?.addEventListener('click', () => {
      document.getElementById('accountModal').classList.add('is-hidden');
      startOnboarding(true);
    });

    list.querySelectorAll('[data-pick-user]').forEach(b => b.addEventListener('click', () => {
      activeUserId = b.dataset.pickUser;
      document.getElementById('accountModal').classList.add('is-hidden');
      refreshCounters();
      refreshHomeDocShortcut();
      if (activeTab === 'browser' && homeViewMode === 'hub') renderHomeHub();
      if (activeTab === 'cms') renderCmsMain();
      if (activeTab === 'projects') window.ELSA_PM?.render?.();
      if (activeTab === 'review') renderReview();
      if (activeTab === 'docs') window.ELSA_DOCS?.openHub?.();
      toast(`Previzualizare: ${getActiveUser().name} (${getActiveUser().role})`);
    }));

    list.querySelector('#quickInviteAsstBtn')?.addEventListener('click', () => {
      document.getElementById('accountModal').classList.add('is-hidden');
      openAssistantPermissionsModal(null);
    });

    list.querySelector('#logoutGoogleBtn')?.addEventListener('click', () => {
      authenticatedEmail = '';
      api.clearStoredSession();
      document.getElementById('accountModal').classList.add('is-hidden');
      document.body.classList.add('is-locked');
      const st = document.getElementById('authGateStatus');
      if (st) { st.textContent = 'Te-ai deconectat.'; st.className = 'auth-status is-info'; }
    });
    document.getElementById('accountModal').classList.remove('is-hidden');
  });

  // ---------------- INTERACTIVE ANCHORED COACHMARK TUTORIAL ----------------
  const ONB_STORAGE_PREFIX = 'elsa_onb_done_';

  const isMobileView = () => window.innerWidth <= 820;

  function buildTutorialSteps() {
    const u = getActiveUser();
    const p = getActiveProfile();
    const roleName = u.name || u.role || 'ELSA';
    const isFull = isFullAdminSession();
    const emailLow = (u.email || '').toLowerCase();

    const goBrowser = () => {
      exitBrowserContextualMode();
      switchTab('browser');
    };
    const goCmsCol = col => {
      activeFolderFilter = null;
      activeCollection = col;
      document.querySelectorAll('[data-collection]').forEach(b => b.classList.toggle('is-active', b.dataset.collection === col));
      switchTab('cms');
    };
    const goFiles = () => {
      document.getElementById('adminModal')?.classList.add('is-hidden');
      jumpToCollection('files');
      document.querySelectorAll('[data-files-mode]').forEach(b => b.classList.toggle('is-active', b.dataset.filesMode === 'easy'));
      document.getElementById('filesEasyView')?.classList.remove('is-hidden');
      document.getElementById('filesAdvancedView')?.classList.add('is-hidden');
    };
    const goEasyArt = () => {
      document.getElementById('adminModal')?.classList.add('is-hidden');
      switchTab('browser');
      openEasyArticleMode();
    };
    const goPageBuilder = () => {
      document.getElementById('adminModal')?.classList.add('is-hidden');
      switchTab('browser');
      openPageBuilderPreview();
    };
    const goAdminTab = tab => {
      exitBrowserContextualMode();
      openAdminModal(tab);
    };

    const goDocsHub = () => {
      document.getElementById('adminModal')?.classList.add('is-hidden');
      window.ELSA_DOCS?.openHub?.();
    };
    const memberName = getMemberGreetingName();
    const areaInfo = getActiveAreaInfo();

    const steps = [
      {
        badge: areaInfo.label,
        group: 'browser',
        title: `Bun venit,\n${memberName}!`,
        body: isMobileView()
          ? 'Acesta este spațiul intern al Biroului Național ELSA România, adaptat pentru mobil. Site-ul live se deschide oricând din butonul „Site live”.'
          : 'Acesta este spațiul intern al Biroului Național ELSA România. Bulina verde de lângă numele tău confirmă statusul sesiunii Google.',
        tip: 'Click oriunde în afara unei ferestre (sau ESC) o închide instant. Butonul „?” deschide ghidul pentru pagina curentă.',
        selector: isMobileView() ? '#mobileLiveSiteBtn' : '#openAccountBtn',
        beforeShow: () => {
          document.getElementById('adminModal')?.classList.add('is-hidden');
          goBrowser();
        }
      },
      {
        badge: 'Navigare & Search',
        group: 'browser',
        title: 'Căutare rapidă & tab-uri personalizabile',
        body: 'În stânga sus ai căutarea rapidă (Ctrl K) pentru orice pagină, articol, document sau comandă.\n\nȚine apăsat (~0,2 s) pe orice tab din bara de sus și trage-l ca să îi schimbi ordinea. Aranjamentul se salvează separat pe emailul tău.',
        selector: '#openCmdPaletteBtn',
        preferSide: 'right',
        beforeShow: () => {
          document.getElementById('adminModal')?.classList.add('is-hidden');
          goBrowser();
        }
      },
      {
        badge: 'Sertar acțiuni',
        group: 'browser',
        title: 'Sertarul din stânga (pliabil)',
        body: 'De aici pornești rapid articole, pagini sau documente. „Continuă doc.” deschide exact ultimul document la care a lucrat funcția ta, iar „Site live” afișează site-ul public doar când ai nevoie de el.',
        tip: 'Apasă săgeata „‹” ca să restrângi bara doar la iconițe.',
        selector: '#homeSidebar',
        preferSide: 'right',
        beforeShow: () => {
          document.getElementById('adminModal')?.classList.add('is-hidden');
          goBrowser();
        }
      },
      {
        badge: 'Home Hub',
        group: 'browser',
        title: 'Home-ul ariei tale',
        body: 'Aici rămân doar elementele permanente ale funcției tale: taskuri deschise, documente active, următoarele 7 zile și articolele/documentele recente.\n\nLista „Taskurile ariei” din partea de jos se extinde și se restrânge cu un singur click.',
        selector: '#homeHubCanvas',
        preferSide: 'left',
        beforeShow: () => {
          document.getElementById('adminModal')?.classList.add('is-hidden');
          goBrowser();
        }
      },
      {
        badge: 'Documente',
        group: 'docs-hub',
        title: 'Spațiul de documente (Profil & Partajare)',
        body: 'Aici vezi toate documentele active și le poți filtra după „Toate”, „Profil [ARIE]” (private pe aria ta) sau „Partajate” (vizibile colegilor).\n\nNotele, rapoartele și cererile se sincronizează live prin Google Drive.',
        selector: '.dhub-head',
        beforeShow: goDocsHub
      },
      {
        badge: 'Documente · Acțiuni',
        group: 'docs-hub',
        title: 'Creează & partajează documente',
        body: 'Apasă „+ Document nou” pentru a porni Materiale de lucru ICN, un Activity Report sau o Notă liberă. Fiecare document custom are buton de „Partajare” ca să alegi dacă rămâne privat pe profilul ariei sau vizibil colegilor.',
        tip: 'Materialele de lucru ICN au propriul lor tutorial detaliat (20 de pași) în interior — apasă „?” după ce le deschizi.',
        selector: '#dhubNewBtn',
        beforeShow: goDocsHub
      },
      {
        badge: 'Management',
        group: 'browser',
        title: 'Taskuri & Calendar BN',
        body: 'Tab-ul „Management” grupează taskurile filtrate automat pe aria ta („Aria mea”), sarcinile tale („Taskurile mele”) și imaginea completă („Toate BN”). La prima deschidere pornește automat ghidul dedicat.',
        selector: '[data-tab="projects"]',
        beforeShow: () => {
          document.getElementById('adminModal')?.classList.add('is-hidden');
          goBrowser();
        }
      }
    ];

    if (p.canWriteArticles) {
      steps.push({
        badge: 'Articol nou',
        group: 'browser',
        title: 'De aici creezi un articol nou',
        body: 'Apasă acest buton din meniul din stânga pentru a deschide editorul vizual direct pe template-ul articolului. La pasul următor îți arătăm cum arată înăuntru.',
        selector: '#scNewArticle',
        preferSide: 'right',
        beforeShow: () => {
          document.getElementById('adminModal')?.classList.add('is-hidden');
          goBrowser();
        }
      });

      steps.push({
        badge: 'Articole · Easy Mode',
        group: 'easy-article',
        title: 'Scrie articole direct pe template',
        body: isFull || emailLow === 'publicrelations@ro.elsa.org'
          ? 'Acesta este template-ul real al articolului. Încarci imaginea principală, scrii titlul și textul direct pe pagină, apoi salvezi Draft, trimiți la Review sau dai Publish.'
          : 'Acesta este template-ul real al articolului. Aria ta este selectată automat. Încarci imaginea principală, scrii titlul și textul direct pe pagină.',
        selector: '#easyArticleCanvas',
        preferSide: 'left',
        beforeShow: goEasyArt
      });

      steps.push({
        badge: 'Project Card & Taguri',
        group: 'easy-article',
        title: 'La ce folosesc Project Cards și tagurile',
        body: 'Tagurile grupează articolele pe teme în Blog (și au autocomplete cu numărul de utilizări). Dacă alegi un Project Card, imaginea și butonul proiectului se atașează automat pe articol.',
        tip: 'Pentru articole din Calendar, apasă + pe orice zi ca să alegi culoarea, ora și modul Easy sau Normal Compose.',
        selector: '#eaTagInput',
        preferSide: 'right',
        beforeShow: goEasyArt
      });
    }

    if (isFull || emailLow === 'publicrelations@ro.elsa.org') {
      steps.push({
        badge: 'Pagini noi',
        group: 'page-builder',
        title: 'Page Builder (Pagină nouă)',
        body: 'Construiești pagini de campanii sau proiecte cu blocuri modulare. Toate controalele sunt în panoul din stânga, iar preview-ul live în dreapta. Salvezi întâi ca Draft în Dashboard și apoi apeși Publică live.',
        selector: '#browserSidebarContextual',
        preferSide: 'right',
        beforeShow: goPageBuilder
      });
    } else if (canAccessCollection('pages')) {
      steps.push({
        badge: 'Pagini',
        group: 'pages',
        title: 'Paginile Ariei tale',
        body: 'Aici vezi și editezi strict paginile și campaniile asociate Ariei tale.',
        disclaimer: '(nu poți modifica paginile altor departamente)',
        selector: '[data-collection="pages"]',
        beforeShow: () => goCmsCol('pages')
      });
    }

    if (canAccessCollection('header-footer')) {
      steps.push({
        badge: 'Header',
        group: 'header-footer',
        title: 'Header: Meniu, Submeniuri & CTA',
        body: 'Gestionezi meniul principal, submeniurile (click pe săgeată) și butonul CTA din colțul drept. Trage de iconița cu 6 puncte pentru reordonare drag & drop.',
        selector: '#hfNavDndList',
        beforeShow: () => goCmsCol('header-footer')
      });
      steps.push({
        badge: 'Footer',
        group: 'header-footer',
        title: 'Footer & Platforme Social Media',
        body: 'În partea de jos a paginii alegi și configurezi link-urile platformelor Social Media (toate cele 13 sigle sunt deja pregătite) și editezi cele 3 coloane de link-uri din subsol.',
        selector: '.hf-social-picker',
        beforeShow: () => {
          goCmsCol('header-footer');
          setTimeout(() => {
            const mainPane = document.getElementById('cmsMainContent');
            if (mainPane) mainPane.scrollTop = mainPane.scrollHeight;
            document.querySelector('.hf-social-picker')?.scrollIntoView({ behavior: 'instant', block: 'center' });
          }, 50);
        }
      });
    }

    if (canAccessCollection('partners')) {
      steps.push({
        badge: 'Parteneri',
        group: 'partners',
        title: 'Sigle Parteneri',
        body: 'Încarcă siglele partenerilor, ține apăsat pe cele 6 puncte pentru a le muta prin drag & drop și apasă Publish pentru banda Partnerships.',
        selector: '#partnersDndGrid',
        ghostCursorDemo: true,
        beforeShow: () => goCmsCol('partners')
      });
    }

    if (canAccessCollection('projects')) {
      steps.push({
        badge: 'Proiecte',
        group: 'projects',
        title: 'Project Cards',
        body: 'Aici adaugi cardurile vizuale ale proiectelor (imagine, link, culori buton). Când un coleg alege proiectul la scrierea unui articol, cardul se atașează automat.',
        selector: '[data-collection="projects"]',
        beforeShow: () => goCmsCol('projects')
      });
    }

    if (canAccessCollection('board')) {
      steps.push({
        badge: 'Birou Național',
        group: 'board',
        title: 'Birou Național',
        body: 'Actualizezi pozele, numele, emailurile și LinkedIn-ul Biroului Național. Imaginile încărcate sunt procesate automat pentru viteză optimă.',
        selector: '[data-collection="board"]',
        beforeShow: () => goCmsCol('board')
      });
    }

    if (canAccessCollection('team')) {
      steps.push({
        badge: 'National Team',
        group: 'team',
        title: 'National Team',
        body: 'Administrezi directorii și asistenții organizați pe departamente. Poți adăuga sau elimina departamente și membri oricând.',
        selector: '[data-collection="team"]',
        beforeShow: () => goCmsCol('team')
      });
    }

    if (canAccessCollection('former-board')) {
      steps.push({
        badge: 'Arhivă BN',
        group: 'former-board',
        title: 'Former Board History',
        body: 'Arhiva mandatelor anterioare ale Biroului Național. La predarea mandatului din Admin → Mandat & Reset, membrii actuali sunt mutați automat aici.',
        selector: '[data-collection="former-board"]',
        beforeShow: () => goCmsCol('former-board')
      });
    }

    if (canAccessCollection('local-groups')) {
      steps.push({
        badge: 'Rețea',
        group: 'local-groups',
        title: 'Local Groups',
        body: 'Administrezi lista Grupurilor Locale active și linkurile afișate pe harta interactivă a României.',
        selector: '[data-collection="local-groups"]',
        beforeShow: () => goCmsCol('local-groups')
      });
    }

    if (canAccessCollection('banner')) {
      steps.push({
        badge: 'Home Banner',
        group: 'banner',
        title: 'Home Banner',
        body: 'Configurezi campania principală afișată pe prima pagină (titlu, descriere, culori, buton și imagine de fundal).',
        selector: '[data-collection="banner"]',
        beforeShow: () => goCmsCol('banner')
      });
    }

    if (canAccessCollection('about')) {
      steps.push({
        badge: 'About Us',
        group: 'about',
        title: 'About Us',
        body: 'Editezi textele de prezentare, cele 3 valori ELSA, imaginea intro și citatul de pe pagina Despre noi.',
        selector: '[data-collection="about"]',
        beforeShow: () => goCmsCol('about')
      });
    }

    if (canAccessCollection('legal')) {
      steps.push({
        badge: 'Legal & Contact',
        group: 'contact',
        title: 'Documente Legale, GDPR & Contact',
        body: 'Editezi textul complet al politicilor Asociației și câmpurile formularului de Contact (întrebări frecvente și rutarea emailurilor).',
        selector: '[data-collection="contact"]',
        beforeShow: () => goCmsCol('contact')
      });
      steps.push({
        badge: 'Formatare Legal',
        group: 'legal',
        title: 'Cum se formatează paginile Legal & GDPR',
        body: 'Scrii textul continuu într-un singur editor. Orice rând început cu „## Titlu” devine automat o secțiune în Cuprinsul paginii (poți folosi butonul „H2 Secțiune”).',
        selector: '#lpFullContent',
        beforeShow: () => goCmsCol('legal')
      });
    }

    if (canAccessCollection('error404')) {
      steps.push({
        badge: 'Pagina 404',
        group: 'error404',
        title: 'Pagina 404',
        body: 'Personalizezi mesajul, butoanele și linkurile recomandate atunci când un vizitator accesează un link inexistent.',
        selector: '[data-collection="error404"]',
        beforeShow: () => goCmsCol('error404')
      });
    }

    if (canAccessCollection('branding')) {
      steps.push({
        badge: 'Branding',
        group: 'branding',
        title: 'Branding & Proiecte',
        body: 'Poți încărca un fișier JSON cu paleta de culori sau poți crea un brand nou direct din pagină cu butonul „+ Proiect nou”. Editezi nuanțele cu color picker-ul integrat și încarci siglele oficiale.',
        selector: '[data-collection="branding"]',
        beforeShow: () => goCmsCol('branding')
      });
    }

    // National Documents — Ghid pas cu pas
    if (canAccessCollection('documents')) {
      const areas = getAllowedDocAreas();
      const scopeNote = areas === '*'
        ? 'Ai acces complet la toate ariile.'
        : `Vei vedea strict documentele din aria ${areas.join(', ')}.`;
      steps.push({
        badge: 'Documente · Pas 1',
        group: 'documents',
        title: 'Cum încarci un document nou',
        body: '1. Încarcă PDF-ul în Google Drive și setează accesul „Oricine are linkul poate vizualiza”.\n2. Copiază linkul din Drive.\n3. Apasă „+ Adaugă document” și lipește linkul.',
        selector: '#btnAddDoc',
        beforeShow: () => goCmsCol('documents')
      });
      steps.push({
        badge: 'Documente · Pas 2',
        group: 'documents',
        title: 'Organizare, Taguri & Editare',
        body: `Apasă „Editează” pe orice document pentru a schimba titlul, categoria sau pentru a adăuga taguri (ex: GDPR, 2026) și după publicare.\n${scopeNote}`,
        selector: '#docsTbody tr:first-child',
        beforeShow: () => goCmsCol('documents')
      });
      steps.push({
        badge: 'Documente · Pas 3',
        group: 'documents',
        title: 'Actualizează document pe site',
        body: 'După ce ai terminat de adăugat sau editat documente, apasă butonul albastru „Publish” din dreapta ca modificările să apară instant pe site.',
        selector: '#pushDocsBloggerBtn',
        beforeShow: () => goCmsCol('documents')
      });
    }

    // Files & Media Library (mutat în CMS → Identitate) — doar pentru rolurile cu acces la scris articole
    if (p.canWriteArticles) {
      steps.push({
        badge: 'Files · Pas 1',
        group: 'files',
        title: 'Import articole din Google Docs',
        body: 'Secțiunea Files & Media se află acum în CMS, deasupra lui „Branding & Proiecte”. Lipește textul din Google Docs în caseta din stânga și apasă „Deschide ca Draft Articol” pentru formatare curată.',
        selector: '#docsImportInput',
        beforeShow: goFiles
      });
      steps.push({
        badge: 'Files · Pas 2',
        group: 'files',
        title: 'Încarcă și adaugă metadate pozei',
        body: 'Încarcă orice imagine (PNG/JPG) — este optimizată și salvată în Bibliotecă pentru utilizări viitoare.\nImediat după încărcare (sau apăsând „Editează” pe card) poți completa descrierea (alt) și legenda/creditul foto, care se completează automat când folosești poza în articole.',
        selector: '#cmsFilesPanel .file-upload-label',
        beforeShow: goFiles
      });
      steps.push({
        badge: 'Files · Pas 3',
        group: 'files',
        title: 'Copiază linkul și folosește imaginea',
        body: 'Apasă „Copiază link” pe orice card din bibliotecă, apoi lipește linkul în câmpul de imagine al unui articol, proiect sau banner.',
        selector: '#mediaLibraryGrid [data-copy-url]',
        beforeShow: goFiles
      });
    }

    // Review & Publish (ordine: BEE, AA, MKT și PR)
    if (p.tabs.includes('review')) {
      steps.push({
        badge: 'Review & Publicare',
        group: 'review',
        title: 'Verificare și publicare articole & pagini',
        body: emailLow === 'publicrelations@ro.elsa.org'
          ? 'Împarți responsabilitatea de verificare și publicare cu BEE, AA și MKT. Poți citi, comenta, edita și aproba articolele. Îți recomandăm să inviți un asistent dacă volumul crește.'
          : 'Publicarea live pe site este disponibilă pentru BEE, AA, MKT și PR. În tab-ul Review verifici articolele trimise de colegi înainte de lansare.',
        tip: 'Numărul portocaliu de pe tab indică câte articole așteaptă verificare.',
        selector: '[data-tab="review"]',
        beforeShow: () => {
          document.getElementById('adminModal')?.classList.add('is-hidden');
          switchTab('review');
        }
      });
    }

    // Inbox Feedback (strict Marketing) vs Butonul „!” (toți ceilalți)
    if (emailLow === 'marketing@ro.elsa.org') {
      steps.push({
        badge: 'Inbox Feedback',
        group: 'docs-hub',
        title: 'Requested Features & Bug Reports',
        body: 'Când colegii din celelalte arii apasă iconița „!” și trimit idei sau raportează buguri, mesajele ajung automat și live în două note private din „Documente → Profil MKT”: „Requested Features” și „Bug Reports”.',
        selector: '[data-dhub-flt="private"]',
        beforeShow: goDocsHub
      });
    } else {
      steps.push({
        badge: 'Feedback & Buguri',
        group: 'feedback',
        title: 'Cere funcționalități sau raportează buguri',
        body: 'Ai o idee nouă sau ai găsit o eroare? Apasă iconița „!” din dreapta sus, alege „Cere o funcționalitate” sau „Raportează un bug” și scrie detaliile.\n\nMesajul tău ajunge automat și live la Marketing împreună cu numele funcției tale.',
        selector: '#openFeedbackBtn',
        preferSide: 'left',
        beforeShow: () => {
          document.getElementById('adminModal')?.classList.add('is-hidden');
          goBrowser();
        }
      });
    }

    // Admin Console: acum situat în colțul stânga-jos al sertarului din stânga
    if (isFull) {
      steps.push({
        badge: 'Admin Console',
        group: 'admin',
        title: 'Unde găsești Setări & Admin',
        body: 'Butonul de roată s-a mutat în colțul stânga-jos al sertarului din stânga. Apasă-l pentru a deschide fereastra Admin Console (pașii următori îți arată fiecare tab).',
        selector: '#openAdminBtn',
        preferSide: 'right',
        beforeShow: () => {
          document.getElementById('adminModal')?.classList.add('is-hidden');
          goBrowser();
        }
      });
      steps.push({
        badge: 'Admin · 1/5',
        group: 'admin',
        adminTab: 'users',
        title: 'Useri & Roluri + Asistenți',
        body: 'Aici vezi cele 11 conturi oficiale ale Biroului Național și poți invita asistenți cu permisiuni alese manual pentru fiecare modul.',
        selector: '[data-admin-tab="users"]',
        beforeShow: () => goAdminTab('users')
      });
      steps.push({
        badge: 'Admin · 2/5',
        group: 'admin',
        adminTab: 'api',
        title: 'Conexiune Blogger & Drive API',
        body: 'Datele tehnice de conectare la site și arhiva Google Drive (inclusiv câmpul Blog URL dacă treceți la un domeniu custom). Nu este nevoie să modifici nimic în utilizarea zilnică.',
        selector: '[data-admin-tab="api"]',
        beforeShow: () => goAdminTab('api')
      });
      steps.push({
        badge: 'Admin · 3/5',
        group: 'admin',
        adminTab: 'mandate',
        title: 'Reset tutorial pentru toți',
        body: 'Folosește butonul „Reset tutorial pentru toți” când vrei ca fiecare utilizator să revadă ghidul de setup la următoarea conectare (fără să modifice datele din site).',
        selector: '#resetTutorialAllBtn',
        beforeShow: () => goAdminTab('mandate')
      });
      steps.push({
        badge: 'Admin · 4/5',
        group: 'admin',
        adminTab: 'mandate',
        title: 'Arhivare Mandat BN & Reset Total',
        body: 'Folosește această secțiune exclusiv la predarea mandatului: arhivează automat membrii actuali din Biroul Național în Former Board History (ex: 2026-2027), golește datele vechi păstrând funcțiile și reactivează tutorialul pentru noul birou.',
        disclaimer: 'Atenție: necesită scrierea cuvântului RESET și creează automat un backup înainte.',
        selector: '#executeMandateResetBtn',
        beforeShow: () => goAdminTab('mandate')
      });
      steps.push({
        badge: 'Admin · 5/5',
        group: 'admin',
        adminTab: 'backups',
        title: 'Backup-uri & Restaurare',
        body: 'Orice modificare importantă salvează automat un punct de restaurare aici. Dacă ceva a fost modificat greșit, revii la versiunea anterioară cu un singur click.',
        selector: '[data-admin-tab="backups"]',
        beforeShow: () => goAdminTab('backups')
      });
    }

    return steps;
  }

  let onbSteps = [];
  let onbIdx = 0;
  let onbIsContextual = false;

  function clearOnbHighlight() {
    document.querySelectorAll('.onb-highlight').forEach(el => el.classList.remove('onb-highlight'));
    document.getElementById('ghostCursorDemo')?.remove();
    document.querySelectorAll('.ds-demo-cursor, .ds-demo-sel-box, .ds-demo-stage, .ds-jr-card.is-demo').forEach(el => el.remove());
    document.querySelectorAll('.is-jr-hover').forEach(el => el.classList.remove('is-jr-hover'));
    document.querySelectorAll('.is-jr-time-hover').forEach(el => el.classList.remove('is-jr-time-hover'));
  }

  function showGhostCursorDemo() {
    document.getElementById('ghostCursorDemo')?.remove();
    const firstGrip = document.querySelector('#partnersDndGrid .hf-grip-handle');
    if (!firstGrip) return;
    const r = firstGrip.getBoundingClientRect();
    const el = document.createElement('div');
    el.id = 'ghostCursorDemo';
    el.className = 'ghost-cursor-demo';
    el.style.left = `${Math.round(r.left + r.width / 2)}px`;
    el.style.top = `${Math.round(r.top + r.height / 2)}px`;
    el.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="#ffffff" stroke="#0a3087" stroke-width="1.6"><path d="M5 3l14 9-6.5 1.5L9 20z"/></svg><span>Trage pentru reordonare</span>';
    document.body.appendChild(el);
  }

  function positionCoachCard(targetEl, preferSide = '') {
    const card = document.getElementById('coachCard');
    const arrow = document.getElementById('coachArrow');
    if (!card) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cardW = Math.min(390, vw - 24);
    card.style.width = `${cardW}px`;
    const rectCard = card.getBoundingClientRect();
    const cardH = rectCard.height || 230;

    if (!targetEl || vw <= 680) {
      if (vw <= 680) {
        card.style.left = '12px';
        card.style.right = '12px';
        card.style.top = 'auto';
        card.style.bottom = '14px';
        card.style.width = 'auto';
        card.classList.remove('is-first-welcome');
      } else {
        card.style.right = '';
        card.style.bottom = '';
        card.style.left = `${Math.max(12, (vw - cardW) / 2)}px`;
        card.style.top = `${Math.max(12, (vh - cardH) / 2)}px`;
        card.classList.remove('is-first-welcome');
        void card.offsetWidth;
        card.classList.add('is-first-welcome');
      }
      arrow.style.display = 'none';
      return;
    }
    card.classList.remove('is-first-welcome');
    card.style.right = '';
    card.style.bottom = '';

    const r = targetEl.getBoundingClientRect();
    const gap = 14;
    let left = r.left + r.width / 2 - cardW / 2;
    let top = r.bottom + gap;
    let placement = 'top';

    if (preferSide === 'right' && r.right + gap + cardW < vw - 12) {
      left = r.right + gap;
      top = Math.max(16, Math.min(vh - cardH - 16, r.top + 40));
      placement = 'left';
    } else if (preferSide === 'left' && r.left - gap - cardW > 12) {
      left = r.left - cardW - gap;
      top = Math.max(16, Math.min(vh - cardH - 16, r.top + 40));
      placement = 'right';
    } else if (top + cardH > vh - 16) {
      top = r.top - cardH - gap;
      placement = 'bottom';
    }

    if (top < 16) {
      if (r.right + gap + cardW < vw - 16) {
        left = r.right + gap;
        top = Math.max(16, Math.min(vh - cardH - 16, r.top + r.height / 2 - cardH / 2));
        placement = 'left';
      } else {
        left = Math.max(16, r.left - cardW - gap);
        top = Math.max(16, Math.min(vh - cardH - 16, r.top + r.height / 2 - cardH / 2));
        placement = 'right';
      }
    } else if (placement === 'top' || placement === 'bottom') {
      left = Math.max(14, Math.min(vw - cardW - 14, left));
    }

    left = Math.max(14, Math.min(vw - cardW - 14, left));
    top = Math.max(14, Math.min(vh - cardH - 14, top));
    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
    arrow.dataset.placement = placement;
    arrow.style.display = 'block';
    if (placement === 'top' || placement === 'bottom') {
      const arrowX = Math.max(20, Math.min(cardW - 20, r.left + r.width / 2 - left));
      arrow.style.left = `${Math.round(arrowX - 6)}px`;
      arrow.style.top = '';
    } else {
      const arrowY = Math.max(20, Math.min(cardH - 20, r.top + Math.min(r.height / 2, 70) - top));
      arrow.style.top = `${Math.round(arrowY - 6)}px`;
      arrow.style.left = '';
    }
  }

  function renderOnboardingStep() {
    const overlay = document.getElementById('onboardingOverlay');
    const card = document.getElementById('coachCard');
    const step = onbSteps[onbIdx];
    if (!step) { closeOnboarding(true); return; }

    clearOnbHighlight();
    if (typeof step.beforeShow === 'function') step.beforeShow();

    // Update text content
    document.getElementById('onbRoleBadge').textContent = step.badge || 'Setup';
    const counterEl = document.getElementById('onbStepCounter');
    if (onbSteps.length <= 1) {
      counterEl.textContent = '';
      counterEl.classList.add('is-hidden');
    } else {
      counterEl.textContent = `${onbIdx + 1} / ${onbSteps.length}`;
      counterEl.classList.remove('is-hidden');
    }
    document.getElementById('onbTitle').innerHTML = esc(step.title).replace(/\n/g, '<br/>');
    document.getElementById('onbBody').textContent = step.body;

    const discEl = document.getElementById('onbDisclaimer');
    if (step.disclaimer) { discEl.textContent = step.disclaimer; discEl.classList.remove('is-hidden'); }
    else discEl.classList.add('is-hidden');

    const tipEl = document.getElementById('onbTip');
    if (step.tip) { tipEl.textContent = step.tip; tipEl.classList.remove('is-hidden'); }
    else tipEl.classList.add('is-hidden');

    const dotsWrap = document.getElementById('onbDots');
    if (onbIsContextual && onbSteps.length <= 1) {
      dotsWrap.innerHTML = '';
      dotsWrap.classList.add('is-hidden');
    } else {
      dotsWrap.classList.remove('is-hidden');
      dotsWrap.innerHTML = onbSteps.map((_, i) =>
        `<button type="button" class="onb-dot ${i === onbIdx ? 'is-active' : ''}" data-onb-jump="${i}" aria-label="Pasul ${i + 1}"></button>`
      ).join('');
      dotsWrap.querySelectorAll('[data-onb-jump]').forEach(d => d.addEventListener('click', () => {
        onbIdx = Number(d.dataset.onbJump);
        renderOnboardingStep();
      }));
    }

    document.getElementById('onbSkipBtn').classList.toggle('is-hidden', onbIsContextual);
    document.getElementById('onbPrevBtn').classList.toggle('is-hidden', onbIdx === 0);
    document.getElementById('onbNextBtn').textContent = onbIdx === onbSteps.length - 1
      ? (onbIsContextual ? 'Am înțeles' : 'Finalizează')
      : 'Înainte';

    overlay.classList.remove('is-hidden');
    card.classList.remove('is-hidden');

    requestAnimationFrame(() => {
      setTimeout(() => {
        const target = step.selector ? document.querySelector(step.selector) : null;
        const visibleTarget = target && !target.classList.contains('is-hidden') && target.getBoundingClientRect().width > 0 ? target : null;
        if (visibleTarget) {
          visibleTarget.scrollIntoView({ behavior: 'smooth', block: isMobileView() ? 'start' : 'nearest', inline: 'nearest' });
          visibleTarget.classList.add('onb-highlight');
        }
        positionCoachCard(visibleTarget, step.preferSide || '');
        if (step.ghostCursorDemo) showGhostCursorDemo();
        if (typeof step.afterShow === 'function') step.afterShow(visibleTarget);
      }, 110);
    });
  }

  function closeOnboarding(markDone = true) {
    clearOnbHighlight();
    document.getElementById('onboardingOverlay').classList.add('is-hidden');
    document.getElementById('coachCard').classList.add('is-hidden');
    if (!onbIsContextual) document.getElementById('adminModal')?.classList.add('is-hidden');
    if (markDone && !onbIsContextual) {
      const email = (authenticatedEmail || getActiveUser()?.email || '').toLowerCase();
      const epoch = state.tutorialEpoch || 1;
      if (email) localStorage.setItem(`${ONB_STORAGE_PREFIX}${email}_v${epoch}`, '1');
    }
    onbIsContextual = false;
  }

  function startOnboarding(force = false) {
    const email = (authenticatedEmail || getActiveUser()?.email || '').toLowerCase();
    const epoch = state.tutorialEpoch || 1;
    if (!force && email && localStorage.getItem(`${ONB_STORAGE_PREFIX}${email}_v${epoch}`) === '1') return;
    onbIsContextual = false;
    onbSteps = buildTutorialSteps();
    onbIdx = 0;
    renderOnboardingStep();
  }

  function getContextualFallbackStep(group) {
    const map = {
      articles: {
        badge: 'Articole Blog',
        group: 'articles',
        title: 'Gestionare Articole Blog',
        body: 'Aici vezi articolele din aria ta (și read-only din celelalte arii). Poți filtra după an, status sau Hero și poți deschide orice articol pentru editare.',
        selector: '[data-collection="articles"]'
      },
      pages: {
        badge: 'Pagini Statice',
        group: 'pages',
        title: 'Pagini Statice & Campanii',
        body: 'Aici editezi paginile statice și campaniile publicate sau salvate ca Draft înainte de lansarea live pe site.',
        selector: '[data-collection="pages"]'
      },
      calendar: {
        badge: 'Calendar Editorial',
        group: 'calendar',
        title: 'Calendar Editorial',
        body: 'Apasă + pe orice zi pentru a programa un articol. Poți alege culoarea, ora și modul Easy sau Normal Compose.',
        selector: '[data-cms-side="activity"]'
      },
      dashboard: {
        badge: 'Dashboard',
        group: 'dashboard',
        title: 'Panou principal CMS',
        body: 'De aici ai acces rapid la toate modulele permise rolului tău și la ultimele activități din site.',
        selector: '[data-collection="dashboard"]'
      }
    };
    return map[group] || null;
  }

  document.getElementById('onbPrevBtn')?.addEventListener('click', () => {
    if (onbIdx > 0) { onbIdx--; renderOnboardingStep(); }
  });
  window.elsaToast = toast;
  window.elsaSwitchTab = switchTab;
  window.elsaRefreshHomeHub = () => { if (activeTab === 'browser' && homeViewMode === 'hub') renderHomeHub(); };
  window.getElsaActiveUser = () => getActiveUser();
  window.getElsaBrands = () => (Array.isArray(state.brands) ? state.brands : []);
  window.exitElsaDocStudio = () => {
    toggleSitePreviewMode(false);
    switchTab('browser');
  };
  window.elsaOpenSiteFromDocs = () => {
    switchTab('browser');
    toggleSitePreviewMode(true);
  };

  let customOnbDone = null;
  window.runCustomCoachTutorial = (steps, onDone) => {
    customOnbDone = typeof onDone === 'function' ? onDone : null;
    onbIsContextual = false;
    onbSteps = Array.isArray(steps) ? steps : [];
    onbIdx = 0;
    renderOnboardingStep();
  };

  document.getElementById('onbNextBtn')?.addEventListener('click', () => {
    if (onbIdx < onbSteps.length - 1) { onbIdx++; renderOnboardingStep(); }
    else {
      const celebrate = !onbIsContextual;
      const doneCb = customOnbDone;
      customOnbDone = null;
      closeOnboarding(!doneCb);
      if (doneCb) doneCb();
      if (celebrate) window.ELSAJam?.celebrateTutorialComplete?.();
    }
  });
  document.getElementById('onbSkipBtn')?.addEventListener('click', () => {
    const doneCb = customOnbDone;
    customOnbDone = null;
    closeOnboarding(!doneCb);
    if (doneCb) doneCb();
  });
  document.getElementById('floatingHelpBtn')?.addEventListener('click', () => {
    if (activeTab === 'docs') {
      const icnOpen = !document.getElementById('docsEditorShell')?.classList.contains('is-hidden');
      const customOpen = !document.getElementById('customDocEditorShell')?.classList.contains('is-hidden');
      if (icnOpen && window.ELSA_DOCS?.startTutorial) {
        window.ELSA_DOCS.startTutorial(true);
        return;
      }
      if (customOpen) {
        onbIsContextual = true;
        onbSteps = [{
          badge: 'Document custom',
          title: 'Editare, partajare & export',
          body: 'Editezi titlul și textul direct pe pagină (salvare automată și sincronizare live în Google Drive). Din bara de sus poți schimba vizibilitatea („Partajare”), exporta „Print / PDF” sau deschide o copie în „Google Docs”.',
          selector: '.cdoc-topbar'
        }];
        onbIdx = 0;
        renderOnboardingStep();
        return;
      }
      // On Documente Hub (#docsHubShell): show Documente Hub steps, NEVER the 20-step Materiale ICN editor guide!
      const allDocsSteps = buildTutorialSteps().filter(s => s.group === 'docs-hub');
      onbIsContextual = true;
      onbSteps = allDocsSteps.length ? allDocsSteps : [{
        badge: 'Documente',
        title: 'Spațiul de documente',
        body: 'Filtrează documentele între „Toate”, „Profil [ARIE]” și „Partajate” sau apasă „+ Document nou” pentru a crea un document nou.',
        selector: '.dhub-head'
      }];
      onbIdx = 0;
      renderOnboardingStep();
      return;
    }
    if (activeTab === 'projects') {
      window.ELSA_PM?.startTutorial(true);
      return;
    }
    const allSteps = buildTutorialSteps();
    let contextual = [];

    const adminOpen = !document.getElementById('adminModal')?.classList.contains('is-hidden');
    if (adminOpen) {
      const activeAdmTab = document.querySelector('[data-admin-tab].is-active')?.dataset.adminTab;
      contextual = allSteps.filter(s => s.group === 'admin' && (!activeAdmTab || s.adminTab === activeAdmTab));
      if (!contextual.length) contextual = allSteps.filter(s => s.group === 'admin');
    } else if (activeTab === 'browser') {
      const easyOpen = !document.getElementById('easyArticleCanvas')?.classList.contains('is-hidden');
      const pbOpen = !document.getElementById('pageBuilderCanvas')?.classList.contains('is-hidden');
      const grp = easyOpen ? 'easy-article' : pbOpen ? 'page-builder' : 'browser';
      contextual = allSteps.filter(s => s.group === grp);
    } else if (activeTab === 'review') {
      contextual = allSteps.filter(s => s.group === 'review');
    } else if (activeTab === 'cms') {
      const colGroup = activeCollection === 'article-editor' ? 'articles' : activeCollection;
      contextual = allSteps.filter(s => s.group === colGroup);
      if (!contextual.length) {
        const fb = getContextualFallbackStep(colGroup);
        if (fb) contextual = [fb];
      }
    }

    if (!contextual.length) {
      contextual = [{
        badge: 'Ajutor rapid',
        title: 'Ghid pentru secțiunea curentă',
        body: 'Nu există pași suplimentari pentru acest ecran. Poți relua oricând tutorialul complet apăsând pe numele tău → „Reia tutorialul”.',
        selector: '#openAccountBtn'
      }];
    }

    onbIsContextual = true;
    onbSteps = contextual;
    onbIdx = 0;
    renderOnboardingStep();
  });
  document.addEventListener('keydown', e => {
    const card = document.getElementById('coachCard');
    if (!card || card.classList.contains('is-hidden')) return;
    if (e.key === 'ArrowRight') {
      if (onbIdx < onbSteps.length - 1) { onbIdx++; renderOnboardingStep(); }
      else closeOnboarding(true);
    } else if (e.key === 'ArrowLeft' && onbIdx > 0) {
      onbIdx--; renderOnboardingStep();
    } else if (e.key === 'Escape') {
      closeOnboarding(true);
    }
  });
  window.addEventListener('resize', () => {
    const card = document.getElementById('coachCard');
    if (!card || card.classList.contains('is-hidden')) return;
    const step = onbSteps[onbIdx];
    const target = step?.selector ? document.querySelector(step.selector) : null;
    positionCoachCard(target && !target.classList.contains('is-hidden') ? target : null);
  });

  // ---------------- MANDAT & RESET (ADMIN ONLY) ----------------
  document.getElementById('previewTutorialNowBtn')?.addEventListener('click', () => {
    document.getElementById('adminModal').classList.add('is-hidden');
    startOnboarding(true);
  });

  document.getElementById('resetTutorialAllBtn')?.addEventListener('click', () => {
    if (!isFullAdminSession()) return toast('Doar Marketing și President pot reseta tutorialul.', 'warn');
    state.tutorialEpoch = (Number(state.tutorialEpoch) || 1) + 1;
    persist();
    api.saveMandateMetaToDrive(config, {
      tutorialEpoch: state.tutorialEpoch,
      currentMandate: state.currentMandate || '2026-2027'
    }).catch(() => {});
    toast(`Tutorial resetat pentru toți utilizatorii (versiunea ${state.tutorialEpoch})!`, 'success');
  });

  document.getElementById('executeMandateResetBtn')?.addEventListener('click', async () => {
    if (!isFullAdminSession()) return toast('Doar Marketing și President pot arhiva mandatul.', 'warn');
    const confirmTxt = (document.getElementById('mandateConfirmInput').value || '').trim().toUpperCase();
    if (confirmTxt !== 'RESET') {
      return toast('Scrie RESET în câmpul de confirmare pentru a continua.', 'warn');
    }
    const label = (document.getElementById('mandateArchiveLabel').value || '2026-2027').trim();

    // 1. Backup complet automat înainte de arhivare
    addBackup(`Pre-Reset Mandat ${label}`);

    // 2. Arhivăm toți membrii actuali din National Board în Former Board History
    const outgoingMembers = (state.nationalBoard || [])
      .filter(m => m && (m.name || '').trim())
      .map(m => ({ role: m.role, name: m.name.trim(), linkedin: m.linkedin || '' }));

    if (outgoingMembers.length) {
      if (!Array.isArray(state.formerBoards)) state.formerBoards = [];
      state.formerBoards.unshift({
        year: label,
        members: outgoingMembers
      });
    }

    // 3. Resetăm sloturile din National Board (păstrăm funcțiile, emailurile și ordinea!)
    state.nationalBoard = (state.nationalBoard || []).map(m => ({
      id: m.id,
      role: m.role,
      email: m.email,
      name: '',
      imgUrl: '',
      linkedin: ''
    }));

    // 4. Incrementăm tutorialEpoch ca noua generație să treacă prin setup
    state.tutorialEpoch = (Number(state.tutorialEpoch) || 1) + 1;
    state.currentMandate = label;
    document.getElementById('mandateConfirmInput').value = '';
    persist();

    // 5. Sincronizăm metadata și Former Board live dacă există conexiune Google
    api.saveMandateMetaToDrive(config, {
      tutorialEpoch: state.tutorialEpoch,
      currentMandate: state.currentMandate
    }).catch(() => {});

    if (api.accessToken && config.blogId) {
      pushStaticPage('istoric-membrii-bn', 'Former Board Members', api.compileFormerBoardsHtml(state.formerBoards), { allowCreate: false }).catch(() => {});
    }

    document.getElementById('adminModal').classList.add('is-hidden');
    if (activeTab === 'cms') renderCmsMain();
    toast(`Mandatul ${label} a fost arhivat în Former Board History (${outgoingMembers.length} membri), BN resetat și tutorialul reactivat!`, 'success');
  });

  // ---------------- AUTH GATE (WHITELIST STRICT PE CELE 11 ADRESE BN + ASISTENȚI INVITAȚI · SESIUNE 12H) ----------------
  let sessionExpiryTimer = null;

  function isAllowedElsaEmail(email) {
    const e = (email || '').toLowerCase().trim();
    if (!e || e === 'admin@ro.elsa.org') return false;
    if (window.ELSA_EMAIL_PROFILES && Object.prototype.hasOwnProperty.call(window.ELSA_EMAIL_PROFILES, e)) return true;
    return (state.users || []).some(u => (u.email || '').toLowerCase().trim() === e);
  }

  function ensureUserForEmail(emailLow) {
    authenticatedEmail = emailLow;
    const profile = window.ELSA_EMAIL_PROFILES[emailLow];
    let matched = state.users.find(u => (u.email || '').toLowerCase() === emailLow);
    if (!matched && profile) {
      matched = { id: 'u-' + Date.now(), name: profile.name, email: emailLow, role: profile.role, initials: profile.initials };
      state.users.push(matched);
    }
    if (matched) activeUserId = matched.id;
    return { matched, profile: profile || getActiveProfile() };
  }

  function scheduleSessionExpiry(session) {
    if (sessionExpiryTimer) clearTimeout(sessionExpiryTimer);
    if (!session || !session.expiresAt) return;
    const msLeft = session.expiresAt - Date.now();
    if (msLeft <= 0) {
      api.clearStoredSession();
      document.body.classList.add('is-locked');
      const st = document.getElementById('authGateStatus');
      if (st) { st.textContent = 'Sesiunea de 12 ore a expirat. Reconectează-te cu Google.'; st.className = 'auth-status is-info'; }
      return;
    }
    sessionExpiryTimer = setTimeout(() => {
      api.clearStoredSession();
      document.body.classList.add('is-locked');
      const st = document.getElementById('authGateStatus');
      if (st) { st.textContent = 'Sesiunea de 12 ore a expirat. Reconectează-te cu Google.'; st.className = 'auth-status is-info'; }
    }, Math.min(msLeft, 2147483647));
  }

  async function syncBloggerAndDriveQuietly() {
    if (!api.accessToken) return;
    try {
      const synced = await api.syncFromBlogger(config, window.ELSA_AREAS, state.projects);
      config.blogId = synced.blogId;
      if (synced.articles.length) state.articles = synced.articles;
      if (synced.pages.length) state.pages = synced.pages;
      const drv = await api.syncCmsDataWithDrive(config, state);
      config.driveFolderId = drv.rootId;
      persist();
      if (activeTab === 'cms') renderCmsMain();
      if (activeTab === 'projects') window.ELSA_PM?.render?.();
      if (activeTab === 'review') renderReview();
    } catch (err) {
      // Nu blocăm sesiunea la o eroare temporară de rețea
      toast(err.message, 'warn');
    }
  }

  async function completeAuthenticatedSession(statusEl) {
    const setGateMsg = (txt, isInfo = false) => {
      if (!statusEl) return;
      statusEl.textContent = txt;
      statusEl.className = isInfo ? 'auth-status is-info' : 'auth-status';
    };

    const gUser = await api.fetchGoogleUserInfo();
    const emailLow = (gUser?.email || '').toLowerCase().trim();
    if (!emailLow || !isAllowedElsaEmail(emailLow)) {
      api.clearStoredSession();
      document.body.classList.add('is-locked');
      setGateMsg(`Acces respins (${emailLow || 'cont necunoscut'}). Doar adresele oficiale ale Biroului Național ELSA România au acces în consolă.`);
      return false;
    }

    const { matched, profile } = ensureUserForEmail(emailLow);
    if (gUser && gUser.picture && matched) {
      matched.picture = gUser.picture;
    }
    const session = api.saveStoredSession(emailLow, Object.assign({}, profile, { picture: gUser?.picture || '' }));
    scheduleSessionExpiry(session);

    setGateMsg('Se încarcă datele ELSA România...', true);
    await syncBloggerAndDriveQuietly();
    window.ELSA_DOCS?.startCustomDocsSync?.();

    document.body.classList.remove('is-locked');
    refreshCounters();
    renderBrowserPreview();
    setTimeout(() => startOnboarding(false), 350);
    return true;
  }

  document.getElementById('authGateLoginBtn')?.addEventListener('click', async () => {
    const btn = document.getElementById('authGateLoginBtn');
    const lbl = document.getElementById('authGateBtnLabel');
    const statusEl = document.getElementById('authGateStatus');
    btn.disabled = true;
    lbl.textContent = 'Se conectează...';
    if (statusEl) statusEl.classList.add('is-hidden');
    try {
      await api.connectGoogleOAuth(config, { silent: false });
      await completeAuthenticatedSession(statusEl);
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = err.message || 'Autentificarea a eșuat.';
        statusEl.className = 'auth-status';
      }
    } finally {
      btn.disabled = false;
      lbl.textContent = 'Conectează-te cu Google';
    }
  });

  // Verificare expirare sesiune la revenirea în tab (după sleep / 12h)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (document.body.classList.contains('is-locked')) return;
    const sess = api.loadStoredSession();
    if (!sess || !isAllowedElsaEmail(sess.email)) {
      api.clearStoredSession();
      document.body.classList.add('is-locked');
      const st = document.getElementById('authGateStatus');
      if (st) { st.textContent = 'Sesiunea de 12 ore a expirat. Reconectează-te cu Google.'; st.className = 'auth-status is-info'; }
    } else {
      scheduleSessionExpiry(sess);
    }
  });

  // La încărcare: dacă există o sesiune validă (<12h) pentru un email oficial BN, intrăm INSTANT fără login screen!
  (async function bootstrapAuth() {
    const session = api.loadStoredSession();
    if (session && isAllowedElsaEmail(session.email)) {
      ensureUserForEmail(session.email);
      document.body.classList.remove('is-locked');
      scheduleSessionExpiry(session);
      refreshCounters();
      renderHomeHub();

      // În fundal: sincronizăm Blogger + Drive (sau reîmprospătăm silențios tokenul Google dacă a trecut >1h)
      if (!api.accessToken) {
        try {
          await api.connectGoogleOAuth(config, { silent: true, loginHint: session.email });
          refreshCounters();
        } catch (e) {
          // Tokenul Google de 1h poate fi reîmprospătat cu un click pe „Reconectează Google” fără pierdere de date
        }
      }
      if (api.accessToken) {
        syncBloggerAndDriveQuietly();
        window.ELSA_DOCS?.startCustomDocsSync?.();
        // Actualizăm poza Google și în sesiunile deja salvate (fără relogin)
        if (!session.picture) {
          api.fetchGoogleUserInfo().then(gUser => {
            if (gUser && gUser.picture) {
              const u = state.users.find(x => (x.email || '').toLowerCase() === session.email);
              if (u) u.picture = gUser.picture;
              api.saveStoredSession(session.email, Object.assign({}, session, { picture: gUser.picture }));
              persist();
            }
          }).catch(() => {});
        }
      }
      return;
    }

    // Fallback: dacă există un token valid dar fără obiect session (migrare de la versiunea anterioară)
    if (api.accessToken) {
      const statusEl = document.getElementById('authGateStatus');
      if (statusEl) { statusEl.textContent = 'Se verifică sesiunea ELSA...'; statusEl.className = 'auth-status is-info'; }
      const ok = await completeAuthenticatedSession(statusEl);
      if (!ok) document.body.classList.add('is-locked');
    } else {
      api.clearStoredSession();
      document.body.classList.add('is-locked');
    }
  })();

  document.getElementById('sharePreviewBtn')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(config.blogUrl || 'https://elsaromania.blogspot.com/');
    toast('Link preview copiat!', 'success');
  });

  refreshCounters();
  renderHomeHub();
  if (!document.body.classList.contains('is-locked')) {
    setTimeout(() => startOnboarding(false), 450);
  }
})();
