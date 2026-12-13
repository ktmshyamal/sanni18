/* Sanni — village activities: painted canvas mini-games. */
(function () {
  const OL = '#24150c';
  const shade = (h, k) => window.Art.shade(h, k);
  const rr = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
  const fo = (c, col, w) => { c.fillStyle = col; c.fill(); c.lineWidth = w || 2; c.strokeStyle = OL; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); };
  const ell = (c, x, y, rx, ry, a) => { c.beginPath(); c.ellipse(x, y, rx, ry, a || 0, 0, 7); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const glow = (c, x, y, r, col, a) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; circ(c, x, y, r); c.fill(); c.restore(); };

  /* ---------- painted backgrounds (cached per kind & size) ---------- */
  const bgCache = new Map();
  function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  function bg(kind, W, H) {
    const key = kind + W + 'x' + H; if (bgCache.has(key)) return bgCache.get(key);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), r = seeded(kind.length * 977 + W);
    const blobs = (n, cols, r0, r1, y0, y1) => { for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; circ(c, r() * W, (y0 || 0) + r() * ((y1 || H) - (y0 || 0)), r0 + r() * (r1 - r0)); c.fill(); } };
    const sky = (top, bot, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, h); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,240,${.3 + r() * .6})`; circ(c, r() * W, r() * h * .8, r() * 1.3 + .3); c.fill(); } };
    const hills = (y, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); c.lineTo(0, y); for (let x = 0; x <= W; x += 40) c.lineTo(x, y - Math.sin(x * .013 + kind.length) * 14 - r() * 6); c.lineTo(W, H); c.fill(); };
    const palmSil = (x, y, s, col) => { c.strokeStyle = col; c.lineWidth = 5 * s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8 * s, y - 50 * s, x + 4 * s, y - 90 * s); c.stroke(); c.fillStyle = col; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; c.save(); c.translate(x + 4 * s, y - 90 * s); c.rotate(a); ell(c, 22 * s, 4 * s, 24 * s, 5 * s, .3); c.fill(); c.restore(); } };
    if (kind === 'night' || kind === 'temple') {
      sky('#141033', '#3d2a5c', H);
      c.fillStyle = 'rgba(255,248,220,.95)'; circ(c, W * .84, H * .2, 18); c.fill(); glow(c, W * .84, H * .2, 60, 'rgba(255,240,200,A)', .25);
      hills(H * .78, '#1d1830');
      if (kind === 'temple') {
        c.fillStyle = '#2a2342'; c.beginPath(); c.moveTo(W * .66, H * .8); c.bezierCurveTo(W * .66, H * .45, W * .9, H * .45, W * .9, H * .8); c.fill(); c.beginPath(); c.moveTo(W * .77, H * .5); c.lineTo(W * .78, H * .28); c.lineTo(W * .79, H * .5); c.fill();
        c.fillStyle = '#16241a'; c.beginPath(); c.moveTo(W * .15 - 10, H * .82); c.quadraticCurveTo(W * .15 - 4, H * .55, W * .15 - 2, H * .4); c.lineTo(W * .15 + 8, H * .4); c.quadraticCurveTo(W * .15 + 10, H * .6, W * .15 + 18, H * .82); c.fill();
        for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2; c.fillStyle = i % 2 ? '#1a2c1e' : '#203522'; circ(c, W * .15 + Math.cos(an) * W * .1, H * .3 + Math.sin(an) * H * .14, Math.min(W, H) * .09); c.fill(); }
        c.fillStyle = '#203522'; circ(c, W * .15, H * .28, Math.min(W, H) * .16); c.fill();
        c.fillStyle = 'rgba(120,200,120,.08)'; for (let i = 0; i < 30; i++) { circ(c, W * .15 + (r() - .5) * W * .22, H * .28 + (r() - .5) * H * .26, 3); c.fill(); }
      } else { palmSil(W * .1, H * .82, 1, '#191428'); palmSil(W * .9, H * .84, .8, '#191428'); }
      c.fillStyle = '#2a2034'; c.fillRect(0, H * .82, W, H * .18);
      c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) { c.fillRect(r() * W, H * .82 + r() * H * .18, 10 + r() * 30, 2); }
    } else if (kind === 'field' || kind === 'grass') {
      const sh = kind === 'field' ? H * .28 : H * .18;
      sky('#2c2a5a', '#e08a5a', sh); hills(sh + 4, '#2f4a2c');
      const g = c.createLinearGradient(0, sh, 0, H); g.addColorStop(0, '#4f7d36'); g.addColorStop(1, '#3a652c'); c.fillStyle = g; c.fillRect(0, sh, W, H - sh);
      blobs(120, ['rgba(120,170,70,.12)', 'rgba(30,60,25,.14)'], 6, 26, sh, H);
      c.strokeStyle = '#5f9341'; c.lineWidth = 1.5; for (let i = 0; i < 200; i++) { const x = r() * W, y = sh + 6 + r() * (H - sh); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y - 6); c.moveTo(x, y); c.lineTo(x + 2, y - 7); c.stroke(); }
    } else if (kind === 'water') {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1f5f74'); g.addColorStop(1, '#123c4c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      blobs(40, ['rgba(120,200,220,.06)', 'rgba(0,30,40,.12)'], 20, 60);
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.4; for (let i = 0; i < 30; i++) { const x = r() * W, y = r() * H; c.beginPath(); c.ellipse(x, y, 16 + r() * 20, 3, 0, 0, Math.PI); c.stroke(); }
      for (let i = 0; i < 6; i++) { const x = i < 3 ? r() * W * .2 : W * .8 + r() * W * .2, y = r() * H; c.beginPath(); c.arc(x, y, 14, .5, Math.PI * 2.1); c.lineTo(x, y); c.closePath(); fo(c, '#3e8a3a', 1.5); }
    } else if (kind === 'kitchen') {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7a4a2a'); g.addColorStop(.62, '#a8683a'); g.addColorStop(.62, '#5a3a22'); g.addColorStop(1, '#4a2e1a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      blobs(140, ['rgba(255,200,140,.06)', 'rgba(40,20,10,.10)'], 3, 16, 0, H * .62);
      c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, H * .62, W, 6);
      for (const [x, s] of [[W * .08, 1], [W * .9, .8]]) { ell(c, x, H * .2, 16 * s, 14 * s); fo(c, '#9a4a26', 1.6); c.strokeStyle = OL; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H * .2 - 14 * s); c.stroke(); }
    } else if (kind === 'yard') {
      const g = c.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * .7); g.addColorStop(0, '#dcc394'); g.addColorStop(1, '#b8945e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(120,90,50,.22)'; c.lineWidth = 1.3; for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H, a = r() * 7; c.beginPath(); c.arc(x, y, 18 + r() * 24, a, a + .9); c.stroke(); }
      blobs(60, ['rgba(90,60,30,.14)', 'rgba(255,240,200,.12)'], 1.5, 4);
    } else if (kind === 'mat') {
      c.fillStyle = '#c9a25a'; c.fillRect(0, 0, W, H);
      for (let x = 0; x < W; x += 12) { c.fillStyle = (x / 12) % 2 ? '#d9b36a' : '#b8914a'; c.fillRect(x, 0, 6, H); }
      for (let y = 0; y < H; y += 12) { c.fillStyle = 'rgba(120,80,30,.18)'; c.fillRect(0, y, W, 5); }
      c.strokeStyle = '#b8322a'; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20); c.strokeStyle = '#2f7f86'; c.lineWidth = 3; c.strokeRect(20, 20, W - 40, H - 40);
    } else if (kind === 'shop') {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f7f86'); g.addColorStop(.66, '#256a70'); g.addColorStop(.66, '#6b4426'); g.addColorStop(1, '#4a2c17'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let k = 0; k < 2; k++) { const y = 26 + k * 52; c.fillStyle = '#5a3a22'; c.fillRect(0, y + 36, W, 6); for (let x = 10; x < W - 10; x += 26) { rr(c, x, y + 8 + r() * 6, 18, 28, 3); fo(c, ['#e8a317', '#c0392b', '#f1efe4', '#5fae46', '#d6336c', '#3949ab'][(x / 26 | 0) % 6], 1.2); } }
    } else if (kind === 'sky') {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3f7fc8'); g.addColorStop(.75, '#a9d4f0'); g.addColorStop(.75, '#5f9a3e'); g.addColorStop(1, '#3f6f2c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 5; i++) { const x = r() * W, y = 20 + r() * H * .4; for (let k = 0; k < 4; k++) { circ(c, x + k * 18, y + (k % 2) * 4, 16 + r() * 8); c.fill(); } }
      palmSil(W * .06, H * .8, .9, '#2c5a26'); palmSil(W * .95, H * .82, .7, '#2c5a26');
    } else if (kind === 'stone') {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d1a30'); g.addColorStop(1, '#3a3050'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let x = 0; x < W; x += 60) for (let y = H * .6; y < H; y += 30) { rr(c, x + ((y / 30) % 2) * 30, y, 58, 28, 4); c.fillStyle = shade('#8a8270', .7 + r() * .35); c.fill(); }
      c.fillStyle = 'rgba(255,248,220,.9)'; circ(c, W * .12, H * .18, 14); c.fill();
    }
    bgCache.set(key, cv); return cv;
  }

  /* ---------- painted activity art (img/act) ---------- */
  const AIMG = {};
  for (const n of ['breathe', 'lamps', 'drum', 'kitchen', 'well', 'plant', 'coconut', 'keypad', 'yard', 'scrub', 'dots', 'whack', 'group', 'fish', 'cow', 'sweep', 'flower', 'tea', 'kite'].map(x => 'bg-' + x).concat(['pestle', 'cloth', 'cochalf', 'parrot', 'meal', 'float', 'fish', 'grass', 'broom', 'lamp', 'drumP', 'ricepot', 'ladle', 'cocRipe', 'cocYoung', 'seedling', 'kulla', 'mortar', 'lotus', 'araliya', 'nilmanel', 'sapu', 'basket', 'teaglass', 'mug', 'kiteP', 'leaf'])) {
    const im = new Image(); im.onload = () => { AIMG[n] = im; }; im.src = 'img/act/' + n + (n.startsWith('bg-') ? '.jpg' : '.webp');
  }
  function back(c, key, fb, W, H) {
    const im = AIMG['bg-' + key];
    if (!im) { c.drawImage(bg(fb, W, H), 0, 0); return false; }
    const s = Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s;
    c.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); return true;
  }
  // centred sprite; give w or h
  function sp(c, n, x, y, w, h, rot, alpha) {
    const im = AIMG[n] || (window.Art && Art.IMG && Art.IMG[n]); if (!im) return false;
    if (w && !h) h = w * im.height / im.width; else if (h && !w) w = h * im.width / im.height;
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (alpha != null) c.globalAlpha = alpha; c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); return true;
  }
  const has = n => !!(AIMG[n] || (window.Art && Art.IMG && Art.IMG[n]));

  /* ---------- shared props ---------- */
  function flame(c, x, y, s, t) {
    const f = 1 + Math.sin(t * 17 + x) * .12 + Math.sin(t * 29 + y) * .08;
    glow(c, x, y - 6 * s, 34 * s, 'rgba(255,170,60,A)', .55);
    c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(x - 6 * s, y); c.quadraticCurveTo(x - 6 * s, y - 14 * s * f, x + Math.sin(t * 9 + x) * 2 * s, y - 24 * s * f); c.quadraticCurveTo(x + 6 * s, y - 14 * s * f, x + 6 * s, y); c.fill();
    c.fillStyle = '#ffe38a'; ell(c, x, y - 6 * s, 2.6 * s, 7 * s * f); c.fill();
  }
  function person(c, x, y, s, lk, o) { c.save(); c.translate(x, y); c.scale(s, s); window.Art.villager(c, 0, 0, lk, o || { f: 1, t: 0 }); c.restore(); }
  function beads(c, W, n, need) {
    const w = Math.min(26, (W - 40) / need), x0 = W / 2 - (need - 1) * w / 2;
    rr(c, x0 - w / 2 - 8, 8, (need - 1) * w + w + 16, 26, 13); c.fillStyle = 'rgba(20,10,4,.55)'; c.fill();
    for (let i = 0; i < need; i++) { circ(c, x0 + i * w, 21, 7.5); fo(c, i < n ? '#f2c230' : '#4a3a2a', 1.8); if (i < n) { c.fillStyle = 'rgba(255,255,220,.8)'; circ(c, x0 + i * w - 2, 19, 2.2); c.fill(); } }
  }
  function bar(c, x, y, w, h, p, col) { rr(c, x, y, w, h, h / 2); fo(c, 'rgba(20,10,4,.6)', 2); if (p > 0) { rr(c, x + 3, y + 3, (w - 6) * clamp(p, 0, 1), h - 6, (h - 6) / 2); c.fillStyle = col || '#f2c230'; c.fill(); } }

  /* ---------- the runner ---------- */
  function run(t, env, game) {
    const st = env.st; st.innerHTML = ''; st.style.touchAction = 'none';
    const cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none'; st.appendChild(cv);
    const W = Math.max(280, st.clientWidth || 520), H = Math.max(170, st.clientHeight || 270), dp = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dp; cv.height = H * dp; const c = cv.getContext('2d');
    const S = { W, H, t: 0, parts: [], pops: [], shake: 0, done: false, n: 0 };
    const api = {
      W, H, S,
      part(x, y, o) { S.parts.push(Object.assign({ x, y, vx: rnd(-60, 60), vy: rnd(-120, -30), g: 260, life: 1, dec: 1.3, r: 3, col: '#ffd677', sq: 0 }, o || {})); },
      burst(x, y, col, n, o) { for (let i = 0; i < n; i++) api.part(x, y, Object.assign({ col, vx: rnd(-1, 1) * (o && o.v || 120), vy: rnd(-1, .3) * (o && o.v || 120) }, o || {})); },
      pop(x, y, txt, col) { S.pops.push({ x, y, txt, col: col || '#ffe28a', life: 1 }); },
      good(x, y, txt) { env.tap(); api.burst(x, y, '#ffd677', 12, { v: 140, r: 3 }); if (txt) api.pop(x, y - 10, txt); },
      bad(msg) { env.bad(); S.shake = .3; if (msg) env.msg(msg); if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) {} },
      win() { if (S.done) return; S.done = true; for (let i = 0; i < 40; i++) api.part(W / 2 + rnd(-W / 3, W / 3), H * .5 + rnd(-40, 40), { col: ['#ffd677', '#fff3c0', '#f2c230'][i % 3], vx: rnd(-160, 160), vy: rnd(-260, -60), r: rnd(2, 4.5) }); setTimeout(() => env.finish(), 450); },
      msg: env.msg, sfx: env
    };
    const g = game(api);
    const pos = e => { const r = env.LR(cv), q = env.LP(e); return { x: (q.x - r.left) * W / r.width, y: (q.y - r.top) * H / r.height }; };
    let downId = null;
    cv.onpointerdown = e => { if (S.done) return; downId = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (er) {} g.down && g.down(pos(e)); };
    cv.onpointermove = e => { if (S.done || (downId != null && e.pointerId !== downId)) return; g.move && g.move(pos(e), downId != null); };
    const up = e => { if (e.pointerId !== downId) return; downId = null; if (!S.done) g.up && g.up(pos(e)); };
    cv.onpointerup = up; cv.onpointercancel = up;
    let last = null, on = true;
    const frame = ts => {
      if (!on) return;
      const dt = last == null ? 0 : Math.min(.05, (ts - last) / 1000); last = ts; S.t += dt;
      c.setTransform(dp, 0, 0, dp, 0, 0);
      if (S.shake > 0) { S.shake -= dt; c.translate(rnd(-5, 5), rnd(-4, 4)); }
      g.draw(c, S.t, dt);
      for (const p of S.parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.dec * dt; }
      S.parts = S.parts.filter(p => p.life > 0);
      for (const p of S.parts) { c.globalAlpha = clamp(p.life, 0, 1); c.fillStyle = p.col; if (p.sq) { c.save(); c.translate(p.x, p.y); c.rotate(p.x * .1 + S.t * 4); c.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); c.restore(); } else { circ(c, p.x, p.y, p.r); c.fill(); } }
      c.globalAlpha = 1;
      for (const p of S.pops) { p.life -= dt * .9; p.y -= dt * 40; c.globalAlpha = clamp(p.life * 1.6, 0, 1); c.font = '800 22px "Noto Sans Sinhala",Manrope,sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(30,15,5,.85)'; c.strokeText(p.txt, p.x, p.y); c.fillStyle = p.col; c.fillText(p.txt, p.x, p.y); }
      S.pops = S.pops.filter(p => p.life > 0); c.globalAlpha = 1;
      if (g.need) beads(c, W, Math.min(g.need, g.n || 0), g.need);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    return () => { on = false; g.stop && g.stop(); };
  }

  /* ---------- the activities ---------- */
  const G = {};
  const ME = () => (window.__meLook || [0, 6, 1, 0, 0]);

  G.breathe = a => { // භාවනාව
    const o = { need: 4, n: 0, s: 0 };
    o.draw = (c, t) => {
      const { W, H } = a; const PB = back(c, 'breathe', 'temple', W, H);
      o.s = .55 + .45 * Math.sin(t * 1.6 - 1.57);
      const cx = W / 2, cy = H * .58, R = Math.min(H * .36, 110);
      glow(c, cx, cy, R * 1.5 * o.s, 'rgba(255,210,120,A)', .35 + o.s * .25);
      c.strokeStyle = '#f2c230'; c.lineWidth = 4; c.setLineDash([6, 8]); circ(c, cx, cy, R * .92); c.stroke(); c.setLineDash([]);
      c.fillStyle = `rgba(255,230,160,${.18 + o.s * .25})`; circ(c, cx, cy, R * o.s); c.fill(); c.strokeStyle = 'rgba(255,240,200,.8)'; c.lineWidth = 2.5; c.stroke();
      // meditating figure (seated)
      c.save(); c.translate(cx, cy + R * .45); const k = R / 95; c.scale(k, k);
      ell(c, 0, 0, 46, 14); fo(c, '#f3efe2', 2); ell(c, 0, -30, 20, 30); fo(c, '#f3efe2', 2);
      circ(c, 0, -72, 15); fo(c, '#c68a5a', 2); c.beginPath(); c.arc(0, -76, 15.5, Math.PI, 0); fo(c, '#1a110c', 2);
      c.strokeStyle = OL; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-7, -72); c.lineTo(-2, -72); c.moveTo(3, -72); c.lineTo(8, -72); c.stroke();
      c.restore();
      for (let i = 0; i < 4; i++) { const x = cx - 105 + i * 70, y = H - 22; c.save(); c.translate(x, y); for (let p = 0; p < 5; p++) { c.save(); c.rotate((p - 2) * .5); ell(c, 0, -9, 5, 11); fo(c, i < o.n ? '#f7b2cc' : '#5a4a5a', 1.2); c.restore(); } c.restore(); }
    };
    o.down = () => { if (o.s > .86) { o.n++; a.good(a.W / 2, a.H * .4, 'සන්සුන්'); a.msg(''); if (o.n >= o.need) a.win(); } else { o.n = Math.max(0, o.n - 1); a.bad('ඉක්මන් වැඩියි — කවය පිරෙනකම් ඉන්න'); } };
    return o;
  };

  G.lamps = a => { // පහන් දල්වන්න
    const lit = [0, 0, 0, 0, 0], o = { need: 5, n: 0 }; let gust = 6 + Math.random() * 3;
    const lx = i => a.W * (.16 + i * .17), ly = () => a.H * .72;
    o.draw = (c, t, dt) => {
      const { W, H } = a; const PB = back(c, 'lamps', 'temple', W, H);
      if (!PB) { rr(c, W * .06, H * .74, W * .88, 18, 6); fo(c, '#b8ad96', 2); rr(c, W * .06, H * .74 + 18, W * .88, H * .3, 0); c.fillStyle = '#8a8270'; c.fill(); }
      gust -= dt; if (gust < 0 && o.n > 1 && o.n < 5) { gust = 7 + Math.random() * 4; const on = lit.map((v, i) => v ? i : -1).filter(i => i >= 0); const k = on[Math.floor(Math.random() * on.length)]; lit[k] = 0; o.n--; a.msg('හුළඟට පහනක් නිවුණා!'); for (let i = 0; i < 8; i++) a.part(lx(k), ly() - 20, { col: 'rgba(200,200,210,.6)', g: -40, r: 4 }); }
      for (let i = 0; i < 5; i++) {
        const x = lx(i), y = ly(), k = Math.min(1.5, Math.max(1, a.H / 200));
        if (has('lamp')) { const lw = 64 * k; c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, x, y + lw * .3, lw * .45, lw * .1); c.fill(); sp(c, 'lamp', x, y, lw); const fx = x - lw * .44, fy = y - lw * .2; if (lit[i]) flame(c, fx, fy, 1.1 * k, t); else { c.fillStyle = 'rgba(255,230,160,.25)'; circ(c, fx, fy - 2, 5 + Math.sin(t * 4 + i) * 2); c.fill(); } continue; }
        c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y);
        ell(c, x, y, 22, 8); fo(c, '#a8552c', 2); c.beginPath(); c.moveTo(x - 22, y); c.quadraticCurveTo(x, y + 18, x + 22, y); fo(c, '#8a4422', 2);
        ell(c, x, y - 1, 16, 4.5); c.fillStyle = '#5a2a10'; c.fill(); c.strokeStyle = '#f1efe4'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 10, y - 2); c.lineTo(x + 16, y - 8); c.stroke();
        if (lit[i]) flame(c, x + 16, y - 8, 1.1, t); else { c.fillStyle = 'rgba(255,230,160,.25)'; circ(c, x + 16, y - 10, 5 + Math.sin(t * 4 + i) * 2); c.fill(); }
        c.restore();
      }
    };
    o.down = p => { for (let i = 0; i < 5; i++) if (!lit[i] && Math.abs(p.x - lx(i)) < a.W * .08 && Math.abs(p.y - ly()) < 60) { lit[i] = 1; o.n++; a.good(lx(i) + 16, ly() - 20); if (o.n >= 5) a.win(); return; } };
    return o;
  };

  function timing(a, o, speed, zw0, shrink) {
    o.p = 0; o.z = .4; o.zw = zw0;
    o.tick = t => { o.p = .5 + .5 * Math.sin(t * speed); };
    o.hit = () => { if (o.p >= o.z && o.p <= o.z + o.zw) { o.n++; o.zw = Math.max(.1, o.zw - shrink); o.z = rnd(.08, .92 - o.zw); return true; } return false; };
    o.track = (c, x, y, w) => {
      rr(c, x, y, w, 22, 11); fo(c, 'rgba(20,10,4,.65)', 2.4);
      rr(c, x + 4 + o.z * (w - 8), y + 4, o.zw * (w - 8), 14, 7); c.fillStyle = '#4fd07f'; c.fill();
      const mx = x + 4 + o.p * (w - 8); circ(c, mx, y + 11, 13); fo(c, '#f2c230', 2.4); c.fillStyle = 'rgba(255,255,220,.85)'; circ(c, mx - 3, y + 7, 3.5); c.fill();
    };
  }
  G.drum = a => { // බෙර වාදනය
    const o = { need: 4, n: 0 }; timing(a, o, 2.6, .22, .03); let hitT = -9;
    o.draw = (c, t) => {
      const { W, H } = a; const PB = back(c, 'drum', 'night', W, H); o.tick(t);
      if (!PB) for (const [dx] of [[-W * .36], [W * .36]]) { const x = W / 2 + dx; c.fillStyle = '#3a2814'; c.fillRect(x - 3, H * .4, 6, H * .5); flame(c, x, H * .4, 1.2, t); }
      const cx = W / 2, rw = Math.min(W * .24, H * .38, 130), rh = rw * .42, cy = H - rh * 1.7 - 8, sq = Math.max(0, 1 - (t - hitT) * 6) * 6;
      if (has('drumP')) { const dw = rw * 2.3, dh = dw * .77, dy = cy + rh * .5; c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, cx, dy + dh * .45, dw * .42, dh * .08); c.fill(); c.save(); c.translate(cx, dy); c.scale(1 + sq * .012, 1 - sq * .02); sp(c, 'drumP', 0, 0, dw); c.restore(); if (t - hitT < .5) { const u = (t - hitT) / .5, hx = cx - dw * .3, hy = dy - dh * .03; c.strokeStyle = `rgba(255,230,160,${1 - u})`; c.lineWidth = 3; ell(c, hx, hy, dh * .3 * (1 + u * .7), dh * .38 * (1 + u * .7)); c.stroke(); } o.track(c, W * .12, H * .2, W * .76); return; }
      c.save(); c.translate(cx, cy);
      c.beginPath(); c.moveTo(-rw, -rh * .2); c.quadraticCurveTo(-rw * 1.08, rh * .9, -rw * .9, rh * 1.7); c.lineTo(rw * .9, rh * 1.7); c.quadraticCurveTo(rw * 1.08, rh * .9, rw, -rh * .2); c.closePath();
      const bgd = c.createLinearGradient(-rw, 0, rw, 0); bgd.addColorStop(0, '#5a2a12'); bgd.addColorStop(.45, '#b8642e'); bgd.addColorStop(1, '#4a200c'); fo(c, bgd, 2.6);
      c.strokeStyle = '#f1e6c8'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 10; i++) { const u = i / 10 * 2 - 1; c.moveTo(u * rw * .95, -rh * .05); c.lineTo(-u * rw * .85, rh * 1.6); } c.stroke();
      c.fillStyle = '#c0392b'; c.fillRect(-rw * 1.02, rh * .5, rw * 2.04, 6);
      ell(c, 0, -rh * .2 + sq * .3, rw, rh * .55 - sq * .2); const sk = c.createRadialGradient(-rw * .3, -rh * .4, 4, 0, 0, rw); sk.addColorStop(0, '#fff3d6'); sk.addColorStop(1, '#d9bf8a'); fo(c, sk, 2.6);
      if (t - hitT < .5) { const u = (t - hitT) / .5; c.strokeStyle = `rgba(255,230,160,${1 - u})`; c.lineWidth = 3; ell(c, 0, -rh * .2, rw * (1 + u * .6), rh * .55 * (1 + u * .6)); c.stroke(); }
      c.restore();
      o.track(c, W * .12, H * .2, W * .76);
    };
    o.down = () => { if (o.hit()) { hitT = a.S.t; a.sfx.drum(); a.burst(a.W / 2, a.H * .6, '#ffe2a8', 10, { v: 160 }); a.pop(a.W / 2, a.H * .45, 'ඩොං!'); a.msg(''); if (o.n >= o.need) a.win(); } else a.bad('තාලෙට නැහැ! කොළ පාට තැනට එද්දී ගහන්න.'); };
    return o;
  };

  G.stir = a => { // කිරිබත්
    const o = { need: 3, n: 0 }; timing(a, o, 2.1, .18, .02);
    o.draw = (c, t) => {
      const { W, H } = a; const PB = back(c, 'kitchen', 'kitchen', W, H); o.tick(t);
      const cx = W / 2, cy = H * .64, R = Math.min(H * .3, 90);
      if (!PB) for (const dx of [-R * .9, R * .9, 0]) { circ(c, cx + dx, cy + R * .55, 14); fo(c, '#6a4428', 1.6); }
      glow(c, cx, cy + R * .7, R * 1.2, 'rgba(255,140,40,A)', .5);
      if (!PB) for (let i = 0; i < 6; i++) { const x = cx - R * .6 + i * R * .24; c.fillStyle = i % 2 ? '#ff7a1a' : '#ffb347'; c.beginPath(); c.moveTo(x - 8, cy + R * .7); c.quadraticCurveTo(x, cy + R * .3 - Math.sin(t * 12 + i) * 8, x + 8, cy + R * .7); c.fill(); }
      if (has('ricepot')) { sp(c, 'ricepot', cx, cy + R * .35, R * 2.3); const la = o.p * Math.PI * 2; sp(c, 'ladle', cx + Math.cos(la) * R * .4 + R * .25, cy - R * .55 + Math.sin(la) * R * .12, R * 1.3, null, -.15 + Math.sin(la) * .15); for (let i = 0; i < 4; i++) { const u = (t * .4 + i / 4) % 1; c.fillStyle = `rgba(255,255,255,${(1 - u) * .25})`; circ(c, cx - 30 + i * 20 + Math.sin(u * 6 + i) * 10, cy - 30 - u * 80, 8 + u * 14); c.fill(); } o.track(c, W * .12, H * .1, W * .76); return; }
      ell(c, cx, cy, R * 1.05, R * .55); fo(c, '#8a4a26', 2.6); ell(c, cx, cy - 4, R * .9, R * .42); fo(c, '#5a2e16', 2);
      ell(c, cx, cy - 2, R * .82, R * .36); const rg = c.createRadialGradient(cx - 20, cy - 10, 5, cx, cy, R); rg.addColorStop(0, '#fffdf2'); rg.addColorStop(1, '#e9dcbc'); c.fillStyle = rg; c.fill();
      c.fillStyle = 'rgba(200,180,130,.4)'; for (let i = 0; i < 40; i++) { const a2 = i * 2.4, r2 = (i % 9) / 9 * R * .7; ell(c, cx + Math.cos(a2) * r2, cy - 2 + Math.sin(a2) * r2 * .42, 2.2, 1.2); c.fill(); }
      const la = o.p * Math.PI * 2; c.save(); c.translate(cx + Math.cos(la) * R * .45, cy - 2 + Math.sin(la) * R * .2); c.rotate(-.6); rr(c, -4, -R * .9, 8, R * .9, 4); fo(c, '#8a5a32', 2); ell(c, 0, 0, 12, 7); fo(c, '#a8723e', 2); c.restore();
      for (let i = 0; i < 4; i++) { const u = (t * .4 + i / 4) % 1; c.fillStyle = `rgba(255,255,255,${(1 - u) * .25})`; circ(c, cx - 30 + i * 20 + Math.sin(u * 6 + i) * 10, cy - 20 - u * 80, 8 + u * 14); c.fill(); }
      o.track(c, W * .12, H * .1, W * .76);
    };
    o.down = () => { if (o.hit()) { a.good(a.W / 2, a.H * .5, 'කලවම්!'); a.msg(''); if (o.n >= o.need) a.win(); } else a.bad('දැන් නෙවෙයි — කොළ පාට තැනට එද්දී.'); };
    return o;
  };

  G.hold = a => { // ළිඳෙන් වතුර
    const o = { p: 0, on: false };
    o.draw = (c, t, dt) => {
      const { W, H } = a; const PB = back(c, 'well', 'night', W, H);
      if (o.on) o.p += dt / 2.6; else o.p = Math.max(0, o.p - dt / 5);
      const cx = W / 2, top = H * .3, bot = H * .98;
      if (PB && has('well')) {
        const wh = H * .62, by = bot - 30 - o.p * (H * .55);
        c.strokeStyle = '#d9d2bd'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx, H * .36); c.lineTo(cx, by - 16); c.stroke();
        c.beginPath(); c.moveTo(cx - 16, by - 14); c.lineTo(cx + 16, by - 14); c.lineTo(cx + 12, by + 10); c.lineTo(cx - 12, by + 10); c.closePath(); fo(c, '#8a6a3a', 2);
        ell(c, cx, by - 14, 14, 3.5); c.fillStyle = '#4fb0d0'; c.fill();
        if (o.on && Math.random() < .3) a.part(cx + rnd(-10, 10), by + 8, { col: '#7fd0f0', vy: rnd(20, 60), r: 2 });
        if (o.p < .55) sp(c, 'well', cx, bot - wh / 2, null, wh);
        bar(c, W * .08, H * .12, 24, H * .76, 0); const hp2 = clamp(o.p, 0, 1); rr(c, W * .08 + 4, H * .12 + 4 + (H * .76 - 8) * (1 - hp2), 16, (H * .76 - 8) * hp2, 8); c.fillStyle = '#4fb0d0'; c.fill();
        c.font = '800 15px "Noto Sans Sinhala",sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(30,15,5,.8)'; const tx2 = o.on ? 'අදිනවා…' : 'තිරය ඔබාගෙන ඉන්න'; c.strokeText(tx2, W * .78, H * .5); c.fillStyle = '#ffe2a8'; c.fillText(tx2, W * .78, H * .5);
        if (o.p >= 1 && !a.S.done) { o.on = false; a.burst(cx, H * .3, '#7fd0f0', 24, { v: 160 }); a.win(); }
        return;
      }
      c.fillStyle = '#0d1e28'; c.fillRect(cx - 70, top + 30, 140, bot - top);
      const wg = c.createLinearGradient(0, bot - 50, 0, bot); wg.addColorStop(0, '#2c6e88'); wg.addColorStop(1, '#123c4c'); c.fillStyle = wg; c.fillRect(cx - 70, bot - 40, 140, 40);
      for (let y = top + 30; y < bot; y += 22) for (let x = -1; x <= 1; x += 2) { rr(c, cx + x * 70 - (x > 0 ? 0 : 26), y + ((y / 22 | 0) % 2) * 5, 26, 20, 4); fo(c, shade('#8f8a7c', .85 + ((y * 7) % 3) * .08), 1.4); }
      rr(c, cx - 100, top + 16, 200, 18, 6); fo(c, '#a8a090', 2.2);
      rr(c, cx - 90, top - 70, 10, 90, 3); fo(c, '#5a3a22', 2); rr(c, cx + 80, top - 70, 10, 90, 3); fo(c, '#5a3a22', 2); rr(c, cx - 100, top - 78, 200, 12, 4); fo(c, '#6b4a2a', 2);
      c.save(); c.translate(cx, top - 72); c.rotate(o.p * 20); circ(c, 0, 0, 14); fo(c, '#8a6a3a', 2); c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.moveTo(0, -14); c.lineTo(0, 14); c.stroke(); c.restore();
      const by = bot - 30 - o.p * (bot - 30 - (top - 20));
      c.strokeStyle = '#d9d2bd'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx, top - 58); c.lineTo(cx, by - 20); c.stroke();
      c.beginPath(); c.moveTo(cx - 20, by - 18); c.lineTo(cx + 20, by - 18); c.lineTo(cx + 15, by + 12); c.lineTo(cx - 15, by + 12); c.closePath(); fo(c, '#8a9aaa', 2.2);
      c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.arc(cx, by - 18, 20, Math.PI, 0); c.stroke();
      ell(c, cx, by - 18, 18, 4); c.fillStyle = '#4fb0d0'; c.fill();
      if (o.on && Math.random() < .3) a.part(cx + rnd(-14, 14), by + 10, { col: '#7fd0f0', vy: rnd(20, 60), vx: rnd(-10, 10), r: 2 });
      bar(c, W * .08, H * .12, 24, H * .76, 0); const hp = clamp(o.p, 0, 1); rr(c, W * .08 + 4, H * .12 + 4 + (H * .76 - 8) * (1 - hp), 16, (H * .76 - 8) * hp, 8); c.fillStyle = '#4fb0d0'; c.fill();
      c.font = '800 15px "Noto Sans Sinhala",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffe2a8'; c.fillText(o.on ? 'අදිනවා…' : 'තිරය ඔබාගෙන ඉන්න', W * .75, H * .55);
      if (o.p >= 1 && !a.S.done) { o.on = false; a.burst(cx, top, '#7fd0f0', 24, { v: 160 }); a.win(); }
    };
    o.down = () => { o.on = true; }; o.up = () => { o.on = false; };
    return o;
  };

  G.plant = a => { // ගොයම් සිටුවන්න
    const cells = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - .5).slice(0, 6), planted = new Set(), o = { need: 6, n: 0 }, grow = {};
    const geo = i => { const { W, H } = a, cw = Math.min(W * .22, 120), ch = Math.min(H * .24, 66), x0 = W / 2 - cw * 1.5, y0 = H * .2; return [x0 + (i % 3) * cw, y0 + Math.floor(i / 3) * ch, cw, ch]; };
    o.draw = (c, t) => {
      const { W, H } = a; const PB = back(c, 'plant', 'field', W, H);
      for (let i = 0; i < 9; i++) {
        const [x, y, w, h] = geo(i); rr(c, x + 3, y + 3, w - 6, h - 6, 6);
        if (PB) { c.fillStyle = 'rgba(90,70,40,.18)'; c.fill(); c.strokeStyle = 'rgba(255,240,200,.35)'; c.lineWidth = 2; c.stroke(); } else { const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#6a8a5a'); g.addColorStop(1, '#4a6a4a'); fo(c, g, 2); }
        c.fillStyle = 'rgba(200,230,255,.12)'; ell(c, x + w * .35, y + h * .35, w * .25, h * .12); c.fill();
        if (cells.includes(i) && !planted.has(i)) { c.strokeStyle = `rgba(255,230,160,${.5 + .4 * Math.sin(t * 5 + i)})`; c.lineWidth = 3; c.setLineDash([6, 6]); rr(c, x + 8, y + 8, w - 16, h - 16, 6); c.stroke(); c.setLineDash([]); }
        if (planted.has(i) && has('seedling')) { const gr = clamp((t - grow[i]) * 3, 0, 1); for (let k = 0; k < 3; k++) sp(c, 'seedling', x + w * (.25 + k * .25), y + h * .55 - (1 - gr) * 4, null, h * .8 * (.4 + .6 * gr), Math.sin(t * 2 + k + i) * .05); continue; }
        if (planted.has(i)) { const gr = clamp((t - grow[i]) * 3, 0, 1); for (let k = 0; k < 6; k++) { const px = x + w * (.2 + (k % 3) * .3), py = y + h * (.45 + Math.floor(k / 3) * .3); c.strokeStyle = '#3f8a2c'; c.lineWidth = 2.4; c.beginPath(); for (const s of [-1, 0, 1]) { c.moveTo(px, py); c.lineTo(px + s * 5 * gr + Math.sin(t * 2 + k) * 1.5, py - 14 * gr); } c.stroke(); } }
      }
    };
    o.down = p => { for (const i of cells) { const [x, y, w, h] = geo(i); if (!planted.has(i) && p.x > x && p.x < x + w && p.y > y && p.y < y + h) { planted.add(i); grow[i] = a.S.t; o.n++; a.sfx.tap(); a.burst(x + w / 2, y + h / 2, '#9fd0e0', 10, { v: 90, r: 2.5 }); if (o.n >= 6) a.win(); return; } } };
    return o;
  };

  G.coconut = a => { // පොල් කඩන්න
    const nuts = [[.3, .3], [.42, .22], [.56, .2], [.68, .3], [.36, .44], [.62, .44], [.5, .36]].sort(() => Math.random() - .5).map(([x, y], i) => ({ x, y, ripe: i < 4, fall: null, vy: 0, wob: 0 }));
    const o = { need: 4, n: 0 };
    o.draw = (c, t, dt) => {
      const { W, H } = a; const PB = back(c, 'coconut', 'sky', W, H);
      const cx = W / 2, cy = H * .22;
      if (!PB) { c.beginPath(); c.moveTo(cx - 14, H); c.quadraticCurveTo(cx - 4, H * .6, cx - 8, cy); c.lineTo(cx + 8, cy); c.quadraticCurveTo(cx + 4, H * .6, cx + 14, H); fo(c, '#7a5a3a', 2.4); }
      if (!PB) for (let k = 0; k < 10; k++) { const ang = k / 10 * Math.PI * 2 + Math.sin(t + k) * .04, L = Math.min(W * .4, 190); const ex = cx + Math.cos(ang) * L, ey = cy + Math.sin(ang) * L * .45 + 30; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(cx, cy); c.quadraticCurveTo(cx + Math.cos(ang) * L * .5, cy + Math.sin(ang) * L * .2 - 20, ex, ey); c.stroke(); c.strokeStyle = k % 2 ? '#2f7a32' : '#3d9241'; c.lineWidth = 4; c.stroke(); }
      for (const nu of nuts) {
        let x = nu.x * W, y = nu.y * H + H * .1;
        if (nu.fall != null) { nu.vy += 900 * dt; nu.fall += nu.vy * dt; y += nu.fall; if (y > H + 40) continue; }
        if (nu.wob > 0) { nu.wob -= dt; x += Math.sin(nu.wob * 60) * 4; }
        if (has('cocRipe')) { sp(c, nu.ripe ? 'cocRipe' : 'cocYoung', x, y, null, 44, nu.fall != null ? nu.fall * .03 : 0); continue; }
        c.save(); c.translate(x, y); if (nu.fall != null) c.rotate(nu.fall * .03);
        ell(c, 0, 0, 17, 19); const ng = c.createRadialGradient(-6, -7, 2, 0, 0, 20); ng.addColorStop(0, nu.ripe ? '#e3a45a' : '#a8d46a'); ng.addColorStop(1, nu.ripe ? '#a8601e' : '#4f8a2a'); fo(c, ng, 2.2);
        c.fillStyle = nu.ripe ? '#6b3a12' : '#3a6a1a'; circ(c, 0, -15, 4); c.fill(); c.restore();
      }
    };
    o.down = p => { for (const nu of nuts) { if (nu.fall != null) continue; const x = nu.x * a.W, y = nu.y * a.H + a.H * .1; if (Math.hypot(p.x - x, p.y - y) < 26) { if (!nu.ripe) { nu.wob = .3; a.bad('ඒක ළපටියි! ඉදුණු (දුඹුරු) ඒවා විතරක්.'); return; } nu.fall = 0; nu.vy = -120; o.n++; a.good(x, y, 'ටොක්!'); a.msg(''); if (o.n >= 4) a.win(); return; } } };
    return o;
  };

  G.keypad = a => { // Reload එකක්
    const code = String(Math.floor(1000 + Math.random() * 9000)) + String(Math.floor(1000 + Math.random() * 9000));
    let s = '', flash = 0; const o = {};
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '←'];
    const kg = i => { const { W, H } = a, pw = Math.min(W * .4, 230), px = W * .56, kw = pw / 3, kh = (H * .78 - 50) / 4; return [px + (i % 3) * kw, H * .1 + 50 + Math.floor(i / 3) * kh, kw, kh]; };
    o.draw = (c, t, dt) => {
      const { W, H } = a; const PB = back(c, 'keypad', 'shop', W, H);
      c.save(); c.translate(W * .26, H * .5); c.rotate(-.06);
      rr(c, -W * .2, -H * .3, W * .4, H * .6, 10); fo(c, '#ff2f7a', 2.6);
      rr(c, -W * .17, -H * .23, W * .34, 20, 4); c.fillStyle = '#fff'; c.fill(); c.fillStyle = '#ff2f7a'; c.font = '900 13px Manrope,sans-serif'; c.textAlign = 'center'; c.fillText('RELOAD  Rs.100', 0, -H * .23 + 15);
      rr(c, -W * .17, -H * .05, W * .34, 34, 6); fo(c, '#c9c9c9', 1.6); c.fillStyle = '#222'; c.font = '800 ' + Math.min(22, W * .04) + 'px Manrope,monospace'; c.fillText(code.slice(0, 4) + ' ' + code.slice(4), 0, -H * .05 + 24);
      c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '700 10px Manrope'; c.fillText('scratch • dial • enjoy', 0, H * .2);
      c.restore();
      const pw = Math.min(W * .4, 230); rr(c, W * .56 - 12, H * .06, pw + 24, H * .9, 20); fo(c, '#20242c', 2.6);
      rr(c, W * .56, H * .1, pw, 40, 8); c.fillStyle = flash > 0 ? '#5a1a1a' : '#bfe6c8'; c.fill(); flash -= dt;
      c.fillStyle = '#123'; c.font = '800 20px Manrope,monospace'; c.textAlign = 'center'; c.fillText(s ? s.slice(0, 4) + (s.length > 4 ? ' ' + s.slice(4) : '') : '_', W * .56 + pw / 2, H * .1 + 28);
      keys.forEach((k, i) => { const [x, y, w, h] = kg(i); rr(c, x + 4, y + 4, w - 8, h - 8, 10); fo(c, typeof k === 'number' ? '#3a404c' : '#5a3a3a', 1.6); c.fillStyle = '#fff'; c.font = '800 18px Manrope'; c.fillText(String(k), x + w / 2, y + h / 2 + 6); });
      o.flashS = v => { flash = v; };
    };
    o.down = p => { keys.forEach((k, i) => { const [x, y, w, h] = kg(i); if (p.x > x && p.x < x + w && p.y > y && p.y < y + h) { a.sfx.tap(); if (k === 'C') s = ''; else if (k === '←') s = s.slice(0, -1); else if (s.length < 8) s += k; if (s.length === 8) { if (s === code) { a.good(x, y, 'OK!'); a.win(); } else { a.bad('අංකය වැරදියි!'); flash = .4; s = ''; } } } }); };
    return o;
  };

  G.winnow = a => { // වී පොළන්න
    const o = { need: 10, n: 0, off: 0, dir: 0, trav: 0, lx: null };
    o.draw = (c, t) => {
      const { W, H } = a; const PB = back(c, 'yard', 'yard', W, H);
      const cx = W / 2 + o.off, cy = H * .6, rw = Math.min(W * .3, 150);
      c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, W / 2, H * .9, rw, 12); c.fill();
      if (has('kulla')) { sp(c, 'kulla', cx, cy + rw * .15, rw * 2.1, null, o.off / 140); return; }
      c.save(); c.translate(cx, cy); c.rotate(o.off / 140);
      c.beginPath(); c.moveTo(-rw, -10); c.quadraticCurveTo(-rw * .9, rw * .45, 0, rw * .5); c.quadraticCurveTo(rw * .9, rw * .45, rw, -10); c.quadraticCurveTo(0, -30, -rw, -10); fo(c, '#c9a24a', 2.6);
      c.save(); c.clip(); c.strokeStyle = 'rgba(120,80,30,.45)'; c.lineWidth = 2; for (let x = -rw; x < rw; x += 8) { c.beginPath(); c.moveTo(x, -30); c.lineTo(x, rw); c.stroke(); } c.restore();
      c.fillStyle = '#f0d890'; for (let i = 0; i < 60 - o.n * 3; i++) { ell(c, Math.sin(i * 7.3) * rw * .6, 14 + Math.cos(i * 3.1) * rw * .18, 3, 1.8, i); c.fill(); }
      c.restore();
    };
    o.down = p => { o.lx = p.x; };
    o.move = (p, d) => { if (!d || o.lx == null) return; const dx = p.x - o.lx; o.lx = p.x; o.off = clamp(o.off + dx, -a.W * .22, a.W * .22); const sg = Math.sign(dx); if (!sg) return; if (sg !== o.dir) { if (o.trav > 30) { o.n++; a.sfx.tap(); for (let i = 0; i < 10; i++) a.part(a.W / 2 + o.off + rnd(-40, 40), a.H * .55, { col: ['#d9c070', '#a89050', '#efe4b0'][i % 3], vx: rnd(-1, 1) * 200 + sg * 60, vy: rnd(-220, -80), g: 120, r: 2.5, sq: 1 }); if (o.n >= o.need) a.win(); } o.dir = sg; o.trav = 0; } o.trav += Math.abs(dx); };
    o.up = () => { o.lx = null; };
    return o;
  };

  G.pound = a => { // හාල් කොටන්න
    const o = { need: 14, n: 0, want: 'L', hitL: -9, hitR: -9 };
    o.draw = (c, t) => {
      const { W, H } = a; const PB = back(c, 'yard', 'yard', W, H);
      c.fillStyle = 'rgba(40,20,8,.22)'; c.fillRect(W / 2 - 1, 0, 2, H);
      const cx = W / 2, by = H * .9;
      c.beginPath(); c.moveTo(cx - 52, by); c.lineTo(cx - 40, by - H * .32); c.lineTo(cx + 40, by - H * .32); c.lineTo(cx + 52, by); c.closePath(); fo(c, '#6a4428', 2.6);
      ell(c, cx, by - H * .32, 40, 10); fo(c, '#4a2c17', 2); ell(c, cx, by - H * .32, 30, 6); c.fillStyle = '#f3ecd6'; c.fill();
      for (const [side, ht] of [['L', o.hitL], ['R', o.hitR]]) {
        const u = clamp((a.S.t - ht) / .25, 0, 1), down = 1 - Math.abs(u * 2 - 1), x = cx + (side === 'L' ? -12 : 12), y = by - H * .32 - 8 - (1 - down) * H * .22;
        if (!sp(c, 'pestle', x, y - H * .27, null, H * .56)) { rr(c, x - 7, y - H * .5, 14, H * .5, 6); fo(c, '#b08a5a', 2); rr(c, x - 8, y - 14, 16, 14, 3); fo(c, '#8a8f94', 1.6); }
        const want = o.want === side; c.font = '800 16px "Noto Sans Sinhala",sans-serif'; c.textAlign = 'center'; c.fillStyle = want ? '#ffe28a' : 'rgba(255,255,255,.35)'; c.fillText(side === 'L' ? '◀ වම' : 'දකුණ ▶', side === 'L' ? W * .2 : W * .8, H * .55);
        if (want) { c.strokeStyle = `rgba(255,226,138,${.4 + .3 * Math.sin(t * 8)})`; c.lineWidth = 3; rr(c, side === 'L' ? 10 : W / 2 + 10, 40, W / 2 - 20, H - 60, 16); c.stroke(); }
      }
    };
    o.down = p => { const side = p.x < a.W / 2 ? 'L' : 'R'; if (side !== o.want) { o.n = Math.max(0, o.n - 2); a.bad('මාරුවෙන් මාරුවට!'); return; } o.n++; o.want = side === 'L' ? 'R' : 'L'; o['hit' + side] = a.S.t; a.msg(''); a.sfx.thud(); setTimeout(() => { for (let i = 0; i < 6; i++) a.part(a.W / 2 + rnd(-30, 30), a.H * .55, { col: '#f6efd8', vy: rnd(-120, -40), r: 2 }); }, 120); if (o.n >= o.need) a.win(); };
    return o;
  };

  G.scrub = a => { // රෙදි හෝදන්න
    const o = { need: 0 }; let dirt = null, dc = null, total = 1, down = false, checkT = 0;
    o.draw = (c, t, dt) => {
      const { W, H } = a; const PB = back(c, 'scrub', 'water', W, H);
      if (!PB) { rr(c, W * .1, H * .14, W * .8, H * .78, 18); fo(c, '#8f8a7c', 2.6); }
      const cx = W * .14, cy = H * .2, cw = W * .72, ch = H * .66;
      rr(c, cx, cy, cw, ch, 6); fo(c, '#f4efe2', 2.2); c.strokeStyle = '#d6336c'; c.lineWidth = 5; c.strokeRect(cx + 10, cy + 10, cw - 20, ch - 20); c.strokeStyle = '#2f7f86'; c.lineWidth = 2; c.strokeRect(cx + 18, cy + 18, cw - 36, ch - 36);
      if (!dirt) { dirt = document.createElement('canvas'); dirt.width = W; dirt.height = H; dc = dirt.getContext('2d'); for (let i = 0; i < 16; i++) { dc.fillStyle = ['rgba(110,80,40,.95)', 'rgba(90,60,30,.9)', 'rgba(130,100,50,.9)'][i % 3]; dc.beginPath(); dc.ellipse(cx + 20 + Math.random() * (cw - 40), cy + 20 + Math.random() * (ch - 40), 16 + Math.random() * 26, 10 + Math.random() * 16, Math.random() * 3, 0, 7); dc.fill(); } total = count(); }
      c.drawImage(dirt, 0, 0);
      checkT -= dt;
      const left = 1 - count() / total; bar(c, W * .3, H - 22, W * .4, 16, left, '#4fd07f');
    };
    function count() { const d = dc.getImageData(0, 0, a.W, a.H).data; let k = 0; for (let i = 3; i < d.length; i += 96) if (d[i] > 40) k++; return k || 0; }
    o.down = p => { down = true; o.move(p, true); };
    o.move = (p, d) => { if (!d || !down || !dc) return; dc.globalCompositeOperation = 'destination-out'; dc.beginPath(); dc.arc(p.x, p.y, 22, 0, 7); dc.fill(); if (Math.random() < .5) a.part(p.x + rnd(-10, 10), p.y, { col: 'rgba(255,255,255,.85)', g: -30, vy: rnd(-40, -10), r: rnd(2, 5), dec: .9 }); if (Math.random() < .12) a.sfx.tap(); };
    o.up = () => { down = false; if (dc && count() / total < .1) a.win(); else if (dc) a.msg(Math.round((1 - count() / total) * 100) + '% පිරිසිදුයි'); };
    return o;
  };

  G.spin = a => { // පොල් ගාන්න
    const o = {}; let acc = 0, la = null, rot = 0; const need = Math.PI * 2 * 6;
    o.draw = (c, t) => {
      const { W, H } = a; const PB = back(c, 'kitchen', 'kitchen', W, H);
      const cx = W / 2, cy = H * .48, R = Math.min(H * .32, 90), p = acc / need;
      ell(c, cx, H * .9, R * 1.3, 16); fo(c, '#e9e2cf', 2); c.fillStyle = '#fbf8ef'; for (let i = 0; i < 30 * p; i++) { ell(c, cx + Math.sin(i * 3.1) * R * .9 * Math.min(1, p * 1.5), H * .88 - Math.abs(Math.cos(i * 1.7)) * 14 * p, 4, 2, i); c.fill(); }
      c.save(); c.translate(cx, cy); c.rotate(rot);
      if (has('cochalf')) { sp(c, 'cochalf', 0, 0, R * 2.2); c.fillStyle = 'rgba(107,63,31,.85)'; c.globalCompositeOperation = 'source-atop'; circ(c, 0, 0, R * .55 * p); c.restore(); }
      else {
      circ(c, 0, 0, R); fo(c, '#6b3f1f', 2.6); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let k = 0; k < 14; k++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(k / 14 * 7) * R, Math.sin(k / 14 * 7) * R); c.stroke(); }
      circ(c, 0, 0, R * (.86 - p * .5)); c.fillStyle = '#fbf8ef'; c.fill(); circ(c, R * .55, 0, 10); fo(c, '#e9c35a', 1.6);
      c.restore(); }
      c.strokeStyle = 'rgba(255,226,138,.5)'; c.lineWidth = 3; c.setLineDash([4, 8]); circ(c, cx, cy, R + 22); c.stroke(); c.setLineDash([]);
      bar(c, W * .3, H - 22, W * .4, 16, p, '#f2c230');
    };
    o.down = p => { la = Math.atan2(p.y - a.H * .48, p.x - a.W / 2); };
    o.move = (p, d) => { if (!d || la == null) return; if (Math.hypot(p.x - a.W / 2, p.y - a.H * .48) < 20) return; const an = Math.atan2(p.y - a.H * .48, p.x - a.W / 2); let df = an - la; if (df > Math.PI) df -= Math.PI * 2; if (df < -Math.PI) df += Math.PI * 2; la = an; acc += Math.abs(df); rot += df; if (Math.random() < .3) a.part(a.W / 2 + rnd(-30, 30), a.H * .62, { col: '#fbf8ef', vy: rnd(10, 60), vx: rnd(-30, 30), r: 2.2, sq: 1 }); if (acc >= need) a.win(); };
    o.up = () => { la = null; };
    return o;
  };

  G.dots = a => { // ගොක්කොළ සැරසිලි
    const N = 8, o = { need: N, n: 0 }; let order = null, pts = null, badT = -9;
    o.draw = (c, t) => {
      const { W, H } = a; const PB = back(c, 'dots', 'night', W, H);
      if (!pts) { const cx = W / 2, cy = H * .56, R = Math.min(H * .38, 120); pts = Array.from({ length: N }, (_, i) => { const an = i / N * Math.PI * 2 - Math.PI / 2, r = i % 2 ? R * .45 : R; return { x: cx + Math.cos(an) * r * 1.2, y: cy + Math.sin(an) * r }; }); order = [...pts.keys()].sort(() => Math.random() - .5); }
      c.lineCap = 'round';
      for (let i = 1; i < o.n; i++) { const p0 = pts[order[i - 1]], p1 = pts[order[i]]; c.strokeStyle = OL; c.lineWidth = 12; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); c.strokeStyle = '#efe08a'; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#b8a440'; c.lineWidth = 1.5; c.stroke(); }
      if (o.n === N) { glow(c, a.W / 2, a.H * .56, 140, 'rgba(255,230,140,A)', .4); }
      order.forEach((pi, i) => { const p = pts[pi], doneP = i < o.n, next = i === o.n; circ(c, p.x, p.y, next ? 17 + Math.sin(t * 6) * 2 : 15); fo(c, doneP ? '#4fd07f' : t - badT < .3 ? '#c0392b' : '#f3e7a0', 2.2); c.fillStyle = OL; c.font = '800 15px Manrope'; c.textAlign = 'center'; c.fillText(String(i + 1), p.x, p.y + 5); });
    };
    o.down = p => { const nx = pts[order[o.n]]; if (Math.hypot(p.x - nx.x, p.y - nx.y) < 30) { o.n++; a.sfx.tap(); a.burst(nx.x, nx.y, '#efe08a', 8, { v: 80 }); if (o.n === N) a.win(); } else { o.n = 0; badT = a.S.t; a.bad('වැරදියි — 1 සිට ආයෙ'); } };
    return o;
  };

  G.whack = a => { // කුරුල්ලෝ පන්නන්න
    const o = { need: 8, n: 0 }; let act = -1, nextT = 0, flyers = [];
    const geo = i => { const { W, H } = a, cw = Math.min(W * .22, 120), ch = Math.min(H * .25, 70), x0 = W / 2 - cw * 1.5, y0 = H * .22; return [x0 + (i % 3) * cw, y0 + Math.floor(i / 3) * ch, cw, ch]; };
    o.draw = (c, t, dt) => {
      const { W, H } = a; const PB = back(c, 'whack', 'field', W, H);
      if (t > nextT) { act = Math.floor(Math.random() * 9); nextT = t + .95; }
      for (let i = 0; i < 9; i++) {
        const [x, y, w, h] = geo(i);
        if (PB) { rr(c, x + 4, y + 4, w - 8, h - 8, 10); c.strokeStyle = 'rgba(255,240,200,.3)'; c.lineWidth = 2; c.stroke(); }
        else for (let k = 0; k < 9; k++) { const px = x + 10 + (k % 5) * (w - 20) / 4, py = y + h - 8 - Math.floor(k / 5) * 14; c.strokeStyle = '#d9b54a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + Math.sin(t * 2 + k + i) * 4, py - 20, px + 6, py - 30); c.stroke(); c.fillStyle = '#e8c86a'; ell(c, px + 6, py - 30, 3, 6, .4); c.fill(); }
        if (i === act && has('parrot')) { sp(c, 'parrot', x + w / 2, y + h * .45 + Math.sin(t * 20) * 1.5, null, h * .85, Math.sin(t * 6) * .08); }
        else if (i === act) { const bx = x + w / 2, byy = y + h * .4 + Math.sin(t * 20) * 1.5; ell(c, bx, byy, 14, 10); fo(c, '#4fae3a', 2); circ(c, bx + 11, byy - 6, 7); fo(c, '#4fae3a', 1.8); c.fillStyle = '#e0402b'; c.beginPath(); c.moveTo(bx + 17, byy - 6); c.lineTo(bx + 24, byy - 3); c.lineTo(bx + 16, byy - 1); c.fill(); c.fillStyle = OL; circ(c, bx + 12, byy - 8, 1.6); c.fill(); c.fillStyle = '#2a6a2a'; c.beginPath(); c.moveTo(bx - 12, byy); c.lineTo(bx - 26, byy + 6); c.lineTo(bx - 12, byy + 4); c.fill(); }
      }
      for (const f of flyers) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy -= 200 * dt; const wf = Math.sin(t * 30) * 8; if (sp(c, 'parrot', f.x, f.y, null, 40, -.4)) continue; c.strokeStyle = '#2a6a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(f.x - 10, f.y - wf); c.lineTo(f.x, f.y); c.lineTo(f.x + 10, f.y - wf); c.stroke(); }
      flyers = flyers.filter(f => f.y > -40);
    };
    o.down = p => { for (let i = 0; i < 9; i++) { const [x, y, w, h] = geo(i); if (p.x > x && p.x < x + w && p.y > y && p.y < y + h) { if (i === act) { o.n++; a.good(x + w / 2, y + h * .3, 'ෂූ!'); for (let k = 0; k < 6; k++) a.part(x + w / 2, y + h * .4, { col: '#4fae3a', r: 3, sq: 1 }); flyers.push({ x: x + w / 2, y: y + h * .4, vx: rnd(-160, 160), vy: -160 }); act = -1; nextT = a.S.t + .35; if (o.n >= o.need) a.win(); } return; } } };
    return o;
  };

  G.group = (a, env) => { // එකට කෑම
    const o = {}; let p = 0;
    o.draw = (c, t, dt) => {
      const { W, H } = a; const PB = back(c, 'group', 'mat', W, H);
      const with_ = env.companions(); if (with_.length) p += dt / 7;
      const cx = W / 2, cy = H * .52, R = Math.min(H * .34, 100);
      if (has('meal')) { const e2 = clamp(p, 0, 1); sp(c, 'meal', cx, cy, R * 3.2 * (1 - e2 * .35), null, -.1, 1 - e2 * .55); for (let i = 0; i < 6 * e2; i++) { c.fillStyle = 'rgba(63,138,58,.85)'; ell(c, cx + Math.sin(i * 2.3) * R * .6, cy + Math.cos(i * 1.7) * R * .3, 16, 10, i); c.fill(); } }
      else {
      c.save(); c.translate(cx, cy); c.rotate(-.25);
      ell(c, 0, 0, R * 1.5, R * .85); fo(c, '#3f8a3a', 2.4); c.strokeStyle = '#6fbf5a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-R * 1.4, 0); c.lineTo(R * 1.4, 0); for (let k = -5; k <= 5; k++) { c.moveTo(k * R * .25, 0); c.lineTo(k * R * .25 + R * .2, -R * .7); c.moveTo(k * R * .25, 0); c.lineTo(k * R * .25 + R * .2, R * .7); } c.stroke();
      c.restore();
      const eat = clamp(p, 0, 1);
      ell(c, cx, cy, R * .55 * (1 - eat * .7), R * .35 * (1 - eat * .7)); fo(c, '#fbf8ef', 2);
      const dishes = [['#e0a020', -R * .9, -R * .25], ['#c0502a', R * .9, -R * .2], ['#f2e6c8', -R * .7, R * .35], ['#5fae46', R * .75, R * .35], ['#e85a3a', 0, -R * .55]];
      dishes.forEach(([col, dx, dy], i) => { const sc = 1 - clamp(eat * 1.3 - i * .1, 0, 1); if (sc <= 0) return; ell(c, cx + dx, cy + dy, 22 * sc, 13 * sc); fo(c, col, 1.6); });
      }
      bar(c, W * .2, H - 26, W * .6, 18, clamp(p, 0, 1), '#4fd07f');
      c.font = '800 15px "Noto Sans Sinhala",sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(30,15,5,.8)'; c.fillStyle = '#ffe2a8';
      const tx = with_.length ? 'එකට කන්නේ: ' + with_.join(', ') : 'තව කෙනෙක් පැදුරට එනකම් ඉන්න…'; c.strokeText(tx, W / 2, 30); c.fillText(tx, W / 2, 30);
      if (p >= 1) a.win();
    };
    return o;
  };

  /* ----- new activities ----- */
  G.fish = a => { // මාළු බාන්න
    const o = { need: 3, n: 0 }; let state = 'wait', tBite = 2 + Math.random() * 2.5, biteAt = 0, jump = null;
    o.draw = (c, t, dt) => {
      const { W, H } = a; const PB = back(c, 'fish', 'water', W, H);
      if (!PB) { c.strokeStyle = '#5a3a22'; c.lineWidth = 6; c.beginPath(); c.moveTo(-10, H * .1); c.quadraticCurveTo(W * .3, H * .02, W * .55, H * .18); c.stroke(); }
      const fx = PB ? W * .37 : W * .55, fyBase = PB ? H * .55 : H * .55; let fy = fyBase + Math.sin(t * 2) * 2;
      if (state === 'wait') { tBite -= dt; if (tBite < 0) { state = 'bite'; biteAt = t; a.sfx.tap(); } }
      if (state === 'bite') { fy += 12 + Math.sin(t * 30) * 4; if (t - biteAt > .9) { state = 'wait'; tBite = 1.5 + Math.random() * 2.5; a.msg('මාළුවා ගිලිහුණා!'); } }
      c.strokeStyle = 'rgba(240,240,240,.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(PB ? W * .362 : W * .55, PB ? H * .42 : H * .18); c.lineTo(fx, fy - 10); c.stroke();
      for (let k = 0; k < 3; k++) { const u = (t * .8 + k / 3) % 1; c.strokeStyle = `rgba(255,255,255,${(1 - u) * (state === 'bite' ? .7 : .3)})`; c.lineWidth = 1.5; ell(c, fx, fyBase + 8, 14 + u * 40, 4 + u * 10); c.stroke(); }
      if (!sp(c, 'float', fx, fy, null, 30)) { ell(c, fx, fy, 7, 11); fo(c, '#e0402b', 1.8); c.beginPath(); c.ellipse(fx, fy - 4, 7, 6, 0, Math.PI, 0); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = OL; c.lineWidth = 1.6; c.stroke(); }
      if (state === 'bite') { c.font = '900 26px Manrope'; c.textAlign = 'center'; c.fillStyle = '#ffe28a'; c.lineWidth = 5; c.strokeStyle = OL; c.strokeText('!', fx, fy - 26); c.fillText('!', fx, fy - 26); }
      if (jump && has('fish')) { jump.t += dt; const u = jump.t / .9; sp(c, 'fish', fx + u * 70, fyBase - Math.sin(u * Math.PI) * 90, 70, null, -1 + u * 2); if (u >= 1) jump = null; }
      if (jump) { jump.t += dt; const u = jump.t / .9, jx = fx + u * 60, jy = fyBase - Math.sin(u * Math.PI) * 90; c.save(); c.translate(jx, jy); c.rotate(-1 + u * 2); ell(c, 0, 0, 22, 9); fo(c, '#c9d6dc', 2); c.beginPath(); c.moveTo(-20, 0); c.lineTo(-32, -8); c.lineTo(-32, 8); fo(c, '#9fb0b8', 1.6); c.fillStyle = OL; circ(c, 12, -2, 1.8); c.fill(); c.restore(); if (u >= 1) jump = null; }
    };
    o.down = () => { if (state === 'bite') { o.n++; state = 'wait'; tBite = 1.6 + Math.random() * 2.2; jump = { t: 0 }; a.good(a.W * .55, a.H * .5, 'අල්ලගත්තා!'); a.burst(a.W * .55, a.H * .55, '#9fd0e0', 16, { v: 140 }); a.msg(''); if (o.n >= o.need) setTimeout(() => a.win(), 500); } else a.bad('ඉක්මන් වැඩියි — බෝලය ගිලෙනකම් ඉන්න.'); };
    return o;
  };

  G.cow = a => { // ගවයාට කන්න දෙන්න
    const o = { need: 3, n: 0 }; let drag = null, munch = -9;
    const pile = () => [a.W * .16, a.H * .72], mouth = () => has('cow1') ? [a.W * .64 + Math.min(a.W * .4, a.H * 1.15) * .38, a.H * .93 - Math.min(a.W * .4, a.H * 1.15) * .55] : [a.W * .78, a.H * .5];
    o.draw = (c, t) => {
      const { W, H } = a; const PB = back(c, 'cow', 'grass', W, H);
      const [px, py] = pile(); for (let i = 0; i < 3 - o.n - (drag ? 1 : 0); i++) bundle(c, px + i * 10 - 10, py - i * 8, 1);
      const cx = W * .6, cy = H * .74, k = Math.min(1.6, H / 170), chew = t - munch < 1.5 ? Math.sin(t * 20) * 2 : 0;
      if (has('cow1')) { const cw = Math.min(W * .4, H * 1.15), im = (Art.IMG.cow1); const ch = cw * im.height / im.width; c.save(); c.translate(W * .64, H * .93); c.scale(1, 1 + Math.sin(t * 1.6) * .01); c.drawImage(im, -cw / 2, -ch + chew, cw, ch); c.restore(); }
      else {
      c.save(); c.translate(cx, cy); c.scale(k, k);
      for (const lx of [-34, -22, 18, 30]) { rr(c, lx - 4, -26, 8, 28, 3); fo(c, '#e6dccb', 1.8); }
      c.save(); c.translate(-44, -46); c.rotate(.5 + Math.sin(t * 3) * .4); c.strokeStyle = OL; c.lineWidth = 4.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 28); c.stroke(); c.strokeStyle = '#efe7d6'; c.lineWidth = 2.6; c.stroke(); c.restore();
      ell(c, 0, -44, 46, 22); fo(c, '#f1ece0', 2.4); c.fillStyle = '#6b4a30'; ell(c, -14, -48, 12, 9, .3); c.fill(); ell(c, 14, -38, 9, 6); c.fill();
      ell(c, -4, -64, 14, 8); fo(c, '#ebe4d4', 2);
      c.save(); c.translate(48, -58 + chew); ell(c, 6, 4, 16, 13, .3); fo(c, '#f1ece0', 2.2); /*cowhead*/ ell(c, 18, 11, 8, 6); fo(c, '#d9a090', 1.6); c.strokeStyle = OL; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-2, -8); c.quadraticCurveTo(-4, -22, 6, -24); c.moveTo(10, -8); c.quadraticCurveTo(12, -20, 22, -20); c.stroke(); c.strokeStyle = '#efe6cc'; c.lineWidth = 2; c.stroke(); c.fillStyle = OL; circ(c, 9, -1, 2.2); c.fill(); c.restore();
      c.restore();
      }
      if (drag) bundle(c, drag.x, drag.y, 1.1);
      if (!drag && o.n < 3) { const u = (t % 1.4) / 1.4; c.strokeStyle = `rgba(255,226,138,${1 - u})`; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(px, py - 20); c.quadraticCurveTo(W * .45, H * .2, mouth()[0], mouth()[1]); c.stroke(); c.setLineDash([]); }
    };
    function bundle(c, x, y, s) { if (sp(c, 'grass', x, y - 14 * s, null, 54 * s, .2)) return; c.save(); c.translate(x, y); c.scale(s, s); for (let k = -4; k <= 4; k++) { c.strokeStyle = k % 2 ? '#5fae46' : '#3f8a2c'; c.lineWidth = 3; c.beginPath(); c.moveTo(k * 2, 10); c.quadraticCurveTo(k * 5, -10, k * 7, -26); c.stroke(); } rr(c, -10, -2, 20, 7, 3); fo(c, '#c9a24a', 1.4); c.restore(); }
    o.down = p => { const [px, py] = pile(); if (o.n < 3 && Math.hypot(p.x - px, p.y - py) < 60) { drag = { x: p.x, y: p.y }; a.sfx.tap(); } };
    o.move = (p, d) => { if (drag && d) { drag.x = p.x; drag.y = p.y; } };
    o.up = () => { if (!drag) return; const [mx, my] = mouth(); if (Math.hypot(drag.x - mx, drag.y - my) < 70) { o.n++; munch = a.S.t; a.good(mx, my - 20, 'ම්ම්!'); for (let i = 0; i < 6; i++) a.part(mx, my, { col: '#5fae46', r: 2.5, sq: 1 }); if (o.n >= 3) setTimeout(() => a.win(), 600); } else a.msg('ගවයාගේ කට ළඟට ඇදලා දාන්න'); drag = null; };
    return o;
  };

  G.sweep = a => { // මිදුල අතුගාන්න
    const o = {}; let leaves = null, broom = null, total = 1;
    o.draw = (c, t) => {
      const { W, H } = a; const PB = back(c, 'sweep', 'yard', W, H);
      if (!leaves) { leaves = Array.from({ length: 34 }, () => ({ x: rnd(W * .25, W * .95), y: rnd(H * .15, H * .92), r: rnd(0, 7), c: ['#c9a03a', '#a86b2a', '#7a9a3a', '#d98a3a'][Math.floor(Math.random() * 4)] })); total = leaves.length; }
      c.fillStyle = 'rgba(80,50,20,.15)'; ell(c, W * .1, H * .55, W * .1, H * .32); c.fill(); c.strokeStyle = 'rgba(255,230,160,.6)'; c.lineWidth = 2; c.setLineDash([6, 6]); c.stroke(); c.setLineDash([]);
      if (has('leaf')) for (const L of leaves) sp(c, 'leaf', L.x, L.y, 24, null, L.r); else
      for (const L of leaves) { c.save(); c.translate(L.x, L.y); c.rotate(L.r); c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(0, -7, 9, 0); c.quadraticCurveTo(0, 7, -9, 0); fo(c, L.c, 1.3); c.restore(); }
      if (broom && has('broom')) sp(c, 'broom', broom.x + 10, broom.y - 20, null, 80, -.5);
      else if (broom) { c.save(); c.translate(broom.x, broom.y); c.rotate(-.5); c.strokeStyle = '#c9a24a'; c.lineWidth = 2; for (let k = -6; k <= 6; k++) { c.beginPath(); c.moveTo(0, -40); c.lineTo(k * 3, 10); c.stroke(); } rr(c, -6, -60, 12, 22, 4); fo(c, '#8a5a32', 1.6); c.restore(); }
      const inPile = leaves.filter(L => L.x < W * .2).length; bar(c, W * .3, 12, W * .4, 16, inPile / total, '#4fd07f');
    };
    o.down = p => { broom = { x: p.x, y: p.y }; };
    o.move = (p, d) => { if (!d || !broom) return; const dx = p.x - broom.x, dy = p.y - broom.y; broom = { x: p.x, y: p.y }; for (const L of leaves) { if (Math.hypot(L.x - p.x, L.y - p.y) < 46) { L.x += dx * 1.1; L.y += dy * .9; L.r += dx * .05; L.x = clamp(L.x, 8, a.W - 8); L.y = clamp(L.y, 8, a.H - 8); } } if (Math.random() < .15) a.part(p.x, p.y + 10, { col: 'rgba(220,190,140,.6)', r: 3, g: -20, vy: -20 }); if (leaves.filter(L => L.x < a.W * .2).length >= total * .85) a.win(); };
    o.up = () => { broom = null; };
    return o;
  };

  G.flower = a => { // මල් පූජාව
    const KINDS = [['නෙළුම්', '#f7a6c4'], ['අරලිය', '#fff6e0'], ['නිල්මානෙල්', '#7a7ae8'], ['සපු', '#f2c230']];
    const o = { need: 8, n: 0 }; let round = 0, want = [], placed = [];
    const newRound = () => { want = Array.from({ length: 4 }, () => Math.floor(Math.random() * 4)); placed = []; };
    newRound();
    const bask = i => [a.W * (.14 + i * .24), a.H * .8];
    function flowerArt(c, x, y, k, s) { if (sp(c, ['lotus', 'araliya', 'nilmanel', 'sapu'][k], x, y, 30 * s, null, null, c.globalAlpha)) return; c.save(); c.translate(x, y); c.scale(s, s); const col = KINDS[k][1]; const pet = k === 0 ? 8 : 5; for (let i = 0; i < pet; i++) { c.save(); c.rotate(i / pet * Math.PI * 2); ell(c, 0, -9, k === 0 ? 5 : 6, 10); fo(c, col, 1.4); c.restore(); } circ(c, 0, 0, 4.5); fo(c, k === 1 ? '#f2c230' : '#ffe08a', 1.2); c.restore(); }
    o.draw = (c, t) => {
      const { W, H } = a; const PB = back(c, 'flower', 'temple', W, H);
      if (!PB) { rr(c, W * .2, H * .32, W * .6, H * .2, 8); fo(c, '#f3efe4', 2.6); rr(c, W * .2, H * .32, W * .6, 10, 4); c.fillStyle = '#e9c66a'; c.fill(); }
      for (let i = 0; i < 4; i++) { const x = W * (.29 + i * .14), y = PB ? H * .58 : H * .42; if (placed[i] != null) flowerArt(c, x, y, placed[i], 1.4); else { c.globalAlpha = .45 + .25 * Math.sin(t * 4 + i); flowerArt(c, x, y, want[i], 1.2); c.globalAlpha = 1; c.strokeStyle = 'rgba(80,60,30,.5)'; c.lineWidth = 2; c.setLineDash([4, 4]); circ(c, x, y, 20); c.stroke(); c.setLineDash([]); } }
      for (let k = 0; k < 4; k++) { const [x, y] = bask(k); if (!sp(c, 'basket', x, y + 4, 84)) { ell(c, x, y + 10, 38, 14); fo(c, '#a8723e', 2); } for (let j = 0; j < 4; j++) flowerArt(c, x - 18 + j * 12, y + 2 - (j % 2) * 6, k, .9); c.font = '700 12px "Noto Sans Sinhala",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffe2a8'; c.fillText(KINDS[k][0], x, y + 38); }
      c.font = '700 13px "Noto Sans Sinhala",sans-serif'; c.fillStyle = 'rgba(255,240,200,.8)'; c.fillText('වටය ' + (round + 1) + ' / 2', W / 2, H * .25);
    };
    o.down = p => { for (let k = 0; k < 4; k++) { const [x, y] = bask(k); if (Math.hypot(p.x - x, p.y - y) < 46) { const i = placed.length; if (want[i] === k) { placed.push(k); o.n++; a.good(a.W * (.29 + i * .14), a.H * .42); if (placed.length === 4) { if (++round >= 2) a.win(); else setTimeout(newRound, 500); } } else a.bad('ඒ මල නෙවෙයි — ආසනයේ පේන මල දාන්න'); return; } } };
    return o;
  };

  G.tea = a => { // කිරි තේ අදින්න
    const o = { need: 3, n: 0 }; let on = false, lvl = 0, band = rnd(.55, .75);
    o.draw = (c, t, dt) => {
      const { W, H } = a; const PB = back(c, 'tea', 'shop', W, H);
      const ux = W * .3, uy = H * .34, lx = W * .52, ly = H * .95;
      if (has('mug')) sp(c, 'mug', ux, uy, 64, null, on ? .7 : .2); else { c.save(); c.translate(ux, uy); c.rotate(on ? .7 : .2); rr(c, -22, -26, 44, 52, 6); fo(c, '#d9dde2', 2.4); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-16, -22, 6, 44); c.restore(); }
      if (on) { lvl += dt / 3.2; c.strokeStyle = '#d9a46a'; c.lineWidth = 6; c.beginPath(); c.moveTo(ux + 24, uy + 12); c.quadraticCurveTo(lx - 10, uy + 40, lx, ly - 60); c.stroke(); if (Math.random() < .4) a.part(lx + rnd(-10, 10), ly - 50, { col: 'rgba(255,240,220,.8)', r: 2.5, vy: rnd(-60, -10) }); }
      const ch = Math.min(H * .5, 130), cw = ch * .7;
      c.beginPath(); c.moveTo(lx - cw / 2, ly - ch); c.lineTo(lx + cw / 2, ly - ch); c.lineTo(lx + cw / 2 - 6, ly); c.lineTo(lx - cw / 2 + 6, ly); c.closePath(); fo(c, 'rgba(230,240,250,.35)', 2.4);
      c.save(); c.clip(); const lv = clamp(lvl, 0, 1); c.fillStyle = '#c98a4a'; c.fillRect(lx - cw, ly - ch * lv, cw * 2, ch * lv); c.fillStyle = '#f3e2c8'; c.fillRect(lx - cw, ly - ch * lv - 6, cw * 2, 8); c.restore();
      rr(c, lx + cw / 2 + 10, ly - ch, 16, ch, 8); fo(c, 'rgba(20,10,4,.6)', 2); c.fillStyle = 'rgba(79,208,127,.9)'; c.fillRect(lx + cw / 2 + 13, ly - ch * (band + .1), 10, ch * .2);
      c.fillStyle = '#f2c230'; c.beginPath(); const my = ly - ch * clamp(lvl, 0, 1.1); c.moveTo(lx + cw / 2 + 30, my); c.lineTo(lx + cw / 2 + 42, my - 7); c.lineTo(lx + cw / 2 + 42, my + 7); c.fill();
      c.font = '800 15px "Noto Sans Sinhala",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffe2a8'; c.lineWidth = 4; c.strokeStyle = 'rgba(30,15,5,.8)'; const tt = on ? (Math.abs(lvl - band) < .1 ? 'දැන් අතහරින්න!' : 'අදිනවා…') : 'ඔබාගෙන ඉඳලා තේ අදින්න'; c.strokeText(tt, W * .8, H * .6); c.fillText(tt, W * .8, H * .6);
      if (lvl > 1.05) { on = false; lvl = 0; a.bad('පිටාර ගැලුවා! ආයෙ.'); }
    };
    o.down = () => { on = true; lvl = lvl || 0; };
    o.up = () => { if (!on) return; on = false; if (lvl >= band - .1 && lvl <= band + .1) { o.n++; a.good(a.W * .55, a.H * .5, 'නියමයි!'); a.msg(''); lvl = 0; band = rnd(.45, .8); if (o.n >= o.need) a.win(); } else if (lvl > 0.02) { a.bad(lvl < band ? 'ටිකක් අඩුයි — කොළ ඉරට එනකම්' : 'වැඩියි!'); lvl = 0; } };
    return o;
  };

  G.kite = a => { // සරුංගලය
    const o = {}; let x = 0, vx = 0, wind = 0, hold = 0, ptr = null;
    o.draw = (c, t, dt) => {
      const { W, H } = a; const PB = back(c, 'kite', 'sky', W, H);
      wind += (Math.sin(t * .9) * 90 + Math.sin(t * 2.3) * 60 - wind) * dt * 2;
      if (ptr != null) vx += (ptr - (W / 2 + x)) * dt * 6;
      vx += wind * dt; vx *= .96; x = clamp(x + vx * dt, -W * .45, W * .45);
      const zx = W / 2, zr = W * .14, kx = W / 2 + x, ky = H * .3 + Math.sin(t * 3) * 6, inZ = Math.abs(kx - zx) < zr;
      c.fillStyle = inZ ? 'rgba(79,208,127,.18)' : 'rgba(255,255,255,.1)'; c.fillRect(zx - zr, 0, zr * 2, H * .75); c.strokeStyle = inZ ? '#4fd07f' : 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.setLineDash([6, 6]); c.strokeRect(zx - zr, 4, zr * 2, H * .75 - 8); c.setLineDash([]);
      if (inZ) hold += dt;
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(kx, ky + 30); c.quadraticCurveTo(kx - x * .3, H * .7, W / 2, H); c.stroke();
      if (has('kiteP')) sp(c, 'kiteP', kx, ky, 84, null, vx * .002 + Math.sin(t * 2) * .05); else {
      c.strokeStyle = '#e0402b'; c.lineWidth = 3; c.beginPath(); c.moveTo(kx, ky + 30); for (let k = 1; k < 6; k++) c.lineTo(kx + Math.sin(t * 6 + k) * 8, ky + 30 + k * 12); c.stroke();
      c.save(); c.translate(kx, ky); c.rotate(vx * .002); c.beginPath(); c.moveTo(0, -34); c.lineTo(26, 0); c.lineTo(0, 32); c.lineTo(-26, 0); c.closePath(); fo(c, '#f2c230', 2.4); c.beginPath(); c.moveTo(0, -34); c.lineTo(0, 32); c.moveTo(-26, 0); c.lineTo(26, 0); c.strokeStyle = OL; c.lineWidth = 1.6; c.stroke(); c.beginPath(); c.moveTo(0, -34); c.lineTo(26, 0); c.lineTo(0, 0); c.closePath(); c.fillStyle = '#c0392b'; c.fill(); c.restore(); }
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { const yy = H * (.15 + k * .12), u = (t * .8 + k * .3) % 1; c.beginPath(); c.moveTo(u * W - 40 * Math.sign(wind), yy); c.lineTo(u * W, yy); c.stroke(); }
      bar(c, W * .3, H - 24, W * .4, 16, hold / 8, '#4fd07f');
      if (hold >= 8) a.win();
    };
    o.down = p => { ptr = p.x; }; o.move = (p, d) => { if (d) ptr = p.x; }; o.up = () => { ptr = null; };
    return o;
  };

  window.Tasks = {
    has: ty => !!G[ty],
    open(t, env) { return run(t, env, api => G[t.ty](api, env)); }
  };
})();
