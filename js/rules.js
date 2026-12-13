/* Sanni — shared map data and host (game master) rules. Pure logic, runs in browser and Node. */
(function (root) {
  // [Sinhala name, English, power, mask colour, eye style, extra feature]
  // power: each Sanni has its own strong power (see POWERS)
  const SANNI = [
    ['මරු සන්නිය', 'Maru Sanniya', 'hasten', '#2b1a1a', 'bulge', 'fangs'],
    ['අමුක්කු සන්නිය', 'Amukku Sanniya', 'trap', '#5e8c3a', 'round', 'tongue'],
    ['ගුල්ම සන්නිය', 'Gulma Sanniya', 'freeze', '#b98a2c', 'round', 'teeth'],
    ['කණ සන්නිය', 'Kana Sanniya', 'blind', '#9fb8c9', 'shut', 'teeth'],
    ['කොර සන්නිය', 'Kora Sanniya', 'slow', '#8a5a34', 'bulge', 'teeth'],
    ['ගොළු සන්නිය', 'Golu Sanniya', 'mute', '#7d8186', 'round', 'sewn'],
    ['බිහිරි සන්නිය', 'Bihiri Sanniya', 'confuse', '#e0782a', 'bulge', 'ears'],
    ['වාත සන්නිය', 'Vatha Sanniya', 'wind', '#9a86c9', 'slit', 'tongue'],
    ['පිත් සන්නිය', 'Pith Sanniya', 'rage', '#e9c43a', 'bulge', 'fangs'],
    ['සෙම් සන්නිය', 'Sem Sanniya', 'fog', '#d8eef0', 'round', 'teeth'],
    ['ගිනිජාල සන්නිය', 'Gini Jala Sanniya', 'fire', '#d63a22', 'bulge', 'flames'],
    ['නාග සන්නිය', 'Naga Sanniya', 'snake', '#2f6b4a', 'slit', 'hood'],
    ['දේව සන්නිය', 'Deva Sanniya', 'dark', '#d9a520', 'round', 'crown'],
    ['භූත සන්නිය', 'Butha Sanniya', 'invis', '#4b2d63', 'bulge', 'fangs'],
    ['අභූත සන්නිය', 'Abutha Sanniya', 'possess', '#7a1f2b', 'slit', 'fangs'],
    ['පිස්සු සන්නිය', 'Pissu Sanniya', 'madness', '#c43a8a', 'bulge', 'tongue'],
    ['ජල සන්නිය', 'Jala Sanniya', 'pull', '#2f78b8', 'round', 'teeth'],
    ['වෙඩි සන්නිය', 'Vedi Sanniya', 'blast', '#3a3a3a', 'slit', 'teeth']
  ];

  // k: target = needs a villager within r; self = at your own position; global = whole village
  const POWERS = {
    hasten: { n: 'මරු ලකුණ', d: 'ශාපය වැදුණු කෙනෙක්ගේ ඉතුරු කාලය තත්පර 12කින් කපන්න. ඔයාගේ ශාප අනිත් යක්කුන්ට වඩා ඉක්මනින් මරනවා.', cd: 30, k: 'target', r: 170, cursed: 1 },
    trap: { n: 'වමන උගුල', d: 'ඔයා ඉන්න තැන නොපෙනෙන උගුලක් තියන්න. පාගන ගැමියා තත්පර 6ක් කකුල් ඇලිලා හෙමින් යනවා.', cd: 20, k: 'self' },
    freeze: { n: 'බඩ රිදුම', d: 'ළඟ ඉන්න ගැමියෙක් බඩ අල්ලගෙන තත්පර 5ක් හෙල්ලෙන්න බැරුව ඉන්නවා.', cd: 30, k: 'target', r: 150 },
    blind: { n: 'අන්ධ කිරීම', d: 'ළඟ ගැමියෙක්ගේ ඇස් තත්පර 10ක් අන්ධ වෙනවා.', cd: 30, k: 'target', r: 180 },
    slow: { n: 'කොර බර', d: 'ගමේ හැමෝගෙම කකුල් බර වෙලා තත්පර 12ක් හෙමින් යනවා.', cd: 45, k: 'global' },
    mute: { n: 'ගොළු කිරීම', d: 'ගැමියෙක්ට ඊළඟ ගම් සභාවේ කතා කරන්නවත් vote කරන්නවත් බැහැ.', cd: 35, k: 'target', r: 170 },
    confuse: { n: 'බිහිරි මායාව', d: 'ගැමියෙක්ට තත්පර 12ක් හැමෝම එකම විදියට පේනවා. නම් පේන්නේ නැහැ.', cd: 30, k: 'target', r: 190 },
    wind: { n: 'වාත සුළඟ', d: 'ඔයා වටේ ඉන්න හැමෝම ඈතට විසි කරන කුණාටුවක්.', cd: 20, k: 'self' },
    rage: { n: 'පිත් කෝපය', d: 'තත්පර 6ක් ඔයා දෙගුණයක් වේගයෙන් දුවනවා. පැනලා යන්න හොඳයි.', cd: 25, k: 'self' },
    fog: { n: 'සෙම් මීදුම', d: 'ඔයා වටේ ඝන මීදුමක් තත්පර 20ක්. ඇතුළේ ගැමියන්ට කිසිවක් පේන්නේ නැහැ.', cd: 35, k: 'self' },
    fire: { n: 'ගිනි වළල්ල', d: 'ගිනි රවුමක් හදන්න. ඇතුළේ ඉන්න ගැමියෝ තත්පර 12ක් හිර වෙනවා.', cd: 35, k: 'self' },
    snake: { n: 'නාග ගැබ', d: 'නයෙක් දාන්න. ගැමියෙක් ළඟට ආවොත් දෂ්ට කරලා ශාපය වදිනවා.', cd: 40, k: 'self' },
    dark: { n: 'දේව අඳුර', d: 'මුළු ගමම තත්පර 15ක් අඳුරේ ගිලෙනවා.', cd: 45, k: 'global' },
    invis: { n: 'භූත නොපෙනීම', d: 'තත්පර 8ක් ඔයා කාටවත් පේන්නේ නැහැ. ශාප කළත් ආවරණය පේන්නේ නැහැ.', cd: 35, k: 'self' },
    possess: { n: 'ආවේශය', d: 'ඈත ඉන්න ගැමියෙක් එක්ක තැන් මාරු කරන්න.', cd: 35, k: 'target', r: 520 },
    madness: { n: 'පිස්සු', d: 'ගැමියෙක්ගේ පාලනය තත්පර 10ක් අනිත් පැත්තට හැරෙනවා.', cd: 30, k: 'target', r: 190 },
    pull: { n: 'ජල සුළිය', d: 'ඔයා වටේ ඉන්න හැමෝම ඔයා දෙසට ඇදගන්න සුළියක්.', cd: 20, k: 'self' },
    blast: { n: 'වෙඩි පිපිරුම', d: 'තත්පර 2කින් පුපුරන වෙඩි බෙහෙත් තියන්න. ඇතුළේ ඉන්න ගැමියන්ට ශාපය වදිනවා.', cd: 45, k: 'self' }
  };
  // Sanni with finished art from the team (index in SANNI -> image id)
  const ART = { 0: 'maru', 1: 'amukku', 2: 'gulma', 3: 'kana', 4: 'kora', 5: 'golu', 6: 'bihiri', 7: 'vatha', 8: 'pith', 9: 'sem', 10: 'gini', 11: 'naga', 12: 'deva', 13: 'butha', 14: 'abutha', 15: 'pissu', 16: 'jala', 17: 'vedi' };
  function demonPowers(y) { return [SANNI[y && y[1]] ? SANNI[y[1]][2] : 'hasten']; }
  function fastKill(y) { return !!y && y[1] === 0; }
  const W = 2000, H = 1400;
  // Places in the village
  const P = {
    amb: { x: 1000, y: 720 },          // ambalama (rest hall)
    bell: { x: 1000, y: 865 },         // village bell (meeting)
    lamp: { x: 1670, y: 345 },         // the great lamp at the pansala (sabotage fix point)
    madu: { x: 430, y: 340, r: 100 },   // thovil maduwa (healing ritual)
    bodhi: { x: 1500, y: 250 },
    stupa: { x: 1790, y: 430 },
    well: { x: 720, y: 1000 },
    pond: { x: 1260, y: 1150, rx: 190, ry: 105 }
  };
  const TASKS = [
    { id: 'bhavana', ty: 'breathe', x: 1500, y: 345, n: 'භාවනාව', e: 'Meditate under the Bodhi tree', s: 'හුස්ම පිරුණු වෙලාවට ඔබන්න — 4 වතාවක්', place: 'බෝ මළුව' },
    { id: 'pahana', ty: 'lamps', x: 1670, y: 345, n: 'පහන් දල්වන්න', e: 'Light the oil lamps', s: 'හැම පහනක්ම දල්වන්න', place: 'පන්සල' },
    { id: 'bera', ty: 'drum', x: 560, y: 340, n: 'බෙර වාදනය', e: 'Play the thovil drum', s: 'ඉර මැදට එද්දී බෙරයට ගහන්න', place: 'තොවිල් මඩුව' },
    { id: 'watura', ty: 'hold', x: 720, y: 1055, n: 'ළිඳෙන් වතුර', e: 'Draw water from the well', s: 'බාල්දිය උඩට එනකම් ඔබාගෙන ඉන්න', place: 'ළිඳ' },
    { id: 'goyam', ty: 'plant', x: 410, y: 1150, n: 'ගොයම් සිටුවන්න', e: 'Plant the paddy', s: 'හැම තැනකම පැළ සිටුවන්න', place: 'කුඹුර' },
    { id: 'pol', ty: 'coconut', x: 1020, y: 310, n: 'පොල් කඩන්න', e: 'Pick coconuts', s: 'ඉදුණු පොල් ගෙඩි කඩන්න', place: 'පොල් වත්ත' },
    { id: 'kiribath', ty: 'stir', x: 1790, y: 1080, n: 'කිරිබත් උයන්න', e: 'Stir the kiribath', s: 'හැන්ද කොළ පාටට එද්දී ඔබන්න', place: 'මුළුතැන්ගෙය' },
    { id: 'reload', ty: 'keypad', x: 255, y: 790, n: 'Reload එකක්', e: 'Top up at the kade', s: 'කාඩ් එකේ අංක ටික ගහන්න', place: 'කඩේ' },
    { id: 'pola', ty: 'winnow', x: 760, y: 175, n: 'වී පොළන්න', e: 'Winnow the paddy', s: 'කුල්ල වමට දකුණට ඉක්මනට හොලවන්න', place: 'පිදුරු ගොඩ' },
    { id: 'kotana', ty: 'pound', x: 1430, y: 1050, n: 'හාල් කොටන්න', e: 'Pound rice', s: 'වම, දකුණ, වම, දකුණ — මාරුවෙන් මාරුවට ඔබන්න', place: 'වංගෙඩිය' },
    { id: 'redi', ty: 'scrub', x: 1040, y: 1150, n: 'රෙදි හෝදන්න', e: 'Wash clothes at the wewa', s: 'ඇඟිල්ලෙන් අතගාලා කැත ඔක්කොම අයින් කරන්න', place: 'වැව් තාවුල්ල' },
    { id: 'gokkola', ty: 'dots', x: 300, y: 335, n: 'ගොක්කොළ සැරසිලි', e: 'Make gokkola decorations', s: 'අංක 1 සිට පිළිවෙලට තිත් යා කරන්න', place: 'තොවිල් මඩුව' },
    { id: 'polgama', ty: 'spin', x: 1700, y: 1305, n: 'පොල් ගාන්න', e: 'Grate coconut', s: 'ඇඟිල්ලෙන් රවුමට කරකවන්න', place: 'මුළුතැන්ගෙය' },
    { id: 'kurullo', ty: 'whack', x: 560, y: 1275, n: 'කුරුල්ලෝ පන්නන්න', e: 'Scare birds off the paddy', s: 'ගොයමට එන කුරුල්ලන්ට ඔබන්න', place: 'කුඹුර' },
    { id: 'kema', ty: 'group', x: 1560, y: 770, n: 'එකට කෑම', e: 'Eat together', s: 'තව කෙනෙක් එක්ක එකට කන්න — තනියම බැහැ', place: 'කෑම පැදුර' },
    { id: 'maalu', ty: 'fish', x: 1300, y: 1290, n: 'මාළු බාන්න', e: 'Fish at the wewa', s: 'පාවෙන බෝලය ගිලෙද්දී ඉක්මනට ඔබන්න', place: 'වැව' },
    { id: 'gawaya', ty: 'cow', x: 370, y: 905, n: 'ගවයාට කන්න', e: 'Feed the cow', s: 'තණකොළ මිටි ගවයාගේ කට ළඟට අදින්න', place: 'තණබිම' },
    { id: 'athugana', ty: 'sweep', x: 1800, y: 320, n: 'මිදුල අතුගාන්න', e: 'Sweep the shrine yard', s: 'ඉලපත් කොස්සෙන් කොළ ඔක්කොම වම් පැත්තේ ගොඩට අදින්න', place: 'දේවාල මිදුල' },
    { id: 'mal', ty: 'flower', x: 1790, y: 525, n: 'මල් පූජාව', e: 'Offer flowers at the stupa', s: 'ආසනයේ පේන පිළිවෙලට මල් තියන්න', place: 'ස්තූපය' },
    { id: 'the', ty: 'tea', x: 345, y: 865, n: 'කිරි තේ අදින්න', e: 'Pull milk tea at the kade', s: 'ඔබාගෙන ඉඳලා තේ අදින්න, කොළ ඉරට ආවම අතහරින්න', place: 'කඩේ' },
    { id: 'saranga', ty: 'kite', x: 1230, y: 385, n: 'සරුංගලය යවන්න', e: 'Fly the kite', s: 'සරුංගලය කොළ කොටුව ඇතුළේ තියාගන්න — ඇඟිල්ලෙන් අදින්න', place: 'පිට්ටනිය' }
  ];
  const TASK_N = 5;
  // Secret yaka paths: crossroads where demons travel (only the yaka sees them)
  const CROSS = [[740, 560], [1270, 520], [820, 960], [1320, 820], [300, 560]];
  const ROLES = {
    katt: { si: 'කට්ටඩිරාළ', e: 'Kattadirala', d: 'එක වතාවක් ළඟ ඉන්න කෙනෙක් යකෙක්ද කියලා පරීක්ෂා කරන්න පුළුවන්. ඔයා තොවිල් මඩුවේ ඉන්නකොට සුව කිරීම දෙගුණයක් වේගවත්.' },
    veda: { si: 'වෙද මහත්තයා', e: 'Veda Mahaththaya', d: 'ලෙඩ වුණු කෙනෙකුට බෙහෙත් දීලා ශාපයේ කාලය තත්පර 20කින් දික් කරන්න පුළුවන්.' },
    mula: { si: 'ගම්මුලාදෑනි', e: 'Gammuladeni', d: 'ඔයාගේ vote එක දෙකක් වගේ ගණන් යනවා. සීනුව දෙපාරක් ගහන්න පුළුවන්.' }
  };
  const NIGHT_AT = 150, SAB_TIME = 45, SAB_FIX = 3500, RITE_MS = 10000;
  const CURE_MS = 6000;

  // Obstacles
  const RECTS = [
    [1660, 170, 190, 120],   // pansala shrine
    [170, 640, 170, 110],    // kade
    [1480, 880, 220, 130],   // house A
    [1620, 1150, 190, 120],  // house B (kitchen)
    [700, 70, 60, 50]        // haystack
  ];
  const CIRCLES = [
    [1500, 250, 30], [1790, 430, 58], [720, 1000, 26],
    [905, 650, 7], [1095, 650, 7], [905, 795, 7], [1095, 795, 7], [1000, 862, 8],
    [880, 200, 12], [960, 140, 12], [1090, 160, 12], [1160, 260, 12], [930, 330, 12], [1110, 360, 12],
    [140, 300, 22], [640, 560, 22], [1350, 520, 22], [600, 830, 18], [1880, 760, 22], [140, 1360, 22], [880, 1250, 20],
    [1900, 1250, 22], [300, 120, 22]
  ];
  const LAMPS = [
    [1000, 720, 160], [1670, 330, 120], [1580, 1000, 110], [1700, 1270, 110], [255, 760, 130],
    [330, 240, 90], [530, 240, 90], [330, 440, 90], [530, 440, 90], [1560, 770, 90]
  ];

  function blocked(x, y, ghost) {
    const r = 12;
    if (x < 40 || y < 40 || x > W - 40 || y > H - 40) return true;
    if (ghost) return false;
    for (const [rx, ry, rw, rh] of RECTS) if (x > rx - r && x < rx + rw + r && y > ry - r && y < ry + rh + r) return true;
    for (const [cx, cy, cr] of CIRCLES) if ((x - cx) ** 2 + (y - cy) ** 2 < (cr + r) ** 2) return true;
    const p = P.pond;
    if (((x - p.x) / (p.rx + r)) ** 2 + ((y - p.y) / (p.ry + r)) ** 2 < 1) return true;
    return false;
  }

  // ---- light obfuscation of the secret yaka list (casual game, not security) ----
  function enc(str, key) {
    let o = '';
    for (let i = 0; i < str.length; i++) o += String.fromCharCode(str.charCodeAt(i) ^ (key.charCodeAt(i % key.length) & 31));
    return (typeof btoa !== 'undefined' ? btoa(o) : Buffer.from(o, 'binary').toString('base64'));
  }
  function dec(s, key) {
    try {
      const raw = typeof atob !== 'undefined' ? atob(s) : Buffer.from(s, 'base64').toString('binary');
      let o = '';
      for (let i = 0; i < raw.length; i++) o += String.fromCharCode(raw.charCodeAt(i) ^ (key.charCodeAt(i % key.length) & 31));
      return o;
    } catch (e) { return ''; }
  }
  function yakas(G) {
    if (!G || !G.ik) return [];
    try { const a = JSON.parse(dec(G.ik, 'sn' + G.gid)); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }

  function roles(G) {
    if (!G || !G.rk) return {};
    try { const a = JSON.parse(dec(G.rk, 'rl' + G.gid)); return a && typeof a === 'object' ? a : {}; } catch (e) { return {}; }
  }
  const clone = o => JSON.parse(JSON.stringify(o));
  const DEF_CFG = { y: 1, cd: 25, mt: 90, ct: 35 };
  function lobby(cfg) { return { ph: 'lobby', cfg: Object.assign({}, DEF_CFG, cfg || {}) }; }

  function startGame(G, list, rnd) {
    rnd = rnd || Math.random;
    const cfg = Object.assign({}, DEF_CFG, G.cfg || {});
    const k = Math.max(1, Math.min(cfg.y, Math.floor((list.length - 1) / 2)));
    const ids = list.map(q => q[0]).sort(() => rnd() - .5).slice(0, k);
    const sn = [...SANNI.keys()].sort(() => rnd() - .5);
    const Y = ids.map((id, i) => [id, sn[i]]);
    const gid = Math.floor(rnd() * 36 ** 6).toString(36);
    const vill = list.map(q => q[0]).filter(id => !ids.includes(id)).sort(() => rnd() - .5);
    const rl = {}; ['katt', 'veda', 'mula'].forEach((r, i) => { if (vill.length >= i + 2) rl[vill[i]] = r; });
    const st = {}; list.forEach(q => { st[q[0]] = [0, 0, 0, 0]; });
    return { ph: 'play', gid, pl: list, dead: [], bodies: [], cur: [], mid: 0, tp: 0, cfg, ik: enc(JSON.stringify(Y), 'sn' + gid), rk: enc(JSON.stringify(rl), 'rl' + gid), pk: {}, fx: null, fxn: 0, cures: 0, clk: 0, night: 0, sab: null, sabn: 0, ev: null, evn: 0, st };
  }

  function inMadu(s) { return s && typeof s.x === 'number' && Math.hypot(s.x - P.madu.x, s.y - P.madu.y) < P.madu.r; }

  function checkWin(n, yIds) {
    const dead = new Set(n.dead);
    const alive = n.pl.map(q => q[0]).filter(id => !dead.has(id));
    const ya = alive.filter(id => yIds.includes(id)).length, oth = alive.length - ya;
    let w = null, why = '';
    if (ya === 0) { w = 'gam'; why = 'exiled'; }
    else if (ya >= oth) { w = 'yaka'; why = 'kills'; }
    else if (n.tp >= 100) { w = 'gam'; why = 'tasks'; }
    if (w) { n.ph = 'end'; n.win = w; n.why = why; n.yl = yakas(n); n.rl = roles(n); n.cur = []; n.fx = null; n.sab = null; n.ev = null; return true; }
    return false;
  }

  /* One host tick. G = current state, PS = Map(id -> player state), mem = host-local memory, dt = ms since last tick. Returns next state. */
  function hostStep(G, PS, now, mem, dt) {
    const n = clone(G);
    mem.miss = mem.miss || new Map(); mem.curLeft = mem.curLeft || {}; mem.cure = mem.cure || {}; mem.td = mem.td || {};
    if (n.ph !== 'play' && n.ph !== 'meet' && n.ph !== 'ej') return n;
    const ids = n.pl.map(q => q[0]);
    const Y = yakas(n), yIds = Y.map(y => y[0]);
    const dead = new Set(n.dead);
    const kill = (id, body) => {
      if (dead.has(id)) return;
      dead.add(id); n.dead.push(id);
      n.cur = n.cur.filter(e => e[0] !== id);
      delete mem.curLeft[id]; delete mem.cure[id];
      if (body) { const s = PS.get(id) || {}; n.bodies.push([id, Math.round(+s.x || P.amb.x), Math.round(+s.y || P.amb.y)]); }
    };
    // players who left
    for (const id of ids) {
      if (PS.has(id)) mem.miss.delete(id);
      else if (!dead.has(id)) {
        if (!mem.miss.has(id)) mem.miss.set(id, now);
        else if (now - mem.miss.get(id) > 20000) kill(id, false);
      }
    }
    const alive = id => ids.includes(id) && !dead.has(id);
    const cursed = id => n.cur.some(e => e[0] === id);

    if (n.ph === 'play') {
      n.pk = n.pk || {};
      for (const [id, s] of PS) {
        // curse request from a yaka
        const c = s.cu;
        if (c && c.g === n.gid && (n.pk['u' + id] || 0) < c.k) {
          n.pk['u' + id] = c.k;
          if (yIds.includes(id) && alive(id) && alive(c.v) && !yIds.includes(c.v) && !cursed(c.v) && !((n.ward || 0) > n.clk)) {
            const yy = Y.find(q => q[0] === id);
            const ct = fastKill(yy) ? Math.round(n.cfg.ct * .65) : n.cfg.ct;
            n.cur.push([c.v, ct, 0, yy ? yy[1] : 0, yy ? (yy[2] | 0) : 0]);
            mem.curLeft[c.v] = ct * 1000; mem.cure[c.v] = 0;
            if (n.st && n.st[id]) n.st[id][2]++;
          }
        }
        // Sanni power
        const w = s.sp;
        if (w && w.g === n.gid && (n.pk['p' + id] || 0) < w.k) {
          n.pk['p' + id] = w.k;
          const y = Y.find(q => q[0] === id);
          const pow = y && demonPowers(y).includes(w.t) ? w.t : null;
          if (y && alive(id) && pow) {
            if ((pow === 'dark' || pow === 'slow') && !n.fx) {
              n.fxn = (n.fxn || 0) + 1;
              n.fx = { t: pow, id: n.fxn, d: pow === 'dark' ? 15 : 12 };
              mem.fxEnd = now + n.fx.d * 1000;
            } else if (pow === 'hasten' && mem.curLeft[w.v] != null) {
              mem.curLeft[w.v] = Math.max(1500, mem.curLeft[w.v] - 12000);
            } else if (pow === 'snake') {
              n.snk = (n.snk || []).filter(q => q[3] !== id); n.snkn = (n.snkn || 0) + 1;
              n.snk.push([n.snkn, Math.round(+s.x || 0), Math.round(+s.y || 0), id]);
              mem.snkEnd = mem.snkEnd || {}; mem.snkEnd[n.snkn] = now + 40000;
            } else if (pow === 'blast') {
              mem.blasts = mem.blasts || []; mem.blasts.push({ x: +s.x || 0, y: +s.y || 0, at: now + 2000, by: id });
            }
          }
        }
      }
      if (n.fx) { if (!(mem.fxEnd > 0)) mem.fxEnd = now + n.fx.d * 1000; if (now >= mem.fxEnd) { n.fx = null; mem.fxEnd = 0; } }
      const RL = roles(n);
      // round clock and midnight
      mem.clk = (mem.clk == null ? (n.clk || 0) * 1000 : mem.clk) + dt;
      n.clk = Math.floor(mem.clk / 1000);
      if (!n.night && n.clk >= NIGHT_AT) n.night = 1;
      // lamp sabotage (yaka) and its repair (two villagers at the pansala lamp)
      for (const [id, s] of PS) {
        const b = s.sb;
        if (b && b.g === n.gid && (n.pk['s' + id] || 0) < b.k) {
          n.pk['s' + id] = b.k;
          if (yIds.includes(id) && alive(id) && !n.sab && n.clk >= 25 && !(mem.sbReady > now)) {
            n.sabn = (n.sabn || 0) + 1; n.sab = { id: n.sabn, left: SAB_TIME, p: 0 };
            mem.sabLeft = SAB_TIME * 1000; mem.sabP = 0;
          }
        }
      }
      if (n.sab) {
        if (mem.sabLeft == null) { mem.sabLeft = n.sab.left * 1000; mem.sabP = (n.sab.p || 0) / 100 * SAB_FIX; }
        mem.sabLeft -= dt;
        let fixers = 0;
        for (const [id, s] of PS) if (alive(id) && !yIds.includes(id) && s && typeof s.x === 'number' && Math.hypot(s.x - P.lamp.x, s.y - P.lamp.y) < 80) fixers++;
        mem.sabP = Math.max(0, mem.sabP + (fixers >= 2 ? dt : -dt));
        if (mem.sabP >= SAB_FIX) { n.sab = null; n.sabFixed = (n.sabFixed || 0) + 1; mem.sabLeft = null; mem.sbReady = now + 40000; }
        else if (mem.sabLeft <= 0) { n.ph = 'end'; n.win = 'yaka'; n.why = 'dark'; n.yl = Y; n.rl = RL; n.cur = []; n.sab = null; n.ev = null; return n; }
        else { n.sab.left = Math.max(0, Math.ceil(mem.sabLeft / 1000)); n.sab.p = Math.min(99, Math.round(mem.sabP / SAB_FIX * 100)); n.sab.f = fixers; }
      }
      // medicine from the veda mahaththaya
      for (const [id, s] of PS) {
        const m = s.md;
        if (m && m.g === n.gid && (n.pk['m' + id] || 0) < m.k) {
          n.pk['m' + id] = m.k;
          if (RL[id] === 'veda' && alive(id) && n.cur.some(e => e[0] === m.v) && mem.curLeft[m.v] != null) {
            mem.curLeft[m.v] = Math.min(mem.curLeft[m.v] + 20000, (n.cfg.ct + 20) * 1000);
            n.meds = (n.meds || 0) + 1; n.lastMed = m.v;
            if (n.st && n.st[id]) n.st[id][1]++;
          }
        }
      }
      // village weather: rain with lightning
      if (mem.evNext == null) mem.evNext = now + 50000 + Math.random() * 30000;
      if (n.ev) { if (!(mem.evEnd > 0)) mem.evEnd = now + n.ev.d * 1000; if (now >= mem.evEnd) { n.ev = null; mem.evEnd = 0; mem.evNext = now + 60000 + Math.random() * 40000; } }
      else if (now >= mem.evNext && !n.sab) { n.evn = (n.evn || 0) + 1; n.ev = { t: 'rain', id: n.evn, d: 25 }; mem.evEnd = now + 25000; }
      const warded = (n.ward || 0) > n.clk;
      const curseBy = (v, by) => {
        if (warded || !alive(v) || yIds.includes(v) || cursed(v)) return false;
        const yy = Y.find(q => q[0] === by); const ct = fastKill(yy) ? Math.round(n.cfg.ct * .65) : n.cfg.ct;
        n.cur.push([v, ct, 0, yy ? yy[1] : 0, yy ? (yy[2] | 0) : 0]); mem.curLeft[v] = ct * 1000; mem.cure[v] = 0;
        if (n.st && n.st[by]) n.st[by][2]++;
        return true;
      };
      // snakes bite the first villager who comes close
      if (n.snk && n.snk.length) {
        mem.snkEnd = mem.snkEnd || {};
        n.snk = n.snk.filter(q => {
          if (!(mem.snkEnd[q[0]] > 0)) mem.snkEnd[q[0]] = now + 40000;
          if (now > mem.snkEnd[q[0]]) return false;
          for (const [id, s] of PS) if (alive(id) && !yIds.includes(id) && !cursed(id) && s && Math.hypot(s.x - q[1], s.y - q[2]) < 38) { if (curseBy(id, q[3])) { n.bites = (n.bites || 0) + 1; n.lastBite = id; return false; } }
          return true;
        });
      }
      // gunpowder blasts
      if (mem.blasts && mem.blasts.length) {
        mem.blasts = mem.blasts.filter(b => {
          if (now < b.at) return true;
          n.bln = (n.bln || 0) + 1; n.bl = [n.bln, Math.round(b.x), Math.round(b.y)];
          for (const [id, s] of PS) if (s && Math.hypot(s.x - b.x, s.y - b.y) < 105) curseBy(id, b.by);
          return false;
        });
      }
      // yak shanthiya: villagers dance together at the maduwa
      const dancers = [...PS].filter(([id, s]) => alive(id) && s && s.rt === n.gid && inMadu(s)).map(([id]) => id);
      const vd = dancers.filter(id => !yIds.includes(id)), yd = dancers.length - vd.length;
      const aliveV = ids.filter(id => alive(id) && !yIds.includes(id)).length;
      const need = Math.max(2, Math.min(3, aliveV));
      const riteReady = !(mem.riteReady > now);
      if (riteReady && dancers.length) {
        if (yd > 0 && vd.length >= 1) {
          if ((mem.riteP || 0) > 1500 || !(mem.badAt > now)) { n.rtBad = (n.rtBad || 0) + 1; mem.badAt = now + 8000; }
          mem.riteP = 0;
        } else if (vd.length >= need) mem.riteP = (mem.riteP || 0) + dt;
        else mem.riteP = Math.max(0, (mem.riteP || 0) - dt);
        if (mem.riteP >= RITE_MS) {
          mem.riteP = 0; mem.riteReady = now + 90000;
          for (const e of n.cur) { delete mem.curLeft[e[0]]; delete mem.cure[e[0]]; }
          n.cur = []; n.ward = n.clk + 30; n.rites = (n.rites || 0) + 1; n.tpb = Math.min(30, (n.tpb || 0) + 10);
          for (const d of vd) if (n.st && n.st[d]) n.st[d][1]++;
        }
      } else if (!dancers.length) mem.riteP = Math.max(0, (mem.riteP || 0) - dt);
      n.rt = { p: Math.min(99, Math.round((mem.riteP || 0) / RITE_MS * 100)), d: dancers.length, need, ok: riteReady ? 1 : 0 };

      // curses tick down; healing ritual at the maduwa
      for (const e of n.cur.slice()) {
        const v = e[0];
        if (mem.curLeft[v] == null) mem.curLeft[v] = e[1] * 1000;
        if (mem.cure[v] == null) mem.cure[v] = (e[2] || 0) / 100 * CURE_MS;
        mem.curLeft[v] -= dt;
        const vs = PS.get(v);
        let healing = 0; const healers = [];
        if (inMadu(vs)) for (const [id, s] of PS) {
          if (id === v || !alive(id) || yIds.includes(id) || cursed(id)) continue;
          if (inMadu(s)) { healing = Math.max(healing, RL[id] === 'katt' ? 2 : 1); healers.push(id); }
        }
        mem.cure[v] = Math.max(0, mem.cure[v] + (healing ? dt * healing : -dt * .5));
        if (mem.cure[v] >= CURE_MS) {
          for (const h of healers) if (n.st && n.st[h]) n.st[h][1]++;
          n.cur = n.cur.filter(q => q[0] !== v); delete mem.curLeft[v]; delete mem.cure[v];
          n.cures = (n.cures || 0) + 1; n.lastCure = v;
          continue;
        }
        if (mem.curLeft[v] <= 0) { kill(v, true); continue; }
        e[1] = Math.max(0, Math.ceil(mem.curLeft[v] / 1000));
        e[2] = Math.min(99, Math.round(mem.cure[v] / CURE_MS * 100));
      }

      // meeting calls (bell or body)
      for (const [id, s] of PS) {
        const c = s.call;
        if (c && c.g === n.gid && c.m === n.mid && alive(id)) {
          n.ph = 'meet'; n.mid++; n.caller = id; n.body = typeof c.b === 'string' ? c.b : null; n.vd = [];
          break;
        }
      }

      // village tasks
      let tot = 0, done = 0;
      for (const id of ids) {
        if (yIds.includes(id)) continue;
        tot += TASK_N;
        const t = (PS.get(id) || {}).td;
        const c = t && t[0] === n.gid ? Math.min(TASK_N, +t[1] || 0) : (mem.td[id + n.gid] || 0);
        mem.td[id + n.gid] = c; done += c;
        if (n.st && n.st[id]) n.st[id][0] = c;
      }
      n.tp = tot ? Math.min(100, Math.round(done / tot * 100) + (n.tpb || 0)) : 0;
      checkWin(n, yIds);
    }

    if (n.ph === 'meet') {
      if (!mem.meet || mem.meet.mid !== n.mid || mem.meet.gid !== n.gid) mem.meet = { mid: n.mid, gid: n.gid, end: now + n.cfg.mt * 1000 + 1500 };
      const voters = ids.filter(id => alive(id) && PS.has(id));
      const votes = {};
      for (const id of voters) {
        const v = (PS.get(id) || {}).vote;
        if (v && v.g === n.gid && v.m === n.mid && (v.v === 'skip' || ids.includes(v.v))) votes[id] = v.v;
      }
      n.vd = Object.keys(votes).sort();
      if (now >= mem.meet.end || (voters.length && voters.every(id => votes[id]))) {
        const cnt = {}, RL2 = roles(n);
        for (const [who, v] of Object.entries(votes)) cnt[v] = (cnt[v] || 0) + (RL2[who] === 'mula' ? 2 : 1);
        let best = null, bc = 0, tie = false;
        for (const [k, c] of Object.entries(cnt)) { if (c > bc) { best = k; bc = c; tie = false; } else if (c === bc) tie = true; }
        n.ej = (!best || tie || best === 'skip') ? null : best;
        const y = n.ej && Y.find(q => q[0] === n.ej);
        n.ejY = y ? y[1] : -1; n.ejD = y ? (y[2] | 0) : -1;
        if (y && n.st) for (const [who, v] of Object.entries(votes)) if (v === n.ej && n.st[who]) n.st[who][3]++;
        if (n.ej) kill(n.ej, false);
        n.res = cnt; n.ph = 'ej';
      }
    } else if (n.ph === 'ej') {
      if (!mem.ej || mem.ej.mid !== n.mid || mem.ej.gid !== n.gid) mem.ej = { mid: n.mid, gid: n.gid, end: now + 7000 };
      if (now >= mem.ej.end && !checkWin(n, yIds)) { n.ph = 'play'; n.bodies = []; n.ej = null; }
    }
    return n;
  }

  root.Rules = { SANNI, POWERS, ART, demonPowers, W, H, P, TASKS, TASK_N, CURE_MS, RECTS, CIRCLES, LAMPS, CROSS, ROLES, NIGHT_AT, SAB_TIME, RITE_MS, blocked, enc, dec, yakas, roles, lobby, startGame, hostStep, inMadu, DEF_CFG };
})(typeof window !== 'undefined' ? window : globalThis);
