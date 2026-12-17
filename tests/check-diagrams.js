// Kleiner Konsistenz-Check: Diagramm-Hosts in der IW-Seite <-> Definitionen in diagrams-iw.js.
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "themen/ingenieurwissenschaften.html"), "utf8");
const js = fs.readFileSync(path.join(root, "assets/diagrams-iw.js"), "utf8");

const hosted = [...html.matchAll(/data-diagramm="([^"]+)"/g)].map((m) => m[1]);
const defined = [...js.matchAll(/DIAGRAMS\.([A-Za-z0-9_]+)\s*=\s*\{/g)].map((m) => m[1]);

assert.strictEqual(hosted.length, 10, "10 Diagramm-Hosts erwartet");
assert.strictEqual(new Set(hosted).size, hosted.length, "doppelte data-diagramm-Keys");
assert.deepStrictEqual([...hosted].sort(), [...defined].sort(), "Hosts und Definitionen müssen übereinstimmen");

for (const key of defined) {
  const block = js.slice(js.indexOf(`DIAGRAMS.${key} = {`));
  const next = block.indexOf("DIAGRAMS.", 10);
  const body = next > 0 ? block.slice(0, next) : block;
  assert.ok(/render\s*\(v\)/.test(body), `${key}: render(v) fehlt`);
  assert.ok(/controls\s*:\s*\[/.test(body), `${key}: controls fehlt`);
}

const glaser = js.slice(js.indexOf("DIAGRAMS.glaser = {"), js.indexOf("DIAGRAMS.statik = {"));
assert.ok(/yP\(pi\).*dgm-dashed-accent/.test(glaser), "Glaser: Dampfdruckgerade muss gestrichelt sein");
assert.ok(/L\(462, 158, 490, 158, "dgm-dashed-accent"\)/.test(glaser), "Glaser: Legendenstrich muss gestrichelt sein");
assert.ok(/MAX_WALL_LAYERS = (\d+)/.test(js) && Number(js.match(/MAX_WALL_LAYERS = (\d+)/)[1]) > 4, "Mehr als 4 Wandschichten müssen möglich sein");
assert.ok(/id: "schichten"/.test(js), "Schichtanzahl-Auswahl fehlt");
assert.ok(/data-in-num=/.test(js) && /inputmode="decimal"/.test(js), "Textfeld für Schichtdicken fehlt");

const scriptPos = html.indexOf("../assets/diagrams-iw.js");
const appPos = html.indexOf("../assets/app.js");
assert.ok(scriptPos > 0 && appPos > scriptPos, "diagrams-iw.js muss vor app.js geladen werden");

console.log(`OK: ${hosted.length} Diagramme gehostet und definiert.`);
