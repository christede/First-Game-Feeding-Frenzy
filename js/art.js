// Kleine Zeichenhelfer für Anzeigen und Fischhaut (2D).
const TAU = Math.PI * 2;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rng = s => () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 13, 3266489917); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
function mix(a, b, t) { const p = x => [1, 3, 5].map(i => parseInt((x.length === 4 ? x.replace(/[^#]/g, '$&$&') : x).slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const dark = (c, t = .35) => mix(c, '#06243a', t), lite = (c, t = .35) => mix(c, '#ffffff', t);
function dot(c, x, y, r, f, ry = r, a = 0) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.abs(r), Math.abs(ry), a, 0, TAU); c.fill(); }
function blob(c, p, fill) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); c.closePath(); c.fillStyle = fill; c.fill(); }
function starAt(c, x, y, r, col, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); const g = c.createRadialGradient(-r * .2, -r * .3, r * .05, 0, 0, r * 1.15); g.addColorStop(0, '#fff'); g.addColorStop(.45, col[0]); g.addColorStop(1, col[1]); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .52 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.lineJoin = 'round'; c.strokeStyle = col[1]; c.lineWidth = r * .34; c.stroke(); c.fillStyle = c.strokeStyle = g; c.lineWidth = r * .18; c.stroke(); c.fill(); c.restore(); }

// Fischhaut: wird von der Seite auf den 3D-Körper gelegt. Nase rechts, Körperhälfte 120 px.
const FW = 340, FH = 260, CX = 176, CY = 130;
const PAT = {
  bands(c, h, p, l) { for (const [x, w] of [[58, 22], [0, 26], [-64, 18]]) { const g = x > 50 ? 10 : x ? -6 : 14; for (const [e, col] of l.edge ? [[5, '#1c1a28'], [0, p]] : [[0, p]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2 - e, -h * 1.3); c.quadraticCurveTo(x - w / 2 - e + g, 0, x - w / 2 - e, h * 1.3); c.lineTo(x + w / 2 + e, h * 1.3); c.quadraticCurveTo(x + w / 2 + e + g, 0, x + w / 2 + e, -h * 1.3); c.fill(); } } },
  mask(c, h, p) { blob(c, [72, -h * .55, 20, -h * 1.2, -100, -14, -60, 4, -40, h * .2, -10, h * .5, 16, h * .1, 20, -h * .5, 72, -h * .55], p); dot(c, -14, -2, 20, '#3f8dff', 11); },
  spots(c, h, p) { const r = rng(5); for (let i = 0; i < 19; i++) dot(c, -92 + (i * 37 % 150), -h * .85 + r() * h * 1.6, 5 + r() * 6, p); },
  half(c, h, p) { const g = c.createLinearGradient(40, 0, -50, 0); g.addColorStop(0, p + '00'); g.addColorStop(1, p); c.fillStyle = g; c.fillRect(-130, -h * 1.3, 170, h * 2.6); },
  line(c, h, p) { c.strokeStyle = p; c.lineWidth = 4; c.beginPath(); c.moveTo(60, -2); c.lineTo(-100, 0); c.stroke(); for (let x = -80; x < 40; x += 20) dot(c, x, -h * .5, 5, p, 9); },
  waves(c, h, p) { c.strokeStyle = p; c.lineWidth = 7; c.lineCap = 'round'; for (let y = -h; y < h; y += 19) { c.beginPath(); for (let x = -102; x < 60; x += 8) c.lineTo(x, y + Math.sin(x * .11 + y) * 7); c.stroke(); } },
  silver(c, h, p) { const g = c.createLinearGradient(0, -h * .3, 0, h * .5); g.addColorStop(0, p + '00'); g.addColorStop(.45, p + 'cc'); g.addColorStop(1, p + '00'); c.fillStyle = g; c.fillRect(-110, -h * .3, 190, h * .8); },
  row(c, h, p) { PAT.silver(c, h, '#ffffff'); for (let i = 0; i < 8; i++) dot(c, 34 - i * 15, -h * .2, 3.6 - i * .2, p); },
  trout(c, h, p) { const g = c.createLinearGradient(0, -h * .25, 0, h * .35); g.addColorStop(0, '#e0705a00'); g.addColorStop(.5, '#e0705acc'); g.addColorStop(1, '#e0705a00'); c.fillStyle = g; c.fillRect(-110, -h * .25, 170, h * .6); const r = rng(6); for (let i = 0; i < 46; i++) dot(c, -100 + r() * 180, -h * .95 + r() * h * 1.1, 1.8 + r() * 1.9, p); for (let i = 0; i < 7; i++) dot(c, -80 + i * 19, -h * .02 + (i % 2) * 5, 3, '#d8402c'); },
  mack(c, h, p) { c.strokeStyle = p; c.lineWidth = 4.5; c.lineCap = 'round'; for (let x = -96; x < 62; x += 12) { c.beginPath(); c.moveTo(x, -h * 1.2); c.quadraticCurveTo(x + 9, -h * .75, x - 1, -h * .45); c.quadraticCurveTo(x - 6, -h * .25, x + 3, -h * .05); c.stroke(); } PAT.silver(c, h, '#ffffff'); },
  bars(c, h, p) { c.globalAlpha = .8; for (let i = 0; i < 6; i++) { const x = 42 - i * 24, w = 6.5; blob(c, [x - w, -h * 1.2, x - w - 2, -h * .2, x, h * .55, x + w + 2, -h * .2, x + w, -h * 1.2], p); } c.globalAlpha = 1; },
  pike(c, h, p) { const r = rng(9); for (let y = -3; y < 3; y++) for (let x = -98; x < 70; x += 15) dot(c, x + (y & 1) * 7 + r() * 4, y * h * .26, 4.6, p, 2.3); },
  speck(c, h, p) { const r = rng(7); for (let i = 0; i < 42; i++) dot(c, -96 + r() * 170, -h * .7 + r() * h * 1.5, 1.6 + r() * 1.8, p); },
  blotch(c, h, p) { const r = rng(4); c.globalAlpha = .5; for (let i = 0; i < 24; i++) dot(c, -96 + r() * 180, -h + r() * h * 1.3, 7 + r() * 11, p, 5 + r() * 6); c.globalAlpha = 1; },
  none() { }, scales() { } };
const COAT = [null, ['#ffe98a', '#ffae1f', '#ff5a1f', '#c9281f', '#ff8a2a'], ['#ffffff', '#c4f3ff', '#58bff0', '#eefcff', '#2f86d8'], ['#b6ff6a', '#2fe0a0', '#1fb6e0', '#ffd24a', '#37e6b4']];
function coat(k, v) {                                       // Varianten 1..3 und Skins ab 4
  const name = SK[v - 4], stripes = (a, b, w, tilt) => { k.fillStyle = a; k.fillRect(0, 0, FW, FH); k.fillStyle = b; for (let x = -FH; x < FW + FH; x += w * 2) { k.beginPath(); k.moveTo(x, 0); k.quadraticCurveTo(x + tilt + 14, FH / 2, x + tilt, FH); k.lineTo(x + tilt + w, FH); k.quadraticCurveTo(x + tilt + 14 + w * .7, FH / 2, x + w, 0); k.fill(); } };
  if (v < 4) { const g = k.createLinearGradient(40, 20, 300, 240); COAT[v].forEach((x, i) => g.addColorStop(i / 4, x)); k.globalAlpha = .82; k.fillStyle = g; k.fillRect(0, 0, FW, FH); }
  if (name === 'bonbon') stripes('#fff', '#f2385a', 19, 90); if (name === 'zebra') stripes('#fdfdf8', '#20242b', 13, -24); if (name === 'tiger') stripes('#ff9a2a', '#2b1a14', 12, 26);
  if (name === 'neon') { k.fillStyle = '#10313f'; k.fillRect(0, 0, FW, FH); for (let i = 0; i < 16; i++) { k.strokeStyle = ['#2bfff0', '#ffe14a', '#8dff4a'][i % 3]; k.lineWidth = 5; k.beginPath(); for (let x = 0; x < FW; x += 10) k.lineTo(x, 20 + i * 15 + Math.sin(x * .045 + i) * 9); k.stroke(); } }
  if (name === 'lava') { k.fillStyle = '#2b1d1c'; k.fillRect(0, 0, FW, FH); const r = rng(12); k.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = r() * FW, y = r() * FH; for (const [w, c] of [[9, '#ff4a10'], [4, '#ffd23f']]) { const q = rng(i + 50); let X = x, Y = y; k.strokeStyle = c; k.lineWidth = w; k.beginPath(); k.moveTo(X, Y); for (let j = 0; j < 4; j++) k.lineTo(X += q() * 50 - 25, Y += q() * 50 - 25); k.stroke(); } } }
  k.globalAlpha = 1;
}
const teeth = (c, x0, y0, x1, y1, n, s, up) => { c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, x = x0 + (x1 - x0) * a, y = y0 + (y1 - y0) * a, X = x0 + (x1 - x0) * b, Y = y0 + (y1 - y0) * b; c.beginPath(); c.moveTo(x, y); c.lineTo((x + X) / 2, (y + Y) / 2 + (up ? -s : s)); c.lineTo(X, Y); c.fill(); } };
function skin(id, v) {
  const l = FISH[FID[id]].look, h = l.h || 70, s = mk(FW * 2, FH * 2), c = s.getContext('2d'), shark = l.k === 'shark'; c.scale(2, 2); c.fillStyle = l.c; c.fillRect(0, 0, FW, FH); c.translate(CX, CY); c.lineCap = 'round';
  if (shark) {
    blob(c, [135, 8, 60, 16, 20, h * .42, -40, h * .34, -120, 6, -60, h * 2, 140, h * 1.6], l.b);
    if (l.orca) { dot(c, 62, -h * .42, 21, '#fff', 11, .3); blob(c, [-20, h * .3, -50, -h * .1, -70, 4, -50, h * .5, -20, h * .6], '#fff'); dot(c, -14, -h * .96, 30, '#8b97a6', 9, .1); }
    if (l.whale) { c.strokeStyle = dark(l.b, .35); c.lineWidth = 2; if (!l.blunt) for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(104 - i * 3, 16 + i * h * .11); c.quadraticCurveTo(50, 22 + i * h * .15, -14, 12 + i * h * .13); c.stroke(); } const r = rng(3); if (l.pale) for (let i = 0; i < 46; i++) dot(c, -100 + r() * 190, -h + r() * h, 2.5 + r() * 5, l.pale); if (l.arm) for (let i = 0; i < 12; i++) dot(c, 70 + r() * 40, -h * .5 + r() * h * .5, 2.6, lite(l.c, .25)); }
    if (l.stripes) { c.strokeStyle = l.stripes; c.globalAlpha = .75; c.lineWidth = 9; for (let x = -84; x < 44; x += 22) { c.beginPath(); c.moveTo(x, -h * 1.2); c.quadraticCurveTo(x + 9, -h * .4, x, h * .06); c.stroke(); } c.globalAlpha = 1; }
    if (l.dots) for (let x = -92; x < 96; x += 16) for (let y = -h, k = 0; y < 2; y += 13, k++) dot(c, x + k % 2 * 8, y, 3.3, l.dots);
    if (l.robo) { c.strokeStyle = '#4d6474'; c.lineWidth = 3.5; for (const x of [-60, -18, 30]) { c.beginPath(); c.moveTo(x, -h * 1.2); c.lineTo(x + 8, h * 1.2); c.stroke(); for (const y of [-.6, -.1, .45]) dot(c, x + 12, h * y, 3, '#4d6474'); } c.fillStyle = '#ff6a3d'; c.fillRect(-52, -6, 66, 7); }
    if (l.scars) { c.strokeStyle = '#a0a3aa'; c.lineWidth = 4; for (const x of [-30, -18, -6]) { c.beginPath(); c.moveTo(x, -h * .8); c.lineTo(x - 14, -h * .2); c.stroke(); } }
  } else { const g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, l.back || dark(l.c, .12)); g.addColorStop(.16, l.back || l.c); g.addColorStop(.42, l.c); g.addColorStop(.6, l.c); g.addColorStop(.9, l.b); c.fillStyle = g; c.fillRect(-CX, -CY, FW, FH); if (l.pat) PAT[l.pat](c, h, l.p, l); if (l.k === 'puffer') { const r = rng(8); for (let i = 0; i < 20; i++) dot(c, -80 + i * 9, -66 + r() * 56, 5 + r() * 5, l.p); } }
  if (v) { c.translate(-CX, -CY); coat(c, v); c.translate(CX, CY); }
  if (!shark && !l.k) { c.strokeStyle = '#ffffff'; c.globalAlpha = .16; c.lineWidth = 1.6; for (let x = -84; x < 50; x += 13) for (let y = -h, k = 0; y < h; y += 10, k++) { c.beginPath(); c.arc(x + k % 2 * 6.5, y, 7, -1.2, 1.2); c.stroke(); } c.globalAlpha = 1; }
  const ln = dark(v ? '#3a4650' : l.c, .55); c.strokeStyle = ln;
  if (shark && !l.orca && !l.whale && !l.beak && !l.robo) { c.lineWidth = 3; for (const x of [34, 26, 18]) { c.beginPath(); c.moveTo(x, -h * .26); c.quadraticCurveTo(x - 7, 2, x, h * .26); c.stroke(); } } else if (!l.k) { c.lineWidth = 2.5; c.globalAlpha = .4; c.beginPath(); c.arc(30, 0, h * .55, -1, 1); c.stroke(); c.globalAlpha = 1; }
  c.lineWidth = 3; c.beginPath();
  if (l.jaws || l.stripes || l.robo) { c.fillStyle = '#4a0f16'; c.moveTo(116, 9); c.quadraticCurveTo(80, 12, 48, h * .3); c.quadraticCurveTo(80, h * .68, 102, h * .4); c.closePath(); c.fill(); teeth(c, 113, 10, 54, h * .28, 8, h * .2); teeth(c, 102, h * .42, 62, h * .42, 6, h * .16, 1); }
  else if (l.teeth) { c.fillStyle = '#3a0d18'; c.moveTo(119, 6); c.quadraticCurveTo(84, 16, 52, 24); c.quadraticCurveTo(84, 44, 110, l.teeth > 1 ? 34 : 20); c.fill(); teeth(c, 114, 8, 58, 22, 7, l.teeth > 1 ? 15 : 7); if (l.teeth > 1) teeth(c, 110, 34, 68, 34, 6, 13, 1); }
  else { c.moveTo(116, 9); c.quadraticCurveTo(98, 18, 80, 12); c.stroke(); }
  return s;
}
