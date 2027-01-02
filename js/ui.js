// Menüs und Knöpfe.
const $ = s => document.querySelector(s), icon = (n, k = '') => `<svg class="i ${k}"><use href="#i-${n}"/></svg>`;
const price = (c, p) => c ? `${icon('shell')}${num(c)}` : `${icon('pearl')}${num(p)}`;
const btn = (act, label, off = '', cls = '') => `<button class="b ${cls}" data-a="${act}" ${off ? 'disabled' : ''}>${label}</button>${off ? `<small class="why">${off}</small>` : ''}`;
const UI = {
  cur: null, args: [],
  shell(c, x, y, r) { c.fillStyle = '#ff8fb8'; c.beginPath(); c.moveTo(x, y + r); for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.12 - i / 8 * 1.24) * -1; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * (i % 2 ? 1.05 : .93)); } c.closePath(); c.fill(); c.strokeStyle = '#9c2f62'; c.lineWidth = 2; c.stroke(); for (const k of [-.5, 0, .5]) { c.beginPath(); c.moveTo(x, y + r); c.lineTo(x + k * r, y - r * .6); c.stroke(); } },
  toast(t) { const e = $('#toast'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); },
  float(t, x, y, col, big) { const e = document.createElement('b'); e.className = big ? 'float big' : 'float'; e.textContent = t; e.style.cssText = `left:${x}px;top:${y}px;${col ? 'color:' + col : ''}`; $('#floats').append(e); setTimeout(() => e.remove(), 1100); },
  banner(t, small) { const e = $('#banner'); e.textContent = t; e.className = ''; void e.offsetWidth; e.className = small ? 'on small' : 'on'; },
  changed() { save(); this.top(); if (this.cur) this.show(this.cur, ...this.args); },
  top() {
    const a = xpTotal(S.lvl - 1), b = xpTotal(S.lvl); $('#lv').textContent = S.lvl; $('#xp i').style.width = clamp((S.xp - a) / (b - a) * 100, 0, 100) + '%'; $('#coins').textContent = num(S.coins); $('#pearls').textContent = num(S.pearls); $('#eggs').textContent = num(S.eggs.reduce((x, y) => x + y)); $('#crabs').textContent = `${S.builders - busy()}/${S.builders}`;
    const dots = { hatch: S.eggs.some(Boolean), quests: S.giftDay !== today() || S.quests.some(q => !q.done && q.have >= q.need), fish: Object.keys(S.fish).some(canStar) || colCount() >= colNeed(), build: Object.keys(BUILD).some(t => !canBuild(t)) }; for (const k in dots) $(`nav [data-a="${k}"]`).classList.toggle('dot', dots[k]);
    $('#goal span').textContent = this.goal()[0];
  },
  goal() {                                                  // immer ein klares nächstes Ziel
    if (S.eggs.some(Boolean) && S.hatched < 5) return ['Erwecke deine ersten Sterne', 'hatch'];
    if (!S.fish[S.sel[0]].m) return ['Mach deinen ersten Tauchgang', 'dive'];
    for (const t of Object.keys(BUILD)) if (!count(t) && (BUILD[t].need || 1) <= palace()) return [`Baue: ${BUILD[t].n}`, 'build'];
    if (S.quests.some(q => !q.done && q.have >= q.need)) return ['Hol dir deine Belohnung ab', 'quests'];
    const p = S.b.find(b => b.t === 'palast'), w = WORLDS.find(w => w.need > palace());
    if (p.at) return [`Palast Stufe ${p.l + 1} ist im Bau`, 'dive']; if (p.l < MAXL) return [`Palast auf Stufe ${p.l + 1} für ${num(costOf('palast', p.l + 1))} Muscheln` + (w?.need === p.l + 1 ? `, öffnet ${w.n}` : ''), 'palast'];
    return [`Sammle alle Fische: ${colCount()} von ${LIVE.length * 4}`, 'fish'];
  },
  show(name, ...args) { const same = this.cur === name, y = same ? $('#body').scrollTop : 0; this.cur = name; this.args = args; const [title, html] = this.pages[name].call(this, ...args); $('#title').textContent = title; $('#body').innerHTML = html; $('#sheet').hidden = false; $('#body').scrollTop = y; if (!same) { $('#sheet').classList.remove('in'); void $('#sheet').offsetWidth; $('#sheet').classList.add('in'); } this.paint(); },
  close() { this.cur = null; $('#sheet').hidden = true; City.sel = null; },
  building(b) { City.sel = b; this.show('building', b); },
  paint(root = $('#body')) {
    for (const k of root.querySelectorAll('canvas')) { const d = k.dataset, c = k.getContext('2d'), w = k.width, h = k.height; c.clearRect(0, 0, w, h);
      if (d.f) paintFish(c, d.f, +d.v || 0, w * .5, h * (d.hat ? .58 : .5), Math.min(w * .36, h * .5), { sil: d.sil === '1', wag: 0, hat: d.hat });
      if (d.b) { const s = Math.min(w, h); d.b === 'palast' ? c.drawImage(building(d.b, +d.l || 1), (w - s * .88) / 2, 0, s * .88, s) : c.drawImage(building(d.b, +d.l || 1), 90, 250, 420, 420, (w - s) / 2, 0, s, s); } if (d.d) c.drawImage(deco(d.d, 1), 0, 0, w, h); if (d.e) { shine(c, w / 2, h / 2, h * .5, WORLDS[d.e].ec[1], .9); starAt(c, w / 2, h / 2, h * .28, WORLDS[d.e].ec); }; }
  },
  fishCv: (id, v = 0, sil = 0, w = 220, h = 150, hat = '') => `<canvas width="${w}" height="${h}" data-f="${id}" data-v="${v}" data-sil="${sil ? 1 : 0}" ${hat ? `data-hat="${hat}"` : ''}></canvas>`,
  pages: {
    build() {
      const card = (t, B) => { const no = canBuild(t); return `<article><canvas width="180" height="180" data-b="${t}"></canvas><h3>${B.n} <small>${count(t)}/${B.need > palace() ? 0 : B.max(palace())}</small></h3><p>${B.t}</p>${btn('place:' + t, price(costOf(t, 1)), no)}</article>`; };
      return ['Bauen', `<div class="grid">${Object.entries(BUILD).filter(([t]) => t !== 'palast').map(a => card(...a)).join('')}</div><h2>Schmuck</h2><p class="note">Jedes Schmuckstück bringt 1 % mehr Muscheln beim Tauchen, bis 25 %.</p><div class="grid s">${Object.entries(DECO).map(([t, d]) => `<article><canvas width="140" height="140" data-d="${t}"></canvas><h3>${d.n}</h3>${btn('place:' + t, price(d.coins, d.pearls), S.coins < (d.coins || 0) || S.pearls < (d.pearls || 0) ? 'Zu wenig' : '')}</article>`).join('')}</div>`];
    },
    building(b) {
      if (DECO[b.t]) return [DECO[b.t].n, `<div class="row">${btn('move', 'Verschieben', '', 'alt')}</div>`];
      const B = BUILD[b.t], no = canUp(b), left = (b.at - now()) / 1e3, cost = b.at ? skipCost(b) : 0;
      return [`${B.n}${b.l ? ', Stufe ' + b.l : ''}`, `<div class="two"><canvas width="260" height="260" data-b="${b.t}" data-l="${Math.max(1, b.l)}"></canvas><div><p>${B.t}</p>${b.l ? `<p class="eff">${B.e(b.l)}</p>` : ''}${b.l < MAXL ? `<p class="eff next">Stufe ${b.l + 1}: ${B.e(b.l + 1)}</p>` : ''}
        ${b.at ? `<p>Fertig in <b id="left">${dur(left)}</b></p>${btn('skip', cost ? 'Jetzt fertig ' + price(0, cost) : 'Jetzt fertig, gratis', S.pearls < cost ? 'Zu wenig Perlen' : '')}` : b.l < MAXL ? `<p>Bauzeit ${dur(timeOf(b.t, b.l + 1))}</p>${btn('up', 'Ausbauen ' + price(costOf(b.t, b.l + 1)), no)}` : '<p>Höchste Stufe erreicht.</p>'} ${btn('move', 'Verschieben', '', 'alt')}</div></div>`];
    },
    fish(f = 'all') {
      const list = [...LIVE, ...FISH.filter(f => f.soon)], need = colNeed(), have = colCount();
      return ['Deine Fische', `<div class="strip"><div><b>${have} von ${LIVE.length * 4} gesammelt</b><div class="bar"><i style="width:${Math.min(100, have / need * 100)}%"></i></div><small>Bei ${need}: dauerhaft +10 % Wunschkraft, +5 % Wachstum und 5 Perlen</small></div>${btn('col', 'Abholen', have < need ? ' ' : '')}</div>
      <div class="grid fish">${list.map(f => { const o = S.fish[f.id], got = o?.n.some(Boolean); return `<button class="card ${S.sel[0] === f.id ? 'sel' : ''}" style="--r:${RAR[f.r].c}" ${got ? `data-a="one:${f.id}"` : 'disabled'}><h3>${got ? f.n : f.soon ? 'Kommt später' : '???'}</h3><em>${RAR[f.r].n}</em>${this.fishCv(f.id, got ? Math.max(0, o.n.findLastIndex(Boolean)) : 0, !got)}<span>${got ? `Stufe ${o.l}${canStar(f.id) ? ' <b class="new">Belohnung</b>' : ''}` : f.soon ? f.n : 'Unbekannt'}</span><div class="vars">${VAR.map((v, i) => `<i style="${o?.n[i] ? `background:${v.c}` : ''}"></i>`).join('')}</div></button>`; }).join('')}</div>`];
    },
    one(id) {
      const f = FISH[FID[id]], o = S.fish[id], sv = S.sel[0] === id ? S.sel[1] : Math.max(0, o.n.findLastIndex(Boolean)), no = canLevel(id), st = STARS[o.s];
      return [f.n, `<div class="two"><div class="pool" style="--r:${RAR[f.r].c}"><em>${RAR[f.r].n}</em>${this.fishCv(id, look(sv), 0, 420, 280, S.hat)}</div><div>
        <dl><dt>Stufe</dt><dd>${o.l}</dd><dt>Wachstum</dt><dd>${growth(id, sv).toFixed(1).replace('.', ',')}×</dd><dt>Tempo</dt><dd>${Math.round(speed(id) * 100)} %</dd><dt>Startgrösse</dt><dd>${num(startMass(id, sv))}</dd></dl>
        ${btn('level:' + id, o.l < 20 ? `Stufe ${o.l + 1}: ${price(lvCoins(id))} und ${lvDup(id)} Doppelte` : 'Höchste Stufe', no)}</div></div>
        <div class="grid v">${VAR.map((v, i) => `<article class="${S.sel[0] === id && S.sel[1] === i ? 'sel' : ''}">${this.fishCv(id, i, !o.n[i], 200, 120)}<h3 style="color:${v.c}">${v.n}</h3><p>${o.n[i]} Stück</p>${o.n[i] ? btn(`sel:${id}:${i}`, S.sel[0] === id && S.sel[1] === i ? 'Ausgewählt' : 'Auswählen', '', S.sel[0] === id && S.sel[1] === i ? 'on' : 'alt') : ''}${i < 3 && o.n[i] ? btn(`craft:${id}:${i}`, `${CRAFT} zu 1 ${VAR[i + 1].n}`, o.n[i] < CRAFT ? `${o.n[i]} von ${CRAFT}` : '') : ''}</article>`).join('')}</div>
        <div class="strip"><div><b>Meisterschaft ${o.s} von 5</b><div class="bar"><i style="width:${st ? Math.min(100, o.m / st * 100) : 100}%"></i></div><small>${st ? `Gesammelte Grösse ${num(o.m)} von ${num(st)}` : 'Gemeistert'}</small></div>${st ? btn('star:' + id, price(0, (o.s + 1) * 3), canStar(id) ? '' : ' ') : ''}</div>`];
    },
    hatch() {
      return ['Sterne erwecken', `<div class="grid w">${WORLDS.map((w, i) => `<article><canvas width="160" height="160" data-e="${i}"></canvas><h3>${w.egg}</h3><p>${num(S.eggs[i])} Stück, Wunschkraft ${luck(i).toFixed(1).replace('.', ',')}×</p><div class="row">${btn(`h:${i}:1`, '1 Stern', S.eggs[i] ? '' : ' ')}${btn(`h:${i}:10`, `${Math.min(10, Math.max(2, S.eggs[i]))} Sterne`, S.eggs[i] > 1 ? '' : ' ')}</div>${S.eggs[i] > 50 ? btn(`h:${i}:100`, `${Math.min(100, S.eggs[i])} Sterne`, '', 'alt') : ''}</article>`).join('')}</div>
      <div class="strip"><div><b>Sicher Episch oder besser in höchstens ${Math.max(1, PITY - S.pity)} Sternen</b><div class="bar"><i style="width:${S.pity / PITY * 100}%"></i></div></div></div>
      <h2>Chancen mit deiner Wunschkraft</h2><p class="note">Für einen Riffstern. Sterne gibt es nur durchs Spielen, nie gegen Geld.</p><div class="odds">${odds(0).map(([f, p]) => `<span style="--r:${RAR[f.r].c}">${S.fish[f.id] ? f.n : '???'} <b>1 zu ${1 / p < 10 ? (1 / p).toFixed(1).replace('.', ',') : num(1 / p)}</b></span>`).join('')}</div>`];
    },
    quests() {
      const g = S.giftDay === today(); return ['Aufgaben', `<h2>Tagesgeschenk</h2><div class="gifts">${GIFTS.map((x, i) => { const n = S.gift % 7, done = g ? i < (n || 7) : i < n; return `<div class="${done ? 'done' : !g && i === n ? 'sel' : ''}"><b>${i + 1}</b>${x.coins ? price(x.coins) : x.pearls ? price(0, x.pearls) : icon('star') + x.eggs}</div>`; }).join('')}</div>${btn('gift', g ? 'Morgen wieder' : 'Geschenk öffnen', g ? 'Kein Tag geht verloren, auch wenn du mal pausierst.' : '')}
      <h2>Heute</h2>${S.quests.map((q, i) => `<div class="strip"><div><b>${QUESTS[q.k][0].replace('{}', num(q.need))}</b><div class="bar"><i style="width:${Math.min(100, q.have / q.need * 100)}%"></i></div><small>${q.done ? 'Erledigt' : `${num(Math.min(q.have, q.need))} von ${num(q.need)}`}</small></div>${q.done ? '' : btn('quest:' + i, `${price(questCoins())} ${price(0, 3)}`, q.have < q.need ? ' ' : '')}</div>`).join('')}<h2>Rekorde</h2><dl><dt>Grösster Fisch</dt><dd>${num(S.best)}</dd><dt>Sterne erweckt</dt><dd>${num(S.hatched)}</dd></dl>`];
    },
    shop() {
      const wear = (o, kind, own, cur) => Object.entries(o).map(([k, h]) => `<article>${kind !== 'trail' ? this.fishCv(S.sel[0], kind === 'skin' ? 4 + SK.indexOf(k) : look(), 0, 200, 160, kind === 'hat' ? k : '') : `<div class="trail ${k}"><i></i><i></i><i></i><i></i></div>`}<h3>${h.n}</h3>${own.includes(k) ? btn(`wear:${kind}:${k}`, cur === k ? 'Ablegen' : 'Anlegen', '', cur === k ? 'on' : 'alt') : btn(`buy:${kind}:${k}`, price(0, h.p), S.pearls < h.p ? 'Zu wenig Perlen' : '')}</article>`).join('');
      return ['Laden', `<h2>Tränke</h2><div class="grid">${Object.entries(POTIONS).map(([k, p]) => { const l = S.pot[k] - now(); return `<article class="pot"><svg class="big ${k}"><use href="#i-potion"/></svg><h3>${p.n}</h3><p>${l > 0 ? 'Wirkt noch ' + dur(l / 1e3) : p.t}</p>${btn('potion:' + k, price(p.coins), S.coins < p.coins ? 'Zu wenig Muscheln' : '')}</article>`; }).join('')}<article class="pot"><svg class="big"><use href="#i-crab"/></svg><h3>Dritter Baukrebs</h3><p>Baue drei Dinge gleichzeitig, für immer</p>${S.builders > 2 ? '<p class="eff">Gehört dir</p>' : btn('crab', price(0, 150), S.pearls < 150 ? 'Zu wenig Perlen' : '')}</article><article class="pot"><svg class="big"><use href="#i-up"/></svg><h3>Riesenstart</h3><p>Nächster Tauchgang startet 10-mal so gross${S.head ? `, ${S.head} bereit` : ''}</p>${btn('head', price(0, 8), S.pearls < 8 ? 'Zu wenig Perlen' : '')}</article></div>
      <h2>Skins</h2><p class="note">Passen auf jeden Fisch und verändern nur das Aussehen.</p><div class="grid">${wear(SKINS, 'skin', S.skins, S.skin)}</div><h2>Hüte</h2><div class="grid">${wear(HATS, 'hat', S.hats, S.hat)}</div><h2>Spuren</h2><div class="grid">${wear(TRAILS, 'trail', S.trails, S.trail)}</div>
      <h2>Perlen kaufen</h2><p class="note">Noch nicht aktiv. Die Preise sind Vorschläge, es wird nichts verrechnet. Perlen bekommst du schon jetzt gratis durch Aufgaben, Stufen und Meisterschaften.</p><div class="grid">${PACKS.map(([n, p, c]) => `<article class="pot"><svg class="big"><use href="#i-pearl"/></svg><h3>${n}</h3><p>${p ? p + ' Perlen' : 'Täglich Perlen und ein eigener Hut'}</p>${btn('none', c, 'Kommt später')}</article>`).join('')}</div>`];
    },
    dive() {
      return ['Wohin tauchst du?', `<div class="grid w">${WORLDS.map((w, i) => `<button class="world ${S.world === i ? 'sel' : ''}" style="background:linear-gradient(${w.sky})" ${w.need > palace() ? 'disabled' : `data-a="world:${i}"`}><h3>${w.n}</h3><p>${w.need > palace() ? `Öffnet mit Palast Stufe ${w.need}` : w.t}</p></button>`).join('')}</div>
      <div class="strip me">${this.fishCv(S.sel[0], look(), 0, 240, 150, S.hat)}<div><b>${FISH[FID[S.sel[0]]].n}</b><small>Wachstum ${growth().toFixed(1).replace('.', ',')}×, Start ${num(startMass() * (S.head ? 10 : 1))}</small></div>${btn('fish', 'Wechseln', '', 'alt')}</div>
      <div class="row go">${btn('go:off', 'Offline spielen')}${btn('go:on', 'Online spielen', '', 'on')}</div><p class="note">Online triffst du echte Mitspieler. Dein Name dort: <b>${nameOf(S.name)}</b></p><h2>Kommende Welten</h2><div class="soon">${SOON.map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join('')}</div>`];
    },
    settings() {
      const s = S.set, sw = (k, v, l) => `<button class="seg ${String(s[k]) === v ? 'sel' : ''}" data-a="set:${k}:${v}">${l}</button>`, row = (t, h, n = '') => `<div class="strip"><div><b>${t}</b>${n ? `<small>${n}</small>` : ''}</div><div class="segs">${h}</div></div>`;
      return ['Einstellungen', row('Joystick', sw('side', 'left', 'Links') + sw('side', 'right', 'Rechts'), 'Der Boost-Knopf liegt auf der anderen Seite') + row('Joystick-Art', sw('stick', 'free', 'Wo du tippst') + sw('stick', 'fixed', 'Fester Platz')) + row('Joystick-Grösse', sw('size', '0.8', 'Klein') + sw('size', '1', 'Mittel') + sw('size', '1.3', 'Gross')) + row('Musik', sw('music', 'true', 'An') + sw('music', 'false', 'Aus')) + row('Klänge', sw('sound', 'true', 'An') + sw('sound', 'false', 'Aus')) + row('Effekte', sw('fx', 'true', 'Voll') + sw('fx', 'false', 'Sparsam'), 'Sparsam, falls das Spiel ruckelt') + row('Pausen-Erinnerung', sw('rest', 'true', 'An') + sw('rest', 'false', 'Aus'), 'Alle 30 Minuten ein kurzer Hinweis') + row('Online-Name', btn('name', 'Neu würfeln', '', 'alt'), nameOf(S.name)) +
      `<h2>Spielstand</h2><p class="note" id="cloud">${Cloud.text()}</p><textarea id="code" rows="3" spellcheck="false" aria-label="Spielstand-Code" placeholder="Code hier einfügen"></textarea><div class="row">${btn('export', 'Code erzeugen', '', 'alt')}${btn('import', 'Code laden', '', 'alt')}</div><p class="note">Mit dem Code nimmst du deinen Fortschritt auf ein anderes Gerät mit. Laden ersetzt den Stand hier.</p>`];
    },
    result(r) {
      return [r.by ? `Gefressen von ${r.by}` : 'Zurück in der Stadt', `<p class="note">${r.by ? 'Nichts ist verloren: alles Gesammelte gehört dir.' : 'Alles Gesammelte ist in deiner Stadt.'}</p>${r.rec ? '<p class="rec">Neuer Rekord!</p>' : ''}<div class="loot"><div>${icon('shell')}<b>+${num(r.coins)}</b>Muscheln</div><div>${icon('star')}<b>+${num(r.eggs)}</b>Sterne</div><div>${icon('up')}<b>${num(r.top)}</b>Grösse</div><div>${icon('fish')}<b>${num(r.fish)}</b>Fische</div><div>${icon('chain')}<b>×${r.chain || 1}</b>Kette</div></div>${r.up ? `<p class="rec">Taucher-Stufe ${S.lvl}! +${r.up * 3} Perlen</p>` : ''}<div class="row go">${r.by ? btn('again', 'Nochmal') : ''}${btn('home', 'Zur Stadt', '', r.by ? 'alt' : '')}</div>`];
    }},
  hatchShow(out, w) {
    const e = $('#hatch'); e.hidden = false; e.className = 'shake'; e.innerHTML = `<canvas width="360" height="360" data-e="${w}"></canvas>`; this.paint(e); snd('shake');
    setTimeout(() => { const top = out.at(-1), many = out.length > 1, g = new Map; for (const o of out) { const k = o.id + o.v; const x = g.get(k); if (x) { x.n++; x.neu ||= o.neu; } else g.set(k, { ...o, n: 1 }); } const list = [...g.values()].reverse();
      e.className = 'open r' + FISH[FID[top.id]].r; e.innerHTML = `<div class="burst"></div><div class="flash"></div><div class="${many ? 'many' : 'single'}">${list.map((o, i) => { const f = FISH[FID[o.id]]; return `<div style="--r:${RAR[f.r].c};animation-delay:${Math.min(1.2, i * .06)}s">${o.neu ? '<b class="new">Neu</b>' : ''}${this.fishCv(o.id, o.v, 0, many ? 180 : 420, many ? 120 : 280)}<h3>${o.v ? VAR[o.v].n + ': ' : ''}${f.n}${o.n > 1 ? ` ×${o.n}` : ''}</h3><small>${RAR[f.r].n}</small></div>`; }).join('')}</div><div class="row">${S.eggs[w] ? btn(`h:${w}:${many ? 10 : 1}`, 'Nochmal') : ''}${btn('hclose', 'Fertig', '', 'alt')}</div>`; this.paint(e); snd(FISH[FID[top.id]].r > 2 || top.v ? 'wow' : 'star'); }, 850);
  }};
