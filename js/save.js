// Spielstand und Wirtschaft. Keine Anzeige hier drin, damit man alles testen kann.
const KEY = 'flossenreich-1';
const fresh = () => ({
  v: 1, rev: 0, coins: 200, pearls: 10, eggs: [5, 0, 0], xp: 0, lvl: 1, fish: { sardelle: { n: [1, 0, 0, 0], l: 1, m: 0, s: 0 } }, sel: ['sardelle', 0],
  b: [{ t: 'palast', x: 2, y: 2, l: 1, at: 0, c: 0 }], builders: 2, pity: 0, hatched: 0, col: 0, best: 0, world: 0,
  pot: { luck: 0, grow: 0 }, hats: [], trails: [], skins: [], hat: '', trail: '', skin: '', head: 0, tut: 0, seen: 0,
  day: '', quests: [], gift: 0, giftDay: '', name: [Math.random() * NA.length | 0, Math.random() * NB.length | 0, 1 + Math.random() * 99 | 0],
  set: { side: 'left', stick: 'free', size: 1, sound: true, music: true, fx: true, rest: true } });
let S = fresh();

const n0 = (v, d = 0, max = 1e15) => typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(max, v)) : d;
function clean(o) {                                      // macht aus beliebigen Daten einen gültigen Spielstand
  const d = fresh(); if (!o || typeof o !== 'object' || o.v !== 1) return null;
  for (const k of ['rev', 'coins', 'pearls', 'xp', 'pity', 'hatched', 'col', 'best', 'gift', 'head', 'tut', 'seen']) d[k] = n0(o[k], d[k]);
  d.lvl = Math.max(1, n0(o.lvl, 1) | 0); d.builders = Math.max(2, Math.min(3, n0(o.builders, 2) | 0));
  d.world = Math.min(WORLDS.length - 1, n0(o.world) | 0); d.eggs = d.eggs.map((_, i) => Math.floor(n0(o.eggs?.[i])));
  for (const f of FISH) { const x = o.fish?.[f.id]; if (x) d.fish[f.id] = { n: VAR.map((_, i) => Math.floor(n0(x.n?.[i]))), l: Math.max(1, Math.min(20, n0(x.l, 1) | 0)), m: n0(x.m), s: Math.min(5, n0(x.s) | 0) }; }
  if (o.fish?.clown && !o.fish.sardelle) d.fish.sardelle.n[0] = 0;   // Startfisch nicht doppelt zählen
  for (const k in OLD) { const x = o.fish?.[k], q = OLD[k]; if (!x) continue; const t = d.fish[q] ||= { n: VAR.map(() => 0), l: 1, m: 0, s: 0 }; t.n = t.n.map((v, i) => v + Math.floor(n0(x.n?.[i]))); t.l = Math.max(t.l, Math.min(20, n0(x.l, 1) | 0)); t.m += n0(x.m); t.s = Math.max(t.s, Math.min(5, n0(x.s) | 0)); }
  const own = Array.isArray(o.sel) ? [OLD[o.sel[0]] || o.sel[0], o.sel[1]] : 0; if (Array.isArray(own) && d.fish[own[0]]?.n[own[1]]) d.sel = [own[0], own[1] | 0];
  if (Array.isArray(o.b)) { const b = o.b.filter(x => x && (Object.hasOwn(BUILD, x.t) || Object.hasOwn(DECO, x.t))).slice(0, 200).map(x => ({ t: x.t, x: n0(x.x) | 0, y: n0(x.y) | 0, l: Math.min(MAXL, n0(x.l) | 0), at: n0(x.at), c: n0(x.c) })); if (b.some(x => x.t === 'palast')) d.b = b; }
  for (const k of ['luck', 'grow']) d.pot[k] = n0(o.pot?.[k]);
  d.hats = Object.keys(HATS).filter(k => o.hats?.includes?.(k)); d.trails = Object.keys(TRAILS).filter(k => o.trails?.includes?.(k));
  d.skins = SK.filter(k => o.skins?.includes?.(k)); d.skin = d.skins.includes(o.skin) ? o.skin : '';
  d.hat = d.hats.includes(o.hat) ? o.hat : ''; d.trail = d.trails.includes(o.trail) ? o.trail : '';
  for (const k of ['day', 'giftDay']) d[k] = /^\d+-\d+-\d+$/.test(o[k]) ? o[k] : '';
  if (Array.isArray(o.quests)) d.quests = o.quests.filter(q => q && Object.hasOwn(QUESTS, q.k)).slice(0, 3).map(q => ({ k: q.k, need: n0(q.need, 1), have: n0(q.have), done: !!q.done }));
  if (Array.isArray(o.name)) d.name = [n0(o.name[0]) % NA.length | 0, n0(o.name[1]) % NB.length | 0, Math.max(1, n0(o.name[2], 1) % 100 | 0)];
  const s = o.set || {}; d.set = { side: s.side === 'right' ? 'right' : 'left', stick: s.stick === 'fixed' ? 'fixed' : 'free', size: Math.max(.7, n0(s.size, 1, 1.5)), sound: s.sound !== false, music: s.music !== false, fx: s.fx !== false, rest: s.rest !== false };
  return d;
}
const store = { get() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } }, set(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch { return false; } } };
function load() { S = store.get() || fresh(); }
function save() { S.rev++; return store.set(S); }
const newer = (a, b) => a.xp !== b.xp ? a.xp > b.xp : a.rev > b.rev;  // mehr Fortschritt gewinnt

// --- Stadt ---
const now = () => Date.now();
const palace = () => S.b.find(b => b.t === 'palast').l;
const lvlOf = t => S.b.reduce((m, b) => b.t === t ? Math.max(m, b.l) : m, 0);
const gridSize = () => 6 + Math.min(6, palace() - 1);
const tiles = b => b.t === 'palast' ? 2 : 1;
const at = (x, y) => S.b.find(b => x >= b.x && y >= b.y && x < b.x + tiles(b) && y < b.y + tiles(b));
const freeFor = (b, x, y) => { const k = tiles(b), G = gridSize(); if (x < 0 || y < 0 || x + k > G || y + k > G) return false; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const o = at(x + i, y + j); if (o && o !== b) return false; } return true; };
const busy = () => S.b.filter(b => b.at).length;
const count = t => S.b.filter(b => b.t === t).length;
const costOf = (t, l) => Math.round(BUILD[t].cost * BUILD[t].f ** (l - 1) / 5) * 5;       // Kosten bis Stufe l
const timeOf = (t, l) => Math.round(TIMES[l - 1] * BUILD[t].time);
const skipCost = b => { const s = (b.at - now()) / 1e3; return s <= 30 ? 0 : Math.ceil(s / 240); };
function canBuild(t) {                                   // leerer Text: erlaubt
  const B = BUILD[t], p = palace();
  if (B.need > p) return `Ab Palast Stufe ${B.need}`;
  if (count(t) >= B.max(p)) return 'Höchstzahl gebaut';
  if (busy() >= S.builders) return 'Alle Krebse bauen gerade';
  if (S.coins < costOf(t, 1)) return 'Zu wenig Muscheln';
  return '';
}
function canUp(b) {
  if (b.at) return 'Im Bau'; if (b.l >= MAXL) return 'Höchste Stufe';
  if (b.t !== 'palast' && b.l >= palace()) return `Braucht Palast Stufe ${b.l + 1}`;
  if (busy() >= S.builders) return 'Alle Krebse bauen gerade';
  if (S.coins < costOf(b.t, b.l + 1)) return 'Zu wenig Muscheln';
  return '';
}
function build(t, x, y) { const b = { t, x, y, l: 0, at: 0, c: now() }; if (canBuild(t) || !freeFor(b, x, y)) return false; S.coins -= costOf(t, 1); b.at = now() + timeOf(t, 1) * 1e3; S.b.push(b); return b; }
function upgrade(b) { if (canUp(b)) return false; settle(b); S.coins -= costOf(b.t, b.l + 1); b.at = now() + timeOf(b.t, b.l + 1) * 1e3; return true; }
function finish(b) { if (!b.at) return false; settle(b); b.l++; b.at = 0; if (b.l === 1) b.c = now(); addXp(15 * b.l); return true; }
function skip(b) { const c = skipCost(b); if (S.pearls < c) return false; S.pearls -= c; return finish(b); }
function settle(b) { const g = yieldOf(b); if (g > 0) collect(b); }
function tickCity() { const done = S.b.filter(b => b.at && b.at <= now()); done.forEach(finish); return done; }
const capH = () => 4 + 2 * lvlOf('lager');
function yieldOf(b) {
  if (!b.l || (b.t !== 'farm' && b.t !== 'nest')) return 0;
  const h = Math.max(0, Math.min(capH(), (now() - b.c) / 36e5)); return Math.floor(h * (b.t === 'farm' ? farmRate(b.l) : nestRate(b.l)));
}
function collect(b) { const g = yieldOf(b); if (!g) return 0; if (b.t === 'farm') S.coins += g; else S.eggs[0] += g; b.c = now(); quest('collect', 1); return g; }

// --- Werte ---
const potion = k => S.pot[k] > now() ? 2 : 1;
const colCount = () => Object.values(S.fish).reduce((n, f) => n + f.n.filter(Boolean).length, 0);
const luck = w => (1 + .15 * lvlOf('brunnen') + .1 * S.col) * potion('luck') * WORLDS[w].luck;
const growth = (id = S.sel[0], v = S.sel[1]) => FISH[FID[id]].g * VAR[v].g * (1 + .1 * (S.fish[id]?.l - 1 || 0)) * (1 + .08 * lvlOf('schule') + .05 * S.col);
const speed = (id = S.sel[0]) => FISH[FID[id]].s * (1 + .008 * (S.fish[id]?.l - 1 || 0));
const startMass = (id = S.sel[0], v = S.sel[1]) => Math.round(100 * (1 + FISH[FID[id]].r * .6) * VAR[v].g * 1.15 ** (S.fish[id]?.l - 1 || 0));
const coinMul = w => WORLDS[w].coin * (1 + .08 * lvlOf('markt') + .01 * Math.min(25, S.b.filter(b => DECO[b.t]).length));
const xpFor = l => Math.round(120 * l ** 1.6);
function addXp(x) { S.xp += x; let up = 0; while (S.xp >= xpTotal(S.lvl)) { S.lvl++; up++; S.pearls += 3; S.coins += 50 * S.lvl; } return up; }
const _xt = [0]; const xpTotal = l => { while (_xt.length <= l) _xt.push(_xt.at(-1) + xpFor(_xt.length)); return _xt[l]; };

// Aussehen: Skin vor Variante
const look = (v = S.sel[1]) => S.skin ? 4 + SK.indexOf(S.skin) : v;

// --- Sterne und Sammlung ---
function addFish(id, v) { const f = S.fish[id] ||= { n: [0, 0, 0, 0], l: 1, m: 0, s: 0 }; const neu = !f.n[v]; f.n[v]++; return neu; }
function roll(w, rnd = Math.random) {
  const L = luck(w), list = [...LIVE].sort((a, b) => b.one - a.one); let pick = null;
  for (const f of list) if (rnd() < L / f.one) { pick = f; break; }
  pick ||= LIVE[0];
  if (S.pity + 1 >= PITY && pick.r < 3) { const e = LIVE.filter(f => f.r === 3), t = e.reduce((a, f) => a + 1 / f.one, 0); let x = rnd() * t; pick = e.find(f => (x -= 1 / f.one) < 0) || e[0]; }
  let v = 0; for (let i = 3; i > 0; i--) if (rnd() < Math.min(.25, L ** .5 / VAR[i].one)) { v = i; break; }
  return [pick.id, v];
}
function odds(w) {                                        // genaue Chancen zu roll(), ohne die Episch-Garantie
  const L = luck(w), list = [...LIVE].sort((a, b) => b.one - a.one); let rest = 1;
  const o = list.map(f => { const p = rest * Math.min(1, L / f.one); rest -= p; return [f, p]; }); o.find(x => x[0] === LIVE[0])[1] += rest; return o.filter(x => x[1] > 1e-12);
}
function hatch(w, k) {
  k = Math.min(k, S.eggs[w]); const out = [];
  for (let i = 0; i < k; i++) { const [id, v] = roll(w); S.pity = FISH[FID[id]].r >= 3 ? 0 : S.pity + 1; out.push({ id, v, neu: addFish(id, v) }); }
  S.eggs[w] -= k; S.hatched += k; if (k) { quest('hatch', k); addXp(2 * k); } return out.sort((a, b) => FISH[FID[a.id]].r + a.v * 2 - FISH[FID[b.id]].r - b.v * 2);
}
const spare = (id, v) => S.fish[id].n[v] - (S.sel[0] === id && S.sel[1] === v ? 1 : 0);
function craft(id, v) { if (v > 2 || S.fish[id].n[v] < CRAFT) return false; S.fish[id].n[v] -= CRAFT; if (S.sel[0] === id && S.sel[1] === v && !S.fish[id].n[v]) S.sel = [id, v + 1]; addFish(id, v + 1); return true; }
const lvCoins = id => Math.round(30 * (1 + FISH[FID[id]].r) * 1.55 ** (S.fish[id].l - 1)), lvDup = id => Math.min(12, S.fish[id].l);
function canLevel(id) { const f = S.fish[id]; if (f.l >= 20) return 'Höchste Stufe'; if (f.n[0] - 1 < lvDup(id)) return `Braucht ${lvDup(id)} Doppelte`; if (S.coins < lvCoins(id)) return 'Zu wenig Muscheln'; return ''; }
function levelFish(id) { if (canLevel(id)) return false; const f = S.fish[id]; S.coins -= lvCoins(id); f.n[0] -= lvDup(id); f.l++; addXp(10 * f.l); return true; }
const canStar = id => { const f = S.fish[id]; return f.s < 5 && f.m >= STARS[f.s]; };
function claimStar(id) { if (!canStar(id)) return 0; const f = S.fish[id]; f.s++; const p = f.s * 3; S.pearls += p; return p; }
const colNeed = () => (S.col + 1) * 5;
function claimCol() { if (colCount() < colNeed()) return false; S.col++; S.pearls += 5; return true; }

// --- Täglich ---
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function daily() {
  if (S.day === today()) return; S.day = today(); let h = [...S.day].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7);
  const k = Object.keys(QUESTS); S.quests = [];
  while (S.quests.length < 3) { h = Math.imul(h ^ h >>> 13, 1274126177) + 1 | 0; const q = k[Math.abs(h) % k.length]; if (!S.quests.some(x => x.k === q)) S.quests.push({ k: q, need: QUESTS[q][1] * (q === 'size' ? palace() : 1), have: 0, done: false }); }
}
function quest(k, n, max) { for (const q of S.quests) if (q.k === k && !q.done) q.have = max ? Math.max(q.have, n) : q.have + n; }
const questCoins = () => 120 * palace() ** 1.5 | 0;
function claimQuest(i) { const q = S.quests[i]; if (!q || q.done || q.have < q.need) return false; q.done = true; S.coins += questCoins(); S.pearls += 3; addXp(40); return true; }
function claimGift() { if (S.giftDay === today()) return null; const g = GIFTS[S.gift % 7]; S.gift++; S.giftDay = today(); S.coins += g.coins || 0; S.pearls += g.pearls || 0; S.eggs[0] += g.eggs || 0; return g; }
