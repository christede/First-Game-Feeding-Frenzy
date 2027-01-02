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
    CityView.draw(this, W, H, DPR, dt); c.translate(W / 2, H / 2); c.scale(this.z, this.z); c.translate(-this.x, -this.y); const P = (x, y) => this.iso(x, y);
    const list = [...S.b].sort((a, b) => a.x + a.y + tiles(a) - (b.x + b.y + tiles(b)));
    for (const b of list) {
      const k = tiles(b), [X, Y] = P(b.x + k / 2, b.y + k / 2); if (DECO[b.t]) continue;
      c.textAlign = 'center'; c.lineJoin = 'round'; const label = (str, yy, size, col = '#fff') => { c.font = `600 ${size}px Fredoka, sans-serif`; c.lineWidth = 5; c.strokeStyle = '#0b3147'; c.strokeText(str, X, yy); c.fillStyle = col; c.fillText(str, X, yy); };
      if (b.at) { const T = BUILD[b.t], tot = timeOf(b.t, b.l + 1) * 1e3, q = clamp(1 - (b.at - now()) / tot, 0, 1); c.fillStyle = '#0b3147'; c.beginPath(); c.roundRect(X - 44, Y - 78, 88, 14, 7); c.fill(); c.fillStyle = '#5be07a'; c.beginPath(); c.roundRect(X - 41, Y - 75, Math.max(8, 82 * q), 8, 4); c.fill(); label(dur((b.at - now()) / 1e3), Y - 86, 17); }
      else if (yieldOf(b) > 0) { const yy = Y - (b.t === 'farm' ? 62 : 108) + Math.sin(t * 2.6 + b.x) * 5; dot(c, X, yy, 21, '#0b3147'); dot(c, X, yy, 18, '#fff'); if (b.t === 'farm') UI.shell(c, X, yy, 12); else starAt(c, X, yy, 11, WORLDS[0].ec); }
      if (b.l && !b.at) { dot(c, X + 30 * k, Y + 8 * k, 12, '#0b3147'); c.font = '600 15px Fredoka, sans-serif'; c.fillStyle = '#fff'; c.fillText(b.l, X + 30 * k, Y + 8 * k + 5); }
    }
  }};
const dur = s => { s = Math.max(0, Math.ceil(s)); const h = s / 3600 | 0, m = s % 3600 / 60 | 0; return h ? `${h} Std ${m} Min` : m ? `${m} Min ${s % 60} s` : `${s} s`; };
