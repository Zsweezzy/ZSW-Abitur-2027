// Kleiner Konsistenz-Check: Diagramm-Hosts in der IW-Seite <-> Definitionen in diagrams-iw.js.
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "themen/ingenieurwissenschaften.html"), "utf8");
const js = fs.readFileSync(path.join(root, "assets/diagrams-iw.js"), "utf8");
const css = fs.readFileSync(path.join(root, "assets/style.css"), "utf8");

const hosted = [...html.matchAll(/data-diagramm="([^"]+)"/g)].map((m) => m[1]);
const defined = [...js.matchAll(/DIAGRAMS\.([A-Za-z0-9_]+)\s*=\s*\{/g)].map((m) => m[1]);

assert.strictEqual(hosted.length, 12, "12 Diagramm-Hosts erwartet");
assert.strictEqual(new Set(hosted).size, hosted.length, "doppelte data-diagramm-Keys");
assert.deepStrictEqual([...hosted].sort(), [...defined].sort(), "Hosts und Definitionen müssen übereinstimmen");
assert.ok(hosted.includes("wechselstrom") && hosted.includes("getriebe_nah"), "Wechselstrom- und Getriebe-Nahansicht-Host fehlen");

for (const key of defined) {
  const block = js.slice(js.indexOf(`DIAGRAMS.${key} = {`));
  const next = block.indexOf("DIAGRAMS.", 10);
  const body = next > 0 ? block.slice(0, next) : block;
  assert.ok(/render\s*\(/.test(body), `${key}: render() fehlt`);
  assert.ok(/controls\s*:\s*\[/.test(body), `${key}: controls fehlt`);
}

// Einphasenwechselstrom: getrenntes Diagramm mit Sinuskurve, Zeigerdiagramm und Abspielen
const wechselstrom = js.slice(js.indexOf("DIAGRAMS.wechselstrom = {"), js.indexOf("DIAGRAMS.drehstrom = {"));
assert.ok(/id: "play", typ: "button"/.test(wechselstrom), "Wechselstrom: Abspiel-Knopf fehlt");
assert.ok(/d\.controls\.filter\(\(c\) => c\.id !== "play"\)/.test(js) && /diagramm-buehne/.test(js) && /class="dgm-btn diagramm-play no-print"/.test(js) && /"Pause" : "Abspielen"/.test(js) && /\.diagramm-play\s*\{[^}]*position:\s*absolute/.test(css), "Abspielen-Knopf muss in die Grafik eingebettet sein");
assert.ok(/anim:\s*true/.test(wechselstrom), "Wechselstrom: Animation nicht aktiv");
assert.ok(/Zeigerdiagramm/.test(wechselstrom) && /dgm-sin-u/.test(wechselstrom) && /dgm-sin-i/.test(wechselstrom) && /Math\.sin/.test(wechselstrom), "Wechselstrom: Sinuskurven/Zeiger fehlen");
assert.ok(/requestAnimationFrame/.test(js) && /cancelAnimationFrame/.test(js), "Animation über requestAnimationFrame fehlt");
assert.ok(/id: "Ueff"/.test(wechselstrom) && /id: "f"/.test(wechselstrom), "Wechselstrom: U_eff- und f-Regler fehlen");
assert.ok(/labUhat/.test(wechselstrom) && /labUeff/.test(wechselstrom) && /labUss/.test(wechselstrom) && /typ: "check"/.test(wechselstrom), "Wechselstrom: zuschaltbare Beschriftungen fehlen");
assert.ok(/Spitze-Tal/.test(wechselstrom) && /U_SS/.test(wechselstrom), "Wechselstrom: Spitze-Tal-Wert fehlt");
assert.ok(/T\(x0 - 8, yc \+ 3\.5, "0"/.test(wechselstrom), "Wechselstrom: 0 an der y-Achse fehlt");
assert.ok(/dgm-sin-u/.test(wechselstrom) && /dgm-sin-i/.test(wechselstrom), "Wechselstrom: u- und i-Kurven nicht unterscheidbar");
assert.ok(/c\.typ === "check"/.test(js) && /\.dgm-ctrl-check\b/.test(css), "Checkbox-Steuerung fehlt");
assert.ok(/const USYM = "û\\u032D"/.test(js) && /const SSUB =/.test(js) && /const TR =/.test(js) && /const fmtHtml =/.test(js), "Formelzeichen U_eff/Spitze-Tal nicht als Index/Symbol umgesetzt");
assert.ok(/const fmtSvg =/.test(js) && js.includes("const re = /([A-Za-zΩθ])_([A-Za-z0-9]") && /const plainFormel =/.test(js), "Allgemeine Index-Formatierung (SVG/HTML) fehlt");
assert.ok(/const generator = \(cx, cy, r, angle, three/.test(js), "Generator-Helfer fehlt");
assert.ok(/generator\(gx, gy, gr, aU, false\)/.test(wechselstrom) && /Einphasen-Generator|Generator/.test(wechselstrom), "Wechselstrom: rotierender Generator fehlt");
assert.ok(/SSUB\("U", "eff"/.test(wechselstrom) && !/`U_eff = /.test(wechselstrom) && !/`U_SS = /.test(wechselstrom) && /USYM/.test(wechselstrom), "Wechselstrom: Formelzeichen mit Unterstrich statt Index/Symbol");
assert.ok(/\\\\underset\{\\\\vee\}\{\\\\hat u\}/.test(wechselstrom), "Wechselstrom: Spitze-Tal-Formelzeichen fehlt");
// Vor- und Nacheilen: vorzeichenbehafteter φ-Regler, Lastsymbol, Kabel mit Elektronen, Voltmeter
assert.ok(/id: "phi"[^}]*min: -180, max: 180/.test(wechselstrom), "Wechselstrom: φ-Regler muss -180…180 erlauben");
assert.ok(/onUpdate\(vals, fig\)/.test(wechselstrom) && /syncPhiLabel/.test(js), "Wechselstrom: dynamische φ-Beschriftung fehlt");
assert.ok(/loadInfo/.test(js) && /coilV/.test(js) && /coilH/.test(js) && /capH/.test(js) && /info\.kind === "coil"/.test(wechselstrom) && /info\.kind === "cap"/.test(wechselstrom), "Wechselstrom: Spule/Kondensator/Widerstand je nach Winkel fehlt");
assert.ok(/dgm-electron/.test(wechselstrom) && /dgm-wire/.test(wechselstrom) && /voltmeter\(562, gy, 34, Math\.sin\(wT \+ phi\)\)/.test(wechselstrom), "Wechselstrom: Kabel mit Elektronen oder Voltmeter fehlt");
// Voltmeter und Spannung müssen mit φ phasenverschoben sein; der Strom bleibt die Zeitreferenz
assert.ok(/const aU = wT \+ phi;/.test(wechselstrom) && /const aI = wT;/.test(wechselstrom) && /curve\(-phi\), "dgm-sin-u"/.test(wechselstrom) && /curve\(0\), "dgm-sin-i"/.test(wechselstrom) && /Math\.sin\(th0 \+ phi\)/.test(wechselstrom) && /const slosh = 18 \* Math\.sin\(wT\)/.test(wechselstrom) && /Math\.sin\(wT \+ phi\)/.test(wechselstrom), "Wechselstrom: Voltmeter/Spannung muss dem Strom um φ vorauseilen (bei φ > 0) und nicht starr bleiben");
assert.ok(/Kabel mit Elektronen/.test(wechselstrom) && /Voltmeter/.test(wechselstrom), "Wechselstrom: Beschriftung Kabel/Voltmeter fehlt");
assert.ok(/dgm-charge-ball/.test(wechselstrom) && /dgm-field-ball/.test(wechselstrom) && /nCap = Math\.round/.test(wechselstrom) && /curPhase \/ \(2 \* Math\.PI\)/.test(wechselstrom), "Wechselstrom: Kugeln sammeln sich am Kondensator / wandern von der Spule weg fehlt");
// Doppelklick auf Schieberegler setzt auf Standardwert zurück
assert.ok(/addEventListener\("dblclick"/.test(js) && /Doppelklick setzt den Standardwert/.test(js) && /rng\.dispatchEvent\(new Event\("input"/.test(js), "Doppelklick-Reset für Schieberegler fehlt");
// Dreiphasenwechselstrom: Sinuskurven mit U_eff, f, Abspielen und Beschriftungen
const drehstrom = js.slice(js.indexOf("DIAGRAMS.drehstrom = {"), js.indexOf("DIAGRAMS.drehen = {"));
assert.ok(/anim:\s*true/.test(drehstrom) && /id: "play", typ: "button"/.test(drehstrom), "Drehstrom: Abspielen fehlt");
assert.ok(/id: "Ueff"/.test(drehstrom) && /id: "f"/.test(drehstrom), "Drehstrom: U_eff- und f-Regler fehlen");
assert.ok(/labUhat/.test(drehstrom) && /labUeff/.test(drehstrom) && /labUss/.test(drehstrom) && /typ: "check"/.test(drehstrom), "Drehstrom: zuschaltbare Beschriftungen fehlen");
assert.ok(/Math\.sin/.test(drehstrom) && /dgm-sin-p1/.test(drehstrom) && /dgm-sin-p2/.test(drehstrom) && /dgm-sin-p3/.test(drehstrom), "Drehstrom: drei Sinuskurven fehlen");
assert.ok(/T\(cx0 - 8, cyc \+ 3\.5, "0"/.test(drehstrom), "Drehstrom: 0 an der y-Achse fehlt");
assert.ok(/U_SS/.test(drehstrom) && /Spitze-Tal/.test(drehstrom), "Drehstrom: Spitze-Tal-Wert fehlt");
assert.ok(/generator\(gx2, gy2, gr2, aU1, true, false\)/.test(drehstrom) && /Drehstrom-Generator/.test(drehstrom), "Drehstrom: rotierender Generator fehlt");
assert.ok(/SSUB\("U", "eff"/.test(drehstrom) && !/`U_eff = /.test(drehstrom) && !/`U_SS = /.test(drehstrom) && /USYM/.test(drehstrom), "Drehstrom: Formelzeichen mit Unterstrich statt Index/Symbol");
assert.ok(/SSUB\("U", "Str"/.test(drehstrom) && /SSUB\("I", "Str"/.test(drehstrom) && /\\\\underset\{\\\\vee\}\{\\\\hat u\}/.test(drehstrom), "Drehstrom: Str-Index oder Spitze-Tal-Formelzeichen fehlt");
// Drehstrom: vorzeichenbehaftetes φ, cos φ, Lastsymbole, Kabel mit Elektronen, Voltmeter, U/√3 als gestapelter Bruch
assert.ok(/id: "phi"[^}]*min: -180, max: 180/.test(drehstrom), "Drehstrom: φ-Regler muss -180…180 erlauben");
assert.ok(/onUpdate\(vals, fig\)/.test(drehstrom) && /syncPhiLabel/.test(drehstrom), "Drehstrom: dynamische φ-Beschriftung fehlt");
assert.ok(/Math\.cos\(phi\)/.test(drehstrom) && /cosPhi/.test(drehstrom) && /Qtot/.test(drehstrom) && /shifted/.test(drehstrom), "Drehstrom: cos φ/Phasenverschiebung in Strömen, Zeigern und Leistung fehlt");
assert.ok(/svgFrac\(130, 267, "U", "√3"\)/.test(drehstrom) && !/U\/√3/.test(drehstrom), "Drehstrom: U_Str = U/√3 muss als gestapelter Bruch gezeichnet werden");
assert.ok(/\\\\frac\{U\}\{\\\\sqrt\{3\}\}/.test(drehstrom) && /\\frac\{U\}\{\\sqrt3\}/.test(html) && !/U\/√3/.test(html), "Drehstrom: U/√3 muss auch in Text/Formel als Bruch erscheinen");
assert.ok(/coilH/.test(drehstrom) && /capH/.test(drehstrom) && /dgm-electron/.test(drehstrom) && /voltmeter\(mx, my, 30, Math\.sin\(beta \+ phi\)\)/.test(drehstrom), "Drehstrom: Lastsymbole, Kabel mit Elektronen oder Voltmeter fehlen");
// Voltmeter, Kurven, U1-Zeiger und Generator eilen dem Strom um φ vor; der Strom bleibt die Zeitreferenz
assert.ok(/phases\.forEach\(\(ph\) => \{ body \+= P\(curve\(ph\.shift - phi\), ph\.cls\); \}\)/.test(drehstrom) && /Math\.sin\(beta \+ phi - ph\.shift\)/.test(drehstrom) && /const aU1 = beta \+ phi;/.test(drehstrom) && /map\(\(off\) => beta \+ off\)/.test(drehstrom) && /const sl = 12 \* Math\.sin\(beta - shifts\[i\]\)/.test(drehstrom), "Drehstrom: Voltmeter/Spannung/U1/Generator müssen mit φ phasenverschoben sein, Ströme bleiben Referenz");
assert.ok(/dgm-charge-ball/.test(drehstrom) && /dgm-field-ball/.test(drehstrom), "Drehstrom: Ladungs-/Feldkugeln an Kondensator/Spule fehlen");
// Kurven und Zeigerbild nebeneinander und synchron rotierend (wie beim Einphasen-Diagramm)
assert.ok(/const cx0 = 100, cx1 = 396, cyc = 452/.test(drehstrom) && /const pcx = 520, pcy = 452, pr = 66/.test(drehstrom), "Drehstrom: Kurven und Zeigerbild müssen nebeneinander stehen");
assert.ok(/const aU1 = beta \+ phi;/.test(drehstrom) && /map\(\(off\) => beta \+ off\)/.test(drehstrom) && /C\(xCur\.toFixed\(1\)/.test(drehstrom), "Drehstrom: Zeigerbild muss synchron mit den Kurven animiert rotieren");
// Zeigerbild: farbige Strangstrom-Pfeile (blau/rot/gruen) und ruhig mitrotierende U1-Beschriftung
assert.ok(/strokeCls = \["dgm-phasor-i1", "dgm-phasor-i2", "dgm-phasor-i3"\]/.test(drehstrom) && /headCls = \["dgm-head-p1", "dgm-head-p2", "dgm-head-p3"\]/.test(drehstrom) && /arrow\(pcx, pcy, tx\.toFixed\(1\), ty\.toFixed\(1\), strokeCls\[i\], headCls\[i\]/.test(drehstrom), "Drehstrom: farbige Pfeile im Zeigerbild fehlen");
assert.ok(!/arrow\(pcx, pcy, tx\.toFixed\(1\), ty\.toFixed\(1\), "dgm-accent"/.test(drehstrom), "Drehstrom: Zeigerpfeile dürfen nicht mehr einfarbig accent sein");
assert.ok(/uLabOff = 10/.test(drehstrom) && /"U₁", "dgm-num", "middle"/.test(drehstrom) && !/"U₁", "dgm-small"/.test(drehstrom), "Drehstrom: U1-Beschriftung muss ruhig und mittig mitrotieren");
assert.ok(/\.dgm-gen-ring\b/.test(css) && /\.dgm-gen-coil\b/.test(css) && /\.dgm-gen-n\b/.test(css), "CSS für Generator fehlt");
assert.ok(/\.dgm-load-sym\b/.test(css) && /\.dgm-wire\b/.test(css) && /\.dgm-electron\b/.test(css) && /\.dgm-meter\b/.test(css) && /\.dgm-meter-needle\b/.test(css) && /\.dgm-phasor-u\b/.test(css), "CSS für Last, Kabel/Elektronen, Voltmeter oder Spannungszeiger fehlt");
assert.ok(/\.dgm-phasor-i1\b/.test(css) && /\.dgm-phasor-i2\b/.test(css) && /\.dgm-phasor-i3\b/.test(css) && /\.dgm-head-p1\b/.test(css) && /\.dgm-head-p2\b/.test(css) && /\.dgm-head-p3\b/.test(css), "CSS für farbige Zeigerpfeile fehlt");
const iwHtml = html;
assert.ok(/<h2 id="wechselstrom">/.test(iwHtml) && /<h2 id="drehstrom">/.test(iwHtml), "Einphasen- und Dreiphasenwechselstrom müssen eigene Abschnitte haben");
assert.ok(iwHtml.indexOf('id="wechselstrom"') < iwHtml.indexOf('id="drehstrom"'), "Einphasenwechselstrom muss vor Drehstrom stehen");

// Getriebe-Nahansicht: direkt drehbar (Maus + Finger), fester Wälzpunkt, bewegter Kontaktpunkt auf der Eingriffslinie
const getriebeNah = js.slice(js.indexOf("DIAGRAMS.getriebe_nah = {"), js.indexOf("DIAGRAMS.bewehrung = {"));
assert.ok(/interactive:\s*true/.test(getriebeNah), "Getriebe-Nahansicht: interaktiv-Schalter fehlt");
assert.ok(/pointerdown/.test(getriebeNah) && /pointermove/.test(getriebeNah) && /setPointerCapture/.test(getriebeNah), "Getriebe-Nahansicht: Ziehen mit Maus/Finger fehlt");
assert.ok(/Wälzpunkt \(fest\)/.test(getriebeNah) && /Teilkreise berühren sich im festen Wälzpunkt/.test(getriebeNah), "Getriebe-Nahansicht: fester Wälzpunkt fehlt");
assert.ok(/Eingriffslinie/.test(getriebeNah) && /dgm-action-line/.test(getriebeNah) && /contactS/.test(getriebeNah) && /dgm-contact-pt/.test(getriebeNah), "Getriebe-Nahansicht: bewegter Kontaktpunkt auf der Eingriffslinie fehlt");
assert.ok(/Genau ein markierter Kontaktpunkt/.test(getriebeNah) && /const contactS =/.test(getriebeNah) && !/contactPts/.test(getriebeNah), "Getriebe-Nahansicht: es darf nur ein Kontaktpunkt gleichzeitig gezeigt werden");
// Kontaktpunkt muss auf der aktuellen Zahnflanke liegen (Schnitt Flanke × Eingriffslinie), nicht nur linear mitlaufen
assert.ok(/const pinionPt =/.test(getriebeNah) && /const flankOnAction =/.test(getriebeNah) && /const contactS = flankHits\.length \? Math\.max\(\.\.\.flankHits\) : fallbackS;/.test(getriebeNah), "Getriebe-Nahansicht: Kontaktpunkt muss auf der treibenden Zahnflanke berechnet werden");
assert.ok(/Kontaktpunkt \(bewegt\)/.test(getriebeNah), "Getriebe-Nahansicht: Beschriftung des bewegten Kontaktpunkts fehlt");
assert.ok(!/Auflagefläche|dgm-guide-warn/.test(getriebeNah) && !/\.dgm-contact\b(?!-pt)/.test(css), "Getriebe-Nahansicht: irreführende Kontaktfläche noch vorhanden");
assert.ok(/z1 = 12, z2 = 16/.test(getriebeNah) && /z1 \/ z2/.test(getriebeNah), "Getriebe-Nahansicht: Zähnezahlen/Übersetzung fehlen");
assert.ok(/if \(d\.setup\)/.test(js) && /api\.redrawSvg/.test(js), "Setup-Hook für interaktive Diagramme fehlt");
assert.ok(/\.dgm-action-line\b/.test(css) && /\.dgm-contact-pt\b/.test(css), "CSS für Eingriffslinie/Kontaktpunkt fehlt");
assert.ok(/\.dgm-charge-ball\b/.test(css) && /\.dgm-field-ball\b/.test(css), "CSS für Ladungs-/Feldkugeln fehlt");
assert.ok(/Kontaktpunkt/.test(iwHtml) && /Eingriffslinie/.test(iwHtml) && !/zwei Stellen/.test(iwHtml), "HTML: bewegter Kontaktpunkt/Eingriffslinie in Abschnitt 9.2 fehlt");

// Themengruppen und Anker: TOC-Ziele existieren, Gruppenreihenfolge stimmt
const groups = [...html.matchAll(/<p class="gruppe-titel">([^<]+)<\/p>/g)].map((m) => m[1]);
assert.deepStrictEqual(groups, ["Baustoffe &amp; Tragwerk", "Elektrotechnik", "Maschinenbau &amp; Fertigung", "Bauphysik"], "Vier Themengruppen erwartet");
const tocBlock = html.slice(html.indexOf('<aside class="toc"'), html.indexOf("</aside>"));
const tocTargets = [...tocBlock.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
for (const id of tocTargets) assert.ok(new RegExp(`id="${id}"`).test(html), `TOC-Ziel #${id} fehlt`);
assert.ok(/<li class="toc-gruppe">Aufgaben &amp; Prüfung<\/li>/.test(tocBlock), "TOC-Gruppe Aufgaben & Prüfung fehlt");
assert.ok(!/\(\d{2}\.\d\)<\/a>/.test(tocBlock), "TOC darf keine Halbjahreszahlen wie (12.1) enthalten");
assert.ok(/href="#aufgaben">13 Aufgaben</.test(tocBlock) && !/13 18 Aufgaben/.test(tocBlock), "Aufgaben-Zahl im TOC muss ohne 18 erscheinen");
const sectionIds = [...html.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]);
assert.deepStrictEqual(sectionIds, [
  "pruefung", "beton", "stahlbeton", "wechselstrom", "drehstrom", "motor",
  "drehen", "welle", "getriebe", "passfeder-lager", "waermeschutz", "feuchteschutz", "aufgaben", "tipps",
], "Abschnittsreihenfolge der Themengruppen stimmt nicht");
let currentSec = 0;
for (const m of html.matchAll(/<h2 id="[^"]+"><span class="num">Abschnitt (\d+)<\/span>|<h3>(\d+)\.(\d+)/g)) {
  if (m[1]) { currentSec = Number(m[1]); continue; }
  assert.strictEqual(Number(m[2]), currentSec, `Unterabschnitt ${m[2]}.${m[3]} passt nicht zu Abschnitt ${currentSec}`);
}
for (const [n, id] of [[1, "pruefung"], [14, "tipps"]]) {
  assert.ok(new RegExp(`<h2 id="${id}"><span class="num">Abschnitt ${n}</span>`).test(html), `Abschnitt ${n} falsch nummeriert`);
}

const glaser = js.slice(js.indexOf("DIAGRAMS.glaser = {"), js.indexOf("DIAGRAMS.statik = {"));
assert.ok(/pPts\.map\(.*\)\.join\(" L"\), "dgm-dashed-accent"/.test(glaser), "Glaser: Dampfdrucklinie muss gestrichelt sein");
assert.ok(/L\(462, 158, 490, 158, "dgm-dashed-accent"\)/.test(glaser), "Glaser: Legendenstrich muss gestrichelt sein");
assert.ok(/id="gl-tau"/.test(glaser) && /dgm-tauarea/.test(glaser) && /Tauwasserzone/.test(glaser), "Glaser: Tauwasserzone muss markiert sein");
assert.ok(/const zones = \[\];/.test(glaser) && /pAtX\(x\) - psatAtX\(x\)/.test(glaser), "Glaser: Tauwasserbereich aus p über p_sat bestimmen");
assert.ok(glaser.includes("const satPts = [[xs, yP(psat(thSi))]];") && glaser.includes("bounds.forEach((b, i) => satPts.push([xsB[i + 1], yP(b.psat)]));"), "Glaser: p_sat muss linear zwischen den Schichtgrenzen verlaufen");
assert.ok(!/R\(xa, bandTop/.test(glaser) && !/bandTop \+ bandH \+ 14/.test(glaser), "Glaser: Tauwasserzone darf nicht über der Schicht-Schraffur liegen");
assert.ok(glaser.includes("const pAtX = (x) => pi + ((pe - pi) * (x - xs)) / (xe - xs);"), "Glaser: p ohne Tau muss vereinfacht linear über die Wanddicke laufen");
assert.ok(glaser.includes("if (tau) pPts.push([xsB[tau.idx + 1], yP(tau.psat)]);"), "Glaser: p mit Tau muss über die Tauebene geführt werden");
assert.ok(glaser.includes('tau ? "p mit Tau" : "p ohne Tau"'), "Glaser: Legende muss p mit/ohne Tau unterscheiden");
assert.ok(/MAX_WALL_LAYERS = (\d+)/.test(js) && Number(js.match(/MAX_WALL_LAYERS = (\d+)/)[1]) > 4, "Mehr als 4 Wandschichten müssen möglich sein");
assert.ok(/id: "schichten"/.test(js), "Schichtanzahl-Auswahl fehlt");
assert.ok(/data-in-num=/.test(js) && /inputmode="decimal"/.test(js), "Textfeld für Schichtdicken fehlt");

const scriptPos = html.indexOf("../assets/diagrams-iw.js");
const appPos = html.indexOf("../assets/app.js");
assert.ok(scriptPos > 0 && appPos > scriptPos, "diagrams-iw.js muss vor app.js geladen werden");

// Vier Grund-Schraffurmuster, Dampfbremse gestrichelt
const patBlock = js.slice(js.indexOf("const WALL_PATTERNS = {"), js.indexOf("const wallDefs"));
const patKeys = [...patBlock.matchAll(/^\s{4}([a-z]+):\s*\(id[,)]/gm)].map((m) => m[1]);
assert.deepStrictEqual(patKeys.sort(), ["alt", "dash", "diag", "dots"], "genau vier Wandmuster erwartet");
assert.ok(/k === "bremse" \? "dash"/.test(js), "Dampfbremse muss das gestrichelte Muster verwenden");
assert.ok(/alt: \(id, w = 13, h = 52, x = 0, y = 0, turn = false\) =>/.test(patBlock) && /class="dgm-hatch-line" fill="none"/.test(patBlock), "Dämmstoffe brauchen die geschwungene 8-Schraffur");
assert.ok(js.includes('wallDefs("ws", layers, { xsB, widths, bandTop, bandH, turn: true })') && js.includes('wallDefs("gl", layers, { xsB, widths, bandTop, bandH })'), "Dämmstoff-Schraffur muss an Schichtgrenzen und Bandkanten ausgerichtet sein");
const wsLabel = js.slice(js.indexOf("DIAGRAMS.waermeschutz = {"), js.indexOf("DIAGRAMS.glaser = {"));
assert.ok(wsLabel.includes('T(x0 - 8, bandTop + bandH / 2 + 4, "innen", "dgm-label", "end")'), "Wärmeschutz: „innen“ muss links neben der Achse stehen");
const wsBlock = js.slice(js.indexOf("DIAGRAMS.waermeschutz = {"), js.indexOf("DIAGRAMS.glaser = {"));
assert.ok(wsBlock.includes("const thMin = v.te, thMax = v.ti;") && wsBlock.includes("const yT = 42, yB = 276;") && wsBlock.includes("const bandTop = yT, bandH = yB - bandTop;"), "Wärmeschutz: 20 °C muss an der oberen Schraffurkante liegen und die Schraffur bis -5 °C reichen");
assert.ok(/fill: `url\(#\$\{opt\.prefix\}-bremse\)`/.test(js), "Dampfbremse-Fläche muss auf ihr Muster zeigen");
assert.ok(/WALL_PATTERNS\.\[?pat\]?\(/.test(js) || /WALL_PATTERNS\[pat\]\(/.test(js), "Muster müssen über WALL_PATTERNS gewählt werden");

// Schichtzeile: Überschrift, Materialauswahl und Dicke in einer Zeile
assert.ok(/<div class="dgm-layer-row"/.test(js), "Schichtzeile (dgm-layer-row) fehlt");
assert.ok(/\.dgm-layer-row\s*\{[^}]*display:\s*grid/.test(css), "CSS für Schichtzeile fehlt");
assert.ok(/\.dgm-hatch-dash\s*\{[^}]*stroke-dasharray/.test(css), "CSS für gestricheltes Muster fehlt");

// Vergrößerungsansicht für alle Diagramme
assert.ok(/data-zoom="in"/.test(js) && /data-zoom="out"/.test(js) && /data-zoom="close"/.test(js), "Zoom-Steuerung fehlt");
assert.ok(/clone\.querySelectorAll\("\[id\]"\)/.test(js) && /zoom-\$\{old\}/.test(js), "Zoom muss SVG-IDs umschreiben");
assert.ok(/e\.key === "Escape"/.test(js), "Escape schließt die Vergrößerung nicht");
assert.ok(/\.diagramm-zoom\b/.test(css) && /\.diagramm-zoom-btn\b/.test(css), "CSS für Vergrößerung fehlt");
assert.ok(/addEventListener\("wheel"/.test(js) && /passive:\s*false/.test(js), "Mausrad-Zoom fehlt");
assert.ok(/pointerdown/.test(js) && /pointers\.size === 2/.test(js) && /setPointerCapture/.test(js), "Zwei-Finger-Pinch-Zoom fehlt");
assert.ok(/e\.pointerType === "mouse" && e\.button !== 0/.test(js) && /classList\.add\("is-panning"\)/.test(js), "Maus-Drag zum Verschieben fehlt");
assert.ok(/addEventListener\("selectstart"/.test(js) && /addEventListener\("mousedown"/.test(js), "Textauswahl-Sperre beim Ziehen fehlt");
assert.ok(/touch-action:\s*none/.test(css) && /cursor:\s*grab/.test(css) && /user-select:\s*none/.test(css), "Zoom-Viewport muss eigene Touch-Gesten und Drag-Cursor erlauben");

// Getriebe: echte Pfeilspitzen, kämmende Zähne, kräftige Kraftpfeile
assert.ok(/const arcArrow = /.test(js) && /<polygon points=/.test(js.slice(js.indexOf("const arcArrow"), js.indexOf("const svg"))), "arcArrow mit Pfeilspitze fehlt");
const getriebe = js.slice(js.indexOf("DIAGRAMS.getriebe = {"), js.indexOf("DIAGRAMS.getriebe_nah = {"));
assert.strictEqual((getriebe.match(/arcArrow\(/g) || []).length, 2, "Getriebe braucht zwei Drehrichtungspfeile");
assert.ok(/0\.15 \* pitch/.test(getriebe) && /0\.30 \* pitch/.test(getriebe) && /1\.25 \* modPx/.test(getriebe), "Zahnprofil mit schmalerem Kopf und Lücke fehlt");
assert.ok(/dgm-warn dgm-force/.test(getriebe) && /dgm-ink dgm-force/.test(getriebe), "Getriebekräfte brauchen kräftige Pfeile");
assert.ok(!/dgm-halo|dgm-tag/.test(getriebe), "Getriebekräfte dürfen keinen weißen Halo haben");
assert.ok(/T\(px, ftTop - 7, "F_t"/.test(getriebe) && /L\(px \+ 44, cy - 2, px \+ 44, cy - 5, "dgm-guide"\)/.test(getriebe) && /T\(px \+ 44, cy - 11, "F_r"/.test(getriebe), "F_t/F_r müssen außerhalb der Zähne mit Hilfslinie sitzen");

// Architektur-Maße nur bei Wärmeschutz, Glaser und Statik; dort ohne Einheit/„gesamt“ und mit hochgestellten Nachkommastellen
assert.ok(/const archNum = /.test(js) && /supDigits = "⁰¹²³⁴⁵⁶⁷⁸⁹"/.test(js), "Hochgestellte Nachkommastellen fehlen");
for (const name of ["waermeschutz", "glaser", "statik"]) {
  const block = js.slice(js.indexOf(`DIAGRAMS.${name} = {`));
  const next = block.indexOf("DIAGRAMS.", 10);
  const body = next > 0 ? block.slice(0, next) : block;
  assert.ok(/dimH\(|dimChain\(|dimV\(/.test(body), `${name}: keine Architektur-Maßlinie`);
  assert.ok(!/gesamt/.test(body), `${name}: „gesamt“ muss aus der Maßkette raus`);
}
for (const name of ["waermeschutz", "glaser"]) {
  const block = js.slice(js.indexOf(`DIAGRAMS.${name} = {`));
  const body = block.slice(0, block.indexOf("DIAGRAMS.", 10));
  assert.ok(/dimChain\(xsB, layers\.map\(\(l\) => archNum/.test(body), `${name}: Schichtdicken ohne hochgestellte Nachkommastellen`);
  assert.ok(/dimH\(xs, xe, yD2, archNum\(totalD \* 100\)/.test(body), `${name}: Gesamtdicke muss reine Zahl sein`);
}
for (const name of ["drehen", "passfeder", "getriebe", "bewehrung"]) {
  const block = js.slice(js.indexOf(`DIAGRAMS.${name} = {`));
  const next = block.indexOf("DIAGRAMS.", 10);
  const body = next > 0 ? block.slice(0, next) : block;
  assert.ok(!/dimH\(|dimChain\(|dimV\(/.test(body), `${name}: Architektur-Maße müssen entfernt sein`);
}
assert.ok(/const yA = 272;/.test(getriebe) && /a = \$\{nf\(a, 1\)\} mm/.test(getriebe), "Getriebe: Achsabstand-Pfeil muss wieder da sein");

// Zoom: Standard 100 %, Einstellung je Grafik getrennt und gespeichert
assert.ok(/zoomByDiagram\[ui\.key\]/.test(js) && /saveZoom\(zoomUi\.key/.test(js), "Zoomstand muss je Grafik getrennt gespeichert werden");
assert.ok(/ZOOM_STORE = "zsw-iw-zoom"/.test(js) && /Number\.isFinite\(Number\(z\)\) \? Number\(z\) : 1/.test(js), "Zoom-Standard muss 100 % sein");
assert.ok(/aria-live="polite">100 %</.test(js), "Zoom-Anzeige muss bei 100 % starten");
assert.ok(/openZoom\(svgBox\.querySelector\("svg"\), d\.titel, e\.currentTarget, key/.test(js), "Diagrammschlüssel muss an den Zoom übergeben werden");

// Vollständige Anhangstabellen, keine Auszüge
const iwjs = fs.readFileSync(path.join(root, "assets/tasks-iw.js"), "utf8");
for (const [name, text] of [["HTML", html], ["tasks-iw.js", iwjs]]) {
  assert.ok(!/Auszug|Auszüge/.test(text), `${name}: „Auszug“ muss entfernt sein`);
}
for (const needle of ["6–8", "110–130", "6200", "6220", "IPE 80", "IPE 600", 'linie: "A", dmax: 8', 'linie: "U", dmax: 63', "Baureihe ${fCase.reihe}"]) {
  assert.ok(iwjs.includes(needle), `tasks-iw.js: vollständiger Anhang fehlt (${needle})`);
}
assert.ok(/"5", art: "Axial-Rillenkugellager"/.test(iwjs), "Axial-Rillenkugellager muss Baureihe 5 sein");
for (const needle of ["Pendelkugellager", "Axial-Rillenkugellager", "Axial-Zylinderrollenlager", "Zylinderrollenlager", "13 Aufgaben", "Betonstählen (DIN 488)"]) {
  assert.ok(html.includes(needle), `HTML: vollständiger Anhang/TOC fehlt (${needle})`);
}
assert.ok(/>8<\/td><td>Axial-Zylinderrollenlager/.test(html) && !/>8<\/td><td>Axial-Rillenkugellager/.test(html), "Baureihe 8 muss Axial-Zylinderrollenlager sein");
assert.ok(!/"8", art: "Axial-Rillenkugellager"/.test(iwjs), "Baureihe 8 darf nicht als Axial-Rillenkugellager bezeichnet werden");
assert.ok(/@media \(max-width: 64rem\)[\s\S]*font-size:\s*1rem/.test(css), "16px-Formularfelder für iPad fehlen");

// Schalter für IW-Sachbezüge: standardmäßig an, seitenweit, im Browser gespeichert
const app = fs.readFileSync(path.join(root, "assets/app.js"), "utf8");
assert.ok(/<input type="checkbox" id="sachbezug" checked>/.test(html) && /Sachbezüge anzeigen/.test(html), "Sachbezug-Schalter (Standard an) fehlt");
assert.ok(/<div class="aufgaben-steuerung no-print">/.test(html) && /id="alle-neu"/.test(html), "Aufgaben-Steuerung mit Neu-Mischen fehlt");
const otherHtml = ["analysis.html", "matrizen.html", "stochastik.html", "vektoren.html"]
  .map((f) => fs.readFileSync(path.join(root, "themen", f), "utf8"));
for (const text of otherHtml) assert.ok(!/id="sachbezug"/.test(text), "Sachbezug-Schalter gehört nur auf die IW-Seite");
assert.ok(/SACH_KEY = "zsw-iw-sachbezug"/.test(app) && /localStorage\.getItem\(SACH_KEY\)/.test(app) && /localStorage\.setItem\(SACH_KEY/.test(app), "Sachbezug-Einstellung muss im Browser gespeichert werden");
assert.ok(/sachbezugAktiv = saved !== "0"/.test(app) && /sachToggle\.checked = sachbezugAktiv/.test(app), "Sachbezug muss standardmäßig aktiv sein und gespeicherten Wert laden");
assert.ok(/data\.aufgabeSach \? data\.aufgabeSach : data\.aufgabe/.test(app), "Aufgabe muss je nach Schalter die Sachbezug-Variante rendern");
assert.ok(/taskData\.set\(host, data\)/.test(app) && /taskData\.get\(host\)/.test(app) && /paint\(task, host, data\)/.test(app), "Umschalten muss die aktuelle Aufgabe ohne neue Zahlen neu rendern");
assert.ok(/addEventListener\("click", \(\) => hosts\.forEach\(\(\{ task, host \}\) => mount\(task, host\)\)\)/.test(app) && /data-act="neu"/.test(app), "Neue Zahlen / Alle neu mischen muss die Sachbezug-Variante beibehalten");
assert.ok(/\.aufgaben-steuerung\s*\{[^}]*display:\s*flex/.test(css) && /\.sachbezug-schalter\s*\{[^}]*display:\s*inline-flex/.test(css), "CSS für Aufgaben-Steuerung/Sachbezug-Schalter fehlt");
assert.ok(/\.sachbezug-schalter input\s*\{[^}]*accent-color/.test(css), "CSS für die Sachbezug-Checkbox fehlt");

// Startseite: je ein Fach-Block (Mathematik / Ingenieurwissenschaften), Top-Tabs laden die Fachseiten
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const matheBlock = index.slice(index.indexOf('<section class="fach fach-mathe"'), index.indexOf('<section class="fach fach-iw"'));
assert.ok(matheBlock && !index.includes("themen-reiter") && !index.includes("fach-einheit"), "Mathematik muss ein einzelner Block ohne vier Reiter sein");
assert.strictEqual((matheBlock.match(/class="karte /g) || []).length, 1, "Genau eine Mathematik-Karte erwartet");
assert.ok(/href="themen\/mathematik\.html"/.test(matheBlock), "Mathematik-Karte muss zur Mathematik-Seite führen");
const topNav = index.slice(index.indexOf('<nav class="topnav"'), index.indexOf("</nav>"));
const topLinks = [...topNav.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
assert.deepStrictEqual(topLinks, ["index.html", "themen/mathematik.html", "themen/ingenieurwissenschaften.html", "#pruefung"], "Fach-Tabs müssen Seiten laden, nicht auf der Startseite scrollen");
for (const target of ["themen/mathematik.html", "themen/ingenieurwissenschaften.html"]) {
  assert.ok(fs.existsSync(path.join(root, target)), `${target} fehlt`);
}
const mathePage = fs.readFileSync(path.join(root, "themen/mathematik.html"), "utf8");
assert.strictEqual((mathePage.match(/class="karte (fertig|bald)"/g) || []).length, 4, "Mathematik-Seite braucht vier Themenkarten");
for (const page of ["matrizen.html", "analysis.html", "vektoren.html", "stochastik.html"]) {
  assert.ok(new RegExp(`href="${page.replace(".", "\\.")}"`).test(mathePage), `Mathematik-Seite muss auf ${page} verlinken`);
}
assert.ok(/<a href="mathematik\.html" aria-current="page">Mathematik<\/a>/.test(mathePage), "Mathematik-Tab muss auf der Mathematik-Seite aktiv sein");

console.log(`OK: ${hosted.length} Diagramme gehostet und definiert, Feinschliff geprüft.`);
