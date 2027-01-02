// Verbindungen. Alle drei Wege sehen gleich aus: id, send(zustand), peers() -> [{id, p}], leave().
// Jeder rechnet seinen eigenen Fisch, ein Gerät ("Gastgeber") zusätzlich die Computerfische.
const offline = () => ({ id: 'ich', kind: 'off', send() { }, peers: () => [], leave() { } });
const MAXP = 10;
async function online(world) {
  let why = '';
  if (window.claude?.use) {                                // als claude.ai-Seite: eingebauter Live-Raum
    const room = await Promise.race([window.claude.use('room'), new Promise(r => setTimeout(r, 8000, null))]).catch(() => null);
    if (!room) throw Error('Online geht hier gerade nicht. Bist du bei Claude angemeldet?');
    for (let k = 1; k <= 8; k++) {
      const r = await room.join(`${WORLDS[world].id}-${k}`); await new Promise(f => setTimeout(f, 1200));
      if (r.peers().length > MAXP) { await r.leave(); continue; }
      let me = r.peers().find(p => p.sameTab)?.peer || ''; for (let i = 0; !me && i < 20; i++) { await new Promise(f => setTimeout(f, 200)); me = r.peers().find(p => p.sameTab)?.peer || ''; }
      if (!me) { r.leave(); throw Error('Der Online-Raum antwortet nicht.'); }
      return { id: me, kind: 'room', send: p => r.presence({ p }).catch(() => { }), peers: () => r.peers().filter(x => !x.sameTab && x.kind === 'viewer' && x.presence.p).map(x => ({ id: x.peer, p: x.presence.p })), leave: () => r.leave().catch(() => { }) };
    }
    throw Error('Alle Online-Becken sind voll.');
  }
  if (location.protocol === 'file:') throw Error('Online braucht den Spielserver (siehe README).');
  return new Promise((ok, no) => {                          // eigener Server: server.js
    const m = new Map; let id = ''; const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/play?w=${world}`), fail = () => no(Error('Kein Spielserver erreichbar.'));
    const t = setTimeout(() => { ws.close(); fail(); }, 6000); ws.onerror = fail; const net = { kind: 'ws', dead: false, send: p => ws.readyState === 1 && ws.bufferedAmount < 5e4 && ws.send(JSON.stringify(p)), peers: () => [...m].map(([id, p]) => ({ id, p })), leave: () => ws.close() };
    ws.onclose = () => { net.dead = true; m.clear(); };
    ws.onmessage = e => { let d; try { d = JSON.parse(e.data); } catch { return; } if (d[0] === 'id') { clearTimeout(t); net.id = d[1]; ok(net); } else if (d[0] === 's') m.set(d[1], d[2]); else if (d[0] === 'l') m.delete(d[1]); };
  });
}
