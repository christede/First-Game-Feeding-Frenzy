// Der Tauchgang: Regeln, Computerfische, Anzeige der Meereswelt.
const WW = 5600, WH = 3100, FLOOR = WH - 130, RUSH = 180, RLEN = 25;
const rad = m => 17 * (m / 100) ** .21, EAT = 1.12;
const rushLeft = () => { const t = Date.now() / 1e3 % RUSH; return t < RLEN ? [true, RLEN - t] : [false, RUSH - t]; };
const viewOf = m => 1.35 * (560 + rad(m) * 9.5);               // ungefähre Sichtweite eines Fisches
// Wachstum: grosse Fische legen relativ langsamer zu, sonst wächst es ins Unendliche.
const foodGain = (m, grow) => 1.7 * (m / 100) ** .7 * grow ** .6, fishGain = (m, grow, prey) => Math.min(prey * .3, 20 * (m / 100) ** .8 * grow ** .4);
const R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
class World {
  constructor(w, net, fx) {
    Object.assign(this, { w, net, fx, t: 0, bots: new Map, others: new Map, gone: new Map, kills: [], food: [], eggs: [], parts: [], chest: null, chestT: 25, sendT: 0, seq: 0, hosting: false, deaths: [0, 0, 0], start: 0 });
    for (let i = 0; i < 210; i++) this.food.push(this.newFood({})); for (let i = 0; i < 6; i++) this.addEgg();
    const r = rng(w * 77 + 5); this.dec = []; for (let x = -100; x < WW + 100; x += 70 + r() * 110) this.dec.push({ k: DECSET[w][r() * 5 | 0], x, s: .7 + r() * 1.5, y: FLOOR + r() * 90, n: 1 + (r() * 6 | 0) }); this.dec.sort((a, b) => a.y - b.y);
    this.back = []; for (let x = 0; x < WW; x += 120 + r() * 160) this.back.push({ x, s: 1.6 + r() * 2.4, k: r() < .6 ? 'stein' : DECSET[w][0], n: 1 + (r() * 5 | 0) });
    this.isles = []; for (let i = 0; i < 34; i++) this.isles.push({ x: r() * WW, y: 250 + r() * (FLOOR - 500), s: .8 + r() * 1.9, n: i, p: .55 + r() * .25, k: DECSET[w][r() * 5 | 0] }); this.isles.sort((a, b) => a.p - b.p);
    this.cam = { x: WW / 2, y: WH / 2, z: 1 }; this.spawn();
  }
  newFood(f) { const c = this.cam, w = (this.vw || 1400) * 1.1, h = (this.vh || 1e3) * 1.1; f.x = c ? R(Math.max(20, c.x - w), Math.min(WW - 20, c.x + w)) : R(20, WW); f.y = c ? R(Math.max(30, c.y - h), Math.min(FLOOR, c.y + h)) : R(40, FLOOR); f.c = Math.random() * 3 | 0; f.a = R(0, 6); f.v = R(4, 16); return f; }
  addEgg(x = R(150, WW - 150), y = R(150, FLOOR - 100)) { this.eggs.push({ x, y, a: R(0, 6) }); }
  spawn(boost = 0) {
    const id = S.sel[0], v = S.sel[1];
    this.me = { id, v, x: R(WW * .2, WW * .8), y: R(WH * .2, WH * .7), vx: 0, vy: 0, m: Math.max(startMass(), boost), e: 100, shield: 5, face: 1, rot: 0, ph: 0, dead: false, grow: growth(), spd: speed() };
    this.run = { coins: 0, eggs: 0, food: 0, fish: 0, top: this.me.m, from: this.me.m, xp: 0, t: 0, chest: 0 }; this.cam.x = this.me.x; this.cam.y = this.me.y;
  }
  // --- Computerfische ---
  addBot() {
    const ref = [this.me, ...this.others.values()].filter(p => p.m > 0); const near = ref[Math.random() * ref.length | 0] || this.me, q = near.m || 100;
    const m = Math.max(45, q * Math.exp(R(-1.6, 1.15))), pool = LIVE.filter(f => f.r <= Math.min(5, 1 + Math.log10(m / 60) * 1.3 + this.w)), f = pool[Math.random() ** .7 * pool.length | 0];
    let x, y, n = 0; do { const a = R(0, TAU), D = viewOf(q) * R(.62, 1.5); x = clamp(near.x + Math.cos(a) * D, 50, WW - 50); y = clamp(near.y + Math.sin(a) * D * .7, 60, FLOOR - 40); } while (n++ < 12 && ref.some(p => Math.hypot(p.x - x, p.y - y) < viewOf(p.m) * .55));
    this.bots.set(1 + Math.random() * 2e9 | 0, { id: f.id, v: Math.random() < .03 ? 1 : 0, x, y, vx: 0, vy: 0, m, hunt: Math.random() < .5, tx: x, ty: y, think: 0, ph: R(0, 6), face: 1, rot: 0, nm: BOTN[Math.random() * BOTN.length | 0] });
  }
  botThink(b, all) {
    b.think = R(.25, .6); const r = rad(b.m); let flee, prey, fd = 260 + r * 3, pd = 330 + r * 2;
    for (const o of all) { if (o === b || !o.m || o.shield > 0) continue; const d = Math.hypot(o.x - b.x, o.y - b.y); if (o.m > b.m * EAT && d - rad(o.m) < fd) { fd = d; flee = o; } else if (b.hunt && b.m > o.m * EAT && d < pd) { pd = d; prey = o; } }
    b.rush = 0; if (flee) { const d = Math.hypot(b.x - flee.x, b.y - flee.y) || 1; b.tx = b.x + (b.x - flee.x) / d * 500; b.ty = b.y + (b.y - flee.y) / d * 400; b.rush = 1; if (b.tx < 80 || b.tx > WW - 80) b.ty = b.y + (b.y > WH / 2 ? -600 : 600); }
    else if (prey && Math.random() < .85) { b.tx = prey.x + prey.vx * .3; b.ty = prey.y + prey.vy * .3; b.rush = 1; }
    else if (Math.hypot(b.tx - b.x, b.ty - b.y) < 90 || Math.random() < .06) { b.tx = clamp(b.x + R(-900, 900), 90, WW - 90); b.ty = clamp(b.y + R(-500, 500), 90, FLOOR - 60); }
  }
  host(dt) {
    const near = [this.me, ...this.others.values(), ...this.bots.values()]; while (this.bots.size < 26) this.addBot();
    for (const [k, b] of this.bots) {
      if ((b.think -= dt) < 0) this.botThink(b, near);
      const d = Math.hypot(b.tx - b.x, b.ty - b.y) || 1, sp = (105 + rad(b.m) * 1.25) * FISH[FID[b.id]].s * (b.rush ? 1.22 : .7); b.vx += ((b.tx - b.x) / d * sp - b.vx) * dt * 3; b.vy += ((b.ty - b.y) / d * sp - b.vy) * dt * 3; this.move(b, dt); b.m *= 1 + dt * .002;
      const ps = [this.me, ...this.others.values()]; if (ps.every(p => Math.hypot(b.x - p.x, b.y - p.y) > viewOf(p.m || 100) * 1.7 || (b.m > p.m * 6 + 400 || b.m < p.m * .04) && Math.hypot(b.x - p.x, b.y - p.y) > viewOf(p.m || 100) * .8)) { this.bots.delete(k); continue; }
      for (const [j, o] of this.bots) if (j !== k && b.m > o.m * EAT && this.touch(b, o)) { this.bots.delete(j); b.m += o.m * .2; }
    }
  }
  move(f, dt) { f.x = clamp(f.x + f.vx * dt, 20, WW - 20); f.y = clamp(f.y + f.vy * dt, 20, FLOOR); const s = Math.hypot(f.vx, f.vy); if (Math.abs(f.vx) > 12) f.face = f.vx < 0 ? -1 : 1; const a = s > 8 ? Math.atan2(f.vy, Math.abs(f.vx) + 20) * .75 : 0; f.rot += (a - f.rot) * Math.min(1, dt * 8); f.ph += dt * (5 + s * .035); }
  touch(A, b) { const r = rad(A.m), x = A.x + A.face * r * .45, y = A.y; return Math.hypot(b.x - x, b.y - y) < r * .62 + rad(b.m) * .35; }
  // --- Netz ---
  sync(dt) {
    const L = 1 - Math.exp(-dt * 9), T = performance.now(), seen = new Set; let hostId = this.net.id, hostP = null;
    for (const { id, p } of this.net.peers()) {              // alles hier kommt von fremden Geräten: streng prüfen
      if (!p || typeof p !== 'object') continue; let o = this.others.get(id); if (!o) this.others.set(id, o = { x: n0(p.x), y: n0(p.y), face: 1, rot: 0, ph: 0, c: -1, at: 0, vx: 0, vy: 0, dn: p.d?.[0] });
      if (p.c !== o.c) {
        o.c = p.c; o.at = T; o.nx = n0(p.x, 0, WW); o.ny = n0(p.y, 0, WH); o.vx = clamp(+p.vx || 0, -2e3, 2e3); o.vy = clamp(+p.vy || 0, -2e3, 2e3); o.m = n0(p.m, 0, 1e13); o.id = FISH[n0(p.f) | 0]?.id || 'clown'; o.v = n0(p.v, 0, 3) | 0; o.shield = p.s ? 1 : 0; o.hat = Object.hasOwn(HATS, p.h) ? p.h : ''; o.trail = Object.hasOwn(TRAILS, p.tr) ? p.tr : ''; o.nm = nameOf(p.n); o.st = n0(p.st, 0, 5) | 0;
        if (Array.isArray(p.k)) for (const k of p.k.slice(0, 12)) { this.bots.delete(k); this.gone.set(k, T); }
        if (Array.isArray(p.d)) { if (p.d[0] !== o.dn && p.d[1] === this.net.id) this.ate({ m: Math.min(n0(p.d[2]), this.me.m), x: o.x, y: o.y, nm: o.nm }); o.dn = p.d[0]; }
      }
      if (T - o.at > 5000) { this.others.delete(id); continue; } seen.add(id);
      if (id < hostId) { hostId = id; hostP = p; }
      const age = Math.min(.3, (T - o.at) / 1e3), X = o.nx + o.vx * age, Y = o.ny + o.vy * age; if (Math.hypot(X - o.x, Y - o.y) > 700) { o.x = X; o.y = Y; } const ox = o.x, oy = o.y; o.x += (X - o.x) * L; o.y += (Y - o.y) * L; this.pose(o, dt);
    }
    for (const id of this.others.keys()) if (!seen.has(id)) this.others.delete(id);
    for (const [k, t] of this.gone) if (T - t > 4000) this.gone.delete(k);
    this.hosting = hostId === this.net.id;
    if (!this.hosting && hostP && Array.isArray(hostP.b)) {
      if (hostP.c !== this.hc) { this.hc = hostP.c; const live = new Set; for (const q of hostP.b.slice(0, 40)) { if (!Array.isArray(q) || this.gone.has(q[0])) continue; const k = q[0]; live.add(k); let b = this.bots.get(k); if (!b) this.bots.set(k, b = { x: n0(q[3]), y: n0(q[4]), face: 1, rot: 0, ph: 0, hunt: k % 2 === 0, tx: n0(q[3]), ty: n0(q[4]), think: 0, nm: BOTN[k % BOTN.length] || 'Blubb' }); b.id = FISH[n0(q[1]) | 0]?.id || 'clown'; b.v = n0(q[2], 0, 3) | 0; b.nx = n0(q[3], 0, WW); b.ny = n0(q[4], 0, WH); b.vx = clamp(+q[5] || 0, -2e3, 2e3); b.vy = clamp(+q[6] || 0, -2e3, 2e3); b.m = n0(q[7], 1, 1e13) || 1; b.at = T; } for (const k of this.bots.keys()) if (!live.has(k)) this.bots.delete(k); }
      for (const b of this.bots.values()) { if (b.nx === undefined) continue; const age = Math.min(.3, (T - b.at) / 1e3); b.x += (b.nx + b.vx * age - b.x) * L; b.y += (b.ny + b.vy * age - b.y) * L; this.pose(b, dt); }
    }
    if ((this.sendT -= dt) > 0 || this.net.kind === 'off') return; this.sendT = .08; const m = this.me, r = Math.round;
    this.net.send({ c: ++this.seq, x: r(m.x), y: r(m.y), vx: r(m.vx), vy: r(m.vy), m: m.dead ? 0 : r(m.m), f: FID[m.id], v: m.v, s: m.shield > 0 ? 1 : 0, h: S.hat, tr: S.trail, st: S.fish[m.id].s, n: S.name, d: this.deaths, k: this.kills.slice(-10), b: this.hosting ? [...this.bots].map(([k, b]) => [k, FID[b.id], b.v, r(b.x), r(b.y), r(b.vx), r(b.vy), r(b.m)]) : 0 });
  }
  pose(o, dt) { const s = Math.hypot(o.vx, o.vy); if (Math.abs(o.vx) > 12) o.face = o.vx < 0 ? -1 : 1; o.rot += ((s > 8 ? Math.atan2(o.vy, Math.abs(o.vx) + 20) * .75 : 0) - o.rot) * Math.min(1, dt * 8); o.ph += dt * (5 + s * .035); }
  // --- Spielerregeln ---
  ate(o) { const g = fishGain(this.me.m, this.me.grow, o.m), c = coinMul(this.w) * (4 + Math.min(10, Math.log2(Math.max(2, o.m / 50)))); this.me.m += g; this.run.fish++; this.run.coins += c; this.run.xp += 6; this.me.e = Math.min(100, this.me.e + 18); this.fx.pop(`+${num(Math.max(1, g))}`, o.x, o.y); this.fx.snd('eat'); for (let i = 0; i < 12; i++) this.bubble(o.x + R(-20, 20), o.y + R(-20, 20), 1); }
  bubble(x, y, burst, col) { if (this.parts.length < 160) this.parts.push({ x, y, vx: burst ? R(-90, 90) : R(-8, 8), vy: burst ? R(-120, 40) : R(-60, -25), r: R(2, 6) * (1 + rad(this.me.m) / 60), l: 1, col }); }
  step(dt, inp) {
    this.t += dt; const m = this.me, run = this.run, [rush] = rushLeft(); this.sync(dt); if (this.hosting) this.host(dt);
    if (rush !== this.rush) { this.rush = rush; if (rush && this.t > 2) { this.fx.banner('Fressrausch!'); this.fx.snd('rush'); } }
    if (!m.dead) {
      run.t += dt; m.shield = Math.max(0, m.shield - dt); const r = rad(m.m), wantB = inp.boost && m.e > 0 && !m.tired; m.boost = wantB && Math.hypot(inp.x, inp.y) > .1;
      if (m.boost) { m.e -= dt * 42 / (1 + .1 * lvlOf('werk')); if (m.e <= 0) { m.e = 0; m.tired = true; } } else { m.e = Math.min(100, m.e + dt * 13); if (m.e > 22 || !inp.boost) m.tired = false; }
      const sp = (165 + r * 1.9) * m.spd * (m.boost ? 1.85 : 1); m.vx += (inp.x * sp - m.vx) * Math.min(1, dt * 6); m.vy += (inp.y * sp - m.vy) * Math.min(1, dt * 6); this.move(m, dt); m.bite = Math.max(0, (m.bite || 0) - dt * 4);
      const pg = potion('grow'), fr = r * .75 + 12 + r * .1; let got = 0;
      for (const f of this.food) { const dx = m.x + m.face * r * .3 - f.x, dy = m.y - f.y, d = Math.hypot(dx, dy); if (d < fr) { got++; this.newFood(f); if (rush && Math.random() < .5) { f.x = clamp(m.x + R(-700, 700) / this.cam.z ** .5, 20, WW - 20); f.y = clamp(m.y + R(-450, 450) / this.cam.z ** .5, 40, FLOOR); } } else if (d < fr * 1.9) { f.x += dx / d * dt * 200; f.y += dy / d * dt * 200; } }
      if (got) { const g = got * foodGain(m.m, m.grow) * pg * (rush ? 3 : 1); m.m += g; run.food += got; run.coins += got * .55 * coinMul(this.w) * (rush ? 2 : 1); run.xp += got * .6; m.bite = 1; if (Math.random() < .3) { this.fx.pop(`+${num(Math.max(1, g))}`, m.x, m.y - r); this.fx.snd('food'); } }
      for (let i = this.eggs.length; i--;) { const e = this.eggs[i]; if (Math.hypot(e.x - m.x, e.y - m.y) < r + 34) { this.eggs.splice(i, 1); run.eggs++; run.xp += 4; this.fx.pop('+1 Ei', e.x, e.y, '#ffe14a'); this.fx.snd('egg'); } }
      if ((this.eggT = (this.eggT ?? 6) - dt * (rush ? 3 : 1)) < 0 && this.eggs.length < 9) { this.eggT = 9; const a = R(0, 6), D = R(700, 1500); this.addEgg(clamp(m.x + Math.cos(a) * D, 100, WW - 100), clamp(m.y + Math.sin(a) * D * .6, 100, FLOOR - 60)); }
      if (this.chest) { if (Math.hypot(this.chest.x - m.x, this.chest.y - m.y) < r + 60) { const c = Math.round(R(40, 80) * coinMul(this.w)); run.coins += c; run.eggs += 2; run.chest++; this.fx.pop(`+${num(c)} Muscheln, +2 Eier`, this.chest.x, this.chest.y - 40, '#ffe14a'); this.fx.snd('chest'); this.chest = null; this.chestT = 75; } } else if ((this.chestT -= dt) < 0) { this.chest = { x: clamp(m.x + R(900, 1800) * (Math.random() < .5 ? -1 : 1), 150, WW - 150), y: FLOOR - 30 }; this.fx.banner('Eine Schatztruhe ist gesunken', 1); }
      for (const [k, b] of this.bots) { if (this.gone.has(k)) continue; if (m.m > b.m * EAT && this.touch(m, b)) { this.bots.delete(k); this.gone.set(k, performance.now()); this.kills.push(k); m.bite = 1; this.ate(b); } else if (!m.shield && b.m > m.m * EAT && this.touch(b, m)) return this.die(b.nm + ' (' + FISH[FID[b.id]].n + ')', '', b.m); }
      for (const [id, o] of this.others) if (!m.shield && !o.shield && o.m > m.m * EAT && this.touch(o, m)) return this.die(o.nm, id, o.m);
      run.top = Math.max(run.top, m.m);
      if (m.boost && Math.random() < .5) this.bubble(m.x - m.face * r, m.y + R(-r, r) * .3);
      if (S.trail && Math.random() < .35 && Math.hypot(m.vx, m.vy) > 40) this.bubble(m.x - m.face * r, m.y + R(-r, r) * .4, 0, S.trail === 'sterne' ? 'star' : S.trail === 'regen' ? `hsl(${this.t * 200 % 360} 95% 65%)` : '');
    }
    for (const o of this.others.values()) if (o.trail && o.m && Math.random() < .2) this.bubble(o.x - o.face * rad(o.m), o.y, 0, o.trail === 'sterne' ? 'star' : o.trail === 'regen' ? `hsl(${this.t * 200 % 360} 95% 65%)` : '');
    for (const f of this.food) { f.y += f.v * dt; f.a += dt; if (f.y > FLOOR + 20 || Math.abs(f.x - this.cam.x) > (this.vw || 1400) * 1.15 || Math.abs(f.y - this.cam.y) > (this.vh || 1e3) * 1.15) this.newFood(f); }
    for (let i = this.parts.length; i--;) { const p = this.parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.l -= dt * .9; if (p.l <= 0) this.parts.splice(i, 1); }
  }
  die(by, id, mass) { const m = this.me; m.dead = true; this.deaths = [this.deaths[0] + 1, id, Math.round(m.m)]; for (let i = 0; i < 24; i++) this.bubble(m.x, m.y, 1); this.fx.snd('die'); this.fx.dead(by, mass); }
  // --- Anzeige ---
  draw(c, W, H, dpr) {
    const m = this.me, cam = this.cam, r = rad(m.m), base = 1.1 * Math.sqrt(W * H), z = base / (560 + r * 9.5), k = .1; cam.z += (z - cam.z) * .05; const Z = cam.z, vw = W / Z, vh = H / Z; this.vw = vw; this.vh = vh;
    cam.x += (m.x - cam.x) * k; cam.y += (m.y - cam.y) * k; const X = vw > WW ? WW / 2 : clamp(cam.x, vw / 2, WW - vw / 2), Y = vh > WH ? WH / 2 : clamp(cam.y, vh / 2, WH - vh / 2), wl = WORLDS[this.w]; const x0 = X - vw / 2, y0 = Y - vh / 2, on = (x, y, q) => x > x0 - q && x < x0 + vw + q && y > y0 - q && y < y0 + vh + q;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const g = c.createLinearGradient(0, -y0 * Z, 0, (WH - y0) * Z); g.addColorStop(0, wl.sky[0]); g.addColorStop(.45, wl.sky[1]); g.addColorStop(1, wl.sky[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = this.w === 1 ? .05 : .13; c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const x = ((i * 300 - X * .12 * Z + Math.sin(this.t * .2 + i) * 40) % (W + 500) + W + 500) % (W + 500) - 200, d = -y0 * Z * .3; c.beginPath(); c.moveTo(x, d - 50); c.lineTo(x + 70, d - 50); c.lineTo(x - 90, H); c.lineTo(x - 290, H); c.fill(); } c.restore();
    c.scale(Z, Z); c.translate(-x0, -y0);
    c.globalAlpha = .3; for (const d of this.back) { const x = d.x + (X - WW / 2) * .35, s = 200 * d.s; if (on(x, FLOOR, s)) c.drawImage(deco(d.k, d.n), x - s / 2, FLOOR + 60 - s * .95, s, s); } c.globalAlpha = 1;
    for (const d of this.isles) { const s = 200 * d.s, x = X + (d.x - X) * d.p, y = Y + (d.y - Y) * d.p; if (!on(x, y, s * 1.5)) continue; c.globalAlpha = .3 + (d.p - .55) * .9; c.save(); c.translate(x, y); const q = deco('stein', d.n % 6); c.drawImage(deco(d.k, d.n % 6 + 1), -s * .35, -s * .655, s * .7, s * .7); c.scale(1, -1); c.drawImage(q, -s * .7, -s * .86, s * 1.4, s * .9); c.restore(); } c.globalAlpha = 1;
    c.fillStyle = wl.sand; c.beginPath(); c.moveTo(x0 - 9, WH + 2e3); for (let x = x0 - 9; x <= x0 + vw + 60; x += 50) c.lineTo(x, FLOOR + 20 + Math.sin(x * .004) * 22); c.lineTo(x0 + vw + 60, WH + 2e3); c.fill();
    c.fillStyle = '#0a183018'; for (let x = Math.floor(x0 / 90) * 90; x < x0 + vw; x += 90) { c.beginPath(); c.ellipse(x + 20, FLOOR + 75 + x % 7 * 8, 26, 5, 0, 0, TAU); c.fill(); }
    for (const d of this.dec) { const s = 200 * d.s; if (on(d.x, d.y, s)) { const sw = d.k === 'gras' ? Math.sin(this.t * 1.1 + d.x) * .06 : 0; c.save(); c.translate(d.x, d.y); c.transform(1, 0, sw, 1, 0, 0); c.drawImage(deco(d.k, d.n), -s / 2, -s * .95, s, s); c.restore(); } }
    const fs = (5.5 + r * .1) * (this.rush ? 1.35 : 1); for (const f of this.food) if (on(f.x, f.y, 30)) { c.fillStyle = this.rush ? '#ffe14a' : wl.food[f.c]; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(f.x + Math.cos(f.a + i * TAU / 6) * fs, f.y + Math.sin(f.a + i * TAU / 6) * fs); c.fill(); c.fillStyle = '#ffffff66'; c.beginPath(); c.arc(f.x - fs * .25, f.y - fs * .3, fs * .3, 0, TAU); c.fill(); }
    const es = 26 + r * .22; for (const e of this.eggs) if (on(e.x, e.y, 90)) { c.globalAlpha = .28; dot(c, e.x, e.y, es * 1.7 + Math.sin(this.t * 3) * 3, '#fff6b0'); c.globalAlpha = 1; eggAt(c, e.x, e.y + Math.sin(this.t * 2 + e.a) * 6, es, wl.ec, Math.sin(this.t * 1.6 + e.a) * .14); }
    if (this.chest) chestAt(c, this.chest.x, this.chest.y, 50 + r * .25);
    for (const p of this.parts) { c.globalAlpha = clamp(p.l, 0, 1); if (p.col === 'star') star(c, p.x, p.y, p.r * 2, '#ffe96a'); else if (p.col) dot(c, p.x, p.y, p.r * 1.5, p.col); else { c.strokeStyle = '#ffffffcc'; c.lineWidth = Math.max(1, p.r * .25); c.fillStyle = '#ffffff33'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); c.stroke(); } } c.globalAlpha = 1;
    const all = [...this.bots.values(), ...this.others.values()]; if (!m.dead) all.push(m); all.sort((a, b) => a.m - b.m); const fontZ = 1 / Z;
    for (const f of all) {
      if (!f.m) continue; const q = rad(f.m); if (!on(f.x, f.y, q * 1.7)) continue; const mine = f === m;
      if (f.shield > 0) { c.globalAlpha = .35 + Math.sin(this.t * 8) * .1; dot(c, f.x, f.y, q * 1.45, '#9ff4ff'); c.globalAlpha = 1; c.strokeStyle = '#e6feff'; c.lineWidth = 3 * fontZ; c.beginPath(); c.arc(f.x, f.y, q * 1.45, 0, TAU); c.stroke(); }
      paintFish(c, f.id, f.v, f.x, f.y, q * (mine ? 1 + (f.bite || 0) * .07 : 1), { t: f.ph, flip: f.face < 0, rot: f.rot * f.face, hat: mine ? S.hat : f.hat });
      const dang = !mine && f.m > m.m * EAT, prey = !mine && m.m > f.m * EAT, name = mine ? nameOf(S.name) : f.nm, y = f.y - q * .95 - 8 * fontZ; c.textAlign = 'center'; c.lineJoin = 'round'; const txt = (s, yy, size, col) => { c.font = `600 ${size * fontZ}px Fredoka, sans-serif`; c.lineWidth = 4.5 * fontZ; c.strokeStyle = '#0a2440'; c.strokeText(s, f.x, yy); c.fillStyle = col; c.fillText(s, f.x, yy); };
      if (!m.dead || !mine) { txt(num(f.m), y, mine ? 21 : 16, mine ? '#8fe9ff' : dang ? '#ff8d80' : prey ? '#a8f59a' : '#fff'); if (mine || f.c !== undefined) txt(name, y - (mine ? 22 : 17) * fontZ, 14, '#fff'); }
    }
    // Pfeile zu Truhe und nächstem Ei
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const near = this.eggs.reduce((b, e) => { const d = Math.hypot(e.x - m.x, e.y - m.y); return !b || d < b.d ? { ...e, d } : b; }, null);
    for (const [o, col] of [[near, wl.ec[0]], [this.chest, '#ffb13d']]) { if (!o || m.dead || on(o.x, o.y, -10)) continue; const a = Math.atan2((o.y - y0) * Z - H / 2, (o.x - x0) * Z - W / 2), ex = W / 2 + Math.cos(a) * Math.min(W, H) * .34, ey = H / 2 + Math.sin(a) * Math.min(W, H) * .34; c.save(); c.translate(ex, ey); c.rotate(a); c.fillStyle = col; c.strokeStyle = '#0a2440'; c.lineWidth = 3; c.beginPath(); c.moveTo(15, 0); c.lineTo(-9, -11); c.lineTo(-4, 0); c.lineTo(-9, 11); c.closePath(); c.stroke(); c.fill(); c.restore(); }
    if (this.w === 1) { const q = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .7); q.addColorStop(0, '#03071c00'); q.addColorStop(1, '#03071ccc'); c.fillStyle = q; c.fillRect(0, 0, W, H); }
    this.view = { x0, y0, Z };
  }
  board() { const a = [{ n: nameOf(S.name), m: this.me.dead ? 0 : this.me.m, me: 1 }, ...[...this.others.values()].map(o => ({ n: o.nm, m: o.m || 0, real: 1 })), ...[...this.bots.values()].map(b => ({ n: b.nm, m: b.m }))]; return a.sort((x, y) => y.m - x.m); }
}
