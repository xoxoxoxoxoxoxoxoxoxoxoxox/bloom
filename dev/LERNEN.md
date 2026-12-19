# Bloom · LERNEN

Regeln aus Fehlern, damit sie nicht wieder passieren. Jede Zeile: Regel, Grund, seit Version, wie geprüft. Fertig heißt: `node fig/check.js` und `node fig/logic.js` melden 0 Fehler, dann erst hochladen.

## Figuren und Bewegung

| Regel | Grund | Seit | Prüfung |
|---|---|---|---|
| Winkel zwischen zwei Schlüsselbildern nie über 180 Grad ändern, sonst den gleichwertigen Winkel nehmen (−100 statt 260, −188 statt 172) | Beim Dead Bug drehte der Arm durch den Boden, beim Fahrrad das Bein durch den Körper | 1.1 | check.js: „Winkel dreht über 180 Grad“ |
| Eine Gliedmaße nutzt in allen Schlüsselbildern dieselbe Methode (Winkel A/L oder Zielpunkt HA/LA). Gemischte Bilder rechnet `blendSafe` um | Hände sprangen bei V-Ups, Rudern, Toe Touches um bis zu 90 px | 2.0 | check.js: „springt“ |
| Fehlende Werte beim Überblenden nie springen lassen, sondern Standardwerte nehmen (cx 100, sx 0, Hd 0, F 0) | Seitliche Ausfallschritte sprangen 16 px | 2.0 | check.js: „springt“ |
| Ellbogen knicken nach vorne (Hand vor dem Ellbogen), Knie nach hinten. Richtung über `eb`/`kb` setzen | Bei 10 Übungen knickten Ellbogen falsch, bei 2 die Knie | 2.0 | logic.js: „knickt falsch herum“ |
| Hände, Füße, Knie und Kopf nie unter den Boden. Hand am Boden per Zielpunkt, nicht durch Abschneiden (verkürzt Knochen) | Kopf und Arme gingen durch den Boden | 1.1 | check.js: Boden, Knochenlänge |
| Knochen haben feste Längen, auch in der Frontansicht. `front()` begrenzt explizite Punkte | Russian Twist hatte zu lange Arme | 2.0 | check.js: „gedehnt“, „gestreckt über Länge“ |
| Füße am Boden legen sich flach, Richtung aus dem Fußvektor, nicht aus einem Schwellwert | Zehen sprangen beim Liegestütz 21 px | 2.0 | check.js: „toe springt“ |
| Bei L2/A2 gilt die eigene Angabe, nicht der Zielpunkt der anderen Seite | Einbeinige Bridge zeigte kein gestrecktes Bein | 2.0 | Kontaktbogen |
| Geräte schweben nie: jedes Teil steht am Boden, hängt an einem stehenden Teil oder liegt am Körper an | Wunsch von Alex: nichts frei Schwebendes im Bild | 2.0 | logic.js: „schwebt frei“ |
| Seile laufen nicht durch Körperteile (Ausnahme mit Begründung in `ALLOW`) | Alex: Seil ging sichtbar durch | 2.0 | logic.js: „Seil geht durch“ |
| Arme nicht durch den Kopf, außer Überkopf-Bewegungen in der Tiefe (in `ALLOW` begründet) | Latziehen hatte den Arm im Gesicht | 1.1 | logic.js |
| Hantelstange auf dem Rücken hinter den Nacken setzen (Rückenrichtung = (cos T, −sin T)), nicht über das Gesicht | Good Mornings: Scheibe lag vor dem Gesicht | 2.0 | Kontaktbogen |
| Figur muss ganz ins Bild, sonst `tf: { s: .86 }` | Step-ups, Wadenheben, Überkopf: Kopf oder Hände abgeschnitten | 2.0 | check.js: „außerhalb des Bildes“ |
| Seitenlage über Frontansicht mit `tf.rot` zeichnen, Matte über `under` | Seitliche Übungen sonst nicht lesbar | 2.0 | Kontaktbogen |
| Nach jeder Posenänderung: Kontaktbogen mit 4 Bildern je Übung selbst ansehen, nicht nur Prüfskripte | Skripte sehen keine Ästhetik | 1.0 | Arbeitsablauf |

## Ton

| Regel | Grund | Seit | Prüfung |
|---|---|---|---|
| Wichtige Signale (Übungswechsel im Zirkel) laut und lang genug, mindestens so wie die Pausenglocke | Mit Spotify im Hintergrund ging der kurze, leise Ton unter | 2.0 | Nele testet auf dem iPhone |
| AudioContext fortsetzen, sobald er nicht „running“ ist (iOS meldet auch „interrupted“) | Töne blieben nach Unterbrechung stumm | 2.0 | Code |

## Spielregeln

| Regel | Grund | Seit | Prüfung |
|---|---|---|---|
| Gießen nur mit mindestens 3 geschafften Übungen (je mindestens 2 Sätze, Zirkel zählt als 1) und höchstens einmal am Tag | Sonst wächst die Pflanze mit einer einzigen Übung gleich schnell | 2.0 | Playwright-Test im Build |

## Arbeitsweise

| Regel | Grund | Seit |
|---|---|---|
| Speicherschlüssel `bloom-trainingsgarten-v1` nie ändern, neue Felder per Migration ergänzen | Neles Daten | 1.0 |
| Nach jeder Änderung Artefakt und GitHub Pages aktualisieren, Live-Datei per Größe prüfen | Nele nutzt GitHub Pages | 1.1 |
