// Der Tauchgang: Regeln, Computerfische. Gezeichnet wird in scene.js.
const WW = 5600, WH = 3100, FLOOR = WH - 130, RUSH = 150, RLEN = 22;
const rad = m => 17 * (m / 100) ** .21, EAT = 1.12;
const rushLeft = () => { const t = Date.now() / 1e3 % RUSH; return t < RLEN ? [true, RLEN - t] : [false, RUSH - t]; };
const viewOf = m => 1.35 * (560 + rad(m) * 9.5);               // ungefähre Sichtweite eines Fisches
// Wachstum: grosse Fische legen relativ langsamer zu, sonst wächst es ins Unendliche.
const foodGain = (m, grow) => 1.7 * (m / 100) ** .7 * grow ** .6, fishGain = (m, grow, prey) => Math.min(prey * .3, 20 * (m / 100) ** .8 * grow ** .4);
const R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const COL = ['#ffd23f', '#ff7f6b', '#5de08a', '#5fd8ff', '#ffffff'];
class World {
  constructor(w, net, fx) {
    Object.assign(this, { w, net, fx, t: 0, bots: new Map, others: new Map, gone: new Map, kills: [], food: [], eggs: [], parts: [], rings: [], shake: 0, stop: 0, danger: 0, chain: 0, chainT: 0, chest: null, chestT: 25, sendT: 0, seq: 0, hosting: false, deaths: [0, 0, 0], start: 0 });
    for (let i = 0; i < 160; i++) this.food.push(this.newFood({})); for (let i = 0; i < 6; i++) this.addEgg();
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
        o.c = p.c; o.at = T; o.nx = n0(p.x, 0, WW); o.ny = n0(p.y, 0, WH); o.vx = clamp(+p.vx || 0, -2e3, 2e3); o.vy = clamp(+p.vy || 0, -2e3, 2e3); o.m = n0(p.m, 0, 1e13); o.id = FISH[n0(p.f) | 0]?.id || 'sardelle'; o.v = n0(p.v, 0, 3 + SK.length) | 0; o.nova = p.nv ? 1 : 0; o.shield = p.s ? 1 : 0; o.hat = Object.hasOwn(HATS, p.h) ? p.h : ''; o.trail = Object.hasOwn(TRAILS, p.tr) ? p.tr : ''; o.nm = nameOf(p.n); o.st = n0(p.st, 0, 5) | 0;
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
      if (hostP.c !== this.hc) { this.hc = hostP.c; const live = new Set; for (const q of hostP.b.slice(0, 40)) { if (!Array.isArray(q) || this.gone.has(q[0])) continue; const k = q[0]; live.add(k); let b = this.bots.get(k); if (!b) this.bots.set(k, b = { x: n0(q[3]), y: n0(q[4]), face: 1, rot: 0, ph: 0, hunt: k % 2 === 0, tx: n0(q[3]), ty: n0(q[4]), think: 0, nm: BOTN[k % BOTN.length] || 'Blubb' }); b.id = FISH[n0(q[1]) | 0]?.id || 'sardelle'; b.v = n0(q[2], 0, 3) | 0; b.nx = n0(q[3], 0, WW); b.ny = n0(q[4], 0, WH); b.vx = clamp(+q[5] || 0, -2e3, 2e3); b.vy = clamp(+q[6] || 0, -2e3, 2e3); b.m = n0(q[7], 1, 1e13) || 1; b.at = T; } for (const k of this.bots.keys()) if (!live.has(k)) this.bots.delete(k); }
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
    this.fx.pop(`+${num(Math.max(1, g))}`, o.x, o.y, '#ffe45c', 1); this.fx.snd('eat'); this.shake = Math.max(this.shake, 3); this.stop = .045; this.burst(o.x, o.y, 22, r, FISH[FID[o.id]]?.look.c); this.ring(o.x, o.y, r * 2.6, '#ffffff'); for (let i = 0; i < 6; i++) this.bubble(o.x + R(-r, r), o.y + R(-r, r), 1);
  }
  ring(x, y, r, col) { if (this.rings.length < 14) this.rings.push({ x, y, r, col, l: 1 }); }
  burst(x, y, n, r, col) { for (let i = 0; i < n * .4 && this.parts.length < 120; i++) { const a = R(0, TAU), v = R(1, 5) * (r + 25); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R(.1, .26) * r + 3, l: R(.6, 1), col: i % 3 ? COL[i % 5] : col || '#ffffff', gl: 1 }); } }
  bubble(x, y, burst, col) { if (this.parts.length < 260) this.parts.push({ x, y, vx: burst ? R(-90, 90) : R(-8, 8), vy: burst ? R(-120, 40) : R(-60, -25), r: R(2, 6) * (1 + rad(this.me.m) / 60), l: 1, col, gl: !!col }); }
  nova() { const m = this.me; if (m.dead || m.power < 100) return; m.power = 0; m.nova = 6.5; m.e = 100; this.run.nova++; this.shake = 6; this.fx.snd('nova'); this.fx.banner('Nova!'); const r = rad(m.m); for (const q of [4, 7, 11]) this.ring(m.x, m.y, r * q, COL[q % 5]); this.burst(m.x, m.y, 50, r * 1.5); }
  step(dt, inp) {
    if (this.stop > 0) { this.stop -= dt; dt *= .12; } if (this.me.dead) dt *= .45; this.t += dt; const m = this.me, run = this.run, [rush] = rushLeft(); this.sync(dt); if (this.hosting) this.host(dt);
    if (rush !== this.rush) { this.rush = rush; if (rush && this.t > 2) { this.fx.banner('Sternenregen!'); this.fx.snd('rain'); } }
    if (!m.dead) {
      run.t += dt; m.shield = Math.max(0, m.shield - dt); if (m.nova > 0 && (m.nova -= dt) <= 0) { m.nova = 0; m.shield = Math.max(m.shield, 1.5); this.fx.snd('novaEnd'); } if ((this.chainT -= dt) < 0) { this.chain = 0; this.lastMult = 1; } const wasB = m.boost, r = rad(m.m), wantB = inp.boost && m.e > 0 && !m.tired; m.boost = wantB && Math.hypot(inp.x, inp.y) > .1;
      if (m.boost && !wasB) { this.fx.snd('boost'); this.ring(m.x, m.y, r * 2.4, '#5ffcff'); } if (m.boost) { m.e -= (m.nova > 0 ? 0 : 1) * dt * 42 / (1 + .1 * lvlOf('werk')); if (m.e <= 0) { m.e = 0; m.tired = true; } } else { m.e = Math.min(100, m.e + dt * 13); if (m.e > 22 || !inp.boost) m.tired = false; }
      const sp = (165 + r * 1.9) * m.spd * (m.boost ? 1.85 : 1) * (m.nova > 0 ? 1.2 : 1); m.vx += (inp.x * sp - m.vx) * Math.min(1, dt * 6); m.vy += (inp.y * sp - m.vy) * Math.min(1, dt * 6); this.move(m, dt); m.bite = Math.max(0, (m.bite || 0) - dt * 4);
      const pg = potion('grow'), fr = r * .75 + 12 + r * .1; let got = 0;
      for (const f of this.food) { const dx = m.x + m.face * r * .3 - f.x, dy = m.y - f.y, d = Math.hypot(dx, dy); if (d < fr) { got++; if (this.parts.length < 200) this.parts.push({ x: f.x, y: f.y, vx: R(-60, 60), vy: R(-60, 60), r: fr * .16, l: .55, col: WORLDS[this.w].food[f.c], gl: 1 }); this.newFood(f); if (rush && Math.random() < .5) { f.x = clamp(m.x + R(-700, 700) / this.cam.z ** .5, 20, WW - 20); f.y = clamp(m.y + R(-450, 450) / this.cam.z ** .5, 40, FLOOR); } } else if (d < fr * 1.9) { f.x += dx / d * dt * 200; f.y += dy / d * dt * 200; } }
      if (got) { const g = got * foodGain(m.m, m.grow) * pg * (rush ? 3 : 1); m.m += g; run.food += got; if (!(m.nova > 0)) m.power = Math.min(100, m.power + got * .32); this.link(got); run.coins += this.mult() * got * .22 * coinMul(this.w) * (rush ? 2 : 1); run.xp += got * .6; m.bite = 1; if (Math.random() < .12) { this.fx.pop(`+${num(Math.max(1, g))}`, m.x, m.y - r); } if (this.t - (this.foodS || 0) > .06) { this.foodS = this.t; this.fx.snd('food', this.chain); } }
      if (rush && (this.rainT = (this.rainT || 0) - dt) < 0 && this.eggs.length < 14) { this.rainT = 3.6; this.addEgg(clamp(m.x + R(-.45, .45) * (this.vw || 1e3), 100, WW - 100), Math.max(-60, m.y - (this.vh || 800) * .6)); this.eggs.at(-1).fall = R(260, 420); }
      for (let i = this.eggs.length; i--;) { const e = this.eggs[i]; if (e.fall) { e.y += e.fall * dt * (1 + r / 60); if (Math.random() < .5) this.bubble(e.x + R(-9, 9), e.y - 20, 0, COL[this.t * 9 % 5 | 0]); if (e.y > Math.min(FLOOR - 50, m.y + (this.vh || 800) * .25)) e.fall = 0; } if (Math.hypot(e.x - m.x, e.y - m.y) < r + 34) { this.eggs.splice(i, 1); run.eggs++; run.xp += 4; this.fx.pop('+1 Stern', e.x, e.y, '#ffe45c', 1); this.fx.snd('star'); this.burst(e.x, e.y, 18, 34, WORLDS[this.w].ec[0]); this.ring(e.x, e.y, 130, WORLDS[this.w].ec[0]); } }
      if ((this.eggT = (this.eggT ?? 6) - dt * (rush ? 3 : 1)) < 0 && this.eggs.length < 9) { this.eggT = 9; const a = R(0, 6), D = R(700, 1500); this.addEgg(clamp(m.x + Math.cos(a) * D, 100, WW - 100), clamp(m.y + Math.sin(a) * D * .6, 100, FLOOR - 60)); }
      if (this.chest) { if (Math.hypot(this.chest.x - m.x, this.chest.y - m.y) < r + 60) { const c = Math.round(R(40, 80) * coinMul(this.w)); run.coins += c; run.eggs += 2; run.chest++; this.fx.pop(`+${num(c)} Muscheln, +2 Sterne`, this.chest.x, this.chest.y - 40, '#ffe14a'); this.fx.snd('chest'); this.burst(this.chest.x, this.chest.y, 40, 60); this.shake = 9; this.chest = null; this.chestT = 75; } } else if ((this.chestT -= dt) < 0) { this.chest = { x: clamp(m.x + R(900, 1800) * (Math.random() < .5 ? -1 : 1), 150, WW - 150), y: FLOOR - 30 }; this.fx.banner('Eine Schatztruhe ist gesunken', 1); }
      for (const [k, b] of this.bots) { if (this.gone.has(k)) continue; const pw = m.nova > 0 ? 3 : 1; if (m.m * pw > b.m * EAT && this.touch(m, b)) { this.bots.delete(k); this.gone.set(k, performance.now()); this.kills.push(k); m.bite = 1; this.ate(b); } else if (!m.shield && !m.nova && b.m > m.m * EAT && this.touch(b, m)) return this.die(b.nm + ' (' + FISH[FID[b.id]].n + ')', '', b.m); }
      for (const [id, o] of this.others) if (!m.shield && !m.nova && (o.nova ? o.m * 3 > m.m * EAT : !o.shield && o.m > m.m * EAT) && this.touch(o, m)) return this.die(o.nm, id, o.m);
      run.top = Math.max(run.top, m.m);
      let dg = 0; if (!m.shield && !m.nova) for (const o of [...this.bots.values(), ...this.others.values()]) if (o.m > m.m * EAT && !o.shield) { const d = Math.hypot(o.x - m.x, o.y - m.y) - rad(o.m) - r; dg = Math.max(dg, clamp(1 - d / (200 + r * 3.2), 0, 1)); } if (dg > .45 && this.danger < .3 && this.t - (this.warnT || -9) > 4) { this.warnT = this.t; this.fx.snd('warn'); } this.danger += (dg - this.danger) * Math.min(1, dt * 5);
      if (m.nova > 0 && Math.random() < .5) this.bubble(m.x - m.face * r * R(.3, 1), m.y + R(-r, r) * .6, 0, COL[this.t * 12 % 5 | 0]);
      if (m.boost && Math.random() < .4) this.bubble(m.x - m.face * r, m.y + R(-r, r) * .4, 0, '');
      if (S.trail && Math.random() < .35 && Math.hypot(m.vx, m.vy) > 40) this.bubble(m.x - m.face * r, m.y + R(-r, r) * .4, 0, S.trail === 'sterne' ? 'star' : S.trail === 'regen' ? `hsl(${this.t * 200 % 360} 95% 65%)` : '');
    }
    for (const o of this.others.values()) if (o.trail && o.m && Math.random() < .2) this.bubble(o.x - o.face * rad(o.m), o.y, 0, o.trail === 'sterne' ? 'star' : o.trail === 'regen' ? `hsl(${this.t * 200 % 360} 95% 65%)` : '');
    for (let i = this.rings.length; i--;) if ((this.rings[i].l -= dt * 2) <= 0) this.rings.splice(i, 1); this.shake *= Math.exp(-dt * 8);
    for (const f of this.food) { f.y += f.v * dt; f.a += dt; if (f.y > FLOOR + 20 || Math.abs(f.x - this.cam.x) > (this.vw || 1400) * 1.15 || Math.abs(f.y - this.cam.y) > (this.vh || 1e3) * 1.15) this.newFood(f); }
    for (let i = this.parts.length; i--;) { const p = this.parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.vy *= p.gl ? .97 : 1; p.l -= dt * (p.gl ? 1.3 : .9); if (p.l <= 0) this.parts.splice(i, 1); }
  }
  die(by, id, mass) { const m = this.me; m.dead = true; this.deaths = [this.deaths[0] + 1, id, Math.round(m.m)]; this.danger = 0; this.shake = 10; this.stop = .09; this.burst(m.x, m.y, 60, rad(m.m) * 1.4, '#ff3f5f'); this.ring(m.x, m.y, rad(m.m) * 6, '#ff3f5f'); this.ring(m.x, m.y, rad(m.m) * 3, '#ffffff'); this.fx.snd('die'); this.fx.dead(by, mass); }
  board() { const a = [{ n: nameOf(S.name), m: this.me.dead ? 0 : this.me.m, me: 1 }, ...[...this.others.values()].map(o => ({ n: o.nm, m: o.m || 0, real: 1 })), ...[...this.bots.values()].map(b => ({ n: b.nm, m: b.m }))]; return a.sort((x, y) => y.m - x.m); }
}

