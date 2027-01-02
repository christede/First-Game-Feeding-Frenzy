// Alle Inhalte des Spiels. Neue Fische, Welten oder Gebäude kommen hier dazu, ohne den Rest anzufassen.
const RAR = [
  { n: 'Gewöhnlich', c: '#5d7f95' }, { n: 'Ungewöhnlich', c: '#2c9a55' }, { n: 'Selten', c: '#1c78e0' },
  { n: 'Episch', c: '#9a3be0' }, { n: 'Legendär', c: '#e07a00' }, { n: 'Mythisch', c: '#d8234f' }];

// one: "1 zu N" beim Erwecken. g: Wachstum, s: Tempo. look: Aussehen für art.js
const FISH = [
  { id: 'clown', n: 'Clownfisch', r: 0, one: 4, g: 1, s: 1, look: { h: 46, c: '#ff8a1f', b: '#ffb35c', f: '#ff8a1f', pat: 'bands', p: '#fff', tail: 'round', edge: 1 } },
  { id: 'doktor', n: 'Blauer Doktorfisch', r: 0, one: 5, g: 1.05, s: 1.04, look: { h: 50, c: '#1f6bff', b: '#3f8dff', f: '#ffd52e', pat: 'mask', p: '#10205e', tail: 'fork' } },
  { id: 'chromis', n: 'Grüner Chromis', r: 0, one: 6, g: 1.1, s: 1.05, look: { h: 44, c: '#58d9a2', b: '#c8ffe2', f: '#8ff0c8', pat: 'scales', p: '#2fae80', tail: 'fork' } },
  { id: 'tupfen', n: 'Tupfenbarsch', r: 0, one: 8, g: 1.2, s: .98, look: { h: 52, c: '#f4f1e6', b: '#ffffff', f: '#e4dfcf', pat: 'spots', p: '#3b3b48', tail: 'fan' } },
  { id: 'feuergrundel', n: 'Feuergrundel', r: 0, one: 10, g: 1.25, s: 1.1, look: { h: 30, c: '#fff0c9', b: '#fff', f: '#ff4b2e', pat: 'half', p: '#ff5a36', tail: 'fan', sail: 1 } },
  { id: 'falter', n: 'Falterfisch', r: 1, one: 20, g: 1.4, s: 1.03, look: { h: 62, c: '#ffe14a', b: '#fff6b8', f: '#ffb300', pat: 'bands', p: '#2b2b3b', tail: 'fan', snout: 1 } },
  { id: 'kugel', n: 'Kugelfisch', r: 1, one: 28, g: 1.55, s: .92, look: { k: 'puffer', c: '#e8b04a', b: '#fff4d6', f: '#ffd98a', p: '#8a5a17' } },
  { id: 'papagei', n: 'Papageifisch', r: 1, one: 38, g: 1.6, s: 1.02, look: { h: 52, c: '#15c3b6', b: '#ff8fc0', f: '#ff5ea8', pat: 'scales', p: '#0b8f9e', tail: 'fork' } },
  { id: 'koffer', n: 'Kofferfisch', r: 1, one: 50, g: 1.75, s: .94, look: { h: 60, c: '#ffd21f', b: '#ffe985', f: '#ffb800', pat: 'spots', p: '#1e2a55', tail: 'round' } },
  { id: 'mandarin', n: 'Mandarinfisch', r: 1, one: 70, g: 1.85, s: 1.02, look: { h: 42, c: '#1566e0', b: '#15b8d8', f: '#ff6a1f', pat: 'waves', p: '#ff8a2b', tail: 'fan', sail: 1 } },
  { id: 'feuer', n: 'Rotfeuerfisch', r: 2, one: 140, g: 2.1, s: 1.0, look: { h: 44, c: '#c9352b', b: '#ffe3d1', f: '#e8644b', pat: 'bands', p: '#fff0e2', tail: 'fan', spikes: 1 } },
  { id: 'barra', n: 'Barrakuda', r: 2, one: 200, g: 2.2, s: 1.18, look: { h: 24, c: '#7d98ab', b: '#eef7fb', f: '#55707f', pat: 'line', p: '#3d5666', tail: 'fork', teeth: 1 } },
  { id: 'thun', n: 'Gelbflossen-Thun', r: 2, one: 280, g: 2.4, s: 1.2, look: { h: 42, c: '#234a8f', b: '#e8f1f8', f: '#ffcf24', pat: 'none', tail: 'moon' } },
  { id: 'schild', n: 'Meeresschildkröte', r: 2, one: 400, g: 2.7, s: .96, look: { k: 'turtle', c: '#8fbf5a', b: '#e9e0a8', f: '#79a84a', p: '#7a5a2c' } },
  { id: 'rochen', n: 'Adlerrochen', r: 2, one: 550, g: 2.8, s: 1.08, look: { k: 'ray', c: '#27456e', b: '#e6eef6', p: '#dbe9f7', spot: 1 } },
  { id: 'qualle', n: 'Mondqualle', r: 3, one: 1100, g: 3.3, s: 1.0, look: { k: 'jelly', c: '#c9b6ff', b: '#8fe6ff', p: '#f3c4ff' } },
  { id: 'schwert', n: 'Schwertfisch', r: 3, one: 1600, g: 3.5, s: 1.28, look: { h: 30, c: '#2b4f8a', b: '#dfeaf5', f: '#1d3763', pat: 'none', tail: 'moon', bill: 1 } },
  { id: 'delfin', n: 'Delfin', r: 3, one: 2200, g: 3.8, s: 1.24, look: { k: 'shark', h: 36, c: '#6fa3c9', b: '#eff8ff', f: '#5a8db3', beak: 1 } },
  { id: 'manta', n: 'Riesenmanta', r: 3, one: 3000, g: 4.1, s: 1.1, look: { k: 'ray', c: '#1b2440', b: '#f0f4fa', p: '#f0f4fa', horns: 1 } },
  { id: 'angler', n: 'Anglerfisch', r: 3, one: 4000, g: 4.4, s: .98, look: { h: 62, c: '#4a3550', b: '#7b5a78', f: '#2e2136', pat: 'none', tail: 'round', teeth: 2, lure: 1 } },
  { id: 'riffhai', n: 'Riffhai', r: 4, one: 7000, g: 5, s: 1.2, look: { k: 'shark', h: 36, c: '#78909c', b: '#f4f8fa', f: '#607682', tip: '#1d252b' } },
  { id: 'hammer', n: 'Hammerhai', r: 4, one: 10000, g: 5.5, s: 1.2, look: { k: 'shark', h: 36, c: '#8a8f7c', b: '#f2f0e2', f: '#70755f', hammer: 1 } },
  { id: 'orca', n: 'Orca', r: 4, one: 14000, g: 6, s: 1.22, look: { k: 'shark', h: 46, c: '#14181f', b: '#ffffff', f: '#14181f', orca: 1 } },
  { id: 'tiger', n: 'Tigerhai', r: 4, one: 20000, g: 6.6, s: 1.2, look: { k: 'shark', h: 42, c: '#6d8288', b: '#f5f2df', f: '#56696e', stripes: '#3a4a50' } },
  { id: 'walhai', n: 'Walhai', r: 5, one: 35000, g: 7.6, s: 1.1, look: { k: 'shark', h: 50, c: '#2f5d86', b: '#eef6fb', f: '#264d70', dots: '#dff2ff', calm: 1 } },
  { id: 'weiss', n: 'Weisser Hai', r: 5, one: 55000, g: 8.6, s: 1.26, look: { k: 'shark', h: 46, c: '#5b6e7c', b: '#ffffff', f: '#4b5c68', jaws: 1 } },
  { id: 'megalodon', n: 'Megalodon', r: 5, one: 100000, g: 10, s: 1.24, look: { k: 'shark', h: 56, c: '#3a3f4a', b: '#d9d2c6', f: '#2b2f38', jaws: 1, scars: 1 } },
  // Für kommende Updates: "soon" entfernen, dann sind sie in den Sternen.
  { id: 'mosa', n: 'Mosasaurus', r: 5, one: 150000, g: 12, s: 1.25, soon: 1, look: { k: 'shark', h: 42, c: '#3f7d4f', b: '#e6e3b0', f: '#2f6340', jaws: 1, ridge: 1 } },
  { id: 'robohai', n: 'Robo-Hai', r: 5, one: 200000, g: 13, s: 1.3, soon: 1, look: { k: 'shark', h: 44, c: '#9fb4c4', b: '#dfe9ef', f: '#ff6a3d', robo: 1 } }];
const FID = Object.fromEntries(FISH.map((f, i) => [f.id, i]));
const LIVE = FISH.filter(f => !f.soon);

const VAR = [{ n: 'Normal', g: 1, c: '#36b6ff' }, { n: 'Glut', g: 1.5, one: 50, c: '#ff6a1f' }, { n: 'Frost', g: 2.3, one: 600, c: '#7fe9ff' }, { n: 'Aurora', g: 3.6, one: 8000, c: '#c05bff' }];
const CRAFT = 10;                                        // so viele gleiche ergeben die nächste Stufe
const STARS = [5e3, 5e4, 5e5, 4e6, 3e7];                 // Meisterschaft: gesammelte Gesamtgrösse
const PITY = 40;                                         // spätestens so viele Sterne bis Episch

const WORLDS = [
  { id: 'riff', n: 'Korallenriff', need: 1, coin: 1, luck: 1, egg: 'Riffstern', ec: ['#ffe45c', '#ff8a1f'], sky: ['#0fa3cf', '#1450cc', '#35118f'], sand: '#ff9e7a', food: ['#ffd23f', '#ff5fa8', '#5dffb0'], t: 'Warm, hell, voller kleiner Fische' },
  { id: 'tief', n: 'Tiefsee', need: 3, coin: 2.2, luck: 3, egg: 'Tiefenstern', ec: ['#8affea', '#14a5c9'], sky: ['#2b2aa8', '#1a1266', '#0a0630'], sand: '#3a2a86', food: ['#7dffe0', '#9ab8ff', '#f7a8ff'], t: 'Dunkel und leuchtend, 3× Wunschkraft' },
  { id: 'eis', n: 'Eismeer', need: 5, coin: 4.5, luck: 8, egg: 'Polarstern', ec: ['#ffffff', '#ff8fe0'], sky: ['#4fc3e6', '#2a68cf', '#4a2299'], sand: '#c9e8ff', food: ['#ff7aa8', '#ffb04a', '#ff5b6e'], t: 'Kristalle und Giganten, 8× Wunschkraft' }];
const SOON = [['Urzeitmeer', 'Dinosaurier wie der Mosasaurus'], ['Robo-Werft', 'Roboterfische zum Zusammenbauen'], ['Savanne', 'Die erste Welt an Land'], ['Schwärme', 'Teams mit gemeinsamen Zielen und Wettkämpfen']];

// max: Anzahl je Palaststufe. e: Wirkung je Stufe
const BUILD = {
  palast: { n: 'Korallenpalast', cost: 150, f: 3.1, time: 2, max: () => 1, t: 'Das Herz deiner Stadt. Seine Stufe öffnet Welten, Bauplätze und höhere Stufen.', e: l => `Gebäude bis Stufe ${l}` },
  farm: { n: 'Muschelfarm', cost: 60, f: 2.5, time: 1, max: p => 1 + Math.ceil(p / 2), t: 'Züchtet Muscheln, auch wenn du nicht spielst.', e: l => `${num(farmRate(l))} Muscheln pro Stunde` },
  nest: { n: 'Sternenfänger', cost: 120, f: 2.6, time: 1, max: p => p > 3 ? 2 : 1, t: 'Fängt Riffsterne, auch wenn du nicht spielst.', e: l => `${nestRate(l)} Sterne pro Stunde` },
  lager: { n: 'Schatzkammer', cost: 100, f: 2.5, time: 1, max: () => 1, need: 2, t: 'Farmen und Nester sammeln länger, bis sie voll sind.', e: l => `Platz für ${4 + 2 * l} Stunden` },
  schule: { n: 'Fischschule', cost: 150, f: 2.6, time: 1.3, max: () => 1, need: 2, t: 'Alle deine Fische wachsen schneller.', e: l => `+${8 * l} % Wachstum` },
  brunnen: { n: 'Wunschbrunnen', cost: 200, f: 2.6, time: 1.3, max: () => 1, need: 2, t: 'Bessere Chancen beim Erwecken.', e: l => `+${15 * l} % Wunschkraft` },
  werk: { n: 'Strömungswerk', cost: 180, f: 2.6, time: 1.2, max: () => 1, need: 3, t: 'Dein Boost hält länger.', e: l => `+${10 * l} % Boost` },
  markt: { n: 'Hafenmarkt', cost: 250, f: 2.6, time: 1.3, max: () => 1, need: 3, t: 'Mehr Muscheln bei jedem Tauchgang.', e: l => `+${8 * l} % Muscheln beim Tauchen` }};
const MAXL = 8;
const TIMES = [5, 30, 180, 900, 3600, 10800, 28800, 57600]; // Sekunden bis Stufe 1..8
const DECO = {
  koralle: { n: 'Rote Koralle', coins: 40 }, gras: { n: 'Seegras', coins: 30 }, stein: { n: 'Findling', coins: 50 },
  amphore: { n: 'Amphore', coins: 300 }, saeule: { n: 'Alte Säule', coins: 800 }, kristall: { n: 'Leuchtkristall', pearls: 25 }, statue: { n: 'Goldene Haistatue', pearls: 120 }};

const HATS = { party: { n: 'Partyhut', p: 20 }, brille: { n: 'Sonnenbrille', p: 35 }, pirat: { n: 'Piratenhut', p: 50 }, krone: { n: 'Königskrone', p: 120 }, horn: { n: 'Einhorn', p: 70 }, schein: { n: 'Heiligenschein', p: 90 } };
// Skins färben jeden Fisch um, rein fürs Aussehen
const SKINS = { bonbon: { n: 'Zuckerstange', p: 40 }, zebra: { n: 'Zebra', p: 40 }, tiger: { n: 'Tiger', p: 60 }, neon: { n: 'Neon', p: 90 }, lava: { n: 'Lava', p: 110 } }, SK = Object.keys(SKINS);
const TRAILS = { blasen: { n: 'Blasenspur', p: 20 }, sterne: { n: 'Sternenspur', p: 45 }, regen: { n: 'Regenbogenspur', p: 90 } };
const POTIONS = { luck: { n: 'Wunschtrank', t: 'Doppelte Wunschkraft, 10 Minuten', coins: 400 }, grow: { n: 'Wachstumstrank', t: 'Doppeltes Wachstum, 10 Minuten', coins: 300 } };
// Noch KEINE echte Zahlung. Zufallsware (Sterne, Wunschkraft) gibt es mit Absicht nie gegen Perlen oder Geld.
const PACKS = [['Handvoll Perlen', 80, 'CHF 2.–'], ['Perlentruhe', 450, 'CHF 9.–'], ['Ozean-Pass, 30 Tage', 0, 'CHF 5.–']];

const QUESTS = {
  food: ['Friss {} Futterstücke', 250], fish: ['Friss {} andere Fische', 20], egg: ['Sammle {} Sterne beim Tauchen', 15],
  hatch: ['Erwecke {} Sterne', 20], size: ['Erreiche Grösse {} in einem Tauchgang', 5000], chest: ['Öffne {} Schatztruhen', 2], nova: ['Zünde {}-mal deine Nova', 3], collect: ['Ernte {}-mal in deiner Stadt', 4] };
const GIFTS = [{ coins: 150 }, { eggs: 10 }, { pearls: 5 }, { coins: 500 }, { eggs: 25 }, { pearls: 10 }, { pearls: 25 }];

// Online-Namen werden gewürfelt statt getippt: so landen keine echten Namen oder Beleidigungen im Spiel.
const NA = ['Flinker', 'Mutiger', 'Wilder', 'Schlauer', 'Kleiner', 'Grosser', 'Frecher', 'Tapferer', 'Goldener', 'Schneller', 'Geheimer', 'Lustiger'];
const NB = ['Krabbler', 'Taucher', 'Hai', 'Pirat', 'Kapitän', 'Delfin', 'Seestern', 'Rochen', 'Kraken', 'Matrose', 'Wal', 'Hummer'];
const nameOf = n => Array.isArray(n) ? `${NA[n[0]] || NA[0]} ${NB[n[1]] || NB[0]} ${Math.max(1, Math.min(99, n[2] | 0)) || 1}` : 'Taucher';
const BOTN = ['Blubb', 'Finn', 'Nemira', 'Kalle', 'Perla', 'Gräte', 'Wanda', 'Hugo', 'Mimi', 'Zacke', 'Otto', 'Luna', 'Knirps', 'Flosse', 'Toni', 'Salzig'];

function num(n) {
  n = Math.floor(n);
  for (const [v, s] of [[1e12, ' Bio'], [1e9, ' Mrd'], [1e6, ' Mio'], [1e4, 'k']]) if (n >= v) { const x = n / (s === 'k' ? 1e3 : v); return (x >= 100 ? Math.floor(x) : Math.floor(x * 10) / 10).toString().replace('.', ',') + s; }
  return String(n).replace(/\B(?=(\d{3})+$)/g, '’');
}
const farmRate = l => Math.round(80 * 1.75 ** (l - 1)), nestRate = l => 3 + 3 * l;
