/* Sanni — drawing: villagers, spirits, sanni masks, and a painted village at dusk. */
(function () {
  const R = window.Rules;
  const CLOTH = ['#e8a317', '#14a39a', '#d6336c', '#3c9a3c', '#3949ab', '#c0392b', '#f1efe4', '#7b2d26', '#4aa8e8', '#f08a5d', '#8e44ad', '#2c3e50'];
  const SKIN = ['#e0aa7e', '#c68a5a', '#a86b42', '#7f4f2e'];
  const STYLES = ['සරම', 'සාරිය', 'Jeans'];
  const HAIRS = ['කොට', 'කොණ්ඩය', 'දිග', 'තොප්පිය'];
  const OL = '#24150c';
  const hx = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const shade = (h, k) => { const [r, g, b] = hx(h); const f = v => Math.max(0, Math.min(255, k > 1 ? v + (255 - v) * (k - 1) * .9 : v * k)) | 0; return `rgb(${f(r)},${f(g)},${f(b)})`; };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
  const ol = (c, w) => { c.lineWidth = w || 1.8; c.strokeStyle = OL; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  const fo = (c, col, w) => { c.fillStyle = col; c.fill(); ol(c, w); };
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };

  /* ---------------- painted sprites (img/art) ---------------- */
  const IMG = {};
  const ART_NAMES = ['ground', 'av0', 'av1', 'av2', 'av3', 'av4', 'av5', 'av6', 'av7', 'banana', 'arch', 'tree0', 'tree1', 'bodhi', 'shop', 'hut', 'shrine', 'palm0', 'palm1', 'hay', 'well', 'bell', 'cart', 'lampstand', 'lantern', 'pots', 'hearth', 'torch', 'cow0', 'cow1', 'hen', 'dog', 'house', 'stupa', 'ambalama'];
  for (const n of ART_NAMES) { const im = new Image(); im.decoding = 'async'; im.onload = () => { IMG[n] = im; }; im.src = 'img/art/' + n + (n === 'ground' ? '.jpg' : '.webp'); }
  const has = n => !!IMG[n];
  // draw sprite n with its bottom-centre at (x,y); give either width w or height h in world units
  function spr(c, n, x, y, w, h, flip) {
    const im = IMG[n]; if (!im) return false;
    if (w && !h) h = w * im.height / im.width; else if (h && !w) w = h * im.width / im.height;
    if (flip) { c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(im, -w / 2, -h, w, h); c.restore(); }
    else c.drawImage(im, x - w / 2, y - h, w, h);
    return true;
  }
  function softShadow(c, x, y, rx, ry, a) { c.fillStyle = `rgba(10,8,4,${a || .3})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }

  /* ---------------- villagers ----------------
     lk = [style, cloth, skin, hair, avatar]. avatar 0..7 picks the character from the select screen. */
  const ARCH = [
    { top: 'bare', towel: 1, low: 'sarong', head: 'band', mous: 1, tool: 'hoe' },          // ගොවියා
    { top: 'blouse', low: 'redda', hair: 'bun', fem: 1 },                                   // ගැමි කාන්තාව
    { top: 'white', low: 'white', hair: 'short', shawl: 1, mous: 1, grey: 1 },              // ගම්මුලාදෑනියා
    { top: 'white', low: 'white', hair: 'tuft', beard: 1, grey: 1, bag: 1, mark: 1 },       // වෙද මහත්තයා
    { top: 'bare', apron: 1, low: 'dark', head: 'band', band: '#b8322a', tool: 'hammer', mous: 1 }, // කම්මල්කරුවා
    { top: 'tee', low: 'jeans', hair: 'modern', shoes: 1 },                                  // ගමේ තරුණයා
    { top: 'vest', low: 'sarong', head: 'wrap', tool: 'axe', mous: 1 },                     // දර කපන්නා
    { top: 'banian', low: 'sarong', hair: 'white', beard: 1, stick: 1, old: 1 }             // මහලු ගැමියා
  ];
  function archOf(lk) {
    if (lk.length > 4 && lk[4] != null) return ARCH[(lk[4] | 0) % ARCH.length];
    const st = lk[0] | 0; return st === 1 ? ARCH[1] : st === 2 ? ARCH[5] : ARCH[0];
  }

  function limb(c, x0, y0, len, ang, w, col) {
    const x1 = x0 + Math.sin(ang) * len, y1 = y0 + Math.cos(ang) * len;
    c.lineCap = 'round';
    c.strokeStyle = OL; c.lineWidth = w + 3.2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    return [x1, y1];
  }

  function avIndex(lk) { if (lk.length > 4 && lk[4] != null) return (lk[4] | 0) % 8; const st = lk[0] | 0; return st === 1 ? 1 : st === 2 ? 5 : 0; }
  function villagerSprite(c, x, y, lk, o) {
    const k = avIndex(lk), n = 'av' + k; if (!IMG[n]) return false;
    const t = o.t || 0, mv = o.mv, dn = !!o.dance, ph = mv ? t * 10 : 0;
    const step = mv ? Math.abs(Math.sin(ph)) : 0;
    const bob = dn ? Math.abs(Math.sin(t * 8)) * 9 : mv ? step * 4 : 0;
    const breathe = mv || dn ? 0 : Math.sin(t * 2.2 + (o.seed || 0)) * .012;
    const tilt = dn ? Math.sin(t * 8) * .16 : mv ? Math.sin(ph) * .07 : 0;
    const sq = mv ? 1 - step * .04 : 1;
    const jx = o.cursed ? Math.sin(t * 40) * 1.4 : 0;
    const H = k === 7 ? 76 : 80;
    c.save(); c.globalAlpha = o.alpha == null ? 1 : o.alpha;
    softShadow(c, x, y + 1, 18 - bob * .4, 6, .32);
    const col = CLOTH[(lk[1] | 0) % CLOTH.length];
    c.strokeStyle = col; c.globalAlpha *= .85; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y + 1, 20, 7, 0, 0, 7); c.stroke(); c.globalAlpha = o.alpha == null ? 1 : o.alpha;
    c.translate(x + jx, y - bob); c.rotate(tilt + (o.frozen ? .3 : 0)); c.scale((o.f < 0 ? -1 : 1) * (1 - breathe * .5), sq + breathe);
    if (o.frozen && 'filter' in c) c.filter = 'saturate(.35) brightness(1.15)';
    const im = IMG[n], w = H * im.width / im.height; c.drawImage(im, -w / 2, -H, w, H);
    c.filter = 'none';
    c.restore();
    if (mv && step > .95 && Math.random() < .5) { c.fillStyle = 'rgba(200,170,120,.35)'; c.beginPath(); c.arc(x - (o.f < 0 ? -8 : 8), y, 3 + Math.random() * 3, 0, 7); c.fill(); }
    if (o.frozen) { c.save(); c.globalAlpha = .55; c.strokeStyle = '#bfe6ff'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + t * .3; c.beginPath(); c.moveTo(x, y - 40); c.lineTo(x + Math.cos(a) * 24, y - 40 + Math.sin(a) * 30); c.stroke(); } c.restore(); }
    if (o.cursed) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = t * 2 + i * 1.26, r = 18 + Math.sin(t * 3 + i) * 3; c.fillStyle = `rgba(150,80,220,${.28 + .15 * Math.sin(t * 5 + i)})`; c.beginPath(); c.arc(x + Math.cos(a) * r, y - 38 + Math.sin(a) * r * .6, 3.4, 0, 7); c.fill(); } c.restore(); }
    return true;
  }
  function villager(c, x, y, lk, o) {
    lk = lk || [0, 0, 1, 0];
    if (villagerSprite(c, x, y, lk, o)) return;
    const A = archOf(lk);
    const cl = CLOTH[(lk[1] | 0) % CLOTH.length], sk = SKIN[(lk[2] | 0) % SKIN.length];
    const t = o.t || 0, mv = o.mv, dn = !!o.dance, ph = mv ? t * 10 : 0;
    const sw = mv ? Math.sin(ph) : dn ? Math.sin(t * 8) * .7 : 0;
    const bob = dn ? Math.abs(Math.sin(t * 8)) * 7 : mv ? Math.abs(Math.cos(ph)) * 2.6 : Math.sin(t * 2 + (o.seed || 0)) * .7;
    const jx = o.cursed ? Math.sin(t * 40) * 1.4 : 0;
    c.save(); c.globalAlpha = o.alpha == null ? 1 : o.alpha;
    // soft ground shadow
    c.fillStyle = 'rgba(10,8,4,.32)'; c.beginPath(); c.ellipse(x, y + 1, 17 - bob * .4, 5.5, 0, 0, 7); c.fill();
    c.translate(x + jx, y - bob); c.scale(o.f < 0 ? -1 : 1, 1);
    if (dn) c.rotate(Math.sin(t * 4) * .12);
    if (o.frozen) c.rotate(.3);
    if (A.old) c.rotate(.06);

    const white = '#f3efe2', whiteS = '#d8d1bd';
    const lowCol = A.low === 'white' ? white : A.low === 'jeans' ? '#35507e' : A.low === 'dark' ? '#3b3a46' : A.low === 'redda' ? shade(cl, .62) : shade(cl, .6);
    const legCol = A.low === 'jeans' ? '#35507e' : sk;
    const hip = -25;
    // tool carried on the back
    if (A.tool === 'hoe' || A.tool === 'axe') {
      c.save(); c.translate(-2, -46); c.rotate(-.55 + sw * .05);
      c.fillStyle = '#7a5230'; rr(c, -2.2, -6, 4.4, 40, 2); c.fill(); ol(c, 1.4);
      if (A.tool === 'hoe') { c.beginPath(); c.moveTo(-2, -6); c.lineTo(-13, -4); c.lineTo(-13, 6); c.lineTo(-2, 2); c.closePath(); fo(c, '#9aa3a8', 1.4); }
      else { c.beginPath(); c.moveTo(2, -4); c.quadraticCurveTo(14, -10, 14, 2); c.lineTo(2, 4); c.closePath(); fo(c, '#aab2b6', 1.4); }
      c.restore();
    }
    // legs
    const legA = sw * .5;
    const skirt = A.low === 'sarong' || A.low === 'redda' || A.low === 'white' || A.low === 'dark';
    const bl = limb(c, -2, hip, 23, -legA, 6.4, skirt ? sk : legCol);
    const fl = limb(c, 3, hip, 23, legA, 6.4, skirt ? sk : legCol);
    const foot = (p, col) => { c.beginPath(); c.ellipse(p[0] + 2.5, p[1] + .5, 5, 2.8, 0, 0, 7); fo(c, col, 1.4); };
    const fc = A.shoes ? '#f2f2f2' : shade(sk, .8);
    foot(bl, fc); foot(fl, fc);
    // back arm
    const shY = -46, armL = 19;
    const baA = dn ? Math.PI - .5 + Math.sin(t * 8) * .3 : A.stick ? .15 : sw * .6;
    const backSleeve = A.top === 'tee' || A.top === 'white' || A.top === 'blouse';
    limb(c, -6, shY, armL, baA, 5.6, backSleeve && !dn ? shade(A.top === 'white' ? white : cl, .8) : shade(sk, .88));
    // lower garment
    if (skirt) {
      const hem = 4 + (A.fem ? 1 : 0), s2 = sw * 2.4;
      c.beginPath(); c.moveTo(-10, hip - 3); c.lineTo(10, hip - 3); c.lineTo(11.5 + s2, -hem); c.quadraticCurveTo(0, -hem + 2, -11.5 + s2, -hem); c.closePath();
      const g = c.createLinearGradient(-11, 0, 11, 0); g.addColorStop(0, shade(lowCol === white ? whiteS : lowCol, .85)); g.addColorStop(.55, lowCol); g.addColorStop(1, shade(lowCol === white ? whiteS : lowCol, .78));
      fo(c, g, 1.8);
      c.save(); c.clip();
      if (A.low === 'sarong') { c.strokeStyle = shade(lowCol, 1.35); c.globalAlpha = .55; c.lineWidth = 1.3; c.beginPath(); for (let i = -10; i <= 12; i += 4) { c.moveTo(i, hip - 3); c.lineTo(i + s2 * .6, 0); } for (let j = hip + 2; j < 0; j += 6) { c.moveTo(-12, j); c.lineTo(13, j); } c.stroke(); }
      if (A.low === 'redda') { c.fillStyle = shade(cl, 1.4); c.globalAlpha = .7; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-7 + (i % 3) * 7 + s2 * .5, hip + 6 + (i >> 1) * 6, 1.6, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = shade(cl, 1.25); c.fillRect(-13, -hem - 3, 26, 2.2); }
      if (A.low === 'white') { c.strokeStyle = 'rgba(160,150,120,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(3, hip); c.lineTo(5 + s2, -hem); c.stroke(); }
      c.restore();
    } else {
      c.beginPath(); c.moveTo(-9, hip - 3); c.lineTo(9, hip - 3); c.lineTo(9, hip + 4); c.lineTo(-9, hip + 4); c.closePath(); fo(c, lowCol, 1.6);
      c.strokeStyle = '#c9a24a'; c.lineWidth = 1; c.beginPath(); c.moveTo(-9, hip - 1); c.lineTo(9, hip - 1); c.stroke();
    }
    // torso
    const tw = A.old ? 9 : 10.5;
    c.beginPath(); c.moveTo(-tw, -48); c.quadraticCurveTo(0, -51, tw, -48); c.lineTo(tw - 1.5, hip - 2); c.quadraticCurveTo(0, hip, -tw + 1.5, hip - 2); c.closePath();
    let topCol = A.top === 'bare' ? sk : A.top === 'white' ? white : A.top === 'vest' ? '#e9e4d4' : A.top === 'banian' ? '#ede9dc' : cl;
    const tg = c.createLinearGradient(-tw, -50, tw, hip); tg.addColorStop(0, shade(topCol, 1.15)); tg.addColorStop(.6, topCol); tg.addColorStop(1, shade(topCol, .75));
    fo(c, tg, 1.8);
    c.save(); c.clip();
    if (A.top === 'bare') { c.strokeStyle = shade(sk, .72); c.lineWidth = 1.2; c.beginPath(); c.arc(-2, -41, 4, .3, 2.2); c.arc(5, -41, 4, .9, 2.8); c.stroke(); }
    if (A.top === 'tee') { c.fillStyle = shade(cl, 1.5); c.fillRect(-12, -38, 24, 3); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(3, -42, 2.4, 0, 7); c.fill(); }
    if (A.top === 'blouse') { c.fillStyle = shade(cl, 1.3); c.fillRect(-12, hip - 5, 24, 3); c.beginPath(); c.moveTo(-4, -49); c.lineTo(1, -43); c.lineTo(6, -49); c.fillStyle = sk; c.fill(); }
    if (A.top === 'white') { c.strokeStyle = 'rgba(140,130,100,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(1, -48); c.lineTo(1, hip); c.stroke(); c.fillStyle = 'rgba(140,130,100,.6)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(2.6, -44 + i * 6, .9, 0, 7); c.fill(); } }
    if (A.top === 'vest' || A.top === 'banian') { c.fillStyle = sk; c.beginPath(); c.ellipse(1, -50, 6, 4, 0, 0, 7); c.fill(); c.fillStyle = shade(sk, 1.05); c.fillRect(-tw - 2, -50, 4, 10); }
    c.restore();
    if (A.apron) { c.beginPath(); c.moveTo(-8, -42); c.lineTo(9, -42); c.lineTo(11, -10); c.lineTo(-10, -10); c.closePath(); fo(c, '#6b4126', 1.6); c.strokeStyle = '#3d2414'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, -42); c.lineTo(-4, -50); c.moveTo(7, -42); c.lineTo(5, -50); c.stroke(); }
    if (A.towel) { c.beginPath(); c.moveTo(-11, -49); c.lineTo(-5, -50); c.lineTo(12, -30); c.lineTo(8, -27); c.closePath(); fo(c, '#f4efe2', 1.5); c.strokeStyle = '#c0392b'; c.lineWidth = 1; c.beginPath(); c.moveTo(9, -31); c.lineTo(11, -29); c.stroke(); }
    if (A.shawl) { c.beginPath(); c.moveTo(-11, -49); c.quadraticCurveTo(0, -44, 11, -49); c.lineTo(11, -38); c.quadraticCurveTo(0, -34, -11, -38); c.closePath(); fo(c, shade(cl, .95), 1.5); c.strokeStyle = '#e9c35a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-10, -40); c.quadraticCurveTo(0, -36, 10, -40); c.stroke(); }
    if (A.bag) { c.strokeStyle = '#6b4a2a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-8, -48); c.lineTo(8, -26); c.stroke(); rr(c, 3, -28, 11, 9, 2); fo(c, shade(cl, .9), 1.4); c.fillStyle = '#5fae4a'; c.beginPath(); c.ellipse(8, -29, 3, 1.6, -.4, 0, 7); c.fill(); }
    // head
    const hy = -60, hr = 12.2;
    c.fillStyle = shade(sk, .9); c.fillRect(-3, -53, 7, 5); // neck
    c.beginPath(); c.arc(1, hy, hr, 0, 7); const hg = c.createRadialGradient(4, hy - 4, 2, 1, hy, hr + 2); hg.addColorStop(0, shade(sk, 1.12)); hg.addColorStop(1, shade(sk, .86)); fo(c, hg, 1.9);
    c.beginPath(); c.ellipse(-8, hy + 1, 2.6, 3.4, 0, 0, 7); fo(c, shade(sk, .9), 1.3); // ear
    if (A.fem) { c.fillStyle = '#f2c230'; c.beginPath(); c.arc(-8, hy + 5.5, 1.5, 0, 7); c.fill(); }
    const hairC = A.grey ? '#8e8a86' : A.hair === 'white' ? '#e9e6e0' : '#1a110c';
    c.fillStyle = hairC;
    const H = A.head || A.hair;
    if (H === 'bun') {
      c.beginPath(); c.arc(1, hy - 2, hr + .6, Math.PI * .95, Math.PI * 2.08); c.closePath(); fo(c, hairC, 1.7);
      c.beginPath(); c.arc(-10, hy - 4, 5.6, 0, 7); fo(c, hairC, 1.6);
      c.fillStyle = '#e9e0c0'; c.beginPath(); c.arc(-12, hy - 8, 1.7, 0, 7); c.fill();
    } else if (H === 'short' || H === 'modern') {
      c.beginPath(); c.arc(1, hy - 1.5, hr + .5, Math.PI * 1.02, Math.PI * 2.02); c.lineTo(-7, hy + 1); c.closePath(); fo(c, hairC, 1.7);
      if (H === 'modern') { c.beginPath(); c.moveTo(-6, hy - 11); c.quadraticCurveTo(6, hy - 20, 14, hy - 9); c.quadraticCurveTo(6, hy - 13, -6, hy - 11); fo(c, '#2a1b12', 1.4); }
      if (A.grey) { c.fillStyle = '#c9c4bc'; c.fillRect(-9, hy - 3, 4, 5); }
    } else if (H === 'tuft') {
      c.beginPath(); c.arc(1, hy, hr + .3, Math.PI * .92, Math.PI * 1.18); c.lineTo(-5, hy - 4); c.closePath(); fo(c, hairC, 1.4);
      c.beginPath(); c.arc(-4, hy - 12, 3.6, 0, 7); fo(c, hairC, 1.4);
    } else if (H === 'white') {
      c.beginPath(); c.arc(1, hy, hr + .4, Math.PI * .9, Math.PI * 1.35); c.lineTo(-4, hy - 3); c.closePath(); fo(c, hairC, 1.4);
      c.fillStyle = 'rgba(0,0,0,.08)'; c.beginPath(); c.arc(4, hy - 7, 7, Math.PI, 0); c.fill();
    } else if (H === 'band' || H === 'wrap') {
      c.beginPath(); c.arc(1, hy - 1.5, hr + .5, Math.PI * 1.02, Math.PI * 2.02); c.closePath(); fo(c, '#1a110c', 1.7);
      const bc = A.band || (H === 'wrap' ? shade(cl, 1.1) : '#f4efe2');
      c.beginPath(); c.moveTo(-11.5, hy - 5); c.quadraticCurveTo(1, hy - 10, 13.5, hy - 5); c.lineTo(13.2, hy - 1); c.quadraticCurveTo(1, hy - 6, -11.5, hy - 1); c.closePath(); fo(c, bc, 1.5);
      c.beginPath(); c.moveTo(-11, hy - 3); c.quadraticCurveTo(-17, hy - 1, -16, hy + 5 + Math.sin(t * 3) * 1.5); c.lineTo(-12, hy + 1); fo(c, bc, 1.3);
      if (H === 'wrap') { c.beginPath(); c.arc(1, hy - 9, 8, Math.PI, 0); fo(c, bc, 1.5); }
    }
    // face (3/4 view, looking right)
    const blink = ((t + (o.seed || 0) * 3) % 3.9) < .12;
    c.fillStyle = OL;
    if (blink) { c.fillRect(4, hy - 1, 4, 1.3); c.fillRect(-2, hy - 1, 3, 1.2); }
    else {
      c.fillStyle = '#fbf6ea'; c.beginPath(); c.ellipse(6.3, hy - .8, 2.4, 2.9, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(-.6, hy - .8, 2, 2.6, 0, 0, 7); c.fill();
      c.fillStyle = '#20120a'; c.beginPath(); c.arc(7, hy - .5, 1.6, 0, 7); c.fill(); c.beginPath(); c.arc(0, hy - .5, 1.35, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.fillRect(7.3, hy - 1.6, .9, .9);
    }
    c.strokeStyle = A.grey || A.hair === 'white' ? '#cfc8bd' : OL; c.lineWidth = 1.5; c.beginPath(); c.moveTo(4, hy - 5); c.quadraticCurveTo(6.5, hy - 6.5, 9.5, hy - 5); c.moveTo(-2.5, hy - 5); c.lineTo(1, hy - 5.8); c.stroke();
    c.fillStyle = shade(sk, .75); c.beginPath(); c.moveTo(11, hy + 1); c.quadraticCurveTo(14.5, hy + 4, 11, hy + 5); c.fill();
    c.fillStyle = 'rgba(220,90,70,.22)'; c.beginPath(); c.arc(8, hy + 4.5, 2.6, 0, 7); c.fill();
    if (A.fem) { c.fillStyle = '#c0392b'; c.beginPath(); c.arc(3, hy - 7, 1.1, 0, 7); c.fill(); }
    if (A.mark) { c.strokeStyle = '#f2d9a0'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(0, hy - 6.5 - i * 1.6); c.lineTo(9, hy - 6.5 - i * 1.6); } c.stroke(); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(4.5, hy - 8, .9, 0, 7); c.fill(); }
    if (A.beard) { c.beginPath(); c.moveTo(-3, hy + 3); c.quadraticCurveTo(0, hy + 14, 9, hy + 12); c.quadraticCurveTo(13, hy + 9, 12, hy + 5); c.quadraticCurveTo(6, hy + 8, -3, hy + 3); fo(c, A.hair === 'white' || A.grey ? '#e2ddd3' : '#2a1b12', 1.4); }
    if (A.mous) { c.fillStyle = A.grey ? '#b9b3a8' : '#20140c'; c.beginPath(); c.moveTo(4, hy + 6); c.quadraticCurveTo(9, hy + 4, 12.5, hy + 6.5); c.quadraticCurveTo(9, hy + 6, 4, hy + 7.2); c.fill(); }
    else if (!A.beard) { c.strokeStyle = 'rgba(70,25,15,.75)'; c.lineWidth = 1.2; c.beginPath(); c.arc(8.5, hy + 5, 2.4, .3, 1.6); c.stroke(); }
    // front arm + hand items
    const faA = dn ? Math.PI + .5 - Math.sin(t * 8) * .3 : A.stick ? -.25 - sw * .2 : -sw * .6;
    const frontSleeve = backSleeve && !dn;
    if (frontSleeve) { const [sx2, sy2] = limb(c, 8.5, shY, 8, faA, 7, A.top === 'white' ? white : cl); limb(c, sx2, sy2, armL - 8, faA, 5.4, sk); }
    else limb(c, 8.5, shY, armL, faA, 5.6, sk);
    const hxp = 8.5 + Math.sin(faA) * armL, hyp = shY + Math.cos(faA) * armL;
    c.beginPath(); c.arc(hxp, hyp, 3, 0, 7); fo(c, sk, 1.3);
    if (A.tool === 'hammer' && !dn) { c.save(); c.translate(hxp, hyp); c.rotate(-.3 + faA); c.fillStyle = '#7a5230'; rr(c, -1.6, -2, 3.2, 14, 1); c.fill(); ol(c, 1.2); rr(c, -5, 10, 10, 6, 1.5); fo(c, '#6d7378', 1.3); c.restore(); }
    if (A.stick && !dn) { c.strokeStyle = OL; c.lineWidth = 4.6; c.beginPath(); c.moveTo(hxp + 1, hyp - 4); c.lineTo(hxp + 5, 1); c.stroke(); c.strokeStyle = '#8a5d35'; c.lineWidth = 2.6; c.stroke(); }
    c.restore();
    if (o.frozen) {
      c.save(); c.globalAlpha = .55; c.strokeStyle = '#bfe6ff'; c.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + t * .3; c.beginPath(); c.moveTo(x, y - 34); c.lineTo(x + Math.cos(a) * 22, y - 34 + Math.sin(a) * 26); c.stroke(); }
      c.restore();
    }
    if (o.cursed) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const a = t * 2 + i * 1.26, r = 16 + Math.sin(t * 3 + i) * 3;
        c.fillStyle = `rgba(150,80,220,${.28 + .15 * Math.sin(t * 5 + i)})`;
        c.beginPath(); c.arc(x + Math.cos(a) * r, y - 32 + Math.sin(a) * r * .6, 3.2, 0, 7); c.fill();
      }
      c.restore();
    }
  }

  function ghost(c, x, y, lk, t, alpha) {
    const fl = Math.sin(t * 2.4) * 4;
    c.save(); c.globalAlpha = alpha; c.translate(x, y - 12 + fl);
    const g = c.createLinearGradient(0, -56, 0, 8); g.addColorStop(0, 'rgba(230,240,255,.95)'); g.addColorStop(1, 'rgba(180,200,255,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(-14, -36);
    c.quadraticCurveTo(0, -62, 14, -36); c.lineTo(14, 0);
    for (let i = 0; i < 4; i++) c.quadraticCurveTo(10 - i * 7, 7 + Math.sin(t * 6 + i) * 3, 7 - i * 7, 0);
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(40,50,90,.7)'; c.beginPath(); c.arc(-4, -40, 2.2, 0, 7); c.arc(5, -40, 2.2, 0, 7); c.fill();
    c.restore();
  }

  function body(c, x, y, lk, t) {
    const sk = SKIN[((lk && lk[2]) | 0) % SKIN.length];
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, y + 4, 34, 9, 0, 0, 7); c.fill();
    rr(c, x - 26, y - 10, 46, 17, 8); fo(c, '#f4f1e8', 1.8);
    c.strokeStyle = 'rgba(0,0,0,.1)'; c.lineWidth = 1; c.beginPath(); for (let i = -20; i < 18; i += 6) { c.moveTo(x + i, y - 9); c.lineTo(x + i + 2, y + 6); } c.stroke();
    c.beginPath(); c.arc(x + 25, y - 2, 8.5, 0, 7); fo(c, sk, 1.6);
    c.fillStyle = '#1b1210'; c.beginPath(); c.arc(x + 27, y - 6, 7, Math.PI * 1.1, Math.PI * 2.1); c.fill();
    c.beginPath(); c.ellipse(x - 36, y + 2, 7, 3.4, 0, 0, 7); fo(c, '#8a4b2a', 1.2);
    const fl = 1 + Math.sin(t * 13) * .15;
    c.fillStyle = '#ffd27a'; c.beginPath(); c.ellipse(x - 36, y - 5, 2.6 * fl, 5.6 * fl, 0, 0, 7); c.fill();
  }

  /* Sanni mask, centred at (x,y), size = face height */
  function mask(c, x, y, s, idx, t) {
    const d = R.SANNI[idx % R.SANNI.length];
    const col = d[3], eye = d[4], ex = d[5];
    const k = s / 100; t = t || 0;
    c.save(); c.translate(x, y); c.scale(k, k);
    if (ex === 'hood') {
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
    const g = c.createRadialGradient(-12, -20, 10, 0, 0, 70); g.addColorStop(0, shade(col, 1.35)); g.addColorStop(1, shade(col, .75));
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 46, 52, 0, 0, 7); c.fill();
    c.strokeStyle = '#1a0f0a'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(0, -24, 22, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(0, -46); c.lineTo(5, -34); c.lineTo(0, -28); c.lineTo(-5, -34); c.closePath(); c.fill();
    c.fillStyle = '#f2c230'; c.beginPath(); c.arc(-30, 14, 6, 0, 7); c.arc(30, 14, 6, 0, 7); c.fill();
    c.fillStyle = '#1a0f0a';
    c.beginPath(); c.moveTo(-36, -18); c.quadraticCurveTo(-18, -30, -6, -14); c.lineTo(-10, -12); c.quadraticCurveTo(-20, -22, -34, -14); c.fill();
    c.beginPath(); c.moveTo(36, -18); c.quadraticCurveTo(18, -30, 6, -14); c.lineTo(10, -12); c.quadraticCurveTo(20, -22, 34, -14); c.fill();
    const look = Math.sin(t * 1.3) * 3;
    for (const sx of [-1, 1]) {
      const ex0 = sx * 18;
      if (eye === 'shut') { c.strokeStyle = '#1a0f0a'; c.lineWidth = 4; c.beginPath(); c.arc(ex0, -6, 9, .2, Math.PI - .2); c.stroke(); continue; }
      const r = eye === 'bulge' ? 13 : 10;
      c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(ex0, -6, r, eye === 'slit' ? 7 : r, 0, 0, 7); c.fill(); c.strokeStyle = '#1a0f0a'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = eye === 'slit' ? '#e8b923' : '#1a0f0a';
      c.beginPath(); c.arc(ex0 + look, -6, eye === 'bulge' ? 6 : 5, 0, 7); c.fill();
      if (eye === 'slit') { c.fillStyle = '#1a0f0a'; c.fillRect(ex0 + look - 1.2, -12, 2.4, 12); }
    }
    c.fillStyle = shade(col, .6); c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(12, 14, 6, 18); c.lineTo(-6, 18); c.quadraticCurveTo(-12, 14, 0, -4); c.fill();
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
    const cv = mk(1, 1), d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cv.height = size * d; cv.style.width = cv.style.height = size + 'px';
    const c = cv.getContext('2d'); c.scale(d, d); mask(c, size / 2, size * .56, size * .66, idx, 0);
    return cv;
  }
  function villagerCanvas(lk, size, dead) {
    const cv = mk(1, 1), d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cv.height = size * d; cv.style.width = cv.style.height = size + 'px';
    const c = cv.getContext('2d'); c.scale(d * size / 84, d * size / 84);
    if (dead) ghost(c, 42, 78, lk, 0, .9); else villager(c, 42, 80, lk, { f: 1, t: 0 });
    return cv;
  }

  /* ---------------- the village ---------------- */
  const P = R.P;
  let world = null;
  const rnd = seeded(7);
  const PALMS = [[880, 200], [960, 140], [1090, 160], [1160, 260], [930, 330], [1110, 360], [1880, 760], [140, 1360], [1900, 1250]];
  const TREES = [[140, 300, 1], [640, 560, 0], [1350, 520, 1], [600, 830, 2], [880, 1250, 0], [300, 120, 1]];
  const BANANA = [[1745, 905], [1445, 1290], [380, 615], [1885, 1105], [120, 820], [1300, 640]];
  const PADDY = { x: 140, y: 1000, w: 520, h: 330 };
  const PATHS = [
    [[1000, 720], [760, 560], [560, 380]], [[1000, 720], [600, 740], [340, 760]], [[1000, 720], [800, 900], [720, 1040]],
    [[1000, 720], [1250, 480], [1480, 360]], [[1000, 720], [1300, 800], [1560, 790]], [[1000, 720], [1010, 470], [1020, 330]],
    [[720, 1040], [560, 1080], [420, 1000]], [[1560, 790], [1700, 1000], [1780, 1100]], [[1480, 360], [1660, 360], [1760, 420]]
  ];
  const HOUSES = [
    { x: 1480, y: 850, w: 220, h: 160, roof: 'tile', wall: '#f1e6cc', yard: 1 },
    { x: 1620, y: 1120, w: 190, h: 150, roof: 'thatch', wall: '#d9b98a', yard: 1 }
  ];
  const fireflies = Array.from({ length: 70 }, () => ({ x: rnd() * R.W, y: rnd() * R.H, p: rnd() * 7, s: .4 + rnd() * .8 }));
  const qpt = (p, u) => { const a = 1 - u; return [a * a * p[0][0] + 2 * a * u * p[1][0] + u * u * p[2][0], a * a * p[0][1] + 2 * a * u * p[1][1] + u * u * p[2][1]]; };

  function tuft(c, x, y, s, col) {
    c.strokeStyle = col; c.lineWidth = 1.6 * s; c.lineCap = 'round'; c.beginPath();
    for (let k = -2; k <= 2; k++) { c.moveTo(x + k * 1.6 * s, y); c.quadraticCurveTo(x + k * 2.4 * s, y - 5 * s, x + k * 3.4 * s + (rnd() - .5) * 2, y - (7 + rnd() * 5) * s); }
    c.stroke();
  }
  function blob(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }

  function buildWorld() {
    const cv = mk(R.W, R.H), c = cv.getContext('2d');
    // base: deep dusk greens with soft painterly patches
    const g = c.createLinearGradient(0, 0, R.W, R.H); g.addColorStop(0, '#4f7d36'); g.addColorStop(.5, '#457332'); g.addColorStop(1, '#3a652c');
    c.fillStyle = g; c.fillRect(0, 0, R.W, R.H);
    const pal = ['rgba(120,160,70,.09)', 'rgba(40,80,40,.12)', 'rgba(160,170,80,.07)', 'rgba(30,70,60,.10)', 'rgba(90,130,50,.10)'];
    for (let i = 0; i < 420; i++) blob(c, rnd() * R.W, rnd() * R.H, 40 + rnd() * 130, pal[i % pal.length]);
    for (let i = 0; i < 3200; i++) blob(c, rnd() * R.W, rnd() * R.H, 2 + rnd() * 7, rnd() < .5 ? 'rgba(25,55,20,.16)' : 'rgba(170,200,90,.10)');
    // swept yards (මිදුල) — pale sand with broom strokes
    const yard = (x, y, rx, ry) => {
      c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.clip();
      const yg = c.createRadialGradient(x, y, 10, x, y, Math.max(rx, ry)); yg.addColorStop(0, '#d9bf8a'); yg.addColorStop(.75, '#c8a874'); yg.addColorStop(1, 'rgba(160,130,80,.0)');
      c.fillStyle = yg; c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
      c.strokeStyle = 'rgba(120,90,50,.18)'; c.lineWidth = 1.2;
      for (let i = 0; i < 70; i++) { const a = rnd() * 7, r0 = rnd() * rx; const cx2 = x + Math.cos(a) * r0, cy2 = y + Math.sin(a) * r0 * ry / rx; c.beginPath(); c.arc(cx2, cy2, 14 + rnd() * 18, a, a + .9); c.stroke(); }
      c.restore();
    };
    yard(1590, 1050, 170, 70); yard(1715, 1300, 150, 50); yard(255, 790, 140, 55); yard(1755, 300, 150, 55); yard(1000, 720, 175, 125);
    // laterite paths with dark edges, texture and grass fringe
    c.lineCap = 'round'; c.lineJoin = 'round';
    const stroke = (wid, col) => { for (const p of PATHS) { c.strokeStyle = col; c.lineWidth = wid; c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.quadraticCurveTo(p[1][0], p[1][1], p[2][0], p[2][1]); c.stroke(); } };
    stroke(74, 'rgba(60,40,20,.35)'); stroke(62, '#8c4626'); stroke(52, '#b45f35'); stroke(36, '#c2703f');
    for (const p of PATHS) for (let u = 0; u <= 1; u += .012) {
      const [px, py] = qpt(p, u);
      for (let k = 0; k < 3; k++) { const ox = (rnd() - .5) * 48, oy = (rnd() - .5) * 48; blob(c, px + ox, py + oy, 1.5 + rnd() * 3.5, rnd() < .5 ? 'rgba(90,40,20,.35)' : 'rgba(240,170,110,.28)'); }
      if (rnd() < .35) { const a = rnd() * 7; tuft(c, px + Math.cos(a) * 30, py + Math.sin(a) * 30 + 4, .8 + rnd() * .4, rnd() < .5 ? '#5d8f3f' : '#3f6f2e'); }
    }
    // paddy field: flooded plots with ridges (නියර)
    c.fillStyle = '#5c8a3c'; rr(c, PADDY.x - 10, PADDY.y - 10, PADDY.w + 20, PADDY.h + 20, 12); c.fill();
    const cols = 4, rows = 2, pw = PADDY.w / cols, ph = PADDY.h / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const x = PADDY.x + i * pw + 5, y = PADDY.y + j * ph + 5, w = pw - 10, h = ph - 10;
      const wg = c.createLinearGradient(x, y, x + w, y + h); wg.addColorStop(0, '#5f8f6a'); wg.addColorStop(1, '#4a7a5a');
      c.fillStyle = wg; rr(c, x, y, w, h, 6); c.fill();
      c.fillStyle = 'rgba(200,230,255,.10)'; c.beginPath(); c.ellipse(x + w * .3, y + h * .3, w * .25, h * .12, -.3, 0, 7); c.fill();
    }
    c.strokeStyle = '#7a5a32'; c.lineWidth = 10;
    for (let i = 1; i < cols; i++) { c.beginPath(); c.moveTo(PADDY.x + i * pw, PADDY.y); c.lineTo(PADDY.x + i * pw, PADDY.y + PADDY.h); c.stroke(); }
    c.beginPath(); c.moveTo(PADDY.x, PADDY.y + ph); c.lineTo(PADDY.x + PADDY.w, PADDY.y + ph); c.stroke();
    c.strokeStyle = '#6d9b45'; c.lineWidth = 4;
    for (let i = 1; i < cols; i++) { c.beginPath(); c.moveTo(PADDY.x + i * pw, PADDY.y); c.lineTo(PADDY.x + i * pw, PADDY.y + PADDY.h); c.stroke(); }
    c.beginPath(); c.moveTo(PADDY.x, PADDY.y + ph); c.lineTo(PADDY.x + PADDY.w, PADDY.y + ph); c.stroke();
    // maduwa ground: swept sand, painted ring and kolam
    const mg = c.createRadialGradient(P.madu.x, P.madu.y, 20, P.madu.x, P.madu.y, P.madu.r + 34); mg.addColorStop(0, '#f1dfb2'); mg.addColorStop(.8, '#e0c58c'); mg.addColorStop(1, 'rgba(200,170,110,0)');
    c.fillStyle = mg; c.beginPath(); c.arc(P.madu.x, P.madu.y, P.madu.r + 34, 0, 7); c.fill();
    c.strokeStyle = 'rgba(150,110,60,.25)'; c.lineWidth = 1.2; for (let i = 0; i < 60; i++) { const a = rnd() * 7, r0 = rnd() * P.madu.r; c.beginPath(); c.arc(P.madu.x + Math.cos(a) * r0, P.madu.y + Math.sin(a) * r0, 12 + rnd() * 14, a, a + 1); c.stroke(); }
    c.strokeStyle = '#b8894a'; c.lineWidth = 3; c.setLineDash([9, 9]); c.beginPath(); c.arc(P.madu.x, P.madu.y, P.madu.r, 0, 7); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(180,50,40,.7)'; c.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(P.madu.x + Math.cos(a) * 26, P.madu.y + Math.sin(a) * 26); c.quadraticCurveTo(P.madu.x + Math.cos(a + .45) * 68, P.madu.y + Math.sin(a + .45) * 68, P.madu.x + Math.cos(a) * 88, P.madu.y + Math.sin(a) * 88); c.stroke(); }
    c.fillStyle = 'rgba(255,250,235,.8)'; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; blob(c, P.madu.x + Math.cos(a) * 60, P.madu.y + Math.sin(a) * 60, 2.4, 'rgba(255,250,235,.8)'); }
    blob(c, P.madu.x, P.madu.y, 18, 'rgba(180,50,40,.7)'); blob(c, P.madu.x, P.madu.y, 8, '#f2c230');
    // ambalama stone floor
    c.fillStyle = '#5e5448'; rr(c, 872, 632, 256, 181, 9); c.fill();
    for (let x = 882; x < 1118; x += 30) for (let y = 642; y < 803; y += 30) {
      const v = .85 + rnd() * .3; c.fillStyle = shade('#a89a80', v); rr(c, x + 1, y + 1, Math.min(28, 1118 - x - 1), Math.min(28, 803 - y - 1), 3); c.fill();
    }
    // well (stone ring)
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; c.beginPath(); c.ellipse(P.well.x + Math.cos(a) * 26, P.well.y + Math.sin(a) * 26, 8, 6, a, 0, 7); fo(c, shade('#9a948a', .85 + (i % 3) * .1), 1.2); }
    const wg2 = c.createRadialGradient(P.well.x - 5, P.well.y - 5, 2, P.well.x, P.well.y, 20); wg2.addColorStop(0, '#2c5568'); wg2.addColorStop(1, '#0f2430');
    c.fillStyle = wg2; c.beginPath(); c.arc(P.well.x, P.well.y, 19, 0, 7); c.fill();
    // pond bank with stones
    c.fillStyle = '#7d6c45'; c.beginPath(); c.ellipse(P.pond.x, P.pond.y, P.pond.rx + 16, P.pond.ry + 13, 0, 0, 7); c.fill();
    for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2; c.beginPath(); c.ellipse(P.pond.x + Math.cos(a) * (P.pond.rx + 10), P.pond.y + Math.sin(a) * (P.pond.ry + 8), 7 + rnd() * 5, 5 + rnd() * 3, a, 0, 7); fo(c, shade('#8f8a7c', .8 + rnd() * .35), 1); }
    // stupa terraces
    c.beginPath(); c.arc(P.stupa.x, P.stupa.y + 10, 78, 0, 7); fo(c, '#cfc7b3', 2);
    c.beginPath(); c.arc(P.stupa.x, P.stupa.y + 8, 68, 0, 7); fo(c, '#e3ddcc', 2);
    // bodhi platform (මළුව)
    c.beginPath(); c.arc(P.bodhi.x, P.bodhi.y + 14, 64, 0, 7); fo(c, '#e9e2cf', 2);
    c.beginPath(); c.arc(P.bodhi.x, P.bodhi.y + 14, 54, 0, 7); fo(c, '#f4eedc', 1.2);
    // kema mat (පැදුර) with plates
    c.save(); c.translate(1560, 770); rr(c, -58, -38, 116, 76, 6); fo(c, '#d9b36a', 2);
    c.strokeStyle = '#a9813e'; c.lineWidth = 1.6; for (let i = -52; i < 56; i += 8) { c.beginPath(); c.moveTo(i, -35); c.lineTo(i, 35); c.stroke(); }
    c.strokeStyle = '#b8322a'; c.lineWidth = 4; c.strokeRect(-52, -32, 104, 64); c.restore();
    // flowers & pebbles scattered on grass
    const flw = ['#fff7e0', '#ffd34d', '#ff8fb0', '#e8f0ff'];
    for (let i = 0; i < 150; i++) { const x = rnd() * R.W, y = rnd() * R.H; for (let k = 0; k < 3; k++) blob(c, x + (rnd() - .5) * 14, y + (rnd() - .5) * 10, 1.3 + rnd(), flw[i % 4]); }
    for (let i = 0; i < 1100; i++) tuft(c, rnd() * R.W, rnd() * R.H, .7 + rnd() * .6, ['#5f9341', '#3e6c2c', '#78a84a'][i % 3]);
    // forest edge: layered, outlined canopy
    const edge = [];
    for (let i = 0; i < 200; i++) {
      const side = i % 4; let x, y;
      if (side === 0) { x = rnd() * R.W; y = rnd() * 36 - 6; } else if (side === 1) { x = rnd() * R.W; y = R.H - rnd() * 36 + 6; } else if (side === 2) { x = rnd() * 36 - 6; y = rnd() * R.H; } else { x = R.W - rnd() * 36 + 6; y = rnd() * R.H; }
      edge.push([x, y, 34 + rnd() * 30]);
    }
    for (const [x, y, r] of edge) blob(c, x, y, r + 3, OL);
    for (const [x, y, r] of edge) blob(c, x, y, r, '#1f4320');
    for (const [x, y, r] of edge) blob(c, x - r * .2, y - r * .25, r * .72, '#2d5a28');
    for (const [x, y, r] of edge) blob(c, x - r * .35, y - r * .4, r * .38, '#3f7a34');
    world = cv;
  }

  /* cached sprites */
  const cache = new Map();
  function sprite(key, w, h, ox, oy, draw) {
    let s = cache.get(key);
    if (!s) { const cv = mk(w, h), c = cv.getContext('2d'); c.translate(ox, oy); draw(c); s = { cv, ox, oy }; cache.set(key, s); }
    return s;
  }
  function canopy(c, blobs, cols) {
    for (const [x, y, r] of blobs) blob(c, x, y, r + 2.6, OL);
    for (const [x, y, r] of blobs) blob(c, x, y, r, cols[0]);
    for (const [x, y, r] of blobs) blob(c, x - r * .18, y - r * .22, r * .78, cols[1]);
    for (const [x, y, r] of blobs) blob(c, x - r * .34, y - r * .42, r * .42, cols[2]);
  }
  function treeSprite(kind, seed) {
    return sprite('tree' + kind + '_' + seed, 220, 240, 110, 200, c => {
      const r = seeded(seed * 97 + 13);
      c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(14, 4, 60, 17, 0, 0, 7); c.fill();
      c.beginPath(); c.moveTo(-9, 4); c.quadraticCurveTo(-6, -30, -4, -60); c.lineTo(5, -60); c.quadraticCurveTo(7, -30, 10, 4); c.closePath(); fo(c, '#5a3a22', 2);
      c.strokeStyle = '#3d2615'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -8); c.lineTo(1, -40); c.stroke();
      const blobs = [];
      const n = kind === 2 ? 9 : 12;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; blobs.push([Math.cos(a) * (30 + r() * 12), -100 + Math.sin(a) * (24 + r() * 10), 24 + r() * 10]); }
      blobs.push([0, -105, 36]); blobs.push([-8, -126, 26]); blobs.push([14, -120, 24]);
      canopy(c, blobs, kind === 2 ? ['#3e7a2a', '#56983a', '#7cbd4f'] : ['#22521f', '#326f2b', '#4d943b']);
      if (kind === 1) for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(-30 + r() * 60, -96 + r() * 30, 4.5, 6.5, r(), 0, 7); fo(c, '#a7c23a', 1.2); }
      if (kind === 0) for (let i = 0; i < 6; i++) blob(c, -34 + r() * 68, -120 + r() * 40, 2.6, '#f5d76e');
    });
  }
  function palmSprite(i) {
    return sprite('palm' + i, 220, 210, 110, 190, c => {
      const r = seeded(i * 31 + 5), lean = Math.sin(i * 1.7) * 18;
      c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(lean * .8 + 20, 2, 46, 11, 0, 0, 7); c.fill();
      c.beginPath(); c.moveTo(-6, 2); c.quadraticCurveTo(lean * .2 - 5, -60, lean - 4, -120); c.lineTo(lean + 4, -120); c.quadraticCurveTo(lean * .2 + 5, -60, 6, 2); c.closePath(); fo(c, '#7a5a3a', 2);
      c.strokeStyle = '#5a4028'; c.lineWidth = 1.2; for (let k = 0; k < 12; k++) { const u = k / 12, yy = -u * 118, xx = lean * u * u * .9; c.beginPath(); c.moveTo(xx - 5, yy); c.lineTo(xx + 5, yy - 2); c.stroke(); }
      const tx = lean, ty = -122;
      for (let k = 0; k < 9; k++) {
        const a = k / 9 * Math.PI * 2 + r() * .3, L = 56 + r() * 14;
        const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .55 + 12, mx = tx + Math.cos(a) * L * .5, my = ty + Math.sin(a) * L * .3 - 14;
        c.strokeStyle = OL; c.lineWidth = 4.5; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
        c.strokeStyle = k % 2 ? '#2f7a32' : '#3d9241'; c.lineWidth = 2.6; c.stroke();
        c.strokeStyle = k % 2 ? '#3f8f3a' : '#4fa64a'; c.lineWidth = 1.8;
        c.beginPath();
        for (let s = .15; s < 1; s += .09) {
          const a2 = 1 - s, px = a2 * a2 * tx + 2 * a2 * s * mx + s * s * ex, py = a2 * a2 * ty + 2 * a2 * s * my + s * s * ey;
          const nx = -Math.sin(a), ny = Math.cos(a) * .55, len = 12 * (1 - s * .6);
          c.moveTo(px, py); c.lineTo(px + nx * len + Math.cos(a) * 4, py + ny * len + 5); c.moveTo(px, py); c.lineTo(px - nx * len + Math.cos(a) * 4, py - ny * len + 5);
        }
        c.stroke();
      }
      for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(tx - 8 + k * 5.5, ty + 6 + (k % 2) * 3, 5, 0, 7); fo(c, '#c9902a', 1.2); }
    });
  }
  function bananaSprite(i) {
    return sprite('ban' + i, 150, 150, 75, 140, c => {
      const r = seeded(i * 17 + 3);
      c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(10, 2, 30, 8, 0, 0, 7); c.fill();
      for (const dx of [-8, 6]) { rr(c, dx - 4, -50, 8, 52, 3); fo(c, '#8aa04a', 1.6); }
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI / 2 + (k - 3) * .45 + (r() - .5) * .2, L = 46 + r() * 14, bx = (k % 2 ? 6 : -8), by = -50;
        c.save(); c.translate(bx, by); c.rotate(a + Math.PI / 2);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-14, -L * .5, -3, -L); c.quadraticCurveTo(12, -L * .5, 0, 0); fo(c, k % 2 ? '#4f9a3a' : '#5fae46', 1.6);
        c.strokeStyle = '#a7d36a'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -2); c.lineTo(-2, -L + 4); c.stroke();
        c.restore();
      }
      if (i % 2 === 0) { c.beginPath(); c.ellipse(12, -44, 6, 10, .3, 0, 7); fo(c, '#7a2a3a', 1.4); for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(4 + k * 3, -38 + k * 2, 2, 6, .6, 0, 7); fo(c, '#9bbd3a', .8); } }
    });
  }
  function drawSprite(c, s, x, y, t, sway) {
    if (sway) { c.save(); c.translate(x, y); c.transform(1, 0, Math.sin(t * .9 + x * .01) * sway, 1, 0, 0); c.drawImage(s.cv, -s.ox, -s.oy); c.restore(); }
    else c.drawImage(s.cv, x - s.ox, y - s.oy);
  }

  function houseSprite(hh, idx) {
    const { w, h } = hh, pad = 40;
    return sprite('house' + idx, w + pad * 2, h + pad * 2, pad, pad, c => {
      const r = seeded(idx * 101 + 7);
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.moveTo(10, h); c.lineTo(w + 26, h); c.lineTo(w + 34, h + 16); c.lineTo(18, h + 16); c.closePath(); c.fill();
      const wy = h * .38;
      // front wall with texture
      c.beginPath(); c.rect(0, wy, w, h - wy); const wg = c.createLinearGradient(0, wy, 0, h); wg.addColorStop(0, shade(hh.wall, .78)); wg.addColorStop(.25, hh.wall); wg.addColorStop(1, shade(hh.wall, .9)); fo(c, wg, 2.2);
      for (let i = 0; i < 160; i++) blob(c, r() * w, wy + r() * (h - wy), .8 + r() * 1.8, r() < .5 ? 'rgba(120,90,50,.12)' : 'rgba(255,255,255,.12)');
      c.fillStyle = 'rgba(150,60,30,.55)'; c.fillRect(1, h - 12, w - 2, 11); // red-oxide plinth
      // verandah posts
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, wy, w, 10);
      // door
      const dx = w / 2 - 15; rr(c, dx - 4, h - 52, 38, 52, 3); fo(c, '#7b4d2a', 1.8); rr(c, dx, h - 48, 30, 48, 2); fo(c, '#4a2c17', 1.4);
      c.strokeStyle = 'rgba(255,220,160,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(dx + 15, h - 48); c.lineTo(dx + 15, h); c.stroke();
      // windows with warm glow and wooden bars
      for (const wx of [18, w - 46]) {
        rr(c, wx - 3, wy + 22, 34, 30, 3); fo(c, '#6b4426', 1.6);
        const lg = c.createRadialGradient(wx + 14, wy + 36, 2, wx + 14, wy + 36, 20); lg.addColorStop(0, '#ffe3a0'); lg.addColorStop(1, '#e88f2e');
        c.fillStyle = lg; c.fillRect(wx, wy + 25, 28, 24);
        c.strokeStyle = '#4a2c17'; c.lineWidth = 2.2; c.beginPath(); for (let k = 1; k < 4; k++) { c.moveTo(wx + k * 7, wy + 25); c.lineTo(wx + k * 7, wy + 49); } c.stroke();
      }
      // clay pots by the door
      for (const [px, s] of [[dx - 16, 1], [dx + 46, .8]]) { c.beginPath(); c.ellipse(px, h - 7 * s, 8 * s, 8 * s, 0, 0, 7); fo(c, '#a8552c', 1.4); c.beginPath(); c.ellipse(px, h - 14 * s, 4.5 * s, 2 * s, 0, 0, 7); fo(c, '#7a3a1c', 1); }
      // roof
      const ry0 = -8, ry1 = h * .45;
      c.beginPath(); c.moveTo(-16, ry1); c.lineTo(w * .18, ry0); c.lineTo(w * .82, ry0); c.lineTo(w + 16, ry1); c.closePath();
      if (hh.roof === 'tile') {
        fo(c, '#a8482a', 2.4);
        c.save(); c.clip();
        for (let row = 0; row < 9; row++) {
          const yy = ry0 + row * (ry1 - ry0) / 9, k = row / 9;
          c.fillStyle = row % 2 ? '#b9552f' : '#9c4124'; c.fillRect(-20, yy, w + 40, (ry1 - ry0) / 9);
          c.strokeStyle = 'rgba(60,20,10,.45)'; c.lineWidth = 1.3; c.beginPath();
          for (let xx = -20 + (row % 2) * 7; xx < w + 30; xx += 14) { c.moveTo(xx + 14, yy + (ry1 - ry0) / 9); c.arc(xx + 7, yy + (ry1 - ry0) / 9, 7, 0, Math.PI, true); }
          c.stroke();
          void k;
        }
        c.fillStyle = 'rgba(255,200,150,.12)'; c.beginPath(); c.moveTo(w * .18, ry0); c.lineTo(w * .45, ry0); c.lineTo(w * .3, ry1); c.lineTo(-16, ry1); c.closePath(); c.fill();
        c.restore();
      } else {
        fo(c, '#b88a45', 2.4);
        c.save(); c.clip();
        c.lineWidth = 1.4;
        for (let i = 0; i < 260; i++) { const xx = -20 + r() * (w + 40), yy = ry0 + r() * (ry1 - ry0); c.strokeStyle = r() < .5 ? 'rgba(90,60,25,.45)' : 'rgba(240,210,140,.4)'; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + (xx - w / 2) * .05, yy + 12 + r() * 8); c.stroke(); }
        c.restore();
        c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); for (let xx = -14; xx < w + 16; xx += 9) { c.moveTo(xx, ry1); c.lineTo(xx + 2, ry1 + 5 + r() * 3); } c.stroke();
      }
      c.beginPath(); c.moveTo(w * .18, ry0); c.lineTo(w * .82, ry0); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = hh.roof === 'tile' ? '#7d2f18' : '#8a6430'; c.stroke();
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(-16, ry1); c.lineTo(w + 16, ry1); c.lineTo(w, ry1 + 9); c.lineTo(0, ry1 + 9); c.closePath(); c.fill();
    });
  }
  function shopSprite() {
    const x0 = 170, y0 = 610, w = 170, h = 140;
    return sprite('shop', w + 110, h + 80, 40, 40, c => {
      const r = seeded(77);
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(10, h, w + 10, 14);
      const wy = h * .38;
      c.beginPath(); c.rect(0, wy, w, h - wy); fo(c, '#f0e2c0', 2.2);
      for (let i = 0; i < 120; i++) blob(c, r() * w, wy + r() * (h - wy), 1 + r() * 1.5, 'rgba(120,90,50,.12)');
      // open counter with goods
      rr(c, 12, wy + 30, w - 24, 46, 3); fo(c, '#3a2414', 1.8);
      const goods = ['#e8a317', '#c0392b', '#2f7f86', '#f1efe4', '#5fae46', '#d6336c'];
      for (let i = 0; i < 12; i++) { rr(c, 18 + (i % 6) * 22, wy + 34 + (i >> 1 & 1) * 0 + Math.floor(i / 6) * 20, 16, 16, 2); fo(c, goods[i % 6], 1); }
      rr(c, 6, wy + 74, w - 12, 14, 2); fo(c, '#7b4d2a', 1.6);
      // awning
      c.beginPath(); c.moveTo(-6, wy + 4); c.lineTo(w + 6, wy + 4); c.lineTo(w + 12, wy + 26); c.lineTo(-12, wy + 26); c.closePath(); fo(c, '#f4efe2', 2);
      c.save(); c.clip(); for (let xx = -12; xx < w + 12; xx += 20) { c.fillStyle = '#2f7f86'; c.fillRect(xx, wy, 10, 30); } c.restore();
      c.strokeStyle = OL; c.lineWidth = 1.6; c.beginPath(); for (let xx = -12; xx < w + 12; xx += 10) { c.moveTo(xx, wy + 26); c.arc(xx + 5, wy + 26, 5, Math.PI, 0, true); } c.stroke();
      // signboard + roof
      c.beginPath(); c.moveTo(-14, h * .42); c.lineTo(w * .2, -6); c.lineTo(w * .8, -6); c.lineTo(w + 14, h * .42); c.closePath(); fo(c, '#2f7f86', 2.4);
      c.save(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; for (let yy = 0; yy < h * .42; yy += 8) { c.beginPath(); c.moveTo(-20, yy); c.lineTo(w + 20, yy); c.stroke(); } c.restore();
      rr(c, 14, wy - 30, w - 28, 26, 4); fo(c, '#e8a317', 2);
      c.fillStyle = '#5a2a0a'; c.font = '700 15px "Noto Sans Sinhala",sans-serif'; c.textAlign = 'center'; c.fillText('ජයන්ත ස්ටෝර්ස්', w / 2, wy - 12);
      rr(c, w - 36, wy + 92, 30, 18, 2); fo(c, '#d6336c', 1.4); c.fillStyle = '#fff'; c.font = '700 8px sans-serif'; c.fillText('RELOAD', w - 21, wy + 104);
      // bananas hanging + bicycle leaning
      for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(26 + i * 5, wy + 32 + (i % 2) * 2, 2.6, 8, .3, 0, 7); fo(c, '#e9d04a', .8); }
      c.strokeStyle = OL; c.lineWidth = 2.4; c.beginPath(); c.arc(w + 6, h - 6, 10, 0, 7); c.arc(w + 34, h - 6, 10, 0, 7); c.stroke();
      c.strokeStyle = '#c0392b'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(w + 6, h - 6); c.lineTo(w + 18, h - 22); c.lineTo(w + 30, h - 22); c.lineTo(w + 34, h - 6); c.moveTo(w + 18, h - 22); c.lineTo(w + 20, h - 6); c.stroke();
      void x0; void y0;
    });
  }
  function shrineSprite() {
    const w = 190, h = 150;
    return sprite('shrine', w + 80, h + 90, 40, 60, c => {
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(10, h, w + 10, 14);
      const wy = h * .38;
      c.beginPath(); c.rect(0, wy, w, h - wy); fo(c, '#fbf8ef', 2.2);
      c.fillStyle = '#e9c66a'; c.fillRect(0, h - 10, w, 9);
      for (let k = 0; k < 4; k++) { rr(c, 14 + k * 46, wy + 10, 14, h - wy - 20, 3); fo(c, '#f3ead6', 1.6); }
      rr(c, w / 2 - 18, h - 54, 36, 54, 18); fo(c, '#5a2a12', 1.8);
      const lg = c.createRadialGradient(w / 2, h - 30, 2, w / 2, h - 30, 24); lg.addColorStop(0, 'rgba(255,220,140,.9)'); lg.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = lg; c.fillRect(w / 2 - 24, h - 56, 48, 56);
      c.beginPath(); c.moveTo(-18, h * .44); c.lineTo(w * .16, -4); c.lineTo(w * .84, -4); c.lineTo(w + 18, h * .44); c.closePath(); fo(c, '#b84a26', 2.4);
      c.save(); c.clip(); for (let row = 0; row < 9; row++) { const yy = -4 + row * 8; c.strokeStyle = 'rgba(60,20,10,.45)'; c.lineWidth = 1.2; c.beginPath(); for (let xx = -20 + (row % 2) * 6; xx < w + 30; xx += 12) { c.moveTo(xx + 12, yy + 8); c.arc(xx + 6, yy + 8, 6, 0, Math.PI, true); } c.stroke(); } c.restore();
      c.beginPath(); c.moveTo(w / 2 - 10, -4); c.lineTo(w / 2, -30); c.lineTo(w / 2 + 10, -4); c.closePath(); fo(c, '#f2c230', 1.8);
    });
  }
  function bodhiSprite() {
    return sprite('bodhi', 360, 320, 180, 260, c => {
      const r = seeded(42);
      // low wall (පවුර) back half
      c.beginPath(); c.moveTo(-70, 12); c.quadraticCurveTo(0, -40, 70, 12); c.lineWidth = 12; c.strokeStyle = OL; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#f4efe2'; c.stroke();
      c.beginPath(); c.moveTo(-18, 10); c.quadraticCurveTo(-14, -40, -8, -80); c.lineTo(10, -80); c.quadraticCurveTo(16, -40, 20, 10); c.closePath(); fo(c, '#6b4a2c', 2.2);
      c.strokeStyle = '#4a321d'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(-30, 6, -40, 14); c.moveTo(12, 0); c.quadraticCurveTo(32, 6, 44, 12); c.stroke();
      const blobs = [];
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; blobs.push([Math.cos(a) * (88 + r() * 20), -150 + Math.sin(a) * (58 + r() * 14), 36 + r() * 12]); }
      for (let i = 0; i < 8; i++) blobs.push([(r() - .5) * 120, -170 + (r() - .5) * 60, 40]);
      canopy(c, blobs, ['#235a24', '#2f7a2f', '#4fa444']);
      // heart-shaped leaves highlight
      for (let i = 0; i < 60; i++) { const x = (r() - .5) * 200, y = -150 + (r() - .5) * 120; c.fillStyle = r() < .5 ? '#6cc252' : '#3c9038'; c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x - 5, y - 2, x, y - 4); c.quadraticCurveTo(x + 5, y - 2, x, y + 4); c.fill(); }
    });
  }
  function stupaSprite() {
    return sprite('stupa', 200, 220, 100, 170, c => {
      const g = c.createRadialGradient(-20, -40, 8, 0, -20, 70); g.addColorStop(0, '#ffffff'); g.addColorStop(.7, '#ece8dc'); g.addColorStop(1, '#bfb8a6');
      c.beginPath(); c.moveTo(-60, 10); c.bezierCurveTo(-60, -60, 60, -60, 60, 10); c.closePath(); fo(c, g, 2.4);
      c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 6, 58, 8, 0, 0, Math.PI); c.stroke();
      rr(c, -16, -66, 32, 16, 2); fo(c, '#f3efe4', 2);
      c.beginPath(); c.moveTo(-10, -66); c.lineTo(0, -142); c.lineTo(10, -66); c.closePath(); fo(c, '#f7f4ec', 2);
      c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 1.4; c.beginPath(); for (let k = 0; k < 8; k++) { const yy = -74 - k * 8, ww = 9 - k * .9; c.moveTo(-ww, yy); c.lineTo(ww, yy); } c.stroke();
      c.beginPath(); c.arc(0, -146, 6, 0, 7); fo(c, '#f2c230', 1.6);
      c.fillStyle = 'rgba(255,240,180,.6)'; c.beginPath(); c.arc(-3, -148, 2, 0, 7); c.fill();
    });
  }
  function ambalamaRoof() {
    return sprite('ambroof', 340, 160, 170 - 0, 20, c => {
      // in world coords offset: drawn at (1000-170, 600-20)
      c.translate(-1000, -600);
      c.beginPath(); c.moveTo(856, 702); c.lineTo(928, 598); c.lineTo(1072, 598); c.lineTo(1144, 702); c.closePath(); fo(c, '#a94a2a', 2.6);
      c.save(); c.clip();
      for (let row = 0; row < 11; row++) { const yy = 598 + row * 10; c.fillStyle = row % 2 ? '#b9552f' : '#9c4124'; c.fillRect(840, yy, 320, 10); c.strokeStyle = 'rgba(60,20,10,.45)'; c.lineWidth = 1.2; c.beginPath(); for (let xx = 840 + (row % 2) * 7; xx < 1160; xx += 14) { c.moveTo(xx + 14, yy + 10); c.arc(xx + 7, yy + 10, 7, 0, Math.PI, true); } c.stroke(); }
      c.restore();
      c.beginPath(); c.moveTo(856, 702); c.lineTo(1144, 702); c.lineTo(1124, 720); c.lineTo(876, 720); c.closePath(); fo(c, '#7a3018', 2);
      c.beginPath(); c.moveTo(928, 598); c.lineTo(1072, 598); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#6e2814'; c.stroke();
    });
  }

  function swaySpr(c, n, x, y, h, t, sw, flip) {
    const im = IMG[n]; if (!im) return false;
    c.save(); c.translate(x, y); c.transform(1, 0, Math.sin(t * .9 + x * .01) * sw, 1, 0, 0); spr(c, n, 0, 0, h ? null : 290, h, flip); c.restore(); return true;
  }
  function palm(c, x, y, t, i) { if (IMG.palm0) { softShadow(c, x + 26, y + 2, 44, 11, .22); swaySpr(c, i % 2 ? 'palm1' : 'palm0', x, y + 4, 230, t, .03, i % 3 === 0); return; } drawSprite(c, palmSprite(i), x, y, t, .035); }
  function tree(c, x, y, t, kind) { if (IMG.tree0) { softShadow(c, x + 14, y + 3, 62, 17, .28); swaySpr(c, kind % 2 ? 'tree1' : 'tree0', x, y + 6, 215, t, .014, kind === 2); return; } drawSprite(c, treeSprite(kind, (x * 7 + y) | 0), x, y, t, .018); }
  function bodhi(c, t) {
    const { x, y } = P.bodhi;
    if (IMG.bodhi) { softShadow(c, x + 10, y + 64, 120, 28, .25); swaySpr(c, 'bodhi', x, y + 78, null, t, .006); return; }
    drawSprite(c, bodhiSprite(), x, y + 14, t, .01);
    const F = ['#2a5bd7', '#f4d03f', '#d63031', '#f5f5f5', '#f39c12'];
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 40, y - 40); c.quadraticCurveTo(x + 120, y - 10, x + 200, y - 40); c.stroke();
    for (let i = 0; i < 12; i++) {
      const u = i / 11, fx = x + 40 + u * 160, fy = y - 40 + Math.sin(u * Math.PI) * 26;
      c.fillStyle = F[i % 5]; c.save(); c.translate(fx, fy); c.rotate(Math.sin(t * 3 + i) * .18);
      c.fillRect(-5, 0, 10, 14); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.strokeRect(-5, 0, 10, 14); c.restore();
    }
    // front wall arc + oil lamps
    c.beginPath(); c.moveTo(x - 70, y + 14); c.quadraticCurveTo(x, y + 60, x + 70, y + 14); c.lineWidth = 12; c.strokeStyle = OL; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#f4efe2'; c.stroke();
    for (let i = 0; i < 7; i++) { const u = i / 6, lx = x - 60 + u * 120, ly = y + 14 + Math.sin(u * Math.PI) * 30; const f = 1 + Math.sin(t * 12 + i) * .2; c.fillStyle = '#ffcf5a'; c.beginPath(); c.ellipse(lx, ly - 6, 2 * f, 4 * f, 0, 0, 7); c.fill(); }
  }
  function maduwaDeco(c, t) {
    const { x, y } = P.madu;
    if (IMG.arch) {
      spr(c, 'arch', x, y - 112, 165);
      for (const [dx, dy] of [[-100, -100], [100, -100], [-100, 100], [100, 100]]) {
        const tx = x + dx, ty = y + dy, f = 1 + Math.sin(t * 15 + dx) * .15 + Math.sin(t * 23 + dy) * .1;
        softShadow(c, tx, ty + 2, 10, 4, .3); spr(c, 'torch', tx, ty + 3, null, 78);
        c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(tx, ty - 66, 2, tx, ty - 66, 34 * f); gg.addColorStop(0, 'rgba(255,170,60,.55)'); gg.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = gg; c.beginPath(); c.arc(tx, ty - 66, 34 * f, 0, 7); c.fill(); c.restore();
      }
      return;
    }
    // banana-trunk posts and gokkola arch
    for (const dx of [-60, 60]) { rr(c, x + dx - 5, y - 192, 10, 74, 4); fo(c, '#9aa860', 1.8); }
    c.lineWidth = 15; c.strokeStyle = OL; c.beginPath(); c.arc(x, y - 190, 60, Math.PI, 0); c.stroke();
    c.lineWidth = 11; c.strokeStyle = '#efe08a'; c.stroke();
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI + i / 14 * Math.PI, ax = x + Math.cos(a) * 60, ay = y - 190 + Math.sin(a) * 60;
      c.save(); c.translate(ax, ay); c.rotate(a + Math.PI / 2 + Math.sin(t * 2 + i) * .12);
      c.beginPath(); c.moveTo(-4, 0); c.lineTo(0, 24); c.lineTo(4, 0); fo(c, i % 2 ? '#f3e7a0' : '#e6d36f', 1); c.restore();
    }
    // torches with flames
    for (const [dx, dy] of [[-100, -100], [100, -100], [-100, 100], [100, 100]]) {
      const tx = x + dx, ty = y + dy;
      rr(c, tx - 3, ty - 36, 6, 38, 2); fo(c, '#4a3020', 1.4);
      rr(c, tx - 6, ty - 40, 12, 6, 2); fo(c, '#8a6a3a', 1.2);
      const f = 1 + Math.sin(t * 15 + dx) * .15 + Math.sin(t * 23 + dy) * .1;
      c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(tx, ty - 50, 2, tx, ty - 50, 30); gg.addColorStop(0, 'rgba(255,170,60,.5)'); gg.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = gg; c.beginPath(); c.arc(tx, ty - 50, 30, 0, 7); c.fill(); c.restore();
      c.fillStyle = '#ff6a12'; c.beginPath(); c.moveTo(tx - 7 * f, ty - 40); c.quadraticCurveTo(tx - 6, ty - 58 * f, tx + Math.sin(t * 9 + dx) * 3, ty - 64 * f); c.quadraticCurveTo(tx + 7, ty - 56 * f, tx + 7 * f, ty - 40); c.fill();
      c.fillStyle = '#ffd25a'; c.beginPath(); c.ellipse(tx, ty - 46, 3.5 * f, 8 * f, 0, 0, 7); c.fill();
    }
  }
  function ambalama(c, t, under) {
    c.save(); c.globalAlpha = under ? .42 : 1;
    if (IMG.ambalama) { spr(c, 'ambalama', 1000, 830, 330); c.restore(); return; }
    const s = ambalamaRoof(); c.drawImage(s.cv, 1000 - s.ox, 600 - s.oy);
    c.restore();
  }
  function posts(c) { if (IMG.ambalama) return; postsCode(c); }
  function postsCode(c) { for (const [x, y] of [[905, 650], [1095, 650], [905, 795], [1095, 795]]) { rr(c, x - 7, y - 74, 14, 76, 3); fo(c, '#6a4428', 1.8); c.fillStyle = 'rgba(255,220,170,.18)'; c.fillRect(x - 5, y - 72, 3, 72); } }
  function bell(c, t, ring) {
    const { x, y } = P.bell; const sw = ring ? Math.sin(t * 18) * .4 : Math.sin(t) * .03;
    if (IMG.bell) { softShadow(c, x, y + 2, 30, 8, .3); c.save(); c.translate(x, y + 4); if (ring) c.rotate(sw * .15); spr(c, 'bell', 0, 0, null, 92); c.restore(); return; }
    rr(c, x - 26, y - 66, 6, 70, 2); fo(c, '#5a3a22', 1.6); rr(c, x + 20, y - 66, 6, 70, 2); fo(c, '#5a3a22', 1.6);
    c.beginPath(); c.moveTo(x - 36, y - 64); c.lineTo(x, y - 84); c.lineTo(x + 36, y - 64); c.closePath(); fo(c, '#a94a2a', 2);
    c.save(); c.translate(x, y - 62); c.rotate(sw);
    c.beginPath(); c.moveTo(-14, 34); c.quadraticCurveTo(-14, 4, 0, 4); c.quadraticCurveTo(14, 4, 14, 34); c.closePath(); const bg = c.createLinearGradient(-14, 0, 14, 0); bg.addColorStop(0, '#a8781e'); bg.addColorStop(.4, '#f2cf6a'); bg.addColorStop(1, '#a8781e'); fo(c, bg, 2);
    rr(c, -16, 30, 32, 6, 2); fo(c, '#e8bd52', 1.4); c.restore();
  }
  function kade(c) { if (IMG.shop) { softShadow(c, 265, 752, 120, 18, .3); spr(c, 'shop', 262, 768, 232); return; } const s = shopSprite(); c.drawImage(s.cv, 170 - s.ox, 610 - s.oy); }
  function shrine(c) { if (IMG.shrine) { softShadow(c, 1760, 290, 115, 18, .3); spr(c, 'shrine', 1755, 305, 230); return; } const s = shrineSprite(); c.drawImage(s.cv, 1660 - s.ox, 140 - s.oy); }
  function house(c, i) {
    const hh = HOUSES[i], n = i === 0 ? 'house' : 'hut';
    if (IMG[n]) { softShadow(c, hh.x + hh.w / 2 + 10, hh.y + hh.h, hh.w * .62, 18, .3); spr(c, n, hh.x + hh.w / 2, hh.y + hh.h + 16, hh.w * 1.22); return; }
    const s = houseSprite(hh, i); c.drawImage(s.cv, hh.x - s.ox, hh.y - s.oy);
  }
  function lampStand(c, x, y, t, lit) {
    if (IMG.lampstand) { softShadow(c, x, y + 1, 14, 5, .3); spr(c, 'lampstand', x, y + 3, null, 92); if (lit) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y - 74, 1, x, y - 74, 30); g.addColorStop(0, `rgba(255,200,100,${.45 + Math.sin(t * 13) * .1})`); g.addColorStop(1, 'rgba(255,150,50,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y - 74, 30, 0, 7); c.fill(); c.restore(); } return; }
    c.beginPath(); c.ellipse(x, y, 12, 4, 0, 0, 7); fo(c, '#8a6a2a', 1.4);
    rr(c, x - 3, y - 32, 6, 32, 2); const lg = c.createLinearGradient(x - 3, 0, x + 3, 0); lg.addColorStop(0, '#9a7428'); lg.addColorStop(.5, '#f0cc6a'); lg.addColorStop(1, '#9a7428'); fo(c, lg, 1.4);
    c.beginPath(); c.ellipse(x, y - 32, 14, 4.5, 0, 0, 7); fo(c, '#c9a040', 1.4);
    if (lit) for (let i = -1; i <= 1; i++) { const f = 1 + Math.sin(t * 14 + i * 2) * .18; c.fillStyle = '#ffcf5a'; c.beginPath(); c.ellipse(x + i * 8, y - 39, 2.8 * f, 6 * f, 0, 0, 7); c.fill(); c.fillStyle = '#fff3c0'; c.beginPath(); c.ellipse(x + i * 8, y - 38, 1.2 * f, 3 * f, 0, 0, 7); c.fill(); }
  }
  function lantern(c, x, y, t) {
    if (IMG.lantern) { softShadow(c, x, y + 1, 10, 4, .3); spr(c, 'lantern', x, y + 3, null, 100); const f = .85 + Math.sin(t * 11 + x) * .1; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x - 17, y - 52, 1, x - 17, y - 52, 26); g.addColorStop(0, `rgba(255,190,90,${.55 * f})`); g.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x - 17, y - 52, 26, 0, 7); c.fill(); c.restore(); return; }
    rr(c, x - 2.5, y - 70, 5, 72, 2); fo(c, '#4a3020', 1.4);
    c.beginPath(); c.moveTo(x, y - 70); c.lineTo(x + 16, y - 70); c.lineWidth = 3; c.strokeStyle = '#4a3020'; c.stroke();
    const f = .85 + Math.sin(t * 11 + x) * .1;
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x + 16, y - 56, 1, x + 16, y - 56, 24); g.addColorStop(0, `rgba(255,190,90,${.6 * f})`); g.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x + 16, y - 56, 24, 0, 7); c.fill(); c.restore();
    rr(c, x + 10, y - 66, 12, 16, 3); fo(c, `rgba(255,${200 + 30 * f | 0},120,1)`, 1.6);
  }
  function hearth(c, t) {
    const x = 1790, y = 1100;
    if (IMG.hearth) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x - 6, y - 10, 2, x - 6, y - 10, 34); g.addColorStop(0, `rgba(255,150,50,${.55 + Math.sin(t * 12) * .1})`); g.addColorStop(1, 'rgba(255,100,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(x - 6, y - 10, 34, 0, 7); c.fill(); c.restore(); spr(c, 'hearth', x + 14, y + 16, 92); return; }
    for (const [dx, dy] of [[-13, 0], [13, 0], [0, -13]]) { c.beginPath(); c.arc(x + dx, y + dy, 9, 0, 7); fo(c, '#7a4a2a', 1.4); }
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 2, x, y, 26); g.addColorStop(0, 'rgba(255,150,50,.6)'); g.addColorStop(1, 'rgba(255,100,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); c.restore();
    c.fillStyle = '#ff7a1a'; c.beginPath(); c.ellipse(x, y + 2, 10 + Math.sin(t * 12) * 2, 6, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(x, y - 12, 21, 13, 0, 0, 7); fo(c, '#b36a3a', 1.8); c.beginPath(); c.ellipse(x, y - 16, 15, 6, 0, 0, 7); fo(c, '#f7f3e6', 1.2);
    // woodpile
    for (let i = 0; i < 6; i++) { rr(c, x + 34 + (i % 3) * 6, y - 4 - Math.floor(i / 3) * 7, 26, 7, 3); fo(c, i % 2 ? '#8a5a32' : '#7a4a28', 1.2); }
  }
  function paddyBlades(c, t, vx0, vy0, vx1, vy1) {
    const { x, y, w, h } = PADDY;
    c.lineWidth = 2; c.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      c.strokeStyle = pass ? '#8fd05a' : '#3f8a2c'; c.beginPath();
      for (let yy = y + 16; yy < y + h; yy += 15) {
        if (yy < vy0 - 20 || yy > vy1 + 20) continue;
        for (let xx = x + 12; xx < x + w; xx += 14) {
          if (xx < vx0 - 20 || xx > vx1 + 20) continue;
          const s = Math.sin(t * 1.6 + xx * .02 + yy * .01) * 3;
          if (pass) { c.moveTo(xx, yy - 8); c.lineTo(xx + s * 1.1, yy - 13); }
          else { c.moveTo(xx, yy); c.lineTo(xx - 3 + s, yy - 12); c.moveTo(xx, yy); c.lineTo(xx + 3 + s, yy - 11); c.moveTo(xx, yy); c.lineTo(xx + s * .5, yy - 13); }
        }
      }
      c.stroke();
    }
  }
  function pond(c, t) {
    const p = P.pond;
    const g = c.createRadialGradient(p.x - 50, p.y - 40, 20, p.x, p.y, p.rx); g.addColorStop(0, '#3f9bb0'); g.addColorStop(1, '#1b5266');
    c.fillStyle = g; c.beginPath(); c.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, 7); c.fill(); ol(c, 2.2);
    c.save(); c.beginPath(); c.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, 7); c.clip();
    c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.ellipse(p.x - 60, p.y - 40, 90, 22, -.2, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) { const r = ((t * 16 + i * 34) % 170); c.globalAlpha = 1 - r / 170; c.beginPath(); c.ellipse(p.x - 70 + i * 34, p.y + (i % 2) * 24 - 12, r * .5, r * .22, 0, 0, 7); c.stroke(); }
    c.globalAlpha = 1; c.restore();
    for (const [lx, ly] of [[1180, 1110], [1320, 1180], [1230, 1200], [1360, 1100], [1120, 1170]]) {
      c.beginPath(); c.arc(lx, ly, 14, .5, Math.PI * 2.1); c.lineTo(lx, ly); c.closePath(); fo(c, '#3e8a3a', 1.4);
      c.save(); c.translate(lx + 2, ly - 5); c.rotate(Math.sin(t + lx) * .15);
      for (let k = 0; k < 5; k++) { c.save(); c.rotate((k - 2) * .45); c.beginPath(); c.ellipse(0, -5, 3, 7, 0, 0, 7); fo(c, k % 2 ? '#f7b2cc' : '#ef8fb2', 1); c.restore(); }
      c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(0, -2, 2.2, 0, 7); c.fill(); c.restore();
    }
  }
  function reeds(c, t) {
    const p = P.pond;
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (1.05 + i / 26 * .9), bx = p.x + Math.cos(a) * (p.rx + 6), by = p.y + Math.sin(a) * (p.ry + 6);
      const sw = Math.sin(t * 1.4 + i) * 2.5, hgt = 26 + (i * 37 % 14);
      c.strokeStyle = '#2f6a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + sw * .3, by - hgt * .5, bx + sw, by - hgt); c.stroke();
      if (i % 3 === 0) { rr(c, bx + sw - 2, by - hgt - 6, 4, 10, 2); fo(c, '#6b3f22', 1); }
    }
  }
  function smoke(c, t, x, y) {
    for (let i = 0; i < 7; i++) {
      const u = ((t * .3 + i / 7) % 1); c.fillStyle = `rgba(225,222,230,${(1 - u) * .22})`;
      c.beginPath(); c.arc(x + Math.sin(u * 6 + i) * 12 * u + u * 20, y - u * 140, 8 + u * 24, 0, 7); c.fill();
    }
  }
  function haystack(c) {
    const x = 730, y = 112;
    if (IMG.hay) { softShadow(c, x + 8, y + 3, 44, 12, .25); spr(c, 'hay', x, y + 8, null, 100); return; }
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 8, y + 4, 44, 12, 0, 0, 7); c.fill();
    rr(c, x - 2, y - 92, 4, 30, 2); fo(c, '#6b4a2a', 1.2);
    c.beginPath(); c.moveTo(x - 40, y); c.quadraticCurveTo(x - 44, y - 50, x, y - 70); c.quadraticCurveTo(x + 44, y - 50, x + 40, y); c.closePath(); fo(c, '#d9b54a', 2);
    c.strokeStyle = 'rgba(140,100,30,.6)'; c.lineWidth = 1.4; c.beginPath(); for (let k = -30; k <= 30; k += 7) { c.moveTo(x + k, y - 4); c.quadraticCurveTo(x + k * .7, y - 40, x + k * .2, y - 64); } c.stroke();
  }
  function well(c, t) {
    if (IMG.well) { softShadow(c, P.well.x, P.well.y + 22, 40, 10, .3); spr(c, 'well', P.well.x, P.well.y + 30, 92); return; }
    c.save(); c.translate(P.well.x, P.well.y);
    rr(c, -30, -50, 7, 52, 2); fo(c, '#5a3a22', 1.6); rr(c, 23, -50, 7, 52, 2); fo(c, '#5a3a22', 1.6);
    rr(c, -34, -56, 68, 8, 3); fo(c, '#6b4a2a', 1.6);
    c.beginPath(); c.arc(0, -52, 6, 0, 7); fo(c, '#8a6a3a', 1.2);
    c.strokeStyle = '#d9d2bd'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -48); c.lineTo(0, -16 + Math.sin(t * 2) * 3); c.stroke();
    rr(c, -7, -17 + Math.sin(t * 2) * 3, 14, 11, 2); fo(c, '#8a9aaa', 1.3);
    c.restore();
  }
  function cart(c, t) {
    const x = 1235, y = 650;
    if (IMG.cart) { softShadow(c, x, y + 4, 54, 12, .25); spr(c, 'cart', x, y + 12, 128); return; }
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y + 4, 54, 12, 0, 0, 7); c.fill();
    c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 30, y - 14); c.lineTo(x - 82, y - 4); c.stroke(); c.strokeStyle = '#7a5230'; c.lineWidth = 3.5; c.stroke();
    c.beginPath(); c.moveTo(x - 36, y - 20); c.quadraticCurveTo(x + 6, y - 62, x + 46, y - 20); c.lineTo(x + 46, y - 10); c.lineTo(x - 36, y - 10); c.closePath(); fo(c, '#c8a060', 2);
    c.save(); c.clip(); c.strokeStyle = 'rgba(110,80,30,.5)'; c.lineWidth = 1.4; for (let k = -40; k < 50; k += 7) { c.beginPath(); c.moveTo(x + k, y - 60); c.lineTo(x + k + 3, y - 10); c.stroke(); } c.restore();
    c.beginPath(); c.arc(x + 2, y - 6, 15, 0, 7); fo(c, '#6b4a2a', 2.2); c.strokeStyle = '#3d2615'; c.lineWidth = 1.6; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; c.moveTo(x + 2, y - 6); c.lineTo(x + 2 + Math.cos(a) * 14, y - 6 + Math.sin(a) * 14); } c.stroke();
    c.beginPath(); c.arc(x + 2, y - 6, 4, 0, 7); fo(c, '#c9a040', 1);
    void t;
  }
  function fence(c, x0, y0, x1, y1) {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14));
    c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, y0 - 14); c.lineTo(x1, y1 - 14); c.moveTo(x0, y0 - 6); c.lineTo(x1, y1 - 6); c.stroke();
    c.strokeStyle = '#a58a4a'; c.lineWidth = 2.6; c.stroke();
    for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; rr(c, x - 2.5, y - 24, 5, 26, 2); fo(c, i % 2 ? '#b89a58' : '#9a7e40', 1.3); }
  }
  function washLine(c, t) {
    const x0 = 1720, y0 = 1060, x1 = 1850, y1 = 1050;
    rr(c, x0 - 2, y0 - 52, 4, 54, 1); fo(c, '#6b4a2a', 1.2); rr(c, x1 - 2, y1 - 52, 4, 54, 1); fo(c, '#6b4a2a', 1.2);
    c.strokeStyle = '#ddd'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y0 - 48); c.quadraticCurveTo((x0 + x1) / 2, y0 - 38, x1, y1 - 48); c.stroke();
    const cl = ['#d6336c', '#f4efe2', '#3949ab', '#e8a317', '#14a39a'];
    for (let i = 0; i < 5; i++) { const u = (i + .7) / 6, x = x0 + (x1 - x0) * u, y = y0 - 46 + Math.sin(u * Math.PI) * 9; c.save(); c.translate(x, y); c.transform(1, 0, Math.sin(t * 2.4 + i) * .15, 1, 0, 0); rr(c, -8, 0, 16, 20 + (i % 2) * 6, 2); fo(c, cl[i], 1.2); c.restore(); }
  }
  function pots(c, x, y) { if (IMG.pots) { spr(c, 'pots', x, y + 4, 50); return; } potsCode(c, x, y); }
  function potsCode(c, x, y) { for (const [dx, dy, s] of [[0, 0, 1], [16, 4, .8], [-12, 6, .7]]) { c.beginPath(); c.ellipse(x + dx, y + dy - 8 * s, 9 * s, 9 * s, 0, 0, 7); fo(c, '#a8552c', 1.4); c.beginPath(); c.ellipse(x + dx, y + dy - 16 * s, 5 * s, 2.2 * s, 0, 0, 7); fo(c, '#6e3018', 1); c.fillStyle = 'rgba(255,220,180,.25)'; c.beginPath(); c.arc(x + dx - 3 * s, y + dy - 11 * s, 2.4 * s, 0, 7); c.fill(); } }

  /* ---- animals ---- */
  const COWS = [{ x: 300, y: 905, f: 1, col: '#f1ece0', sp: '#5a4030' }, { x: 1860, y: 600, f: -1, col: '#8a5a38', sp: '#f1ece0' }];
  function cow(c, k, t) {
    const o = COWS[k], graze = Math.sin(t * .7 + k * 2) > -.2, hb = graze ? 6 + Math.sin(t * 3 + k) * 1.5 : 0;
    if (IMG['cow' + k]) { softShadow(c, o.x, o.y + 2, 40, 9, .28); c.save(); c.translate(o.x, o.y + 4); c.scale(1, 1 + Math.sin(t * 1.6 + k) * .012); spr(c, 'cow' + k, 0, 0, 100, null, o.f < 0); c.restore(); return; }
    c.save(); c.translate(o.x, o.y); c.scale(o.f, 1);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 2, 34, 8, 0, 0, 7); c.fill();
    for (const lx of [-20, -12, 14, 22]) { rr(c, lx - 3, -18, 6, 20, 2); fo(c, shade(o.col, .85), 1.4); }
    const tail = Math.sin(t * 3.5 + k) * .5; c.save(); c.translate(-26, -26); c.rotate(.6 + tail); c.strokeStyle = OL; c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 20); c.stroke(); c.strokeStyle = o.col; c.lineWidth = 2; c.stroke(); c.restore();
    c.beginPath(); c.ellipse(0, -28, 28, 14, 0, 0, 7); fo(c, o.col, 2);
    c.fillStyle = o.sp; c.beginPath(); c.ellipse(-8, -31, 8, 6, .3, 0, 7); c.fill(); c.beginPath(); c.ellipse(10, -24, 6, 4, -.2, 0, 7); c.fill();
    c.beginPath(); c.ellipse(-2, -40, 9, 5, 0, 0, 7); fo(c, shade(o.col, .92), 1.4); // hump
    c.save(); c.translate(28, -34 + hb);
    c.beginPath(); c.ellipse(4, 2, 10, 8, .4, 0, 7); fo(c, o.col, 1.8);
    c.beginPath(); c.ellipse(11, 6, 5, 4, 0, 0, 7); fo(c, '#d9a090', 1.2);
    c.strokeStyle = OL; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(-2, -14, 4, -16); c.moveTo(6, -4); c.quadraticCurveTo(8, -12, 14, -12); c.stroke();
    c.strokeStyle = '#efe6cc'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = OL; c.beginPath(); c.arc(6, -1, 1.4, 0, 7); c.fill();
    c.restore(); c.restore();
  }
  const HENS = Array.from({ length: 5 }, (_, i) => ({ x: 1560 + i * 30, y: 1060 + (i % 2) * 30, hx: 1590, hy: 1060, tx: 1560 + i * 30, ty: 1060, f: 1, peck: 0, col: ['#f1ece0', '#a8552c', '#3a2a22', '#c98a3a', '#f1ece0'][i] }));
  let lastT = null;
  function hens(dt, t) {
    for (const h of HENS) {
      const dx = h.tx - h.x, dy = h.ty - h.y, d = Math.hypot(dx, dy);
      if (d < 3) { if (Math.random() < dt * .6) { h.tx = h.hx + (Math.random() - .5) * 220; h.ty = h.hy + (Math.random() - .5) * 90; } h.peck = Math.max(0, Math.sin(t * 9 + h.hx)) ; }
      else { const v = Math.min(d, 38 * dt); h.x += dx / d * v; h.y += dy / d * v; h.f = dx < 0 ? -1 : 1; h.peck = 0; }
    }
  }
  function hen(c, h, t) {
    if (IMG.hen) { softShadow(c, h.x, h.y + 1, 9, 3, .25); c.save(); c.translate(h.x, h.y + 2); c.rotate(h.peck * .35 * (h.f < 0 ? -1 : 1)); spr(c, 'hen', 0, 0, null, 30, h.f < 0); c.restore(); return; }
    c.save(); c.translate(h.x, h.y); c.scale(h.f, 1);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 1, 9, 3, 0, 0, 7); c.fill();
    c.strokeStyle = '#d9a03a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-2, -5); c.lineTo(-3, 0); c.moveTo(2, -5); c.lineTo(2, 0); c.stroke();
    c.beginPath(); c.moveTo(-10, -12); c.quadraticCurveTo(-14, -20, -8, -18); c.quadraticCurveTo(-2, -6, 6, -10); c.quadraticCurveTo(4, -3, -4, -4); c.quadraticCurveTo(-10, -5, -10, -12); fo(c, h.col, 1.4);
    const py = h.peck * 5;
    c.beginPath(); c.arc(6, -13 + py, 4.2, 0, 7); fo(c, h.col, 1.3);
    c.fillStyle = '#d6332a'; c.beginPath(); c.arc(6, -17.5 + py, 2, 0, 7); c.fill();
    c.fillStyle = '#e8b030'; c.beginPath(); c.moveTo(9.5, -14 + py); c.lineTo(13, -12.5 + py); c.lineTo(9.5, -11.5 + py); c.fill();
    c.fillStyle = OL; c.beginPath(); c.arc(7.4, -13.6 + py, .9, 0, 7); c.fill();
    c.restore(); void t;
  }
  function dog(c, t) {
    const x = 1160, y = 820, wag = Math.sin(t * 9) * .5;
    if (IMG.dog) { softShadow(c, x, y + 2, 28, 6, .25); c.save(); c.translate(x, y + 4); c.scale(1, 1 + Math.sin(t * 1.4) * .02); spr(c, 'dog', 0, 0, 62); c.restore(); return; }
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y + 2, 22, 6, 0, 0, 7); c.fill();
    c.save(); c.translate(x - 18, y - 8); c.rotate(-.6 + wag); c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-8, -4, -12, -10); c.stroke(); c.strokeStyle = '#c99a5a'; c.lineWidth = 2.4; c.stroke(); c.restore();
    c.beginPath(); c.ellipse(x, y - 8, 20, 9, 0, 0, 7); fo(c, '#c99a5a', 1.8);
    c.beginPath(); c.ellipse(x + 18, y - 10, 8, 7, 0, 0, 7); fo(c, '#c99a5a', 1.6);
    c.beginPath(); c.moveTo(x + 14, y - 15); c.lineTo(x + 12, y - 23); c.lineTo(x + 19, y - 16); fo(c, '#a8783e', 1.2);
    c.beginPath(); c.ellipse(x + 25, y - 8, 4, 3, 0, 0, 7); fo(c, '#e0c090', 1);
    c.fillStyle = OL; c.beginPath(); c.arc(x + 28, y - 9, 1.4, 0, 7); c.fill();
    const blink = (t % 4) < 2.2; c.strokeStyle = OL; c.lineWidth = 1.3; c.beginPath(); if (blink) { c.moveTo(x + 17, y - 11); c.lineTo(x + 21, y - 11); } else c.arc(x + 19, y - 11, 1.4, 0, 7); c.stroke();
  }
  const leaves = Array.from({ length: 14 }, (_, i) => ({ i, p: Math.random() * 10 }));
  const birds = { t0: -999, y: 0, dir: 1 };

  /* Draw layers. ground: before players; tall: depth sorted with players. */
  function drawGround(c, t, view, task) {
    if (IMG.ground) {
      c.drawImage(IMG.ground, 0, 0, R.W, R.H);
      // gentle living water on the painted pond
      const p = P.pond; c.save(); c.beginPath(); c.ellipse(p.x, p.y, p.rx * .92, p.ry * .9, 0, 0, 7); c.clip();
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.4;
      for (let i = 0; i < 4; i++) { const r = ((t * 14 + i * 40) % 160); c.globalAlpha = 1 - r / 160; c.beginPath(); c.ellipse(p.x - 60 + i * 40, p.y + (i % 2) * 20 - 10, r * .45, r * .2, 0, 0, 7); c.stroke(); }
      c.globalAlpha = 1; c.restore();
    } else {
      if (!world) buildWorld();
      c.drawImage(world, 0, 0);
      paddyBlades(c, t, view.x0, view.y0, view.x1, view.y1);
      pond(c, t);
    }
    task(c);
  }
  function drawTall(c, t, sortedPeople, drawPerson, underAmb) {
    const dt = lastT == null ? 0 : Math.max(0, Math.min(.1, t - lastT)); lastT = t;
    hens(dt, t);
    const items = [];
    for (let i = 0; i < PALMS.length; i++) items.push([PALMS[i][1], () => palm(c, PALMS[i][0], PALMS[i][1], t, i)]);
    for (const [x, y, k] of TREES) items.push([y, () => tree(c, x, y, t, k)]);
    for (let i = 0; i < BANANA.length; i++) items.push([BANANA[i][1], () => { if (IMG.banana) { softShadow(c, BANANA[i][0] + 8, BANANA[i][1] + 2, 30, 8, .22); swaySpr(c, 'banana', BANANA[i][0], BANANA[i][1] + 4, 128, t, .03, i % 2 === 1); } else drawSprite(c, bananaSprite(i), BANANA[i][0], BANANA[i][1], t, .03); }]);
    items.push([P.bodhi.y + 14, () => bodhi(c, t)]);
    items.push([P.stupa.y + 10, () => { if (IMG.stupa) { softShadow(c, P.stupa.x + 10, P.stupa.y + 50, 70, 16, .25); spr(c, 'stupa', P.stupa.x, P.stupa.y + 62, 150); return; } const s = stupaSprite(); c.drawImage(s.cv, P.stupa.x - s.ox, P.stupa.y - s.oy); }]);
    items.push([290, () => shrine(c)]);
    items.push([750, () => kade(c)]);
    items.push([1010, () => house(c, 0)]);
    items.push([1270, () => house(c, 1)]);
    items.push([1101, () => hearth(c, t)]);
    items.push([P.madu.y - 120, () => maduwaDeco(c, t)]);
    items.push([P.bell.y + 4, () => bell(c, t, drawTall.ring)]);
    items.push([650, () => posts(c)]);
    items.push([112, () => haystack(c)]);
    items.push([P.well.y + 2, () => well(c, t)]);
    items.push([P.pond.y - P.pond.ry, () => reeds(c, t)]);
    items.push([650, () => cart(c, t)]);
    items.push([1062, () => washLine(c, t)]);
    items.push([1022, () => fence(c, 1440, 1022, 1480, 1022)]);
    items.push([1040, () => fence(c, 1700, 1028, 1770, 1040)]);
    items.push([1282, () => fence(c, 1560, 1282, 1612, 1282)]);
    items.push([770, () => fence(c, 120, 770, 168, 770)]);
    items.push([1016, () => pots(c, 1716, 1016)]);
    items.push([1290, () => pots(c, 1828, 1290)]);
    items.push([770, () => lantern(c, 140, 770, t)]);
    items.push([1015, () => lantern(c, 1460, 1015, t)]);
    items.push([1290, () => lantern(c, 1600, 1290, t)]);
    items.push([828, () => lantern(c, 1640, 828, t)]);
    items.push([COWS[0].y, () => cow(c, 0, t)]);
    items.push([COWS[1].y, () => cow(c, 1, t)]);
    for (const h of HENS) items.push([h.y, () => hen(c, h, t)]);
    items.push([820, () => dog(c, t)]);
    for (const p of sortedPeople) items.push([p.y, () => drawPerson(p)]);
    items.sort((a, b) => a[0] - b[0]);
    for (const it of items) it[1]();
    lampStand(c, 1670, 330, t, drawTall.lampsLit !== false);
    ambalama(c, t, underAmb);
    smoke(c, t, 1790, 1080);
    smoke(c, t + 3.3, 1700, 1130);
  }
  function drawFireflies(c, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const f of fireflies) {
      const a = .5 + .5 * Math.sin(t * 2 * f.s + f.p);
      const x = f.x + Math.sin(t * .3 * f.s + f.p) * 30, y = f.y + Math.cos(t * .25 * f.s + f.p) * 24;
      c.fillStyle = `rgba(220,255,140,${a * .8})`; c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill();
      c.fillStyle = `rgba(220,255,140,${a * .15})`; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill();
    }
    // moths around the lights
    for (const [lx, ly] of R.LAMPS) for (let k = 0; k < 3; k++) { const a = t * (2 + k) + lx; c.fillStyle = 'rgba(255,240,200,.7)'; c.beginPath(); c.arc(lx + Math.cos(a) * (14 + k * 6), ly - 40 + Math.sin(a * 1.3) * 10, 1.4, 0, 7); c.fill(); }
    c.restore();
    // drifting leaves
    for (const L of leaves) {
      const tr = TREES[L.i % TREES.length], u = ((t * .08 + L.p) % 1);
      const x = tr[0] + Math.sin(t * 1.3 + L.p * 5) * 26 + u * 40 - 20, y = tr[1] - 120 + u * 130;
      c.save(); c.globalAlpha = Math.min(1, (1 - u) * 3); c.translate(x, y); c.rotate(t * 2 + L.p * 9);
      c.fillStyle = L.i % 2 ? '#c9a03a' : '#7cbd4f'; c.beginPath(); c.ellipse(0, 0, 3.5, 1.8, 0, 0, 7); c.fill(); c.restore();
    }
    // a flock of crows crossing now and then
    if (t - birds.t0 > 26) { birds.t0 = t; birds.y = 150 + Math.random() * 1000; birds.dir = Math.random() < .5 ? 1 : -1; }
    const bu = (t - birds.t0) / 12;
    if (bu < 1) for (let k = 0; k < 5; k++) {
      const x = birds.dir > 0 ? -100 + bu * (R.W + 200) - k * 26 : R.W + 100 - bu * (R.W + 200) + k * 26, y = birds.y + (k % 2) * 16 + k * 6 + Math.sin(t * 2 + k) * 6;
      const w = Math.sin(t * 12 + k) * 6;
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x + 30, y + 90, 6, 2.5, 0, 0, 7); c.fill();
      c.strokeStyle = '#141018'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 8, y - w); c.quadraticCurveTo(x - 3, y - 3, x, y); c.quadraticCurveTo(x + 3, y - 3, x + 8, y - w); c.stroke();
    }
  }

  window.Art = { IMG, has, CLOTH, SKIN, STYLES, HAIRS, shade, villager, ghost, body, mask, maskCanvas, villagerCanvas, drawGround, drawTall, drawFireflies, lampStand };
})();
