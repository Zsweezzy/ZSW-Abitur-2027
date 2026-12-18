// Prüft Rechtshinweise, Lizenzen und Footer-Links: node tests/check-rechtliches.js
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const pages = ["index.html", ...fs.readdirSync(path.join(root, "themen"))
  .filter((f) => f.endsWith(".html"))
  .sort()
  .map((f) => `themen/${f}`)];

for (const page of pages) {
  const html = read(page);
  const footer = html.slice(html.indexOf('<footer class="site-foot">'));
  assert.ok(footer, `${page}: Footer fehlt`);
  const legalHref = page.startsWith("themen/") ? "../rechtliches.html" : "rechtliches.html";
  assert.ok(footer.includes(`href="${legalHref}"`), `${page}: Footer muss auf ${legalHref} verlinken`);
  assert.ok(/alle Rechte vorbehalten/.test(footer) && /\bMIT\b/.test(footer), `${page}: Footer muss Rechte- und Lizenzhinweis enthalten`);
  assert.ok(!/USEFULL/.test(html), `${page}: veröffentlichter Inhalt darf nicht auf lokalen Ordner USEFULL verweisen`);
}

const legal = read("rechtliches.html");
for (const needle of [
  "Unabhängiges Lernangebot",
  "Alle Rechte vorbehalten",
  "MIT-Lizenz",
  "Fremdmaterialien",
  "Haftung",
  "vendor/katex/LICENSE",
  'href="rechtliches.html"',
]) {
  assert.ok(legal.includes(needle), `rechtliches.html: "${needle}" fehlt`);
}

const license = read("LICENSE");
assert.ok(/^MIT License/m.test(license) && /Copyright \(c\) 2026 Zsweezzy/.test(license), "LICENSE: MIT-Lizenz mit Urheber fehlt");
assert.ok(/Permission is hereby granted, free of charge/.test(license), "LICENSE: MIT-Erlaubnistext fehlt");
assert.ok(/THE SOFTWARE IS PROVIDED "AS IS"/.test(license), "LICENSE: Haftungsausschluss fehlt");

const notice = read("RECHTLICHE-HINWEISE.md");
for (const needle of ["Unabhängiges Lernangebot", "Alle Rechte vorbehalten", "MIT-Lizenz", "USEFULL/", "vendor/katex/LICENSE"]) {
  assert.ok(notice.includes(needle), `RECHTLICHE-HINWEISE.md: "${needle}" fehlt`);
}

const katexLicense = read("vendor/katex/LICENSE");
assert.ok(/MIT License/.test(katexLicense) && /Khan Academy and other contributors/.test(katexLicense), "vendor/katex/LICENSE: KaTeX-MIT-Lizenz fehlt");

const gitignore = read(".gitignore");
assert.ok(/^USEFULL\/$/m.test(gitignore), ".gitignore: USEFULL/ muss ausgeschlossen bleiben");

const readme = read("README.md");
for (const needle of ["## Lizenz und Rechte", "MIT-Lizenz", "alle Rechte vorbehalten", "nicht veröffentlicht"]) {
  assert.ok(readme.includes(needle), `README.md: "${needle}" fehlt`);
}

console.log(`OK: ${pages.length} Seiten mit Rechtshinweis/Footer-Link, Lizenzen und Ausschluss von USEFULL/ geprüft.`);
