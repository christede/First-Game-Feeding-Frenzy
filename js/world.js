// Der Tauchgang: Regeln, Computerfische, Anzeige der Meereswelt.
const WW = 5600, WH = 3100, FLOOR = WH - 130, RUSH = 150, RLEN = 22;
const rad = m => 17 * (m / 100) ** .21, EAT = 1.12;
const rushLeft = () => { const t = Date.now() / 1e3 % RUSH; return t < RLEN ? [true, RLEN - t] : [false, RUSH - t]; };
const viewOf = m => 1.35 * (560 + rad(m) * 9.5);               // ungefähre Sichtweite eines Fisches
// Wachstum: grosse Fische legen relativ langsamer zu, sonst wächst es ins Unendliche.
const foodGain = (m, grow) => 1.7 * (m / 100) ** .7 * grow ** .6, fishGain = (m, grow, prey) => Math.min(prey * .3, 20 * (m / 100) ** .8 * grow ** .4);
const R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const COL = ['#ffd23f', '#ff5fa8', '#5dffb0', '#5fd8ff', '#b98bff'];
class World {
  constructor(w, net, fx) {
    Object.assign(this, { w, net, fx, t: 0, bots: new Map, others: new Map, gone: new Map, kills: [], food: [], eggs: [], parts: [], rings: [], shake: 0, stop: 0, danger: 0, chain: 0, chainT: 0, chest: null, chestT: 25, sendT: 0, seq: 0, hosting: false, deaths: [0, 0, 0], start: 0 });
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
    this.me = { id, v, x: R(WW * .2, WW * .8), y: R(WH * .2, WH * .7), vx: 0, vy: 0, m: Math.max(startMass(), boost), e: 100, shield: 5, face: 1, rot: 0, ph: 0, dead: false, nova: 0, power: 0, grow: growth(), spd: speed() };
    this.run = { coins: 0, eggs: 0, food: 0, fish: 0, top: this.me.m, from: this.me.m, xp: 0, t: 0, chest: 0, nova: 0, chain: 0 }; this.chain = 0; this.danger = 0; this.cam.x = this.me.x; this.cam.y = this.me.y;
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
    for (const o of all) { if (o === b || !o.m || o.shield > 0 && !(o.nova > 0)) continue; const d = Math.hypot(o.x - b.x, o.y - b.y); if (o.m * (o.nova > 0 ? 3 : 1) > b.m * EAT && d - rad(o.m) < fd) { fd = d; flee = o; } else if (b.hunt && b.m > o.m * EAT && d < pd) { pd = d; prey = o; } }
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
        o.c = p.c; o.at = T; o.nx = n0(p.x, 0, WW); o.ny = n0(p.y, 0, WH); o.vx = clamp(+p.vx || 0, -2e3, 2e3); o.vy = clamp(+p.vy || 0, -2e3, 2e3); o.m = n0(p.m, 0, 1e13); o.id = FISH[n0(p.f) | 0]?.id || 'clown'; o.v = n0(p.v, 0, 3 + SK.length) | 0; o.nova = p.nv ? 1 : 0; o.shield = p.s ? 1 : 0; o.hat = Object.hasOwn(HATS, p.h) ? p.h : ''; o.trail = Object.hasOwn(TRAILS, p.tr) ? p.tr : ''; o.nm = nameOf(p.n); o.st = n0(p.st, 0, 5) | 0;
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
    this.net.send({ c: ++this.seq, x: r(m.x), y: r(m.y), vx: r(m.vx), vy: r(m.vy), m: m.dead ? 0 : r(m.m), f: FID[m.id], v: look(m.v), s: m.shield > 0 || m.nova > 0 ? 1 : 0, nv: m.nova > 0 ? 1 : 0, h: S.hat, tr: S.trail, st: S.fish[m.id].s, n: S.name, d: this.deaths, k: this.kills.slice(-10), b: this.hosting ? [...this.bots].map(([k, b]) => [k, FID[b.id], b.v, r(b.x), r(b.y), r(b.vx), r(b.vy), r(b.m)]) : 0 });
  }
  pose(o, dt) { const s = Math.hypot(o.vx, o.vy); if (Math.abs(o.vx) > 12) o.face = o.vx < 0 ? -1 : 1; o.rot += ((s > 8 ? Math.atan2(o.vy, Math.abs(o.vx) + 20) * .75 : 0) - o.rot) * Math.min(1, dt * 8); o.ph += dt * (5 + s * .035); }
  // --- Spielerregeln ---
  mult() { return 1 + Math.min(4, this.chain / 35 | 0); }
  link(n) { this.chain += n; this.chainT = 1.7; const a = this.mult(); this.run.chain = Math.max(this.run.chain, a); if (a > (this.lastMult || 1)) this.fx.pop(`Kette ×${a}`, this.me.x, this.me.y - rad(this.me.m) * 1.6, '#ffe45c', 1); this.lastMult = a; }
  ate(o) {
    const m = this.me, g = fishGain(m.m, m.grow, o.m), c = this.mult() * coinMul(this.w) * (4 + Math.min(10, Math.log2(Math.max(2, o.m / 50)))), r = rad(o.m); m.m += g; this.run.fish++; this.run.coins += c; this.run.xp += 6; m.e = Math.min(100, m.e + 18); if (!(m.nova > 0)) m.power = Math.min(100, m.power + 5); this.link(4);
    this.fx.pop(`+${num(Math.max(1, g))}`, o.x, o.y, '#ffe45c', 1); this.fx.snd('eat'); this.shake = Math.max(this.shake, 7); this.stop = .045; this.burst(o.x, o.y, 22, r, FISH[FID[o.id]]?.look.c); this.ring(o.x, o.y, r * 2.6, '#ffffff'); for (let i = 0; i < 6; i++) this.bubble(o.x + R(-r, r), o.y + R(-r, r), 1);
  }
  ring(x, y, r, col) { if (this.rings.length < 14) this.rings.push({ x, y, r, col, l: 1 }); }
  burst(x, y, n, r, col) { for (let i = 0; i < n && this.parts.length < 260; i++) { const a = R(0, TAU), v = R(1, 5) * (r + 25); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R(.1, .26) * r + 3, l: R(.6, 1), col: i % 3 ? COL[i % 5] : col || '#ffffff', gl: 1 }); } }
  bubble(x, y, burst, col) { if (this.parts.length < 260) this.parts.push({ x, y, vx: burst ? R(-90, 90) : R(-8, 8), vy: burst ? R(-120, 40) : R(-60, -25), r: R(2, 6) * (1 + rad(this.me.m) / 60), l: 1, col, gl: !!col }); }
  nova() { const m = this.me; if (m.dead || m.power < 100) return; m.power = 0; m.nova = 6.5; m.e = 100; this.run.nova++; this.shake = 14; this.fx.snd('nova'); this.fx.banner('Nova!'); const r = rad(m.m); for (const q of [4, 7, 11]) this.ring(m.x, m.y, r * q, COL[q % 5]); this.burst(m.x, m.y, 50, r * 1.5); }
  step(dt, inp) {
    if (this.stop > 0) { this.stop -= dt; dt *= .12; } if (this.me.dead) dt *= .45; this.t += dt; const m = this.me, run = this.run, [rush] = rushLeft(); this.sync(dt); if (this.hosting) this.host(dt);
    if (rush !== this.rush) { this.rush = rush; if (rush && this.t > 2) { this.fx.banner('Sternenregen!'); this.fx.snd('rain'); } }
    if (!m.dead) {
      run.t += dt; m.shield = Math.max(0, m.shield - dt); if (m.nova > 0 && (m.nova -= dt) <= 0) { m.nova = 0; m.shield = Math.max(m.shield, 1.5); this.fx.snd('novaEnd'); } if ((this.chainT -= dt) < 0) { this.chain = 0; this.lastMult = 1; } const wasB = m.boost, r = rad(m.m), wantB = inp.boost && m.e > 0 && !m.tired; m.boost = wantB && Math.hypot(inp.x, inp.y) > .1;
      if (m.boost && !wasB) { this.fx.snd('boost'); this.ring(m.x, m.y, r * 2.4, '#5ffcff'); } if (m.boost) { m.e -= (m.nova > 0 ? 0 : 1) * dt * 42 / (1 + .1 * lvlOf('werk')); if (m.e <= 0) { m.e = 0; m.tired = true; } } else { m.e = Math.min(100, m.e + dt * 13); if (m.e > 22 || !inp.boost) m.tired = false; }
      const sp = (165 + r * 1.9) * m.spd * (m.boost ? 1.85 : 1) * (m.nova > 0 ? 1.2 : 1); m.vx += (inp.x * sp - m.vx) * Math.min(1, dt * 6); m.vy += (inp.y * sp - m.vy) * Math.min(1, dt * 6); this.move(m, dt); m.bite = Math.max(0, (m.bite || 0) - dt * 4);
      const pg = potion('grow'), fr = r * .75 + 12 + r * .1; let got = 0;
      for (const f of this.food) { const dx = m.x + m.face * r * .3 - f.x, dy = m.y - f.y, d = Math.hypot(dx, dy); if (d < fr) { got++; if (this.parts.length < 200) this.parts.push({ x: f.x, y: f.y, vx: R(-60, 60), vy: R(-60, 60), r: fr * .16, l: .55, col: WORLDS[this.w].food[f.c], gl: 1 }); this.newFood(f); if (rush && Math.random() < .5) { f.x = clamp(m.x + R(-700, 700) / this.cam.z ** .5, 20, WW - 20); f.y = clamp(m.y + R(-450, 450) / this.cam.z ** .5, 40, FLOOR); } } else if (d < fr * 1.9) { f.x += dx / d * dt * 200; f.y += dy / d * dt * 200; } }
      if (got) { const g = got * foodGain(m.m, m.grow) * pg * (rush ? 3 : 1); m.m += g; run.food += got; if (!(m.nova > 0)) m.power = Math.min(100, m.power + got * .32); this.link(got); run.coins += this.mult() * got * .22 * coinMul(this.w) * (rush ? 2 : 1); run.xp += got * .6; m.bite = 1; if (Math.random() < .3) { this.fx.pop(`+${num(Math.max(1, g))}`, m.x, m.y - r); } if (this.t - (this.foodS || 0) > .06) { this.foodS = this.t; this.fx.snd('food', this.chain); } }
      if (rush && (this.rainT = (this.rainT || 0) - dt) < 0 && this.eggs.length < 14) { this.rainT = 3.6; this.addEgg(clamp(m.x + R(-.45, .45) * (this.vw || 1e3), 100, WW - 100), Math.max(-60, m.y - (this.vh || 800) * .6)); this.eggs.at(-1).fall = R(260, 420); }
      for (let i = this.eggs.length; i--;) { const e = this.eggs[i]; if (e.fall) { e.y += e.fall * dt * (1 + r / 60); if (Math.random() < .5) this.bubble(e.x + R(-9, 9), e.y - 20, 0, COL[this.t * 9 % 5 | 0]); if (e.y > Math.min(FLOOR - 50, m.y + (this.vh || 800) * .25)) e.fall = 0; } if (Math.hypot(e.x - m.x, e.y - m.y) < r + 34) { this.eggs.splice(i, 1); run.eggs++; run.xp += 4; this.fx.pop('+1 Stern', e.x, e.y, '#ffe45c', 1); this.fx.snd('star'); this.burst(e.x, e.y, 18, 34, WORLDS[this.w].ec[0]); this.ring(e.x, e.y, 130, WORLDS[this.w].ec[0]); } }
      if ((this.eggT = (this.eggT ?? 6) - dt * (rush ? 3 : 1)) < 0 && this.eggs.length < 9) { this.eggT = 9; const a = R(0, 6), D = R(700, 1500); this.addEgg(clamp(m.x + Math.cos(a) * D, 100, WW - 100), clamp(m.y + Math.sin(a) * D * .6, 100, FLOOR - 60)); }
      if (this.chest) { if (Math.hypot(this.chest.x - m.x, this.chest.y - m.y) < r + 60) { const c = Math.round(R(40, 80) * coinMul(this.w)); run.coins += c; run.eggs += 2; run.chest++; this.fx.pop(`+${num(c)} Muscheln, +2 Sterne`, this.chest.x, this.chest.y - 40, '#ffe14a'); this.fx.snd('chest'); this.burst(this.chest.x, this.chest.y, 40, 60); this.shake = 9; this.chest = null; this.chestT = 75; } } else if ((this.chestT -= dt) < 0) { this.chest = { x: clamp(m.x + R(900, 1800) * (Math.random() < .5 ? -1 : 1), 150, WW - 150), y: FLOOR - 30 }; this.fx.banner('Eine Schatztruhe ist gesunken', 1); }
      for (const [k, b] of this.bots) { if (this.gone.has(k)) continue; const pw = m.nova > 0 ? 3 : 1; if (m.m * pw > b.m * EAT && this.touch(m, b)) { this.bots.delete(k); this.gone.set(k, performance.now()); this.kills.push(k); m.bite = 1; this.ate(b); } else if (!m.shield && !m.nova && b.m > m.m * EAT && this.touch(b, m)) return this.die(b.nm + ' (' + FISH[FID[b.id]].n + ')', '', b.m); }
      for (const [id, o] of this.others) if (!m.shield && !m.nova && (o.nova ? o.m * 3 > m.m * EAT : !o.shield && o.m > m.m * EAT) && this.touch(o, m)) return this.die(o.nm, id, o.m);
      run.top = Math.max(run.top, m.m);
      let dg = 0; if (!m.shield && !m.nova) for (const o of [...this.bots.values(), ...this.others.values()]) if (o.m > m.m * EAT && !o.shield) { const d = Math.hypot(o.x - m.x, o.y - m.y) - rad(o.m) - r; dg = Math.max(dg, clamp(1 - d / (200 + r * 3.2), 0, 1)); } if (dg > .45 && this.danger < .3 && this.t - (this.warnT || -9) > 4) { this.warnT = this.t; this.fx.snd('warn'); } this.danger += (dg - this.danger) * Math.min(1, dt * 5);
      if (m.nova > 0) for (let i = 0; i < 2; i++) this.bubble(m.x - m.face * r * R(.3, 1), m.y + R(-r, r) * .6, 0, COL[this.t * 12 % 5 | 0]);
      if (m.boost) this.bubble(m.x - m.face * r, m.y + R(-r, r) * .4, 0, Math.random() < .6 ? '#5ffcff' : '');
      if (S.trail && Math.random() < .35 && Math.hypot(m.vx, m.vy) > 40) this.bubble(m.x - m.face * r, m.y + R(-r, r) * .4, 0, S.trail === 'sterne' ? 'star' : S.trail === 'regen' ? `hsl(${this.t * 200 % 360} 95% 65%)` : '');
    }
    for (const o of this.others.values()) if (o.trail && o.m && Math.random() < .2) this.bubble(o.x - o.face * rad(o.m), o.y, 0, o.trail === 'sterne' ? 'star' : o.trail === 'regen' ? `hsl(${this.t * 200 % 360} 95% 65%)` : '');
    for (let i = this.rings.length; i--;) if ((this.rings[i].l -= dt * 2) <= 0) this.rings.splice(i, 1); this.shake *= Math.exp(-dt * 8);
    for (const f of this.food) { f.y += f.v * dt; f.a += dt; if (f.y > FLOOR + 20 || Math.abs(f.x - this.cam.x) > (this.vw || 1400) * 1.15 || Math.abs(f.y - this.cam.y) > (this.vh || 1e3) * 1.15) this.newFood(f); }
    for (let i = this.parts.length; i--;) { const p = this.parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.vy *= p.gl ? .97 : 1; p.l -= dt * (p.gl ? 1.3 : .9); if (p.l <= 0) this.parts.splice(i, 1); }
  }
  die(by, id, mass) { const m = this.me; m.dead = true; this.deaths = [this.deaths[0] + 1, id, Math.round(m.m)]; this.danger = 0; this.shake = 20; this.stop = .09; this.burst(m.x, m.y, 60, rad(m.m) * 1.4, '#ff3f5f'); this.ring(m.x, m.y, rad(m.m) * 6, '#ff3f5f'); this.ring(m.x, m.y, rad(m.m) * 3, '#ffffff'); this.fx.snd('die'); this.fx.dead(by, mass); }
  // --- Anzeige ---
  draw(c, W, H, dpr, dt = .016) {
    const m = this.me, cam = this.cam, r = rad(m.m), rich = S.set.fx && !LOW.on, follow = 1 - Math.exp(-dt * 7), base = 1.1 * Math.sqrt(W * H), z = base / (560 + r * 9.5) * (m.boost ? .93 : 1) * (m.nova > 0 ? .9 : 1); cam.z += (z - cam.z) * (1 - Math.exp(-dt * 3)); const Z = cam.z, vw = W / Z, vh = H / Z, t = this.t; this.vw = vw; this.vh = vh;
    cam.x += (m.x + m.vx * .12 - cam.x) * follow; cam.y += (m.y + m.vy * .12 - cam.y) * follow; const sh = rich && !CALM ? this.shake / Z : 0, X = (vw > WW ? WW / 2 : clamp(cam.x, vw / 2, WW - vw / 2)) + Math.sin(t * 71) * sh, Y = (vh > WH ? WH / 2 : clamp(cam.y, vh / 2, WH - vh / 2)) + Math.cos(t * 83) * sh, wl = WORLDS[this.w], x0 = X - vw / 2, y0 = Y - vh / 2, on = (x, y, q) => x > x0 - q && x < x0 + vw + q && y > y0 - q && y < y0 + vh + q, px = 1 / Z;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const g = c.createLinearGradient(0, -y0 * Z, 0, (WH - y0) * Z); g.addColorStop(0, wl.sky[0]); g.addColorStop(.42, wl.sky[1]); g.addColorStop(1, wl.sky[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // weiche Farbwolken und Lichtstrahlen
    const big = Math.max(W, H); for (let i = 0; i < 5; i++) { const q = big * (.5 + i % 3 * .16), P = big + q * 2, x = (((i * 977 - X * .16 * Z) % P) + P) % P - q, y = H * (.2 + i * .17) + Math.sin(t * .17 + i * 2) * 50; shine(c, x, y, q, ['#ff2f9e', '#19f0d0', '#7a3cff', '#ff8a3c', '#1f9dff'][i], this.w === 1 ? .2 : .17); }
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const P = W + 500, x = (((i * 300 - X * .12 * Z + Math.sin(t * .2 + i) * 40) % P) + P) % P - 200, w = 46 + i % 3 * 34, l = c.createLinearGradient(x, 0, x - 190, H); l.addColorStop(0, this.w === 1 ? '#7f8dff30' : '#d8fff233'); l.addColorStop(1, '#ffffff00'); c.fillStyle = l; c.beginPath(); c.moveTo(x, -40); c.lineTo(x + w, -40); c.lineTo(x - 130 + w, H); c.lineTo(x - 290, H); c.fill(); } c.restore();
    c.scale(Z, Z); c.translate(-x0, -y0);
    for (const d of this.back) { const x = d.x + (X - WW / 2) * .35, s = 200 * d.s; if (on(x, FLOOR, s)) { c.globalAlpha = .34; c.drawImage(deco(d.k, d.n), x - s / 2, FLOOR + 60 - s * .95, s, s); } }
    for (const d of this.isles) { const s = 200 * d.s, x = X + (d.x - X) * d.p, y = Y + (d.y - Y) * d.p; if (!on(x, y, s * 1.5)) continue; c.globalAlpha = .5 + (d.p - .55) * 1.2; c.save(); c.translate(x, y + Math.sin(t * .5 + d.n) * 8); c.drawImage(deco(d.k, d.n % 6 + 1), -s * .35, -s * .655, s * .7, s * .7); c.scale(1, -1); c.drawImage(deco('stein', d.n % 6), -s * .7, -s * .86, s * 1.4, s * .9); c.restore(); } c.globalAlpha = 1;
    const sg = c.createLinearGradient(0, FLOOR, 0, WH + 300); sg.addColorStop(0, lite(wl.sand, .25)); sg.addColorStop(.3, wl.sand); sg.addColorStop(1, wl.sky[2]); c.fillStyle = sg; c.beginPath(); c.moveTo(x0 - 9, WH + 2e3); for (let x = x0 - 9; x <= x0 + vw + 60; x += 50) c.lineTo(x, FLOOR + 20 + Math.sin(x * .004) * 22); c.lineTo(x0 + vw + 60, WH + 2e3); c.fill();
    for (const d of this.dec) { const s = 200 * d.s; if (on(d.x, d.y, s)) { const sw = d.k === 'gras' || d.k === 'koralle' ? Math.sin(t * 1.1 + d.x) * .06 : 0; if (d.k === 'kristall' || d.k === 'pilz' || d.k === 'rohr') shine(c, d.x, d.y - s * .4, s * .75, COL[d.n % 5], .3); c.save(); c.translate(d.x, d.y); c.transform(1, 0, sw, 1, 0, 0); c.drawImage(deco(d.k, d.n), -s / 2, -s * .95, s, s); c.restore(); } }
    // Futter: leuchtendes Plankton
    const fs = (5.5 + r * .1) * (this.rush ? 1.3 : 1); c.globalCompositeOperation = 'lighter'; for (const f of this.food) if (on(f.x, f.y, 30)) { const q = fs * (2.6 + Math.sin(t * 4 + f.a * 3) * .5); c.drawImage(glow(this.rush ? COL[f.c + 1] : wl.food[f.c]), f.x - q, f.y - q, q * 2, q * 2); } c.globalCompositeOperation = 'source-over';
    for (const f of this.food) if (on(f.x, f.y, 30)) { dot(c, f.x, f.y, fs, this.rush ? COL[f.c + 1] : wl.food[f.c]); dot(c, f.x - fs * .25, f.y - fs * .28, fs * .42, '#fff'); }
    const es = 24 + r * .2; for (const e of this.eggs) if (on(e.x, e.y, 200)) { const y = e.y + Math.sin(t * 2 + e.a) * 6; shine(c, e.x, y, es * (3.4 + Math.sin(t * 3 + e.a) * .5), wl.ec[1], .9); c.save(); c.translate(e.x, y); c.rotate(t * .5 + e.a); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5; star(c, 0, 0, es * 2.5, wl.ec[0]); c.restore(); starAt(c, e.x, y, es, wl.ec, Math.sin(t * 1.6 + e.a) * .25); }
    if (this.chest) { shine(c, this.chest.x, this.chest.y - 20, 190 + r, '#ffb01f', .7 + Math.sin(t * 4) * .2); chestAt(c, this.chest.x, this.chest.y, 50 + r * .25); }
    for (const q of this.rings) { const k = 1 - q.l, e = 1 - (1 - k) ** 3; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = q.l; c.strokeStyle = q.col; c.lineWidth = q.r * .16 * q.l; c.beginPath(); c.arc(q.x, q.y, q.r * e, 0, TAU); c.stroke(); c.restore(); }
    const all = [...this.bots.values(), ...this.others.values()]; if (!m.dead) all.push(m); all.sort((a, b) => a.m - b.m);
    for (const f of all) {
      if (!f.m) continue; const q = rad(f.m); if (!on(f.x, f.y, q * 2)) continue; const mine = f === m, pw = m.nova > 0 ? 3 : 1, prey = !mine && m.m * pw > f.m * EAT, dang = !mine && !prey && f.m > m.m * EAT, nova = f.nova > 0, v = mine ? look(f.v) : f.v;
      if (nova) { const a = t * 2; for (let i = 0; i < 5; i++) shine(c, f.x + Math.cos(a + i * TAU / 5) * q * .5, f.y + Math.sin(a + i * TAU / 5) * q * .5, q * 2.1, COL[i], .6); } else shine(c, f.x, f.y, q * (dang ? 2.1 : 1.8), mine ? '#4df3ff' : dang ? '#ff2447' : prey ? '#4dff8e' : '#8f9dff', mine ? .5 : dang ? .55 + Math.sin(t * 6) * .12 : .3);
      if (v > 0) shine(c, f.x, f.y, q * 1.6, v < 4 ? VAR[v].c : '#ff6ad5', .35);
      paintFish(c, f.id, v, f.x, f.y, q * (mine ? 1 + (f.bite || 0) * .09 : 1), { t: f.ph, flip: f.face < 0, rot: f.rot * f.face, hat: mine ? S.hat : f.hat, wag: f.boost || nova ? .14 : .09 });
      if (f.shield > 0 && !nova) { c.save(); c.globalCompositeOperation = 'lighter'; const b = c.createRadialGradient(f.x, f.y, q * .8, f.x, f.y, q * 1.5); b.addColorStop(0, '#4df3ff00'); b.addColorStop(.85, '#4df3ff44'); b.addColorStop(1, '#c8ffffcc'); c.fillStyle = b; c.beginPath(); c.arc(f.x, f.y, q * 1.5, 0, TAU); c.fill(); c.restore(); }
    }
    c.globalCompositeOperation = 'lighter'; for (const p of this.parts) if (p.gl) { c.globalAlpha = clamp(p.l * 1.3, 0, 1); if (p.col === 'star') star(c, p.x, p.y, p.r * 2.4, '#ffe45c'); else { const q = p.r * 2.6; c.drawImage(glow(p.col[0] === '#' ? p.col : COL[t * 9 % 5 | 0]), p.x - q, p.y - q, q * 2, q * 2); } } c.globalCompositeOperation = 'source-over';
    for (const p of this.parts) if (!p.gl) { c.globalAlpha = clamp(p.l, 0, 1); c.strokeStyle = '#ffffffcc'; c.lineWidth = Math.max(1, p.r * .25); c.fillStyle = '#ffffff2a'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1;
    if (rich) bloom(c, W, H, dpr);
    // Schrift und Pfeile über dem Leuchten, damit sie scharf bleiben
    c.setTransform(dpr * Z, 0, 0, dpr * Z, -x0 * dpr * Z, -y0 * dpr * Z); c.textAlign = 'center'; c.lineJoin = 'round';
    for (const f of all) { if (!f.m) continue; const q = rad(f.m); if (!on(f.x, f.y, q * 1.7)) continue; const mine = f === m, pw = m.nova > 0 ? 3 : 1, prey = m.m * pw > f.m * EAT, y = f.y - q * .95 - 8 * px, txt = (s, yy, size, col) => { c.font = `700 ${size * px}px Fredoka, sans-serif`; c.lineWidth = 5 * px; c.strokeStyle = '#1a0a4a'; c.strokeText(s, f.x, yy); c.fillStyle = col; c.fillText(s, f.x, yy); }; txt(num(f.m), y, mine ? 23 : 17, mine ? '#6ff7ff' : prey ? '#8dffb0' : f.m > m.m * EAT ? '#ff8a96' : '#fff'); if (mine || f.c !== undefined) txt(mine ? nameOf(S.name) : f.nm, y - (mine ? 24 : 18) * px, 14, '#fff'); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const near = this.eggs.reduce((b, e) => { const d = Math.hypot(e.x - m.x, e.y - m.y); return !b || d < b.d ? { ...e, d } : b; }, null);
    for (const [o, col] of [[near, wl.ec[0]], [this.chest, '#ffb13d']]) { if (!o || m.dead || on(o.x, o.y, -10)) continue; const a = Math.atan2((o.y - y0) * Z - H / 2, (o.x - x0) * Z - W / 2), ex = W / 2 + Math.cos(a) * Math.min(W, H) * .34, ey = H / 2 + Math.sin(a) * Math.min(W, H) * .34; shine(c, ex, ey, 34, col, .7); c.save(); c.translate(ex, ey); c.rotate(a); c.fillStyle = col; c.strokeStyle = '#1a0a4a'; c.lineWidth = 3; c.beginPath(); c.moveTo(15, 0); c.lineTo(-9, -11); c.lineTo(-4, 0); c.lineTo(-9, 11); c.closePath(); c.stroke(); c.fill(); c.restore(); }
    const edge = (col, a) => { c.globalAlpha = a; const q = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .36, W / 2, H / 2, Math.hypot(W, H) * .54); q.addColorStop(0, col + '00'); q.addColorStop(1, col); c.fillStyle = q; c.fillRect(0, 0, W, H); c.globalAlpha = 1; };
    edge('#12043f', this.w === 1 ? .85 : .5); if (this.danger > .05) edge('#ff0f3c', this.danger * (.55 + Math.sin(t * 7) * .15)); if (m.nova > 0) edge('#ffc61f', Math.min(1, m.nova) * .4); if (m.dead) edge('#ff0f3c', .6);
    if (m.boost && rich && !CALM) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#bff9ff55'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + Math.sin(t * 13 + i * 5) * .2, d = Math.hypot(W, H) / 2; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * d * .68, H / 2 + Math.sin(a) * d * .68); c.lineTo(W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d); c.stroke(); } c.restore(); }
    this.view = { x0, y0, Z };
  }
  board() { const a = [{ n: nameOf(S.name), m: this.me.dead ? 0 : this.me.m, me: 1 }, ...[...this.others.values()].map(o => ({ n: o.nm, m: o.m || 0, real: 1 })), ...[...this.bots.values()].map(b => ({ n: b.nm, m: b.m }))]; return a.sort((x, y) => y.m - x.m); }
}

// Überstrahlen: helles Bild verkleinern, mit sich selbst multiplizieren (nur Helles bleibt), gross und weich wieder darüberlegen
const LOW = { on: false }, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, _bl = [mk(1, 1), mk(1, 1)];
function bloom(c, W, H, dpr) {
  const src = c.canvas, [a, b] = _bl, w = Math.ceil(W / 5), h = Math.ceil(H / 5); if (a.width !== w || a.height !== h) { a.width = w; a.height = h; b.width = Math.ceil(w / 3); b.height = Math.ceil(h / 3); } const A = a.getContext('2d'), B = b.getContext('2d');
  A.globalCompositeOperation = 'copy'; A.drawImage(src, 0, 0, w, h); A.globalCompositeOperation = 'multiply'; A.drawImage(a, 0, 0); A.drawImage(a, 0, 0); B.globalCompositeOperation = 'copy'; B.drawImage(a, 0, 0, b.width, b.height);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .24; c.drawImage(a, 0, 0, src.width, src.height); c.globalAlpha = .28; c.drawImage(b, 0, 0, src.width, src.height); c.restore();
}
