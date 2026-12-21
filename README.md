# ZSW ABITUR – Mathematik & Ingenieurwissenschaften (Technik, NRW 2027)

Lern-Website für die zentrale Abiturprüfung 2027 im Weiteren Leistungskursfach
Mathematik und im Profil bildenden Leistungskursfach Ingenieurwissenschaften
(Fachbereich Technik): Theorie, Formeln (KaTeX) und Aufgaben mit
Lösungsweg und Zufallsgenerator.

**Live:** https://zsweezzy.github.io/ZSW-Abitur-2027/ (GitHub Pages, wird bei jedem Push auf `main` aktualisiert)

## Öffnen

`index.html` im Browser öffnen – fertig. Kein Build, kein Server nötig;
KaTeX liegt lokal in `vendor/katex/` (funktioniert also auch offline).

Zum lokalen Ausliefern (z. B. für Tests):

```sh
python3 -m http.server 8000
```

## Stand

| Seite | Inhalt | Status |
|---|---|---|
| `index.html` | Überblick mit je einem Fach-Block (Mathematik / Ingenieurwissenschaften), Top-Tabs laden die Fachseiten, Prüfungsaufbau je Fach, Quellen | fertig |
| `themen/mathematik.html` | Mathematik-Übersicht mit vier Themenfeldern (Matrizen, Analysis, Vektoren, Stochastik) | fertig |
| `themen/matrizen.html` | Theorie, 8 oHiMi-Aufgaben (1.1–1.8), 3 MMS-Aufgaben (2–4), GeoGebra-Suite-Hilfe, Prüfungstipps | fertig |
| `themen/analysis.html` | Theorie, 8 oHiMi-Aufgaben (A 1–A 8), 3 MMS-Aufgaben (B 1–B 3), GeoGebra-Suite-Hilfe, Prüfungstipps | fertig |
| `themen/vektoren.html` | Inhaltsübersicht Vorgaben 2027 | Gerüst |
| `themen/stochastik.html` | Inhaltsübersicht Vorgaben 2027 | Gerüst |
| `themen/ingenieurwissenschaften.html` | Theorie 12.1/12.2/13.1 in vier Themengruppen, Einphasen-/Dreiphasenwechselstrom getrennt, 12 interaktive Diagramme mit Reglern (inkl. Zahneingriff-Nahansicht mit festem Wälzpunkt und bewegtem Kontaktpunkt auf der Eingriffslinie sowie Wechselstrom-/Drehstrom-Diagrammen mit vorzeichenbehaftetem φ-Regler, Lastsymbol Spule/Kondensator/Widerstand, Kabel mit Elektronen, Voltmeter und U_Str = U/√3 als gestapeltem Bruch; Formelzeichen durchgängig als echte Indizes), 18 Projekt-/Dimensionierungsaufgaben, Prüfungstipps | fertig |

## Aufbau

```
index.html                       Startseite (statisches HTML)
themen/                          Themenseiten (Mathematik-Übersicht, Matrizen, Analysis, Vektoren, Stochastik, Ingenieurwissenschaften)
assets/style.css                 Klausur-Optik, Druck-Layout
assets/lib.js                    Mathe-Helfer: Zufall, Brüche, Matrizen, Gauß, LaTeX
assets/tasks-matrizen.js         Aufgabengeneratoren für Matrizen
assets/tasks-analysis.js         Aufgabengeneratoren für Analysis
assets/tasks-iw.js               Aufgabengeneratoren für Ingenieurwissenschaften
assets/diagrams-iw.js            Interaktive SVG-Diagramme für Ingenieurwissenschaften (Regler)
assets/app.js                    Rendern der Aufgaben, Lösung aufklappen, KaTeX
vendor/katex/                    KaTeX 0.16.11 (lokal, MIT-Lizenz in vendor/katex/LICENSE)
tests/check.js                   Selbsttest der Generatoren (Node)
tests/check-diagrams.js          Konsistenztest der Diagramme/Seiten (Node)
tests/check-rechtliches.js       Prüfung der Rechtshinweise/Footer-Links (Node)
rechtliches.html                 Rechtliche Hinweise (Website)
RECHTLICHE-HINWEISE.md           Rechtliche Hinweise (Markdown)
LICENSE                          MIT-Lizenz für den Quellcode
USEFULL/                         lokaler Ordner (per .gitignore ausgeschlossen, nicht im Repo)
```

## Aufgaben

Jede Aufgabe ist ein Generator in `assets/tasks-matrizen.js`:

```js
{ id: "a1", teil: "A", nr: "1.1", typ: "Pflichtaufgabe",
  titel: "...", thema: "...", gen: genA1 }
```

`gen()` zieht Zufallszahlen, rechnet die Lösung mit und liefert
`{ aufgabe, loesung }` als HTML mit `$...$`-Formeln (KaTeX).

- **Teil A**: ohne Hilfsmittel, 5 BE pro Aufgabe (4 Pflicht + 4 Wahl).
- **Teil B**: mit MMS/GeoGebra Suite (je nach Aufgabe CAS, Grafikrechner, 3D-Rechner u. a.), 30 BE pro Aufgabe.
- **Ingenieurwissenschaften** (`teil: "IW"`): eigenständiges Fach, 270 Minuten,
  mit MMS, Formelsammlung und Zeichengeräten; `punkte` und `hilfsmittel`
  können pro Aufgabe gesetzt werden.

Eine Aufgabe einbinden: `<div data-task="a1"></div>` auf der Seite und die
Generator-ID in `TASKS` registrieren. „Neue Zahlen“ erzeugt eine Variante
derselben Aufgabe.

## Test

```sh
node tests/check.js
node tests/check-diagrams.js
node tests/check-rechtliches.js
```

Lässt jede Aufgabe 300-mal durchlaufen und prüft auf kaputte Werte,
unpaarige `$`-Delimiter und unausgeglichene Klammern/LaTeX-Umgebungen.
`tests/check-diagrams.js` prüft Diagramme, Navigation und Seitenkonsistenz,
`tests/check-rechtliches.js` die Rechtshinweise und Footer-Links.

## Quellen und Herkunft

- Abiturvorgaben 2027 und Konstruktionsvorgaben 2027 (Standardsicherung NRW),
  Aufgabenvorlagen 2027 A/B, Bildungsstandards Mathematik
- Amtliche Vorgaben, Konstruktionsvorgaben und Formelsammlung 2027 für
  Ingenieurwissenschaften (PbLK Technik)

Die amtlichen Vorgaben dienen nur der fachlichen Orientierung. Fremde
Arbeitsblätter, PDFs, Videos oder Lehrbuchtexte sind nicht Bestandteil dieses
öffentlichen Repositories. Der lokale Ordner `USEFULL/` ist per `.gitignore`
ausgeschlossen und wird nicht veröffentlicht. Die Aufgaben sind eigenständige
Übungsaufgaben, keine Original-Prüfungsaufgaben.

## Lizenz und Rechte

- **Quellcode** (JavaScript, CSS, HTML-Struktur): MIT-Lizenz, siehe [`LICENSE`](LICENSE).
- **Lerninhalte** (Texte, Erläuterungen, Aufgaben, Lösungswege, Diagramme und
  Gestaltung): urheberrechtlich geschützt, alle Rechte vorbehalten; nicht von
  der MIT-Lizenz umfasst.
- **KaTeX 0.16.11** in `vendor/katex/`: MIT-Lizenz, siehe
  [`vendor/katex/LICENSE`](vendor/katex/LICENSE).

Alle weiteren Hinweise (Unabhängigkeit, Herkunft, Haftung) stehen in
[`RECHTLICHE-HINWEISE.md`](RECHTLICHE-HINWEISE.md) und auf der Website unter
`rechtliches.html`.
