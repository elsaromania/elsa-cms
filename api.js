// Blogger API v3 + Google Drive API v3 + Compilatoare HTML complete pentru theme.xml

(function () {
  const STORAGE_KEY = 'elsa_cms_state_v2';
  const CFG_KEY = 'elsa_cms_api_cfg_v1';
  const TOKEN_KEY = 'elsa_cms_oauth_token_v1';
  const SESSION_KEY = 'elsa_cms_session_v1';
  const SESSION_MAX_MS = 12 * 60 * 60 * 1000; // 12 ore

  const DEFAULT_CFG = {
    clientId: '931206957361-1l6c0es6kuds6pq71u10e4p8qkq126g3.apps.googleusercontent.com',
    blogId: '',
    blogUrl: 'https://elsaromania.blogspot.com/',
    driveFolderId: ''
  };

  function loadStoredToken() {
    try {
      const raw = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null');
      if (raw && raw.token && raw.expiresAt && Date.now() < raw.expiresAt - 60000) {
        return raw.token;
      }
    } catch (e) {}
    return null;
  }

  function saveStoredToken(token, expiresInSec) {
    const ttl = Math.max(300, Number(expiresInSec) || 3500) * 1000;
    localStorage.setItem(TOKEN_KEY, JSON.stringify({ token, expiresAt: Date.now() + ttl }));
  }

  function clearStoredToken() {
    localStorage.removeItem(TOKEN_KEY);
    if (window.ELSA_API) window.ELSA_API.accessToken = null;
  }

  function loadStoredSession() {
    try {
      const raw = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      if (raw && raw.email && raw.expiresAt && Date.now() < raw.expiresAt) {
        return raw;
      }
      if (raw) localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
    return null;
  }

  function saveStoredSession(email, profile = {}) {
    const now = Date.now();
    const payload = {
      email: String(email || '').toLowerCase().trim(),
      name: profile.name || email,
      role: profile.role || 'Member',
      initials: profile.initials || 'ER',
      picture: profile.picture || '',
      startedAt: now,
      expiresAt: now + SESSION_MAX_MS
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    return payload;
  }

  function clearStoredSession() {
    localStorage.removeItem(SESSION_KEY);
    clearStoredToken();
  }

  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, '&quot;');
  }

  function loadConfig() {
    try {
      return Object.assign({}, DEFAULT_CFG, JSON.parse(localStorage.getItem(CFG_KEY) || '{}'));
    } catch (e) {
      return Object.assign({}, DEFAULT_CFG);
    }
  }
  function saveConfig(cfg) {
    localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  }

  function loadState() {
    const seed = JSON.parse(JSON.stringify(window.ELSA_SEED_DATA));
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem('elsa_cms_state_v1') || 'null');
      if (saved && typeof saved === 'object') {
        return Object.assign(seed, saved);
      }
    } catch (e) {}
    return seed;
  }
  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // ===================== COMPILATOARE HTML COMPATIBILE THEME.XML =====================

  function formatRichTextBlock(text) {
    return (text || '')
      .split(/\n{2,}/)
      .map(p => p.trim())
      .filter(Boolean)
      .map(p => {
        const imgMatch = p.match(/^\[Imagine:\s*([^\]]*)\]\(([^)]+)\)$/);
        if (imgMatch) {
          return `<div class="separator" style="clear:both;text-align:center;"><img src="${escapeAttr(imgMatch[2].trim())}" alt="${escapeAttr(imgMatch[1].trim())}" /></div>`;
        }
        if (p.startsWith('## ')) {
          return `<h2>${escapeHtml(p.slice(3).trim())}</h2>`;
        }
        if (p.startsWith('### ')) {
          return `<h3>${escapeHtml(p.slice(4).trim())}</h3>`;
        }
        if (p.startsWith('> ')) {
          return `<blockquote>${escapeHtml(p.slice(2).trim())}</blockquote>`;
        }
        if (p === '---' || p === '***') {
          return '<hr/>';
        }
        const lines = p.split('\n');
        if (lines.every(l => l.trim().startsWith('- '))) {
          return `<ul>\n${lines.map(l => `  <li>${inlineFormat(l.trim().slice(2))}</li>`).join('\n')}\n</ul>`;
        }
        if (lines.every(l => /^\d+\.\s+/.test(l.trim()))) {
          return `<ol>\n${lines.map(l => `  <li>${inlineFormat(l.trim().replace(/^\d+\.\s+/, ''))}</li>`).join('\n')}\n</ol>`;
        }
        return `<p>${lines.map(inlineFormat).join('<br/>')}</p>`;
      })
      .join('\n');
  }

  function inlineFormat(line) {
    let out = escapeHtml(line);
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    return out;
  }

  function compileArticleToBloggerHtml(article) {
    const safeAuthor = (article.author || 'ELSA România').trim();
    const coverBlock = article.coverUrl
      ? `<div class="separator" style="clear:both;text-align:center;"><img src="${escapeAttr(article.coverUrl)}" alt="${escapeAttr(article.title)}" /></div>\n`
      : '';
    const contentBlock = article.bodyHtml ? article.bodyHtml : formatRichTextBlock(article.body);
    return `<p>Autor: ${escapeHtml(safeAuthor)}</p>\n${coverBlock}${contentBlock}`;
  }

  function compileArticleLabels(article) {
    const labels = [];
    if (article.area) labels.push(article.area);
    if (article.project) labels.push(article.project);
    if (article.isFeatured) labels.push('Featured');
    if (article.isHero && article.area) labels.push(`Hero ${article.area}`);
    (article.tags || []).forEach(t => {
      const clean = t.trim();
      if (clean && !labels.some(l => l.toLowerCase() === clean.toLowerCase())) labels.push(clean);
    });
    return labels;
  }

  function compileDocumentsHtml(docs) {
    const byDept = {};
    docs.forEach(d => {
      const dept = d.dept || 'IM';
      if (!byDept[dept]) byDept[dept] = {};
      const flt = d.filter || 'General';
      if (!byDept[dept][flt]) byDept[dept][flt] = [];
      byDept[dept][flt].push(d);
    });
    const lines = [];
    Object.keys(byDept).forEach(dept => {
      lines.push(`      <p>Arie: ${escapeHtml(dept)}</p>`);
      Object.keys(byDept[dept]).forEach(flt => {
        lines.push(`      <p>Filtru: ${escapeHtml(flt)}</p>`);
        byDept[dept][flt].forEach(item => {
          lines.push(`      <p><a href="${escapeAttr(item.url)}">${escapeHtml(item.title)}</a></p>`);
        });
      });
    });
    return `<div class="nd-page">
  <header class="nd-hero">
    <h1>National Documents</h1>
  </header>
  <div class="nd-container">
    <div class="nd-toolbar">
      <div class="nd-search-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="#666666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path></svg>
        <input class="nd-search-input" id="ndSearchInput" placeholder="Search document" type="text" />
      </div>
      <div class="nd-filters-bar" id="ndFiltersBar"></div>
    </div>
    <div class="nd-main-grid">
      <div class="nd-tabs-col" id="ndTabsCol"></div>
      <div class="nd-content-col" id="ndContentCol"></div>
    </div>
    <div class="nd-compose-source" id="ndComposeSource">
${lines.join('\n')}
    </div>
  </div>
</div>`;
  }

  function compileProjectCardsHtml(projects) {
    return projects.map(p => {
      const parts = [`<p>Etichetă proiect: ${escapeHtml(p.label)}</p>`];
      if (p.imgUrl) {
        parts.push(`<div class="separator" style="clear:both;text-align:center;"><img src="${escapeAttr(p.imgUrl)}" alt="${escapeAttr(p.label)}" /></div>`);
      }
      parts.push(`<p><a href="${escapeAttr(p.href || '#')}">${escapeHtml(p.btnText || 'About project')}</a></p>`);
      if (p.btnBg) parts.push(`<p>Culoare buton: ${escapeHtml(p.btnBg)}</p>`);
      if (p.btnColor) parts.push(`<p>Culoare text: ${escapeHtml(p.btnColor)}</p>`);
      return parts.join('\n');
    }).join('\n<hr/>\n');
  }

  function compileHomeBannerHtml(b) {
    return `<div class="hb-editor-config">
  ${b.imgUrl ? `<img src="${escapeAttr(b.imgUrl)}" alt="${escapeAttr(b.title)}" />` : ''}
  <p data-field="title">${escapeHtml(b.title)}</p>
  <p data-field="desc">${escapeHtml(b.desc)}</p>
  <p data-field="btn-text">${escapeHtml(b.btnText)}</p>
  <p data-field="btn-link"><a href="${escapeAttr(b.btnLink)}">${escapeHtml(b.btnLink)}</a></p>
  <p data-field="box-bg">${escapeHtml(b.boxBg)}</p>
  <p data-field="title-color">${escapeHtml(b.titleColor)}</p>
  <p data-field="desc-color">${escapeHtml(b.descColor)}</p>
  <p data-field="btn-bg">${escapeHtml(b.btnBg)}</p>
  <p data-field="btn-text-color">${escapeHtml(b.btnTextColor)}</p>
</div>`;
  }

  function compileNationalBoardHtml(members) {
    return `<div class="nb-grid">\n` + members.map(m => `  <div class="elsa-member-card">
    <div class="elsa-member-img"><img src="${escapeAttr(m.imgUrl || '')}" alt="${escapeAttr(m.name)}" /></div>
    <div class="elsa-member-info">
      <h3 class="elsa-member-role">${escapeHtml(m.role)}</h3>
      <p class="elsa-member-name">${escapeHtml(m.name)}</p>
      <p class="elsa-member-email">${escapeHtml(m.email)}</p>
    </div>
    ${m.linkedin ? `<a class="elsa-member-linkedin" href="${escapeAttr(m.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}
  </div>`).join('\n') + `\n</div>`;
  }

  function compileNationalTeamHtml(groups) {
    return `<div class="nt-panels-wrapper">\n` + groups.map((g, idx) => {
      const cards = (g.members || []).map(m =>
        `    <div class="nt-team-card"><h3 class="nt-team-role">${escapeHtml(m.role)}</h3><p class="nt-team-name">${escapeHtml(m.name)}</p></div>`
      ).join('\n');
      return `  <div class="nt-editor-label">▼ ASISTENȚI: ${escapeHtml(g.dept)}</div>
  <div class="nt-panel${idx === 0 ? ' is-active' : ''}">
${cards}
  </div>`;
    }).join('\n') + `\n</div>`;
  }

  function compileFormerBoardsHtml(boards) {
    const rawItems = boards.map(b => {
      const items = (b.members || []).map(m => {
        const namePart = m.linkedin
          ? `<a href="${escapeAttr(m.linkedin)}" target="_blank" rel="noopener">${escapeHtml(m.name)}</a>`
          : escapeHtml(m.name);
        return `      <li>${escapeHtml(m.role)} - ${namePart}</li>`;
      }).join('\n');
      return `    <h2>${escapeHtml(b.year)}</h2>\n    <ul>\n${items}\n    </ul>`;
    }).join('\n');

    return `<div class="fb-page">
  <header class="fb-hero">
    <h1>Former Board Members</h1>
  </header>
  <div class="fb-container">
    <p class="fb-intro">Istoricul Birourilor Naționale ELSA România de-a lungul mandatelor.</p>
    <div class="fb-cta-wrap"><a class="fb-cta-btn" href="/p/elsa-romania.html">Current National Board</a></div>
    <div class="fb-layout">
      <div class="fb-years-col">
        <div class="fb-years-list" id="fbYearsList"></div>
        <div class="fb-scroll-track" id="fbScrollTrack"><div class="fb-scroll-thumb" id="fbScrollThumb"></div></div>
      </div>
      <div class="fb-board-col" id="fbPanelsContainer"></div>
    </div>
    <div class="fb-raw-data">
${rawItems}
    </div>
  </div>
</div>`;
  }

  function compileContactHtml(c) {
    const topicsHtml = (c.topics || []).map(t => `<li>${escapeHtml(t.label)} | ${escapeHtml(t.email)}</li>`).join('\n    ');
    const faqHtml = (c.faqs || []).map(f => `<h3>${escapeHtml(f.question)}</h3>\n    <p>${escapeHtml(f.answer)}</p>`).join('\n    ');
    return `<div class="ct-page">
  <header class="ct-hero">
    <h1>${escapeHtml(c.heroTitle)}</h1>
    <p>${escapeHtml(c.heroSubtitle)}</p>
  </header>
  <div class="ct-container" data-endpoint="${escapeAttr(c.endpoint)}">
    <ul class="cf-topics-cfg">
    ${topicsHtml}
    </ul>
    <div class="ct-layout">
      <div class="ct-form-box" id="ctFormBox">
        <form id="elsaContactForm" class="ct-form-inner" novalidate>
          <fieldset class="ct-field">
            <legend>Motivul contactării *</legend>
            <div class="ct-topics-grid" id="cfTopicsGrid" role="radiogroup"></div>
            <input type="hidden" id="cfSubject" name="subject" />
            <input type="hidden" id="cfRouteEmail" name="routeEmail" />
            <span class="ct-field-error" id="errSubject">Alege un motiv.</span>
          </fieldset>
          <div class="ct-row-2">
            <div class="ct-field"><label for="cfName">Nume complet *</label><input id="cfName" type="text" required /><span class="ct-field-error" id="errName">Introdu numele.</span></div>
            <div class="ct-field"><label for="cfEmail">Email *</label><input id="cfEmail" type="email" required /><span class="ct-field-error" id="errEmail">Introdu un email valid.</span></div>
          </div>
          <div class="ct-field"><label for="cfMessage">Mesaj *</label><textarea id="cfMessage" required></textarea><span class="ct-field-error" id="errMessage">Mesajul este prea scurt.</span></div>
          <label class="ct-gdpr"><input id="cfGdpr" type="checkbox" /><span>Sunt de acord cu <a href="/p/politica-de-confidentialitate.html">Politica de confidențialitate</a>.</span></label>
          <span class="ct-field-error" id="errGdpr">Confirmă acordul GDPR.</span>
          <div class="ct-actions"><div class="ct-status" id="cfStatus"></div><button class="ct-submit-btn" id="cfSubmitBtn" type="submit"><span id="cfSubmitLabel">Trimite mesajul</span></button></div>
        </form>
      </div>
      <aside class="ct-faq-col">
        <h2 class="ct-faq-heading">Întrebări frecvente</h2>
        <div class="ct-faq-source">
    ${faqHtml}
        </div>
        <div class="ct-faq-list" id="ctFaqList"></div>
      </aside>
    </div>
  </div>
</div>`;
  }

  function compileAboutHtml(a) {
    const valuesHtml = (a.values || []).map(v => `      <div class="au-value-item reveal"><h3>${escapeHtml(v.title)}</h3><p>${escapeHtml(v.text)}</p></div>`).join('\n');
    const cardsHtml = (a.cards || []).map(c => `        <article class="au-action-card is-${c.type === 'partner' ? 'partner' : 'board'}">
          <div class="au-action-card-header"><h3><a href="${escapeAttr(c.link)}">${escapeHtml(c.title)}</a></h3><p>${escapeHtml(c.desc)}</p></div>
          <div class="au-action-card-img">${c.imgUrl ? `<img src="${escapeAttr(c.imgUrl)}" alt="${escapeAttr(c.title)}" />` : ''}</div>
        </article>`).join('\n');
    return `<div class="elsa-about-page">
  <section class="au-hero-section">
    ${a.heroImgUrl ? `<div class="au-hero-bg-slot"><img src="${escapeAttr(a.heroImgUrl)}" alt="${escapeAttr(a.heroTitle)}" /></div>` : ''}
    <div class="au-hero-inner"><h1>${escapeHtml(a.heroTitle)}</h1></div>
  </section>
  <section class="au-intro-section">
    <div class="au-container au-intro-grid">
      <div class="au-intro-text">
        <p class="au-eyebrow">${escapeHtml(a.eyebrow)}</p>
        <h2>${escapeHtml(a.introTitle)}</h2>
        <p class="au-lead">${escapeHtml(a.introLead)}</p>
      </div>
      <div class="au-intro-media">${a.introImgUrl ? `<img src="${escapeAttr(a.introImgUrl)}" alt="${escapeAttr(a.introTitle)}" />` : ''}</div>
    </div>
  </section>
  <section class="au-values-section">
    <div class="au-container">
      <h2 class="au-values-heading">Our Core Values</h2>
      <div class="au-values-grid">
${valuesHtml}
      </div>
    </div>
  </section>
  <section class="au-split-section">
    <div class="au-container au-split-grid">
      <div class="au-cards-col">
${cardsHtml}
      </div>
      <blockquote class="au-quote-col">
        <p class="au-quote-body">${escapeHtml(a.quote)}</p>
        <p class="au-quote-meta"><strong>${escapeHtml(a.quoteMeta)}</strong></p>
      </blockquote>
    </div>
  </section>
</div>`;
  }

  function compileLegalPageHtml(lp) {
    const fullText = typeof lp.content === 'string'
      ? lp.content
      : (lp.sections || []).map(s => `## ${s.heading}\n\n${s.body}`).join('\n\n');
    return `<div class="lp-page">
  <header class="lp-hero"><h1>${escapeHtml(lp.title)}</h1></header>
  <div class="lp-container">
    <div class="lp-content">
      <p class="lp-updated">${escapeHtml(lp.updated)}</p>
${formatRichTextBlock(fullText)}
    </div>
    <aside class="lp-toc"><div class="lp-toc-title">Cuprins</div></aside>
  </div>
</div>`;
  }

  function compileHeaderFooterHtml(hf) {
    const safeJson = JSON.stringify(hf, null, 2).replace(/<\//g, '<\\/');
    return `<div class="elsa-chrome-config" data-updated="${new Date().toISOString().slice(0, 10)}">
  <script type="application/json" id="elsaHeaderFooterConfig">${safeJson}</script>
</div>`;
  }

  function compilePartnersHtml(partners) {
    const activeList = (partners || []).filter(p => p.active !== false);
    const items = activeList.map(p => {
      const href = p.url || '/p/parteneri.html';
      return `  <a class="partner-item" href="${escapeAttr(href)}" target="_blank" rel="noopener" data-category="${escapeAttr(p.category || 'Partener')}">
    <img src="${escapeAttr(p.logoUrl || '')}" alt="${escapeAttr(p.name)}" loading="lazy" />
  </a>`;
    }).join('\n');
    return `<div class="partners-cms-source" data-updated="${new Date().toISOString().slice(0, 10)}">
${items}
</div>`;
  }

  function compile404Html(e) {
    const linksHtml = (e.links || []).map(l => `  <p><a href="${escapeAttr(l.url)}">${escapeHtml(l.title)}</a></p>\n  <p>${escapeHtml(l.desc)}</p>`).join('\n');
    return `<div class="err-editor-config">
  <p>1. ${escapeHtml(e.code)}</p>
  <p>2. ${escapeHtml(e.title)}</p>
  <p>3. ${escapeHtml(e.desc)}</p>
  <p>4. ${escapeHtml(e.btn1Text)}</p>
  <p>5. <a href="${escapeAttr(e.btn1Link)}">${escapeHtml(e.btn1Link)}</a></p>
  <p>6. ${escapeHtml(e.btn2Text)}</p>
  <p>7. <a href="${escapeAttr(e.btn2Link)}">${escapeHtml(e.btn2Link)}</a></p>
  <p>8. ${escapeHtml(e.recHeading)}</p>
  <p>9. ${escapeHtml(e.featLabel)}</p>
  <p>10. ${escapeHtml(e.featTitle)}</p>
  <p>11. ${escapeHtml(e.featDesc)}</p>
  <p>12. ${escapeHtml(e.featBtnText)}</p>
  <p>13. <a href="${escapeAttr(e.featBtnLink)}">${escapeHtml(e.featBtnLink)}</a></p>
${linksHtml}
</div>`;
  }

  // ===================== GOOGLE OAUTH + BLOGGER API v3 =====================

  async function connectGoogleOAuth(cfg, opts = false) {
    if (!cfg.clientId) throw new Error('Completează Google OAuth Client ID.');
    const silent = typeof opts === 'boolean' ? opts : !!opts.silent;
    const loginHint = typeof opts === 'object' && opts ? (opts.loginHint || '') : '';
    return new Promise((resolve, reject) => {
      let settled = false;
      const done = (fn, val) => { if (!settled) { settled = true; fn(val); } };
      const init = () => {
        try {
          const clientOpts = {
            client_id: cfg.clientId,
            scope: 'https://www.googleapis.com/auth/blogger https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile',
            callback: (resp) => {
              if (resp && resp.access_token) {
                window.ELSA_API.accessToken = resp.access_token;
                saveStoredToken(resp.access_token, resp.expires_in);
                done(resolve, resp.access_token);
              } else {
                done(reject, new Error(resp?.error_description || 'Autentificarea Google a fost anulată.'));
              }
            },
            error_callback: (err) => {
              done(reject, new Error(err?.message || 'Fereastra Google OAuth a fost închisă sau blocată.'));
            }
          };
          if (loginHint) clientOpts.hint = loginHint;
          const client = window.google.accounts.oauth2.initTokenClient(clientOpts);
          const reqOpts = { prompt: silent ? '' : (loginHint ? '' : 'select_account') };
          if (loginHint) reqOpts.hint = loginHint;
          client.requestAccessToken(reqOpts);
        } catch (err) {
          done(reject, err);
        }
      };
      if (window.google && window.google.accounts && window.google.accounts.oauth2) init();
      else {
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.async = true;
        s.onload = init;
        s.onerror = () => done(reject, new Error('Nu s-a putut încărca Google Identity Services.'));
        document.head.appendChild(s);
      }
    });
  }

  // Parser universal pentru Figma Variables / W3C Design Tokens / Brand JSON
  function rgbObjToHex(obj) {
    if (!obj || typeof obj !== 'object') return null;
    if (typeof obj.r === 'number' && typeof obj.g === 'number' && typeof obj.b === 'number') {
      const scale = (obj.r <= 1 && obj.g <= 1 && obj.b <= 1) ? 255 : 1;
      const h = v => Math.max(0, Math.min(255, Math.round(v * scale))).toString(16).padStart(2, '0');
      return `#${h(obj.r)}${h(obj.g)}${h(obj.b)}`.toUpperCase();
    }
    return null;
  }

  function extractHexFromVal(val) {
    if (!val) return null;
    if (typeof val === 'string') {
      const m = val.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
      if (m) return ('#' + (m[1].length === 8 ? m[1].slice(0, 6) : m[1])).toUpperCase();
      return null;
    }
    if (typeof val === 'object') {
      if (val.$value !== undefined) return extractHexFromVal(val.$value);
      if (val.value !== undefined) return extractHexFromVal(val.value);
      return rgbObjToHex(val);
    }
    return null;
  }

  function collectNamedColors(node, prefix = '', out = []) {
    if (!node || typeof node !== 'object') return out;
    const direct = extractHexFromVal(node);
    if (direct) {
      out.push({ key: prefix.toLowerCase(), hex: direct });
      return out;
    }
    Object.entries(node).forEach(([k, v]) => {
      if (k.startsWith('$') || k === 'description' || k === 'extensions') return;
      const nextKey = prefix ? `${prefix}.${k}` : k;
      const hx = extractHexFromVal(v);
      if (hx) out.push({ key: nextKey.toLowerCase(), hex: hx });
      else if (v && typeof v === 'object') collectNamedColors(v, nextKey, out);
    });
    return out;
  }

  function buildBrandFromColors(name, namedColors, logoUrl = '') {
    const pick = (patterns, fallbackIdx) => {
      const hit = namedColors.find(c => patterns.some(p => c.key.includes(p)));
      if (hit) return hit.hex;
      return (namedColors[fallbackIdx] && namedColors[fallbackIdx].hex) || null;
    };
    const uniqueHex = Array.from(new Set(namedColors.map(c => c.hex)));
    return {
      id: 'br-' + Date.now() + '-' + Math.floor(Math.random() * 9999),
      name: String(name || 'Temă Figma').replace(/[_-]+/g, ' ').trim(),
      primary: pick(['primary', 'main', 'brand', 'base', 'dark', 'blue', '900', '700'], 0) || uniqueHex[0] || '#0A3087',
      secondary: pick(['secondary', 'support', 'mid', 'light', '500', '400'], 1) || uniqueHex[1] || uniqueHex[0] || '#3A77EA',
      accent: pick(['accent', 'orange', 'cta', 'highlight', 'action'], 2) || uniqueHex[2] || '#FF7400',
      surface: pick(['surface', 'bg', 'background', '100', '50', 'neutral', 'soft'], 3) || uniqueHex[3] || '#F3F5F9',
      palette: uniqueHex.slice(0, 8),
      logoUrl
    };
  }

  function parseFigmaBrandsJson(raw, fallbackName) {
    const results = [];
    if (!raw || typeof raw !== 'object') return results;

    // 1. Array de branduri directe
    if (Array.isArray(raw)) {
      raw.forEach((item, idx) => {
        const colors = collectNamedColors(item);
        results.push(buildBrandFromColors(item.name || item.brand || `${fallbackName} ${idx + 1}`, colors, item.logoUrl || ''));
      });
      return results;
    }

    // 2. Figma Variables Export cu collections / modes / variables
    if (Array.isArray(raw.collections)) {
      raw.collections.forEach(col => {
        if (Array.isArray(col.modes) && col.modes.length) {
          col.modes.forEach(mode => {
            const colors = collectNamedColors(mode.variables || mode.tokens || mode);
            if (colors.length) results.push(buildBrandFromColors(mode.name || col.name, colors));
          });
        } else {
          const colors = collectNamedColors(col);
          if (colors.length) results.push(buildBrandFromColors(col.name, colors));
        }
      });
      if (results.length) return results;
    }

    if (raw.modes && typeof raw.modes === 'object' && Array.isArray(raw.variables)) {
      Object.entries(raw.modes).forEach(([modeId, modeName]) => {
        const colors = [];
        raw.variables.forEach(v => {
          const val = v.valuesByMode && v.valuesByMode[modeId];
          const hx = extractHexFromVal(val);
          if (hx) colors.push({ key: (v.name || '').toLowerCase(), hex: hx });
        });
        if (colors.length) results.push(buildBrandFromColors(modeName, colors));
      });
      if (results.length) return results;
    }

    // 3. Obiect cu chei per brand (ex: { "ELSA Law Schools": { ... }, "Moot Court": { ... } })
    const topEntries = Object.entries(raw).filter(([k, v]) => !k.startsWith('$') && v && typeof v === 'object' && !extractHexFromVal(v));
    if (topEntries.length >= 2) {
      topEntries.forEach(([brandName, obj]) => {
        const colors = collectNamedColors(obj);
        if (colors.length) results.push(buildBrandFromColors(brandName, colors, obj.logoUrl || ''));
      });
      if (results.length) return results;
    }

    // 4. Un singur brand
    const allColors = collectNamedColors(raw);
    if (allColors.length) results.push(buildBrandFromColors(raw.name || fallbackName, allColors, raw.logoUrl || ''));
    return results;
  }

  async function apiRequest(url, options = {}, _retried = false) {
    if (!window.ELSA_API.accessToken) {
      const sess = loadStoredSession();
      if (sess && !_retried) {
        try {
          await connectGoogleOAuth(loadConfig(), { silent: true, loginHint: sess.email });
        } catch (e) {}
      }
    }
    const headers = Object.assign({ 'Authorization': `Bearer ${window.ELSA_API.accessToken}` }, options.headers || {});
    const res = await fetch(url, Object.assign({}, options, { headers }));
    if (res.status === 401 && !_retried) {
      clearStoredToken();
      const sess = loadStoredSession();
      if (sess) {
        try {
          await connectGoogleOAuth(loadConfig(), { silent: true, loginHint: sess.email });
          return apiRequest(url, options, true);
        } catch (e) {}
      }
    }
    if (!res.ok) throw new Error(`Google API (${res.status}): ${await res.text()}`);
    return res;
  }

  async function resolveBlogIdByUrl(blogUrl) {
    const res = await apiRequest(`https://www.googleapis.com/blogger/v3/blogs/byurl?url=${encodeURIComponent(blogUrl)}`);
    return (await res.json()).id;
  }

  function stripTagsToText(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html || '';
    tmp.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
    tmp.querySelectorAll('p, div, h1, h2, h3, h4, li').forEach(el => el.appendChild(document.createTextNode('\n\n')));
    return (tmp.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
  }

  function extractFirstImg(html) {
    const m = (html || '').match(/<img[^>]+src=["']([^"']+)["']/i);
    return m ? m[1] : '';
  }

  function detectPageTemplate(html) {
    if (html.includes('elsa-about-page')) return { label: 'about (.au-page)', editorKey: 'about' };
    if (html.includes('elsa-ro-page')) return { label: 'board+team (.elsa-ro-page)', editorKey: 'board' };
    if (html.includes('fb-page')) return { label: 'history (.fb-page)', editorKey: 'former-board' };
    if (html.includes('lg-page')) return { label: 'map (.lg-page)', editorKey: 'local-groups' };
    if (html.includes('nd-page') || html.includes('ndComposeSource')) return { label: 'docs (.nd-page)', editorKey: 'documents' };
    if (html.includes('bh-page')) return { label: 'blog-home (.bh-page)', editorKey: 'articles' };
    if (html.includes('ba-page')) return { label: 'blog-area (.ba-page)', editorKey: 'articles' };
    if (html.includes('ct-page')) return { label: 'contact (.ct-page)', editorKey: 'contact' };
    if (html.includes('lp-page')) return { label: 'legal (.lp-page)', editorKey: 'legal' };
    if (html.includes('err-editor-config')) return { label: 'error (.err-editor-config)', editorKey: 'error404' };
    if (html.includes('hb-editor-config')) return { label: 'home-banner', editorKey: 'banner' };
    return { label: 'custom HTML', editorKey: null };
  }

  async function fetchGoogleUserInfo() {
    if (!window.ELSA_API.accessToken) return null;
    try {
      const res = await apiRequest('https://www.googleapis.com/oauth2/v3/userinfo');
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  async function checkGrammar(text, language = 'ro') {
    const clean = (text || '').trim();
    if (!clean) return [];
    const params = new URLSearchParams({ text: clean.slice(0, 15000), language });
    try {
      const res = await fetch('https://api.languagetool.org/v2/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString()
      });
      if (!res.ok) throw new Error('LanguageTool indisponibil');
      const data = await res.json();
      return (data.matches || []).map(m => ({
        message: m.message,
        shortMessage: m.shortMessage || m.rule?.category?.name || 'Sugestie',
        offset: m.offset,
        length: m.length,
        badText: clean.slice(m.offset, m.offset + m.length),
        replacements: (m.replacements || []).slice(0, 4).map(r => r.value)
      }));
    } catch (e) {
      // Fallback local rapid (spații duble, cuvinte repetate, punctuație)
      const issues = [];
      const dbl = /\b(\w+)\s+\1\b/gi;
      let m;
      while ((m = dbl.exec(clean)) !== null) {
        issues.push({
          message: `Cuvânt repetat: „${m[0]}”`,
          shortMessage: 'Repetiție',
          offset: m.index,
          length: m[0].length,
          badText: m[0],
          replacements: [m[1]]
        });
      }
      const sp = /  +/g;
      while ((m = sp.exec(clean)) !== null) {
        issues.push({
          message: 'Spații multiple consecutive',
          shortMessage: 'Spațiere',
          offset: m.index,
          length: m[0].length,
          badText: m[0],
          replacements: [' ']
        });
      }
      return issues;
    }
  }

  function parseBloggerPost(post, knownAreas, knownProjects) {
    const labels = Array.isArray(post.labels) ? post.labels : [];
    const projNames = knownProjects.map(p => p.label.toLowerCase());
    let area = '', project = '', isHero = false, isFeatured = false;
    const tags = [];

    labels.forEach(raw => {
      const lbl = (raw || '').trim();
      const low = lbl.toLowerCase();
      if (low === 'featured') { isFeatured = true; return; }
      if (low === 'hero' || low.startsWith('hero ')) { isHero = true; return; }
      const matchedArea = knownAreas.find(a => a.code.toLowerCase() === low || a.name.toLowerCase() === low);
      if (matchedArea && !area) { area = matchedArea.code; return; }
      const projIdx = projNames.indexOf(low);
      if (projIdx !== -1 && !project) { project = knownProjects[projIdx].label; return; }
      tags.push(lbl);
    });

    const rawHtml = post.content || '';
    const coverUrl = extractFirstImg(rawHtml);
    let bodyText = stripTagsToText(rawHtml);
    let author = (post.author && post.author.displayName) ? post.author.displayName : 'ELSA România';
    const firstLine = bodyText.split('\n')[0]?.trim() || '';
    const authMatch = firstLine.match(/^(?:autor|author|by)\s*:\s*(.+)$/i);
    if (authMatch && authMatch[1]) {
      author = authMatch[1].trim();
      bodyText = bodyText.slice(firstLine.length).trim();
    }

    return {
      id: String(post.id),
      remoteId: String(post.id),
      title: post.title || 'Fără titlu',
      author,
      area: area || 'AA',
      project,
      tags,
      isHero,
      isFeatured,
      status: (post.status || '').toUpperCase() === 'DRAFT' ? 'draft' : 'live',
      coverUrl,
      body: bodyText,
      rawHtml,
      url: post.url || '',
      updatedAt: (post.updated || '').slice(0, 16).replace('T', ' '),
      comments: []
    };
  }

  async function syncFromBlogger(cfg, knownAreas, knownProjects) {
    if (!window.ELSA_API.accessToken) throw new Error('Nu ești autentificat cu Google.');
    let blogId = cfg.blogId;
    if (!blogId) {
      blogId = await resolveBlogIdByUrl(cfg.blogUrl || 'https://elsaromania.blogspot.com/');
      cfg.blogId = blogId;
      saveConfig(cfg);
    }

    const [postsRes, pagesRes] = await Promise.all([
      apiRequest(`https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(blogId)}/posts?status=live&status=draft&maxResults=100`).then(r => r.json()),
      apiRequest(`https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(blogId)}/pages?status=live&status=draft&maxResults=100`).then(r => r.json())
    ]);

    const articles = (postsRes.items || []).map(p => parseBloggerPost(p, knownAreas, knownProjects));
    const pages = (pagesRes.items || []).map(pg => {
      const det = detectPageTemplate(pg.content || '');
      return {
        id: String(pg.id),
        remoteId: String(pg.id),
        title: pg.title || 'Fără titlu',
        slug: pg.url ? new URL(pg.url).pathname : '',
        template: det.label,
        editorKey: det.editorKey,
        status: (pg.status || '').toUpperCase() === 'DRAFT' ? 'draft' : 'live',
        updatedAt: (pg.updated || '').slice(0, 10),
        url: pg.url || '',
        rawHtml: pg.content || ''
      };
    });

    return { blogId, articles, pages };
  }

  async function pushArticleToBlogger(article, cfg) {
    if (!window.ELSA_API.accessToken || !cfg.blogId) return { mode: 'local' };
    const payload = {
      kind: 'blogger#post',
      title: article.title,
      content: compileArticleToBloggerHtml(article),
      labels: compileArticleLabels(article)
    };
    if (article.scheduledAt) {
      const dt = new Date(article.scheduledAt);
      if (!isNaN(dt.getTime())) payload.published = dt.toISOString();
    }
    const isDraft = article.status !== 'live';
    if (article.remoteId) {
      const res = await apiRequest(
        `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(cfg.blogId)}/posts/${encodeURIComponent(article.remoteId)}`,
        { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
      );
      return { mode: 'live', data: await res.json() };
    }
    const res = await apiRequest(
      `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(cfg.blogId)}/posts/?isDraft=${isDraft}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
    );
    return { mode: 'live', data: await res.json() };
  }

  async function pushPageToBloggerBySlug(slugPart, title, html, cfg, pagesList, opts = {}) {
    if (!window.ELSA_API.accessToken || !cfg.blogId) return { mode: 'local', updated: false };
    const allowCreate = !!opts.allowCreate;
    const isDraft = opts.isDraft === true;
    const match = (pagesList || []).find(p => p.remoteId && (p.slug || '').toLowerCase().includes(slugPart.toLowerCase()));
    const payload = { kind: 'blogger#page', title, content: html };
    if (match) {
      const res = await apiRequest(
        `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(cfg.blogId)}/pages/${encodeURIComponent(match.remoteId)}`,
        { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
      );
      return { mode: 'live', updated: true, data: await res.json() };
    }
    if (!allowCreate) {
      // Nu creăm pagini draft noi în Google Blogger decât dacă utilizatorul apasă explicit „Publică live”
      return { mode: 'cms-draft', updated: false };
    }
    const res = await apiRequest(
      `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(cfg.blogId)}/pages/?isDraft=${isDraft}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
    );
    return { mode: 'live', updated: false, created: true, data: await res.json() };
  }

  // ===================== GOOGLE DRIVE API v3 =====================

  async function findOrCreateFolder(name, parentId = null) {
    let q = `mimeType = 'application/vnd.google-apps.folder' and name = '${name}' and trashed = false`;
    if (parentId) q += ` and '${parentId}' in parents`;
    const search = await apiRequest(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name)&pageSize=5`).then(r => r.json());
    if (search.files && search.files.length) return search.files[0].id;
    const meta = { name, mimeType: 'application/vnd.google-apps.folder' };
    if (parentId) meta.parents = [parentId];
    const created = await apiRequest('https://www.googleapis.com/drive/v3/files?fields=id', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(meta)
    }).then(r => r.json());
    return created.id;
  }

  async function ensureDriveStructure(cfg) {
    if (!window.ELSA_API.accessToken) throw new Error('Nu ești autentificat cu Google.');
    let rootId = cfg.driveFolderId;
    if (!rootId) {
      rootId = await findOrCreateFolder('ELSA_CMS_DATA');
      cfg.driveFolderId = rootId;
      saveConfig(cfg);
    }
    const [mediaFolderId, backupsFolderId] = await Promise.all([
      findOrCreateFolder('media', rootId),
      findOrCreateFolder('backups', rootId)
    ]);
    return { rootId, mediaFolderId, backupsFolderId };
  }

  async function findFileInFolder(name, folderId) {
    const q = `name = '${name}' and '${folderId}' in parents and trashed = false`;
    const res = await apiRequest(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name)&pageSize=5`).then(r => r.json());
    return (res.files && res.files[0]) || null;
  }

  async function readJsonFromDrive(name, folderId) {
    const f = await findFileInFolder(name, folderId);
    if (!f) return null;
    return await apiRequest(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`).then(r => r.json());
  }

  async function writeJsonToDrive(name, folderId, data) {
    const existing = await findFileInFolder(name, folderId);
    const content = JSON.stringify(data, null, 2);
    if (existing) {
      return await apiRequest(`https://www.googleapis.com/upload/drive/v3/files/${existing.id}?uploadType=media`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: content
      }).then(r => r.json());
    }
    const boundary = '-------elsaCmsJson' + Date.now();
    const meta = JSON.stringify({ name, parents: [folderId], mimeType: 'application/json' });
    const body =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n` +
      `--${boundary}\r\nContent-Type: application/json\r\n\r\n${content}\r\n--${boundary}--`;
    return await apiRequest('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name', {
      method: 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body
    }).then(r => r.json());
  }

  async function uploadWebpImage(file, cfg, options = {}) {
    const converted = await window.ELSA_WEBP.convertImageToWebP(file, options);
    if (!window.ELSA_API.accessToken) {
      return {
        mode: 'local',
        id: 'm-' + Date.now(),
        name: converted.name,
        url: converted.dataUrl,
        size: window.ELSA_WEBP.formatBytes(converted.finalSize),
        summary: converted.summary
      };
    }

    const { mediaFolderId } = await ensureDriveStructure(cfg);
    const boundary = '-------elsaMedia' + Date.now();
    const meta = JSON.stringify({ name: converted.name, parents: [mediaFolderId] });
    const body = new Blob([
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`,
      `--${boundary}\r\nContent-Type: ${converted.file.type || 'image/webp'}\r\n\r\n`,
      converted.file,
      `\r\n--${boundary}--`
    ], { type: `multipart/related; boundary=${boundary}` });

    const uploaded = await apiRequest('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name', {
      method: 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body
    }).then(r => r.json());

    try {
      await apiRequest(`https://www.googleapis.com/drive/v3/files/${uploaded.id}/permissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'reader', type: 'anyone' })
      });
    } catch (e) {}

    return {
      mode: 'drive',
      id: uploaded.id,
      name: uploaded.name,
      url: `https://lh3.googleusercontent.com/d/${uploaded.id}`,
      size: window.ELSA_WEBP.formatBytes(converted.finalSize),
      summary: converted.summary
    };
  }

  async function syncCmsDataWithDrive(cfg, state) {
    const { rootId } = await ensureDriveStructure(cfg);
    const [remoteUsers, remoteReviews, remoteFolders, remoteBrands, remoteMeta] = await Promise.all([
      readJsonFromDrive('users-roles.json', rootId),
      readJsonFromDrive('reviews.json', rootId),
      readJsonFromDrive('folders.json', rootId),
      readJsonFromDrive('brands.json', rootId),
      readJsonFromDrive('mandate-meta.json', rootId)
    ]);
    if (remoteMeta && typeof remoteMeta === 'object') {
      if (Number(remoteMeta.tutorialEpoch) > Number(state.tutorialEpoch || 0)) {
        state.tutorialEpoch = Number(remoteMeta.tutorialEpoch);
      }
      if (remoteMeta.currentMandate) state.currentMandate = remoteMeta.currentMandate;
    } else {
      await writeJsonToDrive('mandate-meta.json', rootId, {
        tutorialEpoch: state.tutorialEpoch || 1,
        currentMandate: state.currentMandate || '2026-2027'
      });
    }
    if (Array.isArray(remoteUsers) && remoteUsers.length) {
      const officialSeed = JSON.parse(JSON.stringify(window.ELSA_SEED_DATA.users));
      const officialEmails = new Set(officialSeed.map(u => u.email.toLowerCase()));
      const invited = remoteUsers.filter(u => {
        const em = (u.email || '').toLowerCase().trim();
        return em && em !== 'admin@ro.elsa.org' && !officialEmails.has(em);
      });
      state.users = officialSeed.concat(invited);
      // Curățăm imediat Drive-ul dacă conținea date vechi (ex: admin@ro.elsa.org)
      if (remoteUsers.some(u => (u.email || '').toLowerCase() === 'admin@ro.elsa.org') || remoteUsers.length < officialSeed.length) {
        writeJsonToDrive('users-roles.json', rootId, state.users).catch(() => {});
      }
    } else {
      await writeJsonToDrive('users-roles.json', rootId, state.users);
    }

    if (Array.isArray(remoteFolders) && remoteFolders.length) state.folders = remoteFolders;
    else await writeJsonToDrive('folders.json', rootId, state.folders);

    if (Array.isArray(remoteBrands) && remoteBrands.length) state.brands = remoteBrands;
    else await writeJsonToDrive('brands.json', rootId, state.brands);

    if (remoteReviews && typeof remoteReviews === 'object') {
      state.articles.forEach(a => { if (Array.isArray(remoteReviews[a.id])) a.comments = remoteReviews[a.id]; });
    } else {
      const reviewMap = {};
      state.articles.forEach(a => { if (a.comments?.length) reviewMap[a.id] = a.comments; });
      await writeJsonToDrive('reviews.json', rootId, reviewMap);
    }
    return { rootId };
  }

  async function saveReviewsToDrive(cfg, articles) {
    if (!window.ELSA_API.accessToken) return;
    const { rootId } = await ensureDriveStructure(cfg);
    const map = {};
    articles.forEach(a => { if (a.comments?.length) map[a.id] = a.comments; });
    await writeJsonToDrive('reviews.json', rootId, map);
  }
  async function saveUsersToDrive(cfg, users) {
    if (!window.ELSA_API.accessToken) return;
    const { rootId } = await ensureDriveStructure(cfg);
    await writeJsonToDrive('users-roles.json', rootId, users);
  }
  async function saveBrandsToDrive(cfg, brands) {
    if (!window.ELSA_API.accessToken) return;
    const { rootId } = await ensureDriveStructure(cfg);
    await writeJsonToDrive('brands.json', rootId, brands);
  }
  async function saveMandateMetaToDrive(cfg, meta) {
    if (!window.ELSA_API.accessToken) return;
    const { rootId } = await ensureDriveStructure(cfg);
    await writeJsonToDrive('mandate-meta.json', rootId, meta);
  }
  async function saveBackupToDrive(cfg, label, payloadObj) {
    if (!window.ELSA_API.accessToken) return;
    const { backupsFolderId } = await ensureDriveStructure(cfg);
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const safeName = `${stamp}_${(label || 'backup').replace(/[^a-z0-9_-]+/gi, '_')}.json`;
    await writeJsonToDrive(safeName, backupsFolderId, payloadObj);
  }

  // ===================== GOOGLE DRIVE PM STORAGE =====================
  async function loadPmFromDrive(cfg) {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    return await readJsonFromDrive('projects-pm.json', rootId);
  }

  async function savePmToDrive(cfg, pmData) {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    return await writeJsonToDrive('projects-pm.json', rootId, pmData);
  }

  // ===================== GOOGLE DOCS LIVE CREATION (VIA DRIVE API v3) =====================
  async function createGoogleDocFromHtml(cfg, title, htmlContent) {
    if (!window.ELSA_API.accessToken) {
      throw new Error('Conectează-te cu Google pentru a crea un Google Doc colaborativ.');
    }
    const { rootId } = await ensureDriveStructure(cfg);
    const boundary = 'elsa_doc_' + Date.now().toString(36);
    const metadata = {
      name: title,
      mimeType: 'application/vnd.google-apps.document',
      parents: rootId ? [rootId] : []
    };
    const body =
      `--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: text/html; charset=UTF-8\r\n\r\n` +
      `${htmlContent}\r\n` +
      `--${boundary}--`;

    const res = await apiRequest(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
      {
        method: 'POST',
        headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
        body
      }
    ).then(r => r.json());

    if (!res?.id) throw new Error('Google Drive nu a returnat ID-ul documentului.');
    return {
      id: res.id,
      name: res.name || title,
      url: res.webViewLink || `https://docs.google.com/document/d/${res.id}/edit`
    };
  }

  async function findFileWithMetaInFolder(name, folderId) {
    const q = `name = '${name}' and '${folderId}' in parents and trashed = false`;
    const res = await apiRequest(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name,modifiedTime)&pageSize=5`).then(r => r.json());
    return (res.files && res.files[0]) || null;
  }

  async function readJsonWithMetaFromDrive(name, folderId) {
    const f = await findFileWithMetaInFolder(name, folderId);
    if (!f) return null;
    const data = await apiRequest(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`).then(r => r.json());
    return { id: f.id, modifiedTime: f.modifiedTime || '', data };
  }

  async function uploadOriginalAssetToDrive(file, cfg, subfolder = 'covers') {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    const subId = await findOrCreateFolder(subfolder, rootId);
    const boundary = '-------elsaOrig' + Date.now();
    const safeName = `${Date.now().toString(36)}_${(file.name || 'asset.png').replace(/[^a-z0-9._-]+/gi, '_')}`;
    const meta = JSON.stringify({ name: safeName, parents: [subId] });
    const body = new Blob([
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`,
      `--${boundary}\r\nContent-Type: ${file.type || 'image/png'}\r\n\r\n`,
      file,
      `\r\n--${boundary}--`
    ], { type: `multipart/related; boundary=${boundary}` });

    const uploaded = await apiRequest('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name', {
      method: 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body
    }).then(r => r.json());

    try {
      await apiRequest(`https://www.googleapis.com/drive/v3/files/${uploaded.id}/permissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'reader', type: 'anyone' })
      });
    } catch (_) {}

    return {
      mode: 'drive',
      id: uploaded.id,
      name: uploaded.name || safeName,
      url: `https://lh3.googleusercontent.com/d/${uploaded.id}`
    };
  }

  async function getDocStudioMetaFromDrive(cfg) {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    return await findFileWithMetaInFolder('document-studio-icn.json', rootId);
  }

  async function loadDocStudioFromDrive(cfg) {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    return await readJsonWithMetaFromDrive('document-studio-icn.json', rootId);
  }

  async function saveDocStudioToDrive(cfg, data) {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    const res = await writeJsonToDrive('document-studio-icn.json', rootId, data);
    const meta = await findFileWithMetaInFolder('document-studio-icn.json', rootId);
    return { id: res?.id || meta?.id || '', modifiedTime: meta?.modifiedTime || new Date().toISOString() };
  }

  async function loadDocPresenceFromDrive(cfg) {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    return await readJsonFromDrive('document-studio-presence.json', rootId);
  }

  async function saveDocPresenceToDrive(cfg, data) {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    return await writeJsonToDrive('document-studio-presence.json', rootId, data);
  }

  async function loadGeneratedDocsFromDrive(cfg) {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    return await readJsonFromDrive('generated-docs.json', rootId);
  }

  async function saveGeneratedDocsToDrive(cfg, docsList) {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    return await writeJsonToDrive('generated-docs.json', rootId, docsList);
  }

  async function getCustomDocsMetaFromDrive(cfg) {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    return await findFileWithMetaInFolder('custom-docs.json', rootId);
  }

  async function loadCustomDocsFromDrive(cfg) {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    return await readJsonWithMetaFromDrive('custom-docs.json', rootId);
  }

  async function saveCustomDocsToDrive(cfg, payload) {
    if (!window.ELSA_API.accessToken) return null;
    const { rootId } = await ensureDriveStructure(cfg);
    const res = await writeJsonToDrive('custom-docs.json', rootId, payload);
    const meta = await findFileWithMetaInFolder('custom-docs.json', rootId);
    return { id: res?.id || meta?.id || '', modifiedTime: meta?.modifiedTime || new Date().toISOString() };
  }

  // ===================== GOOGLE CALENDAR API v3 (BIDIRECTIONAL) =====================
  async function fetchGoogleCalendarEvents(calendarId, timeMinIso, timeMaxIso) {
    const cid = encodeURIComponent(calendarId || 'primary');
    const url = `https://www.googleapis.com/calendar/v3/calendars/${cid}/events?singleEvents=true&orderBy=startTime&maxResults=250&timeMin=${encodeURIComponent(timeMinIso)}&timeMax=${encodeURIComponent(timeMaxIso)}`;
    const res = await apiRequest(url).then(r => r.json());
    return Array.isArray(res.items) ? res.items : [];
  }

  async function upsertGoogleCalendarEvent(calendarId, task) {
    const cid = encodeURIComponent(calendarId || 'primary');
    const startDay = task.startDate || task.dueDate;
    const endDay = task.dueDate || task.startDate;
    if (!endDay) return null;
    const endExclusive = new Date(endDay + 'T12:00:00Z');
    endExclusive.setUTCDate(endExclusive.getUTCDate() + 1);
    const endStr = endExclusive.toISOString().slice(0, 10);

    const payload = {
      summary: `[${task.area || 'BN'}] ${task.title}`,
      description: [
        task.desc || '',
        '',
        `Status: ${task.status || 'todo'}`,
        `Prioritate: ${task.priority || 'medium'}`,
        task.assignee ? `Responsabil: ${task.assignee}` : '',
        task.milestone ? 'Tip: Milestone' : '',
        `ELSA_TASK_ID:${task.id}`
      ].filter(line => line !== null).join('\n'),
      start: { date: startDay },
      end: { date: endStr }
    };

    if (task.googleEventId) {
      return await apiRequest(`https://www.googleapis.com/calendar/v3/calendars/${cid}/events/${encodeURIComponent(task.googleEventId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(r => r.json());
    }
    return await apiRequest(`https://www.googleapis.com/calendar/v3/calendars/${cid}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(r => r.json());
  }

  async function deleteGoogleCalendarEvent(calendarId, eventId) {
    if (!eventId) return;
    const cid = encodeURIComponent(calendarId || 'primary');
    await apiRequest(`https://www.googleapis.com/calendar/v3/calendars/${cid}/events/${encodeURIComponent(eventId)}`, {
      method: 'DELETE'
    }).catch(() => {});
  }

  window.ELSA_API = {
    accessToken: loadStoredToken(),
    clearStoredToken,
    loadStoredSession,
    saveStoredSession,
    clearStoredSession,
    SESSION_MAX_MS,
    parseFigmaBrandsJson,
    escapeHtml,
    escapeAttr,
    loadConfig,
    saveConfig,
    loadState,
    saveState,
    formatRichTextBlock,
    compileArticleToBloggerHtml,
    compileArticleLabels,
    compileDocumentsHtml,
    compileProjectCardsHtml,
    compileHomeBannerHtml,
    compileNationalBoardHtml,
    compileNationalTeamHtml,
    compileFormerBoardsHtml,
    compileContactHtml,
    compileAboutHtml,
    compileLegalPageHtml,
    compileHeaderFooterHtml,
    compilePartnersHtml,
    compile404Html,
    connectGoogleOAuth,
    fetchGoogleUserInfo,
    checkGrammar,
    syncFromBlogger,
    pushArticleToBlogger,
    pushPageToBloggerBySlug,
    ensureDriveStructure,
    syncCmsDataWithDrive,
    uploadWebpImage,
    saveReviewsToDrive,
    saveUsersToDrive,
    saveBrandsToDrive,
    saveMandateMetaToDrive,
    saveBackupToDrive,
    loadPmFromDrive,
    savePmToDrive,
    createGoogleDocFromHtml,
    uploadOriginalAssetToDrive,
    getDocStudioMetaFromDrive,
    loadDocStudioFromDrive,
    saveDocStudioToDrive,
    loadDocPresenceFromDrive,
    saveDocPresenceToDrive,
    loadGeneratedDocsFromDrive,
    saveGeneratedDocsToDrive,
    getCustomDocsMetaFromDrive,
    loadCustomDocsFromDrive,
    saveCustomDocsToDrive,
    fetchGoogleCalendarEvents,
    upsertGoogleCalendarEvent,
    deleteGoogleCalendarEvent
  };
})();
