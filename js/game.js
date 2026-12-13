/* Sanni — game client */
{
const R = window.Rules, A = window.Art, Net = window.Net;
const $ = s => document.querySelector(s);
// ---- always-landscape: when the phone is held upright and the screen can't be locked, the whole page is turned 90° ----
let ROT = false;
const LW = () => ROT ? innerHeight : innerWidth, LH = () => ROT ? innerWidth : innerHeight;
const LP = e => ROT ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
const LR = el => { const r = el.getBoundingClientRect(); return ROT ? { left: r.top, top: innerWidth - r.right, width: r.height, height: r.width } : r; };
(function rotCss() {
  const swapMQ = t => t.replace(/height/g, '\u0001').replace(/width/g, 'height').replace(/\u0001/g, 'width').replace(/landscape/g, '\u0002').replace(/portrait/g, 'landscape').replace(/\u0002/g, 'portrait');
  const unit = t => t.replace(/(-?\d*\.?\d+)d?vh\b/g, 'calc(var(--LH) * $1 / 100)').replace(/(-?\d*\.?\d+)d?vw\b/g, 'calc(var(--LW) * $1 / 100)');
  const pre = sel => sel.split(',').map(x => { x = x.trim(); return /^(html|:root)\b/.test(x) ? x.replace(/^(html|:root)/, '$1.rot') : /^body\b/.test(x) ? 'html.rot ' + x : 'html.rot ' + x; }).join(',');
  const out = [];
  const walk = (rules, mq) => {
    for (const r of rules) {
      if (r.type === 1) { const body = r.style.cssText; const sw = mq != null; if (sw || /v[hw]\b/.test(body)) out.push((mq ? '@media ' + mq + '{' : '') + pre(r.selectorText) + '{' + unit(body) + '}' + (mq ? '}' : '')); }
      else if (r.type === 4) {
        const mt = r.media.mediaText; walk(r.cssRules, swapMQ(r.conditionText || mt));
        if (mq == null && !/\bnot\b|prefers-/.test(mt)) { try { r.media.mediaText = mt.split(',').map(m => `${m.trim()} and (orientation: landscape), ${m.trim()} and (min-width: 820px)`).join(', '); } catch (e) {} }
      }
    }
  };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules, null); } catch (e) {} }
  const st = document.createElement('style'); st.id = 'rotcss';
  st.textContent = out.join('\n') + `
html.rot,html.rot body{overflow:hidden}
html.rot body{position:fixed;left:0;top:0;width:var(--LW);height:var(--LH);transform-origin:0 0;transform:rotate(90deg) translateY(-100%)}
html.rot #rot{display:none!important}`;
  document.head.appendChild(st);
})();
function applyRot() {
  const r = innerHeight > innerWidth && innerWidth < 820;
  if (r !== ROT) { ROT = r; document.documentElement.classList.toggle('rot', r); }
  document.documentElement.style.setProperty('--LW', LW() + 'px'); document.documentElement.style.setProperty('--LH', LH() + 'px');
}
applyRot(); addEventListener('resize', applyRot);
if (screen.orientation) screen.orientation.addEventListener && screen.orientation.addEventListener('change', () => setTimeout(() => dispatchEvent(new Event('resize')), 50));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const store = { get(k, d) { try { const v = localStorage.getItem('sanni-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('sanni-' + k, JSON.stringify(v)); } catch (e) {} } };

// ---------------- sound ----------------
let AC = null, soundOn = store.get('snd', true);
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f0, f1, dur, type, vol) {
  if (!soundOn) return; const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol || .3, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .05);
}
const SFX = {
  drum: () => { const a = ac(); if (a) { bera('T', a.currentTime, .9); bera('t', a.currentTime + .09, .7); } },
  bell: () => { tone(880, 860, 2.2, 'sine', .25); tone(1320, 1300, 1.6, 'sine', .12); tone(2210, 2200, .9, 'sine', .06); },
  done: () => { tone(660, 660, .15, 'triangle', .2); setTimeout(() => tone(990, 990, .25, 'triangle', .2), 110); },
  curse: () => { tone(300, 60, .9, 'sawtooth', .12); tone(80, 40, 1.1, 'sine', .3); },
  tap: () => tone(500, 400, .06, 'triangle', .12),
  bad: () => tone(160, 120, .2, 'square', .1),
  heal: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, f, .3, 'sine', .15), i * 90)); },
  scream: () => { tone(900, 200, .7, 'sawtooth', .18); tone(1300, 300, .6, 'square', .06); tone(60, 30, 1, 'sine', .5); },
  alarm: () => { [0, 1, 2].forEach(i => setTimeout(() => { tone(440, 330, .3, 'square', .1); }, i * 380)); },
  thunder: () => { noise(1.6, .45, 300); tone(55, 30, 1.4, 'sine', .4); },
  whoosh: () => noise(.5, .25, 1200),
  roll: () => { for (let i = 0; i < 12; i++) setTimeout(() => tone(140, 70, .12, 'sine', .25 + i * .02), i * 110); },
  chirp: () => { const f = 4200 + Math.random() * 600; [0, 70, 140].forEach(d => setTimeout(() => tone(f, f * .97, .04, 'sine', .025), d)); }
};
/* Yak bera: thom (deep left skin), tha (slap on right skin), ge (mid), jing (thalampota cymbals) */
let NB = null;
function nbuf(a) { if (!NB) { NB = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NB; }
function bera(k, at, vol) {
  if (!soundOn) return; const a = ac(); if (!a) return; vol = vol == null ? 1 : vol;
  const out = a.createGain(); out.gain.value = vol; out.connect(a.destination);
  const osc = (f0, f1, d, type, v) => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + d); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .004); g.gain.exponentialRampToValueAtTime(.001, at + d); o.connect(g); g.connect(out); o.start(at); o.stop(at + d + .02); };
  const nz = (type, f, q, d, v) => { const src = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); src.buffer = nbuf(a); fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + d); src.connect(fl); fl.connect(g); g.connect(out); src.start(at, Math.random() * .5); src.stop(at + d + .02); };
  if (k === 'T') { osc(105, 48, .5, 'sine', .9); osc(210, 90, .12, 'triangle', .25); nz('lowpass', 900, 1, .04, .5); }
  else if (k === 't') { nz('bandpass', 2300, 1.3, .1, .9); osc(420, 210, .07, 'triangle', .3); }
  else if (k === 'g') { osc(190, 120, .18, 'sine', .55); nz('bandpass', 1200, 2, .05, .3); }
  else if (k === 'j') { nz('highpass', 7000, .7, .22, .22); nz('bandpass', 5200, 8, .3, .12); }
}
function horanewa(at, f, d, vol) {
  if (!soundOn) return; const a = ac(); if (!a) return;
  const o = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain(), bp = a.createBiquadFilter(), g = a.createGain();
  o.type = 'sawtooth'; o.frequency.value = f; lfo.frequency.value = 6.2; lg.gain.value = f * .018; lfo.connect(lg); lg.connect(o.frequency);
  bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 1.4;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .05); g.gain.setValueAtTime(vol, at + d - .05); g.gain.linearRampToValueAtTime(0, at + d);
  o.connect(bp); bp.connect(g); g.connect(a.destination); o.start(at); lfo.start(at); o.stop(at + d + .02); lfo.stop(at + d + .02);
}
// thovil rhythm loop; volume follows what is happening near you
const RHY = ['T', 'j', 't', 'g', 'T', '.', 't', 't', 'T', 'j', 'g', 't', 'T', 't', 'g', 'j', 'T', '.', 't', 'g', 'T', 'j', 't', 't', 'T', 't', 'T', 'g', 't', 't', 'T', 'j'];
const HOR = [587, 659, 698, 784, 698, 659, 587, 523, 587, 659, 784, 880, 784, 698, 659, 587];
const Mus = { vol: 0, target: 0, next: 0, step: 0, fast: 0 };
setInterval(() => {
  if (!AC || !soundOn) return;
  Mus.vol += (Mus.target - Mus.vol) * .15;
  if (Mus.vol < .02) { Mus.next = 0; return; }
  const a = AC; if (!Mus.next || Mus.next < a.currentTime) Mus.next = a.currentTime + .05;
  const bpm = Mus.fast ? 176 : 132, st = 60 / bpm / 2;
  while (Mus.next < a.currentTime + .15) {
    const k = RHY[Mus.step % RHY.length];
    if (k !== '.') bera(k, Mus.next, Mus.vol * (k === 'T' ? 1 : .8));
    if (Mus.vol > .35 && Mus.step % 4 === 0) horanewa(Mus.next, HOR[(Mus.step / 4) % HOR.length], st * 3.6, Mus.vol * .05);
    Mus.next += st; Mus.step++;
  }
}, 30);
function noise(dur, vol, freq) {
  if (!soundOn) return; const a = ac(); if (!a) return;
  const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
  src.buffer = b; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
}
setInterval(() => { if (mode !== 'title' && Math.random() < .5) SFX.chirp(); }, 2500);

// ---------------- state ----------------
const AV = [
  { n: 'ගොවියා', d: 'ගමේ ආහාර නිපදවන ගොවියා. කුඹුරේ වැඩ ඉක්මනින් ඉවර කරනවා.', lk: [0, 6, 2, 3], ab: ['leaf', 'ගමේ වැඩ', 'eye', 'සැක හිතෙන දේ බලන්න', 'confuse', 'සභාවේ vote'] },
  { n: 'ගැමි කාන්තාව', d: 'ගමේ හැම දෙයක්ම දන්න, හැමෝටම උදව් කරන කාන්තාව.', lk: [1, 5, 1, 1], ab: ['use', 'ගමේ වැඩ', 'report', 'තොරතුරු එකතු කිරීම', 'confuse', 'සභාවේ vote'] },
  { n: 'ගම්මුලාදෑනියා', d: 'ගම පාලනය කරන, සභාව මෙහෙයවන නායකයා.', lk: [0, 7, 1, 0], ab: ['bell', 'සභාව කැඳවීම', 'confuse', 'vote මෙහෙයවීම', 'eye', 'සැක බැලීම'] },
  { n: 'වෙද මහත්තයා', d: 'ශාප නිරීක්ෂණය කරලා ගැමියන් සුව කරන වෙදා.', lk: [0, 6, 1, 1], ab: ['leaf', 'සුව කිරීම', 'eye', 'ශාප හඳුනාගැනීම', 'confuse', 'සභාවේ vote'] },
  { n: 'කම්මල්කරුවා', d: 'උපාංග හදන, ශක්තිමත් කම්මල්කරුවා.', lk: [0, 11, 2, 0], ab: ['use', 'උපකරණ හැදීම', 'report', 'දැනුම් දීම', 'confuse', 'සභාවේ vote'] },
  { n: 'ගමේ තරුණයා', d: 'ඉක්මන්, නිර්භීත, හැම තැනම දුවන තරුණයා.', lk: [0, 5, 1, 0], ab: ['rage', 'ඉක්මන් වැඩ', 'eye', 'පරීක්ෂණ', 'confuse', 'සභාවේ vote'] },
  { n: 'දර කපන්නා', d: 'කැලේ දැව එකතු කරන, මාර්ග දන්න කෙනා.', lk: [0, 9, 2, 3], ab: ['path', 'මාර්ග දැනුම', 'use', 'ගමේ වැඩ', 'confuse', 'සභාවේ vote'] },
  { n: 'මහලු ගැමියා', d: 'පරණ කතා සහ ඉඟි දන්න අත්දැකීම් ඇති සීයා.', lk: [0, 6, 1, 1], ab: ['eye', 'අත්දැකීම්', 'report', 'ඉඟි දීම', 'confuse', 'සභාවේ vote'] }
];
const avSrc = lk => 'img/av' + (((Array.isArray(lk) ? lk[4] : 0) | 0) % AV.length) + '.jpg';
const me = { n: '', lk: store.get('lk', [0, 6, 2, 3, 0]), x: 1000, y: 820, f: 1, mv: false, t: 0 };
if (me.lk.length < 5) me.lk[4] = 0;
let mode = 'title'; // title | net | solo
let hostAway = false, joined = false, G = R.lobby(), roomCode = 'design';
let Y = [], myY = null, myTasks = [], done = new Set(), bellLeft = 1, curseReady = 0, powReady = 0, wasDead = false;
let modal = null, voteSel = null, voted = false, meetEnd = 0, chatLog = [], chatSeen = new Set();
let cuK = 0, callK = 0, pwK = 0, sayK = 0, lastHostG = null, wasHost = false, bellRing = 0;
const disp = new Map(), reveal = new Map(), rvSeen = new Map(), disguise = new Map(), dzSeen = new Set();
let RLm = {}, myRole = null, kattUsed = false, tested = {}, dzReady = 0, sabReady = 0, pathReady = 0, vedaReady = 0, flashT = 0, nextBolt = 0;
const parts = [], floats = [];
const FX = { frozen: 0, blind: 0, confuse: 0, invert: 0, slowed: 0, rage: 0, mutedFor: -1, push: { x: 0, y: 0 } };
const fogs = [], fires = [], traps = [], blastWarn = [], invisU = new Map(), spSeen = new Set();
let dancing = false;
let myD = 0;
const IMG = { face: [], body: [] };
for (const [i, id] of Object.entries(R.ART)) { const f = new Image(); f.src = 'img/' + id + '-face.jpg'; IMG.face[i] = f; }
const myPowers = () => myY != null ? R.demonPowers([Net.myId, myY]) : [];
const POW = i => { const id = myPowers()[i || 0]; return id ? R.POWERS[id] : null; };
const powId = i => myPowers()[i || 0] || '';
const demonName = (d, si) => sanniOf(si != null && si >= 0 ? si : d)[0];
function demonImg(i, kind, size, spin) {
  i = i | 0; const id = R.ART[i];
  if (!id) { const m = A.maskCanvas(i, size); if (spin) m.classList.add('spin'); return m; }
  const im = document.createElement('img'); im.src = 'img/' + id + '-' + kind + '.jpg'; im.alt = sanniOf(i)[1];
  im.style.cssText = kind === 'face' ? `width:${size}px;height:${size}px;object-fit:cover;border-radius:50%;border:4px solid #e0402b;box-shadow:0 10px 40px rgba(224,64,43,.5)` : `width:${size}px;max-width:70vw;height:auto;border-radius:16px;border:3px solid #f4a300;box-shadow:0 10px 30px rgba(0,0,0,.5)`;
  if (spin) im.classList.add('spin'); return im;
}
let powReady2 = 0;
function fireBlocked(x, y) { const now = performance.now(); for (const f of fires) if (f.until > now && Math.abs(Math.hypot(x - f.x, y - f.y) - f.r) < 16) return true; return false; }
function inFog(p) { const now = performance.now(); return fogs.some(f => f.until > now && Math.hypot(p.x - f.x, p.y - f.y) < f.r); }
function isInvis(id) { const u = invisU.get(id); return u && u > performance.now(); }
function applySpell(cid, sp) {
  const now = performance.now(), mine = cid === Net.myId;
  const cpos = mine ? me : (disp.get(cid) || { x: sp.x, y: sp.y });
  const elig = mode === 'net' && !amYaka() && !amDead() && inPl(Net.myId);
  const tpos = sp.v ? (sp.v === Net.myId ? me : disp.get(sp.v)) : null;
  const seen = p => p && dist(p, me) < visionR() + 60;
  const t = sp.t;
  if (t === 'freeze' || t === 'blind' || t === 'confuse' || t === 'madness' || t === 'mute' || t === 'hasten') {
    if (tpos && seen(tpos)) burst(tpos.x, tpos.y - 30, { freeze: '#b98a2c', blind: '#9fb8c9', confuse: '#e0782a', madness: '#c43a8a', mute: '#7d8186', hasten: '#ff3b3b' }[t], 26, { v: 120 });
    if (sp.v === Net.myId && elig) {
      if (t === 'freeze') { FX.frozen = now + 5000; toast('බඩ රිදුම! හෙල්ලෙන්න බැහැ', '#e9c46a'); }
      if (t === 'blind') { FX.blind = now + 10000; toast('ඇස් පේන්නේ නැහැ!', '#9fb8c9'); }
      if (t === 'confuse') { FX.confuse = now + 12000; toast('හැමෝම එක වගේ…', '#e0782a'); }
      if (t === 'madness') { FX.invert = now + 10000; toast('පිස්සු! පාලනය අනිත් පැත්තට', '#ff8ad0'); }
      if (t === 'mute') { FX.mutedFor = (G.mid || 0) + 1; toast('ඔයා ගොළු වුණා… ඊළඟ සභාවේ කතා කරන්න බැහැ', '#c9c9c9'); }
      shake(7, .4); SFX.curse();
    }
    if (Net.kind === 'bots') botSpell(sp);
    return;
  }
  if (t === 'wind' || t === 'pull') {
    if (seen(cpos) && dist(me, sp) < 400) eventStrip('storm', t === 'wind' ? 'වාත සුළඟ' : 'ජල සුළිය', '', '#c9d8ff');
    if (seen(cpos)) { for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r = t === 'wind' ? 30 : 220; parts.push({ x: sp.x + Math.cos(a) * r, y: sp.y - 20 + Math.sin(a) * r * .6, vx: Math.cos(a) * (t === 'wind' ? 320 : -320), vy: Math.sin(a) * (t === 'wind' ? 200 : -200), life: 1, dec: 1.4, col: t === 'wind' ? '#d9d2ff' : '#6fb8ff', r: 4 }); } SFX.whoosh(); }
    if (elig && dist(me, sp) < 250) { const dx = me.x - sp.x, dy = me.y - sp.y, d = Math.hypot(dx, dy) || 1, k = t === 'wind' ? 900 : -Math.min(900, d * 4); FX.push.x += dx / d * k; FX.push.y += dy / d * k; shake(6, .3); }
    if (Net.kind === 'bots') botSpell(sp);
    return;
  }
  if (t === 'rage') { if (mine) FX.rage = now + 6000; if (seen(cpos)) burst(cpos.x, cpos.y - 20, '#ff6a2a', 30, { v: 160 }); return; }
  if (t === 'fog') { fogs.push({ x: sp.x, y: sp.y, r: 240, until: now + 20000 }); if (dist(me, sp) < 400) eventStrip('fog', 'සෙම් මීදුම', 'කිසිවක් පේන්නේ නැහැ…', '#dfe6ee'); return; }
  if (t === 'fire') { fires.push({ x: sp.x, y: sp.y, r: 80, until: now + 12000 }); if (seen(cpos)) { SFX.whoosh(); shake(4, .3); eventStrip('fire', 'ගිනි වළල්ල', 'ගිනිජාල සන්නිය', '#ffb347'); } return; }
  if (t === 'trap') { traps.push({ x: sp.x, y: sp.y, until: now + 60000, by: cid }); return; }
  if (t === 'blast') { blastWarn.push({ x: sp.x, y: sp.y, at: now + 2000 }); return; }
  if (t === 'invis') { invisU.set(cid, now + 8000); if (seen(cpos)) burst(cpos.x, cpos.y - 20, '#4b2d63', 30, { v: 90 }); return; }
  if (t === 'possess') {
    if (sp.v === Net.myId && elig) { burst(me.x, me.y - 20, '#7a1f2b', 30, { v: 120 }); me.x = sp.x; me.y = sp.y; cam.x = me.x; cam.y = me.y; toast('කිසියම් බලයක් ඔයාව වෙන තැනකට ඇදලා ගෙනිච්චා!', '#ff9d8a'); shake(8, .4); SFX.whoosh(); }
    if (Net.kind === 'bots') botSpell(sp);
    return;
  }
  if ((t === 'dark' || t === 'slow' || t === 'snake') && seen(cpos)) burst(cpos.x, cpos.y - 20, '#2f6b4a', 20, { v: 90 });
}
let shakeT = 0, shakeM = 0;
function shake(m, d) { shakeM = Math.max(shakeM, m); shakeT = Math.max(shakeT, d); }
function burst(x, y, col, n, opt) {
  opt = opt || {};
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (opt.v || 120) * (.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (opt.up || 0), life: 1, dec: .6 + Math.random() * .8, col, r: (opt.r || 4) * (.5 + Math.random()) }); }
}
function floatText(x, y, t, col) { floats.push({ x, y, t, col: col || '#ffd677', life: 1 }); }
const hostMem = {};
let npcs = [];

const plOf = id => (G.pl || []).find(q => q[0] === id);
const plName = id => { const p = plOf(id); return p ? p[1] : '?'; };
const plLook = id => { const p = plOf(id); return p ? p[2] : [0, 0, 1, 0]; };
const inPl = id => !!plOf(id);
const isDead = id => (G.dead || []).includes(id);
const amDead = () => mode === 'net' && G.ph !== 'lobby' && (!inPl(Net.myId) || isDead(Net.myId));
const amYaka = () => !!myY;
const cursedE = id => (G.cur || []).find(e => e[0] === id);
const playing = () => mode === 'solo' || (mode === 'net' && (G.ph === 'play' || G.ph === 'meet' || G.ph === 'ej'));
const sanniOf = i => R.SANNI[i] || R.SANNI[0];

// ---------------- start screen ----------------
{
  const gal = $('#gal');
  R.SANNI.forEach((sn, i) => {
    const P = R.POWERS[sn[2]], fig = document.createElement('button'); fig.type = 'button'; fig.className = 'gc' + (R.ART[i] ? '' : ' soon'); fig.dataset.i = i;
    if (R.ART[i]) { const im = document.createElement('img'); im.src = 'img/' + R.ART[i] + '-body.jpg'; im.alt = sn[1]; im.loading = 'lazy'; fig.appendChild(im); }
    else { const w = document.createElement('div'); w.className = 'gm'; w.appendChild(A.maskCanvas(i, 120)); fig.appendChild(w); }
    fig.insertAdjacentHTML('beforeend', `<span class="gt"><b>${esc(sn[0])}</b><i>${esc(P.n)}</i>${R.ART[i] ? '' : '<em>චිත්‍රය ඉක්මනින්</em>'}</span>`);
    gal.appendChild(fig);
  });
  gal.onclick = e => { const b = e.target.closest('button.gc'); if (b) openCodex(+b.dataset.i); };
}
const pv = $('#pv').getContext('2d');
function opts(el, items, cur, cb, sw) {
  el.innerHTML = items.map((it, i) => sw ? `<button type="button" data-i="${i}" aria-pressed="${i === cur}" style="background:${it}" aria-label="colour ${i + 1}"></button>` : `<button type="button" data-i="${i}" aria-pressed="${i === cur}">${esc(it)}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; cb(+b.dataset.i); SFX.tap(); };
}
function drawOpts() {
  opts($('#oStyle'), A.STYLES, me.lk[0], i => { me.lk[0] = i; if (i === 1 && me.lk[3] === 0) me.lk[3] = 1; drawOpts(); });
  opts($('#oHair'), A.HAIRS, me.lk[3], i => { me.lk[3] = i; drawOpts(); });
  opts($('#oCloth'), A.CLOTH, me.lk[1], i => { me.lk[1] = i; drawOpts(); }, 1);
  opts($('#oSkin'), A.SKIN, me.lk[2], i => { me.lk[2] = i; drawOpts(); }, 1);
  const ai = (me.lk[4] | 0) % AV.length, A0 = AV[ai];
  $('#avCards').innerHTML = AV.map((a, i) => `<button type="button" class="ccard" data-i="${i}" aria-pressed="${ai === i}"><img src="img/av${i}.jpg" alt=""><b>${esc(a.n)}</b><small>${esc(a.ab[3])}</small></button>`).join('');
  $('#csBig').src = 'img/av' + ai + '.jpg'; $('#csName').textContent = A0.n; $('#csDesc').textContent = A0.d;
  $('#csAbl').innerHTML = [0, 2, 4].map(k => `<div><span>${Icons.svg(A0.ab[k], 16)}</span>${esc(A0.ab[k + 1])}</div>`).join('');
  $('#avB').style.backgroundImage = `url(${avSrc(me.lk)})`;
  store.set('lk', me.lk);
}
$('#avCards').onclick = e => { const b = e.target.closest('.ccard'); if (!b) return; const i = +b.dataset.i; me.lk = [...AV[i].lk, i]; SFX.tap(); drawOpts(); };
$('#yCards').innerHTML = R.SANNI.map((sn, i) => `<button type="button" class="ccard" data-i="${i}">${R.ART[i] ? `<img src="img/${R.ART[i]}-face.jpg" alt="" loading="lazy">` : ''}<b>${esc(sn[0].replace(' සන්නිය', ''))}</b></button>`).join('');
$('#yCards').onclick = e => { const b = e.target.closest('.ccard'); if (b) openCodex(+b.dataset.i); };
$('#chars .tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const x of $('#chars .tabs').children) x.classList.toggle('act', x === b); $('#chV').classList.toggle('hide', b.dataset.t !== 'v'); $('#chY').classList.toggle('hide', b.dataset.t !== 'y'); };
$('#avB').onclick = () => { $('#chars').classList.remove('hide'); };
$('#tabV').innerHTML = Icons.svg('confuse', 20) + '<span>ගැමියන්</span>'; $('#tabY').innerHTML = Icons.svg('curse', 20) + '<span>යක්කු · සන්නි 18</span>';
$('#chBack').onclick = () => $('#chars').classList.add('hide');
$('#chOk').onclick = () => { $('#chars').classList.add('hide'); SFX.tap(); if (mode === 'net' && joined && G.ph === 'lobby') { Net.set({ lk: me.lk }); lobDirty = true; } };
$('#howB').onclick = () => openOv('#how'); $('#howX').onclick = () => closeOv('#how');
// ---- main menu & loading screen ----
{
  const ico = (id, ic) => { const e = $(id); if (e) e.innerHTML = Icons.svg(ic, 24); };
  ico('#oiOn', 'confuse'); ico('#oiYk', 'curse'); ico('#oiSo', 'use'); ico('#oiFs', 'fs'); ico('#oiCh', 'disguise'); ico('#oiBk', 'eye'); ico('#oiHw', 'report');
  $('#fsB').innerHTML = Icons.svg('fs', 22); $('#backB').innerHTML = Icons.svg('back', 24);
  const sndIcon = () => { $('#sndM').innerHTML = soundOn ? Icons.svg('bell', 22) : Icons.svg('mute', 22); $('#sndB').innerHTML = soundOn ? Icons.svg('bell', 20) : Icons.svg('mute', 20); $('#sndT').classList.toggle('on', soundOn); };
  const flip = () => { soundOn = !soundOn; store.set('snd', soundOn); sndIcon(); if (soundOn) { ac(); SFX.bell(); } };
  sndIcon(); $('#sndM').onclick = flip; $('#sndT').onclick = flip; $('#sndB').onclick = flip;
  $('#quitB').innerHTML = Icons.svg('back', 20);
  const sheet = id => { for (const x of ['#playS', '#setS', '#testS']) $(x).classList.toggle('hide', x !== id); };
  for (const x of ['#playS', '#setS', '#testS']) $(x).onclick = e => { if (e.target === $(x)) $(x).classList.add('hide'); };
  $('#playB').onclick = () => { ac(); SFX.drum(); $('#onlineB').click(); };
  $('#setB').onclick = () => { ac(); SFX.tap(); sheet('#setS'); };
  $('#exitB').onclick = () => { SFX.tap(); try { window.close(); } catch (e) {} setTimeout(() => notify({ t: 'පිටවීමට', s: 'ෆෝන් එකේ home බොත්තම ඔබන්න', ic: 'back' }), 300); };
  $('#onlineB').onclick = () => { goLand(); sheet(null); $('#menu').classList.add('hide'); };
  for (const id of ['#yakaB', '#soloB']) $(id).addEventListener('click', () => { sheet(null); $('#menu').classList.add('hide'); });
  $('#chB').addEventListener('click', () => sheet(null)); $('#bookT').addEventListener('click', () => sheet(null)); $('#howB').addEventListener('click', () => sheet(null));
  $('#fsT').onclick = () => { goLand(); sheet(null); };
  $('#testB').onclick = () => { SFX.tap(); sheet('#testS'); };
  // Test run is hidden: only unlocked on this device via ?test link or 7 taps on the Settings title
  try { const q = new URLSearchParams(location.search).get('test'); if (q === '1') store.set('dev', true); if (q === '0') store.set('dev', false); } catch (e) {}
  const devUI = () => { const on = !!store.get('dev', false); $('#testB').classList.toggle('hide', !on); $('#newB').classList.toggle('hide', !on); }; devUI();
  { let n = 0, last = 0; $('#setH').addEventListener('click', () => { const now = Date.now(); n = now - last < 700 ? n + 1 : 1; last = now; if (n >= 7) { n = 0; const on = !store.get('dev', false); store.set('dev', on); devUI(); SFX.tap(); notify({ t: on ? 'Test run ON' : 'Test run OFF', s: on ? 'මේ ෆෝන් එකේ විතරයි' : 'සැඟවුණා', ic: 'use' }); } }); }
  ico('#oiTs', 'use');
  $('#chB').onclick = () => $('#chars').classList.remove('hide');
  $('#backB').onclick = () => { $('#menu').classList.remove('hide'); };
  const layoutMenu = () => { const m = $('#mma'), W = LW(), H = LH(), r = 941 / 1672; let w = Math.max(W, H / r), h = w * r; m.style.width = w + 'px'; m.style.height = h + 'px'; m.style.top = Math.max(H - h, Math.min(0, H - h * .93)) + 'px'; };
  layoutMenu(); addEventListener('resize', layoutMenu);
  const ms = store.get('stats', null); $('#mStats').textContent = ms && ms.g ? `සෙල්ලම් ${ms.g} · දිනුම් ${ms.w} · යකා ලෙස ${ms.yw}` : 'ගමේ යකා කවුද?';
  if (location.hash.length > 1) $('#menu').classList.add('hide'); // invite links go straight to the join screen
  // loading: preload the art, then reveal the main menu
  const TIPS = ['ලෙඩ වුණොත් තව කෙනෙක් එක්ක තොවිල් මඩුවට දුවන්න', 'යකා නටන්න ආවොත් යක් සාන්තිය කැළඹෙනවා', 'අකුණු ගහන තත්පරයට මුළු ගමම පේනවා', 'කට්ටඩිරාළට එක වතාවක් යකෙක්ව අල්ලන්න පුළුවන්', 'එකට කෑම තනියම කරන්න බැහැ', 'මහා පහන නිවුණොත් දෙදෙනෙක් පන්සලට යන්න ඕනේ', 'වෙස් මාරු කරපු යකා වෙන කෙනෙක් වගේ පේනවා'];
  let ti = Math.floor(Math.random() * TIPS.length); const tip = () => { $('#ltip').textContent = TIPS[ti++ % TIPS.length]; }; tip(); const tiv = setInterval(tip, 2200);
  const list = ['img/menu-bg.jpg', 'img/env-square.jpg', 'img/env-path.jpg', 'img/env-shrine.jpg', 'img/av0.jpg', 'img/av1.jpg', 'img/av2.jpg', 'img/av3.jpg', ...Object.values(R.ART).map(id => 'img/' + id + '-face.jpg')];
  let n = 0; const t0 = performance.now();
  const step = () => { n++; const p = Math.round(n / list.length * 100); $('#lbar').style.width = p + '%'; $('#lpct').textContent = p + '%'; if (n === list.length) finish(); };
  const finish = () => { const wait = Math.max(0, 1600 - (performance.now() - t0)); setTimeout(() => { clearInterval(tiv); $('#load').classList.add('out'); setTimeout(() => $('#load').remove(), 700); }, wait); };
  for (const src of list) { const im = new Image(); im.onload = im.onerror = step; im.src = src; }
  setTimeout(() => { if (document.getElementById('load')) { n = list.length - 1; step(); } }, 12000);
}
$('#bookT').onclick = () => openCodex(0);
function goLand() {
  try {
    const el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen;
    if (rq && !document.fullscreenElement) { const pr = rq.call(el, { navigationUI: 'hide' }); if (pr && pr.then) pr.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }).catch(() => {}); }
    else if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
  } catch (e) {}
}
$('#fsB').onclick = goLand; $('#rotB').onclick = goLand;
addEventListener('pointerdown', function firstLand() { removeEventListener('pointerdown', firstLand, true); if (ROT || matchMedia('(display-mode: browser)').matches) goLand(); }, true);
drawOpts();
{
  let pf = 1, pt = 0;
  const pvLoop = ts => {
    if (mode !== 'title') return;
    pt = ts / 1000; pv.setTransform(1, 0, 0, 1, 0, 0); pv.clearRect(0, 0, 192, 240);
    pv.setTransform(2.4, 0, 0, 2.4, 0, 0);
    const walking = (pt % 6) < 4; if (Math.floor(pt / 6) % 2) pf = -1; else pf = 1;
    A.villager(pv, 40, 86, me.lk, { f: pf, mv: walking, t: pt, seed: 1 });
    requestAnimationFrame(pvLoop);
  };
  requestAnimationFrame(pvLoop);
}
$('#nm').value = store.get('name', '');
const hashRoom = decodeURIComponent((location.hash || '').slice(1)).toLowerCase().replace(/[^a-z0-9-]/g, '');
$('#rc').value = hashRoom ? hashRoom.toUpperCase() : '';
if (hashRoom) {
  const goJoin = () => { $('#menu').classList.add('hide'); $('#stMsg').textContent = 'කාමරය ' + hashRoom.toUpperCase() + ' — නම දාලා "කාමරයට යන්න" ඔබන්න.'; };
  const w = setInterval(() => { if (!document.getElementById('load') || $('#load').classList.contains('out')) { clearInterval(w); goJoin(); } }, 200);
}

let roomNS = null, transport = null;
(async () => {
  const jb = $('#joinB'), st = $('#stMsg');
  const params = new URLSearchParams(location.search);
  if (params.has('local')) transport = 'local';
  else {
    let c = null;
    for (let i = 0; i < 15 && !(window.claude && window.claude.use); i++) await new Promise(r => setTimeout(r, 100));
    if (window.claude && window.claude.use) {
      try { roomNS = await Promise.race([window.claude.use('room'), new Promise(r => setTimeout(() => r(null), 8000))]); } catch (e) { roomNS = null; }
    }
    transport = roomNS ? 'room' : 'mesh';
  }
  if (transport) { jb.disabled = false; $('#newB').disabled = false; jb.textContent = 'කාමරයට යන්න'; st.textContent = transport === 'local' ? 'Local test mode — එකම browser එකේ tabs කිහිපයක්.' : ''; }
  else { jb.textContent = 'Online play දැන් බැහැ'; st.textContent = 'Internet සම්බන්ධතාව බලන්න. පුහුණු mode එක වැඩ.'; }
})();

const CODE_CH = 'abcdefghjkmnpqrstuvwxyz23456789';
const newCode = () => Array.from({ length: 5 }, () => CODE_CH[Math.floor(Math.random() * CODE_CH.length)]).join('');
let roomHost = null;
function closeRoom(msg) {
  try { sessionStorage.setItem('sanniMsg', msg); } catch (e) {}
  toast(msg, '#ff9d8a'); setTimeout(() => { location.hash = ''; location.reload(); }, 2200);
}
try { const m = sessionStorage.getItem('sanniMsg'); if (m) { sessionStorage.removeItem('sanniMsg'); setTimeout(() => { $('#stMsg').textContent = m; }, 400); } } catch (e) {}
$('#newB').onclick = () => { if (store.get('dev', false)) go(true); };
$('#form').addEventListener('submit', e => { e.preventDefault(); go(false); });
async function go(create) {
  ac(); goLand();
  const n = $('#nm').value.trim().slice(0, 12), st = $('#stMsg');
  if (!n) { st.textContent = 'නමක් දාන්න.'; $('#nm').focus(); return; }
  if (create) roomCode = newCode();
  else {
    roomCode = $('#rc').value.trim().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
    if (!roomCode) { st.textContent = 'යාළුවා දුන්නු කාමර කේතය දාන්න, නැත්නම් "අලුත් කාමරයක්" ඔබන්න.'; $('#rc').focus(); return; }
  }
  store.set('name', n);
  $('#joinB').disabled = true; $('#newB').disabled = true; st.textContent = create ? 'කාමරය හදමින්…' : 'කාමරය හොයමින්…';
  me.n = n;
  try {
    if (transport === 'room') await Net.joinRoom(roomNS, roomCode);
    else if (transport === 'local') await Net.joinLocal(roomCode);
    else await Net.joinMesh(roomCode);
  } catch (er) {
    st.textContent = 'සම්බන්ධ වෙන්න බැරි වුණා. Internet එක බලලා ආයෙ try කරන්න.'; console.warn(er);
    $('#joinB').disabled = false; $('#newB').disabled = false; return;
  }
  // find the live room (its host publishes the game state)
  const findHost = () => { for (const [id, s] of Net.states) if (id !== Net.myId && s && s.g && s.n) return [id, s]; return null; };
  let found = null;
  // a host who just went to WhatsApp to send the link is paused for a while: keep waiting for them
  const t0 = Date.now(), until = t0 + (create ? 1500 : 60000);
  while (Date.now() < until && !(found = findHost())) {
    if (!create) { const s = Math.round((Date.now() - t0) / 1000); st.textContent = s < 4 ? 'කාමරය හොයමින්…' : 'Host එනකම් බලාගෙන ඉන්නවා… (' + s + 's) — Host ට game එක open කරලා තියන්න කියන්න'; }
    await new Promise(r => setTimeout(r, 250));
  }
  if (create && found) { closeRoom('කේතය වෙන කාමරයකට ගැටුණා. ආයෙ "අලුත් කාමරයක්" ඔබන්න.'); return; }
  if (!create) {
    if (!found) { closeRoom('"' + roomCode.toUpperCase() + '" කියලා කාමරයක් නැහැ, නැත්නම් ඒක වැසිලා. Host ගෙන් අලුත් කේතයක් ඉල්ලන්න.'); return; }
    if (!found[1].g || found[1].g.ph !== 'lobby') { closeRoom('ඒ කාමරයේ ක්‍රීඩාව දැනටමත් පටන් අරන්. අලුතින් එකතු වෙන්න බැහැ.'); return; }
  }
  roomHost = create ? null : found[0];
  try { if (!/claude/.test(location.host)) history.replaceState(null, '', '#' + roomCode.toUpperCase()); } catch (e2) {}
  mode = 'net'; spawnAround(); enterGame();
  Net.onChange = onNet;
  Net.onLost = () => closeRoom('Host ගියා — කාමරය වැසුණා. අලුත් කාමරයක් හදන්න.');
  let maxT = 0; for (const [, s] of Net.states) if (s && typeof s.t === 'number') maxT = Math.max(maxT, s.t);
  me.t = Math.max(Date.now(), maxT + 1);
  Net.set({ n: me.n, lk: me.lk, t: me.t, x: Math.round(me.x), y: Math.round(me.y), f: me.f });
  if (create) roomHost = Net.myId;
  if (create) setTimeout(openInvite, 900);
  // the room lives only while its host is here; once the host leaves nobody can use the code again
  setInterval(() => {
    if (roomHost && roomHost !== Net.myId && !Net.states.has(roomHost)) { roomHost = null; closeRoom('Host ගියා — කාමරය වැසුණා. අලුත් කාමරයක් හදන්න.'); return; }
    // host paused (switched app / weak signal): tell everyone to wait instead of throwing them out
    const hs = roomHost && roomHost !== Net.myId && Net.seenAt.get(roomHost), away = hs && Date.now() - hs > 5000;
    if (away && !hostAway) { hostAway = true; if ($('#hud').classList.contains('hide')) toast('Host නැවතිලා — ආපහු එනකම් ටිකක් ඉන්න…', '#ffd27a'); else notify({ t: 'Host නැවතිලා', s: 'Host ආපහු එනකම් ටිකක් ඉන්න…', ic: 'bell', ms: 4000 }); }
    else if (!away && hostAway) { hostAway = false; notify({ t: 'Host ආපහු ආවා', s: 'දිගටම සෙල්ලම් කරන්න', ic: 'bell', ms: 2200 }); }
    // late arrivals during a round are turned away by the host's state
  }, 1000);
  joined = true; onNet();
}

$('#soloB').addEventListener('click', () => {
  ac(); goLand(); me.n = $('#nm').value.trim().slice(0, 12) || 'මම'; store.set('name', me.n);
  mode = 'solo'; Net.myId = 'me';
  G = { ph: 'play', gid: 'solo', pl: [['me', me.n, me.lk]], dead: [], bodies: [], cur: [], tp: 0, mid: 0, cfg: R.DEF_CFG };
  myY = null; Y = [];
  myTasks = R.TASKS.slice(); done = new Set();
  spawnAround(); enterGame(); renderHUD();
  showReveal(true);
});
$('#quitB').onclick = () => location.reload();
// Test run: tap an activity in the list to try it straight away
$('#tlist').addEventListener('click', e => { if (mode !== 'solo') return; const li = e.target.closest('li[data-t]'); if (!li) return; const t = R.TASKS.find(x => x.id === li.dataset.t); if (t) openTask(t); });


function enterGame() { if (LH() < 520) $('#tl').open = false; $('#start').classList.add('hide'); $('#hud').classList.remove('hide'); cam.x = me.x; cam.y = me.y; renderHUD(); }
function spawnAround(i, n) {
  const a = n ? i / n * Math.PI * 2 : Math.random() * Math.PI * 2;
  for (let r = 130; r < 400; r += 30) { const x = R.P.amb.x + Math.cos(a) * r, y = R.P.amb.y + 40 + Math.sin(a) * r * .7; if (!R.blocked(x, y)) { me.x = x; me.y = y; return; } }
  me.x = R.P.amb.x; me.y = R.P.amb.y + 130;
}

// ---------------- network ----------------
function onNet() {
  const host = Net.isHost() && joined;
  if (host && !wasHost) commit(JSON.parse(JSON.stringify(G)), true);
  wasHost = host;
  if (!host && Net.hostId) {
    const hs = Net.states.get(Net.hostId); const g = hs && hs.g;
    if (g && g.v !== (lastHostG && lastHostG.v)) { lastHostG = g; applyG(g); }
  }
  // mask flashes & meeting chat
  for (const [id, s] of Net.states) {
    if (s && s.sp && s.sp.g === G.gid && G.ph === 'play') { const k = id + ':' + s.sp.k; if (!spSeen.has(k)) { spSeen.add(k); applySpell(id, s.sp); } }
    if (s && s.dz && s.dz.g === G.gid) { const k = id + ':' + s.dz.k; if (!dzSeen.has(k)) { dzSeen.add(k); disguise.set(id, { as: s.dz.as, until: performance.now() + s.dz.d * 1000 }); const d = id === Net.myId ? me : disp.get(id); if (d) burst(d.x, d.y - 20, '#c9a06a', 18, { v: 90 }); } }
    if (!s || id === Net.myId) continue;
    if (s.rv && s.rv[0] === G.gid) { const k = id + ':' + s.rv[1]; if (!rvSeen.has(k)) { rvSeen.set(k, 1); const y = Y.find(q => q[0] === id); reveal.set(id, { until: performance.now() + 1400, idx: y ? y[1] : (s.rv[2] | 0), d: y ? y[1] : (s.rv[2] | 0) }); } }
    if (s.say && G.ph === 'meet' && s.say[2] === G.mid && s.say[3] === G.gid) { const k = id + ':' + s.say[0]; if (!chatSeen.has(k)) { chatSeen.add(k); chatLog.push([id, String(s.say[1]).slice(0, 80)]); renderChat(); } }
  }
  lobDirty = true;
}
function commit(n, force) {
  if (!force && JSON.stringify(n) === JSON.stringify(G)) return;
  n.v = (G.v || 0) + 1; applyG(n); Net.set({ g: n });
}
let lastTick = performance.now();
setInterval(() => {
  const now = performance.now(), dt = now - lastTick; lastTick = now;
  if (mode !== 'net' || !joined || !Net.isHost()) return;
  const PS = new Map(); for (const [id, s] of Net.states) if (s && s.n) PS.set(id, s);
  commit(R.hostStep(G, PS, Date.now(), hostMem, dt));
}, 200);

function applyG(n) {
  const o = G; G = n;
  if (n.ph === 'play' && n.gid !== o.gid) startGame();
  if (n.ph === 'play' && o.ph === 'ej' && n.gid === o.gid) { const i = (G.pl || []).findIndex(q => q[0] === Net.myId); spawnAround(Math.max(0, i), (G.pl || []).length || 1); closeOv('#res'); curseReady = Math.max(curseReady, Date.now() + 8000); }
  if (n.ph === 'meet' && (o.ph !== 'meet' || o.mid !== n.mid)) openMeeting();
  if (n.ph === 'meet') renderMeeting();
  if (n.ph !== 'meet') closeOv('#meet');
  if (n.ph !== 'play' && dancing) { dancing = false; Net.set({ rt: null }); }
  if (n.ph === 'ej' && (o.ph !== 'ej' || o.mid !== n.mid)) showEject();
  if (n.ph === 'end' && o.ph !== 'end') showEnd();
  if (n.ph === 'lobby' && o.ph !== 'lobby') { Net.set({ rd: null }); closeOv('#res'); closeOv('#meet'); closeTask(); myY = null; Y = []; myTasks = []; wasDead = false; spawnAround(); }
  if (n.fx && (!o.fx || o.fx.id !== n.fx.id)) { eventStrip(n.fx.t === 'dark' ? 'storm' : 'path', n.fx.t === 'dark' ? 'දේව අඳුර' : 'කොර බර', n.fx.t === 'dark' ? 'ගම අඳුරේ ගිලුණා' : 'ගමේ හැමෝගෙම කකුල් බර වුණා', '#c79bff'); SFX.curse(); }
  if (n.cures && n.cures !== o.cures && n.gid === o.gid) { toast(n.lastCure === Net.myId ? 'ඔයා සුව වුණා!' : plName(n.lastCure) + ' සුව වුණා!', '#8ff0a4'); SFX.heal(); }
  const mc = cursedE(Net.myId), oc = (o.cur || []).find(e => e[0] === Net.myId);
  if (mc && !oc && n.gid === o.gid) { jumpScare(mc[3] | 0); }
  if (n.gid === o.gid) {
    for (const e of n.cur || []) if (!(o.cur || []).some(q => q[0] === e[0])) { const d = e[0] === Net.myId ? me : disp.get(e[0]); if (d) { burst(d.x, d.y - 24, '#a35cff', 30, { v: 150, r: 5 }); if (dist(d, me) < visionR()) shake(6, .35); } }
    for (const id of n.dead || []) if (!(o.dead || []).includes(id)) { const d = id === Net.myId ? me : disp.get(id); if (d) burst(d.x, d.y - 20, '#dfe8ff', 26, { v: 60, up: 90, r: 5 }); }
    if (n.sab && !o.sab) { SFX.alarm(); shake(5, .4); eventStrip('shrine', 'මහා පහන නිවිලා!', amYaka() ? 'කාටවත් ආයෙ දල්වන්න ඉඩ දෙන්න එපා' : 'දෙදෙනෙක් ඉක්මනට පන්සලේ පහන ළඟට', '#c79bff'); }
    if (!n.sab && o.sab && n.ph === 'play') { toast('පහන ආයෙ දැල්වුණා!', '#ffd677'); SFX.heal(); burst(R.P.lamp.x, R.P.lamp.y - 40, '#ffd677', 40, { v: 160 }); }
    if (n.night && !o.night) { eventStrip('path', 'මැදියම', 'සන්නි බලවත් වෙනවා', '#ff9d8a'); SFX.roll(); }
    if (n.ev && (!o.ev || o.ev.id !== n.ev.id)) { eventStrip('storm', 'කුණාටුව එනවා', 'අකුණු එළියෙන් හැමෝම පේනවා', '#c9d8ff'); nextBolt = performance.now() + 2500; }
    if (n.meds && n.meds !== o.meds) { if (n.lastMed === Net.myId) toast('බෙහෙත් ලැබුණා! +20s', '#8ff0a4'); const d = n.lastMed === Net.myId ? me : disp.get(n.lastMed); if (d) burst(d.x, d.y - 24, '#8ff0a4', 20, { v: 80 }); }
    if (n.rtBad && n.rtBad !== o.rtBad) { toast('තොවිලය කැළඹුණා! නටන අය අතරේ යකෙක් ඉන්නවා!', '#ff9d8a'); shake(10, .5); SFX.scream(); burst(R.P.madu.x, R.P.madu.y - 20, '#ff3b3b', 50, { v: 220 }); if (Net.kind === 'bots') botRiteBad(); }
    if (n.rites && n.rites !== o.rites) { eventStrip('square', 'යක් සාන්තිය සාර්ථකයි', 'ලෙඩ්ඩු සුව වුණා · ගමට ආරක්ෂාව', '#ffd677'); SFX.heal(); SFX.bell(); burst(R.P.madu.x, R.P.madu.y - 30, '#ffd677', 90, { v: 260, up: 60 }); shake(6, .4); }
    if (n.bites && n.bites !== o.bites) { const d = n.lastBite === Net.myId ? me : disp.get(n.lastBite); if (d) burst(d.x, d.y - 10, '#2f6b4a', 30, { v: 140 }); }
    if (n.bl && (!o.bl || o.bl[0] !== n.bl[0])) { const b = { x: n.bl[1], y: n.bl[2] }; if (dist(b, me) < 900) { burst(b.x, b.y - 10, '#ff9a1a', 80, { v: 320, r: 6 }); burst(b.x, b.y - 10, '#ffe08a', 40, { v: 200 }); shake(14, .6); SFX.thunder(); } }
    if (n.cures && n.cures !== o.cures) { const d = n.lastCure === Net.myId ? me : disp.get(n.lastCure); if (d) burst(d.x, d.y - 24, '#ffd677', 40, { v: 140, up: 60 }); }
  }
  const d = amDead();
  if (d && !wasDead && n.ph === 'play' && inPl(Net.myId) && n.gid === o.gid) toast('ඔයා මිය ගියා… දැන් ආත්මයක්', '#ff9d8a');
  wasDead = d;
  renderHUD(); lobDirty = true;
}

function startGame() {
  closeOv('#res'); closeOv('#meet'); closeTask(); $('#reveal').classList.add('hide');
  Y = R.yakas(G); const y = Y.find(q => q[0] === Net.myId); myY = y ? y[1] : null; myD = myY == null ? 0 : myY;
  const seed = [...(G.gid + Net.myId)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0, 7);
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  myTasks = [...R.TASKS.filter(t => t.id !== 'kema').sort(() => r() - .5).slice(0, R.TASK_N - 1), R.TASKS.find(t => t.id === 'kema')];
  RLm = R.roles(G); myRole = RLm[Net.myId] || null;
  done = new Set(); bellLeft = myRole === 'mula' ? 2 : 1; wasDead = false; chatLog = []; chatSeen.clear();
  kattUsed = false; tested = {}; disguise.clear(); dzSeen.clear(); spSeen.clear(); invisU.clear();
  fogs.length = fires.length = traps.length = blastWarn.length = 0; dancing = false;
  Object.assign(FX, { frozen: 0, blind: 0, confuse: 0, invert: 0, slowed: 0, rage: 0, mutedFor: -1, push: { x: 0, y: 0 } });
  dzReady = Date.now() + 20000; sabReady = Date.now() + 30000; pathReady = 0; vedaReady = Date.now();
  const swift = myY != null && sanniOf(myY)[2] === 'swift';
  curseReady = Date.now() + 12000; powReady = Date.now() + 15000; powReady2 = Date.now() + 25000;
  const i = (G.pl || []).findIndex(q => q[0] === Net.myId); spawnAround(Math.max(0, i), (G.pl || []).length || 1);
  Net.set({ td: [G.gid, 0], cu: null, pw: null, call: null, vote: null, say: null, rv: null, dz: null, sb: null, md: null, sp: null, rt: null, x: Math.round(me.x), y: Math.round(me.y) });
  showReveal(false, swift);
}
function showReveal(solo) {
  const rv = $('#reveal'), card = $('#rvCard'), nm = $('#rvName');
  const setPow = (ic, t, d) => { $('#rvPI').innerHTML = Icons.svg(ic, 28); $('#rvPT').textContent = t; $('#rvPD').textContent = d; };
  if (!solo && !inPl(Net.myId)) {
    card.className = 'rvcard v'; $('#rvImg').src = avSrc(me.lk); nm.className = 'rvname v'; nm.innerHTML = Icons.svg('invis', 34) + '<span>බලන්නා</span>';
    $('#rvObj').textContent = 'ඔයා පස්සේ ආපු නිසා මේ වටේ ආත්මයක් විදියට බලන් ඉන්න. ඊළඟ වටයට එකතු වෙන්න පුළුවන්.'; setPow('eye', 'ආත්මය', 'හැමෝම පේනවා, ඒත් කාටවත් උදව් කරන්න බැහැ.');
  } else if (myY != null) {
    const P0 = POW(0) || {}; card.className = 'rvcard'; $('#rvImg').src = R.ART[myY] ? 'img/' + R.ART[myY] + '-body.jpg' : 'img/menu-bg.jpg';
    nm.className = 'rvname'; nm.innerHTML = Icons.svg('curse', 34) + '<span>' + esc(demonName(myD, myY).replace(' සන්නිය', '')) + '</span>';
    const mates = Y.filter(q => q[0] !== Net.myId).map(q => plName(q[0]));
    $('#rvObj').textContent = 'ගැමියෙක් වගේ ඉඳන් හොරෙන් ශාප කරලා ගම ඔබේ පාලනයට ගන්න. වෙස් මාරුව, යක් පාර, මහා පහන නිවීමත් පාවිච්චි කරන්න.' + (mates.length ? ' යක් යාළුවෝ: ' + mates.join(', ') : '');
    setPow(powId(0), 'විශේෂ බලය — ' + (P0.n || ''), P0.d || '');
  } else {
    const ro = !solo && myRole ? R.ROLES[myRole] : null;
    card.className = 'rvcard v'; $('#rvImg').src = avSrc(me.lk); nm.className = 'rvname v';
    nm.innerHTML = Icons.svg(myRole === 'katt' ? 'eye' : myRole === 'veda' ? 'leaf' : myRole === 'mula' ? 'bell' : 'use', 34) + '<span>' + esc(solo ? 'පුහුණුව' : ro ? ro.si : 'ගැමියා') + '</span>';
    $('#rvObj').textContent = solo ? 'කහ ඉලක්ක ළඟට ගිහින් "කරන්න" ඔබලා ගමේ වැඩ ඉවර කරන්න.' : `ගමේ වැඩ ඉවර කරලා සන්නි යක්කු ${Y.length} දෙනා හොයාගෙන ගම් සභාවෙන් පන්නන්න.`;
    if (ro) setPow(myRole === 'katt' ? 'eye' : myRole === 'veda' ? 'leaf' : 'bell', 'විශේෂ හැකියාව', ro.d);
    else setPow('drum', 'ශාන්තිකර්මය', 'ලෙඩ වුණොත් තව කෙනෙක් එක්ක තොවිල් මඩුවට යන්න. තුන්දෙනෙක් නැටුවොත් යක් සාන්තිය.');
  }
  rv.classList.remove('hide'); SFX.drum();
  const gid = G.gid; clearTimeout(showReveal.h); showReveal.h = setTimeout(() => { if (G.gid === gid) rv.classList.add('hide'); }, 14000);
}
$('#rvOk').onclick = () => { $('#reveal').classList.add('hide'); SFX.tap(); };

// ---------------- Sanni book (codex) ----------------
let cdxI = 0;
function openCodex(i) {
  cdxI = (i + R.SANNI.length) % R.SANNI.length; const sn = R.SANNI[cdxI], P = R.POWERS[sn[2]], c = $('#codex');
  const art = R.ART[cdxI];
  c.querySelector('.cb').innerHTML = `<div class="ch"><div><p class="sub" style="margin:0">සන්නි පොත · ${cdxI + 1} / 18</p><h2>${esc(sn[0])}</h2><p class="en" style="margin:0;color:var(--mut)">${esc(sn[1])}</p></div><button class="x" type="button" id="cdxX" aria-label="Close">✕</button></div>
    <div class="cimg" id="cimg">${art ? `<img src="img/${art}-sheet.jpg" alt="${esc(sn[1])} character sheet">` : ''}</div>
    <div class="cpow"><b>${esc(P.n)}</b><span>${esc(P.d)}</span><small>${P.k === 'target' ? 'ළඟ ඉන්න එක ගැමියෙක්ට' : P.k === 'global' ? 'මුළු ගමටම' : 'යකා ඉන්න තැනට'} · cooldown ${P.cd}s</small></div>
    <div class="cnav"><button type="button" id="cdxP">← කලින්</button><button type="button" id="cdxN">ඊළඟ →</button></div>`;
  if (!art) { const w = document.createElement('div'); w.style.cssText = 'display:grid;place-items:center;padding:20px;gap:8px'; w.appendChild(A.maskCanvas(cdxI, 200)); w.insertAdjacentHTML('beforeend', '<p style="margin:0;color:var(--mut)">මේ සන්නියේ character sheet එක ඉක්මනින් එනවා.</p>'); $('#cimg').appendChild(w); }
  else $('#cimg').onclick = () => $('#cimg').classList.toggle('zoom');
  $('#cdxX').onclick = () => c.classList.add('hide');
  $('#cdxP').onclick = () => openCodex(cdxI - 1); $('#cdxN').onclick = () => openCodex(cdxI + 1);
  c.classList.remove('hide');
}

// ---------------- invite ----------------
const PUBLIC_URL = 'https://ktmshyamal.github.io/sanni18/';
function inviteUrl() {
  const C = roomCode.toUpperCase();
  if (/claude/.test(location.host)) return '';
  if (/github\.io$/.test(location.hostname)) return location.origin + location.pathname + '#' + C;
  return PUBLIC_URL + '#' + C;
}
function inviteText() { const u = inviteUrl(); return 'සන්නි 18 සෙල්ලම් කරන්න එන්න! 🥁\nකාමර කේතය: ' + roomCode.toUpperCase() + (u ? '\n' + u : ''); }
function openInvite() {
  $('#ivCode').textContent = roomCode.toUpperCase();
  const u = inviteUrl(); $('#ivUrl').value = u || roomCode.toUpperCase(); $('#ivUrl').classList.toggle('hide', !u);
  $('#ivShare').classList.toggle('hide', !navigator.share);
  $('#invite').classList.remove('hide');
}
$('#ivOk').onclick = () => $('#invite').classList.add('hide');
$('#invite').onclick = e => { if (e.target === $('#invite')) $('#invite').classList.add('hide'); };
$('#ivUrl').onfocus = e => e.target.select();
$('#ivWa').onclick = () => { window.open('https://wa.me/?text=' + encodeURIComponent(inviteText()), '_blank'); };
$('#ivShare').onclick = () => { navigator.share({ title: 'සන්නි 18', text: inviteText() }).catch(() => {}); };
$('#ivCopy').onclick = () => {
  const t = inviteText(), done = () => toast('Copy වුණා — දැන් paste කරලා යවන්න', '#8ff0a4');
  const fb = () => { const el = $('#ivUrl'); el.value = t.replace(/\n/g, ' '); el.focus(); el.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Link එක ඔබාගෙන ඉඳලා copy කරන්න', '#fff'); } };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fb); else fb();
};

// ---------------- lobby ----------------
let lobDirty = true, lobKey = '';
const thumbCache = new Map();
function thumb(lk, dead) { const k = JSON.stringify(lk) + (dead ? 'd' : ''); if (!thumbCache.has(k)) thumbCache.set(k, A.villagerCanvas(lk, 40, dead).toDataURL()); return thumbCache.get(k); }
let lobMin = false;
function renderLobby() {
  const lob = $('#lob');
  if (mode !== 'net' || G.ph !== 'lobby') { lob.classList.add('hide'); lobKey = ''; return; }
  lob.classList.remove('hide');
  const list = [...Net.states].filter(([, s]) => s && s.n);
  const host = Net.isHost() && joined, hs = Net.states.get(Net.hostId), c = G.cfg || R.DEF_CFG;
  const key = JSON.stringify([list.map(([id, s]) => [id, s.n, s.lk, s.rd]), Net.hostId, host, joined, c, lobMin]);
  if (key === lobKey) return; lobKey = key;
  lob.className = lobMin ? 'min' : '';
  if (lobMin) { lob.innerHTML = `<button type="button" class="redbtn" id="lbShow" style="padding:0 26px">ගමට ආව අය · ${list.length} — ආයෙ බලන්න</button>`; $('#lbShow').onclick = () => { lobMin = false; lobDirty = true; renderLobby(); }; return; }
  const ROWS = [['y', [1, 2, 3], 'confuse', 'යක්කු', v => v], ['ct', [30, 40, 60], 'hasten', 'ශාපයෙන් මැරෙන්න', v => v + 's'], ['cd', [20, 30, 45], 'curse', 'ශාප cooldown', v => v + 's'], ['mt', [60, 90, 120], 'bell', 'ගම් සභාව', v => v + 's']];
  const others = list.filter(([id]) => id !== Net.hostId), allReady = others.every(([, s]) => s.rd);
  const cards = list.map(([id, s]) => { const isH = id === Net.hostId, rd = isH || s.rd; return `<div class="pc ${isH ? 'host' : ''}">${isH ? `<span class="tag">♛ host</span>` : ''}<img src="${avSrc(s.lk)}" alt=""><span class="nm">${esc(String(s.n).slice(0, 12))}${id === Net.myId ? ' (ඔයා)' : ''}</span><span class="rd ${rd ? 'y' : 'n'}">${rd ? '✓ සූදානම්' : '… රැඳී ඉන්නවා'}</span></div>`; });
  const slots = Math.max(4, Math.ceil((list.length + 1) / 4) * 4);
  for (let i = list.length; i < slots; i++) cards.push(`<button type="button" class="pc empty inv"><span>+</span><small>යාළුවෙක් එක්කන්න</small></button>`);
  const meReady = !!(Net.states.get(Net.myId) || {}).rd;
  lob.innerHTML = `<div class="lbTop"><button type="button" class="sq" id="lbLeave" aria-label="Leave">${Icons.svg('back', 24)}</button><span class="lbt">${Icons.svg('confuse', 20)} බහු ක්‍රීඩක</span><span class="sp"></span><button type="button" class="sq" id="lbHide" aria-label="Walk in the village">${Icons.svg('path', 24)}</button><button type="button" class="sq" id="bookB" aria-label="Sanni book">${Icons.svg('eye', 24)}</button><button type="button" class="sq" id="lbChar" aria-label="Character">${Icons.svg('disguise', 24)}</button></div>
  <div class="lbMain"><div class="woodp" style="display:grid;grid-template-rows:auto minmax(0,1fr);min-height:0"><div style="text-align:center;margin-top:-14px"><span class="ribbon sm">ක්‍රීඩකයන් · ${list.length}</span></div><div class="pcards">${cards.join('')}</div></div>
  <div class="room parch"><div class="rh"><span class="ribbon sm" style="font-size:16px">කාමරය</span></div>
  <label class="lbl">${Icons.svg('lamp', 14)} කාමර කේතය</label><div class="rcode"><b>${esc(roomCode.toUpperCase())}</b><button type="button" id="shareB" aria-label="Copy invite link">${Icons.svg('possess', 20)}</button></div><button type="button" class="rinv" id="invB">${Icons.svg('report', 18)} යාළුවන්ට link එක යවන්න</button>
  ${ROWS.map(([k, vals, ic, lab, fmt]) => `<div class="srow"><span style="display:grid;place-items:center">${Icons.svg(ic, 18)}</span><button type="button" data-k="${k}" data-d="-1" ${host ? '' : 'disabled'} aria-label="less">◀</button><span>${fmt(c[k])}<small>${lab}</small></span><button type="button" data-k="${k}" data-d="1" ${host ? '' : 'disabled'} aria-label="more">▶</button></div>`).join('')}</div></div>
  <div class="lbBot">${host ? `<button type="button" class="redbtn" id="goB" ${list.length < 3 || !allReady ? 'disabled' : ''}>ආරම්භ කරන්න</button>` : `<button type="button" class="redbtn ${meReady ? 'ready' : ''}" id="rdB">${meReady ? '✓ සූදානම්' : 'සූදානම්'}</button>`}<p>${!joined ? 'සම්බන්ධ වෙමින්…' : host ? (list.length < 3 ? 'අවම 3 දෙනෙක් ඕනේ — + ඔබලා link එක යවන්න' : allReady ? 'හැමෝම සූදානම්!' : 'හැමෝම "සූදානම්" ඔබනකම් ඉන්න') : meReady ? 'Host ' + esc(hs && hs.n || '') + ' පටන් ගන්නකම් ඉන්න' : 'ලෑස්ති නම් "සූදානම්" ඔබන්න'}</p></div>`;
  const rdB = $('#rdB'); if (rdB) rdB.onclick = () => { SFX.drum(); Net.set({ rd: meReady ? null : 1 }); lobDirty = true; };
  const share = openInvite;
  $('#invB').onclick = openInvite;
  $('#shareB').onclick = share; lob.querySelectorAll('.inv').forEach(b => { b.onclick = share; });
  $('#bookB').onclick = () => openCodex(0);
  $('#lbHide').onclick = () => { lobMin = true; lobDirty = true; renderLobby(); };
  $('#lbLeave').onclick = () => location.reload();
  $('#lbChar').onclick = () => { $('#chars').classList.remove('hide'); };
  if (host) {
    lob.querySelectorAll('.srow button').forEach(b => { b.onclick = () => { const row = ROWS.find(r => r[0] === b.dataset.k), vals = row[1]; const i = Math.max(0, Math.min(vals.length - 1, vals.indexOf(c[row[0]]) + (+b.dataset.d))); const n = JSON.parse(JSON.stringify(G)); n.cfg = Object.assign({}, c, { [row[0]]: vals[i] }); SFX.tap(); commit(n); }; });
    const gb = $('#goB'); if (gb) gb.onclick = () => {
      const pl = [...Net.states].filter(([, s]) => s && s.n).map(([id, s]) => [id, String(s.n).slice(0, 12), Array.isArray(s.lk) ? s.lk.slice(0, 5).map(v => v | 0) : [0, 0, 1, 0, 0]]);
      if (pl.length < 3) { toast('අවම 3 දෙනෙක් ඕනේ', '#f4a300'); return; }
      commit(R.startGame(G, pl));
    };
  }
}

// ---------------- HUD ----------------
function renderHUD() {
  const pl = playing();
  $('#prog').classList.toggle('hide', !pl || mode === 'solo');
  $('#pb').style.width = (G.tp || 0) + '%'; $('#pp').textContent = (G.tp || 0) + '%';
  const rc = $('#rolecard');
  if (pl && mode === 'net') {
    const d = amDead(); rc.classList.remove('hide');
    rc.className = 'rc ' + (d ? 'd' : amYaka() ? 'y' : 'g');
    $('#role').textContent = !inPl(Net.myId) ? 'බලන්නා' : d ? 'ආත්මය' + (amYaka() ? ' · යකා' : '') : amYaka() ? demonName(myD, myY) : myRole ? R.ROLES[myRole].si : 'ගැමියා';
    $('#roleLine').textContent = amYaka() ? (POW(0) ? POW(0).n + ' · ශාපයෙන් ගම අල්ලගන්න' : '') : myRole ? R.ROLES[myRole].d.split('.')[0] : 'ගමේ වැඩ ඉවර කරලා යකා හොයාගන්න';
    $('#rcImg').src = amYaka() && R.ART[myY] ? 'img/' + R.ART[myY] + '-face.jpg' : avSrc(me.lk);
  } else rc.classList.add('hide');
  $('#clock').classList.toggle('hide', !(pl && mode === 'net'));
  $('#mini').classList.toggle('hide', !pl);
  $('#mecard').classList.toggle('hide', !pl);
  $('#meImg').src = amYaka() && R.ART[myY] && pl ? 'img/' + R.ART[myY] + '-face.jpg' : avSrc(me.lk); $('#meName').textContent = me.n;
  const al = $('#alive'); al.classList.toggle('hide', !(pl && mode === 'net'));
  if (G.pl) al.innerHTML = Icons.svg('confuse', 16) + ' ' + G.pl.filter(q => !isDead(q[0])).length + ' / ' + G.pl.length;
  const tl = $('#tl');
  if (pl && myTasks.length) {
    tl.classList.remove('hide');
    $('#tlist').innerHTML = (amYaka() ? '<li class="note">බොරු වැඩ — කරනවා වගේ රඟපාන්න!</li>' : '') + myTasks.map(t => `<li data-t="${t.id}" class="${done.has(t.id) ? 'd' : ''}"><div class="tli">${mode === 'solo' ? '<b style="color:#ffd677;float:right">▶</b>' : ''}${esc(t.n)} <span>· ${esc(t.place)}</span></div></li>`).join('');
  } else tl.classList.add('hide');
  $('#bCur').classList.toggle('hide', !(amYaka() && G.ph === 'play'));
  $('#bPow').classList.toggle('hide', !(amYaka() && G.ph === 'play' && !amDead()));
  $('#bPow2').classList.toggle('hide', !(amYaka() && G.ph === 'play' && !amDead() && myPowers().length > 1));
  const yk = amYaka() && G.ph === 'play' && !amDead();
  $('#bDis').classList.toggle('hide', !yk); $('#bSab').classList.toggle('hide', !yk); $('#bPath').classList.toggle('hide', !yk);
  $('#bRole').classList.toggle('hide', !(G.ph === 'play' && !amDead() && (myRole === 'katt' || myRole === 'veda')));
  $('#acts').classList.toggle('hide', !pl);
}
function notify(o) {
  const box = $('#notes'); if (!box || $('#hud').classList.contains('hide')) { return; }
  const el = document.createElement('div'); el.className = 'nt ' + (o.tone || '') + (o.img ? ' big' : '');
  el.innerHTML = `<span class="ni">${o.img ? `<img src="${o.img}" alt="">` : Icons.svg(o.ic || 'report', 22)}</span><div><b>${esc(o.t)}</b>${o.s ? `<small>${esc(o.s)}</small>` : ''}</div>`;
  box.appendChild(el);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, o.ms || 2800);
}
function toast(t, c) {
  const tone = /c79bff|d6b0ff/.test(c || '') ? 'purple' : /8ff0a4|9fe07a/.test(c || '') ? 'green' : /ff9d8a|ff6a5a|e0402b/.test(c || '') ? 'red' : /9fd3ff|c9d8ff/.test(c || '') ? 'blue' : '';
  const ic = tone === 'purple' ? 'curse' : tone === 'green' ? 'leaf' : tone === 'red' ? 'report' : tone === 'blue' ? 'wind' : 'use';
  notify({ t, tone, ic });
}
function openOv(s) { $(s).classList.remove('hide'); }
function closeOv(s) { $(s).classList.add('hide'); }

// ---------------- meeting ----------------
function openMeeting() {
  closeTask(); voteSel = null; voted = false; meetEnd = Date.now() + G.cfg.mt * 1000; chatLog = []; chatSeen.clear(); bellRing = performance.now();
  SFX.bell();
  $('#mh').textContent = G.body ? 'මළ සිරුරක්!' : 'ගම් සභාව';
  $('#ms').textContent = G.body ? plName(G.caller) + ' දැක්කා ' + plName(G.body) + ' මිය ගිහින්' : plName(G.caller) + ' සීනුව ගැහුවා';
  $('#reveal').classList.add('hide');
  $('#mm').textContent = ''; renderChat();
  const sp = $('#splash');
  sp.innerHTML = `<div><div class="bl"></div><h1>${G.body ? 'මළ සිරුරක්!' : 'ගම් සභාව!'}</h1><p>${esc(G.body ? plName(G.caller) + ' දැනුම් දුන්නා' : plName(G.caller) + ' සීනුව ගැහුවා')}</p></div>`;
  sp.classList.remove('hide'); shake(8, .5); SFX.drum(); setTimeout(SFX.drum, 260); setTimeout(SFX.drum, 520);
  const mid = G.mid;
  setTimeout(() => { sp.classList.add('hide'); if (G.ph === 'meet' && G.mid === mid) openOv('#meet'); }, 1700);
  botMeeting();
}
function renderMeeting() {
  const vd = new Set(G.vd || []), mutedNow = FX.mutedFor === G.mid, d = amDead() || mutedNow, mg = $('#mg');
  mg.innerHTML = (G.pl || []).map(([id, nm, lk], i) => {
    const dd = isDead(id), tg = [];
    if (id === Net.myId) tg.push('<i>ඔයා</i>');
    if (amYaka() && Y.some(q => q[0] === id)) tg.push('<i style="background:#7a1208">යකා</i>');
    if (cursedE(id)) tg.push('<i style="background:#4a1470">ලෙඩ</i>');
    if (tested[id]) tg.push(tested[id] === 'y' ? '<i style="background:#7a1208">ඔයා දැක්කා: යකා</i>' : '<i style="background:#1d5a24">ඔයා දැක්කා: ගැමියා</i>');
    return `<button type="button" data-p="${esc(id)}" class="mc ${dd ? 'dead' : ''} ${voteSel === id ? 'sel' : ''}" ${dd || d || voted ? 'disabled' : ''}><span class="no">${i + 1}</span><img src="${avSrc(lk)}" alt="">${tg.length ? `<span class="tg">${tg.join('')}</span>` : ''}<span class="nm">${esc(nm)}</span>${vd.has(id) ? '<span class="vt">✓</span>' : ''}</button>`;
  }).join('');
  $('#vB').disabled = !voteSel || voted || d; $('#skB').disabled = voted || d;
  $('#vB').textContent = voteSel ? plName(voteSel) + 'ට ඡන්දය' : 'ඡන්දය දෙන්න';
  $('#ci').disabled = d; $('#cf').querySelector('button').disabled = d;
  if (d) $('#mm').textContent = mutedNow && !amDead() ? 'ගොළු සන්නිය ඔයාව ගොළු කළා — මේ සභාවේ කතා කරන්නවත් vote කරන්නවත් බැහැ.' : 'මියගිය අයට කතා කරන්නවත් vote කරන්නවත් බැහැ.';
}
function renderChat() {
  const c = $('#chat');
  c.innerHTML = chatLog.length ? chatLog.map(([id, t]) => `<div class="cm"><img src="${avSrc(plLook(id))}" alt=""><p style="margin:0"><b>${esc(plName(id))}:</b> ${esc(t)}</p></div>`).join('') : '<div style="opacity:.6;font-size:12px;color:#e8cf9a">තාම කවුරුත් කතා කළේ නැහැ. එකම තැන නම් කටින් කතා කරන්න!</div>';
  c.scrollTop = c.scrollHeight;
}
$('#mtI').innerHTML = Icons.svg('hasten', 30); $('#mcI').innerHTML = Icons.svg('report', 20); $('#ciB').innerHTML = Icons.svg('rage', 20); $('#skI').innerHTML = Icons.svg('stop', 16);
$('#mg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; voteSel = b.dataset.p; SFX.tap(); renderMeeting(); });
$('#vB').addEventListener('click', () => { if (!voteSel || voted) return; voted = true; Net.set({ vote: { g: G.gid, m: G.mid, v: voteSel } }); $('#mm').textContent = 'Vote දැම්මා. අනිත් අයට ඉන්න…'; renderMeeting(); });
$('#skB').addEventListener('click', () => { if (voted) return; voted = true; voteSel = null; Net.set({ vote: { g: G.gid, m: G.mid, v: 'skip' } }); $('#mm').textContent = 'Skip කළා.'; renderMeeting(); });
$('#cf').addEventListener('submit', e => {
  e.preventDefault(); const v = $('#ci').value.trim().slice(0, 80); if (!v || amDead() || FX.mutedFor === G.mid) return;
  sayK++; Net.set({ say: [sayK, v, G.mid, G.gid] }); chatSeen.add(Net.myId + ':' + sayK); chatLog.push([Net.myId, v]); renderChat(); $('#ci').value = '';
});

function showEject() {
  const rb = $('#rb'); rb.innerHTML = '';
  const tally = Object.entries(G.res || {}).map(([k, c]) => `<span>${esc(k === 'skip' ? 'Skip' : plName(k))}: ${c}</span>`).join('') || '<span>කවුරුත් vote කළේ නැහැ</span>';
  const left = R.yakas(G).filter(q => !isDead(q[0])).length;
  const art = document.createElement('div'); art.className = 'art';
  if (G.ej) {
    rb.innerHTML = `<h2>${esc(plName(G.ej))} ගමෙන් පිටුවහල් කළා</h2>`;
    art.appendChild((() => { const im = document.createElement('img'); im.src = avSrc(plLook(G.ej)); im.alt = ''; im.style.cssText = 'width:140px;height:140px;object-fit:cover;border-radius:50%;border:4px solid #c9962c;box-shadow:0 0 0 3px #3a2214'; return im; })());
    rb.appendChild(art);
    const res = document.createElement('div'); res.innerHTML = '<p class="sus">එයා…</p>'; rb.appendChild(res);
    SFX.roll();
    const ej = G.ej, mid = G.mid;
    setTimeout(() => {
      if (G.mid !== mid || G.ej !== ej) return;
      art.innerHTML = '';
      if (G.ejY >= 0) { art.appendChild(demonImg(G.ejY, 'body', 190, true)); SFX.drum(); setTimeout(SFX.drum, 200); SFX.scream(); shake(10, .6); res.innerHTML = `<p style="font-size:22px;margin:0">එයා <b style="color:var(--red)">${esc(demonName(G.ejD, G.ejY))}</b>!</p>`; }
      else { art.appendChild((() => { const im = document.createElement('img'); im.src = avSrc(plLook(ej)); im.alt = ''; im.style.cssText = 'width:140px;height:140px;object-fit:cover;border-radius:50%;border:4px solid #c9962c;box-shadow:0 0 0 3px #3a2214;filter:grayscale(1)'; return im; })()); res.innerHTML = '<p style="font-size:18px;margin:0">සාමාන්‍ය ගැමියෙක්… <b>වැරදි කෙනා!</b></p>'; SFX.bad(); }
    }, 2200);
  } else rb.innerHTML = `<h2>කවුරුත් පිටුවහල් කළේ නැහැ</h2><p>Skip නැත්නම් සමාන ඡන්ද.</p>`;
  rb.insertAdjacentHTML('beforeend', `<div class="tags">${tally}</div><p>ගමේ ඉතුරු යක්කු: <b>${left}</b></p>`);
  openOv('#res');
}
function showEnd() {
  closeTask(); closeOv('#meet');
  const win = G.win === 'gam', rb = $('#rb'), yl = G.yl || [];
  const mine = inPl(Net.myId) ? (amYaka() ? !win : win) : null;
  const why = { exiled: 'සන්නි යක්කු ඔක්කොම ගමෙන් පැන්නුවා.', tasks: 'ගමේ වැඩ ඔක්කොම ඉවරයි — සන්නියට තැනක් නැහැ.', kills: 'ගමේ හුඟ දෙනෙක් ශාපයට ගොදුරු වුණා.', dark: 'මහා පහන නිවිලා අන්ධකාරය ගම ගිලගත්තා.' }[G.why] || '';
  rb.innerHTML = `<h2 style="color:${win ? 'var(--sf)' : 'var(--red)'}">${win ? 'ගම බේරුණා!' : 'සන්නිය ගම අල්ලගත්තා!'}</h2><p>${esc(why)}${mine === null ? '' : mine ? ' <b>ඔයා දිනුවා.</b>' : ' ඔයා පැරදුණා.'}</p>`;
  const arts = document.createElement('div'); arts.style.cssText = 'display:flex;gap:14px;flex-wrap:wrap;justify-content:center';
  for (const [id, si] of yl) { const w = document.createElement('div'); w.style.textAlign = 'center'; w.appendChild(demonImg(si, 'face', 120)); const p = document.createElement('div'); p.textContent = plName(id) + ' — ' + demonName(si); p.style.fontSize = '14px'; w.appendChild(p); arts.appendChild(w); }
  rb.appendChild(arts);
  const st = G.st || {}, ids = Object.keys(st).filter(inPl);
  const top = (i, filt) => { let b = null; for (const id of ids) if ((!filt || filt(id)) && st[id][i] > 0 && (!b || st[id][i] > st[b][i])) b = id; return b; };
  const yIds = yl.map(q => q[0]);
  const aw = [[top(0, id => !yIds.includes(id)), 'වැඩකාරයා', 'වැඩිම ගමේ වැඩ', 0], [top(1), 'සුව කරන්නා', 'වැඩිම දෙනෙක් බේරුවා', 1], [top(2), 'මරු යකා', 'වැඩිම ශාප', 2], [top(3), 'රහස් පරීක්ෂක', 'යකාට හරියට vote කළා', 3]].filter(a => a[0]);
  if (aw.length) rb.insertAdjacentHTML('beforeend', '<div class="awards">' + aw.map(a => `<div><b>${esc(a[1])}</b>${esc(plName(a[0]))} · ${esc(a[2])} (${st[a[0]][a[3]]})</div>`).join('') + '</div>');
  const RLe = G.rl || {}; const rlt = Object.entries(RLe).filter(([, r]) => R.ROLES[r]).map(([id, r]) => `${esc(plName(id))}: ${esc(R.ROLES[r].si)}`).join(' · ');
  if (rlt) rb.insertAdjacentHTML('beforeend', `<p class="mystats" style="margin:0">${rlt}</p>`);
  if (mine !== null) {
    const ms = store.get('stats', { g: 0, w: 0, yw: 0 }); ms.g++; if (mine) ms.w++; if (mine && amYaka()) ms.yw++; store.set('stats', ms);
    rb.insertAdjacentHTML('beforeend', `<p class="mystats" style="margin:0">ඔයාගේ ලකුණු: සෙල්ලම් ${ms.g} · දිනුම් ${ms.w} · යකා ලෙස දිනුම් ${ms.yw}</p>`);
  }
  const bm = Net.kind === 'bots';
  rb.insertAdjacentHTML('beforeend', bm ? '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button id="lobB" type="button" style="background:var(--red)">ආයෙ යකා වෙන්න</button><button id="homeB" type="button">මුලට</button></div>' : Net.isHost() ? '<button id="lobB" type="button" style="background:var(--leaf);color:#062">ආයෙත් සෙල්ලම් කරමු</button>' : '<p>Host ආයෙ පටන් ගන්නකම් ඉන්න…</p>');
  openOv('#res'); if (win) SFX.heal(); else SFX.curse();
  const lb = $('#lobB'); if (lb) lb.onclick = () => bm ? startBots() : commit(R.lobby(G.cfg));
  const hb = $('#homeB'); if (hb) hb.onclick = () => location.reload();
}

// ---------------- tasks ----------------
function closeTask() { if (modal && modal.stop) modal.stop(); modal = null; closeOv('#task'); }
$('#tx').addEventListener('click', closeTask);
function finishTask(t) {
  const tm = $('#tm'); tm.textContent = 'වැඩේ ඉවරයි!'; tm.className = 'msg ok'; SFX.done();
  burst(me.x, me.y - 30, '#ffd677', 24, { v: 110, up: 40 }); floatText(me.x, me.y - 70, amYaka() ? 'රඟපෑම +1' : '+1 ගමේ වැඩ');
  if (!amYaka()) { done.add(t.id); if (mode === 'net') Net.set({ td: [G.gid, done.size] }); }
  renderHUD();
  setTimeout(() => { if (modal && modal.t === t) closeTask(); if (mode === 'solo' && done.size === myTasks.length) soloDone(); }, 800);
}
function soloDone() { const rb = $('#rb'); rb.innerHTML = `<h2 style="color:var(--sf)">පුහුණුව ඉවරයි!</h2><p>නියමයි! දැන් යාලුවෝ එකම room code එකට එකතු කරගෙන සෙල්ලම් කරන්න.</p><button type="button" id="again" style="background:var(--red)">මුලට</button>`; openOv('#res'); $('#again').onclick = () => location.reload(); }
function loopFn(fn) { let on = true; const f = ts => { if (!on) return; fn(ts); requestAnimationFrame(f); }; requestAnimationFrame(f); return () => { on = false; }; }
function openTask(t) {
  modal = { t }; $('#tt').textContent = t.n; $('#ts').textContent = t.s; const tm = $('#tm'); tm.textContent = ''; tm.className = 'msg';
  const body = $('#tbody'); body.innerHTML = '';
  const st = document.createElement('div'); st.className = 'stage'; body.appendChild(st);
  if (window.Tasks && Tasks.has(t.ty)) {
    window.__meLook = me.lk;
    modal.stop = Tasks.open(t, { st, msg: m => { tm.textContent = m; tm.className = 'msg'; }, finish: () => finishTask(t), tap: () => SFX.tap(), bad: () => SFX.bad(), drum: () => SFX.drum(), thud: () => { try { bera('T', ac() ? ac().currentTime : 0, .5); } catch (e) {} }, companions: () => companions(t), LP, LR });
    body.classList.remove('two'); openOv('#task'); return;
  }
  if (t.ty === 'breathe') {
    st.innerHTML = '<div class="ring"></div><div class="breath" id="br"></div><div class="cnt" id="bc">0 / 4</div>';
    const br = $('#br'); let n = 0, s = 0; const t0 = performance.now();
    modal.stop = loopFn(ts => { s = .55 + .45 * Math.sin((ts - t0) / 1000 * 1.6 - 1.57); br.style.transform = `scale(${s})`; });
    st.insertAdjacentHTML('afterend', '<button class="big" id="bb" type="button" style="margin-top:10px">හුස්ම ගන්න</button>');
    $('#bb').onclick = () => { if (s > .86) { n++; SFX.tap(); $('#bc').textContent = n + ' / 4'; tm.textContent = 'සන්සුන්…'; if (n >= 4) finishTask(t); } else { n = Math.max(0, n - 1); $('#bc').textContent = n + ' / 4'; tm.textContent = 'ඉක්මන් වැඩියි — හුස්ම පිරෙනකම් ඉන්න.'; SFX.bad(); } };
  } else if (t.ty === 'lamps') {
    st.innerHTML = '<div class="lamps">' + [0, 1, 2, 3, 4].map(i => `<button type="button" aria-label="lamp ${i + 1}"></button>`).join('') + '</div>';
    let n = 0; st.querySelector('.lamps').onclick = e => { const b = e.target.closest('button'); if (!b || b.classList.contains('lit')) return; b.classList.add('lit'); SFX.tap(); if (++n === 5) finishTask(t); };
  } else if (t.ty === 'drum' || t.ty === 'stir') {
    const drum = t.ty === 'drum', need = drum ? 4 : 3;
    st.innerHTML = `<div class="cnt" id="dc">0 / ${need}</div><div class="track"><div class="zone" id="dz"></div><div class="mark" id="dm"></div></div>${drum ? '<div class="drum"></div>' : '<div style="position:absolute;left:50%;bottom:16px;transform:translateX(-50%);width:160px;height:70px;border-radius:0 0 80px 80px;background:#8a5a3a;border-top:10px solid #f7f3e6"></div>'}`;
    let n = 0, p = 0, z = drum ? .4 : Math.random() * .6 + .1, zw = drum ? .2 : .16; const dz = $('#dz'), dm = $('#dm');
    const setZ = () => { dz.style.left = z * 100 + '%'; dz.style.width = zw * 100 + '%'; }; setZ();
    const t0 = performance.now();
    modal.stop = loopFn(ts => { p = .5 + .5 * Math.sin((ts - t0) / 1000 * (drum ? 2.6 : 2.1)); dm.style.left = p * 100 + '%'; });
    st.insertAdjacentHTML('afterend', `<button class="big" id="db" type="button" style="margin-top:10px">${drum ? 'ඩොං!' : 'කලවම් කරන්න'}</button>`);
    $('#db').onclick = () => { if (p >= z && p <= z + zw) { n++; drum ? SFX.drum() : SFX.tap(); $('#dc').textContent = n + ' / ' + need; tm.textContent = ''; if (!drum) { z = Math.random() * .6 + .1; setZ(); } if (n >= need) finishTask(t); } else { SFX.bad(); tm.textContent = 'තාලෙට නැහැ! ආයෙ.'; } };
  } else if (t.ty === 'hold') {
    st.innerHTML = '<div class="well"><div class="rope" id="rp"></div><div class="bucket" id="bk"></div></div>';
    st.insertAdjacentHTML('afterend', '<button class="big" id="hb" type="button" style="margin-top:10px">කඹය අදින්න (ඔබාගෙන)</button>');
    let p = 0, on = false, last = 0; const bk = $('#bk'), rp = $('#rp'), hb = $('#hb');
    modal.stop = loopFn(ts => { if (on) p += (ts - (last || ts)) / 2800; else p = Math.max(0, p - (ts - (last || ts)) / 6000); last = ts; const b = 10 + p * 190; bk.style.bottom = b + 'px'; rp.style.height = (270 - b - 50) + 'px'; if (p >= 1) { on = false; p = 1; modal.stop(); finishTask(t); } });
    hb.onpointerdown = e => { on = true; hb.setPointerCapture(e.pointerId); }; hb.onpointerup = hb.onpointercancel = () => { on = false; };
    hb.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { on = true; e.preventDefault(); } }; hb.onkeyup = () => { on = false; };
  } else if (t.ty === 'plant') {
    const cells = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - .5).slice(0, 6);
    st.innerHTML = '<div class="grid">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<button type="button" class="${cells.includes(i) ? 'w' : ''}" ${cells.includes(i) ? '' : 'disabled'} aria-label="plot ${i + 1}"></button>`).join('') + '</div>';
    let n = 0; st.querySelector('.grid').onclick = e => { const b = e.target.closest('button.w'); if (!b) return; b.classList.remove('w'); b.classList.add('p'); b.disabled = true; SFX.tap(); if (++n === 6) finishTask(t); };
  } else if (t.ty === 'coconut') {
    const pos = [[30, 26], [58, 20], [20, 50], [66, 46], [42, 40], [50, 64]].sort(() => Math.random() - .5);
    st.innerHTML = '<div class="coco">' + pos.map(([x, y], i) => `<button type="button" class="${i < 4 ? 'r' : 'g'}" style="left:${x}%;top:${y}%" aria-label="${i < 4 ? 'ripe' : 'young'} coconut"></button>`).join('') + '</div>';
    let n = 0; st.querySelector('.coco').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('g')) { tm.textContent = 'ඒක ළපටියි! ඉදුණු ඒවා විතරක්.'; SFX.bad(); return; } b.style.transition = 'top .5s ease-in,opacity .5s'; b.style.top = '110%'; b.style.opacity = '0'; b.disabled = true; SFX.drum(); if (++n === 4) finishTask(t); };
  } else if (t.ty === 'keypad') {
    st.remove();
    const code = String(Math.floor(1000 + Math.random() * 9000)) + String(Math.floor(1000 + Math.random() * 9000));
    body.innerHTML = `<div class="code">${code.slice(0, 4)} ${code.slice(4)}</div><div class="typed" id="ty">_</div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '←'].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}</div>`;
    let s = ''; const ty = $('#ty');
    body.querySelector('.pad').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; SFX.tap();
      if (k === 'C') s = ''; else if (k === '←') s = s.slice(0, -1); else if (s.length < 8) s += k;
      ty.textContent = s ? s.slice(0, 4) + (s.length > 4 ? ' ' + s.slice(4) : '') : '_';
      if (s.length === 8) { if (s === code) finishTask(t); else { tm.textContent = 'අංකය වැරදියි!'; SFX.bad(); s = ''; setTimeout(() => { ty.textContent = '_'; }, 400); } } };
  } else if (t.ty === 'winnow') {
    st.style.touchAction = 'none';
    st.innerHTML = '<div class="cnt" id="wc">0%</div><div id="kl" style="position:absolute;left:50%;top:150px;width:200px;height:70px;margin-left:-100px;border-radius:50%;background:repeating-linear-gradient(90deg,#c9a24a 0 6px,#a8823a 6px 12px);box-shadow:0 10px 0 #7a5a2a"></div><div id="ch" style="position:absolute;inset:0;pointer-events:none"></div><p style="position:absolute;bottom:6px;left:0;right:0;text-align:center;margin:0;font-size:13px;opacity:.7">← ඇඟිල්ල වමට දකුණට ඉක්මනට ඇදගන්න →</p>';
    let lastX = null, dir = 0, travel = 0, n = 0, off = 0; const kl = $('#kl'), wc = $('#wc'), ch = $('#ch');
    st.onpointerdown = e => { lastX = LP(e).x; st.setPointerCapture(e.pointerId); };
    st.onpointermove = e => { if (lastX == null) return; const dx = LP(e).x - lastX; lastX = LP(e).x; off = Math.max(-70, Math.min(70, off + dx)); kl.style.transform = `translateX(${off}px) rotate(${off / 10}deg)`; const d = Math.sign(dx); if (!d) return; if (d !== dir) { if (travel > 35) { n++; SFX.tap(); const g = document.createElement('i'); g.style.cssText = `position:absolute;left:${50 + off / 4}%;top:140px;width:4px;height:3px;background:#e8d9a0;transition:all .8s ease-out`; ch.appendChild(g); requestAnimationFrame(() => { g.style.transform = `translate(${(Math.random() - .5) * 200}px,${-80 - Math.random() * 60}px)`; g.style.opacity = '0'; }); setTimeout(() => g.remove(), 900); } dir = d; travel = 0; } travel += Math.abs(dx); wc.textContent = Math.min(100, Math.round(n / 14 * 100)) + '%'; if (n >= 14) { st.onpointermove = null; finishTask(t); } };
    st.onpointerup = () => { lastX = null; };
  } else if (t.ty === 'pound') {
    st.innerHTML = '<div class="cnt" id="pc">0 / 14</div><div style="position:absolute;left:50%;bottom:20px;width:90px;height:70px;margin-left:-45px;background:#6a4428;border-radius:10px 10px 20px 20px"></div><div id="ps" style="position:absolute;left:50%;bottom:70px;width:16px;height:150px;margin-left:-8px;background:#b08a5a;border-radius:8px;transition:transform .08s"></div>';
    st.insertAdjacentHTML('afterend', '<div style="display:flex;gap:10px;margin-top:10px"><button class="big" id="pL" type="button">වම</button><button class="big" id="pR" type="button">දකුණ</button></div>');
    let n = 0, want = 'L'; const ps = $('#ps'), pc = $('#pc');
    const hit = side => { if (side !== want) { n = Math.max(0, n - 2); SFX.bad(); tm.textContent = 'මාරුවෙන් මාරුවට!'; } else { n++; want = side === 'L' ? 'R' : 'L'; tm.textContent = ''; bera('T', ac() ? ac().currentTime : 0, .5); ps.style.transform = 'translateY(30px)'; setTimeout(() => { ps.style.transform = ''; }, 90); } pc.textContent = n + ' / 14'; if (n >= 14) finishTask(t); };
    $('#pL').onclick = () => hit('L'); $('#pR').onclick = () => hit('R');
  } else if (t.ty === 'scrub' || t.ty === 'spin' || t.ty === 'dots') {
    st.style.touchAction = 'none';
    const cv2 = document.createElement('canvas'); const Wd = st.clientWidth || 500, Hd = 270, dp = Math.min(2, devicePixelRatio || 1);
    cv2.width = Wd * dp; cv2.height = Hd * dp; cv2.style.cssText = 'width:100%;height:270px;display:block'; st.appendChild(cv2);
    const c2 = cv2.getContext('2d'); c2.scale(dp, dp);
    const pos = e => { const r = LR(cv2), q = LP(e); return { x: q.x - r.left, y: q.y - r.top }; };
    if (t.ty === 'scrub') {
      const dirt = document.createElement('canvas'); dirt.width = Wd; dirt.height = Hd; const dc = dirt.getContext('2d');
      dc.fillStyle = 'rgba(110,80,40,1)'; for (let i = 0; i < 14; i++) { dc.beginPath(); dc.ellipse(Wd * .18 + Math.random() * Wd * .64, 50 + Math.random() * 170, 20 + Math.random() * 30, 12 + Math.random() * 20, Math.random() * 3, 0, 7); dc.fill(); }
      const paint = () => { c2.fillStyle = '#2f78b8'; c2.fillRect(0, 0, Wd, Hd); c2.fillStyle = '#f4efe2'; c2.fillRect(Wd * .12, 30, Wd * .76, 210); c2.strokeStyle = '#d6336c'; c2.lineWidth = 6; c2.strokeRect(Wd * .12 + 10, 40, Wd * .76 - 20, 190); c2.drawImage(dirt, 0, 0); };
      paint(); let down = false;
      const total = (() => { const d = dc.getImageData(0, 0, Wd, Hd).data; let k = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 30) k++; return k; })();
      cv2.onpointerdown = e => { down = true; cv2.setPointerCapture(e.pointerId); };
      cv2.onpointerup = () => { down = false; const d = dc.getImageData(0, 0, Wd, Hd).data; let k = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 30) k++; if (k / total < .12) finishTask(t); else tm.textContent = Math.round((1 - k / total) * 100) + '% පිරිසිදුයි'; };
      cv2.onpointermove = e => { if (!down) return; const p2 = pos(e); dc.globalCompositeOperation = 'destination-out'; dc.beginPath(); dc.arc(p2.x, p2.y, 24, 0, 7); dc.fill(); paint(); if (Math.random() < .2) SFX.tap(); };
    } else if (t.ty === 'spin') {
      const cx = Wd / 2, cy = 135; let acc = 0, la = null, rot = 0; const need = Math.PI * 2 * 6;
      const paint = () => { c2.fillStyle = '#5a3a22'; c2.fillRect(0, 0, Wd, Hd); c2.fillStyle = '#e9e2cf'; c2.beginPath(); c2.ellipse(cx, cy + 90, 70 + acc / need * 50, 18 + acc / need * 12, 0, 0, 7); c2.fill(); c2.save(); c2.translate(cx, cy); c2.rotate(rot); c2.fillStyle = '#7a4a2a'; c2.beginPath(); c2.arc(0, 0, 80, 0, 7); c2.fill(); c2.fillStyle = '#fbf8ef'; c2.beginPath(); c2.arc(0, 0, 66 - acc / need * 40, 0, 7); c2.fill(); c2.strokeStyle = '#ccc4ad'; c2.lineWidth = 2; for (let i = 0; i < 8; i++) { c2.rotate(Math.PI / 4); c2.beginPath(); c2.moveTo(10, 0); c2.lineTo(60 - acc / need * 40, 0); c2.stroke(); } c2.restore(); c2.fillStyle = '#ffd677'; c2.font = '800 22px Manrope'; c2.textAlign = 'center'; c2.fillText(Math.min(100, Math.round(acc / need * 100)) + '%', cx, 26); };
      paint();
      cv2.onpointerdown = e => { cv2.setPointerCapture(e.pointerId); const p2 = pos(e); la = Math.atan2(p2.y - cy, p2.x - cx); };
      cv2.onpointermove = e => { if (la == null) return; const p2 = pos(e); if (Math.hypot(p2.x - cx, p2.y - cy) < 25) return; const a = Math.atan2(p2.y - cy, p2.x - cx); let d = a - la; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; la = a; acc += Math.abs(d); rot += d; paint(); if (acc >= need) { cv2.onpointermove = null; finishTask(t); } };
      cv2.onpointerup = () => { la = null; };
    } else {
      const N = 8, cx = Wd / 2, cy = 140, ptsA = Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 50 : 110; return { x: cx + Math.cos(a) * r * Math.min(1.4, Wd / 300), y: cy + Math.sin(a) * r }; });
      const order = [...ptsA.keys()].sort(() => Math.random() - .5); let k = 0;
      const paint = (bad) => { c2.fillStyle = bad ? '#4a1a1a' : '#244a2a'; c2.fillRect(0, 0, Wd, Hd); c2.strokeStyle = '#f3e7a0'; c2.lineWidth = 6; c2.lineCap = 'round'; c2.beginPath(); for (let i = 0; i < k; i++) { const p2 = ptsA[order[i]]; i ? c2.lineTo(p2.x, p2.y) : c2.moveTo(p2.x, p2.y); } c2.stroke(); order.forEach((pi, i) => { const p2 = ptsA[pi]; c2.fillStyle = i < k ? '#f3e7a0' : '#fff'; c2.beginPath(); c2.arc(p2.x, p2.y, 16, 0, 7); c2.fill(); c2.fillStyle = '#244a2a'; c2.font = '800 15px Manrope'; c2.textAlign = 'center'; c2.fillText(i + 1, p2.x, p2.y + 5); }); };
      paint();
      cv2.onpointerdown = e => { const p2 = pos(e), nx = ptsA[order[k]]; if (Math.hypot(p2.x - nx.x, p2.y - nx.y) < 30) { k++; SFX.tap(); paint(); if (k === N) finishTask(t); } else { k = 0; paint(true); SFX.bad(); setTimeout(() => paint(), 300); } };
    }
  } else if (t.ty === 'whack') {
    st.innerHTML = '<div class="cnt" id="kc">0 / 8</div><div class="grid" id="kg" style="top:70px">' + Array.from({ length: 9 }, (_, i) => `<button type="button" data-i="${i}" style="background:#4f8a2a;font-size:0" aria-label="paddy ${i + 1}"></button>`).join('') + '</div>';
    let n = 0, act = -1; const kg = $('#kg'), btn = [...kg.children];
    const show = () => { if (act >= 0) { btn[act].style.background = '#4f8a2a'; btn[act].classList.remove('bird'); } act = Math.floor(Math.random() * 9); btn[act].style.background = 'radial-gradient(circle at 50% 40%,#3a2a1a 0 22%,#c9a24a 23% 38%,#4f8a2a 39%)'; btn[act].classList.add('bird'); };
    show(); const iv = setInterval(show, 950); modal.stop = () => clearInterval(iv);
    kg.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (+b.dataset.i === act) { n++; SFX.tap(); burst(me.x, me.y - 40, '#c9a24a', 6, { v: 60 }); $('#kc').textContent = n + ' / 8'; show(); if (n >= 8) { clearInterval(iv); finishTask(t); } } };
  } else if (t.ty === 'group') {
    st.innerHTML = '<div class="eat"><div class="plate"><div style="font:800 15px Manrope;color:#7a4a1a;text-align:center">බත් · පරිප්පු<br>පොල් සම්බෝල</div></div><div class="meter" style="width:70%"><i id="em"></i></div><div id="ew" style="font-size:14px"></div></div>';
    let p = 0, last = 0; const em = $('#em'), ew = $('#ew');
    modal.stop = loopFn(ts => {
      const dt = (ts - (last || ts)) / 1000; last = ts;
      const with_ = companions(t);
      ew.textContent = with_.length ? 'එකට කන්නේ: ' + with_.join(', ') : 'තව කෙනෙක් පැදුරට එනකම් ඉන්න…';
      if (with_.length) p += dt / 7;
      em.style.width = Math.min(100, p * 100) + '%';
      if (p >= 1) { modal.stop(); finishTask(t); }
    });
  }
  body.classList.toggle('two', body.children.length === 2 && !!body.querySelector('.stage'));
  openOv('#task');
}
function companions(t) {
  const out = [];
  if (mode === 'solo') { for (const n of npcs) if (Math.hypot(n.x - t.x, n.y - t.y) < 120) out.push(n.n); return out; }
  for (const [id, s] of Net.states) {
    if (id === Net.myId || !s || !s.n) continue;
    if (G.ph !== 'lobby' && (!inPl(id) || isDead(id))) continue;
    const d = disp.get(id); if (d && Math.hypot(d.x - t.x, d.y - t.y) < 120) out.push(plName(id) !== '?' ? plName(id) : s.n);
  }
  return out;
}

// ---------------- actions ----------------
let tgt = {};
function doUse() {
  const u = tgt.use; if (!u) return;
  if (u.k === 'task') openTask(u.t);
  else if (u.k === 'rite') doRite();
  else if (u.k === 'bell') { bellLeft--; callK++; Net.set({ call: { g: G.gid, m: G.mid, b: null, k: callK } }); SFX.bell(); shake(6, .4); burst(R.P.bell.x, R.P.bell.y - 40, '#e8bd52', 30, { v: 200 }); }
}
function jumpScare(idx) {
  const sc = $('#scare'); sc.innerHTML = '';
  const m = demonImg(idx, 'face', Math.min(360, LW() * .85)); sc.appendChild(m);
  sc.insertAdjacentHTML('beforeend', '<p>' + esc(sanniOf(idx)[0]) + 'ගේ ශාපය වැදුණා! තොවිල් මඩුවට දුවන්න!</p>');
  sc.classList.remove('hide'); SFX.scream(); shake(14, .7);
  if (navigator.vibrate) try { navigator.vibrate([80, 40, 160]); } catch (e) {}
  setTimeout(() => sc.classList.add('hide'), 1500);
}
function doDis() {
  const k = tgt.dis; if (!k) return;
  dzReady = Date.now() + 45000; const d = 20;
  Net.set({ dz: { g: G.gid, k: Date.now() % 1e9, as: k.id, d } });
  SFX.whoosh(); toast('දැන් ඔයා ' + plName(k.id) + ' වගේ', '#e8c48a');
}
function doSab() { if (!tgt.sab) return; sabReady = Date.now() + 70000; Net.set({ sb: { g: G.gid, k: Date.now() % 1e9 } }); }
function doPath() {
  const c = tgt.path; if (!c) return;
  const i = R.CROSS.indexOf(c), nx = R.CROSS[(i + 1) % R.CROSS.length];
  burst(me.x, me.y - 20, '#7a1f2b', 30, { v: 120 }); SFX.whoosh();
  me.x = nx[0]; me.y = nx[1]; cam.x = me.x; cam.y = me.y; pathReady = Date.now() + 6000;
  burst(me.x, me.y - 20, '#7a1f2b', 30, { v: 120 });
}
function doRole() {
  const r = tgt.role; if (!r) return;
  if (myRole === 'katt') {
    kattUsed = true; const isY = Y.some(q => q[0] === r.id); tested[r.id] = isY ? 'y' : 'g';
    const rb = $('#rb'); rb.innerHTML = `<p class="sub" style="margin:0">බලි තොවිලය</p><h2>${esc(plName(r.id))}…</h2><div class="art" id="ka"></div><p class="sus" id="kr">කේන්දරය බලමින්…</p>`;
    openOv('#res'); SFX.roll();
    const id = r.id;
    setTimeout(() => {
      const ka = $('#ka'); if (!ka) return; ka.innerHTML = '';
      if (isY) { const y = Y.find(q => q[0] === id); ka.appendChild(demonImg(y ? y[1] : 0, 'face', 200, true)); $('#kr').outerHTML = '<p style="font-size:20px;color:#ff9d8a">මේ <b>යකෙක්</b>! සභාවේදී කියන්න.</p>'; SFX.scream(); shake(8, .4); }
      else { ka.appendChild((() => { const im = document.createElement('img'); im.src = avSrc(plLook(id)); im.alt = ''; im.style.cssText = 'width:130px;height:130px;object-fit:cover;border-radius:50%;border:4px solid #c9962c;box-shadow:0 0 0 3px #3a2214'; return im; })()); $('#kr').outerHTML = '<p style="font-size:20px;color:#8ff0a4">පිරිසිදු ගැමියෙක්.</p>'; SFX.heal(); }
      setTimeout(() => { if (G.ph === 'play') closeOv('#res'); }, 2600);
    }, 1800);
  } else if (myRole === 'veda') {
    vedaReady = Date.now() + 40000; Net.set({ md: { g: G.gid, v: r.id, k: Date.now() % 1e9 } }); SFX.heal();
  }
}
function doRep() { const b = tgt.rep; if (!b) return; callK++; Net.set({ call: { g: G.gid, m: G.mid, b: b[0], k: callK } }); SFX.bell(); }
function doCur() {
  const k = tgt.cur; if (!k) return;
  cuK++; const swift = sanniOf(myY)[2] === 'swift';
  curseReady = Date.now() + G.cfg.cd * 1000 * (swift ? .6 : 1) * (G.night ? .6 : 1);
  Net.set({ cu: { g: G.gid, v: k.id, k: cuK }, rv: [G.gid, cuK, myY, myD] });
  reveal.set(Net.myId, { until: performance.now() + 1400, idx: myY, d: myD }); SFX.curse();
  botWitness(k.id);
}
function doPow(i) {
  i = i === 1 ? 1 : 0;
  const tp = i ? tgt.pow2 : tgt.pow; if (!tp) return; const P0 = POW(i); if (!P0) return;
  pwK++; const rd = Date.now() + P0.cd * 1000 * (G.night ? .75 : 1); if (i) powReady2 = rd; else powReady = rd;
  const sp = { g: G.gid, k: pwK, t: powId(i), x: Math.round(me.x), y: Math.round(me.y) };
  if (tp.id) sp.v = tp.id;
  if (sp.t === 'possess' && tp.id) { const d = disp.get(tp.id); if (d) { burst(me.x, me.y - 20, '#7a1f2b', 30, { v: 120 }); me.x = d.x; me.y = d.y; cam.x = me.x; cam.y = me.y; } }
  Net.set({ sp }); SFX.curse(); shake(4, .25);
}
function doRite() {
  dancing = !dancing; Net.set({ rt: dancing ? G.gid : null });
  if (dancing) { toast('නටන්න! තව අය එකතු වෙනකම්…', '#ffd677'); SFX.drum(); }
}
$('#bUse').onclick = doUse; $('#bRep').onclick = doRep; $('#bCur').onclick = doCur; $('#bPow').onclick = () => doPow(0); $('#bPow2').onclick = () => doPow(1);
$('#bDis').onclick = doDis; $('#bSab').onclick = doSab; $('#bPath').onclick = doPath; $('#bRole').onclick = doRole;

function updateTargets() {
  const now = Date.now(), alive = !amDead();
  tgt = {};
  if (playing() && G.ph !== 'meet' && G.ph !== 'ej' && !modal) {
    for (const t of myTasks) if (!done.has(t.id) && dist(me, t) < 70) { tgt.use = { k: 'task', t }; break; }
    if (!tgt.use && mode === 'net' && alive && bellLeft > 0 && dist(me, R.P.bell) < 80) tgt.use = { k: 'bell' };
    if (!tgt.use && mode === 'net' && alive && G.ph === 'play' && R.inMadu(me) && G.rt && (G.rt.ok || dancing)) tgt.use = { k: 'rite' };
    if (mode === 'net' && alive) for (const b of G.bodies || []) if (Math.hypot(b[1] - me.x, b[2] - me.y) < 120) { tgt.rep = b; break; }
    if (amYaka() && alive && mode === 'net') {
      if (now >= curseReady) {
        let best = null, bd = 90;
        for (const [id] of G.pl || []) {
          if (id === Net.myId || isDead(id) || Y.some(q => q[0] === id) || cursedE(id)) continue;
          const d = disp.get(id); if (!d) continue; const dd = dist(me, d); if (dd < bd) { bd = dd; best = { id }; }
        }
        tgt.cur = best;
      }
      for (const i of [0, 1]) {
        const P0 = POW(i), key = i ? 'pow2' : 'pow';
        if (!P0 || now < (i ? powReady2 : powReady)) continue;
        if (P0.k === 'target') {
          let best = null, bd = P0.r;
          for (const [id] of G.pl || []) { if (id === Net.myId || isDead(id) || Y.some(q => q[0] === id) || (P0.cursed && !cursedE(id))) continue; const d = disp.get(id); if (!d) continue; const dd = dist(me, d); if (dd < bd) { bd = dd; best = { id }; } }
          tgt[key] = best;
        } else if (P0.k === 'global') tgt[key] = G.fx ? null : true;
        else tgt[key] = true;
      }
      if (now >= dzReady) { let best = null, bd = 170; for (const [id] of G.pl || []) { if (id === Net.myId || isDead(id) || Y.some(q => q[0] === id)) continue; const d = disp.get(id); if (!d) continue; const dd = dist(me, d); if (dd < bd) { bd = dd; best = { id }; } } tgt.dis = best; }
      if (now >= sabReady && !G.sab && (G.clk || 0) >= 25) tgt.sab = true;
      if (now >= pathReady) for (const c of R.CROSS) if (Math.hypot(c[0] - me.x, c[1] - me.y) < 55) { tgt.path = c; break; }
    }
    if (alive && mode === 'net' && (myRole === 'katt' && !kattUsed || myRole === 'veda' && now >= vedaReady)) {
      let best = null, bd = 110;
      for (const [id] of G.pl || []) {
        if (id === Net.myId || isDead(id) || (myRole === 'veda' && !cursedE(id))) continue;
        const d = disp.get(id); if (!d) continue; const dd = dist(me, d); if (dd < bd) { bd = dd; best = { id }; }
      }
      if (myRole === 'veda' && cursedE(Net.myId) && !best) best = { id: Net.myId };
      tgt.role = best;
    }
  }
  const left = r => Math.max(0, (r - now) / 1000);
  const u = tgt.use;
  setBtn('#bUse', u, u && u.k === 'bell' ? 'bell' : u && u.k === 'rite' ? (dancing ? 'stop' : 'drum') : 'use', u && u.k === 'bell' ? 'සීනුව' : u && u.k === 'rite' ? (dancing ? 'නවතන්න' : 'නටන්න') : 'කරන්න');
  setBtn('#bRep', tgt.rep, 'report', 'දැනුම්');
  const warded = (G.ward || 0) > (G.clk || 0);
  if (warded) tgt.cur = null;
  setBtn('#bCur', tgt.cur, 'curse', warded ? 'ආරක්ෂාව' : 'ශාපය', left(curseReady), G.cfg ? G.cfg.cd : 25);
  const P0 = POW(0), P1 = POW(1);
  setBtn('#bPow', tgt.pow, powId(0), P0 ? P0.n.split(' ').pop() : '', left(powReady), P0 ? P0.cd : 30, myY);
  setBtn('#bPow2', tgt.pow2, powId(1), P1 ? P1.n.split(' ').pop() : '', left(powReady2), P1 ? P1.cd : 30, myY);
  setBtn('#bDis', tgt.dis, 'disguise', 'වෙස්', left(dzReady), 45);
  setBtn('#bSab', tgt.sab, 'lamp', 'පහන', G.sab ? 0 : left(sabReady), 70);
  setBtn('#bPath', tgt.path, 'path', 'යක් පාර');
  setBtn('#bRole', tgt.role, myRole === 'katt' ? 'eye' : 'leaf', myRole === 'katt' ? 'පරීක්ෂා' : 'බෙහෙත්', myRole === 'veda' ? left(vedaReady) : 0, 40);
}
const bState = {};
function setBtn(sel, on, icon, label, cdLeft, cdTotal, face) {
  const cs = cdLeft > 0 ? Math.ceil(cdLeft) : 0, k = [on ? 1 : 0, icon, label, cs, face].join('|');
  const b = $(sel); b.style.setProperty('--p', cs ? Math.min(1, cdLeft / (cdTotal || 30)) : 0);
  if (bState[sel] === k) return; bState[sel] = k;
  b.classList.toggle('on', !!on); b.classList.toggle('cd', !!cs); b.classList.toggle('pw', face != null && !!R.ART[face]);
  if (face != null && R.ART[face]) b.style.backgroundImage = `url(img/${R.ART[face]}-face.jpg)`; else b.style.backgroundImage = '';
  b.innerHTML = `<span class="ic">${Icons.svg(icon, face != null ? 22 : 30)}</span><small>${esc(label)}</small>${cs ? `<b class="cdn">${cs}</b>` : ''}`;
  b.setAttribute('aria-label', label); b.setAttribute('aria-disabled', on ? 'false' : 'true');
}
// cinematic strip for big moments, using the team's environment paintings
function eventStrip(img, title, sub, col) {
  const tone = /c79bff/.test(col || '') ? 'purple' : /ffd677|ffb347/.test(col || '') ? '' : /ff9d8a/.test(col || '') ? 'red' : 'blue';
  notify({ img: 'img/env-' + img + '.jpg', t: title, s: sub, tone, ms: 3000 });
}

// ---------------- input ----------------
const keys = {};
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  const k = e.key.toLowerCase(); keys[k] = 1;
  if (mode === 'title') return;
  if (k === 'escape' && modal) closeTask();
  if (modal) return;
  if (k === 'e' || k === ' ') { doUse(); e.preventDefault(); }
  if (k === 'r') doRep(); if (k === 'q') doCur(); if (k === 'f') doPow(0); if (k === 't') doPow(1);
  if (k === 'z') doDis(); if (k === 'x') doSab(); if (k === 'c') doPath(); if (k === 'g') doRole();
  if (k.startsWith('arrow')) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0; });
addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
const cv = $('#cv'), ctx = cv.getContext('2d');
let joy = null;
function joyDown(e) {
  if (mode === 'title' || joy) return;
  const jb = $('#joyB'), r = LR(jb), cx = r.left + r.width / 2, cy = r.top + r.height / 2, q = LP(e);
  const fixed = r.width > 0 && Math.hypot(q.x - cx, q.y - cy) < r.width * .75;
  joy = { id: e.pointerId, bx: fixed ? cx : q.x, by: fixed ? cy : q.y, dx: 0, dy: 0, fixed };
  if (fixed) { joy.dx = q.x - cx; joy.dy = q.y - cy; }
  try { e.target.setPointerCapture(e.pointerId); } catch (er) {}
}
cv.addEventListener('pointerdown', joyDown);
$('#joyB').addEventListener('pointerdown', joyDown);
for (const ev of ['pointermove', 'pointerup', 'pointercancel']) $('#joyB').addEventListener(ev, e => cv.dispatchEvent(new PointerEvent(e.type, e)));
cv.addEventListener('pointermove', e => { if (!joy || e.pointerId !== joy.id) return; const q = LP(e); let dx = q.x - joy.bx, dy = q.y - joy.by; const m = Math.hypot(dx, dy); if (m > 55) { joy.bx += dx * (1 - 55 / m); joy.by += dy * (1 - 55 / m); dx *= 55 / m; dy *= 55 / m; } joy.dx = dx; joy.dy = dy; });
const endJ = e => { if (joy && e.pointerId === joy.id) joy = null; };
cv.addEventListener('pointerup', endJ); cv.addEventListener('pointercancel', endJ);

let W = 0, H = 0, dpr = 1, S = 1;
const lc = document.createElement('canvas'), lctx = lc.getContext('2d');
function resize() { dpr = Math.min(2, window.devicePixelRatio || 1); applyRot(); W = LW(); H = LH(); cv.width = W * dpr; cv.height = H * dpr; S = Math.max(.7, Math.min(1.35, Math.min(W, H) / 470)); lc.width = Math.ceil(W / 2); lc.height = Math.ceil(H / 2); }
addEventListener('resize', resize); resize();

// ---------------- NPC villagers (title screen & practice) ----------------
const NPC_NAMES = ['සුනිල්', 'කුසුම්', 'නිමල්', 'අයිෂා', 'රාජු', 'චමරි'];
function makeNpcs(n) {
  npcs = Array.from({ length: n }, (_, i) => { const t = R.TASKS[i % R.TASKS.length]; return { n: NPC_NAMES[i % 6], lk: [i % 3, (i * 5 + 2) % 12, i % 4, (i + 1) % 4], x: t.x + 30, y: t.y + 40, tx: t.x, ty: t.y, f: 1, mv: false, wait: Math.random() * 3, seed: i }; });
}
makeNpcs(6);
function tickNpcs(dt) {
  for (const n of npcs) {
    if (n.wait > 0) { n.wait -= dt; n.mv = false; continue; }
    const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy);
    if (d < 20) { n.wait = 2 + Math.random() * 5; const t = Math.random() < .5 ? R.TASKS[Math.floor(Math.random() * R.TASKS.length)] : R.P.amb; n.tx = t.x + (Math.random() - .5) * 60; n.ty = t.y + 40 + (Math.random() - .5) * 40; continue; }
    const sp = 70 * dt, nx = n.x + dx / d * sp, ny = n.y + dy / d * sp;
    if (!R.blocked(nx, n.y)) n.x = nx; if (!R.blocked(n.x, ny)) n.y = ny;
    if (R.blocked(nx, ny) && Math.random() < .02) n.tx = n.x + (Math.random() - .5) * 300;
    n.f = dx < 0 ? -1 : 1; n.mv = true;
  }
}


// ---------------- practice as the yaka, against computer villagers ----------------
let bots = [];
const BOT = {
  rite: ['යක් සාන්තිය කැළඹුණේ {y} නටන්න ආපු ගමන්මයි!', 'තොවිලේදී {y}ගේ ඇඟ සන්නියෙන් වෙව්ලුවා. මම දැක්කා!'],
  mute: ['…'],
  wit: ['මම දැක්කා {y}ගේ මූණ යකෙක් වගේ වුණා!', '{y} කාටද ශාප කරනවා මම ඇහැටම දැක්කා!', '{y}ගේ මූණේ සන්නි ආවරණයක් පෙනුණා… බොරු නෙවෙයි!'],
  katt: ['මම බලි තොවිලයක් කළා — {y} යකෙක්! මගේ ජීවිතය ඔට්ටු!', 'කට්ටඩිරාළ විදියට කියන්නේ: {y}ගේ ඇඟේ සන්නියක් ඉන්නවා!'],
  sab: ['පහන නිවුවේ කවුද? ඒ වෙලාවේ {r} පන්සල පැත්තේ හිටියා…'],
  def: ['මම නෙවෙයි! {r} තමයි සැක හිතෙන්නේ.', 'මට බොරු චෝදනා කරනවා. මම වැඩ කරමින් හිටියේ!'],
  body: ['{d}ගේ මළ සිරුර මම හම්බ වුණා. හරිම බයයි.', '{d} මැරිලා… කවුද ළඟ හිටියේ?'],
  idle: ['මම වැඩ කරමින් හිටියේ, කිසිම දෙයක් දැක්කේ නැහැ.', 'කවුද කියලා මට තේරෙන්නේ නැහැ.', '{r} ටිකක් සැක හිතෙනවා…', 'මම {r} එක්ක එකට කෑවා, එයා හොඳයි.', 'සාක්ෂි නැහැ, skip කරමු.', 'අද ගම හරිම නිශ්ශබ්දයි…'],
  cur: ['මටත් ඇඟ නරකයි… කවුද මට ශාප කළේ?']
};
const pick = a => a[Math.floor(Math.random() * a.length)];
function botAlive() { return bots.filter(b => !isDead(b.id)); }
function startBots() {
  closeOv('#res'); closeOv('#meet'); closeTask();
  Net.joinBots(); Net.onChange = onNet; mode = 'net'; joined = true; me.t = Date.now();
  Object.assign(Net.my, { n: me.n, lk: me.lk, t: me.t, x: Math.round(me.x), y: Math.round(me.y), f: me.f });
  const names = [...NPC_NAMES].sort(() => Math.random() - .5).slice(0, 5);
  bots = names.map((n, i) => {
    const id = 'bot' + i, s = { n, lk: [i % 3, (i * 5 + 3) % 12, (i + 1) % 4, i === 1 ? 1 : (i + 2) % 4], t: me.t + i + 1, x: R.P.amb.x, y: R.P.amb.y + 120, f: 1, mv: 0 };
    Net.states.set(id, s); disp.delete(id);
    return { id, s, done: 0, k: 0, ox: (Math.random() - .5) * 50, oy: 20 + Math.random() * 30, wait: Math.random() * 3 };
  });
  const pl = [['me', me.n, me.lk.slice()], ...bots.map(b => [b.id, b.s.n, b.s.lk])];
  const n = R.startGame(R.lobby({ y: 1, ct: 25, cd: 15, mt: 45 }), pl);
  n.ik = R.enc(JSON.stringify([['me', Math.floor(Math.random() * R.SANNI.length)]]), 'sn' + n.gid);
  const rl = {}; [...bots].sort(() => Math.random() - .5).forEach((b, i) => { const r = ['katt', 'veda', 'mula'][i]; if (r) rl[b.id] = r; });
  n.rk = R.enc(JSON.stringify(rl), 'rl' + n.gid);
  G = R.lobby(); wasHost = true;
  for (const k in hostMem) delete hostMem[k];
  enterGame(); commit(n, true);
  bots.forEach((b, i) => { const a = (i + 1) / (bots.length + 1) * Math.PI * 2; b.s.x = R.P.amb.x + Math.cos(a) * 150; b.s.y = R.P.amb.y + 40 + Math.sin(a) * 105; if (R.blocked(b.s.x, b.s.y)) { b.s.x = R.P.amb.x; b.s.y = R.P.amb.y + 130; } });
}
function moveBot(b, tx, ty, dt) {
  const s = b.s, dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy);
  if (d < 16) { s.mv = 0; return true; }
  let sp = 78 * dt; if (G.fx && G.fx.t === 'slow') sp *= .5; if (b.slow > performance.now()) sp *= .4;
  const nx = s.x + dx / d * sp, ny = s.y + dy / d * sp;
  let moved = false;
  if (!R.blocked(nx, s.y) && !fireBlocked(nx, s.y)) { s.x = nx; moved = true; } if (!R.blocked(s.x, ny) && !fireBlocked(s.x, ny)) { s.y = ny; moved = true; }
  if (!moved) { b.stuck = (b.stuck || 0) + dt; if (b.stuck > .6) { b.stuck = 0; s.x += (Math.random() - .5) * 30; s.y += (Math.random() - .5) * 30; if (R.blocked(s.x, s.y)) { s.x = R.P.amb.x; s.y = R.P.amb.y + 130; } } }
  s.f = dx < 0 ? -1 : 1; s.mv = 1; return false;
}
function botTick(dt) {
  if (Net.kind !== 'bots') return;
  if (G.ph !== 'play') { for (const b of bots) b.s.mv = 0; return; }
  for (const b of bots) {
    const s = b.s;
    if (isDead(b.id)) { s.mv = 0; s.rt = null; continue; }
    const nowB = performance.now();
    if (b.push && Math.abs(b.push.x) + Math.abs(b.push.y) > 5) { const px = s.x + b.push.x * dt, py = s.y + b.push.y * dt; if (!R.blocked(px, s.y) && !fireBlocked(px, s.y)) s.x = px; if (!R.blocked(s.x, py) && !fireBlocked(s.x, py)) s.y = py; b.push.x *= Math.pow(.02, dt); b.push.y *= Math.pow(.02, dt); }
    if (b.frozen > nowB) { s.mv = 0; continue; }
    for (let i = traps.length - 1; i >= 0; i--) { const tr = traps[i]; if (dist(s, tr) < 32) { b.slow = nowB + 6000; burst(tr.x, tr.y, '#8fbf3a', 40, { v: 140 }); traps.splice(i, 1); } }
    s.rt = R.inMadu(s) && (b.helper || cursedE(b.id) || b.joinRite) && !(G.rt && !G.rt.ok) ? G.gid : null;
    const cur = cursedE(b.id);
    if (cur && b.heal === undefined) {
      b.heal = Math.random() < .65;
      if (b.heal) { botAlive().filter(o => o !== b && !cursedE(o.id)).sort((p, q) => dist(p.s, s) - dist(q.s, s)).slice(0, 2).forEach(h => { h.helper = b.id; }); }
    }
    if (!cur) b.heal = undefined;
    for (const bd of G.bodies || []) if (Math.hypot(bd[1] - s.x, bd[2] - s.y) < 150) { b.k++; s.call = { g: G.gid, m: G.mid, b: bd[0], k: b.k }; b.saw = bd[0]; break; }
    let goal = null;
    // role behaviour
    const role = RLm[b.id];
    if (role === 'katt' && !b.tested && G.clk > (b.testAt || (b.testAt = 30 + Math.random() * 40))) {
      const near = (G.pl || []).map(q => q[0]).filter(id => id !== b.id && !isDead(id)).map(id => [id, id === 'me' ? me : Net.states.get(id)]).filter(([, p]) => p && dist(p, s) < 220).sort((p, q) => dist(p[1], s) - dist(q[1], s))[0];
      if (near) { b.tested = near[0]; if (near[0] === 'me') { b.sus = 'me'; b.wit = true; b.kattSaw = true; } }
    }
    if (role === 'veda' && !(b.medAt > G.clk)) {
      const sick = (G.cur || []).map(e => e[0]).filter(id => id !== b.id).map(id => [id, id === 'me' ? me : Net.states.get(id)]).filter(([, p]) => p)[0];
      if (sick) { if (dist(sick[1], s) < 90) { b.k++; s.md = { g: G.gid, v: sick[0], k: b.k }; b.medAt = G.clk + 40; } else goal = { x: sick[1].x + 20, y: sick[1].y }; }
    }
    if (G.sab) { const fix = botAlive().filter(o => !cursedE(o.id)).sort((p, q) => dist(p.s, R.P.lamp) - dist(q.s, R.P.lamp)).slice(0, 2); if (fix.includes(b)) goal = { x: R.P.lamp.x + (b.ox > 0 ? 30 : -30), y: R.P.lamp.y + 20 }; }
    if (goal) { moveBot(b, goal.x, goal.y, dt); continue; }
    if (b.wit) { goal = R.P.bell; if (dist(s, R.P.bell) < 70) { b.k++; s.call = { g: G.gid, m: G.mid, b: null, k: b.k }; b.wit = false; } }
    else if (cur && b.heal) goal = R.P.madu;
    else if (b.helper && cursedE(b.helper)) goal = { x: R.P.madu.x + b.ox, y: R.P.madu.y + b.oy - 30 };
    else if (b.joinRite && dancing && G.rt && G.rt.ok) goal = { x: R.P.madu.x + b.ox, y: R.P.madu.y + b.oy - 30 };
    else { b.helper = null; b.joinRite = false; }
    if (dancing && !b.joinRite && !b.wit && G.rt && G.rt.ok && botAlive().filter(o => o.joinRite).length < 2 && dist(s, R.P.madu) < 700 && Math.random() < dt * .3) b.joinRite = true;
    if (goal) { moveBot(b, goal.x, goal.y, dt); continue; }
    if (b.wait > 0) { b.wait -= dt; s.mv = 0; if (b.wait <= 0 && b.atTask) { b.done = Math.min(R.TASK_N, b.done + 1); s.td = [G.gid, b.done]; b.atTask = false; } continue; }
    if (!b.task) b.task = b.done < R.TASK_N ? pick(R.TASKS) : { x: R.P.amb.x + (Math.random() - .5) * 200, y: R.P.amb.y + 40 };
    if (moveBot(b, b.task.x + b.ox, b.task.y + b.oy, dt)) { b.atTask = b.done < R.TASK_N; b.wait = b.atTask ? 10 + Math.random() * 8 : 3; b.task = null; }
  }
}
function botWitness(victim) {
  if (Net.kind !== 'bots' || (G.fx && G.fx.t === 'dark') || isInvis('me') || inFog(me)) return;
  const dg = disguise.get('me'), who = dg && dg.until > performance.now() ? dg.as : 'me';
  for (const b of botAlive()) if (b.id !== victim && b.id !== who && dist(b.s, me) < 240 && !inFog(b.s) && Math.random() < .8) { b.wit = true; b.sus = who; }
}
function botSpell(sp) {
  if (sp.t === 'wind' || sp.t === 'pull') { for (const o of botAlive()) { const dx = o.s.x - sp.x, dy = o.s.y - sp.y, d = Math.hypot(dx, dy) || 1; if (d < 250) { const k = sp.t === 'wind' ? 900 : -Math.min(900, d * 4); o.push = { x: dx / d * k, y: dy / d * k }; } } return; }
  const b = bots.find(x => x.id === sp.v); if (!b || isDead(b.id)) return;
  if (sp.t === 'freeze') { b.frozen = performance.now() + 5000; b.s.fz = 1; setTimeout(() => { b.s.fz = 0; }, 5000); }
  if (sp.t === 'mute') b.muted = (G.mid || 0) + 1;
  if (sp.t === 'madness' || sp.t === 'blind' || sp.t === 'confuse') { b.task = { x: 200 + Math.random() * 1600, y: 200 + Math.random() * 1000 }; b.wait = 0; b.atTask = false; if (Math.random() < .5) { b.wit = false; } }
  if (sp.t === 'possess') { b.s.x = sp.x; b.s.y = sp.y; disp.delete(b.id); }
}
function botRiteBad() {
  if (!dancing) return;
  for (const b of botAlive()) if (R.inMadu(b.s) && Math.random() < .65) { b.sus = 'me'; b.wit = true; b.riteSaw = true; }
}
function botMeeting() {
  if (Net.kind !== 'bots') return;
  const mid = G.mid, alive = botAlive(), accusers = alive.filter(b => b.sus && !isDead(b.sus));
  const accused = accusers.length ? accusers.map(b => b.sus).sort((a, c) => accusers.filter(x => x.sus === c).length - accusers.filter(x => x.sus === a).length)[0] : null;
  const others = b => (G.pl || []).map(q => q[0]).filter(id => id !== b.id && !isDead(id));
  const fill = (t, b) => t.replace('{y}', plName(b.sus || accused || 'me')).replace('{d}', plName(G.body || '')).replace('{r}', plName(pick(others(b))));
  alive.forEach((b, i) => setTimeout(() => {
    if (G.ph !== 'meet' || G.mid !== mid) return;
    let line, vote;
    if (b.muted === G.mid) { chatLog.push([b.id, '(ගොළු වෙලා — කතා කරන්න බැහැ)']); renderChat(); return; }
    if (b.sus && !isDead(b.sus)) { line = pick(b.kattSaw ? BOT.katt : b.riteSaw ? BOT.rite : BOT.wit); vote = b.sus; }
    else if (accused === b.id) { line = pick(BOT.def); vote = pick(others(b)); }
    else if (G.body && b.saw === G.body) { line = pick(BOT.body); vote = accused || (Math.random() < .35 ? pick(others(b)) : 'skip'); }
    else if (cursedE(b.id)) { line = BOT.cur[0]; vote = accused || 'skip'; }
    else if (G.sabFixed && Math.random() < .3) { line = pick(BOT.sab); vote = accused || 'skip'; }
    else { line = pick(BOT.idle); vote = accused && Math.random() < .7 ? accused : Math.random() < .3 ? pick(others(b)) : 'skip'; }
    chatLog.push([b.id, fill(line, b)]); renderChat();
    setTimeout(() => { if (G.ph === 'meet' && G.mid === mid) b.s.vote = { g: G.gid, m: mid, v: vote }; }, 1500 + Math.random() * 3000);
  }, 1500 + i * 1700 + Math.random() * 1200));
}
$('#yakaB').addEventListener('click', () => { ac(); goLand(); me.n = $('#nm').value.trim().slice(0, 12) || 'මම'; store.set('name', me.n); startBots(); });

// ---------------- main loop ----------------
const cam = { x: 1000, y: 700 };
let lastT = performance.now(), lastSend = 0, lastLob = 0, anim = 0, titleA = 0;
function loop(ts) {
  const dt = Math.max(0, Math.min(.05, (ts - lastT) / 1000)); lastT = ts; anim += dt;
  if (mode === 'title' || mode === 'solo') tickNpcs(dt);
  if (mode === 'net' && Net.kind === 'bots') botTick(dt);
  if (mode === 'title') {
    titleA += dt * .05;
    cam.x = 1000 + Math.cos(titleA) * 520; cam.y = 700 + Math.sin(titleA * 1.3) * 330;
  } else {
    const frozen = !!modal || G.ph === 'meet' || G.ph === 'ej' || G.ph === 'end' || !$('#reveal').classList.contains('hide') || (!$('#res').classList.contains('hide') && G.ph !== 'lobby');
    let vx = 0, vy = 0;
    if (!frozen) {
      if (keys.a || keys.arrowleft) vx--; if (keys.d || keys.arrowright) vx++; if (keys.w || keys.arrowup) vy--; if (keys.s || keys.arrowdown) vy++;
      if (joy && Math.hypot(joy.dx, joy.dy) > 8) { vx = joy.dx / 55; vy = joy.dy / 55; }
    }
    let m = Math.hypot(vx, vy); if (m > 1) { vx /= m; vy /= m; }
    const ghost = amDead(); let sp = (ghost ? 270 : 230) * dt;
    const nowP = performance.now();
    if (G.fx && G.fx.t === 'slow' && !amYaka() && !ghost) sp *= .5;
    if (FX.slowed > nowP && !ghost) sp *= .4;
    if (FX.rage > nowP) sp *= 2;
    if (FX.invert > nowP) { vx = -vx; vy = -vy; }
    if (FX.frozen > nowP || dancing) { vx = 0; vy = 0; }
    if (dancing && (!R.inMadu(me) || G.ph !== 'play')) { dancing = false; Net.set({ rt: null }); }
    // traps
    if (!amYaka() && !ghost) for (let i = traps.length - 1; i >= 0; i--) { const tr = traps[i]; if (tr.until < nowP) { traps.splice(i, 1); continue; } if (dist(me, tr) < 32) { FX.slowed = nowP + 6000; burst(tr.x, tr.y, '#8fbf3a', 40, { v: 140 }); toast('වමන උගුලක! කකුල් ඇලිලා', '#a6d65a'); SFX.bad(); traps.splice(i, 1); } }
    // knockback
    if (Math.abs(FX.push.x) + Math.abs(FX.push.y) > 5) {
      const px = me.x + FX.push.x * dt, py = me.y + FX.push.y * dt;
      if (!R.blocked(px, me.y, ghost) && !fireBlocked(px, me.y)) me.x = px; if (!R.blocked(me.x, py, ghost) && !fireBlocked(me.x, py)) me.y = py;
      FX.push.x *= Math.pow(.02, dt); FX.push.y *= Math.pow(.02, dt);
    }
    m = Math.hypot(vx, vy); me.mv = m > .05;
    if (me.mv) {
      if (Math.abs(vx) > .1) me.f = vx < 0 ? -1 : 1;
      const nx = me.x + vx * sp, ny = me.y + vy * sp;
      const fb = (x, y) => !amYaka() && !ghost && fireBlocked(x, y);
      if (!R.blocked(nx, me.y, ghost) && !fb(nx, me.y)) me.x = nx; if (!R.blocked(me.x, ny, ghost) && !fb(me.x, ny)) me.y = ny;
      if (Math.random() < dt * 9 && !ghost) dust.push({ x: me.x - me.f * 6, y: me.y, a: 1 });
    }
    if (mode === 'net' && joined && ts - lastSend > 66) {
      const x = Math.round(me.x), y = Math.round(me.y);
      const fz = FX.frozen > performance.now() ? 1 : 0;
      if (x !== me.sx || y !== me.sy || me.f !== me.sf || me.mv !== me.smv || fz !== me.sfz) { me.sx = x; me.sy = y; me.sf = me.f; me.smv = me.mv; me.sfz = fz; Net.set({ x, y, f: me.f, mv: me.mv ? 1 : 0, fz }); lastSend = ts; }
    }
    for (const [id, s] of Net.states) {
      if (id === Net.myId || !s || typeof s.x !== 'number') continue;
      const d = disp.get(id), k = Math.min(1, dt * 12);
      if (!d) disp.set(id, { x: s.x, y: s.y }); else { d.x += (s.x - d.x) * k; d.y += (s.y - d.y) * k; }
    }
    cam.x += (me.x - cam.x) * Math.min(1, dt * 7); cam.y += (me.y - cam.y) * Math.min(1, dt * 7);
    if (G.ph === 'meet') { const sl = Math.max(0, Math.ceil((meetEnd - Date.now()) / 1000)); $('#mt').textContent = String(Math.floor(sl / 60)).padStart(2, '0') + ':' + String(sl % 60).padStart(2, '0'); }
    updateTargets(); updateBanner();
    {
      let tv = 0; Mus.fast = 0;
      if (G.ph === 'play' && G.rt && G.rt.d > 0) { const d = dist(me, R.P.madu); tv = Math.max(0, 1 - d / 700) * .9; Mus.fast = G.rt.p > 50 ? 1 : 0; }
      if (!$('#splash').classList.contains('hide')) { tv = 1; Mus.fast = 1; }
      if (G.ph === 'meet') tv = Math.max(tv, .18);
      if (G.night && G.ph === 'play') tv = Math.max(tv, .12);
      if (G.ph === 'end') tv = .4;
      Mus.target = tv;
    }
    if (G.ev && G.ev.t === 'rain' && G.ph === 'play' && performance.now() > nextBolt) { flashT = performance.now(); nextBolt = flashT + 5000 + Math.random() * 6000; SFX.thunder(); shake(4, .3); }
    if (shakeT > 0) { shakeT -= dt; if (shakeT <= 0) shakeM = 0; }
    for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt * q.dec; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .94; q.vy *= .94; if (q.life <= 0) parts.splice(i, 1); }
    for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.life -= dt * .6; f.y -= 30 * dt; if (f.life <= 0) floats.splice(i, 1); }
    if (lobDirty && ts - lastLob > 400) { lobDirty = false; lastLob = ts; renderLobby(); renderHUD(); }
  }
  if (mode !== 'title') { try { drawMini(ts); } catch (e) {} }
  if (mode !== 'title') { try { draw(ts); } catch (err) { if (!loop.e) { loop.e = 1; console.error('draw', err); } ctx.setTransform(1, 0, 0, 1, 0, 0); } }
  requestAnimationFrame(loop);
if (new URLSearchParams(location.search).has('local')) window.__sn = { me, bots: () => bots, doPow, doRite, FX, openTask, forceY: i => { myY = i; myD = i; Y = [['me', i]]; const n = JSON.parse(JSON.stringify(G)); n.ik = R.enc(JSON.stringify(Y), 'sn' + n.gid); G = n; powReady = 0; renderHUD(); }, G: () => G, tgt: () => tgt, doCur, doRep, doUse, myY: () => myY, done: () => done.size };
}
const dust = [];

let bannerKey = '';
function updateBanner() {
  const b = $('#banner'); let txt = '', cls = '';
  const c = cursedE(Net.myId);
  if (c && G.ph === 'play' && !amDead()) { txt = c[2] ? `සුව වෙමින් ${c[2]}%` : `ශාපයක්! තොවිල් මඩුවට යන්න`; cls = c[2] ? 'ok' : 'cur'; }
  else if ((G.ward || 0) > (G.clk || 0) && G.ph === 'play') { txt = amYaka() ? `සාන්තිය නිසා ශාප බැහැ · ${G.ward - G.clk}s` : `සාන්තියේ ආරක්ෂාව · ${G.ward - G.clk}s`; cls = 'fx'; }
  else if (dancing && G.rt) { txt = `යක් සාන්තිය: නටන්නෝ ${G.rt.d} / ${G.rt.need}${G.rt.p ? ' · ' + G.rt.p + '%' : ''}`; cls = 'fx'; }
  else if (G.sab && G.ph === 'play') { txt = amYaka() ? `පහන නිවිලා · ${G.sab.left}s` : `පහන නිවිලා · පන්සලට දෙදෙනෙක් · ${G.sab.left}s${G.sab.p ? ' · ' + G.sab.p + '%' : ''}`; cls = 'cur'; }
  else if (G.fx && G.ph === 'play') { txt = G.fx.t === 'dark' ? 'දේව අඳුර' : 'කොර බර · ඇඟ හෙමින්'; cls = 'fx'; }
  const clk = G.clk || 0; $('#moon').style.left = Math.min(100, clk / (R.NIGHT_AT * 1.6) * 100) + '%';
  const ct = G.night ? 'මැදියම' : clk > R.NIGHT_AT * .5 ? 'රෑ වෙනවා' : 'හැන්දෑව'; if ($('#clkT').textContent !== ct) $('#clkT').textContent = ct;
  // life bar
  const lb = $('#lifeBar'), lt = $('#lifeTxt');
  if (amDead()) { lb.style.width = '100%'; lb.className = 'dead'; lt.textContent = 'ආත්මය'; }
  else if (c) { const mx = Math.max(c[1], (G.cfg && G.cfg.ct) || 35); lb.style.width = Math.max(4, c[1] / mx * 100) + '%'; lb.className = 'cur'; lt.textContent = c[1] + 's'; }
  else { lb.style.width = '100%'; lb.className = ''; lt.textContent = '100 / 100'; }
  const k = txt + cls; if (k === bannerKey) return; bannerKey = k;
  const bic = cls === 'cur' ? (G.sab && !c ? 'lamp' : 'curse') : cls === 'ok' ? 'leaf' : 'dark';
  b.innerHTML = txt ? Icons.svg(bic, 16) + '<span>' + esc(txt) + '</span>' : ''; b.className = 'st ' + cls + (txt ? '' : ' hide');
}

// ---------------- minimap ----------------
let miniBase = null, miniT = 0;
function drawMini(now) {
  const mc = $('#mini'); if (!mc || mc.classList.contains('hide') || now - miniT < 180) return; miniT = now;
  const c = mc.getContext('2d'), S2 = mc.width, sc = S2 / R.W * 1.15, ox = (S2 - R.W * sc) / 2, oy = (S2 - R.H * sc) / 2;
  const X = x => ox + x * sc, Yy = y => oy + y * sc;
  if (!miniBase) {
    miniBase = document.createElement('canvas'); miniBase.width = miniBase.height = S2; const b = miniBase.getContext('2d');
    b.fillStyle = '#2f5a2a'; b.fillRect(0, 0, S2, S2);
    b.fillStyle = '#7fae55'; b.fillRect(X(140), Yy(1000), 520 * sc, 330 * sc);
    b.fillStyle = '#2f78b8'; b.beginPath(); b.ellipse(X(R.P.pond.x), Yy(R.P.pond.y), R.P.pond.rx * sc, R.P.pond.ry * sc, 0, 0, 7); b.fill();
    b.fillStyle = '#e8d6a8'; b.beginPath(); b.arc(X(R.P.madu.x), Yy(R.P.madu.y), R.P.madu.r * sc, 0, 7); b.fill();
    b.fillStyle = '#c9a77a'; for (const [x, y, w, h] of R.RECTS) b.fillRect(X(x), Yy(y), w * sc, h * sc);
    b.fillStyle = '#a89878'; b.fillRect(X(880), Yy(640), 240 * sc, 165 * sc);
    b.fillStyle = '#fbfaf4'; b.beginPath(); b.arc(X(R.P.stupa.x), Yy(R.P.stupa.y), 55 * sc, 0, 7); b.fill();
  }
  c.clearRect(0, 0, S2, S2); c.drawImage(miniBase, 0, 0);
  for (const t of myTasks) if (!done.has(t.id) && !amYaka()) { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(X(t.x), Yy(t.y), 5, 0, 7); c.fill(); }
  c.fillStyle = '#e8bd52'; c.beginPath(); c.arc(X(R.P.bell.x), Yy(R.P.bell.y), 4, 0, 7); c.fill();
  if (G.sab) { c.strokeStyle = '#ff6a5a'; c.lineWidth = 3; c.beginPath(); c.arc(X(R.P.lamp.x), Yy(R.P.lamp.y), 9 + Math.sin(now / 150) * 3, 0, 7); c.stroke(); }
  if (amYaka()) { c.strokeStyle = 'rgba(224,64,43,.8)'; c.lineWidth = 2; for (const [x, y] of R.CROSS) { c.beginPath(); c.arc(X(x), Yy(y), 4, 0, 7); c.stroke(); } }
  c.fillStyle = amYaka() ? '#ff4a3a' : '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.arc(X(me.x), Yy(me.y), 7, 0, 7); c.fill(); c.stroke();
}

// ---------------- drawing ----------------
function visionR() {
  if (mode === 'title') return 0;
  if (amDead()) return 9999;
  if (performance.now() - flashT < 380) return 9999;
  if (amYaka()) return 340;
  if (FX.blind > performance.now()) return 55;
  if (inFog(me)) return 80;
  if (G.fx && G.fx.t === 'dark') return 120;
  let v = 250;
  if (G.night) v -= 40;
  if (G.ev && G.ev.t === 'rain') v -= 30;
  if (G.sab) v *= .35 + .65 * (G.sab.left / R.SAB_TIME);
  return Math.max(90, v);
}
function draw(ts) {
  const t = anim;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#1d3a1a'; ctx.fillRect(0, 0, W, H);
  const shx = shakeT > 0 ? (Math.random() - .5) * shakeM * 2 : 0, shy = shakeT > 0 ? (Math.random() - .5) * shakeM * 2 : 0;
  const vw = W / S, vh = H / S, x0 = cam.x - vw / 2 + shx / S, y0 = cam.y - vh / 2 + shy / S;
  const view = { x0, y0, x1: x0 + vw, y1: y0 + vh };
  ctx.save(); ctx.scale(S, S); ctx.translate(-x0, -y0);
  const pl = playing(), vis = visionR(), iDead = amDead();
  A.drawGround(ctx, t, view, c => {
    // task markers
    for (const tk of R.TASKS) {
      const mine = pl && myTasks.includes(tk) && !done.has(tk.id);
      const pulse = .5 + .5 * Math.sin(t * 4 + tk.x);
      c.fillStyle = mine ? `rgba(244,163,0,${.25 + pulse * .25})` : 'rgba(255,255,255,.08)';
      c.beginPath(); c.ellipse(tk.x, tk.y + 6, mine ? 30 : 22, mine ? 12 : 9, 0, 0, 7); c.fill();
      if (mine) { c.strokeStyle = amYaka() ? 'rgba(244,163,0,.4)' : `rgba(255,214,120,${.6 + pulse * .4})`; c.lineWidth = 3; c.beginPath(); c.ellipse(tk.x, tk.y + 6, 34 + pulse * 4, 14 + pulse * 2, 0, 0, 7); c.stroke();
        c.fillStyle = '#ffd677'; c.beginPath(); c.moveTo(tk.x, tk.y - 40 - pulse * 6); c.lineTo(tk.x - 8, tk.y - 54 - pulse * 6); c.lineTo(tk.x + 8, tk.y - 54 - pulse * 6); c.fill(); }
    }
    // healing ring at the maduwa
    for (const e of G.cur || []) if (e[2] > 0) {
      const d = e[0] === Net.myId ? me : disp.get(e[0]); if (!d) continue;
      c.strokeStyle = '#8ff0a4'; c.lineWidth = 5; c.beginPath(); c.arc(d.x, d.y - 20, 34, -Math.PI / 2, -Math.PI / 2 + e[2] / 100 * Math.PI * 2); c.stroke();
    }
    if (G.ph === 'play') for (const b of G.bodies || []) A.body(c, b[1], b[2], plLook(b[0]), t);
    const nowP = performance.now();
    // ritual circle glow
    if (G.ph === 'play' && G.rt && G.rt.d > 0) {
      const M = R.P.madu; c.strokeStyle = `rgba(255,200,90,${.3 + .3 * Math.sin(t * 8)})`; c.lineWidth = 6; c.beginPath(); c.arc(M.x, M.y, M.r + 8, 0, 7); c.stroke();
      if (G.rt.p) { c.strokeStyle = '#ffd677'; c.lineWidth = 10; c.beginPath(); c.arc(M.x, M.y, M.r + 18, -Math.PI / 2, -Math.PI / 2 + G.rt.p / 100 * Math.PI * 2); c.stroke(); }
    }
    // traps (only the demon sees them)
    if (amYaka()) for (const tr of traps) if (tr.until > nowP) { c.fillStyle = 'rgba(140,190,50,.45)'; c.beginPath(); c.ellipse(tr.x, tr.y, 26, 12, 0, 0, 7); c.fill(); }
    // snakes
    for (const sn of G.snk || []) { const [_, sx, sy] = sn; c.save(); c.translate(sx, sy); c.strokeStyle = '#2f5a2a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 10; i++) { const u = i / 10; c.lineTo(-26 + u * 40, Math.sin(u * 9 + t * 6) * 5); } c.stroke(); c.fillStyle = '#2f5a2a'; c.beginPath(); c.ellipse(16, -12 + Math.sin(t * 3) * 2, 10, 13, 0, 0, 7); c.fill(); c.fillStyle = '#e8c547'; c.beginPath(); c.arc(16, -14, 2.5, 0, 7); c.fill(); c.fillStyle = '#ff4a4a'; c.fillRect(16, -2, 2, 6 + Math.sin(t * 20) * 2); c.restore(); }
    // fire rings
    for (const f of fires) if (f.until > nowP) { const a = Math.min(1, (f.until - nowP) / 1000); for (let i = 0; i < 26; i++) { const an = i / 26 * Math.PI * 2, fx2 = f.x + Math.cos(an) * f.r, fy2 = f.y + Math.sin(an) * f.r * .9, h = 16 + Math.sin(t * 14 + i) * 6; c.globalAlpha = a; c.fillStyle = i % 2 ? '#ff8a1a' : '#ffd23f'; c.beginPath(); c.ellipse(fx2, fy2 - h / 2, 6, h / 2 + 2, 0, 0, 7); c.fill(); } c.globalAlpha = 1; }
    // blast warnings
    for (let i = blastWarn.length - 1; i >= 0; i--) { const b = blastWarn[i], left = b.at - nowP; if (left < -300) { blastWarn.splice(i, 1); continue; } const u = 1 - Math.max(0, left) / 2000; c.strokeStyle = `rgba(255,80,40,${.4 + .5 * Math.sin(t * 20)})`; c.lineWidth = 4; c.beginPath(); c.arc(b.x, b.y, 105 * u, 0, 7); c.stroke(); c.fillStyle = '#3a2a1a'; c.fillRect(b.x - 8, b.y - 12, 16, 14); c.fillStyle = '#ffb020'; c.beginPath(); c.arc(b.x + 6, b.y - 16, 3 + Math.random() * 2, 0, 7); c.fill(); }
    if (amYaka() && G.ph === 'play') for (const [cx2, cy2] of R.CROSS) {
      c.save(); c.translate(cx2, cy2); c.rotate(t * .6); c.strokeStyle = `rgba(200,40,60,${.45 + .25 * Math.sin(t * 3)})`; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, 30, 0, 7); c.stroke(); for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(18, 0); c.lineTo(30, 0); c.stroke(); } c.restore();
    }
    if (G.sab && G.ph === 'play') {
      const L = R.P.lamp, pu = .5 + .5 * Math.sin(t * 6);
      c.strokeStyle = `rgba(255,214,120,${.4 + pu * .4})`; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.arc(L.x, L.y, 80, 0, 7); c.stroke(); c.setLineDash([]);
      if (G.sab.p) { c.strokeStyle = '#ffd677'; c.lineWidth = 7; c.beginPath(); c.arc(L.x, L.y, 86, -Math.PI / 2, -Math.PI / 2 + G.sab.p / 100 * Math.PI * 2); c.stroke(); }
    }
    // dust
    for (let i = dust.length - 1; i >= 0; i--) { const d = dust[i]; d.a -= .03; d.y -= .2; if (d.a <= 0) { dust.splice(i, 1); continue; } c.fillStyle = `rgba(200,140,90,${d.a * .35})`; c.beginPath(); c.arc(d.x, d.y, 5 + (1 - d.a) * 6, 0, 7); c.fill(); }
  });
  // people
  const people = [];
  if (mode === 'title' || mode === 'solo') for (const n of npcs) people.push({ x: n.x, y: n.y, lk: n.lk, f: n.f, mv: n.mv, n: mode === 'solo' ? n.n : '', seed: n.seed });
  if (mode === 'net') {
    const live = G.ph !== 'lobby';
    for (const [id, s] of Net.states) {
      if (id === Net.myId || !s || !s.n) continue;
      const d = disp.get(id); if (!d) continue;
      const ghost = live && (!inPl(id) || isDead(id));
      if (ghost && !iDead) continue;
      if (!ghost && live && !iDead && Math.hypot(d.x - me.x, d.y - me.y) > vis + 30) continue;
      if (live && !iDead && isInvis(id)) continue;
      let lk = live && inPl(id) ? plLook(id) : (Array.isArray(s.lk) ? s.lk : [0, 0, 1, 0]);
      let nm = live && inPl(id) ? plName(id) : String(s.n).slice(0, 12);
      const dg = disguise.get(id); if (live && dg && dg.until > performance.now()) { lk = plLook(dg.as); nm = plName(dg.as); }
      const conf = FX.confuse > performance.now() && live;
      if (conf) { lk = [0, 6, 1, 0]; nm = '?'; }
      people.push({ id, x: d.x, y: d.y, lk, f: +s.f < 0 ? -1 : 1, mv: !!s.mv, n: conf ? '' : nm + (amYaka() && live && Y.some(q => q[0] === id) ? ' ☾' : ''), ghost, cursed: live && !conf && !!cursedE(id), seed: id.charCodeAt(0), dance: live && s.rt === G.gid && R.inMadu(d), frozen: !!s.fz });
    }
  }
  const myDg = disguise.get(Net.myId), myDis = G.ph !== 'lobby' && myDg && myDg.until > performance.now();
  if (mode !== 'title') people.push({ id: Net.myId, x: me.x, y: me.y, lk: myDis ? plLook(myDg.as) : me.lk, f: me.f, mv: me.mv, n: myDis ? plName(myDg.as) + ' (වෙස්)' : me.n, me: true, ghost: iDead, cursed: !!cursedE(Net.myId), seed: 3, dance: dancing, frozen: FX.frozen > performance.now(), alpha: isInvis(Net.myId) ? .35 : 1 });
  const underAmb = mode !== 'title' && me.x > 845 && me.x < 1155 && me.y > 590 && me.y < 830;
  A.drawTall.ring = performance.now() - bellRing < 2500;
  A.drawTall.lampsLit = !G.sab;
  A.drawTall(ctx, t, people, p => {
    if (p.ghost) A.ghost(ctx, p.x, p.y, p.lk, t, p.me ? .6 : .45);
    else A.villager(ctx, p.x, p.y, p.lk, { f: p.f, mv: p.mv, t, cursed: p.cursed, seed: p.seed, dance: p.dance, frozen: p.frozen, alpha: p.alpha });
    const rv = p.id && reveal.get(p.id);
    if (rv && rv.until > performance.now() && !(p.id !== Net.myId && isInvis(p.id))) { const a = Math.min(1, (rv.until - performance.now()) / 400); ctx.save(); ctx.globalAlpha = a; const fi = IMG.face[rv.d | 0]; if (fi && fi.complete && fi.naturalWidth) { ctx.beginPath(); ctx.arc(p.x + 1, p.y - 44, 26, 0, 7); ctx.clip(); ctx.drawImage(fi, p.x - 32, p.y - 76, 66, 52); } else A.mask(ctx, p.x + 1, p.y - 42, 30, rv.idx, t); ctx.restore(); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#e0402b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x + 1, p.y - 44, 26, 0, 7); ctx.stroke(); ctx.restore(); }
    if (p.n) {
      ctx.font = '700 13px "Noto Sans Sinhala",sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(0,0,0,.65)';
      ctx.fillStyle = p.me ? '#ffd677' : p.cursed ? '#d6b0ff' : '#fff';
      const ce = p.cursed && p.id ? cursedE(p.id) : null;
      const label = p.n + (ce ? ' · ලෙඩ ' + ce[1] + 's' : '');
      ctx.strokeText(label, p.x, p.y - 84); ctx.fillText(label, p.x, p.y - 84);
    }
  }, underAmb);
  A.drawFireflies(ctx, t);
  { const nowP = performance.now(); for (const f of fogs) if (f.until > nowP) { const a = Math.min(1, (f.until - nowP) / 1500) * .8; for (let i = 0; i < 9; i++) { const an = i / 9 * Math.PI * 2 + t * .2, rr2 = f.r * .55; const g = ctx.createRadialGradient(f.x + Math.cos(an) * rr2, f.y + Math.sin(an) * rr2 * .6, 0, f.x + Math.cos(an) * rr2, f.y + Math.sin(an) * rr2 * .6, f.r * .7); g.addColorStop(0, `rgba(200,212,225,${a * .32})`); g.addColorStop(1, 'rgba(200,212,225,0)'); ctx.fillStyle = g; ctx.fillRect(f.x - f.r * 1.4, f.y - f.r * 1.4, f.r * 2.8, f.r * 2.8); } } }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const q of parts) { ctx.globalAlpha = Math.max(0, q.life); ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (.5 + q.life * .5), 0, 7); ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = 1;
  for (const f of floats) { ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.5)); ctx.font = '800 18px "Noto Sans Sinhala",sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeText(f.t, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(f.t, f.x, f.y); }
  ctx.globalAlpha = 1;
  ctx.restore();

  // lighting
  const dark = mode === 'title' ? .38 : (pl && !iDead) ? (G.night || (G.fx && G.fx.t === 'dark') || G.sab ? .9 : .76) : .4;
  lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, lc.width, lc.height);
  lctx.fillStyle = `rgba(10,10,38,${dark})`; lctx.fillRect(0, 0, lc.width, lc.height);
  lctx.globalCompositeOperation = 'destination-out';
  const sx = x => (x - x0) * S / 2, sy = y => (y - y0) * S / 2;
  const hole = (x, y, r, k) => { const g = lctx.createRadialGradient(sx(x), sy(y), r * S / 2 * .35, sx(x), sy(y), r * S / 2); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); lctx.fillStyle = g; lctx.beginPath(); lctx.arc(sx(x), sy(y), r * S / 2, 0, 7); lctx.fill(); };
  if (mode !== 'title' && vis < 9999) hole(me.x, me.y - 20, vis, 1);
  for (const [lx, ly, lr] of R.LAMPS) hole(lx, ly, lr * (1 + Math.sin(t * 9 + lx) * .04), pl && !iDead ? .55 : .8);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(lc, 0, 0, W * dpr, H * dpr);
  // warm glow
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'lighter';
  for (const [lx, ly, lr] of R.LAMPS) { const X = (lx - x0) * S, Yy = (ly - y0) * S; if (X < -200 || Yy < -200 || X > W + 200 || Yy > H + 200) continue; const g = ctx.createRadialGradient(X, Yy, 0, X, Yy, lr * .6 * S); g.addColorStop(0, 'rgba(255,150,50,.22)'); g.addColorStop(1, 'rgba(255,150,50,0)'); ctx.fillStyle = g; ctx.fillRect(X - lr * S, Yy - lr * S, lr * 2 * S, lr * 2 * S); }
  ctx.globalCompositeOperation = 'source-over';
  if (G.ev && G.ev.t === 'rain' && playing()) {
    ctx.strokeStyle = 'rgba(180,200,255,.35)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < 140; i++) { const rx = ((i * 97.3 + t * 60) % (W + 100)) - 50, ry = ((i * 53.7 + t * 900 + i * i) % (H + 40)) - 20; ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 18); }
    ctx.stroke();
  }
  const fa = 1 - (performance.now() - flashT) / 380; if (fa > 0) { ctx.fillStyle = `rgba(235,242,255,${fa * .75})`; ctx.fillRect(0, 0, W, H); }
  if (G.night && playing() && !iDead) { ctx.fillStyle = 'rgba(40,0,30,.12)'; ctx.fillRect(0, 0, W, H); }
  if (FX.blind > performance.now() && !iDead) { ctx.fillStyle = 'rgba(5,5,10,.6)'; ctx.fillRect(0, 0, W, H); }
  // cursed vignette
  if (cursedE(Net.myId) && mode === 'net' && !iDead) { const a = .25 + .15 * Math.sin(t * 4); const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .7); g.addColorStop(0, 'rgba(90,20,140,0)'); g.addColorStop(1, `rgba(90,20,140,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  // joystick
  { const k = $('#joyK'); if (k) k.style.transform = joy && joy.fixed ? `translate(${joy.dx * .8}px,${joy.dy * .8}px)` : ''; }
  if (joy && !joy.fixed) { ctx.globalAlpha = .18; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(joy.bx, joy.by, 55, 0, 7); ctx.fill(); ctx.globalAlpha = .55; ctx.beginPath(); ctx.arc(joy.bx + joy.dx, joy.by + joy.dy, 24, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
}
requestAnimationFrame(loop);
if (new URLSearchParams(location.search).has('local')) window.__sn = { me, bots: () => bots, doPow, doRite, FX, openTask, forceY: i => { myY = i; myD = i; Y = [['me', i]]; const n = JSON.parse(JSON.stringify(G)); n.ik = R.enc(JSON.stringify(Y), 'sn' + n.gid); G = n; powReady = 0; renderHUD(); }, G: () => G, tgt: () => tgt, doCur, doRep, doUse, myY: () => myY, done: () => done.size };
}
