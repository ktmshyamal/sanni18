/* Sanni — networking. Three transports share one model: every player has a small state object that everyone can see.
   - 'room'  : inside Claude (artifact room capability)
   - 'peer'  : the public app — PeerJS (WebRTC). The first player to open a room code becomes its host and relays everyone's state.
   - 'local' : ?local in the URL — several tabs on one computer (for testing) */
(function () {
  const Net = { staleMs: 40000, seenAt: new Map(), kind: null, myId: null, hostId: null, states: new Map(), my: {}, onChange: null, onLost: null };
  const fire = () => { if (Net.onChange) Net.onChange(); };
  Net.list = () => [...Net.states].map(([id, s]) => ({ id, s: s || {}, me: id === Net.myId }));
  Net.isHost = () => !!Net.myId && Net.hostId === Net.myId;
  let impl = null;
  Net.set = patch => {
    for (const k in patch) { if (patch[k] === null) delete Net.my[k]; else Net.my[k] = patch[k]; }
    if (impl) impl.send(patch);
    if (Net.kind === 'bots') { if (!Net._q) { Net._q = 1; queueMicrotask(() => { Net._q = 0; fire(); }); } }
    if (Net.kind === 'local' || Net.kind === 'room' || Net.kind === 'mesh') { if (Net.myId) Net.states.set(Net.myId, Net.my); electByT(); if (!Net._q) { Net._q = 1; queueMicrotask(() => { Net._q = 0; fire(); }); } }
  };
  const electByT = () => {
    let best = null;
    for (const [id, s] of Net.states) if (s && s.n && typeof s.t === 'number' && (!best || s.t < best[1] || (s.t === best[1] && id < best[0]))) best = [id, s.t];
    Net.hostId = best ? best[0] : null;
  };

  // ---------- Claude room ----------
  Net.joinRoom = async (roomNS, code) => {
    const R = await roomNS.join('sanni-' + code);
    Net.kind = 'room';
    impl = { send: p => R.presence(p).catch(() => {}) };
    R.onPeers(ch => {
      const m = new Map();
      for (const p of ch.peers) { if (p.kind !== 'viewer') continue; if (p.sameTab) Net.myId = p.peer; m.set(p.peer, p.sameTab ? Net.my : (p.presence || {})); }
      Net.states = m; electByT(); fire();
    }, () => { if (Net.onLost) Net.onLost('room'); });
    return true;
  };

  // ---------- local tabs ----------
  Net.joinLocal = async code => {
    const bc = new BroadcastChannel('sanni-' + code);
    Net.kind = 'local';
    Net.myId = Math.random().toString(36).slice(2, 10);
    const seen = Net.seenAt;
    Net.states.set(Net.myId, Net.my);
    let pend = true;
    impl = { send: () => { pend = true; } };
    bc.onmessage = e => {
      const d = e.data; if (!d || !d.id || d.id === Net.myId) return;
      if (d.bye) { Net.states.delete(d.id); seen.delete(d.id); } else { Net.states.set(d.id, d.s || {}); seen.set(d.id, Date.now()); }
      electByT(); fire();
    };
    setInterval(() => {
      const now = Date.now();
      if (pend || now - (impl.last || 0) > 1000) { bc.postMessage({ id: Net.myId, s: Net.my }); pend = false; impl.last = now; }
      for (const [id, t] of seen) if (now - t > Net.staleMs) { seen.delete(id); Net.states.delete(id); electByT(); fire(); }
    }, 60);
    addEventListener('pagehide', () => bc.postMessage({ id: Net.myId, bye: 1 }));
    electByT(); fire();
    return true;
  };

  // ---------- Trystero mesh (public app, no server of our own) ----------
  Net.joinMesh = async code => {
    // Every message goes over public MQTT brokers (plain WebSocket, works on mobile data and office Wi-Fi)
    // and also over direct WebRTC when that connects. Duplicates are dropped by sequence number.
    Net.kind = 'mesh';
    const me = Net.myId = 'p' + Math.random().toString(36).slice(2, 10);
    Net.states = new Map([[me, Net.my]]);
    const topic = 'sanni18lk/v2/' + String(code).toLowerCase();
    const seen = Net.seenAt, seq = new Map(), senders = [];
    let q = 0, pend = true, last = 0;
    const drop = id => { seen.delete(id); seq.delete(id); if (Net.states.delete(id)) { electByT(); fire(); } };
    const onMsg = raw => {
      let m; try { m = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return; }
      if (!m || !m.id || m.id === me) return;
      if (m.bye) { drop(m.id); return; }
      if ((seq.get(m.id) ?? -1) >= m.q) return;
      const isNew = !Net.states.has(m.id);
      seq.set(m.id, m.q); seen.set(m.id, Date.now()); Net.states.set(m.id, m.s);
      if (isNew) pend = true;
      electByT(); fire();
    };
    const loadMqtt = () => new Promise((res, rej) => {
      if (window.mqtt) { res(window.mqtt); return; }
      const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/mqtt@5/dist/mqtt.min.js';
      sc.onload = () => window.mqtt ? res(window.mqtt) : rej(new Error('mqtt')); sc.onerror = () => rej(new Error('mqtt-load'));
      document.head.appendChild(sc); setTimeout(() => rej(new Error('mqtt-timeout')), 9000);
    });
    let connected = 0;
    try {
      const M = await loadMqtt();
      await new Promise(done => {
        let waiting = 0; const fin = () => { if (--waiting <= 0) done(); };
        for (const url of ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt']) {
          try {
            waiting++;
            const cl = M.connect(url, { clean: true, connectTimeout: 8000, reconnectPeriod: 2500, keepalive: 30 });
            let once = false; const ok1 = () => { if (!once) { once = true; fin(); } };
            cl.on('connect', () => { cl.subscribe(topic); connected++; pend = true; ok1(); });
            cl.on('error', ok1); setTimeout(ok1, 8000);
            cl.on('message', (tp, buf) => onMsg(buf.toString()));
            senders.push(str => { if (cl.connected) cl.publish(topic, str); });
            addEventListener('pagehide', () => { try { cl.publish(topic, JSON.stringify({ id: me, bye: 1 })); cl.end(true); } catch (e) {} });
          } catch (e) { fin(); }
        }
        if (!waiting) done();
      });
    } catch (e) { console.warn('mqtt', e); }
    // direct WebRTC as a bonus path (does not block joining)
    import('https://cdn.jsdelivr.net/npm/trystero@0.21.8/+esm').then(T => {
      const room = T.joinRoom({ appId: 'sanni18-lk-v2' }, 'r-' + String(code).toLowerCase());
      const [send, get] = room.makeAction('st');
      get(d => onMsg(d));
      room.onPeerJoin(() => { pend = true; });
      senders.push(str => { try { send(str).catch(() => {}); } catch (e) {} });
      addEventListener('pagehide', () => { try { room.leave(); } catch (e) {} });
    }).catch(e => console.warn('trystero', e));
    if (!connected) throw new Error('network');
    impl = { send: () => { pend = true; } };
    setInterval(() => {
      const now = Date.now();
      if (Net.my.n && ((pend && now - last >= 90) || now - last > 1500)) {
        pend = false; last = now;
        const str = JSON.stringify({ id: me, q: ++q, s: Net.my });
        for (const f of senders) f(str);
      }
      for (const [id, t] of seen) if (now - t > Net.staleMs) drop(id);
    }, 45);
    // phones pause the page when you switch to WhatsApp; say hello again the moment we are back
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { pend = true; last = 0; } });
    electByT(); fire();
    return true;
  };

  // ---------- PeerJS (old public transport, kept as reference) ----------
  Net.joinPeer = code => new Promise((resolve, reject) => {
    if (typeof Peer === 'undefined') { reject(new Error('peerjs-missing')); return; }
    const hid = 'sanni-lk-v1-' + code;
    const opts = { debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] } };
    let settled = false, attempts = 0;
    const done = ok => { if (!settled) { settled = true; ok === true ? resolve(true) : reject(ok); } };
    setTimeout(() => done(new Error('timeout')), 20000);
    Net.kind = 'peer'; Net.hostId = hid;

    const asHost = () => {
      attempts++;
      const p = new Peer(hid, opts);
      const conns = new Map(); let dirty = true;
      p.on('open', id => {
        Net.myId = id; Net.states = new Map([[id, Net.my]]);
        impl = { send: () => { dirty = true; } };
        p.on('connection', c => {
          c.on('open', () => { conns.set(c.peer, c); dirty = true; });
          c.on('data', d => { if (d && d.s && typeof d.s === 'object') { Net.states.set(c.peer, d.s); dirty = true; fire(); } });
          const gone = () => { conns.delete(c.peer); Net.states.delete(c.peer); dirty = true; fire(); };
          c.on('close', gone); c.on('error', gone);
        });
        setInterval(() => {
          if (!dirty) return; dirty = false;
          const all = {}; for (const [k, v] of Net.states) all[k] = v;
          for (const c of conns.values()) if (c.open) { try { c.send({ all }); } catch (e) {} }
        }, 66);
        p.on('disconnected', () => { try { p.reconnect(); } catch (e) {} });
        fire(); done(true);
      });
      p.on('error', e => {
        if (e.type === 'unavailable-id' && !settled) { p.destroy(); asClient(); }
        else if (!settled) done(e);
      });
    };
    const asClient = () => {
      const p = new Peer(opts);
      p.on('open', id => {
        Net.myId = id;
        const c = p.connect(hid, { reliable: true, serialization: 'json' });
        let pend = true;
        impl = { send: () => { pend = true; } };
        c.on('open', () => {
          setInterval(() => { if (pend && c.open) { pend = false; try { c.send({ s: Net.my }); } catch (e) {} } }, 60);
          done(true);
        });
        c.on('data', d => {
          if (d && d.all && typeof d.all === 'object') {
            const m = new Map(Object.entries(d.all)); m.set(id, Net.my); Net.states = m; fire();
          }
        });
        c.on('close', () => { if (settled && Net.onLost) Net.onLost('host'); });
      });
      p.on('error', e => {
        if (e.type === 'peer-unavailable' && !settled && attempts < 3) { p.destroy(); asHost(); }
        else if (!settled) done(e);
        else if (e.type === 'peer-unavailable' && Net.onLost) Net.onLost('host');
      });
    };
    asHost();
  });

  // ---------- practice against computer villagers ----------
  Net.joinBots = () => {
    Net.kind = 'bots'; Net.myId = 'me'; Net.hostId = 'me';
    for (const k in Net.my) delete Net.my[k];
    Net.states = new Map([['me', Net.my]]);
    impl = { send: () => {} };
  };

  window.Net = Net;
})();
