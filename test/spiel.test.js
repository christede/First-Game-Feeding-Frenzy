// Prüft Regeln und Wirtschaft ohne Browser: npm test
const test = require('node:test'), A = require('assert'), fs = require('fs'), vm = require('vm'), path = require('path');
function game() {
  const mem = {}, c = vm.createContext({ localStorage: { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } }, console, Date, Math });
  vm.runInContext(['data', 'save'].map(f => fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')).join('\n') + '\nfunction ev(s){return eval(s)}', c); return s => vm.runInContext(`ev(${JSON.stringify(s)})`, c);
}
const js = (g, s) => JSON.parse(g(`JSON.stringify(${s})`));
test('Spielstand übersteht Speichern und Laden', () => { const g = game(); g('S.coins=777;build("farm",0,0);save();S=fresh();load()'); A.equal(g('S.coins'), 717); A.equal(g('count("farm")'), 1); });
test('kaputte oder fremde Spielstände richten keinen Schaden an', () => {
  const g = game(); for (const x of ['null', '5', '{}', '{v:2}']) A.equal(g(`clean(${x})`), null);
  const s = js(g, 'clean({v:1,coins:-5,pearls:"x",eggs:"a",fish:{sardelle:{n:[1e99,-1],l:900},boese:{}},sel:["boese",0],b:[{t:"__proto__"},{t:"palast",l:99}],name:["<b>",1,2],hat:"<img>",quests:[{k:"constructor"}]})');
  A.equal(s.coins, 0); A.equal(s.pearls, 10); A.deepEqual(s.sel, ['sardelle', 0]); A.equal(s.fish.boese, undefined); A.equal(s.b.length, 1); A.equal(s.b[0].l, 8); A.equal(s.hat, ''); A.equal(s.quests.length, 0);
});
test('Bauen kostet, dauert und blockiert Krebse', () => { const g = game(); g('S.coins=1000'); A.ok(g('!!build("farm",0,0)')); A.equal(g('S.coins'), 940); A.equal(g('build("farm",0,0)'), false); A.ok(g('!!build("nest",1,0)')); A.equal(g('canUp(S.b[0])'), 'Alle Krebse bauen gerade'); g('S.b.forEach(b=>{if(b.at)b.at=1});tickCity()'); A.equal(g('lvlOf("farm")'), 1); A.equal(g('canUp(S.b[1])'), 'Braucht Palast Stufe 2'); });
test('Ernte ist gedeckelt und lässt sich nicht doppelt holen', () => { const g = game(); g('S.b.push({t:"farm",x:0,y:0,l:1,at:0,c:0})'); A.equal(g('collect(S.b[1])'), 320); A.equal(g('collect(S.b[1])'), 0); });
test('angegebene Ei-Chancen stimmen mit der Auslosung überein', () => { const g = game(); const o = js(g, 'odds(0).map(([f,p])=>[f.id,p])'); A.ok(Math.abs(o.reduce((a, x) => a + x[1], 0) - 1) < 1e-9); const r = js(g, '(()=>{const c={};for(let i=0;i<60000;i++){S.pity=0;const k=roll(0)[0];c[k]=(c[k]||0)+1}return c})()'); for (const [id, p] of o) if (p > .005) A.ok(Math.abs((r[id] || 0) / 60000 - p) < .15 * p + .002, id); });
test('Episch ist nach 40 Eiern sicher, nichts Kommendes schlüpft', () => { const g = game(); for (let i = 0; i < 25; i++) { g('S.pity=0;S.eggs[0]=40'); A.ok(js(g, 'hatch(0,40).map(o=>FISH[FID[o.id]])').some(f => f.r >= 3)); } A.ok(js(g, 'Object.keys(S.fish).every(i=>!FISH[FID[i]].soon)')); });
test('Verschmelzen behält eine gültige Auswahl', () => { const g = game(); g('S.fish.sardelle.n=[10,0,0,0]'); A.ok(g('craft("sardelle",0)')); A.deepEqual(js(g, 'S.sel'), ['sardelle', 1]); A.deepEqual(js(g, 'S.fish.sardelle.n'), [0, 1, 0, 0]); });
test('Tagesgeschenk nur einmal am Tag', () => { const g = game(); A.ok(g('!!claimGift()')); A.equal(g('claimGift()'), null); });
test('Alte Spielstände behalten ihre Fische', () => { const g = game(), s = js(g, 'clean({v:1,fish:{clown:{n:[7,2,0,0],l:5,m:9,s:1},chromis:{n:[1,0,0,0],l:1},tupfen:{n:[3,0,0,0],l:4}},sel:["clown",1]})'); A.deepEqual(s.fish.sardelle.n, [7, 2, 0, 0]); A.equal(s.fish.sardelle.l, 5); A.equal(s.fish.hering.n[0], 4); A.equal(s.fish.hering.l, 4); A.deepEqual(s.sel, ['sardelle', 1]); });
