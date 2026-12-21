/* Aufgaben-Generatoren: Matrizen (WLK Mathematik-Tech, Abitur NRW 2027).
   Jede Aufgabe liefert { aufgabe, loesung } als HTML mit $...$-Formeln.
   Alle Zahlen werden pro Aufruf neu gezogen; die Lösungen werden mitgerechnet. */
(function (root) {
  "use strict";
  const {
    ri, pick, shuffle, R, mul, mv, det2, det3, inv2,
    num, pm, pv, pmr, gauss, dreh,
  } = root.MLib;

  const d = (latex) => `<div class="formelblock">$$${latex}$$</div>`;
  const par = (x) => (x < 0 ? `(${x})` : `${x}`);
  const li = (text, p) => `<li><span class="text">${text}${p ? ` <span class="punkte">(${p} P)</span>` : ""}</span></li>`;

  function augLatex(m, cols) {
    const spec = "c".repeat(cols) + "|c";
    return String.raw`\left(\begin{array}{${spec}}` +
      m.map((row) => row.map((x) => (x.tex ? x.tex() : String(x))).join(" & ")).join(String.raw` \\ `) +
      String.raw`\end{array}\right)`;
  }

  function triangle() {
    for (;;) {
      const p = [0, 1, 2].map(() => [ri(-4, 4), ri(-4, 4)]);
      const u = [p[1][0] - p[0][0], p[1][1] - p[0][1]];
      const v = [p[2][0] - p[0][0], p[2][1] - p[0][1]];
      if (u[0] * v[1] - u[1] * v[0] !== 0) return p;
    }
  }

  function randIntMatrix(n, a, b) {
    return Array.from({ length: n }, () => Array.from({ length: n }, () => ri(a, b)));
  }

  /* =========================================================
     TEIL A – ohne Hilfsmittel
     ========================================================= */

  /* 1.1 Matrizenmultiplikation und Determinante */
  function genA1() {
    let A, B;
    do { A = randIntMatrix(2, -3, 4); } while (det2(A) === 0);
    do { B = randIntMatrix(2, -2, 3); } while (det2(B) === 0);
    const C = mul(A, B);
    const dA = det2(A), dB = det2(B), dC = det2(C);

    const aufgabe = `
      <p>Gegeben sind die Matrizen</p>
      ${d(`A=${pm(A)}, \\qquad B=${pm(B)}`)}
      <ol class="teil">
        ${li(`Berechnen Sie $C=A\\cdot B$.`, 2)}
        ${li(`Bestimmen Sie $\\det(A)$ und deuten Sie den Betrag von $\\det(A)$ als Flächeninhaltsfaktor.`, 2)}
        ${li(`Weisen Sie nach, dass $\\det(A\\cdot B)=\\det(A)\\cdot\\det(B)$ gilt.`, 1)}
      </ol>`;

    const loesung = `
      <h4>a) Matrixprodukt</h4>
      <p class="schritt">Zeile von $A$ mal Spalte von $B$: Der Eintrag $c_{ij}$ ist das Skalarprodukt der $i$-ten Zeile von $A$ mit der $j$-ten Spalte von $B$. Beispiel:
      $c_{11}=(${A[0][0]})\\cdot(${B[0][0]})+(${A[0][1]})\\cdot(${B[1][0]})=${C[0][0]}$.</p>
      ${d(`C=A\\cdot B=${pm(A)}\\cdot${pm(B)}=${pm(C)}`)}
      <h4>b) Determinante</h4>
      ${d(`\\det(A)=${par(A[0][0])}\\cdot${par(A[1][1])}-${par(A[0][1])}\\cdot${par(A[1][0])}=${dA}`)}
      <p class="schritt">Die zugehörige Abbildung vervielfacht Flächeninhalte mit dem Faktor
      <span class="ergebnis">$|\\det(A)|=${Math.abs(dA)}$</span>. Das Vorzeichen gibt die Orientierung an
      (negativ bedeutet Umklappung).</p>
      <h4>c) Multiplikativität</h4>
      ${d(`\\det(A\\cdot B)=\\det(C)=${par(C[0][0])}\\cdot${par(C[1][1])}-${par(C[0][1])}\\cdot${par(C[1][0])}=${dC}`)}
      ${d(`\\det(A)\\cdot\\det(B)=(${dA})\\cdot(${dB})=${dA * dB}`)}
      <p class="schritt">Beide Seiten liefern $${dC}$; die Behauptung ist damit nachgewiesen.</p>`;

    return { aufgabe, loesung };
  }

  /* 1.2 Inverse Matrix und LGS */
  function genA2() {
    let A;
    do { A = randIntMatrix(2, -3, 3); } while (Math.abs(det2(A)) !== 1);
    const det = det2(A);
    const inv = inv2(A);
    let x0 = [ri(-3, 3), ri(-3, 3)];
    if (x0[0] === 0 && x0[1] === 0) x0 = [2, -1];
    const b = mv(A, x0);
    const check = mul(A, inv);

    const aufgabe = `
      <p>Gegeben ist die Matrix</p>
      ${d(`A=${pm(A)}\\quad\\text{und der Vektor}\\quad \\vec b=${pv(b)}.`)}
      <ol class="teil">
        ${li(`Bestimmen Sie die inverse Matrix $A^{-1}$.`, 3)}
        ${li(`Lösen Sie mit Hilfe von $A^{-1}$ das lineare Gleichungssystem $A\\vec x=\\vec b$.`, 2)}
      </ol>`;

    const loesung = `
      <h4>a) Inverse Matrix</h4>
      <p class="schritt">Für $A=\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}$ gilt
      $A^{-1}=\\dfrac{1}{\\det(A)}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}$.</p>
      ${d(`\\det(A)=${par(A[0][0])}\\cdot${par(A[1][1])}-${par(A[0][1])}\\cdot${par(A[1][0])}=${det}`)}
      ${d(`A^{-1}=\\frac{1}{${det}}\\cdot\\begin{pmatrix}${A[1][1]}&${-A[0][1]}\\\\${-A[1][0]}&${A[0][0]}\\end{pmatrix}=${pm(inv)}`)}
      <p class="schritt">Probe: $A\\cdot A^{-1}=${pm(check)}=E$. Also ist $A$ invertierbar.</p>
      <h4>b) Gleichungssystem</h4>
      <p class="schritt">Aus $A\\vec x=\\vec b$ folgt durch Multiplikation mit $A^{-1}$ von links: $\\vec x=A^{-1}\\vec b$.</p>
      ${d(`\\vec x=${pm(inv)}\\cdot${pv(b)}=${pv(x0)}`)}
      <p class="schritt">Also $x_1=${x0[0]},\\ x_2=${x0[1]}$. Probe durch Einsetzen in $A\\vec x$:
      $${pm(A)}\\cdot${pv(x0)}=${pv(b)}$ ✓</p>`;

    return { aufgabe, loesung };
  }

  /* 1.3 Affine Abbildung aus drei Punktpaaren */
  function genA3() {
    let M;
    do { M = randIntMatrix(2, -2, 2); } while (det2(M) === 0);
    const t = [ri(-4, 4), ri(-3, 3)];
    const pts = triangle();
    const img = pts.map((p) => { const q = mv(M, p); return [q[0] + t[0], q[1] + t[1]]; });
    const D = [ri(-4, 4), ri(-4, 4)];
    const Dimg = (() => { const q = mv(M, D); return [q[0] + t[0], q[1] + t[1]]; })();
    const A = pts[0], B = pts[1], C = pts[2];
    const P2 = [[B[0] - A[0], C[0] - A[0]], [B[1] - A[1], C[1] - A[1]]];
    const Q2 = [[img[1][0] - img[0][0], img[2][0] - img[0][0]], [img[1][1] - img[0][1], img[2][1] - img[0][1]]];
    const detP = det2(P2);
    const P2invR = [[R(P2[1][1], detP), R(-P2[0][1], detP)], [R(-P2[1][0], detP), R(P2[0][0], detP)]];
    const Mcheck = mul(Q2, inv2(P2)).map((row) => row.map((x) => Math.round(x)));
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      if (Mcheck[i][j] !== M[i][j]) throw new Error("A3: Matrixrekonstruktion fehlgeschlagen");
    }

    const aufgabe = `
      <p>Eine affine Abbildung $f$ mit $\\vec x\\mapsto\\vec x\'=M\\vec x+\\vec t$ ordnet den Punkten $A$, $B$ und $C$
      die Bildpunkte $A'$, $B'$ und $C'$ zu:</p>
      ${d(`A(${A.join("|")}),\\ B(${B.join("|")}),\\ C(${C.join("|")})`)}
      ${d(`A'(${img[0].join("|")}),\\ B'(${img[1].join("|")}),\\ C'(${img[2].join("|")})`)}
      <ol class="teil">
        ${li(`Bestimmen Sie die Abbildungsmatrix $M$ und den Verschiebungsvektor $\\vec t$.`, 3)}
        ${li(`Berechnen Sie damit den Bildpunkt $D'$ von $D(${D.join("|")})$.`, 2)}
      </ol>`;

    const loesung = `
      <h4>a) Matrix und Verschiebung</h4>
      <p class="schritt">Für eine affine Abbildung gilt $\\vec x\'-\\vec a\'=M(\\vec x-\\vec a)$, die Verschiebung fällt in den Differenzen heraus. Damit:</p>
      ${d(`M\\cdot\\underbrace{${pm(P2)}}_{(\\,B-A\\;|\\;C-A\\,)}=${pm(Q2)}`)}
      <p class="schritt">Also $M=${pm(Q2)}\\cdot${pm(P2)}^{-1}$. Wegen $\\det${pm(P2)}=${detP}\\neq0$ ist die Matrix invertierbar:</p>
      ${d(`\\left(${pm(P2)}\\right)^{-1}=${pmr(P2invR)}`)}
      ${d(`M=${pm(Q2)}\\cdot${pmr(P2invR)}=${pm(M)}`)}
      <p class="schritt">Den Verschiebungsvektor erhält man aus $A'=M\\cdot A+\\vec t$, also $\\vec t=A'-M\\cdot A$:</p>
      ${d(`\\vec t=${pv(img[0])}-${pm(M)}\\cdot${pv(A)}=${pv(t)}`)}
      <p class="schritt">Ergebnis: $\\vec x\'=${pm(M)}\\vec x+${pv(t)}$. Probe mit $C$:
      $M\\cdot C+\\vec t=${pv(mv(M, C))}+${pv(t)}=${pv(img[2])}$ ✓</p>
      <h4>b) Bildpunkt $D'$</h4>
      ${d(`\\vec d\'=${pm(M)}\\cdot${pv(D)}+${pv(t)}=${pv(mv(M, D))}+${pv(t)}=${pv(Dimg)}`)}
      <p class="schritt">Also $D'(${Dimg.join("|")})$.</p>`;

    return { aufgabe, loesung };
  }

  /* 1.4 Drehung um den Ursprung */
  function genA4() {
    const w = pick([90, 180, 270]);
    const ang = dreh(w);
    const c = Math.round(ang.cv), s = Math.round(ang.sv);
    const Dm = [[c, -s], [s, c]];
    let P = [ri(-5, 5), ri(-5, 5)];
    if (P[0] === 0 && P[1] === 0) P = [3, 4];
    const P2 = mv(Dm, P);
    const len = Math.hypot(P[0], P[1]);
    const len2 = Math.hypot(P2[0], P2[1]);

    const aufgabe = `
      <p>Der Punkt $P(${P.join("|")})$ wird um den Koordinatenursprung um $${w}^\\circ$ gegen den Uhrzeigersinn gedreht.</p>
      <ol class="teil">
        ${li(`Geben Sie die Abbildungsmatrix der Drehung an.`, 2)}
        ${li(`Berechnen Sie die Koordinaten des Bildpunktes $P'$.`, 2)}
        ${li(`Begründen Sie, dass die Drehung den Abstand zum Ursprung erhält.`, 1)}
      </ol>`;

    const loesung = `
      <h4>a) Abbildungsmatrix</h4>
      <p class="schritt">Die Spalten sind die Bilder der Einheitsvektoren:
      $\\vec e_1\\mapsto(\\cos ${w}^\\circ\\,|\\,\\sin ${w}^\\circ)$, $\\vec e_2\\mapsto(-\\sin ${w}^\\circ\\,|\\,\\cos ${w}^\\circ)$.</p>
      ${d(`D_{${w}}=\\begin{pmatrix}\\cos ${w}^\\circ&-\\sin ${w}^\\circ\\\\\\sin ${w}^\\circ&\\cos ${w}^\\circ\\end{pmatrix}=${pm(Dm)}`)}
      <h4>b) Bildpunkt</h4>
      ${d(`\\vec p\'=D_{${w}}\\cdot\\vec p=${pm(Dm)}\\cdot${pv(P)}=${pv(P2)}`)}
      <p class="schritt">Also $P'(${P2.join("|")})$.</p>
      <h4>c) Abstandstreue</h4>
      <p class="schritt">Die Spalten von $D_{${w}}$ sind Einheitsvektoren und stehen senkrecht aufeinander
      ($\\cos^2 ${w}^\\circ+\\sin^2 ${w}^\\circ=1$). Daher gilt $|D\\vec p|^2=|\\vec p|^2$, also $|\\vec p\'|=|\\vec p|$.</p>
      <p class="schritt">Zahlenprobe: $|\\vec p|=\\sqrt{${par(P[0])}^2+${par(P[1])}^2}=\\sqrt{${P[0] * P[0] + P[1] * P[1]}}\\approx${num(len)}$ und
      $|\\vec p\'|=\\sqrt{${par(P2[0])}^2+${par(P2[1])}^2}=\\sqrt{${P2[0] * P2[0] + P2[1] * P2[1]}}\\approx${num(len2)}$ ✓</p>`;

    return { aufgabe, loesung };
  }

  /* 1.5 Verkettung: erst Spiegelung, dann Drehung */
  function genA5() {
    const spec = pick([
      { m: [[1, 0], [0, -1]], txt: "an der $x$-Achse gespiegelt" },
      { m: [[-1, 0], [0, 1]], txt: "an der $y$-Achse gespiegelt" },
      { m: [[-1, 0], [0, -1]], txt: "am Koordinatenursprung gespiegelt (Punktspiegelung)" },
      { m: [[0, 1], [1, 0]], txt: "an der Geraden mit der Gleichung $y=x$ gespiegelt" },
    ]);
    const w = pick([90, 180, 270]);
    const ang = dreh(w);
    const c = Math.round(ang.cv), s = Math.round(ang.sv);
    const S = spec.m;
    const Dm = [[c, -s], [s, c]];
    const G = mul(Dm, S);
    const H = mul(S, Dm);
    let P = [ri(-5, 5), ri(-5, 5)];
    if (P[0] === 0 && P[1] === 0) P = [2, -3];
    const P1 = mv(S, P);
    const P2 = mv(Dm, P1);
    const gleich = pm(H) === pm(G);

    const aufgabe = `
      <p>Eine Figur wird in der Ebene <strong>zuerst ${spec.txt}</strong> und <strong>anschließend um $${w}^\\circ$
      gegen den Uhrzeigersinn um den Ursprung gedreht</strong>.</p>
      <ol class="teil">
        ${li(`Geben Sie die Abbildungsmatrizen $S$ (Spiegelung) und $D$ (Drehung) an.`, 1)}
        ${li(`Bestimmen Sie die Matrix $G$ der Gesamtabbildung.`, 2)}
        ${li(`Berechnen Sie den Bildpunkt von $P(${P.join("|")})$ über die Gesamtabbildung.`, 1)}
        ${li(`Prüfen Sie, ob die umgekehrte Reihenfolge dasselbe Ergebnis liefert.`, 1)}
      </ol>`;

    const loesung = `
      <h4>a) Einzelmatrizen</h4>
      ${d(`S=${pm(S)}, \\qquad D=${pm(Dm)}`)}
      <h4>b) Gesamtabbildung</h4>
      <p class="schritt">„Erst $S$, dann $D$“ bedeutet $\\vec x\\mapsto D\\cdot(S\\vec x)=(D\\cdot S)\\vec x$.
      Die Matrix der Verkettung ist also das Produkt in <em>umgekehrter</em> Reihenfolge:</p>
      ${d(`G=D\\cdot S=${pm(Dm)}\\cdot${pm(S)}=${pm(G)}`)}
      <h4>c) Bildpunkt</h4>
      ${d(`\\vec p\'=G\\cdot\\vec p=${pm(G)}\\cdot${pv(P)}=${pv(P2)}`)}
      <p class="schritt">Zwischenschritt zur Kontrolle: $S\\vec p=${pv(P1)}$ und $D(S\\vec p)=${pv(P2)}=G\\vec p$ ✓
      Also $P'(${P2.join("|")})$.</p>
      <h4>d) Reihenfolge</h4>
      ${gleich
        ? `${d(`S\\cdot D=${pm(H)}=G`)}<p class="schritt">In diesem Sonderfall sind die Matrizen vertauschbar; das Ergebnis ist unabhängig von der Reihenfolge.</p>`
        : `${d(`S\\cdot D=${pm(H)}\\neq${pm(G)}=D\\cdot S`)}<p class="schritt">Die beiden Produkte stimmen nicht überein: $S\\cdot D\\neq D\\cdot S$. Die Reihenfolge der Verkettung ist daher wesentlich.</p>`}`;

    return { aufgabe, loesung };
  }

  /* 1.6 Lineares Gleichungssystem mit Gauß */
  function genA6() {
    let A, b, x0, g = null;
    do {
      A = randIntMatrix(3, -3, 3);
      if (det3(A) === 0) continue;
      x0 = [ri(-3, 3), ri(-3, 3), ri(-3, 3)];
      if (x0.every((v) => v === 0)) x0 = [1, 2, -1];
      b = mv(A, x0);
      g = gauss(A, b);
    } while (!g || !g.x);
    const steps = g.steps.map((s) => `${d(augLatex(s.m, 3))}<p class="schritt" style="text-align:center"><small>$ ${s.label} $</small></p>`).join("");
    const term = (c, v, first) => {
      if (c === 0) return "";
      const body = (Math.abs(c) === 1 ? "" : Math.abs(c)) + v;
      if (first) return (c < 0 ? "-" : "") + body;
      return (c < 0 ? " - " : " + ") + body;
    };
    const gl = [0, 1, 2].map((i) => {
      let s = "", first = true;
      [["x_1", 0], ["x_2", 1], ["x_3", 2]].forEach(([v, j]) => {
        const t = term(A[i][j], v, first);
        if (t) { s += t; first = false; }
      });
      return `${s} &= ${b[i]}`;
    }).join("\\\\");

    const aufgabe = `
      <p>Lösen Sie das lineare Gleichungssystem mit dem Gauß-Algorithmus.</p>
      ${d(`\\begin{aligned}${gl}\\end{aligned}`)}`;

    const loesung = `
      <h4>a) Erweiterte Koeffizientenmatrix</h4>
      ${d(augLatex([[R(A[0][0]), R(A[0][1]), R(A[0][2]), R(b[0])], [R(A[1][0]), R(A[1][1]), R(A[1][2]), R(b[1])], [R(A[2][0]), R(A[2][1]), R(A[2][2]), R(b[2])]], 3))}
      <h4>b) Vorwärtselimination</h4>
      ${steps || `<p class="schritt">Die Matrix ist bereits in Stufenform.</p>`}
      <h4>c) Rückwärtssubstitution</h4>
      <p class="schritt">Aus der Stufenform ergeben sich die Lösungen von unten nach oben durch Einsetzen:</p>
      ${d(`x_1=${g.x[0].tex()},\\quad x_2=${g.x[1].tex()},\\quad x_3=${g.x[2].tex()}`)}
      <p class="schritt">Gerundet: $x_1=${num(g.x[0].num())},\\ x_2=${num(g.x[1].num())},\\ x_3=${num(g.x[2].num())}$.
      Probe durch Einsetzen: $A\\vec x=${pv(mv(A, x0))}=\\vec b$ ✓</p>`;

    return { aufgabe, loesung };
  }

  /* 1.7 Projektion: idempotent, Fixpunkte */
  function genA7() {
    const achse = pick(["x", "y"]);
    const A = achse === "x" ? [[1, 0], [0, 0]] : [[0, 0], [0, 1]];
    let P = [ri(-4, 4), ri(-4, 4)];
    if (P[0] === 0 && P[1] === 0) P = [3, -2];
    const P2 = mv(A, P);
    const A2 = mul(A, A);

    const aufgabe = `
      <p>Die lineare Abbildung $f$ ist durch die Matrix $A=${pm(A)}$ gegeben. Sie beschreibt die senkrechte Projektion auf die $${achse}$-Achse.</p>
      <ol class="teil">
        ${li(`Berechnen Sie das Bild des Punktes $P(${P.join("|")})$ unter $f$.`, 1)}
        ${li(`Weisen Sie nach, dass $A\\cdot A=A$ gilt, und erläutern Sie die geometrische Bedeutung dieser Gleichung.`, 2)}
        ${li(`Bestimmen Sie alle Fixpunkte der Abbildung $f$.`, 2)}
      </ol>`;

    const loesung = `
      <h4>a) Bildpunkt</h4>
      ${d(`\\vec p\'=${pm(A)}\\cdot${pv(P)}=${pv(P2)}`)}
      <p class="schritt">Also $P'(${P2.join("|")})$.</p>
      <h4>b) $A^2=A$</h4>
      ${d(`A^2=${pm(A)}\\cdot${pm(A)}=${pm(A2)}=A`)}
      <p class="schritt">Bedeutung: Projiziert man einen bereits projizierten Punkt nochmals, ändert sich nichts – jeder Bildpunkt liegt schon auf der Achse und wird dort festgehalten. $A$ ist also idempotent.
      Zugleich ist $f$ <em>nicht</em> umkehrbar, denn $\\det(A)=0$: Punkte mit gleichem ${achse === "x" ? "$x$" : "$y$"}-Wert haben dasselbe Bild.</p>
      <h4>c) Fixpunkte</h4>
      <p class="schritt">Fixpunkte erfüllen $A\\vec x=\\vec x$:</p>
      ${d(achse === "x"
        ? `\\begin{pmatrix}1&0\\\\0&0\\end{pmatrix}\\begin{pmatrix}x\\\\y\\end{pmatrix}=\\begin{pmatrix}x\\\\y\\end{pmatrix}\\quad\\Rightarrow\\quad x=x,\\ \\ 0=y`
        : `\\begin{pmatrix}0&0\\\\0&1\\end{pmatrix}\\begin{pmatrix}x\\\\y\\end{pmatrix}=\\begin{pmatrix}x\\\\y\\end{pmatrix}\\quad\\Rightarrow\\quad 0=x,\\ \\ y=y`)}
      <p class="schritt">Also sind alle Punkte der $${achse}$-Achse Fixpunkte:
      $${achse === "x" ? "\\{(x\\,|\\,0)\\;|\\;x\\in\\mathbb R\\}" : "\\{(0\\,|\\,y)\\;|\\;y\\in\\mathbb R\\}"}$. Nur sie werden bei der Projektion nicht verändert.</p>`;

    return { aufgabe, loesung };
  }

  /* 1.8 Determinante 3x3 nach Sarrus, Spatvolumen */
  function genA8() {
    let A;
    do { A = randIntMatrix(3, -3, 3); } while (det3(A) === 0);
    const a = A[0][0], b = A[0][1], c = A[0][2], e = A[1][0], f = A[1][1], g = A[1][2], h = A[2][0], i = A[2][1], j = A[2][2];
    const det = det3(A);
    const p1 = a * f * j, p2 = b * g * h, p3 = c * e * i;
    const n1 = c * f * h, n2 = b * e * j, n3 = a * g * i;

    const aufgabe = `
      <p>Gegeben ist die Matrix</p>
      ${d(`A=${pm(A)}.`)}
      <ol class="teil">
        ${li(`Berechnen Sie $\\det(A)$ mit der Regel von Sarrus.`, 3)}
        ${li(`Die Spalten von $A$ spannen einen Spat auf. Bestimmen Sie dessen Volumen.`, 1)}
        ${li(`Begründen Sie, dass die zugehörige lineare Abbildung umkehrbar ist.`, 1)}
      </ol>`;

    const loesung = `
      <h4>a) Regel von Sarrus</h4>
      <p class="schritt">Die ersten beiden Spalten werden rechts an die Matrix angehängt. Dann werden die drei Hauptdiagonalprodukte addiert und die drei Nebendiagonalprodukte subtrahiert.</p>
      ${d(`\\begin{aligned}\\det(A)&=(${a})\\cdot(${f})\\cdot(${j})+(${b})\\cdot(${g})\\cdot(${h})+(${c})\\cdot(${e})\\cdot(${i})\\\\&\\quad-(${c})\\cdot(${f})\\cdot(${h})-(${b})\\cdot(${e})\\cdot(${j})-(${a})\\cdot(${g})\\cdot(${i})\\\\&=${p1}${p2 < 0 ? "-" : "+"}${Math.abs(p2)}${p3 < 0 ? "-" : "+"}${Math.abs(p3)}-${par(n1)}-${par(n2)}-${par(n3)}\\\\&=${det}\\end{aligned}`)}
      <h4>b) Spatvolumen</h4>
      <p class="schritt">Das Volumen des von den Spaltenvektoren aufgespannten Spats ist der Betrag der Determinante:</p>
      ${d(`V=|\\det(A)|=|${det}|=${Math.abs(det)}\\ \\text{Volumeneinheiten}`)}
      <h4>c) Umkehrbarkeit</h4>
      <p class="schritt">Da $\\det(A)=${det}\\neq0$ ist, sind die drei Spaltenvektoren linear unabhängig. Die Abbildung ist damit injektiv und surjektiv, also umkehrbar; die inverse Matrix $A^{-1}=\\dfrac{1}{\\det(A)}\\cdot\\operatorname{adj}(A)$ existiert.</p>`;

    return { aufgabe, loesung };
  }

  /* =========================================================
     TEIL B – mit MMS (GeoGebra Suite)
     ========================================================= */

  /* B1: Blechteil – affine Abbildungskette in der Ebene */
  function genB1() {
    const w = pick([30, 45, 60, 90]);
    const ang = dreh(w);
    const cv = ang.cv, sv = ang.sv;
    const Dnum = [[cv, -sv], [sv, cv]];
    let t;
    do { t = [ri(-5, 5), ri(-4, 4)]; } while (t[0] === 0 && t[1] === 0);
    const pts = triangle();
    const Dp = [ri(-3, 3), ri(-3, 3)];
    const rotAround = (p, cx, cy) => {
      const dx = p[0] - cx, dy = p[1] - cy;
      return [cx + cv * dx - sv * dy, cy + sv * dx + cv * dy];
    };
    const f = (p) => { const q = mv(Dnum, p); return [q[0] + t[0], q[1] + t[1]]; };
    const g = (p) => rotAround(p, Dp[0], Dp[1]);
    const imgF = pts.map(f);
    const imgG = pts.map(g);
    const flaeche = (p) => {
      const u = [p[1][0] - p[0][0], p[1][1] - p[0][1]], v = [p[2][0] - p[0][0], p[2][1] - p[0][1]];
      return Math.abs(u[0] * v[1] - u[1] * v[0]) / 2;
    };
    const A0 = flaeche(pts);
    const Dt = mv(Dnum, t);
    const Ddp = mv(Dnum, Dp);
    const svec = [Dp[0] - Ddp[0], Dp[1] - Ddp[1]];
    const r3 = (v) => v.map((x) => Math.round(x * 1000) / 1000);
    const names = ["A", "B", "C"];
    const Dtex = `\\begin{pmatrix}${ang.cos}&-${ang.sin}\\\\${ang.sin}&${ang.cos}\\end{pmatrix}`;

    const aufgabe = `
      <p>In einem Fertigungsbetrieb wird ein dreieckiges Blechteil mit den Eckpunkten
      $A(${pts[0].join("|")})$, $B(${pts[1].join("|")})$ und $C(${pts[2].join("|")})$ (Maße in cm) gefertigt.
      In einer Animationsdatei wird das Teil bewegt: Zuerst wird es um den Ursprung um $${w}^\\circ$ gegen den Uhrzeigersinn
      gedreht und anschließend um den Vektor $\\vec t=${pv(t)}$ verschoben. Die Abbildung heißt $f$.</p>
      <ol class="teil">
        ${li(`Geben Sie die Abbildungsmatrix $D$ der Drehung an und stellen Sie die Abbildungsgleichung $\\vec x\'=D\\vec x+\\vec t$ auf.`, 5)}
        ${li(`Berechnen Sie die Koordinaten der Bildpunkte $A'$, $B'$, $C'$ (auf zwei Nachkommastellen).`, 6)}
        ${li(`Alternativ soll das Dreieck um den Punkt $Z(${Dp.join("|")})$ gedreht werden. Leiten Sie die zugehörige Abbildungsgleichung her und berechnen Sie das Bild von $A$ unter dieser Drehung.`, 8)}
        ${li(`Berechnen Sie den Flächeninhalt des Dreiecks $A'B'C'$ und begründen Sie, dass er mit dem des Ausgangsdreiecks übereinstimmt.`, 6)}
        ${li(`Beurteilen Sie, ob es für das Endergebnis einen Unterschied macht, ob zuerst gedreht und dann verschoben wird oder umgekehrt.`, 5)}
      </ol>
      <p class="small">Hinweis: Ergebnisse dürfen mit der GeoGebra Suite (CAS) exakt oder gerundet angegeben werden; für die Anschauung eignen sich Geometrie- oder 3D-Rechner. Der Lösungsweg ist zu dokumentieren.</p>`;

    const loesung = `
      <h4>a) Abbildungsgleichung</h4>
      ${d(`D=\\begin{pmatrix}\\cos ${w}^\\circ&-\\sin ${w}^\\circ\\\\\\sin ${w}^\\circ&\\cos ${w}^\\circ\\end{pmatrix}=${Dtex}\\approx${pm(Dnum)}`)}
      ${d(`\\vec x\'=D\\vec x+\\vec t=${Dtex}\\vec x+${pv(t)}`)}
      <p class="schritt">GeoGebra Suite (CAS): <code>D := {{cos(${w}°), -sin(${w}°)}, {sin(${w}°), cos(${w}°)}}</code>, <code>t := {${t[0]}, ${t[1]}}</code> und <code>f(x) := D*x + t</code>.</p>
      <h4>b) Bildpunkte</h4>
      ${names.map((n, i) => d(`${n}'=${pm(Dnum)}\\cdot${pv(pts[i])}+${pv(t)}=${pv(r3(imgF[i]))}`)).join("")}
      <p class="schritt">Also (gerundet): ${names.map((n, i) => `$${n}'(${num(r3(imgF[i])[0])}\\,|\\,${num(r3(imgF[i])[1])})$`).join(", ")}.</p>
      <h4>c) Drehung um einen Punkt $Z$</h4>
      <p class="schritt">Drehung um $Z$: $Z$ in den Ursprung verschieben, dort drehen, zurückverschieben:</p>
      ${d(`\\vec x\'=D(\\vec x-\\vec z)+\\vec z=D\\vec x+\\underbrace{(\\vec z-D\\vec z)}_{\\vec s}`)}
      ${d(`\\vec s=${pv(Dp)}-${pm(Dnum)}\\cdot${pv(Dp)}=${pv(r3(svec))}`)}
      ${d(`\\vec x\'=${pm(Dnum)}\\vec x+${pv(r3(svec))}`)}
      ${d(`A''=${pm(Dnum)}\\cdot${pv(pts[0])}+${pv(r3(svec))}=${pv(r3(imgG[0]))}`)}
      <p class="schritt">Also (gerundet) $A''(${num(r3(imgG[0])[0])}\\,|\\,${num(r3(imgG[0])[1])})$.</p>
      <h4>d) Flächeninhalt</h4>
      <p class="schritt">Das Bilddreieck entsteht aus dem Ausgangsdreieck durch eine Drehung (Flächenfaktor $|\\det(D)|=1$) und eine Verschiebung (ändert keine Flächen). Also ist der Flächeninhalt gleich:</p>
      ${d(`A_{ABC}=\\tfrac12\\left|\\overrightarrow{AB}\\times\\overrightarrow{AC}\\right|=\\tfrac12\\left|(${pts[1][0] - pts[0][0]})\\cdot(${pts[2][1] - pts[0][1]})-(${pts[1][1] - pts[0][1]})\\cdot(${pts[2][0] - pts[0][0]})\\right|=${num(A0)}\\ \\text{cm}^2`)}
      <p class="schritt">Kontrolle über die Bildpunkte: $\\tfrac12|\\overrightarrow{A'B'}\\times\\overrightarrow{A'C'}|=${num(flaeche(imgF))}$ cm² ✓</p>
      <h4>e) Reihenfolge</h4>
      <p class="schritt">„Erst drehen, dann verschieben“ ergibt $\\vec x\\mapsto D\\vec x+\\vec t$. „Erst verschieben, dann drehen“ ergibt $\\vec x\\mapsto D(\\vec x+\\vec t)=D\\vec x+D\\vec t$.</p>
      <p class="schritt">Wegen $D\\vec t=${pv(r3(Dt))}\\neq\\vec t=${pv(t)}$ ist die Reihenfolge hier wesentlich. Beide Abbildungen sind verschieden: Die Drehung um den Ursprung ist linear, die Verschiebung affin. Sie stimmen nur für $\\vec t=\\vec 0$ überein – Drehungen und Verschiebungen sind im Allgemeinen nicht vertauschbar.</p>`;

    return { aufgabe, loesung };
  }

  /* B2: Verkettung im Raum */
  function genB2() {
    const fDefs = [
      { m: [[1, 0, 0], [0, 1, 0], [0, 0, 0]], txt: "senkrechte Projektion auf die $x_1x_2$-Ebene (jede $x_3$-Koordinate wird zu $0$)" },
      { m: [[1, 0, 0], [0, 0, 0], [0, 0, 1]], txt: "senkrechte Projektion auf die $x_1x_3$-Ebene (jede $x_2$-Koordinate wird zu $0$)" },
      { m: [[0, 0, 0], [0, 1, 0], [0, 0, 1]], txt: "senkrechte Projektion auf die $x_2x_3$-Ebene (jede $x_1$-Koordinate wird zu $0$)" },
    ];
    const gDefs = [
      { m: [[1, 0, 0], [0, -1, 0], [0, 0, 1]], txt: "Spiegelung an der $x_1x_3$-Ebene (Vorzeichenwechsel von $x_2$)" },
      { m: [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], txt: "Spiegelung an der $x_2x_3$-Ebene (Vorzeichenwechsel von $x_1$)" },
      { m: [[1, 0, 0], [0, 0, -1], [0, 1, 0]], txt: "Drehung um $90^\\circ$ um die $x_1$-Achse" },
      { m: [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], txt: "Drehung um $90^\\circ$ um die $x_2$-Achse" },
      { m: [[0, -1, 0], [1, 0, 0], [0, 0, 1]], txt: "Drehung um $90^\\circ$ um die $x_3$-Achse" },
    ];
    const fD = pick(fDefs);
    const A = fD.m;
    // g so wählen, dass die Verkettung wirklich von der Reihenfolge abhängt
    const gD = shuffle(gDefs).find((g) => pm(mul(g.m, A)) !== pm(mul(A, g.m)));
    const B = gD.m;
    const C = mul(B, A);
    const Dmat = mul(A, B);
    const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const norm = (v) => Math.hypot(v[0], v[1], v[2]);
    let pts, img, u, v, cr, area;
    do {
      const base = triangle();
      const z = ri(-3, 4);
      pts = [[base[0][0], base[0][1], z], [base[1][0], base[1][1], z + ri(-3, 3)], [base[2][0], base[2][1], z + ri(-3, 3)]];
      img = pts.map((p) => mv(C, p));
      u = [img[1][0] - img[0][0], img[1][1] - img[0][1], img[1][2] - img[0][2]];
      v = [img[2][0] - img[0][0], img[2][1] - img[0][1], img[2][2] - img[0][2]];
      cr = cross(u, v);
      area = norm(cr) / 2;
    } while (area < 0.5);
    const f0 = mv(A, [0, 0, 1]);
    const nullraum = f0.every((x) => x === 0) ? [0, 0, 1] : mv(A, [0, 1, 0]).every((x) => x === 0) ? [0, 1, 0] : [1, 0, 0];

    const aufgabe = `
      <p>Im Raum $\\mathbb R^3$ sind zwei lineare Abbildungen $f$ und $g$ durch ihre Abbildungsmatrizen gegeben:</p>
      ${d(`A=${pm(A)}\\quad\\text{und}\\quad B=${pm(B)}`)}
      <ol class="teil">
        ${li(`Beschreiben Sie die geometrische Wirkung von $f$ (Matrix $A$) und $g$ (Matrix $B$) jeweils in Worten.`, 5)}
        ${li(`Berechnen Sie die Matrix $C=B\\cdot A$ der Verkettung $g\\circ f$ (zuerst $f$, dann $g$) sowie die Matrix $D=A\\cdot B$ der Verkettung $f\\circ g$. Begründen Sie, warum sich die Ergebnisse unterscheiden.`, 7)}
        ${li(`Gegeben ist das Dreieck mit den Eckpunkten $P(${pts[0].join("|")})$, $Q(${pts[1].join("|")})$ und $R(${pts[2].join("|")})$. Bestimmen Sie die Koordinaten von $P'$, $Q'$, $R'$ unter der Verkettung mit $C$ und berechnen Sie den Flächeninhalt des Bilddreiecks $\\Delta P'Q'R'$.`, 10)}
        ${li(`Begründen Sie ohne Rechnung, warum $f$ keine Umkehrabbildung besitzt.`, 4)}
        ${li(`Geben Sie eine Bedingung dafür an, dass eine $3\\times3$-Matrix eine Umkehrabbildung beschreibt, und prüfen Sie diese für $B$.`, 4)}
      </ol>`;

    const loesung = `
      <h4>a) Geometrische Deutung</h4>
      <p class="schritt">$f$: ${fD.txt}. Eine Zeile von $A$ ist die Nullzeile; die zugehörige Koordinate wird gelöscht.</p>
      <p class="schritt">$g$: ${gD.txt}. Die Spalten von $B$ sind die Bilder von $\\vec e_1,\\vec e_2,\\vec e_3$; daraus liest man die Wirkung ab.\n      Alle drei Spalten haben den Betrag $1$ und stehen paarweise senkrecht aufeinander, $g$ ist also längentreu.</p>
      <h4>b) Verkettung</h4>
      <p class="schritt">Bei „zuerst $f$, dann $g$“ wird die Matrix von $g$ <em>von links</em> multipliziert:</p>
      ${d(`C=B\\cdot A=${pm(B)}\\cdot${pm(A)}=${pm(C)}`)}
      ${d(`D=A\\cdot B=${pm(A)}\\cdot${pm(B)}=${pm(Dmat)}`)}
      <p class="schritt">Die Matrizenmultiplikation ist nicht kommutativ: $C\\neq D$. Anschaulich löscht $f$ als Projektion eine Koordinate, während $g$ die Koordinaten vertauscht, vorzeichenmäßig ändert oder dreht. Erst zu projizieren und dann zu drehen liefert daher im Allgemeinen ein anderes Bild als umgekehrt.</p>
      <h4>c) Bilddreieck und Flächeninhalt</h4>
      ${["P", "Q", "R"].map((n, i) => d(`${n}'=${pm(C)}\\cdot${pv(pts[i])}=${pv(img[i])}`)).join("")}
      <p class="schritt">Also $P'(${img[0].join("|")})$, $Q'(${img[1].join("|")})$, $R'(${img[2].join("|")})$.</p>
      <p class="schritt">Flächeninhalt über das Vektorprodukt:</p>
      ${d(`\\overrightarrow{P'Q'}=${pv(u)},\\qquad \\overrightarrow{P'R'}=${pv(v)}`)}
      ${d(`\\overrightarrow{P'Q'}\\times\\overrightarrow{P'R'}=${pv(cr)}`)}
      ${d(`A_{\\Delta P'Q'R'}=\\tfrac12\\left|\\overrightarrow{P'Q'}\\times\\overrightarrow{P'R'}\\right|=\\tfrac12\\sqrt{${cr[0] * cr[0] + cr[1] * cr[1] + cr[2] * cr[2]}}=${num(area)}\\ \\text{FE}`)}
      <h4>d) Keine Umkehrung von $f$</h4>
      <p class="schritt">$A$ hat eine Nullzeile, also $\\det(A)=0$. Der Vektor $\\vec v=${pv(nullraum)}$ liegt im Kern: $A\\vec v=\\vec 0$. Damit gilt $f(\\vec x+\\vec v)=f(\\vec x)$ für alle $\\vec x$ – verschiedene Punkte haben dasselbe Bild, $f$ ist nicht injektiv und deshalb nicht umkehrbar.</p>
      <h4>e) Umkehrbarkeit von $B$</h4>
      <p class="schritt">Eine $3\\times3$-Matrix beschreibt genau dann eine Umkehrabbildung, wenn $\\det(B)\\neq0$ ist (die drei Spalten sind linear unabhängig).</p>
      ${d(`\\det(B)=${det3(B)}\\neq0`)}
      <p class="schritt">Also ist $g$ umkehrbar; geometrisch ist die Umkehrung die entgegengesetzte Drehung bzw. dieselbe Spiegelung.</p>`;

    return { aufgabe, loesung };
  }

  /* B3: Matrixverschlüsselung */
  function genB3() {
    let K;
    do { K = randIntMatrix(2, -2, 2); } while (Math.abs(det2(K)) !== 1);
    const det = det2(K);
    const Ki = inv2(K);
    const W1 = pick(["MATRIXEN", "VEKTOREN", "ACHSEN", "WINKEL", "SCHERE"]);
    const W2 = pick(["DREHEN", "ABBILDEN", "GETRIEBE", "WERKZEUG", "BAUTEILE"]);
    const enc = (word) => {
      const codes = [...word].map((ch) => ch.charCodeAt(0) - 64);
      const pairs = [];
      for (let i = 0; i < codes.length; i += 2) pairs.push([codes[i], codes[i + 1]]);
      return { codes, pairs, c: pairs.map((p) => mv(K, p)) };
    };
    const e1 = enc(W1), e2 = enc(W2);

    const aufgabe = `
      <p>Zur Verschlüsselung von Nachrichten werden Buchstaben in Zahlen umgewandelt
      ($A\\mapsto1,\\ B\\mapsto2,\\ \\dots,\\ Z\\mapsto26$) und paarweise zu Spaltenvektoren $\\vec v$ zusammengefasst.
      Ein Klartextpaar wird mit der Schlüsselmatrix $K$ verschlüsselt: $\\vec c=K\\cdot\\vec v$.</p>
      ${d(`K=${pm(K)}`)}
      <ol class="teil">
        ${li(`Verschlüsseln Sie das Wort <strong>${W1}</strong>. Geben Sie die entstehenden Zahlenpaare an.`, 4)}
        ${li(`Berechnen Sie $\\det(K)$ und folgern Sie, dass $K$ invertierbar ist.`, 4)}
        ${li(`Bestimmen Sie die inverse Matrix $K^{-1}$.`, 6)}
        ${li(`Entschlüsseln Sie damit die Zahlenpaare ${e2.c.map((p) => `$(${p.join("|")})$`).join(", ")}. Welches Wort ergibt sich?`, 8)}
        ${li(`Beurteilen Sie die Sicherheit dieses Verfahrens aus Sicht eines Angreifers. Gehen Sie auch darauf ein, warum $\\det(K)=\\pm1$ gewählt wurde.`, 8)}
      </ol>`;

    const loesung = `
      <h4>a) Verschlüsseln von „${W1}“</h4>
      <p class="schritt">Zahlen: $${e1.codes.join(", ")}$; daraus die Vektoren $${e1.pairs.map((p) => pv(p)).join(", ")}$.</p>
      ${e1.pairs.map((p, i) => d(`\\vec c_{${i + 1}}=${pm(K)}\\cdot${pv(p)}=${pv(e1.c[i])}`)).join("")}
      <p class="schritt">Geheimtext: $${e1.c.map((p) => `(${p.join("|")})`).join(", ")}$.</p>
      <h4>b) Determinante</h4>
      ${d(`\\det(K)=${par(K[0][0])}\\cdot${par(K[1][1])}-${par(K[0][1])}\\cdot${par(K[1][0])}=${det}\\neq0`)}
      <p class="schritt">Also ist $K$ invertierbar und die Verschlüsselung lässt sich eindeutig rückgängig machen.</p>
      <h4>c) Inverse Matrix</h4>
      ${d(`K^{-1}=\\frac{1}{${det}}\\begin{pmatrix}${K[1][1]}&${-K[0][1]}\\\\${-K[1][0]}&${K[0][0]}\\end{pmatrix}=${pm(Ki)}`)}
      <p class="schritt">Probe: $K\\cdot K^{-1}=${pm(mul(K, Ki))}=E$ ✓</p>
      <h4>d) Entschlüsseln</h4>
      <p class="schritt">Für jedes Zahlenpaar gilt $\\vec v=K^{-1}\\vec c$:</p>
      ${e2.c.map((c, i) => d(`\\vec v_{${i + 1}}=${pm(Ki)}\\cdot${pv(c)}=${pv(e2.pairs[i])}`)).join("")}
      <p class="schritt">Rückübersetzung in Buchstaben: $${e2.codes.join(", ")}$ – gesuchtes Wort: <strong>${W2}</strong>.</p>
      <h4>e) Sicherheit</h4>
      <ul>
        <li><strong>Lineares Verfahren:</strong> Die Zuordnung $\\vec v\\mapsto K\\vec v$ ist eine lineare Abbildung auf Zahlenpaaren. Wer das Verfahren und $K$ kennt, rechnet mit $K^{-1}$ sofort zurück.</li>
        <li><strong>Häufigkeitsanalyse:</strong> Gleiche Buchstabenpaare ergeben stets dieselben Zahlenpaare. Aus der Häufigkeit der Buchstaben im Deutschen lässt sich $K$ rekonstruieren. Schon zwei bekannte Klartext-Geheimtext-Paare genügen, denn $K=(\\vec c_1\\ \\vec c_2)(\\vec v_1\\ \\vec v_2)^{-1}$.</li>
        <li><strong>Warum $\\det(K)=\\pm1$?</strong> Nur dann ist $K^{-1}$ ganzzahlig, sodass beim Entschlüsseln wieder ganze Zahlen in $1\\dots26$ entstehen. Bei $\\det(K)=0$ wäre die Verschlüsselung nicht umkehrbar, bei $\\det(K)=2$ müsste man mit Brüchen weiterrechnen (bei Rechnung modulo 26 wäre $K$ nicht umkehrbar).</li>
        <li><strong>Fazit:</strong> Für Übungszwecke geeignet, kryptografisch aber nicht sicher. In der Praxis verwendet man größere Matrizen, längere Blöcke und nichtlineare Verfahren (z. B. AES).</li>
      </ul>`;

    return { aufgabe, loesung };
  }

  /* =========================================================
     Registrierung
     ========================================================= */

  const TASKS = [
    { id: "a1", teil: "A", nr: "1.1", typ: "Pflichtaufgabe", titel: "Matrizenmultiplikation und Determinante", thema: "Grundlagen der Matrizenrechnung", gen: genA1 },
    { id: "a2", teil: "A", nr: "1.2", typ: "Pflichtaufgabe", titel: "Inverse Matrix und lineares Gleichungssystem", thema: "Grundlagen der Matrizenrechnung", gen: genA2 },
    { id: "a3", teil: "A", nr: "1.3", typ: "Pflichtaufgabe", titel: "Affine Abbildung aus Punktpaaren bestimmen", thema: "Abbildungsmatrizen im 2D", gen: genA3 },
    { id: "a4", teil: "A", nr: "1.4", typ: "Pflichtaufgabe", titel: "Drehung um den Ursprung", thema: "Abbildungsmatrizen im 2D", gen: genA4 },
    { id: "a5", teil: "A", nr: "1.5", typ: "Wahlaufgabe", titel: "Verkettung von Spiegelung und Drehung", thema: "Verkettung von Abbildungen", gen: genA5 },
    { id: "a6", teil: "A", nr: "1.6", typ: "Wahlaufgabe", titel: "Lineares Gleichungssystem mit dem Gauß-Algorithmus", thema: "Grundlagen der Matrizenrechnung", gen: genA6 },
    { id: "a7", teil: "A", nr: "1.7", typ: "Wahlaufgabe", titel: "Projektion – idempotente Abbildung und Fixpunkte", thema: "Abbildungen und Fixpunkte", gen: genA7 },
    { id: "a8", teil: "A", nr: "1.8", typ: "Wahlaufgabe", titel: "Determinante nach Sarrus und Spatvolumen", thema: "Determinanten", gen: genA8 },
    { id: "b1", teil: "B", nr: "2", typ: "Pflichtaufgabe mit MMS", titel: "Blechteil: Drehung, Verschiebung, Flächeninhalt", thema: "Affine Abbildungen im 2D", gen: genB1 },
    { id: "b2", teil: "B", nr: "3", typ: "Pflichtaufgabe mit MMS", titel: "Verkettung linearer Abbildungen im Raum", thema: "Abbildungen im 3D", gen: genB2 },
    { id: "b3", teil: "B", nr: "4", typ: "Pflichtaufgabe mit MMS", titel: "Matrixverschlüsselung", thema: "Anwendung: Inverse Matrix", gen: genB3 },
  ];

  root.MATRIX_TASKS = TASKS;
  if (typeof module !== "undefined" && module.exports) module.exports = TASKS;
})(typeof window !== "undefined" ? window : global);
