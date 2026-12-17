// ==================== SCENE DU MENU PRINCIPAL (FEU DE CAMP + LUEUR + ETOILES + LUCIOLES, FOND STATIQUE) ====================
export function initClaudeMenuScene() {
  const cv = document.getElementById('scene');
  if (!cv) return;
  const c = cv.getContext('2d'), bg = document.createElement('canvas'), b = bg.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, D, hy, fx, fy, flameBase, stars = [], flies = [], emb = [], last = 0;

  function R(a) {
    return () => {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function ridge(y0, amp, col, s, f) {
    const r = R(s), p = [r() * 6, r() * 6, r() * 6];
    b.fillStyle = col; b.beginPath(); b.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) {
      b.lineTo(x, y0 - amp * (.55 * Math.sin(x * f + p[0]) + .3 * Math.sin(x * f * 2.3 + p[1]) + .15 * Math.sin(x * f * 5.1 + p[2])));
    }
    b.lineTo(W, H); b.fill();
  }
  function pine(x, y, h) {
    b.beginPath();
    for (let i = 0; i < 3; i++) {
      const t = y - h + i * h * .27, bt = t + h * .42, w = h * (.16 + i * .07);
      b.moveTo(x, t); b.lineTo(x + w, bt); b.lineTo(x - w, bt);
    }
    b.fill(); b.fillRect(x - h * .025, y - h * .2, h * .05, h * .2);
  }
  function drop(x, y, w, h, col, sw) {
    c.fillStyle = col; c.beginPath(); c.moveTo(x - w, y);
    c.bezierCurveTo(x - w, y - h * .45, x - w * .35 + sw, y - h * .7, x + sw * 1.6, y - h);
    c.bezierCurveTo(x + w * .35 + sw, y - h * .7, x + w, y - h * .45, x + w, y);
    c.closePath(); c.fill();
  }
  function build() {
    D = Math.min(devicePixelRatio || 1, 1.5); W = Math.max(1, innerWidth); H = Math.max(1, innerHeight);
    for (const k of [cv, bg]) { k.width = Math.round(W * D); k.height = Math.round(H * D); }
    c.setTransform(D, 0, 0, D, 0, 0); b.setTransform(D, 0, 0, D, 0, 0);
    const wide = W > 820, r = R(7);
    hy = H * (wide ? .62 : .38);
    fx = W * (wide ? .7 : .5);
    fy = H * (wide ? .8 : .47);

    // Ciel, lune, montagnes, sapins, sol, pierres & buches figes dans `bg`
    let g = b.createLinearGradient(0, 0, 0, hy);
    g.addColorStop(0, '#060a14'); g.addColorStop(.55, '#121d36'); g.addColorStop(.85, '#3b2a3a'); g.addColorStop(1, '#7a3a1c');
    b.fillStyle = g; b.fillRect(0, 0, W, hy + 4);
    const mx = W * (wide ? .84 : .8), my = H * .14;
    g = b.createRadialGradient(mx, my, 0, mx, my, 90);
    g.addColorStop(0, 'rgba(210,225,255,.35)'); g.addColorStop(1, 'rgba(210,225,255,0)');
    b.fillStyle = g; b.fillRect(mx - 90, my - 90, 180, 180);
    b.fillStyle = '#dfe8f7'; b.beginPath(); b.arc(mx, my, 15, 0, 7); b.fill();

    ridge(hy - H * .02, H * .16, '#1a2238', 11, .006);
    ridge(hy + H * .02, H * .12, '#111827', 23, .009);
    ridge(hy + H * .06, H * .07, '#0b111b', 5, .013);
    b.fillStyle = '#05080a';
    for (let x = 0; x < W; x += 22 + r() * 20) pine(x, hy + H * .1 + r() * H * .03, H * (.07 + r() * .07));
    ridge(hy + H * .12, H * .012, '#0a110d', 3, .02);
    g = b.createLinearGradient(0, hy + H * .1, 0, H);
    g.addColorStop(0, 'rgba(3,5,4,0)'); g.addColorStop(1, 'rgba(3,5,4,.9)');
    b.fillStyle = g; b.fillRect(0, hy + H * .1, W, H);

    // Pierres et buches du feu de camp figees
    const s = Math.min(W, H) * .1;
    b.fillStyle = 'rgba(0,0,0,.45)'; b.beginPath(); b.ellipse(fx, fy + 6, s * 1.05, s * .26, 0, 0, 7); b.fill();
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * 6.283;
      b.fillStyle = i % 2 ? '#34343a' : '#2a2a30';
      b.beginPath(); b.ellipse(fx + Math.cos(a) * s * .85, fy + Math.sin(a) * s * .2, s * .15, s * .1, 0, 0, 7); b.fill();
    }
    for (const k of [-.38, .38]) {
      b.save(); b.translate(fx, fy - s * .04); b.rotate(k);
      b.fillStyle = '#4b2e19'; b.fillRect(-s * .6, -s * .07, s * 1.2, s * .14);
      b.fillStyle = '#6a4326'; b.fillRect(-s * .6, -s * .07, s * 1.2, s * .04);
      b.restore();
    }

    stars = Array.from({ length: Math.round(W * hy / 5200) }, () => ({
      x: r() * W, y: r() * hy * .8, r: r() < .15 ? 2 : 1.2,
      p: 1 + r() * 3, o: r() * 6, a: .5 + r() * .5
    }));
    flies = Array.from({ length: 14 }, () => ({
      x: r() * W, y: hy + H * .08 + r() * (H - hy) * .8,
      o: r() * 6, s: .3 + r() * .5
    }));

    flameBase = document.createElement('canvas');
    flameBase.width = Math.round(W * D);
    flameBase.height = Math.round(H * D);
    const fc = flameBase.getContext('2d');
    fc.setTransform(D, 0, 0, D, 0, 0);
    const vg = fc.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
    fc.fillStyle = vg; fc.fillRect(0, 0, W, H);
  }

  function frame(ts) {
    const menuEl = document.getElementById('main-menu');
    if (menuEl && menuEl.classList.contains('hidden')) {
      last = ts;
      if (!still) requestAnimationFrame(frame);
      return;
    }
    const t = ts / 1000, dt = Math.min(.05, (ts - last) / 1000 || .016);
    last = ts;

    // 1. Fond fige
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    c.drawImage(bg, 0, 0, W, H);

    // 2. Etoiles
    c.fillStyle = '#fff';
    for (const st of stars) {
      c.globalAlpha = (.2 + .8 * Math.abs(Math.sin(t * st.p + st.o))) * st.a;
      c.fillRect(st.x, st.y, st.r, st.r);
    }
    c.globalAlpha = 1;

    // 3. Lueur chaude du feu de camp + flamme + particules de flamme
    const s = Math.min(W, H) * .1;
    const fl = 1 + .07 * Math.sin(t * 8.3) + .05 * Math.sin(t * 13.1 + 2) + .03 * Math.sin(t * 23);
    const gr = Math.min(W, H) * .62 * fl;
    c.globalCompositeOperation = 'lighter';
    let g = c.createRadialGradient(fx, fy - 20, 4, fx, fy - 20, gr);
    g.addColorStop(0, 'rgba(255,140,50,.38)');
    g.addColorStop(.35, 'rgba(255,100,30,.14)');
    g.addColorStop(1, 'rgba(255,90,20,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    c.globalCompositeOperation = 'source-over';
    const sw = Math.sin(t * 3) * s * .05;
    drop(fx, fy - s * .04, s * .5, s * 1.5 * fl, '#e8571a', sw);
    drop(fx + s * .04, fy - s * .04, s * .36, s * 1.2 * fl, '#ff9a3c', sw * 1.3);
    drop(fx, fy - s * .04, s * .2, s * .8 * fl, '#ffe08a', sw * .8);

    c.globalCompositeOperation = 'lighter';
    if (!still && emb.length < 48 && Math.random() < dt * 34) {
      emb.push({
        x: fx + (Math.random() - .5) * s * .6,
        y: fy - s * .6,
        vx: (Math.random() - .5) * 16,
        vy: -(30 + Math.random() * 58),
        l: 0,
        m: 2 + Math.random() * 2.3,
        r: 1 + Math.random() * 1.7,
        p: Math.random() * 6
      });
    }
    for (let i = emb.length - 1; i >= 0; i--) {
      const e = emb[i];
      e.l += dt;
      if (e.l > e.m) { emb.splice(i, 1); continue; }
      e.x += (e.vx + Math.sin(t * 2 + e.p) * 14) * dt;
      e.y += e.vy * dt;
      const alpha = 1 - e.l / e.m;
      c.fillStyle = `rgba(255,${150 + Math.round(80 * alpha)},60,${alpha})`;
      c.beginPath(); c.arc(e.x, e.y, e.r, 0, 7); c.fill();
    }

    // 4. Lucioles
    for (const f of flies) {
      const x = f.x + Math.sin(t * f.s + f.o) * 26;
      const y = f.y + Math.cos(t * f.s * 1.3 + f.o) * 12;
      const a = .25 + .75 * Math.max(0, Math.sin(t * 1.4 + f.o * 3));
      c.fillStyle = `rgba(210,255,140,${a * .14})`;
      c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill();
      c.fillStyle = `rgba(225,255,160,${a})`;
      c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill();
    }

    c.globalCompositeOperation = 'source-over';
    if (flameBase) {
      c.drawImage(flameBase, 0, 0, W, H);
    }
    if (!still) requestAnimationFrame(frame);
  }

  build();
  still ? frame(2000) : requestAnimationFrame(frame);
  addEventListener('resize', () => { build(); if (still) frame(2000); });

  document.addEventListener('keydown', e => {
    const menuEl = document.getElementById('main-menu');
    if (!menuEl || menuEl.classList.contains('hidden')) return;
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const bs = [...menuEl.querySelectorAll('.menu .btn')];
    if (!bs.length) return;
    const i = bs.indexOf(document.activeElement);
    bs[e.key === 'ArrowDown' ? (i + 1) % bs.length : (i <= 0 ? bs.length - 1 : i - 1)].focus();
  });
}
