// Alles Gezeichnete: Fische, Deko, Gebäude. Alles ist Code, es gibt keine Bilddateien.
const TAU = Math.PI * 2;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rng = s => () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 13, 3266489917); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
function mix(a, b, t) { const p = x => (x = x.length === 4 ? x.replace(/[^#]/g, '$&$&') : x, [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16))), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const dark = (c, t = .35) => mix(c, '#0a1830', t), lite = (c, t = .35) => mix(c, '#ffffff', t);
const FW = 340, FH = 260, CX = 176, CY = 130, HALF = 120;   // Fischbild: Nase rechts, Körperhälfte 120 px
function blob(c, pts, fill, line, w = 2.4) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } }
function dot(c, x, y, r, f, ry = r, a = 0) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.abs(r), Math.abs(ry), a, 0, TAU); c.fill(); }
function eye(c, x, y, r, angry) {
  dot(c, x, y, r + 2.5, '#0a1830'); dot(c, x, y, r, '#fff'); dot(c, x + r * .22, y, r * .66, '#16203a'); dot(c, x + r * .42, y - r * .28, r * .26, '#fff');
  if (angry) { c.strokeStyle = '#0a1830'; c.lineWidth = r * .55; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 1.1, y - r * 1.25); c.lineTo(x + r * 1.15, y - r * .6); c.stroke(); }
}
function tail(c, kind, x, s, f, ln) {
  const T = { fork: [x + 14, -7, x - 20, -s * .5, x - 48, -s, x - 30, 0, x - 48, s, x - 20, s * .5, x + 14, 7], fan: [x + 14, -8, x - 20, -s * .8, x - 46, -s * .8, x - 62, 0, x - 46, s * .8, x - 20, s * .8, x + 14, 8],
    round: [x + 14, -8, x - 12, -s * .9, x - 36, -s * .6, x - 60, 0, x - 36, s * .6, x - 12, s * .9, x + 14, 8], moon: [x + 12, -5, x - 12, -s * .5, x - 42, -s * 1.25, x - 20, 0, x - 42, s * 1.25, x - 12, s * .5, x + 12, 5],
    fluke: [x + 12, -6, x - 14, -s * .5, x - 42, -s * 1.15, x - 18, -s * .05, x - 30, s * .7, x - 10, s * .4, x + 12, 7] }[kind];
  blob(c, T, f, ln); c.save(); c.globalAlpha = .28; c.strokeStyle = dark(f, .5); c.lineWidth = 2.5; c.lineCap = 'round'; for (const k of [-.55, -.2, .2, .55]) { c.beginPath(); c.moveTo(x - 4, k * 8); c.lineTo(x - 30, k * s * 1.1); c.stroke(); } c.restore();
}
const teethRow = (c, x0, y0, x1, y1, n, s, up) => { c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, X = x0 + (x1 - x0) * u, Y = y0 + (y1 - y0) * u; c.beginPath(); c.moveTo(x, y); c.lineTo((x + X) / 2, (y + Y) / 2 + (up ? -s : s)); c.lineTo(X, Y); c.fill(); } };
function shade(c, path, L, h) {                            // Licht von oben, heller Bauch, Glanz
  c.save(); c.clip(path); let g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#ffffff55'); g.addColorStop(.3, '#ffffff00'); g.addColorStop(.7, '#0a183000'); g.addColorStop(1, '#0a183048'); c.fillStyle = g; c.fillRect(-140, -h * 1.3, 280, h * 2.6);
  c.globalAlpha = .4; dot(c, 34, -h * .58, 46, '#fff', h * .13, .12); c.restore();
}
function bodyPath(h, nose = 0) { const p = new Path2D; p.moveTo(HALF - 2 + nose, 4); p.bezierCurveTo(HALF * .82, -h * .8, HALF * .3, -h * 1.12, -4, -h); p.bezierCurveTo(-50, -h * .9, -70, -h * .3, -98, -9); p.lineTo(-98, 9); p.bezierCurveTo(-70, h * .34, -46, h * .95, 0, h); p.bezierCurveTo(HALF * .4, h * 1.06, HALF * .85, h * .7, HALF - 2 + nose, 4); p.closePath(); return p; }
function bodyFill(c, p, l, h) { const g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, l.c); g.addColorStop(.5, l.c); g.addColorStop(.82, l.b); g.addColorStop(1, l.b); c.fillStyle = g; c.fill(p); }
const PAT = {
  bands(c, h, p, l) { for (const [x, w] of [[62, 22], [0, 26], [-62, 18]]) { const g = x === 62 ? 10 : x ? -6 : 14; for (const [e, col] of l.edge ? [[5, '#1c1a28'], [0, p]] : [[0, p]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2 - e, -h * 1.2); c.quadraticCurveTo(x - w / 2 - e + g, 0, x - w / 2 - e, h * 1.2); c.lineTo(x + w / 2 + e, h * 1.2); c.quadraticCurveTo(x + w / 2 + e + g, 0, x + w / 2 + e, -h * 1.2); c.fill(); } } },
  mask(c, h, p) { blob(c, [72, -h * .55, 20, -h * 1.2, -88, -14, -60, 4, -40, h * .2, -10, h * .5, 16, h * .1, 20, -h * .5, 72, -h * .55], p); dot(c, -14, -2, 20, '#3f8dff', 11); },
  scales(c, h, p) { c.strokeStyle = p; c.globalAlpha = .55; c.lineWidth = 3; for (let x = -76; x < 46; x += 19) for (let y = -h, k = 0; y < h; y += 15, k++) { c.beginPath(); c.arc(x + k % 2 * 9, y, 9, -1.2, 1.2); c.stroke(); } c.globalAlpha = 1; },
  spots(c, h, p) { const r = rng(5); for (let i = 0; i < 17; i++) dot(c, -84 + (i * 37 % 150), -h * .8 + r() * h * 1.5, 5 + r() * 6, p); },
  half(c, h, p) { const g = c.createLinearGradient(30, 0, -50, 0); g.addColorStop(0, p + '00'); g.addColorStop(1, p); c.fillStyle = g; c.fillRect(-130, -h * 1.2, 170, h * 2.4); },
  line(c, h, p) { c.strokeStyle = p; c.lineWidth = 4; c.beginPath(); c.moveTo(60, -2); c.lineTo(-96, 0); c.stroke(); for (let x = -80; x < 40; x += 20) dot(c, x, -h * .5, 5, p, 9); },
  waves(c, h, p) { c.strokeStyle = p; c.lineWidth = 7; c.lineCap = 'round'; for (let y = -h; y < h; y += 19) { c.beginPath(); for (let x = -96; x < 64; x += 8) c.lineTo(x, y + Math.sin(x * .11 + y) * 7); c.stroke(); } },
  none() { } };
const KIND = {
  fish(c, l) {
    const h = l.h, ln = dark(l.c, .45), f = l.f, p = bodyPath(h);
    tail(c, l.tail, -98, 34 + h * .32, f, ln);
    if (l.spikes) for (let i = 0; i < 9; i++) { const x = 46 - i * 14; blob(c, [x, -h * .7, x - 24, -h - 30, x - 40, -h - 44 + Math.abs(i - 4) * 5, x - 18, -h * .9, x - 11, -h * .6], i % 2 ? f : l.p, ln, 3); }
    else blob(c, l.sail ? [44, -h * .8, 30, -h - 52, -14, -h - 44, -40, -h - 30, -78, -h * .5] : [48, -h * .82, 14, -h - 30, -34, -h - 20, -62, -h - 8, -80, -h * .42], f, ln);
    blob(c, [10, h * .85, -20, h + 30, -48, h + 20, -52, h * .9, -60, h * .55], f, ln);
    if (l.bill) blob(c, [100, -6, 140, -6, 162, 0, 130, 8, 96, 10], '#5d7aa5', ln);
    if (l.snout) blob(c, [100, -12, 126, -4, 132, 4, 124, 14, 98, 18], l.c, ln);
    bodyFill(c, p, l, h); c.save(); c.clip(p); PAT[l.pat](c, h, l.p, l); c.restore(); shade(c, p, l, h); c.strokeStyle = ln; c.lineWidth = 2.6; c.stroke(p);
    blob(c, [22, h * .2, -16, h * .22, -32, h * .62, 2, h * .74, 26, h * .48], f, ln, 3.5);
    if (l.lure) { c.strokeStyle = ln; c.lineWidth = 5; c.beginPath(); c.moveTo(46, -h * .8); c.quadraticCurveTo(80, -h - 52, 124, -h * .74); c.stroke(); const g = c.createRadialGradient(126, -h * .7, 2, 126, -h * .7, 30); g.addColorStop(0, '#fbffd0'); g.addColorStop(.35, '#d9ff6a'); g.addColorStop(1, '#d9ff6a00'); dot(c, 126, -h * .7, 30, g); }
    if (l.teeth) { const y = 12, x = 52; c.fillStyle = '#2a0c18'; c.beginPath(); c.moveTo(HALF - 4, 6); c.quadraticCurveTo(84, y + 4, x, y + 14); c.quadraticCurveTo(84, y + 30, HALF - 14, l.teeth > 1 ? 30 : 18); c.fill(); teethRow(c, HALF - 8, 8, x + 6, y + 12, 6, l.teeth > 1 ? 15 : 7); if (l.teeth > 1) teethRow(c, HALF - 14, 30, x + 16, y + 22, 5, 13, 1); }
    else { c.strokeStyle = ln; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(l.snout ? 126 : HALF - 6, 9); c.quadraticCurveTo(100, 18, 88, 12); c.stroke(); }
    eye(c, 74, -h * .24, l.lure ? 10 : 13, l.teeth);
  },
  shark(c, l) {
    const h = l.h, ln = dark(l.c, .42), f = l.f, p = bodyPath(h, l.beak ? -14 : 4);
    tail(c, l.orca || l.beak ? 'moon' : 'fluke', -98, 62, f, ln);
    const fx = l.orca ? 24 : 12; blob(c, [fx + 26, -h * .85, fx - 2, -h - 38, fx - 34, -h - (l.orca ? 66 : 50), fx - 26, -h * 1.1, fx - 40, -h * .78], f, ln);
    if (l.tip) blob(c, [fx - 14, -h - 32, fx - 26, -h - 46, fx - 34, -h - 50, fx - 30, -h - 34, fx - 30, -h - 24], l.tip);
    if (l.ridge) for (let i = 0; i < 8; i++) blob(c, [50 - i * 17, -h * .85, 38 - i * 17, -h - 14, 32 - i * 17, -h - 20, 32 - i * 17, -h, 30 - i * 17, -h * .6], '#d7c25a', ln, 3);
    blob(c, [-54, h * .5, -72, h * .9, -84, h * 1.02, -80, h * .5, -74, h * .3], f, ln, 3.5);
    if (l.beak) blob(c, [90, -10, 128, -4, 138, 6, 124, 16, 92, 20], l.c, ln);
    bodyFill(c, p, { c: l.c, b: l.c }, h); c.save(); c.clip(p);
    blob(c, [128, 10, 60, 16, 20, h * .42, -40, h * .34, -110, 6, -60, h * 1.6, 130, h * 1.4], l.b);
    if (l.orca) { dot(c, 62, -h * .42, 21, '#fff', 11, .3); blob(c, [-20, h * .3, -50, -h * .1, -70, 4, -50, h * .5, -20, h * .6], '#fff'); dot(c, -14, -h * .96, 30, '#8b97a6', 9, .1); }
    if (l.stripes) { c.strokeStyle = l.stripes; c.globalAlpha = .7; c.lineWidth = 9; c.lineCap = 'round'; for (let x = -84; x < 44; x += 22) { c.beginPath(); c.moveTo(x, -h * 1.1); c.quadraticCurveTo(x + 9, -h * .4, x, h * .06); c.stroke(); } c.globalAlpha = 1; }
    if (l.dots) for (let x = -92; x < 96; x += 16) for (let y = -h, k = 0; y < 2; y += 13, k++) dot(c, x + k % 2 * 8, y, 3.3, l.dots);
    if (l.robo) { c.strokeStyle = '#4d6474'; c.lineWidth = 3.5; for (const x of [-60, -18, 30]) { c.beginPath(); c.moveTo(x, -h * 1.2); c.lineTo(x + 8, h * 1.2); c.stroke(); for (const y of [-.6, -.1, .45]) dot(c, x + 12, h * y, 3, '#4d6474'); } c.fillStyle = '#ff6a3d'; c.fillRect(-52, -6, 66, 7); }
    if (l.scars) { c.strokeStyle = '#8c8f98'; c.lineWidth = 2.6; for (const x of [-30, -18, -6]) { c.beginPath(); c.moveTo(x, -h * .7); c.lineTo(x - 14, -h * .2); c.stroke(); } }
    c.restore(); shade(c, p, l, h); c.strokeStyle = ln; c.lineWidth = 2.6; c.stroke(p);
    if (!l.orca && !l.beak && !l.robo) { c.strokeStyle = ln; c.lineWidth = 3.5; c.lineCap = 'round'; for (const x of [34, 25, 16]) { c.beginPath(); c.moveTo(x, -h * .26); c.quadraticCurveTo(x - 7, 2, x, h * .26); c.stroke(); } }
    blob(c, [20, h * .34, -14, h * .8, -38, h + 30, -28, h * .8, -12, h * .36], f, ln);
    if (l.hammer) { blob(c, [84, -14, 96, -46, 116, -42, 128, 0, 116, 42, 96, 46, 84, 16], l.c, ln); eye(c, 107, -30, 9, 1); }
    else if (l.robo) { dot(c, 72, -h * .28, 15, '#26343f'); dot(c, 72, -h * .28, 9, '#ff3b2f'); dot(c, 75, -h * .32, 3, '#fff'); }
    else eye(c, l.orca ? 82 : 74, l.orca ? -6 : -h * .28, l.jaws ? 10 : 11, !l.beak && !l.calm && !l.orca);
    if (l.jaws || l.stripes || l.robo) { c.fillStyle = '#3a0d18'; c.beginPath(); c.moveTo(112, 9); c.quadraticCurveTo(80, 12, 48, h * .3); c.quadraticCurveTo(80, h * .66, 100, h * .38); c.closePath(); c.fill(); teethRow(c, 110, 10, 54, h * .28, 7, h * .2); teethRow(c, 100, h * .4, 62, h * .4, 5, h * .16, 1); }
    else { c.strokeStyle = ln; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(l.beak ? 132 : 108, l.beak ? 9 : 14); c.quadraticCurveTo(84, 24, 62, l.calm ? 18 : 14); c.stroke(); }
  },
  ray(c, l) {
    const ln = dark(l.c, .45); c.strokeStyle = ln; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-60, 4); c.quadraticCurveTo(-110, -14, -166, 12); c.stroke();
    blob(c, [30, 10, -6, 66, -66, 92, -44, 40, -70, 8], dark(l.c, .2), ln);
    if (l.horns) blob(c, [88, -4, 120, -14, 128, 6, 112, 6, 92, 16], l.c, ln);
    const p = new Path2D('M116 4C90-28 60-34 34-36C10-60-24-92-66-100C-62-60-70-30-78 2C-40 24 60 40 116 4Z'); c.fillStyle = l.c; c.fill(p); c.save(); c.clip(p);
    blob(c, [120, 4, 40, 10, -90, 4, -40, 60, 120, 50], l.b); if (l.spot) { const r = rng(3); for (let i = 0; i < 26; i++) dot(c, -64 + r() * 130, -78 + r() * 70, 4 + r() * 2, l.p); } else blob(c, [50, -30, 10, -36, -16, -66, -14, -34, 20, -14], l.p);
    c.restore(); shade(c, p, l, 50); c.strokeStyle = ln; c.lineWidth = 2.6; c.stroke(p); eye(c, 78, -10, 10); c.beginPath(); c.strokeStyle = ln; c.lineWidth = 2.6; c.moveTo(108, 10); c.quadraticCurveTo(92, 18, 80, 12); c.stroke();
  },
  jelly(c, l) {
    const ln = '#6a5fc0'; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const y = -48 + i * 16; for (const [w, col] of [[15, ln], [9, i % 2 ? l.b : l.p]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(-50, y - 24, -80, y + 30, -116 - i % 3 * 18, y + (i % 2 ? -14 : 14)); c.stroke(); } }
    const p = new Path2D('M10-76C80-80 112-40 112 0C112 40 80 80 10 76C22 58-4 46 10 30C-4 16 20 8 8-8C-6-24 18-34 6-48C-2-60 18-66 10-76Z'), g = c.createLinearGradient(0, -76, 0, 76); g.addColorStop(0, l.p); g.addColorStop(.5, l.c); g.addColorStop(1, l.b); c.fillStyle = g; c.fill(p); shade(c, p, l, 76); c.globalAlpha = .5; dot(c, 50, -34, 16, '#fff', 10, .45); c.globalAlpha = 1; c.strokeStyle = ln; c.lineWidth = 2.6; c.stroke(p); eye(c, 80, 4, 12); dot(c, 76, 26, 8, '#ff9ccf', 5);
  },
  puffer(c, l) {
    const ln = dark(l.c, .45); tail(c, 'fan', -74, 34, l.f, ln); blob(c, [0, -66, -24, -98, -44, -84, -44, -66, -40, -50], l.f, ln);
    for (let a = 0; a < TAU; a += TAU / 20) { const x = Math.cos(a), y = Math.sin(a); if (x > .8 && Math.abs(y) < .45) continue; blob(c, [x * 80 - y * 8, y * 70 + x * 8, x * 90, y * 82, x * 102, y * 92, x * 90, y * 82, x * 80 + y * 8, y * 70 - x * 8], '#fff3cf', ln, 3); }
    const p = new Path2D; p.ellipse(4, 0, 88, 76, 0, 0, TAU); bodyFill(c, p, l, 76); c.save(); c.clip(p); const r = rng(8); for (let i = 0; i < 14; i++) dot(c, -70 + i * 11, -60 + r() * 46, 6 + r() * 4, l.p); c.restore(); shade(c, p, l, 76); c.strokeStyle = ln; c.lineWidth = 2.6; c.stroke(p);
    eye(c, 56, -16, 17); blob(c, [-2, 6, -34, 4, -40, 26, -20, 40, 2, 26], l.f, ln, 3.5); dot(c, 88, 14, 9, ln, 11); dot(c, 89, 14, 4, '#ff8aa0', 6);
  },
  turtle(c, l) {
    const ln = dark(l.c, .45); blob(c, [-60, 16, -96, 20, -108, 40, -80, 44, -44, 30], l.f, ln); blob(c, [40, 20, 20, 66, -26, 92, 0, 50, 10, 24], l.f, ln);
    const h = new Path2D; h.ellipse(90, 0, 33, 26, -.1, 0, TAU); c.fillStyle = l.c; c.fill(h); c.strokeStyle = ln; c.lineWidth = 2.6; c.stroke(h);
    blob(c, [72, 20, 0, 52, -84, 18, 0, 0, 72, 4], l.b, ln); const p = new Path2D('M78 12C66-44 20-66-16-62C-60-58-84-20-90 14C-40 30 40 30 78 12Z'); c.fillStyle = l.p; c.fill(p); c.save(); c.clip(p); c.strokeStyle = '#4b3514'; c.lineWidth = 5; for (const x of [-60, -22, 18, 56]) { c.beginPath(); c.moveTo(x - 6, -66); c.lineTo(x + 5, 30); c.stroke(); } c.beginPath(); c.moveTo(-96, -12); c.quadraticCurveTo(0, -28, 90, -6); c.stroke(); c.restore(); shade(c, p, l, 60); c.strokeStyle = ln; c.lineWidth = 2.6; c.stroke(p); eye(c, 98, -5, 10); c.beginPath(); c.moveTo(118, 8); c.quadraticCurveTo(106, 15, 96, 11); c.stroke();
  }};
function star(c, x, y, r, f) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, q = i % 2 ? r * .28 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
const _spr = {}, SC = 2, _glow = {};
function glow(col) { if (_glow[col]) return _glow[col]; const s = mk(128, 128), c = s.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, col); g.addColorStop(.25, col + 'aa'); g.addColorStop(.6, col + '33'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return _glow[col] = s; }
function shine(c, x, y, r, col, a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.drawImage(glow(col), x - r, y - r, r * 2, r * 2); c.restore(); }
function volume(s, k = 1) {                                 // macht aus einem flachen Bild ein plastisches: Schatten unten, Licht oben, Gegenlicht
  const inv = mk(s.width, s.height), q = inv.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, s.width, s.height); q.globalCompositeOperation = 'destination-out'; q.drawImage(s, 0, 0);
  const c = s.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
  for (const [col, b, y, x] of [['#1b0560cc', 44, -26, 8], ['#5ffcffcc', 9, -7, 2], ['#ffffffdd', 12, 9, -4]]) { c.shadowColor = col; c.shadowBlur = b * k; c.shadowOffsetY = y * k; c.shadowOffsetX = x * k; c.drawImage(inv, 0, 0); } c.restore(); return s;
}
const COAT = [null, ['#fff48a', '#ffb01f', '#ff4a1a', '#b3123a', '#ff7a1f'], ['#ffffff', '#a8f4ff', '#39b6ff', '#e8fdff', '#2a6cf0'], ['#4dffb8', '#1fc9ff', '#7a4bff', '#ff4fd0', '#5dffcf']];
function paintCoat(k, v) {                                  // Varianten 1..3 und Skins ab 4
  const g = k.createLinearGradient(40, 20, 300, 240), name = SK[v - 4], stripes = (a, b, w, tilt) => { k.fillStyle = a; k.fillRect(0, 0, FW, FH); k.fillStyle = b; for (let x = -FH; x < FW + FH; x += w * 2) { k.beginPath(); k.moveTo(x, 0); k.quadraticCurveTo(x + tilt + 14, FH / 2, x + tilt, FH); k.lineTo(x + tilt + w, FH); k.quadraticCurveTo(x + tilt + 14 + w * .7, FH / 2, x + w, 0); k.fill(); } };
  if (v < 4) { COAT[v].forEach((x, i) => g.addColorStop(i / 4, x)); k.globalAlpha = .8; k.fillStyle = g; k.fillRect(0, 0, FW, FH); return; }
  k.globalAlpha = .9; if (name === 'bonbon') stripes('#fff', '#ff3f86', 19, 90); if (name === 'zebra') stripes('#fdfdff', '#1b1830', 13, -24); if (name === 'tiger') stripes('#ff9a1f', '#2b1020', 12, 26);
  if (name === 'neon') { k.fillStyle = '#160a46'; k.fillRect(0, 0, FW, FH); for (let i = 0; i < 16; i++) { k.strokeStyle = ['#2bfff0', '#ff3fd8', '#b6ff3d'][i % 3]; k.lineWidth = 4; k.beginPath(); for (let x = 0; x < FW; x += 10) k.lineTo(x, 20 + i * 15 + Math.sin(x * .045 + i) * 9); k.stroke(); } }
  if (name === 'lava') { k.fillStyle = '#2a0d18'; k.fillRect(0, 0, FW, FH); const r = rng(12); k.lineCap = 'round'; for (let i = 0; i < 26; i++) { let x = r() * FW, y = r() * FH; for (const [w, c] of [[9, '#ff3d00'], [4, '#ffd23f']]) { const q = rng(i + 50); let X = x, Y = y; k.strokeStyle = c; k.lineWidth = w; k.beginPath(); k.moveTo(X, Y); for (let j = 0; j < 4; j++) k.lineTo(X += q() * 50 - 25, Y += q() * 50 - 25); k.stroke(); } } }
}
function fishSprite(id, v = 0, sil = false) {               // fertiges Bild, einmal gemalt und gemerkt
  const key = id + v + sil; if (_spr[key]) return _spr[key];
  const l = FISH[FID[id]].look, z = sil ? 1 : SC, s = mk(FW * z, FH * z), c = s.getContext('2d'); c.scale(z, z); c.translate(CX, CY); KIND[l.k || 'fish'](c, l); c.translate(-CX, -CY);
  if (sil) { c.globalCompositeOperation = 'source-in'; c.fillStyle = '#150b45'; c.fillRect(0, 0, FW, FH); return _spr[key] = s; }
  if (v) { const base = mk(FW * z, FH * z); base.getContext('2d').drawImage(s, 0, 0); c.save(); c.globalCompositeOperation = 'source-atop'; paintCoat(c, v); c.globalAlpha = .22; c.drawImage(base, 0, 0, FW, FH); c.globalAlpha = 1; if (v < 4) { const r = rng(v * 7); for (let i = 0; i < 12 + v * 9; i++) star(c, 30 + r() * 280, 50 + r() * 160, 3 + r() * 7, '#ffffffcc'); } c.restore(); }
  volume(s); const e = l.hammer ? [107, -30, 9] : l.k === 'ray' ? [78, -10, 10] : l.k === 'jelly' ? [80, 4, 12] : l.k === 'puffer' ? [56, -16, 17] : l.k === 'turtle' ? [98, -5, 10] : l.orca ? [82, -6, 11] : [74, -l.h * (l.k ? .28 : .24), l.lure ? 10 : l.k ? 11 : 13];
  if (!l.robo) { c.translate(CX, CY); eye(c, ...e, l.jaws || l.teeth || l.stripes || l.hammer || l.tip); } return _spr[key] = s;
}
function drawHat(c, hat) {                                  // Koordinaten wie im Fischbild, Ursprung auf dem Kopf
  const ln = '#1a1430';
  if (hat === 'krone') blob(c, [-26, 4, -28, -12, -32, -30, -18, -18, -14, -14, -6, -30, 0, -40, 8, -28, 14, -14, 20, -20, 32, -30, 28, -10, 26, 4], '#ffcc2e', ln);
  if (hat === 'party') { blob(c, [-20, 4, -8, -30, 2, -54, 14, -26, 22, 4], '#ff4f8b', ln); dot(c, 2, -54, 9, '#ffe14a'); dot(c, -4, -12, 4, '#fff'); dot(c, 8, -24, 4, '#fff'); }
  if (hat === 'pirat') { blob(c, [-44, 6, -40, -20, -20, -22, 0, -52, 22, -22, 42, -18, 44, 6, 0, -8, -44, 6], '#22253a', ln); dot(c, 0, -18, 8, '#fff'); dot(c, -3, -18, 2, ln); dot(c, 3, -18, 2, ln); }
  if (hat === 'horn') { const g = c.createLinearGradient(0, 0, 20, -62); g.addColorStop(0, '#ff7ad9'); g.addColorStop(.5, '#ffe45c'); g.addColorStop(1, '#7affea'); blob(c, [-10, 2, 0, -30, 24, -64, 20, -28, 12, 4], g, ln); }
  if (hat === 'schein') { c.lineWidth = 15; c.strokeStyle = '#ffe45c55'; c.beginPath(); c.ellipse(0, -36, 32, 10, 0, 0, TAU); c.stroke(); c.lineWidth = 7; c.strokeStyle = '#fff3a0'; c.stroke(); }
}
function paintFish(c, id, v, x, y, r, o = {}) {             // r: Körperhälfte auf dem Schirm; wellt den Fisch in Streifen
  const s = fishSprite(id, v, o.sil), z = s.width / FW, k = r / HALF, N = r < 14 ? 1 : r < 40 ? 14 : r < 90 ? 26 : 38, W = FW / N, t = o.t || 0, a = (o.wag ?? .09) * r;
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -1 : 1, 1);
  for (let i = 0; i < N; i++) { const sx = i * W, q = (N - 1 - i) / N, dy = N > 1 ? Math.sin(t - q * 2.6) * a * q * q * 1.6 : 0; c.drawImage(s, sx * z, 0, Math.min(W + 1, FW - sx) * z, FH * z, (sx - CX) * k, -CY * k + dy, (W + 1) * k, FH * k); }
  if (o.hat) { const l = FISH[FID[id]].look, h = l.k === 'ray' ? 30 : l.k === 'jelly' || l.k === 'puffer' ? 70 : l.k === 'turtle' ? 26 : l.h; c.scale(k, k); if (o.hat === 'brille') { const y0 = l.k === 'jelly' ? 4 : l.k === 'puffer' ? -16 : l.k === 'turtle' ? -5 : l.hammer ? -30 : l.k === 'ray' ? -10 : -h * .26, x0 = l.k === 'puffer' ? 56 : l.k === 'turtle' ? 98 : l.hammer ? 107 : 76; c.fillStyle = '#14141f'; c.beginPath(); c.roundRect(x0 - 24, y0 - 13, 40, 26, 9); c.fill(); c.fillRect(x0 - 58, y0 - 9, 40, 6); c.fillStyle = '#ffffff88'; c.fillRect(x0 - 16, y0 - 7, 12, 4); } else { const x0 = l.k === 'turtle' ? 92 : l.k === 'puffer' ? 30 : 58; c.translate(x0, -h * (l.k === 'puffer' ? .95 : .82)); c.rotate(.22); drawHat(c, o.hat); } }
  c.restore();
}

// --- Deko, für Meer und Stadt. Fusspunkt unten Mitte bei (100,190), Bild 200x200 ---
const _dec = {};
function deco(k, seed = 1) {
  const key = k + seed; if (_dec[key]) return _dec[key]; const s = mk(400, 400), c = s.getContext('2d'), r = rng(seed * 991 + 7); c.scale(2, 2); c.lineCap = c.lineJoin = 'round'; c.translate(100, 190);
  const branch = (x, y, a, n, w, col) => { if (w < 4 || !n) { dot(c, x, y, w * .8 + 2, lite(col, .35)); return; } const X = x + Math.cos(a) * n, Y = y + Math.sin(a) * n; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); c.strokeStyle = '#ffffff40'; c.lineWidth = w * .25; c.beginPath(); c.moveTo(x - w * .2, y); c.lineTo(X - w * .2, Y); c.stroke(); branch(X, Y, a - .3 - r() * .35, n * .76, w * .7, col); branch(X, Y, a + .3 + r() * .35, n * .76, w * .7, col); };
  if (k === 'koralle') branch(0, 0, -Math.PI / 2, 46, 20, ['#ff5a6e', '#ff8f3d', '#e052b8', '#f2c12e'][seed % 4]);
  if (k === 'rohr') for (let i = 0; i < 7; i++) { const x = -54 + i * 18, h = 50 + r() * 90, col = ['#b04fe0', '#2fb8c9', '#ff7fa6'][seed % 3]; c.fillStyle = i % 2 ? col : dark(col, .15); c.beginPath(); c.roundRect(x - 12, -h, 24, h, 8); c.fill(); dot(c, x, -h, 13, lite(col, .4), 7); dot(c, x, -h, 8, dark(col, .55), 4); }
  if (k === 'hirn') { const col = ['#e88bc0', '#8fcf6a', '#f0a24f'][seed % 3]; c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 74, 74, 0, Math.PI, TAU); c.fill(); c.strokeStyle = dark(col, .3); c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.beginPath(); for (let a = Math.PI + .15; a < TAU - .1; a += .15) c.lineTo(Math.cos(a) * (14 + i * 10 + Math.sin(a * 9 + i) * 4), Math.sin(a) * (14 + i * 10 + Math.sin(a * 9 + i) * 4)); c.stroke(); } }
  if (k === 'stein') { const B = ['#6b7fa8', '#58719c', '#7f8fb3'][seed % 3]; for (const [x, w, h] of [[-30, 50, 76], [28, 58, 110], [2, 72, 52]]) { const p = []; for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6; p.push([x + Math.cos(a) * w * (.85 + r() * .25), Math.sin(a) * h * (.85 + r() * .25)]); } c.fillStyle = B; c.beginPath(); p.forEach(q => c.lineTo(...q)); c.fill(); c.fillStyle = '#ffffff30'; c.beginPath(); c.moveTo(...p[2]); c.lineTo(...p[3]); c.lineTo(...p[4]); c.lineTo(x, -h * .35); c.fill(); c.fillStyle = '#0a183038'; c.beginPath(); c.moveTo(...p[4]); c.lineTo(...p[5]); c.lineTo(...p[6]); c.lineTo(x + w * .2, 0); c.lineTo(x, -h * .35); c.fill(); } }
  if (k === 'gras') for (let i = 0; i < 9; i++) { const x = -48 + i * 12, h = 70 + r() * 90, b = -20 + r() * 40; blob(c, [x - 7, 0, x + b, -h * .5, x + b * .4, -h, x + b + 16, -h * .5, x + 7, 0], i % 2 ? '#22b573' : '#128a5c'); }
  if (k === 'amphore') { c.rotate(.18); c.strokeStyle = '#a5502c'; c.lineWidth = 9; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 16, -122); c.quadraticCurveTo(q * 52, -120, q * 40, -82); c.stroke(); } blob(c, [-18, -130, -14, -106, -44, -84, -54, -30, -16, 0, 0, 6, 16, 0, 54, -30, 44, -84, 14, -106, 18, -130, 0, -130, -18, -130], '#d9743f'); c.fillStyle = '#f2c48a'; c.fillRect(-42, -76, 84, 10); dot(c, 0, -130, 19, '#7a3517', 7); }
  if (k === 'saeule') { c.fillStyle = '#cfe0dd'; c.fillRect(-38, -16, 76, 16); c.fillRect(-24, -140, 48, 126); c.fillStyle = '#eef8f4'; c.beginPath(); c.moveTo(-36, -140); c.lineTo(-30, -162); c.lineTo(14, -158); c.lineTo(36, -140); c.fill(); c.fillStyle = '#8fb0b0'; for (const x of [-14, -2, 10]) c.fillRect(x, -138, 5, 122); blob(c, [-26, -20, -40, -50, -18, -74, -4, -50, -12, -16], '#2aa876'); }
  if (k === 'kristall') { const g = c.createRadialGradient(0, -60, 5, 0, -60, 95); g.addColorStop(0, '#8ff6ff88'); g.addColorStop(1, '#8ff6ff00'); c.fillStyle = g; c.fillRect(-100, -170, 200, 190); for (const [x, h, w, a, col] of [[-26, 80, 15, -.35, '#6f9bff'], [28, 92, 16, .32, '#b184ff'], [0, 128, 20, 0, '#6ff0ff']]) { c.save(); c.translate(x * .6, 0); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * .75); c.lineTo(0, -h); c.lineTo(w, -h * .75); c.lineTo(w, 0); c.fill(); c.fillStyle = '#ffffff77'; c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * .75); c.lineTo(0, -h); c.lineTo(-w * .2, 0); c.fill(); c.restore(); } }
  if (k === 'statue') { c.fillStyle = '#7d8cab'; c.fillRect(-46, -34, 92, 34); c.fillStyle = '#a7b6d1'; c.fillRect(-54, -44, 108, 14); c.save(); c.translate(0, -94); c.rotate(-.35); c.scale(.52, .52); c.drawImage(fishSprite('weiss', 1), -CX, -CY, FW, FH); c.restore(); }
  if (k === 'pilz') for (let i = 0; i < 4; i++) { const x = -50 + i * 33, h = 50 + r() * 80, col = ['#4ff0d0', '#a57bff', '#5cb0ff'][(seed + i) % 3]; c.strokeStyle = '#7f93d8'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -h); c.stroke(); const g = c.createRadialGradient(x, -h, 4, x, -h, 44); g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00'); dot(c, x, -h, 44, g); c.fillStyle = col; c.beginPath(); c.ellipse(x, -h, 27, 21, 0, Math.PI, TAU); c.fill(); dot(c, x - 8, -h - 9, 4, '#ffffffcc'); }
  return _dec[key] = k === 'statue' ? s : volume(s, .8);
}
const DECSET = [['koralle', 'rohr', 'hirn', 'stein', 'gras'], ['pilz', 'stein', 'kristall', 'rohr', 'pilz'], ['kristall', 'stein', 'kristall', 'gras', 'hirn']];

// --- Gebäude. Bild 300x340, Mittelpunkt der Grundfläche bei (150,270) ---
function building(t, l) {
  const key = 'B' + t + l; if (_dec[key]) return _dec[key]; const s = mk(600, 680), c = s.getContext('2d'); c.scale(2, 2); c.translate(150, 270); c.lineJoin = c.lineCap = 'round'; const ln = '#123a5a', q = 1 + l * .035, G = ['#ffffff', '#ffffff', '#ffe27a', '#ffd23f'][Math.min(3, l / 2 | 0)]; c.scale(q * .92, q * .92);
  const cyl = (x, y, w, h, col) => { const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, lite(col, .35)); g.addColorStop(.45, col); g.addColorStop(1, dark(col, .32)); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w, w * .45, 0, 0, Math.PI); c.lineTo(x - w, y - h); c.ellipse(x, y - h, w, w * .45, 0, Math.PI, TAU, true); c.lineTo(x + w, y); c.fill(); dot(c, x, y - h, w, lite(col, .5), w * .45); };
  const dome = (x, y, w, h, col) => { const g = c.createRadialGradient(x - w * .4, y - h * .7, 2, x, y - h * .2, w * 1.3); g.addColorStop(0, lite(col, .7)); g.addColorStop(.5, col); g.addColorStop(1, dark(col, .35)); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w, w * .45, 0, 0, Math.PI); c.bezierCurveTo(x - w, y - h * .9, x - w * .3, y - h, x, y - h); c.bezierCurveTo(x + w * .3, y - h, x + w, y - h * .9, x + w, y); c.fill(); };
  const cone = (x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, w, w * .45, 0, 0, Math.PI); c.lineTo(x, y - h); c.fill(); c.fillStyle = '#0a183033'; c.beginPath(); c.ellipse(x, y, w, w * .45, 0, 0, Math.PI / 2); c.lineTo(x, y - h); c.lineTo(x + w, y); c.fill(); dot(c, x, y - h, 6, G); };
  const door = (x, y, w, h) => { c.fillStyle = ln; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - h * .6); c.quadraticCurveTo(x, y - h * 1.4, x + w, y - h * .6); c.lineTo(x + w, y); c.fill(); }, win = (x, y, r = 7) => { dot(c, x, y, r + 3, ln); dot(c, x, y, r, '#ffe98a'); };
  dot(c, 0, 6, t === 'palast' ? 128 : 92, '#0a3a5a40', t === 'palast' ? 60 : 42);
  if (t === 'palast') {
    const P = ['#ff9a8b', '#ff8f9f', '#ff7fb0', '#e07ae0', '#a88bff', '#7fa6ff', '#5fd0e8', '#ffc94a'][l - 1] || '#ff9a8b';
    if (l > 2) for (const x of [-96, 96]) { cyl(x, 6, 22, 70 + l * 6, P); cone(x, -60 - l * 6, 28, 46, '#2b7fd0'); win(x, -30); }
    for (const x of [-62, 62]) { cyl(x, 20, 25, 96 + l * 6, lite(P, .25)); cone(x, -74 - l * 6, 32, 54, '#1f6fc4'); win(x, -44); }
    cyl(0, 36, 60, 76, P); dome(0, -34, 58, 56 + l * 4, '#37c3d8'); cyl(0, -82 - l * 4, 15, 28, lite(P, .3)); cone(0, -108 - l * 4, 21, 36, '#1f6fc4'); door(0, 62, 20, 42); win(-34, 8, 8); win(34, 8, 8); if (l > 4) for (const x of [-30, 0, 30]) dot(c, x, -46, 6, G);
  }
  if (t === 'farm') { c.fillStyle = '#e7c98a'; c.beginPath(); c.ellipse(0, 0, 84, 38, 0, 0, TAU); c.fill(); for (const [x, y] of [[-44, 2], [40, 6], [0, -16], [-4, 22]].slice(0, 1 + Math.min(3, l))) { dome(x, y, 27, 15, '#d96a9c'); dot(c, x, y - 8, 10, '#fff'); dot(c, x - 3, y - 11, 4, '#ffe6f4'); c.fillStyle = '#ff9fc4'; c.beginPath(); c.moveTo(x - 27, y - 8); for (let i = 0; i <= 6; i++) c.quadraticCurveTo(x - 27 + i * 9 - 4, y - 42 + Math.abs(i - 3) * 6, x - 27 + i * 9, y - 36 + Math.abs(i - 3) * 6); c.lineTo(x + 27, y - 8); c.quadraticCurveTo(x, y - 24, x - 27, y - 8); c.fill(); } }
  if (t === 'nest') { cyl(0, 18, 50, 24, '#7a4bff'); cyl(0, 0, 13, 74, '#b79bff'); c.strokeStyle = '#ffd23f'; c.lineWidth = 9; c.beginPath(); c.ellipse(0, -96, 50, 50, 0, 0, TAU); c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#ffffffaa'; for (let i = 0; i < 8; i++) { const a = i * TAU / 8, b = a + TAU * .38; c.beginPath(); c.moveTo(Math.cos(a) * 46, -96 + Math.sin(a) * 46); c.lineTo(Math.cos(b) * 46, -96 + Math.sin(b) * 46); c.stroke(); } starAt(c, 0, -96, 24, WORLDS[0].ec); }
  if (t === 'lager') { cyl(0, 20, 66, 46, '#b07440'); c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(0, -28, 58, 30, 0, Math.PI, TAU); c.fill(); for (const [x, y] of [[-28, -40], [8, -50], [34, -38], [-4, -34]]) { dot(c, x, y, 13, '#e89a00', 8); dot(c, x, y - 2, 11, '#ffe26a', 6); } for (const x of [-42, 0, 42]) { c.fillStyle = '#f2c84b'; c.fillRect(x - 6, -20 + (x ? 0 : 6), 12, 62); } dot(c, 0, 22, 13, ln); dot(c, 0, 22, 6, '#ffd23f'); }
  if (t === 'schule') { cyl(0, 20, 58, 60, '#58b8f0'); cone(0, -38, 72, 62, '#ff7a45'); door(0, 46, 15, 34); win(-34, 10); win(34, 10); cyl(0, -84, 9, 18, '#fff'); dot(c, 0, -106, 13, '#ffd23f'); }
  if (t === 'brunnen') { cyl(0, 20, 64, 26, '#8fa9d8'); dot(c, 0, -6, 54, '#37d8f0', 23); cyl(0, 2, 11, 44, '#b6c8ec'); dot(c, 0, -44, 32, '#8fa9d8', 13); dot(c, 0, -46, 26, '#8ff3ff', 9); starAt(c, 0, -80, 25, ['#ffffff', '#ff6ad5']); }
  if (t === 'werk') { cyl(0, 20, 52, 66, '#3fb8a8'); dome(0, -44, 50, 30, '#26897f'); c.save(); c.translate(0, -18); dot(c, 0, 0, 40, ln); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); blob(c, [0, 0, 20, -16, 8, -36, -12, -28, 0, 0], '#ffe27a'); } dot(c, 0, 0, 8, '#fff'); c.restore(); }
  if (t === 'markt') { cyl(0, 22, 62, 40, '#f5e3bd'); door(0, 48, 20, 32); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#fff' : '#f0484f'; c.beginPath(); c.moveTo(-44 + i * 12.6, -56); c.lineTo(-31 + i * 12.6, -56); c.lineTo(-62 + (i + 1) * 20, -14); c.arc(-72 + (i + 1) * 20, -14, 10, 0, Math.PI); c.fill(); } cyl(40, -54, 4, 42, '#a86a35'); blob(c, [44, -98, 66, -96, 78, -84, 62, -76, 44, -74], '#ffd23f'); }
  return _dec[key] = volume(s, .7);
}
function site(c, x, y, w) { c.save(); c.translate(x, y); c.scale(w / 100, w / 100); dot(c, 0, 0, 40, '#c9975a', 19); c.strokeStyle = '#8a5a2b'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (const q of [-32, 0, 32]) { c.moveTo(q, 8); c.lineTo(q, -46); } c.moveTo(-36, -18); c.lineTo(36, -18); c.moveTo(-36, -42); c.lineTo(36, -42); c.moveTo(-32, 0); c.lineTo(0, -40); c.stroke(); c.restore(); }
function starAt(c, x, y, r, col, rot = 0) {                // runder fünfzackiger Stern
  c.save(); c.translate(x, y); c.rotate(rot); const g = c.createRadialGradient(-r * .2, -r * .3, r * .05, 0, 0, r * 1.15); g.addColorStop(0, '#fff'); g.addColorStop(.45, col[0]); g.addColorStop(1, col[1]); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .52 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.lineJoin = 'round'; c.strokeStyle = col[1]; c.lineWidth = r * .34; c.stroke(); c.fillStyle = g; c.strokeStyle = g; c.lineWidth = r * .18; c.stroke(); c.fill(); c.restore();
}
function chestAt(c, x, y, r, open) { c.save(); c.translate(x, y); c.scale(r / 50, r / 50); c.lineWidth = 5; c.strokeStyle = '#4a2810'; c.fillStyle = '#b06a2c'; c.beginPath(); c.roundRect(-46, -10, 92, 46, 6); c.fill(); c.stroke(); c.fillStyle = open ? '#ffe680' : '#c97e38'; c.beginPath(); c.moveTo(-46, -12); c.quadraticCurveTo(-44, -46, 0, -46); c.quadraticCurveTo(44, -46, 46, -12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffd23f'; c.fillRect(-34, -38, 9, 74); c.fillRect(25, -38, 9, 74); c.fillRect(-10, -18, 20, 20); dot(c, 0, -8, 4, '#4a2810'); c.restore(); }
