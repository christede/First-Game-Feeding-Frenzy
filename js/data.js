// Alle Inhalte des Spiels. Neue Fische, Welten oder Gebäude kommen hier dazu, ohne den Rest anzufassen.
const RAR = [
  { n: 'Gewöhnlich', c: '#5d7f95' }, { n: 'Ungewöhnlich', c: '#2c9a55' }, { n: 'Selten', c: '#1c78e0' },
  { n: 'Episch', c: '#8a4fd0' }, { n: 'Legendär', c: '#e07a00' }, { n: 'Mythisch', c: '#d8234f' }];

// Nach der Nahrungskette sortiert: kleine Schwarmfische, Raubfische, Haie, Wale.
// one: "1 zu N" beim Erwecken. g: Wachstum, s: Tempo. look: Aussehen für models.js
const FISH = [
  { id: 'sardelle', n: 'Sardelle', r: 0, one: 4, g: 1, s: 1, look: { h: 19, back: '#2b6a80', c: '#9cc0cc', b: '#f4fafb', f: '#a9c3cb', pat: 'silver', p: '#ffffff', tail: 'fork', eye: 11 } },
  { id: 'sardine', n: 'Sardine', r: 0, one: 5, g: 1.05, s: 1.04, look: { h: 25, back: '#1f4f86', c: '#a3c3d6', b: '#ffffff', f: '#8fb0c4', pat: 'row', p: '#1f3f63', tail: 'fork', eye: 11 } },
  { id: 'hering', n: 'Hering', r: 0, one: 7, g: 1.12, s: 1.05, look: { h: 31, back: '#1f6f66', c: '#b9d3d3', b: '#ffffff', f: '#86a9a6', pat: 'silver', p: '#eafffb', tail: 'fork' } },
  { id: 'forelle', n: 'Forelle', r: 0, one: 10, g: 1.25, s: 1.06, look: { h: 36, back: '#5f7038', c: '#cdb26a', b: '#fbf0d2', f: '#c27f45', pat: 'trout', p: '#3a2c1c', tail: 'fan' } },
  { id: 'makrele', n: 'Makrele', r: 1, one: 20, g: 1.4, s: 1.14, look: { h: 29, back: '#12807f', c: '#9fd0cf', b: '#f6ffff', f: '#4f8f92', pat: 'mack', p: '#0b3b44', tail: 'moon' } },
  { id: 'barsch', n: 'Flussbarsch', r: 1, one: 30, g: 1.55, s: 1, look: { h: 47, back: '#45652c', c: '#a6b64a', b: '#f7f1cf', f: '#e5532f', pat: 'bars', p: '#2c4322', tail: 'fan', sail: 1 } },
  { id: 'lachs', n: 'Rotlachs', r: 1, one: 45, g: 1.7, s: 1.1, look: { h: 42, back: '#4d6b45', c: '#6d8a5b', b: '#e9c4a6', f: '#b53527', pat: 'half', p: '#d8402c', tail: 'fork' } },
  { id: 'dorsch', n: 'Kabeljau', r: 1, one: 65, g: 1.85, s: 1, look: { h: 42, back: '#6f6234', c: '#b9a768', b: '#f8f2dc', f: '#8f7f4a', pat: 'spots', p: '#7a6935', tail: 'fan', barb: 1 } },
  { id: 'goldmakrele', n: 'Goldmakrele', r: 2, one: 140, g: 2.1, s: 1.2, look: { h: 44, back: '#168f83', c: '#f0cf3c', b: '#fff3a6', f: '#1f86b8', pat: 'speck', p: '#1f86b8', tail: 'moon', sail: 1 } },
  { id: 'hecht', n: 'Hecht', r: 2, one: 220, g: 2.3, s: 1.18, look: { h: 27, back: '#3f5a2a', c: '#869a4a', b: '#f3efcf', f: '#a5703a', pat: 'pike', p: '#e6e3a0', tail: 'fork', teeth: 1 } },
  { id: 'wels', n: 'Wels', r: 2, one: 330, g: 2.5, s: .98, look: { h: 40, back: '#2f352f', c: '#666b59', b: '#e6dfc4', f: '#4a4f43', pat: 'blotch', p: '#3c4138', tail: 'round', barb: 3, wide: .85 } },
  { id: 'stoer', n: 'Stör', r: 2, one: 500, g: 2.8, s: 1.04, look: { k: 'shark', h: 29, c: '#77705c', b: '#f1ead4', f: '#625c4a', ridge: 1, calm: 1, slim: 1 } },
  { id: 'segelfisch', n: 'Segelfisch', r: 3, one: 1100, g: 3.3, s: 1.3, look: { h: 32, back: '#1e3f78', c: '#4f7fb5', b: '#f0f7fc', f: '#244f95', pat: 'silver', p: '#bfe0f5', tail: 'moon', bill: 1, sail: 2 } },
  { id: 'katzenhai', n: 'Katzenhai', r: 3, one: 1700, g: 3.7, s: 1.1, look: { k: 'shark', h: 28, c: '#c6a271', b: '#fbf2dd', f: '#a98657', dots: '#5b3f22', calm: 1 } },
  { id: 'fuchshai', n: 'Fuchshai', r: 3, one: 2500, g: 4, s: 1.18, look: { k: 'shark', h: 35, c: '#77707c', b: '#f7f3f0', f: '#5f5965', tail: 'whip', calm: 1 } },
  { id: 'blauhai', n: 'Blauhai', r: 3, one: 3800, g: 4.4, s: 1.24, look: { k: 'shark', h: 32, c: '#2a69b8', b: '#ffffff', f: '#1f5496' } },
  { id: 'bullenhai', n: 'Bullenhai', r: 4, one: 7000, g: 5, s: 1.18, look: { k: 'shark', h: 47, c: '#8f8d84', b: '#faf7ee', f: '#74726a', jaws: 1 } },
  { id: 'mako', n: 'Makohai', r: 4, one: 10000, g: 5.5, s: 1.32, look: { k: 'shark', h: 35, c: '#27457c', b: '#ffffff', f: '#1d3563', jaws: 1 } },
  { id: 'tiger', n: 'Tigerhai', r: 4, one: 14000, g: 6, s: 1.2, look: { k: 'shark', h: 42, c: '#6d8288', b: '#f5f2df', f: '#56696e', stripes: '#3a4a50' } },
  { id: 'weiss', n: 'Weisser Hai', r: 4, one: 20000, g: 6.6, s: 1.26, look: { k: 'shark', h: 47, c: '#5b6e7c', b: '#ffffff', f: '#4b5c68', jaws: 1 } },
  { id: 'orca', n: 'Orca', r: 5, one: 35000, g: 7.6, s: 1.28, look: { k: 'shark', h: 46, c: '#14181f', b: '#ffffff', f: '#14181f', orca: 1 } },
  { id: 'buckelwal', n: 'Buckelwal', r: 5, one: 50000, g: 8.4, s: 1.14, look: { k: 'shark', h: 55, c: '#35424f', b: '#e9eff1', f: '#2c3742', whale: 1, arm: 1 } },
  { id: 'pottwal', n: 'Pottwal', r: 5, one: 70000, g: 9.2, s: 1.16, look: { k: 'shark', h: 48, c: '#6a6f72', b: '#a9adad', f: '#585d60', whale: 1, blunt: 1 } },
  { id: 'blauwal', n: 'Blauwal', r: 5, one: 100000, g: 10, s: 1.18, look: { k: 'shark', h: 42, c: '#4a80a8', b: '#cfe3ea', f: '#3c6c90', whale: 1, pale: '#7aa9c8' } },
  // Für kommende Updates: "soon" entfernen, dann sind sie in den Sternen.
  { id: 'mosa', n: 'Mosasaurus', r: 5, one: 150000, g: 12, s: 1.25, soon: 1, look: { k: 'shark', h: 42, c: '#3f7d4f', b: '#e6e3b0', f: '#2f6340', jaws: 1, ridge: 1 } },
  { id: 'robohai', n: 'Robo-Hai', r: 5, one: 200000, g: 13, s: 1.3, soon: 1, look: { k: 'shark', h: 44, c: '#9fb4c4', b: '#dfe9ef', f: '#ff6a3d', robo: 1 } }];
const FID = Object.fromEntries(FISH.map((f, i) => [f.id, i]));
// Alte Spielstände: gesammelte Fische der ersten Version werden zu gleich seltenen neuen
const OLD = { clown: 'sardelle', doktor: 'sardine', chromis: 'hering', tupfen: 'hering', feuergrundel: 'forelle', falter: 'makrele', kugel: 'barsch', papagei: 'lachs', koffer: 'lachs', mandarin: 'dorsch', feuer: 'goldmakrele', barra: 'hecht', thun: 'goldmakrele', schild: 'wels', rochen: 'stoer', qualle: 'segelfisch', schwert: 'segelfisch', delfin: 'katzenhai', manta: 'fuchshai', angler: 'blauhai', riffhai: 'bullenhai', hammer: 'mako', walhai: 'blauwal', megalodon: 'blauwal' };
const LIVE = FISH.filter(f => !f.soon);

const VAR = [{ n: 'Normal', g: 1, c: '#36b6ff' }, { n: 'Glut', g: 1.5, one: 50, c: '#ff6a1f' }, { n: 'Frost', g: 2.3, one: 600, c: '#7fe9ff' }, { n: 'Aurora', g: 3.6, one: 8000, c: '#1fc295' }];
const CRAFT = 10;                                        // so viele gleiche ergeben die nächste Stufe
const STARS = [5e3, 5e4, 5e5, 4e6, 3e7];                 // Meisterschaft: gesammelte Gesamtgrösse
const PITY = 40;                                         // spätestens so viele Sterne bis Episch

const WORLDS = [
  { id: 'riff', n: 'Korallenriff', need: 1, coin: 1, luck: 1, egg: 'Riffstern', ec: ['#ffe45c', '#ff8a1f'], sky: ['#7be0ee', '#2aa3d4', '#11689c'], sand: '#e9cf96', food: ['#ffd23f', '#ff8a5c', '#9be85f'], t: 'Warm, hell, voller kleiner Fische' },
  { id: 'tief', n: 'Tiefsee', need: 3, coin: 2.2, luck: 3, egg: 'Tiefenstern', ec: ['#8affea', '#14a5c9'], sky: ['#2383ad', '#0d4a73', '#06283f'], sand: '#6f8793', food: ['#7dffe0', '#8fd0ff', '#eaff9a'], t: 'Dunkel und leuchtend, 3× Wunschkraft' },
  { id: 'eis', n: 'Eismeer', need: 5, coin: 4.5, luck: 8, egg: 'Polarstern', ec: ['#f2fdff', '#6fd0f5'], sky: ['#dcfaff', '#7fcdea', '#3b8cba'], sand: '#e6f2f7', food: ['#ff8f6b', '#ffc24a', '#5fd6b0'], t: 'Kristalle und Giganten, 8× Wunschkraft' }];
const SOON = [['Urzeitmeer', 'Dinosaurier wie der Mosasaurus'], ['Robo-Werft', 'Roboterfische zum Zusammenbauen'], ['Savanne', 'Die erste Welt an Land'], ['Schwärme', 'Teams mit gemeinsamen Zielen und Wettkämpfen']];

// max: Anzahl je Palaststufe. e: Wirkung je Stufe
const BUILD = {
  palast: { n: 'Korallenpalast', cost: 150, f: 3.1, time: 2, max: () => 1, t: 'Das Herz deiner Stadt. Seine Stufe öffnet Welten, Bauplätze und höhere Stufen.', e: l => `Gebäude bis Stufe ${l}` },
  farm: { n: 'Muschelfarm', cost: 60, f: 2.5, time: 1, max: p => 1 + Math.ceil(p / 2), t: 'Züchtet Muscheln, auch wenn du nicht spielst.', e: l => `${num(farmRate(l))} Muscheln pro Stunde` },
  nest: { n: 'Sternenfänger', cost: 120, f: 2.6, time: 1, max: p => p > 3 ? 2 : 1, t: 'Fängt Riffsterne, auch wenn du nicht spielst.', e: l => `${nestRate(l)} Sterne pro Stunde` },
  lager: { n: 'Schatzkammer', cost: 100, f: 2.5, time: 1, max: () => 1, need: 2, t: 'Farmen und Sternenfänger sammeln länger, bis sie voll sind.', e: l => `Platz für ${4 + 2 * l} Stunden` },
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
