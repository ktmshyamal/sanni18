/* Sanni — drawing: villagers, spirits, sanni masks, and the village at dusk. */
(function () {
  const R = window.Rules;
  const CLOTH = ['#e8a317', '#14a39a', '#d6336c', '#3c9a3c', '#3949ab', '#c0392b', '#f1efe4', '#7b2d26', '#4aa8e8', '#f08a5d', '#8e44ad', '#2c3e50'];
  const SKIN = ['#e0aa7e', '#c68a5a', '#a86b42', '#7f4f2e'];
  const STYLES = ['සරම', 'සාරිය', 'Jeans'];
  const HAIRS = ['කොට', 'කොණ්ඩය', 'දිග', 'තොප්පිය'];
  const shade = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${Math.min(255, (n >> 16) * k) | 0},${Math.min(255, (n >> 8 & 255) * k) | 0},${Math.min(255, (n & 255) * k) | 0})`; };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };

  /* Villager. lk = [style, cloth, skin, hair]. o: {f, mv, t, alpha, cursed, seed, sit} */
  function villager(c, x, y, lk, o) {
    lk = lk || [0, 0, 1, 0];
    const st = lk[0] | 0, cl = CLOTH[lk[1] % CLOTH.length] || CLOTH[0], sk = SKIN[lk[2] % SKIN.length] || SKIN[1], hr = lk[3] | 0;
    const t = o.t || 0, mv = o.mv, ph = mv ? t * 11 : 0;
    const dn = !!o.dance;
    const sw = mv ? Math.sin(ph) : dn ? Math.sin(t * 8) * .8 : 0, bob = dn ? Math.abs(Math.sin(t * 8)) * 7 : mv ? Math.abs(Math.sin(ph)) * 2.4 : Math.sin(t * 2 + (o.seed || 0)) * .6;
    let jx = 0;
    if (o.cursed) jx = Math.sin(t * 40) * 1.4;
    c.save(); c.globalAlpha = o.alpha == null ? 1 : o.alpha;
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, y + 1, 15, 5, 0, 0, 7); c.fill();
    c.translate(x + jx, y - bob); c.scale(o.f < 0 ? -1 : 1, 1); if (dn) c.rotate(Math.sin(t * 4) * .14);
    if (o.frozen) c.rotate(.35);
    const lower = st === 0 ? shade(cl, .55) : st === 1 ? cl : '#3d5a8a';
    // legs / feet
    if (st === 2) {
      c.fillStyle = lower; rr(c, -7 + sw * 3, -16, 6, 15, 2); c.fill(); rr(c, 1 - sw * 3, -16, 6, 15, 2); c.fill();
      c.fillStyle = '#eee'; rr(c, -8 + sw * 4, -3, 8, 4, 2); c.fill(); rr(c, 0 - sw * 4, -3, 8, 4, 2); c.fill();
    } else {
      c.fillStyle = sk; rr(c, -7 + sw * 4, -4, 6, 4, 2); c.fill(); rr(c, 1 - sw * 4, -4, 6, 4, 2); c.fill();
      c.fillStyle = lower; c.beginPath(); c.moveTo(-9, -18); c.lineTo(9, -18); c.lineTo(10 + sw, -3); c.lineTo(-10 + sw, -3); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; c.beginPath();
      if (st === 0) { for (let i = -6; i <= 6; i += 4) { c.moveTo(i, -17); c.lineTo(i + sw * .5, -4); } c.moveTo(-9, -11); c.lineTo(10, -11); }
      else { c.moveTo(2, -17); c.lineTo(3 + sw, -4); c.moveTo(5, -17); c.lineTo(6 + sw, -4); }
      c.stroke();
    }
    // arms (back)
    c.strokeStyle = sk; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-6, -29); if (dn) c.lineTo(-13, -44 + Math.sin(t * 8) * 4); else c.lineTo(-8 - sw * 4, -19); c.stroke();
    // torso
    const top = st === 1 ? shade(cl, .7) : st === 2 ? (CLOTH[(lk[1] + 3) % CLOTH.length]) : (st === 0 ? cl : cl);
    c.fillStyle = top; rr(c, -9, -33, 18, 17, 6); c.fill();
    if (st === 1) { // osariya drape
      c.fillStyle = cl; c.beginPath(); c.moveTo(-9, -18); c.lineTo(4, -33); c.lineTo(9, -33); c.lineTo(9, -27); c.lineTo(-3, -16); c.closePath(); c.fill();
      c.fillStyle = shade(cl, 1.25); c.fillRect(-9, -19, 18, 2);
    }
    if (st === 0) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-1, -32, 2, 14); }
    // arm (front)
    c.strokeStyle = sk; c.beginPath(); c.moveTo(5, -29); if (dn) c.lineTo(13, -44 - Math.sin(t * 8) * 4); else c.lineTo(7 + sw * 4, -19); c.stroke();
    // head
    c.fillStyle = sk; c.beginPath(); c.arc(1, -41, 8.5, 0, 7); c.fill();
    c.fillStyle = '#1b1210';
    if (hr === 0) { c.beginPath(); c.arc(0, -43, 8.8, Math.PI * 1.02, Math.PI * 2.05); c.fill(); c.fillRect(-8, -44, 4, 5); }
    else if (hr === 1) { c.beginPath(); c.arc(0, -43, 9, Math.PI, Math.PI * 2.02); c.fill(); c.beginPath(); c.arc(-8, -41, 4.6, 0, 7); c.fill(); }
    else if (hr === 2) { c.beginPath(); c.arc(0, -43, 9, Math.PI, Math.PI * 2.02); c.fill(); rr(c, -10, -44, 5, 22, 3); c.fill(); }
    else { c.fillStyle = shade(cl, .8); c.beginPath(); c.arc(0, -44, 9, Math.PI, Math.PI * 2); c.fill(); c.fillRect(0, -45, 12, 3); }
    // face
    const blink = ((t + (o.seed || 0) * 3) % 3.7) < .12;
    c.fillStyle = '#1b1210';
    if (blink) { c.fillRect(4, -41, 3, 1); } else { c.beginPath(); c.arc(5.5, -41, 1.3, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(80,30,20,.6)'; c.lineWidth = 1; c.beginPath(); c.arc(5, -37.5, 2, .2, 1.4); c.stroke();
    c.restore();
    if (o.cursed) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const a = t * 2 + i * 1.57, r = 14 + Math.sin(t * 3 + i) * 3;
        c.fillStyle = `rgba(150,80,220,${.25 + .15 * Math.sin(t * 5 + i)})`;
        c.beginPath(); c.arc(x + Math.cos(a) * r, y - 25 + Math.sin(a) * r * .6, 3, 0, 7); c.fill();
      }
      c.restore();
    }
  }

  function ghost(c, x, y, lk, t, alpha) {
    const fl = Math.sin(t * 2.4) * 4;
    c.save(); c.globalAlpha = alpha; c.translate(x, y - 10 + fl);
    const g = c.createLinearGradient(0, -40, 0, 8); g.addColorStop(0, 'rgba(230,240,255,.95)'); g.addColorStop(1, 'rgba(180,200,255,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(-11, -28);
    c.quadraticCurveTo(0, -48, 11, -28); c.lineTo(11, 0);
    for (let i = 0; i < 4; i++) c.quadraticCurveTo(8 - i * 5.5, 6 + Math.sin(t * 6 + i) * 3, 5.5 - i * 5.5, 0);
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(40,50,90,.7)'; c.beginPath(); c.arc(-3, -31, 1.8, 0, 7); c.arc(4, -31, 1.8, 0, 7); c.fill();
    c.restore();
  }

  function body(c, x, y, lk, t) {
    const sk = SKIN[(lk && lk[2]) % SKIN.length] || SKIN[1];
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, y + 4, 28, 8, 0, 0, 7); c.fill();
    c.fillStyle = '#f4f1e8'; rr(c, x - 22, y - 8, 40, 14, 7); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.08)'; c.beginPath(); for (let i = -16; i < 16; i += 6) { c.moveTo(x + i, y - 7); c.lineTo(x + i + 2, y + 5); } c.stroke();
    c.fillStyle = sk; c.beginPath(); c.arc(x + 22, y - 2, 7, 0, 7); c.fill();
    c.fillStyle = '#1b1210'; c.beginPath(); c.arc(x + 24, y - 6, 6, Math.PI * 1.1, Math.PI * 2.1); c.fill();
    // small clay lamp
    c.fillStyle = '#8a4b2a'; c.beginPath(); c.ellipse(x - 30, y + 2, 6, 3, 0, 0, 7); c.fill();
    const fl = 1 + Math.sin(t * 13) * .15;
    c.fillStyle = '#ffd27a'; c.beginPath(); c.ellipse(x - 30, y - 4, 2.4 * fl, 5 * fl, 0, 0, 7); c.fill();
  }

  /* Sanni mask, centred at (x,y), size = face height */
  function mask(c, x, y, s, idx, t) {
    const d = R.SANNI[idx % R.SANNI.length];
    const col = d[3], eye = d[4], ex = d[5];
    const k = s / 100; t = t || 0;
    c.save(); c.translate(x, y); c.scale(k, k);
    if (ex === 'hood') { // cobra hood
      c.fillStyle = '#1f4a33';
      for (let i = -3; i <= 3; i++) { c.save(); c.rotate(i * .32); c.beginPath(); c.ellipse(0, -62, 13, 30, 0, 0, 7); c.fill();
        c.fillStyle = '#e8c547'; c.beginPath(); c.arc(0, -78, 4, 0, 7); c.fill(); c.restore(); c.fillStyle = '#1f4a33'; }
    }
    if (ex === 'flames') {
      for (let i = -4; i <= 4; i++) { const h = 30 + Math.sin(t * 8 + i) * 8; c.fillStyle = i % 2 ? '#ffb020' : '#ff5a1f';
        c.beginPath(); c.moveTo(i * 13 - 9, -40); c.quadraticCurveTo(i * 13, -40 - h * 1.6, i * 13 + 9, -40); c.fill(); }
    }
    if (ex === 'crown') {
      c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(-42, -38);
      for (let i = 0; i <= 6; i++) c.lineTo(-42 + i * 14, i % 2 ? -78 : -50);
      c.lineTo(42, -38); c.closePath(); c.fill();
      c.fillStyle = '#d6336c'; c.beginPath(); c.arc(0, -60, 6, 0, 7); c.fill();
    }
    if (ex === 'ears') { c.fillStyle = shade(col, .8); c.beginPath(); c.ellipse(-50, -2, 14, 24, -.3, 0, 7); c.ellipse(50, -2, 14, 24, .3, 0, 7); c.fill(); }
    // face
    const g = c.createRadialGradient(-12, -20, 10, 0, 0, 70); g.addColorStop(0, shade(col, 1.35)); g.addColorStop(1, shade(col, .75));
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 46, 52, 0, 0, 7); c.fill();
    c.strokeStyle = '#1a0f0a'; c.lineWidth = 3; c.stroke();
    // painted pattern
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(0, -24, 22, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(0, -46); c.lineTo(5, -34); c.lineTo(0, -28); c.lineTo(-5, -34); c.closePath(); c.fill();
    c.fillStyle = '#f2c230'; c.beginPath(); c.arc(-30, 14, 6, 0, 7); c.arc(30, 14, 6, 0, 7); c.fill();
    // brows
    c.fillStyle = '#1a0f0a';
    c.beginPath(); c.moveTo(-36, -18); c.quadraticCurveTo(-18, -30, -6, -14); c.lineTo(-10, -12); c.quadraticCurveTo(-20, -22, -34, -14); c.fill();
    c.beginPath(); c.moveTo(36, -18); c.quadraticCurveTo(18, -30, 6, -14); c.lineTo(10, -12); c.quadraticCurveTo(20, -22, 34, -14); c.fill();
    // eyes
    const look = Math.sin(t * 1.3) * 3;
    for (const sx of [-1, 1]) {
      const ex0 = sx * 18;
      if (eye === 'shut') { c.strokeStyle = '#1a0f0a'; c.lineWidth = 4; c.beginPath(); c.arc(ex0, -6, 9, .2, Math.PI - .2); c.stroke(); continue; }
      const r = eye === 'bulge' ? 13 : eye === 'slit' ? 10 : 10;
      c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(ex0, -6, r, eye === 'slit' ? 7 : r, 0, 0, 7); c.fill(); c.strokeStyle = '#1a0f0a'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = eye === 'slit' ? '#e8b923' : '#1a0f0a';
      c.beginPath(); c.arc(ex0 + look, -6, eye === 'bulge' ? 6 : 5, 0, 7); c.fill();
      if (eye === 'slit') { c.fillStyle = '#1a0f0a'; c.fillRect(ex0 + look - 1.2, -12, 2.4, 12); }
    }
    // nose
    c.fillStyle = shade(col, .6); c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(12, 14, 6, 18); c.lineTo(-6, 18); c.quadraticCurveTo(-12, 14, 0, -4); c.fill();
    // mouth
    if (ex === 'sewn') {
      c.strokeStyle = '#1a0f0a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-18, 32); c.lineTo(18, 32); c.stroke();
      c.lineWidth = 2; c.beginPath(); for (let i = -14; i <= 14; i += 7) { c.moveTo(i, 27); c.lineTo(i, 37); } c.stroke();
    } else {
      c.fillStyle = '#5a0f12'; c.beginPath(); c.ellipse(0, 32, 22, 11, 0, 0, Math.PI); c.lineTo(-22, 32); c.fill();
      c.fillStyle = '#fff6dc';
      if (ex === 'fangs') { c.beginPath(); c.moveTo(-16, 32); c.lineTo(-11, 48); c.lineTo(-7, 32); c.moveTo(16, 32); c.lineTo(11, 48); c.lineTo(7, 32); c.fill(); }
      else { for (let i = -18; i < 18; i += 6) c.fillRect(i, 32, 5, 5); }
      if (ex === 'tongue') { c.fillStyle = '#e0445a'; c.beginPath(); c.ellipse(0, 46 + Math.sin(t * 4) * 3, 8, 14, 0, 0, 7); c.fill(); }
    }
    c.restore();
  }
  function maskCanvas(idx, size) {
    const cv = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cv.height = size * d; cv.style.width = cv.style.height = size + 'px';
    const c = cv.getContext('2d'); c.scale(d, d); mask(c, size / 2, size * .56, size * .66, idx, 0);
    return cv;
  }
  function villagerCanvas(lk, size, dead) {
    const cv = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cv.height = size * d; cv.style.width = cv.style.height = size + 'px';
    const c = cv.getContext('2d'); c.scale(d * size / 60, d * size / 60);
    if (dead) ghost(c, 30, 54, lk, 0, .9); else villager(c, 30, 56, lk, { f: 1, t: 0 });
    return cv;
  }

  // ---------------- the village ----------------
  const P = R.P;
  let world = null;
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const PALMS = [[880, 200], [960, 140], [1090, 160], [1160, 260], [930, 330], [1110, 360], [1880, 760], [140, 1360], [1900, 1250]];
  const TREES = [[140, 300, 1], [640, 560, 0], [1350, 520, 1], [600, 830, 2], [880, 1250, 0], [300, 120, 1]];
  const PADDY = { x: 140, y: 1000, w: 520, h: 330 };
  const PATHS = [
    [[1000, 720], [760, 560], [560, 380]], [[1000, 720], [600, 740], [340, 760]], [[1000, 720], [800, 900], [720, 1040]],
    [[1000, 720], [1250, 480], [1480, 360]], [[1000, 720], [1300, 800], [1560, 790]], [[1000, 720], [1010, 470], [1020, 330]],
    [[720, 1040], [560, 1080], [420, 1000]], [[1560, 790], [1700, 1000], [1780, 1100]], [[1480, 360], [1660, 360], [1760, 420]]
  ];
  const fireflies = Array.from({ length: 70 }, () => ({ x: rnd() * R.W, y: rnd() * R.H, p: rnd() * 7, s: .4 + rnd() * .8 }));

  function buildWorld() {
    const cv = document.createElement('canvas'); cv.width = R.W; cv.height = R.H;
    const c = cv.getContext('2d');
    // ground
    const g = c.createLinearGradient(0, 0, R.W, R.H); g.addColorStop(0, '#5f8f3e'); g.addColorStop(1, '#4c7a35');
    c.fillStyle = g; c.fillRect(0, 0, R.W, R.H);
    for (let i = 0; i < 2600; i++) { c.fillStyle = rnd() < .5 ? 'rgba(30,60,20,.18)' : 'rgba(150,190,80,.14)'; c.beginPath(); c.arc(rnd() * R.W, rnd() * R.H, 2 + rnd() * 9, 0, 7); c.fill(); }
    // paths (laterite red earth)
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [wid, col] of [[64, '#9b4f2c'], [52, '#c46a3c'], [10, 'rgba(255,220,180,.12)']])
      for (const p of PATHS) { c.strokeStyle = col; c.lineWidth = wid; c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.quadraticCurveTo(p[1][0], p[1][1], p[2][0], p[2][1]); c.stroke(); }
    // paddy field: water + niyara ridges
    c.fillStyle = '#6f9e4a'; rr(c, PADDY.x - 8, PADDY.y - 8, PADDY.w + 16, PADDY.h + 16, 10); c.fill();
    c.fillStyle = '#7fae55'; c.fillRect(PADDY.x, PADDY.y, PADDY.w, PADDY.h);
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 7;
    for (let x = PADDY.x + 130; x < PADDY.x + PADDY.w; x += 130) { c.beginPath(); c.moveTo(x, PADDY.y); c.lineTo(x, PADDY.y + PADDY.h); c.stroke(); }
    c.beginPath(); c.moveTo(PADDY.x, PADDY.y + 165); c.lineTo(PADDY.x + PADDY.w, PADDY.y + 165); c.stroke();
    // maduwa ground (swept sand) + pattern
    c.fillStyle = '#e8d6a8'; c.beginPath(); c.arc(P.madu.x, P.madu.y, P.madu.r + 24, 0, 7); c.fill();
    c.strokeStyle = '#c9a76a'; c.lineWidth = 3; c.setLineDash([8, 10]); c.beginPath(); c.arc(P.madu.x, P.madu.y, P.madu.r, 0, 7); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(192,57,43,.55)'; c.lineWidth = 2;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(P.madu.x + Math.cos(a) * 30, P.madu.y + Math.sin(a) * 30); c.quadraticCurveTo(P.madu.x + Math.cos(a + .4) * 70, P.madu.y + Math.sin(a + .4) * 70, P.madu.x + Math.cos(a) * 92, P.madu.y + Math.sin(a) * 92); c.stroke(); }
    c.fillStyle = 'rgba(192,57,43,.6)'; c.beginPath(); c.arc(P.madu.x, P.madu.y, 18, 0, 7); c.fill();
    // ambalama floor
    c.fillStyle = '#6e6252'; rr(c, 874, 634, 252, 177, 8); c.fill();
    c.fillStyle = '#a89878'; rr(c, 882, 642, 236, 161, 5); c.fill();
    c.strokeStyle = 'rgba(60,40,20,.25)'; c.lineWidth = 1.5;
    for (let x = 882 + 32; x < 1118; x += 32) { c.beginPath(); c.moveTo(x, 642); c.lineTo(x, 803); c.stroke(); }
    for (let y = 642 + 32; y < 803; y += 32) { c.beginPath(); c.moveTo(882, y); c.lineTo(1118, y); c.stroke(); }
    // well
    c.fillStyle = '#9a9a94'; c.beginPath(); c.arc(P.well.x, P.well.y, 30, 0, 7); c.fill(); c.fillStyle = '#1d3b4a'; c.beginPath(); c.arc(P.well.x, P.well.y, 20, 0, 7); c.fill();
    // pond bank
    c.fillStyle = '#8a7a4a'; c.beginPath(); c.ellipse(P.pond.x, P.pond.y, P.pond.rx + 12, P.pond.ry + 10, 0, 0, 7); c.fill();
    // stupa
    c.fillStyle = '#d8d3c4'; c.beginPath(); c.arc(P.stupa.x, P.stupa.y + 8, 66, 0, 7); c.fill();
    c.fillStyle = '#fbfaf4'; c.beginPath(); c.arc(P.stupa.x, P.stupa.y, 56, 0, 7); c.fill();
    c.fillStyle = '#eceade'; c.beginPath(); c.arc(P.stupa.x + 10, P.stupa.y + 10, 40, 0, 7); c.fill();
    c.fillStyle = '#e9c66a'; c.fillRect(P.stupa.x - 6, P.stupa.y - 6, 12, 12);
    // kema mat (පැදුර)
    c.fillStyle = '#d9b36a'; rr(c, 1505, 735, 110, 70, 6); c.fill();
    c.strokeStyle = '#a9813e'; c.lineWidth = 2; for (let i = 1510; i < 1612; i += 10) { c.beginPath(); c.moveTo(i, 737); c.lineTo(i, 803); c.stroke(); }
    c.strokeStyle = '#c0392b'; c.lineWidth = 4; c.strokeRect(1509, 739, 102, 62);
    // forest edge
    for (let i = 0; i < 260; i++) {
      const side = i % 4; let x, y;
      if (side === 0) { x = rnd() * R.W; y = rnd() * 40; } else if (side === 1) { x = rnd() * R.W; y = R.H - rnd() * 40; } else if (side === 2) { x = rnd() * 40; y = rnd() * R.H; } else { x = R.W - rnd() * 40; y = rnd() * R.H; }
      c.fillStyle = ['#244a22', '#2f5e2a', '#1d3d1c'][i % 3]; c.beginPath(); c.arc(x, y, 30 + rnd() * 30, 0, 7); c.fill();
    }
    world = cv;
  }

  function roofHouse(c, x, y, w, h, roof, wall, t, door) {
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 8, y + h - 6, w, 14);
    c.fillStyle = wall; c.fillRect(x, y + h * .35, w, h * .65);
    c.fillStyle = '#5a3a22'; if (door) c.fillRect(x + w / 2 - 14, y + h - 40, 28, 40);
    c.fillStyle = 'rgba(255,200,110,.9)'; c.fillRect(x + 18, y + h * .5, 22, 18); c.fillRect(x + w - 40, y + h * .5, 22, 18);
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - 14, y + h * .42); c.lineTo(x + w * .2, y - 6); c.lineTo(x + w * .8, y - 6); c.lineTo(x + w + 14, y + h * .42); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2;
    for (let i = 1; i < 6; i++) { const yy = y - 6 + (h * .48) * i / 6; c.beginPath(); c.moveTo(x - 14 + 14 * (1 - i / 6) + w * .2 * (1 - i / 6) * 0, yy); c.lineTo(x + w + 14, yy); c.stroke(); }
  }
  function palm(c, x, y, t, i) {
    c.strokeStyle = '#7a5a3a'; c.lineWidth = 9; c.lineCap = 'round';
    const lean = Math.sin(i) * 14, sway = Math.sin(t * 1.2 + i) * 3;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * .3, y - 50, x + lean + sway, y - 95); c.stroke();
    const tx = x + lean + sway, ty = y - 95;
    for (let k = 0; k < 7; k++) {
      const a = k / 7 * Math.PI * 2 + Math.sin(t * 1.5 + i + k) * .08;
      c.strokeStyle = k % 2 ? '#2f7a32' : '#3c9440'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * 30, ty + Math.sin(a) * 18 - 14, tx + Math.cos(a) * 54, ty + Math.sin(a) * 30 + 6); c.stroke();
    }
    c.fillStyle = '#c9902a'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(tx - 6 + k * 6, ty + 6, 5, 0, 7); c.fill(); }
  }
  function tree(c, x, y, t, kind) {
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 10, y + 6, 46, 14, 0, 0, 7); c.fill();
    c.fillStyle = '#5a3d25'; c.fillRect(x - 7, y - 40, 14, 44);
    const sw = Math.sin(t * .9 + x) * 2;
    const cols = kind === 2 ? ['#4f8f2f', '#5fa43a'] : ['#2f6a2c', '#3f8535', '#4d9a3e'];
    [[0, -70, 46], [-28, -54, 30], [28, -54, 32], [0, -96, 30]].forEach(([dx, dy, r], k) => { c.fillStyle = cols[k % cols.length]; c.beginPath(); c.arc(x + dx + sw, y + dy, r, 0, 7); c.fill(); });
    if (kind === 1) { c.fillStyle = '#9bc23c'; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x - 14 + k * 9 + sw, y - 40 + (k % 2) * 8, 5, 8, 0, 0, 7); c.fill(); } }
  }
  function bodhi(c, t) {
    const { x, y } = P.bodhi;
    c.fillStyle = '#e9e2cf'; c.beginPath(); c.arc(x, y + 10, 52, 0, 7); c.fill(); // pedestal (බෝ මළුව)
    c.fillStyle = '#6b4a2c'; c.fillRect(x - 14, y - 50, 28, 62);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2, r = 70 + (i % 3) * 14, sw = Math.sin(t * .8 + i) * 3;
      c.fillStyle = ['#2d6f2e', '#3b8a37', '#4fa444'][i % 3];
      c.beginPath(); c.arc(x + Math.cos(a) * r * .8 + sw, y - 110 + Math.sin(a) * r * .55, 40, 0, 7); c.fill();
    }
    c.fillStyle = '#5fb84a'; c.beginPath(); c.arc(x, y - 120, 52, 0, 7); c.fill();
    // Buddhist flags on a string
    const F = ['#2a5bd7', '#f4d03f', '#d63031', '#f5f5f5', '#f39c12'];
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 40, y - 40); c.quadraticCurveTo(x + 120, y - 10, x + 200, y - 40); c.stroke();
    for (let i = 0; i < 12; i++) {
      const u = i / 11, fx = x + 40 + u * 160, fy = y - 40 + Math.sin(u * Math.PI) * 26 - 0;
      c.fillStyle = F[i % 5]; c.save(); c.translate(fx, fy); c.rotate(Math.sin(t * 3 + i) * .15);
      c.fillRect(-5, 0, 10, 14); c.restore();
    }
  }
  function maduwaDeco(c, t) {
    const { x, y } = P.madu;
    // gokkola arch (young coconut leaf)
    c.strokeStyle = '#7a5a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 60, y - 120); c.lineTo(x - 60, y - 190); c.moveTo(x + 60, y - 120); c.lineTo(x + 60, y - 190); c.stroke();
    c.strokeStyle = '#efe08a'; c.lineWidth = 10; c.beginPath(); c.arc(x, y - 190, 60, Math.PI, 0); c.stroke();
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + i / 12 * Math.PI, ax = x + Math.cos(a) * 60, ay = y - 190 + Math.sin(a) * 60;
      c.save(); c.translate(ax, ay); c.rotate(a + Math.PI / 2 + Math.sin(t * 2 + i) * .1);
      c.fillStyle = i % 2 ? '#f3e7a0' : '#e6d36f'; c.beginPath(); c.moveTo(-4, 0); c.lineTo(0, 22); c.lineTo(4, 0); c.fill(); c.restore();
    }
    // torches
    for (const [dx, dy] of [[-100, -100], [100, -100], [-100, 100], [100, 100]]) {
      const tx = x + dx, ty = y + dy;
      c.fillStyle = '#4a3020'; c.fillRect(tx - 3, ty - 34, 6, 36);
      const f = 1 + Math.sin(t * 15 + dx) * .15 + Math.sin(t * 23 + dy) * .1;
      c.fillStyle = '#ff7a1a'; c.beginPath(); c.ellipse(tx, ty - 42, 7 * f, 13 * f, 0, 0, 7); c.fill();
      c.fillStyle = '#ffd25a'; c.beginPath(); c.ellipse(tx, ty - 40, 3.5 * f, 7 * f, 0, 0, 7); c.fill();
    }
  }
  function ambalama(c, t, under) {
    // roof drawn above players, translucent if someone is underneath
    c.save(); c.globalAlpha = under ? .45 : 1;
        c.fillStyle = '#a94a2a'; c.beginPath(); c.moveTo(860, 700); c.lineTo(930, 600); c.lineTo(1070, 600); c.lineTo(1140, 700); c.closePath(); c.fill();
    c.fillStyle = '#8c3a20'; c.beginPath(); c.moveTo(860, 700); c.lineTo(1140, 700); c.lineTo(1120, 718); c.lineTo(880, 718); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const yy = 612 + i * 20; c.beginPath(); c.moveTo(930 - (yy - 600) * .7, yy); c.lineTo(1070 + (yy - 600) * .7, yy); c.stroke(); }
    c.restore();
  }
  function posts(c) { c.fillStyle = '#6a4428'; for (const [x, y] of [[905, 650], [1095, 650], [905, 795], [1095, 795]]) { c.fillRect(x - 6, y - 70, 12, 72); } }
  function bell(c, t, ring) {
    const { x, y } = P.bell; const sw = ring ? Math.sin(t * 18) * .4 : Math.sin(t) * .03;
    c.fillStyle = '#5a3a22'; c.fillRect(x - 3, y - 60, 6, 64); c.fillRect(x - 26, y - 64, 52, 6);
    c.save(); c.translate(x, y - 58); c.rotate(sw);
    c.fillStyle = '#c9962c'; c.beginPath(); c.moveTo(-14, 34); c.quadraticCurveTo(-14, 4, 0, 4); c.quadraticCurveTo(14, 4, 14, 34); c.closePath(); c.fill();
    c.fillStyle = '#e8bd52'; c.fillRect(-15, 30, 30, 5); c.restore();
  }
  function kade(c, t) {
    roofHouse(c, 170, 610, 170, 140, '#2f7f86', '#f0e2c0', t, false);
    c.fillStyle = '#e8a317'; c.fillRect(176, 690, 158, 22);
    c.fillStyle = '#5a2a0a'; c.font = '700 15px "Noto Sans Sinhala",sans-serif'; c.textAlign = 'center'; c.fillText('ජයන්ත ස්ටෝර්ස්', 255, 706);
    c.fillStyle = '#4a3020'; c.fillRect(190, 730, 130, 20);
    // hanging bananas and a phone-reload board (modern touch)
    c.fillStyle = '#e9d04a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(200 + i * 6, 722, 3, 9, .3, 0, 7); c.fill(); }
    c.fillStyle = '#d6336c'; c.fillRect(288, 714, 30, 16); c.fillStyle = '#fff'; c.font = '700 9px sans-serif'; c.fillText('RELOAD', 303, 725);
    c.fillStyle = '#fff8'; c.beginPath(); c.arc(255, 760 + Math.sin(t * 2) * 1, 4, 0, 7); c.fill();
  }
  function shrine(c) {
    roofHouse(c, 1660, 140, 190, 150, '#c45a2a', '#fbf8ef', 0, true);
    c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(1755, 128); c.lineTo(1765, 146); c.lineTo(1745, 146); c.fill();
  }
  function lampStand(c, x, y, t, lit) {
    c.fillStyle = '#b08a3a'; c.fillRect(x - 3, y - 30, 6, 30); c.beginPath(); c.ellipse(x, y - 30, 12, 4, 0, 0, 7); c.fill();
    if (lit) for (let i = -1; i <= 1; i++) { const f = 1 + Math.sin(t * 14 + i * 2) * .18; c.fillStyle = '#ffcf5a'; c.beginPath(); c.ellipse(x + i * 8, y - 37, 2.6 * f, 5.5 * f, 0, 0, 7); c.fill(); }
  }
  function hearth(c, t) {
    const x = 1790, y = 1100;
    c.fillStyle = '#7a4a2a'; c.beginPath(); c.arc(x - 12, y, 9, 0, 7); c.arc(x + 12, y, 9, 0, 7); c.arc(x, y - 12, 9, 0, 7); c.fill();
    c.fillStyle = '#ff7a1a'; c.beginPath(); c.ellipse(x, y + 2, 10 + Math.sin(t * 12) * 2, 6, 0, 0, 7); c.fill();
    c.fillStyle = '#c9a06a'; c.beginPath(); c.ellipse(x, y - 12, 20, 12, 0, 0, 7); c.fill(); c.fillStyle = '#f7f3e6'; c.beginPath(); c.ellipse(x, y - 15, 15, 7, 0, 0, 7); c.fill();
  }
  function paddyBlades(c, t, vx0, vy0, vx1, vy1) {
    const { x, y, w, h } = PADDY;
    c.strokeStyle = '#3d8a2a'; c.lineWidth = 2;
    c.beginPath();
    for (let yy = y + 14; yy < y + h; yy += 16) {
      if (yy < vy0 - 20 || yy > vy1 + 20) continue;
      for (let xx = x + 10; xx < x + w; xx += 15) {
        if (xx < vx0 - 20 || xx > vx1 + 20) continue;
        const s = Math.sin(t * 1.6 + xx * .02 + yy * .01) * 3;
        c.moveTo(xx, yy); c.lineTo(xx - 3 + s, yy - 11); c.moveTo(xx, yy); c.lineTo(xx + 3 + s, yy - 10);
      }
    }
    c.stroke();
  }
  function pond(c, t) {
    const p = P.pond;
    const g = c.createRadialGradient(p.x - 40, p.y - 30, 20, p.x, p.y, p.rx); g.addColorStop(0, '#3b8fa0'); g.addColorStop(1, '#1f5f74');
    c.fillStyle = g; c.beginPath(); c.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) { const r = ((t * 18 + i * 40) % 160); c.globalAlpha = 1 - r / 160; c.beginPath(); c.ellipse(p.x - 50 + i * 30, p.y + (i % 2) * 20 - 10, r * .5, r * .25, 0, 0, 7); c.stroke(); }
    c.globalAlpha = 1;
    for (const [lx, ly] of [[1180, 1110], [1320, 1180], [1230, 1200], [1360, 1100]]) {
      c.fillStyle = '#3e8a3a'; c.beginPath(); c.arc(lx, ly, 14, .4, Math.PI * 2); c.lineTo(lx, ly); c.fill();
      c.fillStyle = '#f2a0c0'; c.beginPath(); c.ellipse(lx + 2, ly - 4, 5, 8, Math.sin(t + lx) * .2, 0, 7); c.fill();
    }
  }
  function smoke(c, t, x, y) {
    for (let i = 0; i < 6; i++) {
      const u = ((t * .35 + i / 6) % 1); c.fillStyle = `rgba(220,220,230,${(1 - u) * .25})`;
      c.beginPath(); c.arc(x + Math.sin(u * 6 + i) * 10 * u, y - u * 120, 8 + u * 20, 0, 7); c.fill();
    }
  }

  /* Draw layers. ground: before players; top: after players. */
  function drawGround(c, t, view, task) {
    if (!world) buildWorld();
    c.drawImage(world, 0, 0);
    paddyBlades(c, t, view.x0, view.y0, view.x1, view.y1);
    pond(c, t);
    c.save(); c.translate(P.well.x, P.well.y); c.fillStyle = '#5a3a22'; c.fillRect(-28, -44, 6, 46); c.fillRect(22, -44, 6, 46); c.fillRect(-28, -48, 56, 6);
    c.strokeStyle = '#ccb'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -42); c.lineTo(0, -12 + Math.sin(t * 2) * 3); c.stroke(); c.fillStyle = '#7a8a9a'; c.fillRect(-6, -14 + Math.sin(t * 2) * 3, 12, 10); c.restore();
    // haystack
    c.fillStyle = '#d9b54a'; c.beginPath(); c.ellipse(730, 110, 38, 30, 0, 0, 7); c.fill(); c.fillStyle = '#c9a03a'; c.beginPath(); c.moveTo(730, 60); c.lineTo(760, 100); c.lineTo(700, 100); c.fill();
    task(c);
  }
  function drawTall(c, t, sortedPeople, drawPerson, underAmb) {
    // items that should be depth-sorted with players by their base y
    const items = [];
    for (let i = 0; i < PALMS.length; i++) items.push([PALMS[i][1], () => palm(c, PALMS[i][0], PALMS[i][1], t, i)]);
    for (const [x, y, k] of TREES) items.push([y, () => tree(c, x, y, t, k)]);
    items.push([P.bodhi.y + 12, () => bodhi(c, t)]);
    items.push([P.stupa.y + 30, () => {
      c.fillStyle = '#fbfaf4'; c.beginPath(); c.moveTo(P.stupa.x - 14, P.stupa.y - 50); c.lineTo(P.stupa.x, P.stupa.y - 110); c.lineTo(P.stupa.x + 14, P.stupa.y - 50); c.fill();
      c.fillStyle = '#e9c66a'; c.beginPath(); c.arc(P.stupa.x, P.stupa.y - 112, 5, 0, 7); c.fill();
    }]);
    items.push([290, () => shrine(c)]);
    items.push([750, () => kade(c, t)]);
    items.push([1010, () => { roofHouse(c, 1480, 850, 220, 160, '#b5562e', '#f3ead6', t, true); }]);
    items.push([1270, () => { roofHouse(c, 1620, 1120, 190, 150, '#a64e2a', '#efe3c9', t, true); }]);
    items.push([1101, () => hearth(c, t)]);
    items.push([P.madu.y - 120, () => maduwaDeco(c, t)]);
    items.push([P.bell.y + 4, () => bell(c, t, drawTall.ring)]);
    items.push([650, () => posts(c)]);
    items.push([1670, () => { }]);
    for (const p of sortedPeople) items.push([p.y, () => drawPerson(p)]);
    items.sort((a, b) => a[0] - b[0]);
    for (const it of items) it[1]();
    lampStand(c, 1670, 330, t, drawTall.lampsLit !== false);
    ambalama(c, t, underAmb);
    smoke(c, t, 1790, 1080);
  }
  function drawFireflies(c, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const f of fireflies) {
      const a = .5 + .5 * Math.sin(t * 2 * f.s + f.p);
      const x = f.x + Math.sin(t * .3 * f.s + f.p) * 30, y = f.y + Math.cos(t * .25 * f.s + f.p) * 24;
      c.fillStyle = `rgba(220,255,140,${a * .8})`; c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill();
      c.fillStyle = `rgba(220,255,140,${a * .15})`; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill();
    }
    c.restore();
  }

  window.Art = { CLOTH, SKIN, STYLES, HAIRS, shade, villager, ghost, body, mask, maskCanvas, villagerCanvas, drawGround, drawTall, drawFireflies, lampStand };
})();
