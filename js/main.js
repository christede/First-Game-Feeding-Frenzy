// Ablauf: Eingabe, Ton, Sicherung, Spielschleife.
const cv = $('#game'), ov = $('#over'), cx = ov.getContext('2d'); let W = 0, H = 0, DPR = 1, dive = null, last = 0, hudT = 0, connecting = false, sinceRest = 0, online_ = false;
const inp = { x: 0, y: 0, boost: false }, keys = new Set;
// --- Sicherung im Konto (nur auf claude.ai) ---
const Cloud = {
  doc: null, state: 'local', busy: false, sent: 0,
  text() { return { local: 'Wird in diesem Browser gespeichert. Löschst du die Browserdaten, ist er weg: erzeuge ab und zu einen Code.', ok: 'Wird dauerhaft in deinem Konto gesichert.', err: 'Die Konto-Sicherung antwortet gerade nicht. Der Stand liegt in diesem Browser.' }[this.state]; },
  async start() {
    if (!window.claude?.use) return; try { const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); const id = await user?.id(); if (!db || !id) return; const d = db.doc(`data/users/${id}/save`); let s = await d.get(); if (s.metadata?.fromCache) for (let i = 0; i < 5 && s.metadata?.fromCache; i++) { await new Promise(r => setTimeout(r, 1500)); s = await d.get(); } if (s.metadata?.fromCache) { this.state = 'err'; return; }
      const o = s.exists ? clean(JSON.parse(s.data().json)) : null; if (o && newer(o, S)) { const use = () => { if (dive || UI.cur === 'result') return setTimeout(use, 1000); if (newer(o, S)) { S = o; daily(); store.set(S); UI.top(); if (UI.cur) UI.close(); UI.toast('Spielstand aus deinem Konto geladen'); } this.doc = d; this.state = 'ok'; }; use(); } else { this.doc = d; this.state = 'ok'; this.push(true); } } catch { this.state = 'err'; }
  },
  async push(force) { if (!this.doc || this.busy || this.sent === S.rev || !force && Date.now() - (this.at || 0) < 15e3) return; this.busy = true; this.at = Date.now(); const rev = S.rev; try { await this.doc.set({ json: JSON.stringify(S), at: Date.now() }); this.sent = rev; this.state = 'ok'; } catch { this.state = 'err'; } this.busy = false; }};
// --- Tauchen ---
const fx = { pop(t, x, y, col, big) { if (!dive) return; const v = dive.view || { x0: 0, y0: 0, Z: 1 }; UI.float(t, (x - v.x0) * v.Z, (y - v.y0) * v.Z, col, big); }, banner: (t, s) => UI.banner(t, s), snd, dead(by) { Sound.mode = 'dead'; setTimeout(() => bank(by), 1300); } };
async function go(on) {
  if (connecting) return; let net = offline();
  if (on) { connecting = true; UI.toast('Verbinde …'); try { net = await online(S.world); } catch (e) { UI.toast(e.message); } connecting = false; if (net.kind === 'off') return; }
  online_ = on; UI.close(); $('#toast').classList.remove('on'); dive = new World(S.world, net, fx); giant(); document.body.className = 'diving'; Sound.mode = 'dive'; $('#status').textContent = on ? 'Online' : 'Offline'; inp.boost = false; stick.end();
}
function giant() { if (S.head) { S.head--; dive.me.m *= 10; dive.run.from = dive.run.top = dive.me.m; save(); } }
function bank(by) {                                        // alles Gesammelte gutschreiben
  if (!dive || dive.banked) return; dive.banked = true; const r = dive.run, id = dive.me.id, f = S.fish[id]; S.coins += Math.round(r.coins); S.eggs[S.world] += r.eggs; if (f) f.m += Math.max(0, Math.round(r.top - r.from)) + 1;
  const rec = r.top > S.best && S.best > 0; S.best = Math.max(S.best, Math.round(r.top)); quest('food', r.food); quest('fish', r.fish); quest('egg', r.eggs); quest('chest', r.chest); quest('nova', r.nova); quest('size', Math.round(r.top), true); const up = addXp(Math.round(r.xp)); save(); Cloud.push(true); UI.show('result', { ...r, coins: Math.round(r.coins), rec, up, by });
}
function home() { $('#coach').hidden = true; edge.style.opacity = 0; edgeS = ''; dive?.net.leave(); dive = null; document.body.className = ''; Sound.mode = 'city'; Sound.heat = Sound.danger = 0; UI.close(); UI.top(); if (S.set.rest && sinceRest > 1800) { sinceRest = 0; UI.toast('Schon 30 Minuten dabei. Zeit für eine kleine Pause? Deine Stadt arbeitet weiter.'); } }
// --- Knöpfe ---
const ACT = {
  close() { if (UI.cur === 'result') return home(); if (UI.cur === 'help') S.seen = 1; UI.cur === 'one' ? UI.show('fish') : UI.close(); }, build: () => UI.show('build'), fish: () => UI.show('fish'), one: id => UI.show('one', id), hatch: () => UI.show('hatch'), quests: () => { daily(); UI.show('quests'); }, shop: () => UI.show('shop'), dive: () => UI.show('dive'), help: () => UI.show('help'), helpok() { S.seen = 1; UI.close(); UI.changed(); }, settings: () => UI.show('settings'),
  goal() { const k = UI.goal()[1]; k === 'palast' ? UI.building(S.b.find(b => b.t === 'palast')) : ACT[k](); },
  place(t) { UI.close(); City.mode = { t }; UI.toast('Tippe auf ein grünes Feld'); }, move() { const b = City.sel; UI.close(); City.mode = { b }; UI.toast('Tippe auf den neuen Platz'); }, cancel() { City.mode = null; },
  up() { if (upgrade(City.sel)) { snd('build'); UI.changed(); } }, skip() { if (skip(City.sel)) { snd('wow'); UI.changed(); } },
  sel(id, v) { S.sel = [id, +v]; UI.changed(); }, craft(id, v) { if (craft(id, +v)) { snd('wow'); UI.toast(`${VAR[+v + 1].n}: ${FISH[FID[id]].n}`); UI.changed(); } }, level(id) { if (levelFish(id)) { snd('chest'); UI.changed(); } }, star(id) { const p = claimStar(id); if (p) { snd('chest'); UI.toast(`+${p} Perlen`); UI.changed(); } }, col() { if (claimCol()) { snd('wow'); UI.changed(); } },
  h(w, k) { const out = hatch(+w, +k); if (out.length) { UI.hatchShow(out, +w); UI.changed(); } }, hclose() { $('#hatch').hidden = true; UI.changed(); },
  gift() { const g = claimGift(); if (g) { snd('chest'); UI.changed(); } }, quest(i) { if (claimQuest(+i)) { snd('chest'); UI.changed(); } },
  potion(k) { const p = POTIONS[k]; if (S.coins < p.coins) return; S.coins -= p.coins; S.pot[k] = Math.max(now(), S.pot[k]) + 6e5; snd('star'); UI.changed(); }, crab() { if (S.pearls < 150 || S.builders > 2) return; S.pearls -= 150; S.builders = 3; snd('wow'); UI.changed(); }, head() { if (S.pearls < 8) return; S.pearls -= 8; S.head++; snd('star'); UI.changed(); },
  buy(kind, k) { const o = { hat: HATS, trail: TRAILS, skin: SKINS }[kind], own = S[kind + 's']; if (own.includes(k) || S.pearls < o[k].p) return; S.pearls -= o[k].p; own.push(k); S[kind] = k; snd('wow'); UI.changed(); }, wear(kind, k) { S[kind] = S[kind] === k ? '' : k; UI.changed(); },
  world(i) { S.world = +i; UI.changed(); }, go: m => go(m === 'on'), again() { UI.close(); Sound.mode = 'dive'; dive.banked = false; dive.spawn(); giant(); }, home, leave() { if (!dive.me.dead) { dive.me.dead = true; bank(''); } }, nova: () => dive?.nova(),
  set(k, v) { S.set[k] = v === 'true' ? true : v === 'false' ? false : k === 'size' ? +v : v; UI.changed(); stick.place(); }, name() { S.name = fresh().name; UI.changed(); },
  export() { const e = $('#code'); e.value = btoa(JSON.stringify(S)); e.select(); navigator.clipboard?.writeText(e.value).then(() => UI.toast('Code kopiert'), () => UI.toast('Code markiert, jetzt kopieren')); }, import() { let o = null; try { o = clean(JSON.parse(atob($('#code').value.trim()))); } catch { } if (!o) return UI.toast('Dieser Code ist ungültig'); S = o; daily(); UI.changed(); UI.close(); UI.toast('Spielstand geladen'); Cloud.push(true); }, none() { } };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (!dive) snd('tap'); const [a, ...r] = b.dataset.a.split(':'); ACT[a]?.(...r); });
// --- Joystick: eigene Bildschirmhälfte, frei oder fest ---
const stick = {
  id: null, ox: 0, oy: 0, R: 62,
  place() { const s = S.set; this.R = 62 * s.size; $('#stick').style.setProperty('--R', this.R + 'px'); document.documentElement.dataset.side = s.side; if (this.id === null) { const m = this.R + 42; this.ox = s.side === 'left' ? m : W - m; this.oy = H - m - 14; this.show(); } },
  show(x = 0, y = 0) { const e = $('#stick'); e.style.transform = `translate(${this.ox}px,${this.oy}px)`; e.firstElementChild.style.transform = `translate(${x}px,${y}px)`; },
  start(e) { const left = e.clientX < W / 2; if (this.id !== null || left !== (S.set.side === 'left')) return; if (S.set.stick === 'fixed' && Math.hypot(e.clientX - this.ox, e.clientY - this.oy) > this.R * 2) return; this.id = e.pointerId; if (S.set.stick === 'free') { this.ox = clamp(e.clientX, this.R, W - this.R); this.oy = clamp(e.clientY, this.R, H - this.R); } this.move(e); },
  move(e) { if (e.pointerId !== this.id) return; let x = e.clientX - this.ox, y = e.clientY - this.oy, d = Math.hypot(x, y); if (d > this.R) { x *= this.R / d; y *= this.R / d; } this.show(x, y); const q = Math.min(1, d / this.R), a = Math.atan2(y, x), p = q < .12 ? 0 : q; this.x = Math.cos(a) * p; this.y = Math.sin(a) * p; },
  end(e) { if (e && e.pointerId !== this.id) return; this.id = null; this.x = this.y = 0; this.place(); }, x: 0, y: 0 };
const pts = new Map; let moved = 0, pinch = 0;
cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch { } if (dive) return stick.start(e); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; pinch = 0; });
cv.addEventListener('pointermove', e => { if (dive) return stick.move(e); const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.hypot(dx, dy); pts.set(e.pointerId, [e.clientX, e.clientY]); if (moved < 9) return; City.touched = true; const lim = gridSize() * TW / 2; if (pts.size === 1) { City.x = clamp(City.x - dx / City.z, -lim, lim); City.y = clamp(City.y - dy / City.z, -60, gridSize() * TH + 60); } else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(d / pinch); pinch = d; } });
const zoom = k => { City.touched = true; City.z = clamp(City.z * k, City.min * .7, 2.2); };
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => { stick.end(e); if (pts.delete(e.pointerId) && !dive && !pts.size && moved < 9 && t === 'pointerup') City.tap(e.clientX, e.clientY, W, H); pinch = 0; });
cv.addEventListener('wheel', e => { if (!dive) zoom(e.deltaY < 0 ? 1.1 : .9); e.preventDefault(); }, { passive: false });
const nv = $('#nova'), bo = $('#boost'); bo.addEventListener('pointerdown', e => { bo.setPointerCapture(e.pointerId); inp.boost = true; }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) bo.addEventListener(t, () => inp.boost = false);
addEventListener('keydown', e => { if (/TEXTAREA|INPUT/.test(e.target.tagName)) return; keys.add(e.code); if (e.code === 'Escape') { if (City.mode) City.mode = null; else if (!$('#hatch').hidden) ACT.hclose(); else if (UI.cur) ACT.close(); } if (dive && (e.code === 'KeyE' || e.code === 'Enter')) dive.nova(); if (dive && /Arrow|Space/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); inp.boost = false; }); addEventListener('contextmenu', e => { if (e.target.id !== 'code') e.preventDefault(); });
// --- Schleife ---
let quality = 1, slow = 0;                                  // langsame Geräte bekommen weniger Bildpunkte
function size(e) { W = innerWidth; H = innerHeight; DPR = Math.min(2, devicePixelRatio || 1) * quality; if (W * H * DPR * DPR > 3.6e6) DPR = Math.sqrt(3.6e6 / W / H); const q = Math.min(2, devicePixelRatio || 1); ov.width = W * q; ov.height = H * q; ov.q = q; GFX.size(W, H, DPR); if (e) City.touched = false; stick.place(); }
addEventListener('resize', size);
function hud() {
  const m = dive.me, r = dive.run, [on, s] = rushLeft(), t = Math.ceil(s); $('#rush').textContent = on ? `Sternenregen! ${t} s` : `Sternenregen in ${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`; $('#rush').classList.toggle('on', on); $('#rc').textContent = num(r.coins); $('#re').textContent = num(r.eggs); bo.style.setProperty('--e', m.e + '%'); bo.classList.toggle('tired', !!m.tired); nv.style.setProperty('--e', (m.nova > 0 ? m.nova / 6.5 * 100 : m.power) + '%'); nv.classList.toggle('full', m.power >= 100); nv.classList.toggle('live', m.nova > 0); const mu = dive.mult(); $('#chain').textContent = mu > 1 ? `Kette ×${mu}` : ''; $('#chain').className = 'c' + mu; Sound.heat = on || m.nova > 0 ? 1 : 0; Sound.danger = dive.danger;
  const b = dive.board(), i = b.findIndex(x => x.me), top = b.slice(0, 5); if (i > 4) top[4] = b[i]; $('#board').replaceChildren(...top.map(x => { const d = document.createElement('li'); if (x.me) d.className = 'me'; if (x.real) d.className = 'real'; d.innerHTML = '<i></i><span></span><b></b>'; d.children[0].textContent = b.indexOf(x) + 1; d.children[1].textContent = x.me ? 'Du' : x.n; d.children[2].textContent = num(x.m); return d; }));
  if (online_) $('#status').textContent = dive.net.dead ? 'Verbindung weg, du spielst offline weiter' : `Online, ${dive.others.size + 1} ${dive.others.size ? 'Spieler' : 'Spieler, lade Freunde ein'}`; if (dive.net.dead) { dive.net = offline(); dive.others.clear(); online_ = false; }
}
const full = () => !$('#hatch').hidden;                      // die Stadt ist ganz verdeckt
const edge = $('#edge'); let edgeS = '';
function edges() { const m = dive.me, [k, a] = m.dead ? ['dead', .6] : m.nova > 0 ? ['nova', Math.min(1, m.nova) * .5] : ['dang', dive.danger > .05 ? dive.danger * (.6 + Math.sin(dive.t * 7) * .15) : 0], s = k + a.toFixed(2); if (s !== edgeS) { edgeS = s; edge.className = k; edge.style.opacity = a; } }
// Erste Tauchgänge: ein Hinweis nach dem anderen, bis man es selbst gemacht hat
const COACH = [['Zieh den Joystick, um zu schwimmen', (d, I) => Math.hypot(I.x, I.y) > .4 ? 1.2 : 0], ['Schwimm in die leuchtenden Kugeln, dann wächst du', d => d.run.food > 7 ? 9 : 0], ['Halte Boost gedrückt für mehr Tempo', d => d.me.boost ? 1 : 0], ['Grüne Zahl: friss ihn! Rote Zahl: schwimm weg!', d => d.run.fish > 0 ? 9 : 0], ['Der gelbe Pfeil führt dich zu einem Stern', d => d.run.eggs > 0 ? 9 : 0], ['Ist der Kreis voll, tippe auf Nova', d => d.run.nova > 0 ? 9 : 0]]; let coachT = 0;
function coach(dt, I) { const e = $('#coach'), c = COACH[S.tut], show = c && !dive.me.dead && !UI.cur; e.hidden = !show; if (!show) return; if (e.textContent !== c[0]) { e.textContent = c[0]; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } if ((coachT += c[1](dive, I) * dt) > 1.2 || c[1](dive, I) > 5) { coachT = 0; S.tut++; snd('coin'); save(); } }
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1e3 || .016); last = t; sinceRest += dt; slow = clamp(slow + (dt > .024 ? dt : -dt * 2), 0, 3); if (slow >= 3) { slow = 0; if (quality > .65) { quality *= .8; size(); } else LOW.on = true; }
  cx.setTransform(ov.q, 0, 0, ov.q, 0, 0); cx.clearRect(0, 0, W, H);
  if (dive) { const kx = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0), ky = (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0), k = Math.hypot(kx, ky) || 1; const I = { x: kx || ky ? kx / k : stick.x, y: kx || ky ? ky / k : stick.y, boost: inp.boost || keys.has('Space') }; dive.step(dt, I); Sea.get(dive.w).draw(dive, W, H, DPR, dt); edges(); coach(dt, I); }
  else if (!full()) City.draw(cx, W, H, ov.q, dt);
  if ((hudT += dt) > .25) { hudT = 0; if (dive) hud(); else { const d = tickCity(); if (d.length) { snd('wow'); UI.toast(`Fertig: ${BUILD[d[0].t].n} Stufe ${d[0].l}`); UI.changed(); } const l = $('#left'); if (l && City.sel?.at) l.textContent = dur((City.sel.at - now()) / 1e3); } $('#cancel').hidden = !City.mode; }
}
load(); daily();
try { GFX.init(cv); } catch { document.body.innerHTML = '<p class="nogl">Dein Browser kann gerade kein 3D zeigen. Schliess andere Tabs und lade neu, oder nimm einen aktuellen Browser.</p>'; throw new Error('kein WebGL'); }
size(); UI.top(); setInterval(() => { daily(); save(); Cloud.push(); if (!dive) UI.top(); }, 5000); for (const e of ['pagehide', 'visibilitychange']) addEventListener(e, () => { save(); Cloud.push(true); });
if (!S.seen) UI.show('help'); Cloud.start(); document.fonts?.load('600 20px Fredoka'); requestAnimationFrame(frame);
if ('serviceWorker' in navigator && !window.claude && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
