# Flossenreich

Ein Fressen-und-Wachsen-Spiel mit eigener Unterwasserstadt. Im Meer frisst du dich gross und sammelst Muscheln und Eier. In der Stadt baust du damit auf, und die Stadt bleibt.

## Spielen

- **Offline:** `index.html` im Browser öffnen.
- **Online (Testserver):** `npm install`, dann `npm start`, dann `http://localhost:8080`. Andere Geräte im gleichen WLAN öffnen die Adresse dieses Computers mit `:8080`. Für das Internet muss `server.js` auf einem Node-Hoster laufen (`PORT` wird beachtet).
- **Tasten am Computer:** WASD oder Pfeile, Leertaste für Boost.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/data.js` | Fische, Welten, Gebäude, Preise. Neue Inhalte kommen hier dazu |
| `js/save.js` | Spielstand, Wirtschaft, Ei-Chancen (ohne Anzeige, per `npm test` geprüft) |
| `js/world.js` | Tauchgang: Regeln, Computerfische, Meer |
| `js/city.js` | Stadtansicht |
| `js/art.js` | Alle Zeichnungen, es gibt keine Bilddateien |
| `js/net.js`, `server.js` | Online-Spiel |
| `js/ui.js`, `js/main.js` | Menüs, Eingabe, Ablauf |

Der Mosasaurus und der Robo-Hai sind schon gezeichnet. Wer bei ihnen in `data.js` das `soon: 1` entfernt, hat sie im Ei.

## Stand der Testversion

- **Echtes Geld ist nicht angeschlossen.** Die Preise im Laden sind Platzhalter.
- **Kein Zufall gegen Geld:** Eier und Glückstränke gibt es nur durchs Spielen, nie gegen Perlen. Alle Chancen stehen im Spiel.
- **Online ist nicht gegen Schummler gesichert:** Jedes Gerät meldet seinen eigenen Fisch. Für ein öffentliches Spiel müssen Grösse und Guthaben auf dem Server geprüft werden.
- **Online-Namen werden gewürfelt,** es gibt keinen Chat. So geben Kinder nichts Persönliches preis.

Die Schrift Fredoka steht unter der SIL Open Font License (`fonts/LICENSE`).
