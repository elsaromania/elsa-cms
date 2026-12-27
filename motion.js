/* ELSA Studio — Motion Layer (13 microinteractions, sub-pixel centered, interruptible)
   Respects prefers-reduced-motion automatically. */
(function () {
  const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE_POINTER = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  // ---------------- #2: SLIDING TAB INDICATOR (BORDER-BOX SAFE + RE-RENDER MEMORY) ----------------
  const indicatorGroups = new WeakMap();
  const lastGroupRects = new Map();

  function positionPill(container, active, pill, key) {
    if (!active || active.offsetParent === null) {
      pill.style.opacity = '0';
      return;
    }
    const cRect = container.getBoundingClientRect();
    const aRect = active.getBoundingClientRect();
    if (aRect.width === 0 || aRect.height === 0) {
      pill.style.opacity = '0';
      return;
    }
    // Subtract clientLeft/clientTop (container border width) so position:absolute aligns dead center inside padding box
    const x = aRect.left - cRect.left - container.clientLeft + container.scrollLeft;
    const y = aRect.top - cRect.top - container.clientTop + container.scrollTop;
    pill.style.opacity = '1';
    pill.style.width = `${aRect.width}px`;
    pill.style.height = `${aRect.height}px`;
    pill.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    if (key) lastGroupRects.set(key, { x, y, w: aRect.width, h: aRect.height });
  }

  function ensureIndicator(container, activeSelector, persistKey) {
    if (!container || REDUCED) return;
    const active = container.querySelector(activeSelector);
    if (!active) return;

    let pill = indicatorGroups.get(container);
    if (!pill || !container.contains(pill)) {
      pill = document.createElement('span');
      pill.className = 'motion-tab-indicator';
      pill.setAttribute('aria-hidden', 'true');
      container.classList.add('has-motion-indicator');
      container.prepend(pill);
      indicatorGroups.set(container, pill);

      const prev = persistKey ? lastGroupRects.get(persistKey) : null;
      const cRect = container.getBoundingClientRect();
      const aRect = active.getBoundingClientRect();
      const curX = aRect.left - cRect.left - container.clientLeft + container.scrollLeft;
      const curY = aRect.top - cRect.top - container.clientTop + container.scrollTop;
      const moved = !!(prev && (Math.abs(prev.x - curX) > 1.5 || Math.abs(prev.y - curY) > 1.5 || Math.abs(prev.w - aRect.width) > 1.5));

      pill.style.transition = 'none';
      if (moved) {
        // Slide smoothly ONLY when the active tab actually changed
        pill.style.opacity = '1';
        pill.style.width = `${prev.w}px`;
        pill.style.height = `${prev.h}px`;
        pill.style.transform = `translate3d(${prev.x.toFixed(2)}px, ${prev.y.toFixed(2)}px, 0)`;
        void pill.offsetWidth;
        pill.style.transition = '';
        requestAnimationFrame(() => positionPill(container, active, pill, persistKey));
      } else {
        positionPill(container, active, pill, persistKey);
        requestAnimationFrame(() => { pill.style.transition = ''; });
      }
      return;
    }
    positionPill(container, active, pill, persistKey);
  }

  function syncAllIndicators() {
    document.querySelectorAll('.primary-tabs').forEach(el => ensureIndicator(el, '.tab-btn.is-active', 'primary-tabs'));
    document.querySelectorAll('.segmented').forEach(el => ensureIndicator(el, '.seg-btn.is-active', 'segmented'));
    document.querySelectorAll('#pmScopeSwitch').forEach(el => ensureIndicator(el, '.route-pill.is-active', 'pm-scope'));
    document.querySelectorAll('.cms-subtabs').forEach(el => ensureIndicator(el, '.cms-subtab.is-active', 'cms-subtabs'));
    document.querySelectorAll('.ds-area-pills').forEach(el => ensureIndicator(el, '.route-pill.is-active', 'ds-area-pills'));
    document.querySelectorAll('.ds-page-nav').forEach(el => ensureIndicator(el, '.side-item.is-active', 'ds-page-nav'));
  }

  // ---------------- #3: NUMBER COUNTER (tabular-nums + count-up) ----------------
  const seenValues = new WeakMap();

  function animateNumber(el) {
    if (REDUCED || !el) return;
    const raw = (el.textContent || '').trim();
    const m = raw.match(/^([^\d\-]*)([\d.,]+)(.*)$/);
    if (!m) return;
    const prefix = m[1];
    const target = Number(m[2].replace(/,/g, ''));
    const suffix = m[3];
    if (!Number.isFinite(target)) return;
    const prev = seenValues.get(el);
    if (prev === target) return;
    const startVal = typeof prev === 'number' ? prev : Math.max(0, Math.floor(target * 0.4));
    seenValues.set(el, target);
    if (Math.abs(target - startVal) < 1) return;

    const startTime = performance.now();
    const dur = 400;
    const tick = now => {
      const t = Math.min(1, (now - startTime) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(startVal + (target - startVal) * eased);
      el.textContent = `${prefix}${val}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = raw;
    };
    requestAnimationFrame(tick);
  }

  function scanCounters() {
    document.querySelectorAll('.stat-card strong, .stat-value').forEach(animateNumber);
  }

  // ---------------- #5: MAGNETIC BUTTONS (desktop only, subtle max 5px) ----------------
  function attachMagnetic(selector) {
    if (REDUCED || !FINE_POINTER) return;
    document.querySelectorAll(selector).forEach(btn => {
      if (btn.dataset.motionMag === '1') return;
      btn.dataset.motionMag = '1';
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 4.5;
        const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 4.5;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  // ---------------- #6: UNIFORM MOUSE SPOTLIGHT ----------------
  function initSpotlight() {
    if (REDUCED || !FINE_POINTER) return;
    document.addEventListener('pointermove', e => {
      const card = e.target.closest('.shortcut-btn, .pm-card, .stat-card, .cms-card, .theme-preset-card, .panel-card.pm-list-group .pm-list-head');
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
      card.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  // ---------------- #9: DIRECTIONAL SLIDE FOR COACHMARK TUTORIAL ----------------
  function initCoachDirection() {
    if (REDUCED) return;
    document.addEventListener('click', e => {
      const card = document.getElementById('coachCard');
      if (!card || card.classList.contains('is-hidden')) return;
      let dir = '';
      if (e.target.closest('#onbNextBtn')) dir = 'next';
      else if (e.target.closest('#onbPrevBtn')) dir = 'prev';
      if (!dir) return;
      card.classList.remove('coach-slide-next', 'coach-slide-prev');
      void card.offsetWidth;
      card.classList.add(dir === 'next' ? 'coach-slide-next' : 'coach-slide-prev');
    }, true);
  }

  // ---------------- #13: ANIMATED UNDO TOAST ----------------
  window.elsaUndoToast = function (message, onUndo, durationMs = 6000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast motion-undo-toast';
    el.innerHTML = `
      <span>${message}</span>
      <button class="motion-undo-btn" type="button">Anulează</button>
    `;
    let undone = false;
    el.querySelector('.motion-undo-btn').addEventListener('click', () => {
      if (undone) return;
      undone = true;
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 220);
      if (typeof onUndo === 'function') onUndo();
    });
    container.appendChild(el);
    setTimeout(() => {
      if (undone || !el.isConnected) return;
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 240);
    }, durationMs);
  };

  function refresh() {
    syncAllIndicators();
    scanCounters();
    attachMagnetic('#authGateLoginBtn');
  }

  function init() {
    initSpotlight();
    initCoachDirection();
    refresh();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refresh);
    }

    let raf = 0;
    const schedule = () => {
      if (raf || document.hidden) return;
      raf = requestAnimationFrame(() => { raf = 0; refresh(); });
    };
    const obs = new MutationObserver(muts => {
      // Skip noise mutations inside large schedule grids, A4 pages, text editors, or our own indicator pill
      for (const m of muts) {
        const t = m.target;
        if (t && t.closest && t.closest('.ds-sched-grid, .ds-sg-layout, .ds-sg-inspector, .ds-a4-text, .ds-pages-stack, .motion-tab-indicator')) continue;
        schedule();
        return;
      }
    });
    obs.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class']
    });
    window.addEventListener('resize', schedule, { passive: true });
    document.addEventListener('click', e => {
      if (e.target?.closest?.('.tab-btn, .seg-btn, .route-pill, .cms-subtab, .side-item, .pm-list-head, [data-tab], [data-collection]')) {
        setTimeout(schedule, 24);
      }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
