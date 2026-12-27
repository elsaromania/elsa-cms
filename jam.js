/* ELSA Studio — Celebrations (Fireworks/Confetti) & FigJam-style Presence / Stickers */
(function () {
  const CHANNEL_NAME = 'elsa_studio_jam_v1';
  const STICKERS = ['🔥', '🎉', '👏', '😂', '❤️', '👀', '⚖️', '🚀'];
  const COLORS = ['#0d99ff', '#ff7400', '#10b981', '#a855f7', '#f43f5e', '#eab308', '#06b6d4', '#ec4899'];
  const JOIN_QUIPS = [
    n => `${n} tocmai a intrat în consolă. Ascunde drafturile.`,
    n => `Alertă Birou Național: ${n} a aterizat pe dashboard!`,
    n => `${n} e live. Se pare că chiar se muncește azi.`,
    n => `${n} a deschis ELSA Studio. Aruncă un sticker de bun venit!`,
    n => `${n} a intrat în scenă. Să înceapă magia editorială.`
  ];

  const myTabId = 'tab-' + Math.random().toString(36).slice(2, 10);
  const peers = new Map();
  let channel = null;
  let activeSticker = '';
  let lastMouseSend = 0;

  function colorFor(key) {
    let h = 0;
    const s = String(key || 'elsa');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return COLORS[h % COLORS.length];
  }

  function getMe() {
    if (document.body.classList.contains('is-locked')) return null;
    const u = typeof window.getElsaActiveUser === 'function' ? window.getElsaActiveUser() : null;
    if (!u || !u.email) return null;
    return {
      id: myTabId,
      email: u.email.toLowerCase(),
      name: u.name || u.email.split('@')[0],
      color: colorFor(u.email)
    };
  }

  function showJamToast(message, variant = 'jam') {
    const wrap = document.getElementById('toastContainer');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = `toast jam-toast is-${variant}`;
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 260);
    }, variant === 'celebrate' ? 4200 : 3800);
  }

  function launchFireworks() {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'jam-fx-canvas';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
    };
    resize();
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const particles = [];
    const burst = (cx, cy, count, isConfetti) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28;
        const spd = isConfetti ? 3.5 + Math.random() * 6.5 : 2.2 + Math.random() * 5.2;
        particles.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - (isConfetti ? 2.8 : 1.0),
          size: isConfetti ? 5 + Math.random() * 5 : 2.5 + Math.random() * 2.5,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: 1,
          life: 0,
          maxLife: 65 + Math.random() * 45,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          confetti: isConfetti
        });
      }
    };

    const w = window.innerWidth;
    const h = window.innerHeight;
    burst(w * 0.5, h * 0.42, 46, true);
    setTimeout(() => burst(w * 0.26, h * 0.28, 30, false), 220);
    setTimeout(() => burst(w * 0.74, h * 0.26, 30, false), 420);
    setTimeout(() => burst(w * 0.5, h * 0.22, 34, true), 650);

    let frame = 0;
    const tick = () => {
      frame++;
      ctx.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.confetti ? 0.14 : 0.08;
        p.vx *= 0.985;
        p.rot += p.vrot;
        p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (p.alpha <= 0.01) { particles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.confetti) ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.62);
        else { ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      if (particles.length > 0 || frame < 60) requestAnimationFrame(tick);
      else canvas.remove();
    };
    requestAnimationFrame(tick);
  }

  function celebrateTutorialComplete() {
    launchFireworks();
    showJamToast('🎉 Felicitări! Ai terminat setup-ul ELSA Studio!', 'celebrate');
  }

  function spawnSticker(emoji, rx, ry, senderName, color) {
    const layer = document.getElementById('jamCursorLayer');
    if (!layer) return;
    const x = Math.max(24, Math.min(window.innerWidth - 24, rx * window.innerWidth));
    const y = Math.max(24, Math.min(window.innerHeight - 24, ry * window.innerHeight));
    const el = document.createElement('div');
    el.className = 'jam-sticker';
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
    el.innerHTML = `<span class="jam-sticker-emoji">${emoji}</span>${senderName ? `<small style="background:${color || '#0d99ff'}">${senderName}</small>` : ''}`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }

  function renderPeerCursor(peer) {
    const layer = document.getElementById('jamCursorLayer');
    if (!layer) return;
    let el = document.getElementById(`jam-cur-${peer.id}`);
    if (!el) {
      el = document.createElement('div');
      el.id = `jam-cur-${peer.id}`;
      el.className = 'jam-cursor';
      el.innerHTML = `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="${peer.color}" stroke="#ffffff" stroke-width="1.6"><path d="M5 3l14 9-6.5 1.5L9 20z"/></svg>
        <span style="background:${peer.color}">${peer.name}</span>
      `;
      layer.appendChild(el);
    }
    const x = Math.round((peer.x || 0.5) * window.innerWidth);
    const y = Math.round((peer.y || 0.5) * window.innerHeight);
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    el.classList.remove('is-idle');
  }

  function removePeer(id) {
    peers.delete(id);
    document.getElementById(`jam-cur-${id}`)?.remove();
  }

  function broadcast(payload) {
    if (!channel) return;
    try { channel.postMessage(payload); } catch (_) {}
  }

  function setupPresence() {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = ev => {
        const msg = ev.data;
        if (!msg || msg.id === myTabId) return;
        if (msg.type === 'join') {
          const isNew = !peers.has(msg.id);
          peers.set(msg.id, { ...msg, lastSeen: Date.now() });
          if (isNew) {
            const quip = JOIN_QUIPS[Math.floor(Math.random() * JOIN_QUIPS.length)];
            showJamToast(`👀 ${quip(msg.name)}`, 'join');
            const me = getMe();
            if (me) broadcast({ type: 'here', ...me });
          }
        } else if (msg.type === 'here') {
          peers.set(msg.id, { ...msg, lastSeen: Date.now() });
        } else if (msg.type === 'cursor') {
          const p = { id: msg.id, name: msg.name, color: msg.color, x: msg.x, y: msg.y, lastSeen: Date.now() };
          peers.set(msg.id, p);
          renderPeerCursor(p);
        } else if (msg.type === 'sticker') {
          spawnSticker(msg.emoji, msg.x, msg.y, msg.name, msg.color);
        } else if (msg.type === 'leave') {
          removePeer(msg.id);
        }
      };
    }

    const announceJoin = () => {
      const me = getMe();
      if (me) broadcast({ type: 'join', ...me });
    };
    setTimeout(announceJoin, 1400);
    window.addEventListener('beforeunload', () => broadcast({ type: 'leave', id: myTabId }));

    setInterval(() => {
      const now = Date.now();
      for (const [id, peer] of peers.entries()) {
        if (now - peer.lastSeen > 12000) removePeer(id);
        else if (now - peer.lastSeen > 5500) document.getElementById(`jam-cur-${id}`)?.classList.add('is-idle');
      }
    }, 3000);

    document.addEventListener('mousemove', e => {
      const me = getMe();
      if (!me || !channel) return;
      const now = Date.now();
      if (now - lastMouseSend < 55) return;
      lastMouseSend = now;
      broadcast({
        type: 'cursor',
        id: me.id,
        name: me.name,
        color: me.color,
        x: e.clientX / Math.max(1, window.innerWidth),
        y: e.clientY / Math.max(1, window.innerHeight)
      });
    }, { passive: true });
  }

  function setupStickerUI() {
    const fab = document.getElementById('jamStickerBtn');
    const picker = document.getElementById('jamStickerPicker');
    if (!fab || !picker) return;

    picker.innerHTML = STICKERS.map(em => `<button type="button" class="jam-pick-btn" data-jam-emoji="${em}" aria-label="Aruncă ${em}">${em}</button>`).join('');

    const togglePicker = () => picker.classList.toggle('is-hidden');
    fab.addEventListener('click', e => {
      e.stopPropagation();
      togglePicker();
    });

    picker.querySelectorAll('[data-jam-emoji]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        activeSticker = btn.dataset.jamEmoji;
        picker.classList.add('is-hidden');
        document.body.classList.add('jam-throw-mode');
        const me = getMe();
        const rx = 0.35 + Math.random() * 0.3;
        const ry = 0.35 + Math.random() * 0.25;
        spawnSticker(activeSticker, rx, ry, me?.name || 'Tu', me?.color || '#0d99ff');
        if (me) broadcast({ type: 'sticker', id: me.id, name: me.name, color: me.color, emoji: activeSticker, x: rx, y: ry });
        activeSticker = '';
        document.body.classList.remove('jam-throw-mode');
      });
    });

    document.addEventListener('click', () => picker.classList.add('is-hidden'));

    document.addEventListener('keydown', e => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
      if (e.key.toLowerCase() === 'e' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (!document.body.classList.contains('is-locked')) togglePicker();
      }
    });
  }

  function init() {
    setupPresence();
    setupStickerUI();
  }

  window.ELSAJam = { celebrateTutorialComplete, launchFireworks, spawnSticker };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
