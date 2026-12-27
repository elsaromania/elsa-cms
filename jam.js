/* ELSA Studio — Tutorial completion celebration (fireworks/confetti + animated toast) */
(function () {
  const COLORS = ['#0d99ff', '#ff7400', '#10b981', '#a855f7', '#f43f5e', '#eab308', '#06b6d4', '#ec4899'];

  function showJamToast(message) {
    const wrap = document.getElementById('toastContainer');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast jam-toast is-celebrate';
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 260);
    }, 4200);
  }

  function launchFireworks() {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'jam-fx-canvas';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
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
    showJamToast('🎉 Felicitări! Ai terminat setup-ul ELSA Studio!');
  }

  window.ELSAJam = { celebrateTutorialComplete, launchFireworks };
})();
