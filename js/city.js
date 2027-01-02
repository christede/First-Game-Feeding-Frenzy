// Deine Unterwasserstadt: schräge Ansicht, verschieben, zoomen, antippen.
const TW = 112, TH = 58;
const City = {
  x: 0, y: 0, z: 1, t: 0, mode: null, sel: null, swim: [],
  iso: (x, y) => [(x - y) * TW / 2, (x + y) * TH / 2],
  fit(W, H) { const G = gridSize(), port = H > W; this.min = Math.min(W / (G * TW + 60), (H - (port ? 330 : 190)) / (G * TH + 190)) * (port ? .95 : 1); if (!this.touched) { this.z = Math.max(this.min, port ? .52 : .3); this.x = 0; this.y = G * TH / 2 - 25; } },
  toTile(px, py, W, H) { const X = (px - W / 2) / this.z + this.x, Y = (py - H / 2) / this.z + this.y; return [Math.floor(X / TW + Y / TH), Math.floor(Y / TH - X / TW)]; },
  tap(px, py, W, H) {
    const [x, y] = this.toTile(px, py, W, H), G = gridSize(), inside = x >= 0 && y >= 0 && x < G && y < G;
    if (this.mode) { const m = this.mode, b = m.b || { t: m.t }; if (!inside || !freeFor(b, x, y)) return UI.toast('Hier ist kein Platz'); if (m.b) { m.b.x = x; m.b.y = y; } else if (DECO[m.t]) { const d = DECO[m.t]; if (S.coins < (d.coins || 0) || S.pearls < (d.pearls || 0)) return UI.toast('Zu wenig Guthaben'); S.coins -= d.coins || 0; S.pearls -= d.pearls || 0; S.b.push({ t: m.t, x, y, l: 1, at: 0, c: 0 }); } else if (!build(m.t, x, y)) return UI.toast(canBuild(m.t)); this.mode = null; snd('build'); UI.changed(); return; }
    // Blase über Farm oder Nest hat Vorrang, dann das Haus (Häuser ragen nach oben)
    const hit = S.b.filter(b => !DECO[b.t] || inside && at(x, y) === b).map(b => { const [sx, sy] = this.screen(b, W, H), s = this.z * (b.t === 'palast' ? 2 : 1); return { b, d: Math.hypot((px - sx) / 1, (py - sy + 32 * s) / 1.15), r: 48 * s }; }).filter(h => h.d < h.r).sort((a, b) => a.d / a.r - b.d / b.r)[0]?.b || (inside && at(x, y));
    if (!hit) { UI.close(); return; }
    if (yieldOf(hit) > 0 && !hit.at) { const g = collect(hit), [sx, sy] = this.screen(hit, W, H); UI.float(`+${num(g)} ${hit.t === 'farm' ? 'Muscheln' : 'Sterne'}`, sx, sy - 70 * this.z); snd('coin'); UI.changed(); return; }
    UI.building(hit);
  },
  screen(b, W, H) { const k = tiles(b) / 2, [X, Y] = this.iso(b.x + k, b.y + k); return [(X - this.x) * this.z + W / 2, (Y - this.y) * this.z + H / 2]; },
  draw(c, W, H, dpr, dt) {
    this.t += dt; const t = this.t, G = gridSize(); this.fit(W, H); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#12a4cc'); g.addColorStop(.4, '#1c55cf'); g.addColorStop(1, '#3d128c'); c.fillStyle = g; c.fillRect(0, 0, W, H); const M = Math.max(W, H); [['#ff2f9e', .1, .75], ['#19f0d0', .85, .2], ['#ff8a3c', .9, .85], ['#8a3cff', .3, .2]].forEach(([k, x, y], i) => shine(c, W * x + Math.sin(t * .2 + i * 2) * 60, H * y + Math.cos(t * .17 + i) * 40, M * .42, k, .42));
    c.save(); c.globalAlpha = .13; c.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const x = W * i / 6 + Math.sin(t * .25 + i * 2) * 30; c.beginPath(); c.moveTo(x, -10); c.lineTo(x + 60, -10); c.lineTo(x - 60, H); c.lineTo(x - 260, H); c.fill(); } c.restore();
    c.save(); c.globalAlpha = .45; for (let i = 0; i < 9; i++) { const s = 190 + i * 53 % 190, x = W * i / 8 - this.x * .12; c.drawImage(deco(i % 3 ? 'stein' : 'koralle', i), x - s / 2, H * .5 - s * .55, s, s); } c.restore();
    c.translate(W / 2, H / 2); c.scale(this.z, this.z); c.translate(-this.x, -this.y);
    const P = (x, y) => this.iso(x, y), quad = (x, y, w, h, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(...P(x, y)); c.lineTo(...P(x + w, y)); c.lineTo(...P(x + w, y + h)); c.lineTo(...P(x, y + h)); c.fill(); };
    // Insel
    const e = .55, L = P(-e, G + e), B = P(G + e, G + e), Q = P(G + e, -e); shine(c, 0, G * TH / 2 + 40, G * TW * .75, '#ff5fd0', .45); c.fillStyle = '#9b35c9'; c.beginPath(); c.moveTo(...L); c.lineTo(...B); c.lineTo(B[0], B[1] + 74); c.lineTo(L[0] + 46, L[1] + 50); c.closePath(); c.fill(); c.fillStyle = '#6a1fa6'; c.beginPath(); c.moveTo(...B); c.lineTo(...Q); c.lineTo(Q[0] - 46, Q[1] + 50); c.lineTo(B[0], B[1] + 74); c.closePath(); c.fill();
    quad(-e, -e, G + 2 * e, G + 2 * e, '#ff7eb9'); quad(-.42, -.42, G + .84, G + .84, '#ffc7a0'); quad(-.2, -.2, G + .4, G + .4, '#1fae98');
    for (let x = 0; x < G; x++) for (let y = 0; y < G; y++) { if ((x + y) % 2) quad(x, y, 1, 1, '#1a9c8a'); if (this.mode) { const ok = freeFor(this.mode.b || { t: this.mode.t }, x, y); quad(x + .06, y + .06, .88, .88, ok ? '#ffe45ccc' : '#ff2f5f66'); } }
    for (let i = 0; i < 12; i++) { const a = i / 12, [X, Y] = i % 2 ? P(-.35, a * G) : P(a * G, -.35), s = 74; c.drawImage(deco(['koralle', 'gras', 'hirn', 'rohr'][i % 4], i), X - s / 2, Y - s * .95, s, s); }
    const list = [...S.b].sort((a, b) => a.x + a.y + tiles(a) - (b.x + b.y + tiles(b)));
    for (const b of list) {
      const k = tiles(b), [X, Y] = P(b.x + k / 2, b.y + k / 2); if (this.sel === b) quad(b.x, b.y, k, k, '#ffffff99');
      if (b.t === 'kristall' || b.t === 'statue') shine(c, X, Y - 40, 90, b.t === 'statue' ? '#ffb01f' : '#4df3ff', .6);
      if (DECO[b.t]) { const s = 92; c.drawImage(deco(b.t, b.x + b.y), X - s / 2, Y + 12 - s * .95, s, s); continue; }
      const s = k === 2 ? 240 : 164; if (b.l) shine(c, X, Y - 24 * k, 78 * k, COL[Object.keys(BUILD).indexOf(b.t) % 5], .42 + Math.sin(t * 1.6 + b.x * 2) * .08); if (b.l) { const pulse = yieldOf(b) > 0 ? 1 + Math.sin(t * 3 + b.x) * .012 : 1; c.drawImage(building(b.t, b.l), X - s / 2, Y - s * .9 * pulse, s, s * 340 / 300 * pulse); } if (b.at) site(c, X, Y, k * 105);
      c.textAlign = 'center'; c.lineJoin = 'round'; const label = (str, yy, size, col = '#fff') => { c.font = `600 ${size}px Fredoka, sans-serif`; c.lineWidth = 5; c.strokeStyle = '#123a5a'; c.strokeText(str, X, yy); c.fillStyle = col; c.fillText(str, X, yy); };
      if (b.at) { const T = BUILD[b.t], tot = timeOf(b.t, b.l + 1) * 1e3, q = clamp(1 - (b.at - now()) / tot, 0, 1); c.fillStyle = '#123a5a'; c.beginPath(); c.roundRect(X - 44, Y - 78, 88, 14, 7); c.fill(); c.fillStyle = '#5be07a'; c.beginPath(); c.roundRect(X - 41, Y - 75, Math.max(8, 82 * q), 8, 4); c.fill(); label(dur((b.at - now()) / 1e3), Y - 86, 17); }
      else if (yieldOf(b) > 0) { const yy = Y - 104 + Math.sin(t * 2.6 + b.x) * 5; dot(c, X, yy, 21, '#123a5a'); dot(c, X, yy, 18, '#fff'); if (b.t === 'farm') UI.shell(c, X, yy, 12); else starAt(c, X, yy, 12, WORLDS[0].ec); }
      if (b.l && !b.at) { dot(c, X + 30 * k, Y + 8 * k, 12, '#123a5a'); c.font = '600 15px Fredoka, sans-serif'; c.fillStyle = '#fff'; c.fillText(b.l, X + 30 * k, Y + 8 * k + 5); }
    }
    // Eigene Fische schwimmen durch die Stadt
    const own = Object.keys(S.fish).filter(id => S.fish[id].n.some(Boolean)).sort((a, b) => FID[b] - FID[a]).slice(0, 9);
    own.forEach((id, i) => { const a = t * (.1 + i * .013) * (i % 2 ? 1 : -1) + i * 1.9, rx = G * TW * (.3 + i % 3 * .11), x = Math.cos(a) * rx, y = G * TH / 2 - 120 - i % 4 * 34 + Math.sin(a * 2) * 46, v = S.fish[id].n.findLastIndex(Boolean); paintFish(c, id, Math.max(0, v), x, y, 21 + FISH[FID[id]].r * 7, { t: t * 6 + i, flip: (i % 2 ? 1 : -1) * Math.sin(a) > 0 }); });
    c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const x = ((i * 373) % 1600) - 800 + Math.sin(t * .5 + i) * 30, y = G * TH - ((t * (14 + i % 5 * 5) + i * 97) % (G * TH + 400)), q = 7 + i % 4 * 5; c.globalAlpha = .55 + Math.sin(t * 2 + i) * .3; c.drawImage(glow(COL[i % 5]), x - q, y - q, q * 2, q * 2); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; if (S.set.fx && !LOW.on) bloom(c, W, H, dpr);
  }};
const dur = s => { s = Math.max(0, Math.ceil(s)); const h = s / 3600 | 0, m = s % 3600 / 60 | 0; return h ? `${h} Std ${m} Min` : m ? `${m} Min ${s % 60} s` : `${s} s`; };
