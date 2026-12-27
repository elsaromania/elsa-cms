// Toate editoarele dedicate pentru paginile și modulele existente din theme.xml.
// Zero prompt()-uri native; conversie WebP automată pe toate imaginile; push direct pe Blogger.

(function () {
  const api = window.ELSA_API;
  const esc = api.escapeHtml;

  // Blocurile de cod HTML generat sunt ascunse din interfața editorială (disponibile doar în Files → Advanced).
  function htmlAccordion() { return ''; }
  function wireCopyBtn() {}

  async function handleWebpFile(file, ctx, options = {}) {
    ctx.toast(`Se optimizează „${file.name}” în WebP...`);
    const res = await api.uploadWebpImage(file, ctx.getConfig(), options);
    ctx.state.media.unshift({
      id: res.id,
      name: res.name,
      folder: ctx.state.folders[0] || 'media',
      size: res.size,
      url: res.url
    });
    ctx.persist();
    ctx.toast(`WebP pregătit (${res.summary})`, 'success');
    return res.url;
  }

  // ===================== 1. NATIONAL DOCUMENTS (SCOPED PE ARIE DUPĂ EMAIL) =====================
  function renderDocuments(container, ctx) {
    const { state } = ctx;
    const allowedDocAreas = ctx.getAllowedDocAreas ? ctx.getAllowedDocAreas() : '*';
    const isScoped = Array.isArray(allowedDocAreas);
    const availableAreas = isScoped
      ? window.ELSA_AREAS.filter(a => allowedDocAreas.includes(a.code))
      : window.ELSA_AREAS;

    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>National Documents ${isScoped ? `<span class="badge-soft">Acces: ${esc(allowedDocAreas.join(', '))}</span>` : ''}</h1>
          <p class="muted small">${isScoped ? `Vezi și editezi documentele aferente ariei ${esc(allowedDocAreas.join(', '))}.` : 'Adaugă, editează sau etichetează documentele pe toate ariile și categoriile.'}</p>
        </div>
        <div class="head-actions">
          <button class="btn-secondary" id="btnAddDoc" type="button">+ Adaugă document</button>
          <button class="btn-primary" id="pushDocsBloggerBtn" type="button">Publish</button>
        </div>
      </div>

      <div class="filter-bar">
        <input id="docsSearchIn" type="search" placeholder="Caută după titlu, categorie sau tag..." aria-label="Caută document" />
        <select id="docsDeptFilter" aria-label="Filtrează după arie" ${isScoped && availableAreas.length === 1 ? 'disabled' : ''}>
          ${!isScoped ? '<option value="">Toate ariile</option>' : ''}
          ${availableAreas.map(a => `<option value="${a.code}">${a.code} · ${a.name}</option>`).join('')}
        </select>
      </div>

      <table class="list-table">
        <thead><tr><th>Arie</th><th>Categorie / Filtru</th><th>Titlu &amp; Taguri</th><th>Link Drive</th><th></th></tr></thead>
        <tbody id="docsTbody"></tbody>
      </table>
    `;

    const tbody = container.querySelector('#docsTbody');
    const searchIn = container.querySelector('#docsSearchIn');
    const deptSel = container.querySelector('#docsDeptFilter');

    function openDocForm(existing = null) {
      const defaultDept = existing?.dept || (availableAreas[0]?.code || 'IM');
      ctx.openFormModal(existing ? `Editează document` : 'Document nou', [
        { name: 'title', label: 'Titlu document', required: true, value: existing?.title || '', placeholder: 'Ex: Statutul ELSA România 2026' },
        { name: 'dept', label: 'Arie', type: 'select', options: availableAreas.map(a => ({ value: a.code, label: `${a.code} · ${a.name}` })), value: defaultDept },
        { name: 'filter', label: 'Categorie / Filtru', required: true, value: existing?.filter || 'Ghiduri' },
        { name: 'tags', label: 'Taguri (separate prin virgulă)', value: (existing?.tags || []).join(', '), placeholder: 'Ex: GDPR, 2026, Oficial' },
        { name: 'url', label: 'Link Google Drive (PDF)', type: 'url', required: true, value: existing?.url || '', placeholder: 'https://drive.google.com/file/d/...' }
      ], vals => {
        const finalDept = isScoped && !allowedDocAreas.includes(vals.dept) ? allowedDocAreas[0] : vals.dept;
        const parsedTags = (vals.tags || '').split(',').map(t => t.replace(/^#/, '').trim()).filter(Boolean);
        const payload = {
          id: existing ? existing.id : ('doc-' + Date.now()),
          title: vals.title,
          dept: finalDept,
          filter: vals.filter,
          tags: parsedTags,
          url: vals.url
        };
        if (existing) Object.assign(existing, payload);
        else state.documents.push(payload);
        ctx.addBackup(`National Documents: ${payload.title}`);
        ctx.persist();
        renderDocuments(container, ctx);
        ctx.toast(existing ? 'Document actualizat!' : 'Document adăugat!', 'success');
      });
    }

    function drawRows() {
      const q = (searchIn.value || '').toLowerCase();
      const dept = deptSel.value;
      const rows = state.documents.filter(d => {
        if (isScoped && !allowedDocAreas.includes(d.dept)) return false;
        if (dept && d.dept !== dept) return false;
        if (!q) return true;
        return d.title.toLowerCase().includes(q) || d.filter.toLowerCase().includes(q) || (d.tags || []).some(t => t.toLowerCase().includes(q));
      });
      tbody.innerHTML = rows.map(d => `
        <tr>
          <td><span class="badge-soft">${esc(d.dept)}</span></td>
          <td>${esc(d.filter)}</td>
          <td>
            <strong>${esc(d.title)}</strong>
            ${(d.tags || []).length ? `<div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:4px;">${d.tags.map(t => `<span class="badge-soft">#${esc(t)}</span>`).join('')}</div>` : ''}
          </td>
          <td><code>${esc(d.url)}</code></td>
          <td>
            <div class="panel-actions" style="justify-content:flex-end;">
              <button class="btn-secondary btn-sm" data-edit-doc="${d.id}" type="button">Editează</button>
              <button class="btn-danger btn-sm" data-del-doc="${d.id}" type="button">Șterge</button>
            </div>
          </td>
        </tr>
      `).join('') || '<tr><td colspan="5" class="muted">Niciun document găsit în aria ta.</td></tr>';

      tbody.querySelectorAll('[data-edit-doc]').forEach(b => {
        b.addEventListener('click', () => openDocForm(state.documents.find(x => x.id === b.dataset.editDoc)));
      });
      tbody.querySelectorAll('[data-del-doc]').forEach(b => {
        b.addEventListener('click', () => {
          state.documents = state.documents.filter(x => x.id !== b.dataset.delDoc);
          ctx.addBackup('National Documents');
          ctx.persist();
          renderDocuments(container, ctx);
        });
      });
    }

    searchIn.addEventListener('input', drawRows);
    deptSel.addEventListener('change', drawRows);
    drawRows();

    container.querySelector('#btnAddDoc').addEventListener('click', () => openDocForm(null));
    container.querySelector('#pushDocsBloggerBtn').addEventListener('click', () =>
      ctx.pushStaticPage('national-documents', 'National Documents', api.compileDocumentsHtml(state.documents))
    );
  }

  // ===================== 2. PROJECT CARDS =====================
  function renderProjects(container, ctx) {
    const { state } = ctx;
    const renderPreview = p => `
      <div class="pc-preview-frame">
        ${p.imgUrl ? `<img src="${esc(p.imgUrl)}" alt="${esc(p.label)}" />` : `<div style="height:100%;display:flex;align-items:center;justify-content:center;color:#748099;font-size:12px;">Fără imagine</div>`}
        <span class="pc-preview-btn" style="background:${esc(p.btnBg || '#FFFFFF')};color:${esc(p.btnColor || '#0A3087')};">${esc(p.btnText || 'About project')}</span>
      </div>`;

    const htmlOut = api.compileProjectCardsHtml(state.projects);
    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>Project Cards</h1>
          <p class="muted small">Definește imaginea, linkul și tag-ul care atașează automat cardul pe articole (conversie <strong>WebP</strong> automată).</p>
        </div>
        <div class="head-actions">
          <button class="btn-secondary" id="pushPrjBloggerBtn" type="button">Publish</button>
          <button class="btn-primary" id="btnAddProject" type="button">+ Project Card nou</button>
        </div>
      </div>

      <div class="editor-card is-hidden" id="projectEditorBox" style="margin-bottom:18px;">
        <div class="card-head">
          <h3 id="prjEditorTitle">Project Card nou</h3>
          <button class="btn-secondary btn-sm" id="prjCancelBtn" type="button">Închide</button>
        </div>
        <div class="editor-layout">
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="form-grid-2">
              <label class="field"><span>Tag / Etichetă proiect</span><input type="text" id="prjLabel" placeholder="Ex: ELSA Law Review" /></label>
              <label class="field"><span>Link pagina proiectului</span><input type="text" id="prjHref" placeholder="/p/elsa-law-review.html" /></label>
            </div>
            <label class="field">
              <span>Imagine card (URL sau upload WebP automat)</span>
              <div class="input-with-upload">
                <input type="text" id="prjImgUrl" placeholder="https://..." />
                <label class="btn-secondary btn-sm file-upload-label">↑ WebP<input type="file" id="prjImgFile" accept="image/*" hidden /></label>
              </div>
            </label>
            <div class="form-grid-3">
              <label class="field"><span>Etichetă buton</span><input type="text" id="prjBtnText" value="About project" /></label>
              <label class="field"><span>Culoare fundal buton</span><div class="color-input-row"><input type="color" id="prjBtnBgPick" value="#FFFFFF" /><input type="text" id="prjBtnBg" value="#FFFFFF" /></div></label>
              <label class="field"><span>Culoare text buton</span><div class="color-input-row"><input type="color" id="prjBtnColorPick" value="#0A3087" /><input type="text" id="prjBtnColor" value="#0A3087" /></div></label>
            </div>
            <div class="panel-actions"><button class="btn-primary" id="prjSaveBtn" type="button">Salvează cardul</button></div>
          </div>
          <div>
            <div class="muted small" style="margin-bottom:6px;">Preview live:</div>
            <div id="prjLivePreview">${renderPreview({ label: 'Preview', btnText: 'About project', btnBg: '#FFFFFF', btnColor: '#0A3087', imgUrl: '' })}</div>
          </div>
        </div>
      </div>

      <div class="cms-cards-grid" style="grid-template-columns:repeat(auto-fill,minmax(265px,1fr));">
        ${state.projects.map(p => `
          <div class="panel-card">
            ${renderPreview(p)}
            <div>
              <h3>${esc(p.label)}</h3>
              <p class="muted small">Tag: <span class="badge-soft">${esc(p.label)}</span></p>
              <p class="muted small" style="margin-top:4px;">Link: <code>${esc(p.href)}</code></p>
            </div>
            <div class="panel-actions">
              <button class="btn-secondary btn-sm" data-edit-prj="${p.id}" type="button">Editează</button>
              <button class="btn-danger btn-sm" data-del-prj="${p.id}" type="button">Șterge</button>
            </div>
          </div>
        `).join('')}
      </div>
      ${htmlAccordion('/p/project-cards.html', htmlOut, 'copyPrjHtmlBtn')}
    `;

    const edBox = container.querySelector('#projectEditorBox');
    const inLabel = container.querySelector('#prjLabel');
    const inHref = container.querySelector('#prjHref');
    const inImg = container.querySelector('#prjImgUrl');
    const inFile = container.querySelector('#prjImgFile');
    const inBtnTxt = container.querySelector('#prjBtnText');
    const inBg = container.querySelector('#prjBtnBg');
    const inBgPick = container.querySelector('#prjBtnBgPick');
    const inCol = container.querySelector('#prjBtnColor');
    const inColPick = container.querySelector('#prjBtnColorPick');
    const livePrev = container.querySelector('#prjLivePreview');
    let editingId = null;

    const refreshPrev = () => {
      livePrev.innerHTML = renderPreview({
        label: inLabel.value.trim() || 'Proiect',
        imgUrl: inImg.value.trim(),
        btnText: inBtnTxt.value.trim() || 'About project',
        btnBg: inBg.value.trim() || '#FFFFFF',
        btnColor: inCol.value.trim() || '#0A3087'
      });
    };

    const openEditor = prj => {
      editingId = prj ? prj.id : null;
      container.querySelector('#prjEditorTitle').textContent = prj ? `Editează: ${prj.label}` : 'Project Card nou';
      inLabel.value = prj?.label || '';
      inHref.value = prj?.href || '';
      inImg.value = prj?.imgUrl || '';
      inBtnTxt.value = prj?.btnText || 'About project';
      inBg.value = prj?.btnBg || '#FFFFFF';
      inBgPick.value = /^#[0-9a-f]{6}$/i.test(inBg.value) ? inBg.value : '#FFFFFF';
      inCol.value = prj?.btnColor || '#0A3087';
      inColPick.value = /^#[0-9a-f]{6}$/i.test(inCol.value) ? inCol.value : '#0A3087';
      inFile.value = '';
      refreshPrev();
      edBox.classList.remove('is-hidden');
    };

    [inLabel, inImg, inBtnTxt, inBg, inCol].forEach(el => el.addEventListener('input', refreshPrev));
    inBgPick.addEventListener('input', () => { inBg.value = inBgPick.value.toUpperCase(); refreshPrev(); });
    inColPick.addEventListener('input', () => { inCol.value = inColPick.value.toUpperCase(); refreshPrev(); });
    inFile.addEventListener('change', async () => {
      const file = inFile.files?.[0];
      if (!file) return;
      try {
        inImg.value = await handleWebpFile(file, ctx, { maxWidth: 1000, quality: 0.85 });
        refreshPrev();
      } catch (err) { ctx.toast(err.message, 'warn'); }
    });

    container.querySelector('#btnAddProject').addEventListener('click', () => openEditor(null));
    container.querySelector('#prjCancelBtn').addEventListener('click', () => edBox.classList.add('is-hidden'));
    container.querySelector('#prjSaveBtn').addEventListener('click', () => {
      const label = inLabel.value.trim();
      if (!label) return ctx.toast('Introdu tag-ul proiectului.', 'warn');
      const payload = {
        id: editingId || ('prj-' + Date.now()),
        label,
        href: inHref.value.trim() || ('/p/' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.html'),
        imgUrl: inImg.value.trim(),
        btnText: inBtnTxt.value.trim() || 'About project',
        btnBg: inBg.value.trim() || '#FFFFFF',
        btnColor: inCol.value.trim() || '#0A3087'
      };
      const idx = state.projects.findIndex(x => x.id === payload.id);
      if (idx >= 0) state.projects[idx] = payload;
      else state.projects.push(payload);
      ctx.addBackup(`Project Card: ${label}`);
      ctx.persist();
      renderProjects(container, ctx);
      ctx.toast(`Cardul „${label}” a fost salvat!`, 'success');
    });

    container.querySelectorAll('[data-edit-prj]').forEach(b => b.addEventListener('click', () => openEditor(state.projects.find(x => x.id === b.dataset.editPrj))));
    container.querySelectorAll('[data-del-prj]').forEach(b => b.addEventListener('click', () => {
      state.projects = state.projects.filter(x => x.id !== b.dataset.delPrj);
      ctx.persist();
      renderProjects(container, ctx);
    }));
    container.querySelector('#pushPrjBloggerBtn').addEventListener('click', () => ctx.pushStaticPage('project-cards', 'Project Cards', htmlOut));
    wireCopyBtn(container, 'copyPrjHtmlBtn', htmlOut, ctx.toast);
  }

  // ===================== 3. NATIONAL BOARD (BN) =====================
  function renderBoard(container, ctx) {
    const { state } = ctx;
    const htmlOut = api.compileNationalBoardHtml(state.nationalBoard);
    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>National Board (BN)</h1>
          <p class="muted small">Membrii actuali ai Biroului Național (portretele încărcate se convertesc automat în <strong>WebP</strong>).</p>
        </div>
        <button class="btn-primary" id="btnAddNb" type="button">+ Adaugă membru BN</button>
      </div>

      <div class="cms-cards-grid" style="grid-template-columns:repeat(auto-fill,minmax(255px,1fr));">
        ${state.nationalBoard.map(m => `
          <div class="panel-card">
            <div style="height:150px;border-radius:8px;overflow:hidden;background:var(--bg-input);">
              ${m.imgUrl ? `<img src="${esc(m.imgUrl)}" alt="${esc(m.name)}" style="width:100%;height:100%;object-fit:cover;"/>` : ''}
            </div>
            <div>
              <h3>${esc(m.role)}</h3>
              <p style="color:#93c5fd;font-weight:600;">${esc(m.name)}</p>
              <p class="muted small">${esc(m.email)}</p>
            </div>
            <div class="panel-actions">
              <button class="btn-secondary btn-sm" data-edit-nb="${m.id}" type="button">Editează</button>
              <label class="btn-secondary btn-sm file-upload-label">↑ Poză<input type="file" accept="image/*" data-nb-img="${m.id}" hidden /></label>
              <button class="btn-danger btn-sm" data-del-nb="${m.id}" type="button" aria-label="Șterge ${esc(m.role)}">Șterge</button>
            </div>
          </div>
        `).join('')}
      </div>
      ${htmlAccordion('secțiune National Board din /p/elsa-romania.html', htmlOut, 'copyNbHtmlBtn')}
    `;

    const openNbForm = (m = null) => {
      ctx.openFormModal(m ? `Editează: ${m.role}` : 'Membru National Board', [
        { name: 'role', label: 'Funcție', required: true, value: m?.role || '', placeholder: 'Ex: VP Academic Activities' },
        { name: 'name', label: 'Nume complet', required: true, value: m?.name || '' },
        { name: 'email', label: 'Email oficial', type: 'email', value: m?.email || 'office@ro.elsa.org' },
        { name: 'linkedin', label: 'LinkedIn URL (opțional)', type: 'url', value: m?.linkedin || '' },
        { name: 'imgUrl', label: 'URL Portret (opțional)', type: 'url', value: m?.imgUrl || '' }
      ], vals => {
        if (m) Object.assign(m, vals);
        else state.nationalBoard.push({ id: 'nb-' + Date.now(), ...vals });
        ctx.addBackup(`National Board: ${vals.role}`);
        ctx.persist();
        renderBoard(container, ctx);
        ctx.toast('National Board actualizat!', 'success');
      });
    };

    container.querySelector('#btnAddNb').addEventListener('click', () => openNbForm(null));
    container.querySelectorAll('[data-edit-nb]').forEach(b => b.addEventListener('click', () => openNbForm(state.nationalBoard.find(x => x.id === b.dataset.editNb))));
    container.querySelectorAll('[data-del-nb]').forEach(b => b.addEventListener('click', () => {
      state.nationalBoard = state.nationalBoard.filter(x => x.id !== b.dataset.delNb);
      ctx.persist();
      renderBoard(container, ctx);
    }));
    container.querySelectorAll('[data-nb-img]').forEach(inp => {
      inp.addEventListener('change', async () => {
        const file = inp.files?.[0];
        const m = state.nationalBoard.find(x => x.id === inp.dataset.nbImg);
        if (!file || !m) return;
        try {
          m.imgUrl = await handleWebpFile(file, ctx, { maxWidth: 800, quality: 0.85 });
          ctx.persist();
          renderBoard(container, ctx);
        } catch (err) { ctx.toast(err.message, 'warn'); }
      });
    });
    wireCopyBtn(container, 'copyNbHtmlBtn', htmlOut, ctx.toast);
  }

  // ===================== 4. NATIONAL TEAM =====================
  function renderNationalTeam(container, ctx) {
    const { state } = ctx;
    const htmlOut = api.compileNationalTeamHtml(state.nationalTeam);
    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>National Team</h1>
          <p class="muted small">Directori și asistenți pe departamente (compatibil cu tab-urile <code>.nt-panel</code>).</p>
        </div>
        <button class="btn-primary" id="btnAddTeamDept" type="button">+ Adaugă departament</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px;">
        ${state.nationalTeam.map((g, gi) => `
          <div class="panel-card">
            <div class="card-head">
              <h3>Departament: ${esc(g.dept)}</h3>
              <div class="panel-actions">
                <button class="btn-secondary btn-sm" data-add-tm="${gi}" type="button">+ Membru</button>
                <button class="btn-danger btn-sm" data-del-dept="${gi}" type="button">Șterge dept.</button>
              </div>
            </div>
            <table class="list-table nt-aligned-table">
              <colgroup><col style="width:48%"/><col style="width:38%"/><col style="width:14%"/></colgroup>
              <thead><tr><th>Funcție</th><th>Nume</th><th style="text-align:right;"></th></tr></thead>
              <tbody>
                ${(g.members || []).map((m, mi) => `
                  <tr><td>${esc(m.role)}</td><td><strong>${esc(m.name)}</strong></td><td style="text-align:right;"><button class="btn-danger btn-sm" data-del-tm="${gi}:${mi}" type="button">Șterge</button></td></tr>
                `).join('') || '<tr><td colspan="3" class="muted">Niciun membru în acest departament.</td></tr>'}
              </tbody>
            </table>
          </div>
        `).join('')}
      </div>
      ${htmlAccordion('secțiune National Team din /p/elsa-romania.html', htmlOut, 'copyNtHtmlBtn')}
    `;

    container.querySelector('#btnAddTeamDept').addEventListener('click', () => {
      ctx.openFormModal('Departament nou', [
        { name: 'dept', label: 'Cod departament', required: true, placeholder: 'Ex: HR, FR, BEE' }
      ], vals => {
        state.nationalTeam.push({ dept: vals.dept.toUpperCase(), members: [] });
        ctx.persist();
        renderNationalTeam(container, ctx);
      });
    });
    container.querySelectorAll('[data-add-tm]').forEach(b => b.addEventListener('click', () => {
      const gi = Number(b.dataset.addTm);
      ctx.openFormModal(`Membru nou (${state.nationalTeam[gi].dept})`, [
        { name: 'role', label: 'Funcție', required: true, placeholder: 'Ex: Director Marketing' },
        { name: 'name', label: 'Nume complet', required: true }
      ], vals => {
        state.nationalTeam[gi].members.push(vals);
        ctx.persist();
        renderNationalTeam(container, ctx);
      });
    }));
    container.querySelectorAll('[data-del-tm]').forEach(b => b.addEventListener('click', () => {
      const [gi, mi] = b.dataset.delTm.split(':').map(Number);
      state.nationalTeam[gi].members.splice(mi, 1);
      ctx.persist();
      renderNationalTeam(container, ctx);
    }));
    container.querySelectorAll('[data-del-dept]').forEach(b => b.addEventListener('click', () => {
      state.nationalTeam.splice(Number(b.dataset.delDept), 1);
      ctx.persist();
      renderNationalTeam(container, ctx);
    }));
    wireCopyBtn(container, 'copyNtHtmlBtn', htmlOut, ctx.toast);
  }

  // ===================== 5. FORMER BOARD HISTORY =====================
  const FB_ROLE_OPTIONS = [
    'President',
    'Secretary General',
    'Treasurer',
    'VP Academic Activities',
    'VP Seminars & Conferences',
    'VP Professional Development',
    'VP Marketing',
    'VP Human Resources',
    'Director for Competitions',
    'Director for Fundraising',
    'Director for Public Relations'
  ];
  const fbExpandedTerms = new Set();
  let fbInitDone = false;

  function renderFormerBoard(container, ctx) {
    const { state } = ctx;
    if (!fbInitDone && state.formerBoards.length) {
      fbExpandedTerms.add(0);
      fbInitDone = true;
    }
    const htmlOut = api.compileFormerBoardsHtml(state.formerBoards);
    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>Former Board History</h1>
          <p class="muted small">Mandatele anterioare ale Biroului Național (<code>/p/istoric-membrii-bn.html</code>) · ${state.formerBoards.length} mandate.</p>
        </div>
        <div class="head-actions">
          <button class="btn-secondary btn-sm" id="fbExpandAllBtn" type="button">Extinde toate</button>
          <button class="btn-secondary btn-sm" id="fbCollapseAllBtn" type="button">Restrânge toate</button>
          <button class="btn-secondary" id="pushFbBloggerBtn" type="button">Publish</button>
          <button class="btn-primary" id="btnAddTerm" type="button">+ Adaugă mandat</button>
        </div>
      </div>
      <div class="fb-accordion-list" id="fbTermsList">
        ${state.formerBoards.map((b, bi) => {
          const isOpen = fbExpandedTerms.has(bi);
          const count = (b.members || []).length;
          return `
          <div class="panel-card fb-term-card ${isOpen ? 'is-open' : 'is-collapsed'}" draggable="true" data-fb-term-idx="${bi}">
            <div class="fb-term-head" data-toggle-fb="${bi}" role="button" tabindex="0" aria-expanded="${isOpen}">
              <div class="fb-term-title">
                <span class="hf-grip-handle" title="Trage mandatul pentru a reordona" aria-label="Reordonează mandatul ${esc(b.year)}">${GRIP_SVG}</span>
                <svg class="fb-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 18 15 12 9 6"/></svg>
                <h3>Mandat ${esc(b.year)}</h3>
                <span class="badge-soft">${count} ${count === 1 ? 'membru' : 'membri'}</span>
              </div>
              <div class="panel-actions" style="gap:6px;">
                <button class="btn-secondary btn-sm" data-edit-term="${bi}" type="button">Editează</button>
                <button class="btn-secondary btn-sm" data-add-fm="${bi}" type="button">+ Adaugă membru</button>
              </div>
            </div>
            <div class="fb-term-body">
              <table class="list-table">
                <thead><tr><th style="width:36px;"></th><th>Funcție</th><th>Nume</th><th>LinkedIn</th><th style="text-align:right;">Acțiuni</th></tr></thead>
                <tbody data-fb-members-body="${bi}">
                  ${(b.members || []).map((m, mi) => `
                    <tr class="fb-member-row" draggable="true" data-fb-m-bi="${bi}" data-fb-m-mi="${mi}">
                      <td><span class="hf-grip-handle is-sub" title="Trage pentru a reordona">${GRIP_SVG}</span></td>
                      <td>${esc(m.role)}</td>
                      <td><strong>${esc(m.name)}</strong></td>
                      <td class="muted small">${m.linkedin ? esc(m.linkedin) : '—'}</td>
                      <td style="text-align:right;">
                        <div class="panel-actions" style="justify-content:flex-end;gap:6px;">
                          <button class="btn-secondary btn-sm" data-edit-fm="${bi}:${mi}" type="button">Editează</button>
                          <button class="btn-danger btn-sm" data-del-fm="${bi}:${mi}" type="button">Șterge</button>
                        </div>
                      </td>
                    </tr>
                  `).join('') || '<tr><td colspan="5" class="muted">Niciun membru adăugat.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>`;
        }).join('')}
      </div>
      ${htmlAccordion('/p/istoric-membrii-bn.html', htmlOut, 'copyFbHtmlBtn')}
    `;

    container.querySelectorAll('[data-toggle-fb]').forEach(head => {
      const toggle = e => {
        if (e.target.closest('[data-add-fm], [data-edit-term], .hf-grip-handle')) return;
        const bi = Number(head.dataset.toggleFb);
        if (fbExpandedTerms.has(bi)) fbExpandedTerms.delete(bi);
        else fbExpandedTerms.add(bi);
        renderFormerBoard(container, ctx);
      };
      head.addEventListener('click', toggle);
      head.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(e); } });
    });

    // Drag & Drop reordonare mandate
    let dragTermIdx = null;
    container.querySelectorAll('.fb-term-card[data-fb-term-idx]').forEach(card => {
      card.addEventListener('dragstart', e => {
        if (e.target.closest('.fb-member-row')) return;
        dragTermIdx = Number(card.dataset.fbTermIdx);
        card.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', `term:${dragTermIdx}`);
      });
      card.addEventListener('dragend', () => {
        dragTermIdx = null;
        container.querySelectorAll('.fb-term-card').forEach(c => c.classList.remove('is-dragging', 'is-drag-over'));
      });
      card.addEventListener('dragover', e => {
        if (dragTermIdx === null) return;
        e.preventDefault();
        card.classList.add('is-drag-over');
      });
      card.addEventListener('dragleave', () => card.classList.remove('is-drag-over'));
      card.addEventListener('drop', e => {
        if (dragTermIdx === null) return;
        e.preventDefault();
        card.classList.remove('is-drag-over');
        const toIdx = Number(card.dataset.fbTermIdx);
        if (toIdx === dragTermIdx) return;
        const [moved] = state.formerBoards.splice(dragTermIdx, 1);
        state.formerBoards.splice(toIdx, 0, moved);
        fbExpandedTerms.clear();
        fbExpandedTerms.add(toIdx);
        ctx.persist();
        renderFormerBoard(container, ctx);
        ctx.toast('Ordinea mandatelor a fost actualizată!', 'success');
      });
    });

    // Drag & Drop reordonare membri în cadrul aceluiași mandat
    let dragMem = null;
    container.querySelectorAll('.fb-member-row').forEach(row => {
      row.addEventListener('dragstart', e => {
        e.stopPropagation();
        dragMem = { bi: Number(row.dataset.fbMBi), mi: Number(row.dataset.fbMMi) };
        row.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', `mem:${dragMem.bi}:${dragMem.mi}`);
      });
      row.addEventListener('dragend', () => {
        dragMem = null;
        container.querySelectorAll('.fb-member-row').forEach(r => r.classList.remove('is-dragging', 'is-drag-over'));
      });
      row.addEventListener('dragover', e => {
        if (!dragMem || Number(row.dataset.fbMBi) !== dragMem.bi) return;
        e.preventDefault();
        e.stopPropagation();
        row.classList.add('is-drag-over');
      });
      row.addEventListener('dragleave', () => row.classList.remove('is-drag-over'));
      row.addEventListener('drop', e => {
        if (!dragMem || Number(row.dataset.fbMBi) !== dragMem.bi) return;
        e.preventDefault();
        e.stopPropagation();
        row.classList.remove('is-drag-over');
        const toMi = Number(row.dataset.fbMMi);
        if (toMi === dragMem.mi) return;
        const list = state.formerBoards[dragMem.bi].members;
        const [moved] = list.splice(dragMem.mi, 1);
        list.splice(toMi, 0, moved);
        ctx.persist();
        renderFormerBoard(container, ctx);
        ctx.toast('Ordinea membrilor a fost actualizată!', 'success');
      });
    });

    container.querySelector('#fbExpandAllBtn').addEventListener('click', () => {
      state.formerBoards.forEach((_, i) => fbExpandedTerms.add(i));
      renderFormerBoard(container, ctx);
    });
    container.querySelector('#fbCollapseAllBtn').addEventListener('click', () => {
      fbExpandedTerms.clear();
      renderFormerBoard(container, ctx);
    });
    container.querySelector('#btnAddTerm').addEventListener('click', () => {
      ctx.openFormModal('Mandat nou', [
        { name: 'year', label: 'Perioadă mandat', required: true, placeholder: 'Ex: 2026-2027' }
      ], vals => {
        state.formerBoards.unshift({ year: vals.year, members: [] });
        fbExpandedTerms.clear();
        fbExpandedTerms.add(0);
        ctx.persist();
        renderFormerBoard(container, ctx);
      });
    });
    container.querySelectorAll('[data-edit-term]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const bi = Number(b.dataset.editTerm);
      ctx.openFormModal('Editează mandat', [
        { name: 'year', label: 'Perioadă mandat', value: state.formerBoards[bi].year, required: true }
      ], vals => {
        state.formerBoards[bi].year = vals.year.trim();
        ctx.addBackup(`Redenumit mandat ${vals.year.trim()}`);
        ctx.persist();
        renderFormerBoard(container, ctx);
        ctx.toast('Mandatul a fost actualizat!', 'success');
      });
    }));
    container.querySelectorAll('[data-add-fm]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const bi = Number(b.dataset.addFm);
      ctx.openFormModal(`Membru mandat ${state.formerBoards[bi].year}`, [
        { name: 'role', label: 'Funcție', datalist: FB_ROLE_OPTIONS, placeholder: 'Alege din listă sau scrie...', required: true },
        { name: 'name', label: 'Nume complet', required: true },
        { name: 'linkedin', label: 'LinkedIn (opțional)', type: 'url' }
      ], vals => {
        state.formerBoards[bi].members.push(vals);
        fbExpandedTerms.add(bi);
        ctx.addBackup(`Former Board ${state.formerBoards[bi].year}`);
        ctx.persist();
        renderFormerBoard(container, ctx);
      });
    }));
    container.querySelectorAll('[data-edit-fm]').forEach(b => b.addEventListener('click', () => {
      const [bi, mi] = b.dataset.editFm.split(':').map(Number);
      const m = state.formerBoards[bi].members[mi];
      if (!m) return;
      ctx.openFormModal(`Editează membru (${state.formerBoards[bi].year})`, [
        { name: 'role', label: 'Funcție', value: m.role || '', datalist: FB_ROLE_OPTIONS, placeholder: 'Alege din listă sau scrie...', required: true },
        { name: 'name', label: 'Nume complet', value: m.name || '', required: true },
        { name: 'linkedin', label: 'LinkedIn (opțional)', value: m.linkedin || '', type: 'url' }
      ], vals => {
        m.role = vals.role.trim();
        m.name = vals.name.trim();
        m.linkedin = (vals.linkedin || '').trim();
        ctx.addBackup(`Editat membru ${m.name}`);
        ctx.persist();
        renderFormerBoard(container, ctx);
        ctx.toast('Datele membrului au fost salvate!', 'success');
      });
    }));
    container.querySelectorAll('[data-del-fm]').forEach(b => b.addEventListener('click', () => {
      const [bi, mi] = b.dataset.delFm.split(':').map(Number);
      state.formerBoards[bi].members.splice(mi, 1);
      ctx.persist();
      renderFormerBoard(container, ctx);
    }));
    container.querySelector('#pushFbBloggerBtn').addEventListener('click', () => ctx.pushStaticPage('istoric-membrii-bn', 'Former Board Members', htmlOut));
    wireCopyBtn(container, 'copyFbHtmlBtn', htmlOut, ctx.toast);
  }

  // ===================== 6. LOCAL GROUPS =====================
  function renderLocalGroups(container, ctx) {
    const { state } = ctx;
    const configured = state.localGroups.filter(g => g.url && g.url !== 'https://').length;
    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>Local Groups (${configured}/${state.localGroups.length} cu URL activ)</h1>
          <p class="muted small">Harta din <code>/p/local-groups.html</code> citește lista din widget-ul <code>LinkList5</code> (Layout Blogger). Aici poți gestiona URL-urile și copia rapid valorile corecte.</p>
        </div>
      </div>
      <table class="list-table">
        <thead><tr><th>Cod Județ</th><th>Grup Local</th><th>URL Pagină</th><th>Status</th><th></th></tr></thead>
        <tbody>
          ${state.localGroups.map((g, gi) => `
            <tr>
              <td><code>${esc(g.code)}</code></td>
              <td><strong>${esc(g.name)}</strong></td>
              <td><code>${esc(g.url || 'Neconfigurat')}</code></td>
              <td><span class="status-badge ${g.url ? 'live' : 'draft'}">${g.url ? 'Activ' : 'Lipsește URL'}</span></td>
              <td><button class="btn-secondary btn-sm" data-edit-lg="${gi}" type="button">Setează URL</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
    container.querySelectorAll('[data-edit-lg]').forEach(b => b.addEventListener('click', () => {
      const g = state.localGroups[Number(b.dataset.editLg)];
      ctx.openFormModal(`Grup Local: ${g.name}`, [
        { name: 'name', label: 'Nume afișat', required: true, value: g.name },
        { name: 'url', label: 'URL pagină (ex: /p/cluj-napoca.html)', value: g.url || '' }
      ], vals => {
        g.name = vals.name;
        g.url = vals.url;
        ctx.persist();
        renderLocalGroups(container, ctx);
        ctx.toast(`Actualizat ${g.code} | ${g.name}. Copiază linkul și în Layout → LinkList5.`, 'success');
      });
    }));
  }

  // ===================== 7. CONTACT & FAQ =====================
  function renderContact(container, ctx) {
    const c = ctx.state.contact;
    const htmlOut = api.compileContactHtml(c);
    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>Contact &amp; FAQ</h1>
          <p class="muted small">Editează motivele formularului (rutare pe email), URL-ul Apps Script și întrebările frecvente.</p>
        </div>
        <div class="head-actions">
          <button class="btn-secondary" id="pushContactBtn" type="button">Publish</button>
          <button class="btn-primary" id="saveContactBtn" type="button">Salvează</button>
        </div>
      </div>
      <div class="editor-layout">
        <div class="editor-card">
          <div class="form-grid-2">
            <label class="field"><span>Titlu Hero</span><input id="ctHeroTitle" type="text" value="${esc(c.heroTitle)}" /></label>
            <label class="field"><span>Google Apps Script Endpoint (/exec)</span><input id="ctEndpoint" type="url" value="${esc(c.endpoint)}" /></label>
          </div>
          <label class="field"><span>Subtitlu Hero</span><input id="ctHeroSub" type="text" value="${esc(c.heroSubtitle)}" /></label>

          <div class="card-head">
            <h3>Motive formular &amp; Rutare Email</h3>
            <button class="btn-secondary btn-sm" id="addCtTopicBtn" type="button">+ Motiv</button>
          </div>
          <table class="list-table">
            <thead><tr><th>Motiv</th><th>Email destinație</th><th></th></tr></thead>
            <tbody>
              ${c.topics.map((t, i) => `<tr><td>${esc(t.label)}</td><td><code>${esc(t.email)}</code></td><td><button class="btn-danger btn-sm" data-del-topic="${i}" type="button" aria-label="Șterge motiv ${esc(t.label)}">Șterge</button></td></tr>`).join('')}
            </tbody>
          </table>
        </div>

        <aside class="panel-card">
          <div class="card-head">
            <h3>Întrebări frecvente (FAQ)</h3>
            <button class="btn-secondary btn-sm" id="addCtFaqBtn" type="button">+ Întrebare</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${c.faqs.map((f, i) => `
              <div class="comment-bubble">
                <div class="comment-head"><strong>${esc(f.question)}</strong><button class="btn-danger btn-sm" data-del-faq="${i}" type="button" aria-label="Șterge întrebarea">Șterge</button></div>
                <p class="muted small">${esc(f.answer)}</p>
              </div>
            `).join('')}
          </div>
        </aside>
      </div>
      ${htmlAccordion('/p/contact.html', htmlOut, 'copyCtHtmlBtn')}
    `;

    container.querySelector('#saveContactBtn').addEventListener('click', () => {
      c.heroTitle = container.querySelector('#ctHeroTitle').value.trim();
      c.heroSubtitle = container.querySelector('#ctHeroSub').value.trim();
      c.endpoint = container.querySelector('#ctEndpoint').value.trim();
      ctx.addBackup('Contact & FAQ');
      ctx.persist();
      renderContact(container, ctx);
      ctx.toast('Pagina Contact & FAQ salvată!', 'success');
    });
    container.querySelector('#addCtTopicBtn').addEventListener('click', () => {
      ctx.openFormModal('Motiv contact nou', [
        { name: 'label', label: 'Nume motiv', required: true, placeholder: 'Ex: Presă & Comunicare' },
        { name: 'email', label: 'Email rutare', type: 'email', required: true, placeholder: 'pr@ro.elsa.org' }
      ], vals => { c.topics.push(vals); ctx.persist(); renderContact(container, ctx); });
    });
    container.querySelector('#addCtFaqBtn').addEventListener('click', () => {
      ctx.openFormModal('Întrebare FAQ nouă', [
        { name: 'question', label: 'Întrebare', required: true },
        { name: 'answer', label: 'Răspuns', type: 'textarea', required: true }
      ], vals => { c.faqs.push(vals); ctx.persist(); renderContact(container, ctx); });
    });
    container.querySelectorAll('[data-del-topic]').forEach(b => b.addEventListener('click', () => { c.topics.splice(Number(b.dataset.delTopic), 1); ctx.persist(); renderContact(container, ctx); }));
    container.querySelectorAll('[data-del-faq]').forEach(b => b.addEventListener('click', () => { c.faqs.splice(Number(b.dataset.delFaq), 1); ctx.persist(); renderContact(container, ctx); }));
    container.querySelector('#pushContactBtn').addEventListener('click', () => ctx.pushStaticPage('contact', 'Contact', htmlOut));
    wireCopyBtn(container, 'copyCtHtmlBtn', htmlOut, ctx.toast);
  }

  // ===================== 8. ABOUT US =====================
  function renderAbout(container, ctx) {
    const a = ctx.state.about;
    const htmlOut = api.compileAboutHtml(a);
    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>About Us</h1>
          <p class="muted small">Editează textele, imaginile (convertite automat în <strong>WebP</strong>), valorile și citatul paginii <code>/p/about-us.html</code>.</p>
        </div>
        <div class="head-actions">
          <button class="btn-secondary" id="pushAboutBtn" type="button">Publish</button>
          <button class="btn-primary" id="saveAboutBtn" type="button">Salvează</button>
        </div>
      </div>
      <div class="editor-card">
        <div class="form-grid-2">
          <label class="field"><span>Titlu Hero</span><input id="auHeroTitle" type="text" value="${esc(a.heroTitle)}" /></label>
          <label class="field"><span>Eyebrow Intro</span><input id="auEyebrow" type="text" value="${esc(a.eyebrow)}" /></label>
        </div>
        <label class="field"><span>Titlu Intro</span><input id="auIntroTitle" type="text" value="${esc(a.introTitle)}" /></label>
        <label class="field"><span>Descriere Intro</span><textarea class="compact" id="auIntroLead">${esc(a.introLead)}</textarea></label>
        <label class="field">
          <span>Imagine Intro (URL sau upload WebP)</span>
          <div class="input-with-upload">
            <input id="auIntroImg" type="url" value="${esc(a.introImgUrl)}" />
            <label class="btn-secondary btn-sm file-upload-label">↑ WebP<input type="file" id="auIntroImgFile" accept="image/*" hidden /></label>
          </div>
        </label>
        <div class="form-grid-3">
          ${a.values.map((v, i) => `
            <div class="panel-card" style="padding:12px;">
              <label class="field"><span>Valoare ${i + 1}</span><input data-au-vt="${i}" type="text" value="${esc(v.title)}" /></label>
              <label class="field"><span>Descriere</span><textarea class="compact" data-au-vd="${i}">${esc(v.text)}</textarea></label>
            </div>
          `).join('')}
        </div>
        <div class="form-grid-2">
          <label class="field"><span>Citat principal</span><input id="auQuote" type="text" value="${esc(a.quote)}" /></label>
          <label class="field"><span>Sursă citat</span><input id="auQuoteMeta" type="text" value="${esc(a.quoteMeta)}" /></label>
        </div>
      </div>
      ${htmlAccordion('/p/about-us.html', htmlOut, 'copyAuHtmlBtn')}
    `;

    container.querySelector('#auIntroImgFile').addEventListener('change', async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        container.querySelector('#auIntroImg').value = await handleWebpFile(f, ctx, { maxWidth: 1200 });
      } catch (err) { ctx.toast(err.message, 'warn'); }
    });

    container.querySelector('#saveAboutBtn').addEventListener('click', () => {
      a.heroTitle = container.querySelector('#auHeroTitle').value.trim();
      a.eyebrow = container.querySelector('#auEyebrow').value.trim();
      a.introTitle = container.querySelector('#auIntroTitle').value.trim();
      a.introLead = container.querySelector('#auIntroLead').value.trim();
      a.introImgUrl = container.querySelector('#auIntroImg').value.trim();
      a.quote = container.querySelector('#auQuote').value.trim();
      a.quoteMeta = container.querySelector('#auQuoteMeta').value.trim();
      a.values.forEach((v, i) => {
        v.title = container.querySelector(`[data-au-vt="${i}"]`).value.trim();
        v.text = container.querySelector(`[data-au-vd="${i}"]`).value.trim();
      });
      ctx.addBackup('About Us');
      ctx.persist();
      renderAbout(container, ctx);
      ctx.toast('Pagina About Us salvată!', 'success');
    });
    container.querySelector('#pushAboutBtn').addEventListener('click', () => ctx.pushStaticPage('about-us', 'About Us', htmlOut));
    wireCopyBtn(container, 'copyAuHtmlBtn', htmlOut, ctx.toast);
  }

  // ===================== 9. LEGAL / PRIVACY (EDITOR COMPLET CONTINUU + CUPRINS LIVE) =====================
  function renderLegal(container, ctx) {
    const pages = ctx.state.legalPages;
    if (!ctx.activeLegalId || !pages.some(p => p.id === ctx.activeLegalId)) ctx.activeLegalId = pages[0]?.id;
    const lp = pages.find(p => p.id === ctx.activeLegalId) || pages[0];

    if (typeof lp.content !== 'string') {
      lp.content = (lp.sections || []).map(s => `## ${s.heading}\n\n${s.body}`).join('\n\n');
    }

    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>Legal &amp; Confidențialitate</h1>
          <p class="muted small">Editează documentul complet într-un singur editor continuu. Fiecare titlu <code>##</code> apare automat în Cuprins.</p>
        </div>
        <div class="head-actions">
          <select id="lpSelect" style="background:var(--bg-panel);border:1px solid var(--border-strong);border-radius:7px;padding:6px 10px;">
            ${pages.map(p => `<option value="${p.id}" ${p.id === lp.id ? 'selected' : ''}>${esc(p.title)}</option>`).join('')}
          </select>
          <button class="btn-secondary" id="addNewLegalPageBtn" type="button">+ Document legal</button>
          <button class="btn-secondary" id="pushLpBtn" type="button">Publish</button>
          <button class="btn-primary" id="saveLpBtn" type="button">Salvează</button>
        </div>
      </div>

      <div class="editor-layout">
        <div class="editor-card">
          <div class="form-grid-2">
            <label class="field"><span>Titlu pagină</span><input id="lpTitle" type="text" value="${esc(lp.title)}" /></label>
            <label class="field"><span>Data actualizării</span><input id="lpUpdated" type="text" value="${esc(lp.updated)}" /></label>
          </div>
          <div class="field">
            <span>Conținut complet</span>
            <div class="rich-toolbar" role="toolbar" aria-label="Formatare document legal">
              <button class="rt-btn" data-lp-fmt="h2" type="button">H2 Secțiune</button>
              <button class="rt-btn" data-lp-fmt="h3" type="button">H3 Subsecțiune</button>
              <button class="rt-btn" data-lp-fmt="bold" type="button"><strong>B</strong></button>
              <button class="rt-btn" data-lp-fmt="italic" type="button"><em>I</em></button>
              <button class="rt-btn" data-lp-fmt="list" type="button">• Listă</button>
            </div>
            <textarea id="lpFullContent" style="min-height:420px;">${esc(lp.content)}</textarea>
          </div>
        </div>

        <aside class="panel-card">
          <h3>Cuprins generat automat</h3>
          <p class="muted small">Se actualizează pe măsură ce adaugi titluri <code>##</code> în text.</p>
          <div class="toc-live-list" id="lpLiveToc"></div>
        </aside>
      </div>
    `;

    const fullTa = container.querySelector('#lpFullContent');
    const tocBox = container.querySelector('#lpLiveToc');

    function updateLiveToc() {
      const headings = (fullTa.value || '')
        .split('\n')
        .map(l => l.trim())
        .filter(l => l.startsWith('## '))
        .map(l => l.slice(3).trim())
        .filter(Boolean);
      tocBox.innerHTML = headings.map(h => `<div class="toc-live-item">${esc(h)}</div>`).join('')
        || '<p class="muted small">Adaugă titluri cu butonul „H2 Secțiune” pentru a genera cuprinsul.</p>';
    }

    fullTa.addEventListener('input', updateLiveToc);
    updateLiveToc();

    container.querySelectorAll('[data-lp-fmt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const start = fullTa.selectionStart;
        const end = fullTa.selectionEnd;
        const sel = fullTa.value.slice(start, end) || 'Titlu secțiune';
        const m = btn.dataset.lpFmt;
        let rep = sel;
        if (m === 'h2') rep = `\n\n## ${sel}\n\n`;
        if (m === 'h3') rep = `\n\n### ${sel}\n\n`;
        if (m === 'bold') rep = `**${sel}**`;
        if (m === 'italic') rep = `*${sel}*`;
        if (m === 'list') rep = `\n\n- ${sel}\n- element 2\n\n`;
        fullTa.setRangeText(rep, start, end, 'end');
        fullTa.focus();
        updateLiveToc();
      });
    });

    container.querySelector('#lpSelect').addEventListener('change', e => {
      ctx.activeLegalId = e.target.value;
      renderLegal(container, ctx);
    });
    container.querySelector('#addNewLegalPageBtn').addEventListener('click', () => {
      ctx.openFormModal('Document legal nou', [
        { name: 'title', label: 'Titlu pagină', required: true, placeholder: 'Ex: Politica de Cookies' }
      ], vals => {
        const slug = '/p/' + vals.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.html';
        const created = { id: 'lp-' + Date.now(), title: vals.title, slug, updated: 'Ultima actualizare: 2026', content: '## 1. Dispoziții generale\n\nScrie aici conținutul documentului...' };
        pages.push(created);
        ctx.activeLegalId = created.id;
        ctx.persist();
        renderLegal(container, ctx);
      });
    });
    container.querySelector('#saveLpBtn').addEventListener('click', () => {
      lp.title = container.querySelector('#lpTitle').value.trim();
      lp.updated = container.querySelector('#lpUpdated').value.trim();
      lp.content = fullTa.value;
      ctx.addBackup(`Legal: ${lp.title}`);
      ctx.persist();
      ctx.toast('Document legal salvat!', 'success');
    });
    container.querySelector('#pushLpBtn').addEventListener('click', () => {
      lp.title = container.querySelector('#lpTitle').value.trim();
      lp.updated = container.querySelector('#lpUpdated').value.trim();
      lp.content = fullTa.value;
      ctx.pushStaticPage(lp.slug.replace('/p/', '').replace('.html', ''), lp.title, api.compileLegalPageHtml(lp));
    });
  }

  // ===================== 10. PAGINA 404 =====================
  function render404(container, ctx) {
    const e = ctx.state.error404;
    const htmlOut = api.compile404Html(e);
    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>Pagina 404 (<code>/p/404.html</code>)</h1>
          <p class="muted small">Configurează textele, butoanele și linkurile recomandate afișate când o adresă nu există.</p>
        </div>
        <div class="head-actions">
          <button class="btn-secondary" id="push404Btn" type="button">Publish</button>
          <button class="btn-primary" id="save404Btn" type="button">Salvează</button>
        </div>
      </div>
      <div class="editor-card">
        <div class="form-grid-3">
          <label class="field"><span>Cod eroare</span><input id="e4Code" type="text" value="${esc(e.code)}" /></label>
          <label class="field"><span>Titlu eroare</span><input id="e4Title" type="text" value="${esc(e.title)}" /></label>
          <label class="field"><span>Titlu recomandări</span><input id="e4Rec" type="text" value="${esc(e.recHeading)}" /></label>
        </div>
        <label class="field"><span>Descriere</span><textarea class="compact" id="e4Desc">${esc(e.desc)}</textarea></label>
        <div class="form-grid-2">
          <label class="field"><span>Buton principal</span><input id="e4B1T" type="text" value="${esc(e.btn1Text)}" /></label>
          <label class="field"><span>Link buton principal</span><input id="e4B1L" type="text" value="${esc(e.btn1Link)}" /></label>
          <label class="field"><span>Buton secundar</span><input id="e4B2T" type="text" value="${esc(e.btn2Text)}" /></label>
          <label class="field"><span>Link buton secundar</span><input id="e4B2L" type="text" value="${esc(e.btn2Link)}" /></label>
        </div>
        <div class="form-grid-2">
          <label class="field"><span>Card recomandat — Titlu</span><input id="e4FT" type="text" value="${esc(e.featTitle)}" /></label>
          <label class="field"><span>Card recomandat — Link</span><input id="e4FL" type="text" value="${esc(e.featBtnLink)}" /></label>
        </div>
      </div>
      ${htmlAccordion('/p/404.html', htmlOut, 'copy404HtmlBtn')}
    `;

    container.querySelector('#save404Btn').addEventListener('click', () => {
      e.code = container.querySelector('#e4Code').value.trim();
      e.title = container.querySelector('#e4Title').value.trim();
      e.recHeading = container.querySelector('#e4Rec').value.trim();
      e.desc = container.querySelector('#e4Desc').value.trim();
      e.btn1Text = container.querySelector('#e4B1T').value.trim();
      e.btn1Link = container.querySelector('#e4B1L').value.trim();
      e.btn2Text = container.querySelector('#e4B2T').value.trim();
      e.btn2Link = container.querySelector('#e4B2L').value.trim();
      e.featTitle = container.querySelector('#e4FT').value.trim();
      e.featBtnLink = container.querySelector('#e4FL').value.trim();
      ctx.addBackup('Pagina 404');
      ctx.persist();
      render404(container, ctx);
      ctx.toast('Configurația 404 a fost salvată!', 'success');
    });
    container.querySelector('#push404Btn').addEventListener('click', () => ctx.pushStaticPage('404', '404', htmlOut));
    wireCopyBtn(container, 'copy404HtmlBtn', htmlOut, ctx.toast);
  }

  // ===================== 11. HOME BANNER =====================
  function renderBanner(container, ctx) {
    const b = ctx.state.banner;
    const htmlOut = api.compileHomeBannerHtml(b);
    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>Home Banner (<code>/p/home-banner.html</code>)</h1>
          <p class="muted small">Bannerul evidențiat de pe prima pagină. Previzualizarea completă (Desktop &amp; Mobil) este afișată jos.</p>
        </div>
        <div class="head-actions">
          <button class="btn-secondary" id="pushBannerBtn" type="button">Publish</button>
          <button class="btn-primary" id="saveBannerBtn" type="button">Salvează</button>
        </div>
      </div>

      <div class="editor-card" style="margin-bottom:18px;">
        <div class="form-grid-2">
          <label class="field"><span>Titlu</span><input type="text" id="hbTitle" value="${esc(b.title)}" /></label>
          <label class="field"><span>Descriere</span><input type="text" id="hbDesc" value="${esc(b.desc)}" /></label>
        </div>
        <div class="form-grid-2">
          <label class="field"><span>Text buton</span><input type="text" id="hbBtnText" value="${esc(b.btnText)}" /></label>
          <label class="field"><span>Link buton</span><input type="text" id="hbBtnLink" value="${esc(b.btnLink)}" /></label>
        </div>
        <div class="form-grid-2">
          <label class="field"><span>Culoare fundal</span><div class="color-input-row"><input type="color" id="hbBgPick" value="${/^#[0-9a-f]{6}$/i.test(b.boxBg) ? b.boxBg : '#0A3087'}" /><input type="text" id="hbBg" value="${esc(b.boxBg)}" /></div></label>
          <label class="field"><span>Culoare buton</span><div class="color-input-row"><input type="color" id="hbBtnBgPick" value="${/^#[0-9a-f]{6}$/i.test(b.btnBg) ? b.btnBg : '#FF7400'}" /><input type="text" id="hbBtnBg" value="${esc(b.btnBg)}" /></div></label>
        </div>
        <label class="field">
          <span>Imagine Banner (URL sau upload)</span>
          <div class="input-with-upload">
            <input type="text" id="hbImg" value="${esc(b.imgUrl)}" />
            <label class="btn-secondary btn-sm file-upload-label">↑ Încarcă<input type="file" id="hbImgFile" accept="image/*" hidden /></label>
          </div>
        </label>
      </div>

      <div class="panel-card">
        <div class="card-head">
          <h3>Preview live (Desktop &amp; Mobil)</h3>
          <span class="badge-soft">Actualizat în timp real</span>
        </div>
        <div class="hb-preview-split" id="hbPreviewSplit"></div>
      </div>

      ${htmlAccordion('/p/home-banner.html', htmlOut, 'copyHbHtmlBtn')}
    `;

    function updateLivePreviews() {
      const title = container.querySelector('#hbTitle').value;
      const desc = container.querySelector('#hbDesc').value;
      const btnText = container.querySelector('#hbBtnText').value;
      const boxBg = container.querySelector('#hbBg').value.trim() || '#0A3087';
      const btnBg = container.querySelector('#hbBtnBg').value.trim() || '#FF7400';
      const imgUrl = container.querySelector('#hbImg').value.trim();
      const btnColor = b.btnTextColor || '#FFFFFF';

      container.querySelector('#hbPreviewSplit').innerHTML = `
        <div class="hb-device-wrap">
          <div class="hb-device-label">Desktop</div>
          <div class="hb-desktop-banner" style="background:${esc(boxBg)};">
            <div class="hb-desk-copy">
              <h2>${esc(title || 'Titlu banner')}</h2>
              <p>${esc(desc || 'Descrierea bannerului de pe prima pagină.')}</p>
              <span class="hb-cta-btn" style="background:${esc(btnBg)};color:${esc(btnColor)};">${esc(btnText || 'Button')}</span>
            </div>
            <div class="hb-desk-media">
              ${imgUrl ? `<img src="${esc(imgUrl)}" alt="${esc(title)}" />` : '<span>Fără imagine</span>'}
            </div>
          </div>
        </div>
        <div class="hb-device-wrap is-mobile-col">
          <div class="hb-device-label">Mobil</div>
          <div class="hb-mobile-phone">
            <div class="hb-mobile-notch"></div>
            <div class="hb-mobile-banner" style="background:${esc(boxBg)};">
              ${imgUrl ? `<div class="hb-mob-media"><img src="${esc(imgUrl)}" alt="${esc(title)}" /></div>` : ''}
              <div class="hb-mob-copy">
                <h4>${esc(title || 'Titlu banner')}</h4>
                <p>${esc(desc || 'Descriere...')}</p>
                <span class="hb-cta-btn is-sm" style="background:${esc(btnBg)};color:${esc(btnColor)};">${esc(btnText || 'Button')}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    container.querySelector('#hbBgPick').addEventListener('input', e => { container.querySelector('#hbBg').value = e.target.value.toUpperCase(); updateLivePreviews(); });
    container.querySelector('#hbBtnBgPick').addEventListener('input', e => { container.querySelector('#hbBtnBg').value = e.target.value.toUpperCase(); updateLivePreviews(); });
    ['#hbTitle', '#hbDesc', '#hbBtnText', '#hbBg', '#hbBtnBg', '#hbImg'].forEach(sel => {
      container.querySelector(sel).addEventListener('input', updateLivePreviews);
    });
    container.querySelector('#hbImgFile').addEventListener('change', async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        container.querySelector('#hbImg').value = await handleWebpFile(f, ctx, { maxWidth: 1200 });
        updateLivePreviews();
      } catch (err) { ctx.toast(err.message, 'warn'); }
    });
    updateLivePreviews();

    container.querySelector('#saveBannerBtn').addEventListener('click', () => {
      b.title = container.querySelector('#hbTitle').value.trim();
      b.desc = container.querySelector('#hbDesc').value.trim();
      b.btnText = container.querySelector('#hbBtnText').value.trim();
      b.btnLink = container.querySelector('#hbBtnLink').value.trim();
      b.boxBg = container.querySelector('#hbBg').value.trim() || '#0A3087';
      b.btnBg = container.querySelector('#hbBtnBg').value.trim() || '#FF7400';
      b.imgUrl = container.querySelector('#hbImg').value.trim();
      ctx.addBackup('Home Banner');
      ctx.persist();
      renderBanner(container, ctx);
      ctx.toast('Home Banner actualizat!', 'success');
    });
    container.querySelector('#pushBannerBtn').addEventListener('click', () => ctx.pushStaticPage('home-banner', 'Home Banner', htmlOut));
    wireCopyBtn(container, 'copyHbHtmlBtn', htmlOut, ctx.toast);
  }

  // ===================== 12. BRANDING & PROIECTE =====================
  function renderBranding(container, ctx) {
    const { state } = ctx;
    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>Branding &amp; Proiecte</h1>
        </div>
        <div class="head-actions">
          <label class="btn-secondary btn-sm file-upload-label">↑ Import JSON brand<input id="importBrandJsonInput" type="file" accept=".json,application/json" hidden /></label>
          <button class="btn-primary btn-sm" id="btnAddBrand" type="button">+ Proiect nou</button>
        </div>
      </div>
      <div class="cms-cards-grid" style="grid-template-columns:repeat(auto-fill,minmax(265px,1fr));">
        ${state.brands.map(br => {
          const swatches = (Array.isArray(br.palette) && br.palette.length)
            ? br.palette
            : [br.primary, br.secondary, br.accent, br.surface].filter(Boolean);
          return `
          <div class="panel-card">
            <div class="card-head">
              <h3>${esc(br.name)}</h3>
              <div class="panel-actions" style="gap:6px;">
                <button class="btn-secondary btn-sm" data-edit-brand="${br.id}" type="button">Edit</button>
                <button class="btn-danger btn-sm" data-del-brand="${br.id}" type="button" aria-label="Șterge proiectul ${esc(br.name)}">×</button>
              </div>
            </div>
            <div class="palette-row">
              ${swatches.map(hex => `<span class="swatch-dot" title="${esc(hex)}" style="background:${esc(hex)};"></span>`).join('')}
            </div>
            <div class="muted small">Primary <code>${esc(br.primary)}</code> · Accent <code>${esc(br.accent)}</code></div>
            ${br.logoUrl ? `<img src="${esc(br.logoUrl)}" alt="${esc(br.name)}" style="max-height:48px;object-fit:contain;align-self:flex-start;"/>` : `<span class="muted small">Fără siglă încărcată</span>`}
            <label class="btn-secondary btn-sm file-upload-label" style="align-self:flex-start;">
              ↑ Încarcă siglă (WebP/SVG)
              <input type="file" accept="image/*" data-brand-logo="${br.id}" hidden />
            </label>
          </div>`;
        }).join('')}
      </div>
    `;

    container.querySelector('#importBrandJsonInput').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const raw = JSON.parse(reader.result);
          const parsed = api.parseFigmaBrandsJson(raw, file.name.replace(/\.json$/i, ''));
          if (!parsed.length) {
            ctx.toast('Nu s-au găsit culori valide în JSON.', 'warn');
            return;
          }
          parsed.forEach(item => state.brands.push(item));
          ctx.persist();
          if (api.accessToken) api.saveBrandsToDrive(ctx.getConfig(), state.brands).catch(() => {});
          renderBranding(container, ctx);
          ctx.toast(`Importate ${parsed.length} ${parsed.length === 1 ? 'proiect' : 'proiecte'} din JSON!`, 'success');
        } catch (err) { ctx.toast('Fișier JSON invalid.', 'warn'); }
      };
      reader.readAsText(file);
    });

    function openBrandModal(existing = null) {
      const modal = document.getElementById('formModal');
      const form = document.getElementById('formModalBody');
      document.getElementById('formModalTitle').textContent = existing ? `Editează: ${existing.name}` : 'Proiect nou de brand';

      const normHex = (val, fallback) => /^#[0-9a-f]{6}$/i.test((val || '').trim()) ? val.trim().toUpperCase() : fallback;
      const draft = {
        name: existing?.name || '',
        primary: normHex(existing?.primary, '#0A3087'),
        secondary: normHex(existing?.secondary, '#3A77EA'),
        accent: normHex(existing?.accent, '#FF7400'),
        surface: normHex(existing?.surface, '#F3F5F9'),
        logoUrl: existing?.logoUrl || ''
      };

      const colorField = (id, label, val) => `
        <label class="field">
          <span>${label}</span>
          <div class="color-hex-preview-row">
            <input type="text" id="brHex_${id}" name="${id}" value="${esc(val)}" maxlength="7" required />
            <input type="color" id="brPick_${id}" value="${esc(val)}" aria-label="Alege ${label}" />
          </div>
        </label>`;

      form.innerHTML = `
        <label class="field">
          <span>Nume proiect / brand</span>
          <input type="text" name="name" value="${esc(draft.name)}" required placeholder="Ex: ELSA Law Schools" />
        </label>
        <div class="form-grid-2">
          ${colorField('primary', 'Culoare principală (hex)', draft.primary)}
          ${colorField('secondary', 'Culoare secundară (hex)', draft.secondary)}
          ${colorField('accent', 'Culoare accent (hex)', draft.accent)}
          ${colorField('surface', 'Culoare fundal (hex)', draft.surface)}
        </div>
        <div class="field">
          <span>Siglă proiect (WebP / SVG)</span>
          <div class="brand-logo-upload-row">
            <div class="brand-logo-thumb" id="brModalLogoThumb">
              ${draft.logoUrl ? `<img src="${esc(draft.logoUrl)}" alt="Siglă" />` : '<span class="muted small">Fără siglă</span>'}
            </div>
            <div class="panel-actions">
              <label class="btn-secondary btn-sm file-upload-label">
                ↑ Încarcă siglă (WebP/SVG)
                <input type="file" id="brModalLogoInput" accept="image/*" hidden />
              </label>
              <button class="btn-danger btn-sm ${draft.logoUrl ? '' : 'is-hidden'}" id="brModalLogoClear" type="button">Elimină</button>
            </div>
          </div>
        </div>
        <div class="panel-actions" style="justify-content:flex-end;margin-top:6px;">
          <button class="btn-secondary btn-sm" type="button" data-cancel-form>Anulează</button>
          <button class="btn-primary btn-sm" type="submit">Salvează</button>
        </div>
      `;

      ['primary', 'secondary', 'accent', 'surface'].forEach(k => {
        const hexIn = form.querySelector(`#brHex_${k}`);
        const pickIn = form.querySelector(`#brPick_${k}`);
        pickIn.addEventListener('input', () => { hexIn.value = pickIn.value.toUpperCase(); });
        hexIn.addEventListener('input', () => {
          const v = hexIn.value.trim();
          if (/^#[0-9a-f]{6}$/i.test(v)) pickIn.value = v;
        });
      });

      const thumb = form.querySelector('#brModalLogoThumb');
      const clearBtn = form.querySelector('#brModalLogoClear');
      form.querySelector('#brModalLogoInput').addEventListener('change', async e => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          draft.logoUrl = await handleWebpFile(f, ctx, { maxWidth: 600, quality: 0.9 });
          thumb.innerHTML = `<img src="${esc(draft.logoUrl)}" alt="Siglă" />`;
          clearBtn.classList.remove('is-hidden');
        } catch (err) { ctx.toast(err.message, 'warn'); }
      });
      clearBtn.addEventListener('click', () => {
        draft.logoUrl = '';
        thumb.innerHTML = '<span class="muted small">Fără siglă</span>';
        clearBtn.classList.add('is-hidden');
      });

      form.querySelector('[data-cancel-form]').addEventListener('click', () => modal.classList.add('is-hidden'));
      form.onsubmit = e => {
        e.preventDefault();
        const name = form.querySelector('input[name="name"]').value.trim();
        if (!name) return;
        const primary = normHex(form.querySelector('#brHex_primary').value, '#0A3087');
        const secondary = normHex(form.querySelector('#brHex_secondary').value, '#3A77EA');
        const accent = normHex(form.querySelector('#brHex_accent').value, '#FF7400');
        const surface = normHex(form.querySelector('#brHex_surface').value, '#F3F5F9');
        const palette = [primary, secondary, accent, surface];

        if (existing) {
          Object.assign(existing, { name, primary, secondary, accent, surface, palette, logoUrl: draft.logoUrl });
          ctx.addBackup(`Branding: ${name}`);
        } else {
          state.brands.push({ id: 'br-' + Date.now(), name, primary, secondary, accent, surface, palette, logoUrl: draft.logoUrl });
        }
        modal.classList.add('is-hidden');
        ctx.persist();
        if (api.accessToken) api.saveBrandsToDrive(ctx.getConfig(), state.brands).catch(() => {});
        renderBranding(container, ctx);
        ctx.toast(existing ? `Proiectul „${name}” actualizat!` : 'Proiect adăugat!', 'success');
      };

      modal.classList.remove('is-hidden');
      setTimeout(() => form.querySelector('input[name="name"]')?.focus(), 20);
    }

    container.querySelector('#btnAddBrand').addEventListener('click', () => openBrandModal(null));
    container.querySelectorAll('[data-edit-brand]').forEach(btn => {
      btn.addEventListener('click', () => {
        const br = state.brands.find(x => x.id === btn.dataset.editBrand);
        if (br) openBrandModal(br);
      });
    });

    container.querySelectorAll('[data-brand-logo]').forEach(inp => {
      inp.addEventListener('change', async () => {
        const f = inp.files?.[0];
        const br = state.brands.find(x => x.id === inp.dataset.brandLogo);
        if (!f || !br) return;
        try {
          br.logoUrl = await handleWebpFile(f, ctx, { maxWidth: 600, quality: 0.9 });
          ctx.persist();
          if (api.accessToken) api.saveBrandsToDrive(ctx.getConfig(), state.brands).catch(() => {});
          renderBranding(container, ctx);
        } catch (err) { ctx.toast(err.message, 'warn'); }
      });
    });

    container.querySelectorAll('[data-del-brand]').forEach(b => b.addEventListener('click', () => {
      state.brands = state.brands.filter(x => x.id !== b.dataset.delBrand);
      ctx.persist();
      if (api.accessToken) api.saveBrandsToDrive(ctx.getConfig(), state.brands).catch(() => {});
      renderBranding(container, ctx);
    }));
  }

  // ===================== 13. SIGLE PARTENERI (PARTNERSHIPS) =====================
  function renderPartners(container, ctx) {
    const { state } = ctx;
    if (!Array.isArray(state.partners)) state.partners = [];
    const htmlOut = api.compilePartnersHtml(state.partners);
    const activePartners = state.partners.filter(p => p.active !== false);

    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>Sigle Parteneri (Partnerships)</h1>
          <p class="muted small">Adaugă, editează sau reordonează siglele partenerilor ELSA România (conversie automată în WebP / SVG păstrat vector).</p>
        </div>
        <div class="head-actions">
          <button class="btn-secondary" id="pushPartnersBtn" type="button">Publish</button>
          <button class="btn-primary" id="addPartnerBtn" type="button">+ Adaugă partener</button>
        </div>
      </div>

      <div class="panel-card" style="margin-bottom:18px;">
        <div class="card-head">
          <h3>Preview bandă Partnerships (${activePartners.length} activi)</h3>
        </div>
        <div class="partners-preview-strip">
          ${activePartners.map(p => `
            <a class="partner-preview-chip" href="${esc(p.url || '#')}" target="_blank" rel="noopener" title="${esc(p.name)}">
              ${p.logoUrl ? `<img src="${esc(p.logoUrl)}" alt="${esc(p.name)}" />` : `<span>${esc(p.name)}</span>`}
            </a>
          `).join('') || '<span class="muted small">Niciun partener activ încă.</span>'}
        </div>
      </div>

      <div class="cms-cards-grid" id="partnersDndGrid" style="grid-template-columns:repeat(auto-fill,minmax(270px,1fr));">
        ${state.partners.map((p, idx) => `
          <div class="panel-card partner-dnd-card" draggable="true" data-partner-idx="${idx}">
            <div class="card-head">
              <div style="display:flex;align-items:flex-start;gap:8px;min-width:0;flex:1;">
                <span class="hf-grip-handle" title="Trage pentru a reordona" aria-label="Reordonează ${esc(p.name)}">${GRIP_SVG}</span>
                <div style="min-width:0;">
                  <h3>${esc(p.name)}</h3>
                  <span class="badge-soft">${esc(p.category || 'Partener')}</span>
                </div>
              </div>
              <div class="panel-actions" style="gap:4px;">
                <button class="btn-secondary btn-sm" data-edit-partner="${p.id}" type="button">Edit</button>
                <button class="btn-danger btn-sm" data-del-partner="${p.id}" type="button" aria-label="Șterge ${esc(p.name)}">×</button>
              </div>
            </div>
            <div class="partner-logo-stage">
              ${p.logoUrl ? `<img src="${esc(p.logoUrl)}" alt="${esc(p.name)}" />` : '<span class="muted small">Fără siglă încărcată</span>'}
            </div>
            <div class="muted small" style="overflow-wrap:anywhere;">${esc(p.url || 'Fără link extern')}</div>
            <div class="panel-actions" style="justify-content:space-between;margin-top:auto;">
              <label class="btn-secondary btn-sm file-upload-label">
                ↑ Siglă (WebP/SVG)
                <input type="file" accept="image/*" data-partner-logo="${p.id}" hidden />
              </label>
              <label class="muted small" style="display:flex;align-items:center;gap:6px;cursor:pointer;">
                <input type="checkbox" data-toggle-partner="${p.id}" ${p.active !== false ? 'checked' : ''} /> Activ
              </label>
            </div>
          </div>
        `).join('') || '<p class="muted small">Apasă „+ Adaugă partener” pentru a adăuga prima siglă.</p>'}
      </div>
    `;

    container.querySelector('#addPartnerBtn').addEventListener('click', () => {
      ctx.openFormModal('Partener nou', [
        { name: 'name', label: 'Nume partener', required: true, placeholder: 'Ex: Wolf Theiss' },
        { name: 'category', label: 'Categorie / Tier', type: 'select', value: 'Instituțional', options: [
          { value: 'Instituțional', label: 'Instituțional' },
          { value: 'Gold', label: 'Gold Partner' },
          { value: 'Silver', label: 'Silver Partner' },
          { value: 'Media', label: 'Partener Media' },
          { value: 'Academic', label: 'Partener Academic' }
        ]},
        { name: 'url', label: 'Website partener (opțional)', placeholder: 'https://...' },
        { name: 'logoUrl', label: 'URL Siglă (opțional — poți încărca direct din card)', placeholder: 'https://...' }
      ], vals => {
        state.partners.push({ id: 'pt-' + Date.now(), name: vals.name, category: vals.category, url: vals.url, logoUrl: vals.logoUrl, active: true });
        ctx.addBackup(`Partener adăugat: ${vals.name}`);
        ctx.persist();
        renderPartners(container, ctx);
        ctx.toast(`Partenerul „${vals.name}” a fost adăugat!`, 'success');
      });
    });

    container.querySelectorAll('[data-edit-partner]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.partners.find(x => x.id === btn.dataset.editPartner);
        if (!p) return;
        ctx.openFormModal(`Editează: ${p.name}`, [
          { name: 'name', label: 'Nume partener', value: p.name, required: true },
          { name: 'category', label: 'Categorie / Tier', type: 'select', value: p.category || 'Instituțional', options: [
            { value: 'Instituțional', label: 'Instituțional' },
            { value: 'Gold', label: 'Gold Partner' },
            { value: 'Silver', label: 'Silver Partner' },
            { value: 'Media', label: 'Partener Media' },
            { value: 'Academic', label: 'Partener Academic' }
          ]},
          { name: 'url', label: 'Website partener', value: p.url || '' },
          { name: 'logoUrl', label: 'URL Siglă', value: p.logoUrl || '' }
        ], vals => {
          p.name = vals.name;
          p.category = vals.category;
          p.url = vals.url;
          p.logoUrl = vals.logoUrl;
          ctx.addBackup(`Partener editat: ${p.name}`);
          ctx.persist();
          renderPartners(container, ctx);
          ctx.toast('Partener actualizat!', 'success');
        });
      });
    });

    container.querySelectorAll('[data-partner-logo]').forEach(inp => {
      inp.addEventListener('change', async () => {
        const f = inp.files?.[0];
        const p = state.partners.find(x => x.id === inp.dataset.partnerLogo);
        if (!f || !p) return;
        try {
          p.logoUrl = await handleWebpFile(f, ctx, { maxWidth: 600, quality: 0.9 });
          ctx.persist();
          renderPartners(container, ctx);
        } catch (err) { ctx.toast(err.message, 'warn'); }
      });
    });

    container.querySelectorAll('[data-toggle-partner]').forEach(chk => {
      chk.addEventListener('change', () => {
        const p = state.partners.find(x => x.id === chk.dataset.togglePartner);
        if (p) { p.active = chk.checked; ctx.persist(); renderPartners(container, ctx); }
      });
    });

    // Drag & Drop reordering with 6-dot grip handle
    let dragPtIdx = null;
    const ptCards = container.querySelectorAll('.partner-dnd-card');
    ptCards.forEach(card => {
      card.addEventListener('dragstart', e => {
        dragPtIdx = Number(card.dataset.partnerIdx);
        card.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('is-dragging');
        ptCards.forEach(c => c.classList.remove('is-drag-over'));
        dragPtIdx = null;
      });
      card.addEventListener('dragover', e => {
        if (dragPtIdx === null) return;
        e.preventDefault();
        card.classList.add('is-drag-over');
      });
      card.addEventListener('dragleave', () => card.classList.remove('is-drag-over'));
      card.addEventListener('drop', e => {
        if (dragPtIdx === null) return;
        e.preventDefault();
        const dropIdx = Number(card.dataset.partnerIdx);
        if (dropIdx !== dragPtIdx) {
          const [moved] = state.partners.splice(dragPtIdx, 1);
          state.partners.splice(dropIdx, 0, moved);
          ctx.persist();
          renderPartners(container, ctx);
          ctx.toast('Ordinea partenerilor a fost actualizată!', 'success');
        }
      });
    });

    container.querySelectorAll('[data-del-partner]').forEach(b => {
      b.addEventListener('click', () => {
        state.partners = state.partners.filter(x => x.id !== b.dataset.delPartner);
        ctx.persist();
        renderPartners(container, ctx);
        ctx.toast('Partener eliminat.');
      });
    });

    container.querySelector('#pushPartnersBtn').addEventListener('click', () => {
      ctx.pushStaticPage('parteneri', 'Parteneri', api.compilePartnersHtml(state.partners));
    });
  }

  // ===================== 14. HEADER & FOOTER (MKT, PR, BEE) =====================
  const GRIP_SVG = '<svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14" aria-hidden="true"><circle cx="5.5" cy="3.5" r="1.25"/><circle cx="10.5" cy="3.5" r="1.25"/><circle cx="5.5" cy="8" r="1.25"/><circle cx="10.5" cy="8" r="1.25"/><circle cx="5.5" cy="12.5" r="1.25"/><circle cx="10.5" cy="12.5" r="1.25"/></svg>';
  const CHEVRON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="14" height="14" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

  function renderHeaderFooter(container, ctx) {
    const { state } = ctx;
    const seedHf = window.ELSA_SEED_DATA.headerFooter;
    if (!state.headerFooter || !state.headerFooter._themeSeedV2) {
      state.headerFooter = JSON.parse(JSON.stringify(seedHf));
      ctx.persist();
    }
    const hf = state.headerFooter;
    const catalog = window.ELSA_SEED_DATA.socialCatalog || [];
    if (!Array.isArray(hf.navLinks)) hf.navLinks = [];
    hf.navLinks.forEach(l => { if (!Array.isArray(l.sublinks)) l.sublinks = []; });
    if (!Array.isArray(hf.footerCols)) hf.footerCols = [];
    if (!Array.isArray(hf.socialLinks)) {
      hf.socialLinks = [];
      if (hf.social) {
        Object.entries(hf.social).forEach(([k, url]) => {
          if (url) hf.socialLinks.push({ platform: k, url, enabled: true });
        });
      }
    }
    if (!ctx._expandedNavSet) ctx._expandedNavSet = new Set();

    const getSocialMeta = id => catalog.find(s => s.id === id) || { id, name: id, placeholder: 'https://...', svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/></svg>' };

    container.innerHTML = `
      <div class="cms-header-row">
        <div>
          <h1>Header &amp; Footer</h1>
          <p class="muted small">Prepopulat din <code>theme.xml</code>. Reordonează prin drag &amp; drop, gestionează submeniurile și alege platformele social media.</p>
        </div>
        <div class="head-actions">
          <button class="btn-secondary" id="resetHfThemeBtn" type="button" title="Reîncarcă linkurile implicite din tema online">Resetează din temă</button>
          <button class="btn-secondary" id="pushHfBtn" type="button">Publish</button>
          <button class="btn-primary" id="saveHfBtn" type="button">Salvează</button>
        </div>
      </div>

      <!-- LIVE HEADER PREVIEW -->
      <div class="panel-card" style="margin-bottom:16px;">
        <div class="card-head"><h3>Preview Header</h3></div>
        <div class="hf-preview-header">
          <div class="hf-preview-logo">
            ${hf.logoUrl ? `<img src="${esc(hf.logoUrl)}" alt="ELSA" />` : '<strong>ELSA România</strong>'}
          </div>
          <nav class="hf-preview-nav">
            ${hf.navLinks.map(l => `
              <span class="hf-prev-item">
                ${esc(l.label)}${l.sublinks && l.sublinks.length ? ' ▾' : ''}
              </span>
            `).join('')}
          </nav>
          <span class="hf-preview-cta">${esc(hf.ctaText || 'Contact Us')}</span>
        </div>
      </div>

      <!-- HEADER EDITOR (DRAG & DROP + SUBLINKS DROPDOWN) -->
      <div class="panel-card" style="margin-bottom:16px;">
        <div class="card-head">
          <div>
            <h3>Setări Header &amp; Meniu</h3>
            <p class="muted small">Trage de iconița cu 6 puncte pentru reordonare. Apasă pe săgeată pentru a adăuga sublink-uri.</p>
          </div>
          <button class="btn-secondary btn-sm" id="addNavLinkBtn" type="button">+ Link meniu</button>
        </div>
        <div class="form-grid-3">
          <div class="field">
            <span>Siglă Header (WebP/SVG)</span>
            <label class="btn-secondary btn-sm file-upload-label" style="align-self:flex-start;">
              ↑ Încarcă siglă
              <input type="file" id="hfLogoUpload" accept="image/*" hidden />
            </label>
          </div>
          <label class="field"><span>Text buton CTA</span><input id="hfCtaText" type="text" value="${esc(hf.ctaText || '')}" /></label>
          <label class="field"><span>Link buton CTA</span><input id="hfCtaUrl" type="text" value="${esc(hf.ctaUrl || '')}" /></label>
        </div>

        <div class="hf-nav-dnd-list" id="hfNavDndList">
          ${hf.navLinks.map((l, i) => {
            const expanded = ctx._expandedNavSet.has(i);
            const subCount = (l.sublinks || []).length;
            return `
              <div class="hf-nav-item ${expanded ? 'is-expanded' : ''}" data-nav-idx="${i}" draggable="true">
                <div class="hf-nav-row">
                  <button class="hf-grip-handle" type="button" title="Trage pentru a reordona" aria-label="Reordonează ${esc(l.label)}">${GRIP_SVG}</button>
                  <button class="hf-expand-btn" type="button" data-toggle-nav="${i}" aria-expanded="${expanded}" title="Sublink-uri dropdown">
                    ${CHEVRON_SVG}
                  </button>
                  <div class="hf-nav-label-cell">
                    <strong>${esc(l.label)}</strong>
                    ${subCount ? `<span class="badge-soft">${subCount} ${subCount === 1 ? 'sublink' : 'sublink-uri'}</span>` : ''}
                  </div>
                  <code class="hf-nav-url-cell">${esc(l.url)}</code>
                  <div class="panel-actions" style="gap:6px;flex-shrink:0;">
                    <button class="btn-secondary btn-sm" data-edit-nav="${i}" type="button">Edit</button>
                    <button class="btn-danger btn-sm" data-del-nav="${i}" type="button" aria-label="Șterge ${esc(l.label)}">×</button>
                  </div>
                </div>

                <div class="hf-sublinks-panel ${expanded ? '' : 'is-hidden'}">
                  <div class="hf-sublinks-head">
                    <span class="muted small">Sublink-uri pentru <strong>${esc(l.label)}</strong></span>
                    <button class="btn-secondary btn-sm" data-add-sub="${i}" type="button">+ Sublink</button>
                  </div>
                  <div class="hf-sublinks-list" data-sub-parent="${i}">
                    ${(l.sublinks || []).map((sub, si) => `
                      <div class="hf-sub-row" draggable="true" data-sub-parent="${i}" data-sub-idx="${si}">
                        <span class="hf-grip-handle is-sub" title="Trage pentru a reordona">${GRIP_SVG}</span>
                        <strong class="hf-sub-label">${esc(sub.label)}</strong>
                        <code class="hf-sub-url">${esc(sub.url)}</code>
                        <div class="panel-actions" style="gap:4px;flex-shrink:0;">
                          <button class="btn-secondary btn-sm" data-edit-sub="${i}:${si}" type="button">Edit</button>
                          <button class="btn-danger btn-sm" data-del-sub="${i}:${si}" type="button">×</button>
                        </div>
                      </div>
                    `).join('') || '<span class="muted small">Nu există sublink-uri încă. Apasă „+ Sublink”.</span>'}
                  </div>
                </div>
              </div>
            `;
          }).join('') || '<p class="muted small">Niciun link în meniu.</p>'}
        </div>
      </div>

      <!-- LIVE FOOTER PREVIEW -->
      <div class="panel-card" style="margin-bottom:16px;">
        <div class="card-head"><h3>Preview Footer</h3></div>
        <div class="hf-preview-footer">
          <div class="hf-pf-brand">
            <strong>${esc(hf.footerTitle || 'ELSA Romania')}</strong>
            <p>${esc(hf.footerDesc || '')}</p>
            <div class="hf-pf-socials">
              ${hf.socialLinks.filter(s => s.enabled !== false && s.url).map(s => {
                const meta = getSocialMeta(s.platform);
                return `<a href="${esc(s.url)}" target="_blank" rel="noopener" title="${esc(meta.name)}">${meta.svg}</a>`;
              }).join('')}
            </div>
          </div>
          ${hf.footerCols.map(col => `
            <div class="hf-pf-col">
              <strong>${esc(col.heading)}</strong>
              ${(col.links || []).map(l => `<span>${esc(l.label)}</span>`).join('')}
            </div>
          `).join('')}
        </div>
      </div>

      <!-- FOOTER EDITOR -->
      <div class="panel-card">
        <div class="card-head"><h3>Setări Footer, Social Media &amp; Coloane</h3></div>
        <div class="form-grid-2">
          <label class="field"><span>Titlu Footer</span><input id="hfFootTitle" type="text" value="${esc(hf.footerTitle || '')}" /></label>
          <label class="field"><span>Descriere scurtă</span><input id="hfFootDesc" type="text" value="${esc(hf.footerDesc || '')}" /></label>
        </div>

        <!-- SOCIAL MEDIA PICKER (TOATE SIGLELE DIN TEMA XML) -->
        <div class="field" style="margin-top:4px;">
          <span>Platforme Social Media (selectează platformele dorite și completează linkul)</span>
          <div class="hf-social-picker">
            ${catalog.map(s => {
              const active = hf.socialLinks.some(x => x.platform === s.id);
              return `
                <button class="hf-social-chip ${active ? 'is-active' : ''}" data-toggle-social="${s.id}" type="button" title="${active ? 'Elimină' : 'Adaugă'} ${esc(s.name)}">
                  ${s.svg}
                  <span>${esc(s.name)}</span>
                </button>
              `;
            }).join('')}
          </div>
          <div class="hf-social-links-editor">
            ${hf.socialLinks.map((s, si) => {
              const meta = getSocialMeta(s.platform);
              return `
                <div class="hf-social-edit-row">
                  <span class="hf-social-badge">${meta.svg}<strong>${esc(meta.name)}</strong></span>
                  <input type="url" data-social-url="${si}" value="${esc(s.url || '')}" placeholder="${esc(meta.placeholder)}" />
                  <button class="btn-danger btn-sm" data-del-social="${si}" type="button" aria-label="Elimină ${esc(meta.name)}">×</button>
                </div>
              `;
            }).join('') || '<span class="muted small">Selectează cel puțin o platformă de mai sus pentru a o afișa în Footer.</span>'}
          </div>
        </div>

        <div class="form-grid-3" style="margin-top:8px;">
          ${hf.footerCols.map((col, ci) => `
            <div class="panel-card" style="padding:12px;background:var(--bg-input);">
              <div class="card-head">
                <input data-fcol-head="${ci}" type="text" value="${esc(col.heading)}" style="background:var(--bg-panel);border:1px solid var(--border-strong);border-radius:6px;padding:5px 8px;font-weight:600;width:100%;" />
                <button class="btn-secondary btn-sm" data-add-flink="${ci}" type="button">+</button>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${(col.links || []).map((l, li) => `
                  <div class="pb-layer-row">
                    <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${esc(l.url)}">${esc(l.label)}</span>
                    <div class="panel-actions" style="gap:4px;">
                      <button class="btn-secondary btn-sm" data-edit-flink="${ci}:${li}" type="button">Edit</button>
                      <button class="btn-danger btn-sm" data-del-flink="${ci}:${li}" type="button">×</button>
                    </div>
                  </div>
                `).join('') || '<span class="muted small">Fără linkuri.</span>'}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Drag & Drop for Header top-level links
    let dragNavIdx = null;
    const navItems = container.querySelectorAll('.hf-nav-item');
    navItems.forEach(item => {
      item.addEventListener('dragstart', e => {
        if (e.target.closest('.hf-sub-row')) return;
        dragNavIdx = Number(item.dataset.navIdx);
        item.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(dragNavIdx));
      });
      item.addEventListener('dragend', () => {
        item.classList.remove('is-dragging');
        navItems.forEach(el => el.classList.remove('is-drag-over'));
        dragNavIdx = null;
      });
      item.addEventListener('dragover', e => {
        if (dragNavIdx === null) return;
        e.preventDefault();
        item.classList.add('is-drag-over');
      });
      item.addEventListener('dragleave', () => item.classList.remove('is-drag-over'));
      item.addEventListener('drop', e => {
        if (dragNavIdx === null) return;
        e.preventDefault();
        const dropIdx = Number(item.dataset.navIdx);
        if (dropIdx !== dragNavIdx) {
          const [moved] = hf.navLinks.splice(dragNavIdx, 1);
          hf.navLinks.splice(dropIdx, 0, moved);
          ctx._expandedNavSet.clear();
          ctx.persist();
          renderHeaderFooter(container, ctx);
        }
      });
    });

    // Drag & Drop for Sublinks inside each Header dropdown
    let dragSub = null;
    container.querySelectorAll('.hf-sub-row').forEach(row => {
      row.addEventListener('dragstart', e => {
        e.stopPropagation();
        dragSub = { parent: Number(row.dataset.subParent), idx: Number(row.dataset.subIdx) };
        row.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
      });
      row.addEventListener('dragend', () => {
        row.classList.remove('is-dragging');
        container.querySelectorAll('.hf-sub-row').forEach(r => r.classList.remove('is-drag-over'));
        dragSub = null;
      });
      row.addEventListener('dragover', e => {
        if (!dragSub || dragSub.parent !== Number(row.dataset.subParent)) return;
        e.preventDefault();
        e.stopPropagation();
        row.classList.add('is-drag-over');
      });
      row.addEventListener('dragleave', () => row.classList.remove('is-drag-over'));
      row.addEventListener('drop', e => {
        if (!dragSub || dragSub.parent !== Number(row.dataset.subParent)) return;
        e.preventDefault();
        e.stopPropagation();
        const list = hf.navLinks[dragSub.parent].sublinks;
        const dropIdx = Number(row.dataset.subIdx);
        if (dropIdx !== dragSub.idx) {
          const [moved] = list.splice(dragSub.idx, 1);
          list.splice(dropIdx, 0, moved);
          ctx.persist();
          renderHeaderFooter(container, ctx);
        }
      });
    });

    // Expand/collapse sublink dropdown
    container.querySelectorAll('[data-toggle-nav]').forEach(b => b.addEventListener('click', () => {
      const idx = Number(b.dataset.toggleNav);
      if (ctx._expandedNavSet.has(idx)) ctx._expandedNavSet.delete(idx);
      else ctx._expandedNavSet.add(idx);
      renderHeaderFooter(container, ctx);
    }));

    // Header Logo upload
    container.querySelector('#hfLogoUpload').addEventListener('change', async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        hf.logoUrl = await handleWebpFile(f, ctx, { maxWidth: 400, quality: 0.9 });
        ctx.persist();
        renderHeaderFooter(container, ctx);
      } catch (err) { ctx.toast(err.message, 'warn'); }
    });

    // Header Links CRUD
    container.querySelector('#addNavLinkBtn').addEventListener('click', () => {
      ctx.openFormModal('Link nou în Header', [
        { name: 'label', label: 'Etichetă', required: true, placeholder: 'Ex: Events' },
        { name: 'url', label: 'URL destinație (sau "-" pentru dropdown)', required: true, placeholder: '/p/events.html' }
      ], vals => { hf.navLinks.push({ ...vals, sublinks: [] }); ctx.persist(); renderHeaderFooter(container, ctx); });
    });
    container.querySelectorAll('[data-edit-nav]').forEach(b => b.addEventListener('click', () => {
      const i = Number(b.dataset.editNav);
      const item = hf.navLinks[i];
      ctx.openFormModal('Editează link Header', [
        { name: 'label', label: 'Etichetă', value: item.label, required: true },
        { name: 'url', label: 'URL destinație (sau "-" pentru dropdown)', value: item.url, required: true }
      ], vals => { item.label = vals.label; item.url = vals.url; ctx.persist(); renderHeaderFooter(container, ctx); });
    }));
    container.querySelectorAll('[data-del-nav]').forEach(b => b.addEventListener('click', () => {
      const idx = Number(b.dataset.delNav);
      hf.navLinks.splice(idx, 1);
      ctx._expandedNavSet.delete(idx);
      ctx.persist(); renderHeaderFooter(container, ctx);
    }));

    // Sublinks CRUD
    container.querySelectorAll('[data-add-sub]').forEach(b => b.addEventListener('click', () => {
      const pi = Number(b.dataset.addSub);
      ctx.openFormModal(`Sublink nou pentru „${hf.navLinks[pi].label}”`, [
        { name: 'label', label: 'Etichetă sublink', required: true, placeholder: 'Ex: Local Groups' },
        { name: 'url', label: 'URL destinație', required: true, placeholder: '/p/local-groups.html' }
      ], vals => {
        hf.navLinks[pi].sublinks.push(vals);
        ctx._expandedNavSet.add(pi);
        ctx.persist();
        renderHeaderFooter(container, ctx);
      });
    }));
    container.querySelectorAll('[data-edit-sub]').forEach(b => b.addEventListener('click', () => {
      const [pi, si] = b.dataset.editSub.split(':').map(Number);
      const item = hf.navLinks[pi].sublinks[si];
      ctx.openFormModal('Editează sublink', [
        { name: 'label', label: 'Etichetă sublink', value: item.label, required: true },
        { name: 'url', label: 'URL destinație', value: item.url, required: true }
      ], vals => { hf.navLinks[pi].sublinks[si] = vals; ctx.persist(); renderHeaderFooter(container, ctx); });
    }));
    container.querySelectorAll('[data-del-sub]').forEach(b => b.addEventListener('click', () => {
      const [pi, si] = b.dataset.delSub.split(':').map(Number);
      hf.navLinks[pi].sublinks.splice(si, 1);
      ctx.persist(); renderHeaderFooter(container, ctx);
    }));

    // Social Media Picker wiring
    container.querySelectorAll('[data-toggle-social]').forEach(b => b.addEventListener('click', () => {
      const pid = b.dataset.toggleSocial;
      const existingIdx = hf.socialLinks.findIndex(x => x.platform === pid);
      if (existingIdx >= 0) hf.socialLinks.splice(existingIdx, 1);
      else hf.socialLinks.push({ platform: pid, url: '', enabled: true });
      ctx.persist();
      renderHeaderFooter(container, ctx);
    }));
    container.querySelectorAll('[data-social-url]').forEach(inp => inp.addEventListener('input', () => {
      const idx = Number(inp.dataset.socialUrl);
      if (hf.socialLinks[idx]) hf.socialLinks[idx].url = inp.value.trim();
    }));
    container.querySelectorAll('[data-del-social]').forEach(b => b.addEventListener('click', () => {
      hf.socialLinks.splice(Number(b.dataset.delSocial), 1);
      ctx.persist();
      renderHeaderFooter(container, ctx);
    }));

    // Footer Columns CRUD
    container.querySelectorAll('[data-add-flink]').forEach(b => b.addEventListener('click', () => {
      const ci = Number(b.dataset.addFlink);
      ctx.openFormModal(`Link nou în ${hf.footerCols[ci].heading}`, [
        { name: 'label', label: 'Text link', required: true },
        { name: 'url', label: 'URL destinație', required: true, placeholder: '/p/...' }
      ], vals => { hf.footerCols[ci].links.push(vals); ctx.persist(); renderHeaderFooter(container, ctx); });
    }));
    container.querySelectorAll('[data-edit-flink]').forEach(b => b.addEventListener('click', () => {
      const [ci, li] = b.dataset.editFlink.split(':').map(Number);
      const item = hf.footerCols[ci].links[li];
      ctx.openFormModal('Editează link Footer', [
        { name: 'label', label: 'Text link', value: item.label, required: true },
        { name: 'url', label: 'URL destinație', value: item.url, required: true }
      ], vals => { hf.footerCols[ci].links[li] = vals; ctx.persist(); renderHeaderFooter(container, ctx); });
    }));
    container.querySelectorAll('[data-del-flink]').forEach(b => b.addEventListener('click', () => {
      const [ci, li] = b.dataset.delFlink.split(':').map(Number);
      hf.footerCols[ci].links.splice(li, 1);
      ctx.persist(); renderHeaderFooter(container, ctx);
    }));

    const collectFields = () => {
      hf.ctaText = container.querySelector('#hfCtaText').value.trim();
      hf.ctaUrl = container.querySelector('#hfCtaUrl').value.trim();
      hf.footerTitle = container.querySelector('#hfFootTitle').value.trim();
      hf.footerDesc = container.querySelector('#hfFootDesc').value.trim();
      container.querySelectorAll('[data-social-url]').forEach(inp => {
        const idx = Number(inp.dataset.socialUrl);
        if (hf.socialLinks[idx]) hf.socialLinks[idx].url = inp.value.trim();
      });
      container.querySelectorAll('[data-fcol-head]').forEach(inp => {
        hf.footerCols[Number(inp.dataset.fcolHead)].heading = inp.value.trim();
      });
    };

    container.querySelector('#resetHfThemeBtn').addEventListener('click', () => {
      state.headerFooter = JSON.parse(JSON.stringify(window.ELSA_SEED_DATA.headerFooter));
      ctx._expandedNavSet.clear();
      ctx.persist();
      renderHeaderFooter(container, ctx);
      ctx.toast('Header, Footer și Social Media reîncărcate din tema online!', 'success');
    });
    container.querySelector('#saveHfBtn').addEventListener('click', () => {
      collectFields();
      ctx.addBackup('Header & Footer');
      ctx.persist();
      renderHeaderFooter(container, ctx);
      ctx.toast('Header & Footer salvate!', 'success');
    });
    container.querySelector('#pushHfBtn').addEventListener('click', () => {
      collectFields();
      ctx.persist();
      ctx.pushStaticPage('site-chrome', 'Site Header & Footer Config', api.compileHeaderFooterHtml(hf));
    });
  }

  window.ELSA_EDITORS = {
    documents: renderDocuments,
    projects: renderProjects,
    partners: renderPartners,
    'header-footer': renderHeaderFooter,
    board: renderBoard,
    team: renderNationalTeam,
    'former-board': renderFormerBoard,
    'local-groups': renderLocalGroups,
    contact: renderContact,
    about: renderAbout,
    legal: renderLegal,
    error404: render404,
    banner: renderBanner,
    branding: renderBranding
  };
})();
