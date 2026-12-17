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

console.log(errors ? `${errors} Fehler gefunden.` : `OK: ${tasks.length} Aufgaben × ${RUNS} Läufe fehlerfrei.`);
process.exit(errors ? 1 : 0);
