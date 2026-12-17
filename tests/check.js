/* Selbsttest der Aufgabengeneratoren: node tests/check.js */
require("../assets/lib.js");
const tasks = [].concat(
  require("../assets/tasks-matrizen.js"),
  require("../assets/tasks-analysis.js"),
  require("../assets/tasks-iw.js")
);

const RUNS = 300;
let errors = 0;

function checkLatexString(s, where) {
  const problems = [];
  if (/NaN|undefined|Infinity|null/.test(s)) problems.push("kaputter Wert (NaN/undefined/…)");
  // $ müssen paarweise auftreten; $$ nur als Display-Begrenzer
  const noDisplay = s.replace(/\$\$/g, "");
  if ((noDisplay.match(/\$/g) || []).length % 2 !== 0) problems.push("unpaariges $");
  const begins = (s.match(/\\begin\{/g) || []).length;
  const ends = (s.match(/\\end\{/g) || []).length;
  if (begins !== ends) problems.push(`\\begin/\\end ungleich (${begins}/${ends})`);
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "{" && s[i - 1] !== "\\") depth++;
    if (s[i] === "}" && s[i - 1] !== "\\") depth--;
    if (depth < 0) break;
  }
  if (depth !== 0) problems.push("geschweifte Klammern unausgeglichen");
  if (problems.length) {
    errors++;
    console.log(`FEHLER ${where}: ${problems.join(", ")}`);
    console.log(s.slice(0, 600));
    console.log("---");
  }
}

for (const task of tasks) {
  for (let i = 0; i < RUNS; i++) {
    let data;
    try {
      data = task.gen();
    } catch (err) {
      errors++;
      console.log(`FEHLER ${task.id} Lauf ${i}: ${err.message}`);
      continue;
    }
    if (!data || !data.aufgabe || !data.loesung) { errors++; console.log(`FEHLER ${task.id}: leeres Ergebnis`); continue; }
    checkLatexString(data.aufgabe, `${task.id}.aufgabe`);
    checkLatexString(data.loesung, `${task.id}.loesung`);
    if (errors > 20) break;
  }
  if (errors > 20) break;
}

/* IW: amtliche Nummerierung (Aufgabe n, Teile n.1 …) in Aufgabe und Lösung */
const iwTasks = require("../assets/tasks-iw.js");
if (iwTasks.length !== 18) { errors++; console.log(`FEHLER IW: ${iwTasks.length} Aufgaben statt 18`); }
iwTasks.forEach((task, i) => {
  const n = i + 1;
  if (task.nr !== `Aufgabe ${n}`) { errors++; console.log(`FEHLER ${task.id}: nr ist "${task.nr}"`); }
  for (let run = 0; run < 5; run++) {
    const data = task.gen();
    for (const [key, text] of [["aufgabe", data.aufgabe], ["loesung", data.loesung]]) {
      const oldLabel = /(^|[>\n])\s*[a-f]\)/.exec(text);
      if (oldLabel) { errors++; console.log(`FEHLER ${task.id}.${key}: alte Teilaufgabe "${oldLabel[0].trim()}"`); }
      if (!new RegExp(`(^|[>\\n])\\s*${n}\\.1\\b`).test(text)) {
        errors++; console.log(`FEHLER ${task.id}.${key}: Teilaufgabe ${n}.1 fehlt`);
      }
    }
  }
});

console.log(errors ? `${errors} Fehler gefunden.` : `OK: ${tasks.length} Aufgaben × ${RUNS} Läufe fehlerfrei, 18 IW-Aufgaben amtlich nummeriert.`);
process.exit(errors ? 1 : 0);
