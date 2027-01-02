// Spielserver: liefert die Seite aus und reicht Spielzustände innerhalb eines Beckens weiter.
// Er speichert nichts und kennt keine Namen oder Konten. Start: npm install && npm start
const http = require('http'), fs = require('fs'), path = require('path'), { WebSocketServer } = require('ws');
const ROOT = __dirname, MAXP = 10, OPEN = /^\/(index\.html|sw\.js|manifest\.webmanifest|icon\.png|(js|css|fonts|lib)\/[\w.-]+)$/;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => {
  let p = q.url.split('?')[0]; if (p === '/') p = '/index.html'; if (!OPEN.test(p)) { r.writeHead(404); return r.end(); }
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); r.end(d); });
});
const rooms = new Map, wss = new WebSocketServer({ server, path: '/play', maxPayload: 4096 }); let next = 1;
wss.on('connection', (ws, q) => {
  const w = /[?&]w=([0-2])(&|$)/.exec(q.url)?.[1] || '0'; let k = 1; while ((rooms.get(w + '-' + k)?.size || 0) >= MAXP) k++;
  const name = w + '-' + k, room = rooms.get(name) || new Set; rooms.set(name, room); room.add(ws);
  const id = String(next++).padStart(10, '0'); let budget = 40, last = null; ws.alive = true;  // kleinste Nummer ist Gastgeber
  const others = m => { for (const o of room) if (o !== ws && o.readyState === 1 && o.bufferedAmount < 1e5) o.send(m); };
  ws.refill = () => { budget = Math.min(40, budget + 25); }; ws.last = () => last; ws.send(JSON.stringify(['id', id])); for (const o of room) if (o !== ws && o.last()) ws.send(o.last());
  ws.on('message', d => { if (budget-- <= 0) return; let p; try { p = JSON.parse(d); } catch { return; } if (!p || typeof p !== 'object' || Array.isArray(p)) return; last = JSON.stringify(['s', id, p]); others(last); });
  ws.on('pong', () => { ws.alive = true; }); ws.on('error', () => { }); ws.on('close', () => { room.delete(ws); others(JSON.stringify(['l', id])); if (!room.size) rooms.delete(name); });
});
setInterval(() => wss.clients.forEach(c => c.refill?.()), 1000); setInterval(() => wss.clients.forEach(c => { if (!c.alive) return c.terminate(); c.alive = false; c.ping(); }), 20000);
server.listen(process.env.PORT || 8080, () => console.log('Flossenreich läuft auf Port ' + server.address().port));
