# Flossenreich

Ein Fressen-und-Wachsen-Spiel mit eigener Unterwasserstadt. Im Meer frisst du dich gross und sammelst Muscheln und gefallene Sterne. Aus Sternen erweckst du neue Fische. In der Stadt baust du damit auf, und die Stadt bleibt.

## Spielen

- **Offline:** `index.html` im Browser öffnen.
- **Online (Testserver):** `npm install`, dann `npm start`, dann `http://localhost:8080`. Andere Geräte im gleichen WLAN öffnen die Adresse dieses Computers mit `:8080`. Für das Internet muss `server.js` auf einem Node-Hoster laufen (`PORT` wird beachtet).
- **Tasten am Computer:** WASD oder Pfeile, Leertaste für Boost, E für die Nova.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/data.js` | Fische, Welten, Gebäude, Preise. Neue Inhalte kommen hier dazu |
| `js/save.js` | Spielstand, Wirtschaft, Chancen beim Erwecken (ohne Anzeige, per `npm test` geprüft) |
| `js/world.js` | Tauchgang: Regeln und Computerfische |
| `js/city.js` | Stadt: antippen, Beschriftung |
| `js/scene.js` | 3D-Anzeige von Meer und Stadt |
| `js/models.js` | 3D-Modelle: Fische, Gebäude, Korallen |
| `js/art.js` | Fischhaut und Skins, es gibt keine Bilddateien |
| `lib/three.min.js` | 3D-Bibliothek three.js (MIT-Lizenz, liegt bei) |
| `js/audio.js` | Musik und Klänge, live erzeugt, es gibt keine Tondateien |
| `js/net.js`, `server.js` | Online-Spiel |
| `js/ui.js`, `js/main.js` | Menüs, Eingabe, Ablauf |

Der Mosasaurus und der Robo-Hai sind schon gezeichnet. Wer bei ihnen in `data.js` das `soon: 1` entfernt, hat sie in den Sternen.

## Stand der Testversion

- **Echtes Geld ist nicht angeschlossen.** Die Preise im Laden sind Platzhalter.
- **Kein Zufall gegen Geld:** Sterne und Wunschtränke gibt es nur durchs Spielen, nie gegen Perlen. Alle Chancen stehen im Spiel.
- **Online ist nicht gegen Schummler gesichert:** Jedes Gerät meldet seinen eigenen Fisch. Für ein öffentliches Spiel müssen Grösse und Guthaben auf dem Server geprüft werden.
- **Online-Namen werden gewürfelt,** es gibt keinen Chat. So geben Kinder nichts Persönliches preis.

Die Schrift Fredoka steht unter der SIL Open Font License (`fonts/LICENSE`).
