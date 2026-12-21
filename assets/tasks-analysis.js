/* Aufgaben-Generatoren: Analysis (WLK Mathematik-Tech, Abitur NRW 2027).
   Jede Aufgabe liefert { aufgabe, loesung } als HTML mit $...$-Formeln. */
(function (root) {
  "use strict";
  const { ri, pick, num, R } = root.MLib;

  const d = (latex) => `<div class="formelblock">$$${latex}$$</div>`;
  const par = (x) => (x < 0 ? `(${x})` : `${x}`);
  const li = (text, p) => `<li><span class="text">${text}${p ? ` <span class="punkte">(${p} P)</span>` : ""}</span></li>`;

  /* Polynom-Tools: Koeffizienten aufsteigend [a0, a1, ...] */
  const pEval = (c, x) => c.reduce((s, a, i) => s + a * Math.pow(x, i), 0);
  const pDer = (c) => c.slice(1).map((a, i) => a * (i + 1));
  function polyTex(c, v) {
    v = v || "x";
    let s = "";
    for (let i = c.length - 1; i >= 0; i--) {
      const a = c[i];
      if (a === 0) continue;
      const abs = Math.abs(a);
      let body;
      if (i === 0) body = String(abs);
      else {
        const pw = i === 1 ? v : `${v}^{${i}}`;
        body = (abs === 1 ? "" : abs) + pw;
      }
      s += !s ? (a < 0 ? "-" : "") + body : (a < 0 ? " - " : " + ") + body;
    }
    return s || "0";
  }
  const frac = (n, dnm) => R(n, dnm).tex();
  function polyRatTex(cs, v) {
    v = v || "x";
    let s = "";
    for (let i = cs.length - 1; i >= 0; i--) {
      const c = cs[i];
      if (!c || (c[0] === 0)) continue;
      const r = Array.isArray(c) ? R(c[0], c[1]) : R(c, 1);
      const neg = r.n < 0;
      const absTex = R(Math.abs(r.n), r.d).tex();
      let body;
      if (i === 0) body = absTex;
      else {
        const pw = i === 1 ? v : `${v}^{${i}}`;
        body = (absTex === "1" ? "" : absTex) + pw;
      }
      s += !s ? (neg ? "-" : "") + body : (neg ? " - " : " + ") + body;
    }
    return s || "0";
  }
  const plus = (a, b) => `${a}${b < 0 ? "-" : "+"}${Math.abs(b)}`;
  function linTex(c, b, v) {
    v = v || "x";
    let s = "";
    if (c !== 0) s = (c === 1 ? "" : c === -1 ? "-" : c) + v;
    if (b !== 0) s = !s ? String(b) : s + (b < 0 ? " - " : " + ") + Math.abs(b);
    return s || "0";
  }

  function simpson(f, a, b, n) {
    n = n || 2000;
    const h = (b - a) / n;
    let s = f(a) + f(b);
    for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
    return (s * h) / 3;
  }

  /* =========================================================
     TEIL A – ohne Hilfsmittel
     ========================================================= */

  /* A1: Ableitung mit Produkt- und Kettenregel an e-Funktion */
  function genA1() {
    const a = ri(1, 4), b = ri(-3, 3), c = ri(1, 3), e0 = ri(-2, 2), x0 = ri(0, 2);
    const p = a * c, q = a + b * c;
    const exp = linTex(c, e0);
    const fTex = `(${linTex(a, b)})e^{${exp}}`;
    const fpTex = `(${linTex(p, q)})e^{${exp}}`;
    const exact = p * x0 + q;
    const val = exact * Math.exp(c * x0 + e0);

    const aufgabe = `
      <p>Gegeben ist die Funktion $f$ mit</p>
      ${d(`f(x)=${fTex}.`)}
      <p>Bestimmen Sie die Gleichung der ersten Ableitung $f'(x)$ und berechnen Sie $f'(${x0})$.</p>`;

    const loesung = `
      <p class="schritt">Produktregel $(u\\cdot v)'=u'v+uv'$ mit $u(x)=${linTex(a, b)}$ und $v(x)=e^{${exp}}$, dazu die Kettenregel für $v$ (innere Ableitung ${c}):</p>
      ${d(`f'(x)=${a}\\cdot e^{${exp}}+(${linTex(a, b)})\\cdot ${c}\\cdot e^{${exp}}`)}
      <p class="schritt">Ausklammern von $e^{${exp}}$ und zusammenfassen:</p>
      ${d(`f'(x)=\\left(${a}+${linTex(p, b * c)}\\right)e^{${exp}}=${fpTex}`)}
      <p class="schritt">Einsetzen von $x=${x0}$:</p>
      ${d(`f'(${x0})=(${p}\\cdot ${par(x0)}${q < 0 ? "-" : "+"}${Math.abs(q)})\\cdot e^{${c * x0 + e0}}=${par(exact)}\\cdot e^{${c * x0 + e0}}\\approx ${num(val)}`)}`;
    return { aufgabe, loesung };
  }

  /* A2: Extrempunkte einer ganzrationalen Funktion */
  function genA2() {
    const k = pick([-2, -1, 1, 2]);
    const c = ri(-4, 4);
    const f = [c, 0, 3 * k, 1];
    const x1 = 0, x2 = -2 * k;
    const y1 = pEval(f, x1), y2 = pEval(f, x2);
    const art = (x) => {
      const v = 6 * x + 6 * k;
      return { v, name: v > 0 ? "Tiefpunkt" : "Hochpunkt" };
    };
    const a1 = art(x1), a2 = art(x2);

    const aufgabe = `
      <p>Gegeben ist die ganzrationale Funktion $f$ mit</p>
      ${d(`f(x)=${polyTex(f)}.`)}
      <p>Bestimmen Sie die Extrempunkte des Graphen von $f$ (Lage und Art). Verwenden Sie zur Artbestimmung die zweite Ableitung.</p>`;

    const loesung = `
      <h4>1. Ableitungen</h4>
      ${d(`f'(x)=${polyTex(pDer(f))},\\qquad f''(x)=${polyTex(pDer(pDer(f)))}`)}
      <h4>2. Notwendige Bedingung $f'(x)=0$</h4>
      ${d(`f'(x)=${polyTex(pDer(f))}=3x(x${2 * k < 0 ? "-" : "+"}${Math.abs(2 * k)})=0`)}
      <p class="schritt">Lösungen: $x_1=${x1}$ und $x_2=${x2}$.</p>
      <h4>3. Art und Funktionswerte</h4>
      <p class="schritt">$x_1=${x1}$: $f''(${x1})=${a1.v}${a1.v > 0 ? "&gt;0" : "&lt;0"} \\Rightarrow$ ${a1.name}; $f(${x1})=${y1}$.</p>
      ${d(`P_1(${x1}\\mid ${y1})\\text{ ist ein ${a1.name}.}`)}
      <p class="schritt">$x_2=${x2}$: $f''(${x2})=${a2.v}${a2.v > 0 ? "&gt;0" : "&lt;0"} \\Rightarrow$ ${a2.name}; $f(${x2})=${y2}$.</p>
      ${d(`P_2(${x2}\\mid ${y2})\\text{ ist ein ${a2.name}.}`)}`;
    return { aufgabe, loesung };
  }

  /* A3: Wendepunkt und Wendetangente */
  function genA3() {
    let m, b, c, slope;
    do {
      m = ri(-2, 2); b = ri(-3, 3); c = ri(-3, 3);
      slope = b - 3 * m * m;
    } while (slope === 0);
    const f = [c, b, 3 * m, 1];
    const xw = -m, yw = pEval(f, xw), t0 = yw - slope * xw;

    const aufgabe = `
      <p>Gegeben ist die ganzrationale Funktion $f$ mit</p>
      ${d(`f(x)=${polyTex(f)}.`)}
      <p>Bestimmen Sie den Wendepunkt des Graphen von $f$ und die Gleichung der Wendetangente.</p>`;

    const loesung = `
      <h4>1. Ableitungen</h4>
      ${d(`f'(x)=${polyTex(pDer(f))},\\quad f''(x)=${polyTex(pDer(pDer(f)))},\\quad f'''(x)=6`)}
      <h4>2. Wendestelle</h4>
      ${d(`f''(x)=0\\;\\Longleftrightarrow\\;6x${6 * m < 0 ? "-" : "+"}${Math.abs(6 * m)}=0\\;\\Longrightarrow\\;x_W=${xw}`)}
      <p class="schritt">Da $f'''(x)=6\\neq0$ ist, liegt an $x_W=${xw}$ tatsächlich ein Wendepunkt vor.</p>
      ${d(`f(${xw})=${yw}\\;\\Longrightarrow\\;W(${xw}\\mid ${yw})`)}
      <h4>3. Wendetangente</h4>
      <p class="schritt">Steigung der Tangente im Wendepunkt: $f'(${xw})=${slope}$.</p>
      ${d(`t(x)=f'(${xw})(x-x_W)+f(${xw})=${slope}(x${xw < 0 ? "+" : "-"}${Math.abs(xw)})${yw < 0 ? "-" : "+"}${Math.abs(yw)}`)}
      ${d(`t(x)=${polyTex([t0, slope])}`)}`;
    return { aufgabe, loesung };
  }

  /* A4: Bestimmtes Integral (orientierter Flächeninhalt) */
  function genA4() {
    const p = ri(-2, 2), q = ri(-3, 3);
    const a = ri(-2, 0), b = ri(1, 3);
    const F = [0, q, p, 1];
    const f = [q, 2 * p, 3];
    const val = pEval(F, b) - pEval(F, a);
    const sign = val > 0 ? "positiv" : val < 0 ? "negativ" : "0";

    const aufgabe = `
      <p>Gegeben ist die Funktion $f$ mit</p>
      ${d(`f(x)=${polyTex(f)}.`)}
      <p>Berechnen Sie den exakten Wert des Integrals $\\displaystyle\\int_{${a}}^{${b}} f(x)\\,dx$ und deuten Sie das Vorzeichen des Ergebnisses geometrisch.</p>`;

    const loesung = `
      <h4>1. Stammfunktion</h4>
      <p class="schritt">Jeden Summanden einzeln integrieren (Potenzregel rückwärts):</p>
      ${d(`F(x)=${polyTex(F)}`)}
      <p class="schritt">Probe: $F'(x)=${polyTex(f)}=f(x)$.</p>
      <h4>2. Hauptsatz anwenden</h4>
      ${d(`\\int_{${a}}^{${b}} f(x)\\,dx=F(${b})-F(${a})=${pEval(F, b)}-${par(pEval(F, a))}=${val}`)}
      <h4>3. Geometrische Deutung</h4>
      <p class="schritt">Das Ergebnis ist ${sign}. ${val > 0 ? "Der Flächeninhalt oberhalb der $x$-Achse ist größer als der unterhalb." : val < 0 ? "Der Flächeninhalt unterhalb der $x$-Achse ist größer als der oberhalb." : "Die Flächenanteile ober- und unterhalb der $x$-Achse sind gleich groß."}</p>`;
    void f;
    return { aufgabe, loesung };
  }

  /* A5: Steckbriefaufgabe (ganzrational 3. Grades) */
  function genA5() {
    const a = pick([-2, -1, 1, 2]);
    const m = ri(-3, 3) || 1;
    const p = pick([1, 2]);
    const q = a * p * p * p + m * p;

    const aufgabe = `
      <p>Der Graph einer ganzrationalen Funktion $f$ dritten Grades besitzt im Ursprung einen Wendepunkt. Die Wendetangente hat die Gleichung $y=${polyTex([0, m])}$. Außerdem verläuft der Graph durch den Punkt $P(${p}\\mid ${q})$.</p>
      <p>Bestimmen Sie den Funktionsterm von $f$.</p>`;

    const loesung = `
      <p class="schritt">Ansatz: $f(x)=ax^3+bx^2+cx+d$ mit $f'(x)=3ax^2+2bx+c$ und $f''(x)=6ax+2b$.</p>
      <h4>Bedingungen auswerten</h4>
      ${d(`\\begin{aligned}
        &\\text{Wendepunkt im Ursprung: } &&f(0)=0\\;\\Rightarrow\\;d=0,\\quad f''(0)=0\\;\\Rightarrow\\;b=0\\\\
        &\\text{Wendetangente } y=${polyTex([0, m])}: &&f'(0)=${m}\\;\\Rightarrow\\;c=${m}\\\\
        &P(${p}\\mid ${q})\\text{ liegt auf }f: &&f(${p})=${q}
      \\end{aligned}`)}
      <p class="schritt">Einsetzen in den Ansatz $f(x)=ax^3${m < 0 ? "-" : "+"}${Math.abs(m)}x$:</p>
      ${d(`a\\cdot ${p}^3${m < 0 ? "-" : "+"}${Math.abs(m)}\\cdot ${p}=${q}\\;\\Longrightarrow\\;${p * p * p === 1 ? "" : p * p * p}a=${q - m * p}\\;\\Longrightarrow\\;a=${a}`)}
      ${d(`f(x)=${polyTex([0, m, 0, a])}`)}
      <p class="schritt">Probe: $f(0)=0$, $f''(0)=0$, $f'(0)=${m}$, $f(${p})=${q}$ ✓</p>`;
    return { aufgabe, loesung };
  }

  /* A6: Rekonstruktion eines Bestands aus der Änderungsrate */
  function genA6() {
    const p = ri(-3, 3), q = ri(-3, 3), c0 = ri(-3, 3), b = ri(1, 3);
    const fp = [q, 2 * p, 3];
    const f = [c0, q, p, 1];

    const aufgabe = `
      <p>Die Änderungsrate eines Bestands wird für $x\\ge 0$ beschrieben durch</p>
      ${d(`f'(x)=${polyTex(fp)}.`)}
      <p>Zum Zeitpunkt $x=0$ gilt $f(0)=${c0}$.</p>
      <ol class="teil">
        ${li("Bestimmen Sie den Bestand $f(x)$.", 3)}
        ${li(`Berechnen Sie $f(${b})$.`, 2)}
      </ol>`;

    const loesung = `
      <h4>a) Bestand rekonstruieren</h4>
      <p class="schritt">Termweise integrieren (unbestimmtes Integral):</p>
      ${d(`f(x)=\\int f'(x)\\,dx=${polyTex([0, q, p, 1])}+C`)}
      <p class="schritt">Die Konstante $C$ folgt aus $f(0)=${c0}$: $f(0)=C\\Rightarrow C=${c0}$.</p>
      ${d(`f(x)=${polyTex(f)}`)}
      <p class="schritt">Probe: $f'(x)=${polyTex(pDer(f))}$ ✓</p>
      <h4>b) Bestand bei $x=${b}$</h4>
      ${d(`f(${b})=${polyTex(f)}\\Big|_{x=${b}}=${pEval(f, b)}`)}`;
    return { aufgabe, loesung };
  }

  /* A7: Tangente an eine e-Funktion */
  function genA7() {
    const a = ri(-2, 3);
    const m = a + 1;
    const fTex = `(x${a === 0 ? "" : plus("", a)})e^x`;

    const aufgabe = `
      <p>Gegeben ist die Funktion $f$ mit</p>
      ${d(`f(x)=${fTex}.`)}
      <p>Bestimmen Sie die Gleichung der Tangente an den Graphen von $f$ im Punkt $P(0\\mid f(0))$.</p>`;

    const loesung = `
      <h4>1. Funktionswert und Ableitung</h4>
      ${d(`f(0)=${a}\\cdot e^0=${a}`)}
      <p class="schritt">Produktregel mit $u(x)=x${a === 0 ? "" : plus("", a)}$, $u'(x)=1$ und $v(x)=v'(x)=e^x$:</p>
      ${d(`f'(x)=1\\cdot e^x+(x${a === 0 ? "" : plus("", a)})\\cdot e^x=(x${a + 1 === 0 ? "" : plus("", a + 1)})e^x`)}
      ${d(`f'(0)=${m}`)}
      <h4>2. Tangentengleichung</h4>
      <p class="schritt">Punkt-Steigungs-Form mit $P(0\\mid ${a})$ und Steigung $m=${m}$:</p>
      ${d(`t(x)=f'(0)\\cdot(x-0)+f(0)=${m}x${a < 0 ? "-" : "+"}${Math.abs(a)}`)}`;
    return { aufgabe, loesung };
  }

  /* A8: Fläche zwischen zwei Graphen */
  function genA8() {
    const pair = pick([[-2, 1], [-3, 2], [-1, 0], [-4, 3]]);
    const r1 = pair[0], r2 = pair[1];
    const B = pick([1, 2, 3]);
    const A = B - r1 * r2;
    // f - g = -x^2 - x + (A - B) = -(x-r1)(x-r2)
    const d1 = A - B;
    const areaN = Math.pow(r2 - r1, 3);

    const aufgabe = `
      <p>Gegeben sind die Funktionen $f$ und $g$ mit</p>
      ${d(`f(x)=-x^2${A < 0 ? "-" : "+"}${Math.abs(A)},\\qquad g(x)=x${B < 0 ? "-" : "+"}${Math.abs(B)}.`)}
      <p>Bestimmen Sie die Schnittstellen der beiden Graphen und den Inhalt der Fläche, die von den Graphen von $f$ und $g$ eingeschlossen wird.</p>`;

    const loesung = `
      <h4>1. Schnittstellen</h4>
      ${d(`f(x)=g(x)\\;\\Longleftrightarrow\\;-x^2${A < 0 ? "-" : "+"}${Math.abs(A)}=x${B < 0 ? "-" : "+"}${Math.abs(B)}`)}
      ${d(`x^2+x${B - A < 0 ? "-" : "+"}${Math.abs(B - A)}=0\\;\\Longleftrightarrow\\;(x${r1 < 0 ? "+" : "-"}${Math.abs(r1)})(x${r2 < 0 ? "+" : "-"}${Math.abs(r2)})=0`)}
      <p class="schritt">Schnittstellen: $x_1=${r1}$ und $x_2=${r2}$.</p>
      <h4>2. Differenzfunktion und Fläche</h4>
      <p class="schritt">Zwischen den Schnittstellen ist $f(x)-g(x)=-(x${r1 < 0 ? "+" : "-"}${Math.abs(r1)})(x${r2 < 0 ? "+" : "-"}${Math.abs(r2)})$ positiv, also:</p>
      ${d(`A=\\int_{${r1}}^{${r2}}\\left(f(x)-g(x)\\right)dx=\\int_{${r1}}^{${r2}}\\left(-x^2-x${d1 < 0 ? "-" : "+"}${Math.abs(d1)}\\right)dx`)}
      ${d(`A=\\left[-\\tfrac13x^3-\\tfrac12x^2${d1 < 0 ? "-" : "+"}${Math.abs(d1)}x\\right]_{${r1}}^{${r2}}=${frac(areaN, 6)}`)}`;
    return { aufgabe, loesung };
  }

  /* =========================================================
     TEIL B – mit Hilfsmitteln (MMS / GeoGebra Suite)
     ========================================================= */

  /* B1: e-Funktion – Kurvendiskussion und Fläche */
  function genB1() {
    const a = ri(1, 2);
    const b = pick([6, 7, 8]);
    const xmax = 3 - a, ymax = 3 * Math.exp(-xmax / 3);
    const xw = 6 - a, yw = 6 * Math.exp(-xw / 3);
    const F = (x) => -3 * (x + a + 3) * Math.exp(-x / 3);
    const A = F(b) - F(0);
    const fTex = `(x${a === 0 ? "" : plus("", a)})e^{-\\frac{x}{3}}`;

    const aufgabe = `
      <p>Die Konzentration eines Stoffes in einem Behälter wird für $x\\ge 0$ (in Minuten) modelliert durch</p>
      ${d(`f(x)=${fTex}.`)}
      <ol class="teil">
        ${li("Untersuchen Sie das Verhalten von $f$ für $x\\to\\infty$ und berechnen Sie $f(0)$.", 4)}
        ${li(`Zeigen Sie, dass $f'(x)=\\dfrac{${3 - a}-x}{3}e^{-\\frac{x}{3}}$ gilt, und bestimmen Sie Lage und Art des Extrempunkts.`, 8)}
        ${li("Bestimmen Sie den Wendepunkt des Graphen von $f$.", 8)}
        ${li(`Berechnen Sie den Inhalt der Fläche, die der Graph von $f$ im Intervall $[0;${b}]$ mit der $x$-Achse einschließt.`, 10)}
      </ol>`;

    const loesung = `
      <h4>a) Verhalten und $f(0)$</h4>
      <p class="schritt">Für $x\\to\\infty$ wächst $x${a === 0 ? "" : plus("", a)}$ polynomisch, während $e^{-x/3}$ exponentiell gegen $0$ fällt. Der exponentielle Anteil dominiert:</p>
      ${d(`\\lim_{x\\to\\infty}f(x)=0`)}
      ${d(`f(0)=${a}\\cdot e^0=${a}`)}
      <h4>b) Ableitung und Extrempunkt</h4>
      <p class="schritt">Produktregel mit $u(x)=x${a === 0 ? "" : plus("", a)}$, $u'(x)=1$, $v(x)=e^{-x/3}$, $v'(x)=-\\tfrac13e^{-x/3}$:</p>
      ${d(`f'(x)=1\\cdot e^{-\\frac{x}{3}}+(x${a === 0 ? "" : plus("", a)})\\cdot\\left(-\\tfrac13\\right)e^{-\\frac{x}{3}}=\\left(1-\\tfrac{x${a === 0 ? "" : plus("", a)}}{3}\\right)e^{-\\frac{x}{3}}`)}
      ${d(`f'(x)=\\frac{${3 - a}-x}{3}e^{-\\frac{x}{3}}`)}
      <p class="schritt">Notwendige Bedingung: $f'(x)=0\\Longleftrightarrow ${3 - a}-x=0\\Longleftrightarrow x=${xmax}$ (da $e^{-x/3}&gt;0$).</p>
      <p class="schritt">Vorzeichenwechsel von $f'$ bei $x=${xmax}$ von positiv nach negativ (für $x&lt;${xmax}$ ist $${3 - a}-x&gt;0$, für $x&gt;${xmax}$ negativ) $\\Rightarrow$ Hochpunkt.</p>
      ${d(`H\\left(${xmax}\\mid f(${xmax})\\right)=\\left(${xmax}\\mid 3e^{-\\frac{${xmax}}{3}}\\right)\\approx(${xmax}\\mid ${num(ymax)})`)}
      <h4>c) Wendepunkt</h4>
      <p class="schritt">Zweite Ableitung mit der Produktregel aus $f'(x)=\\left(1-\\tfrac{x${a === 0 ? "" : plus("", a)}}{3}\\right)e^{-\\frac{x}{3}}$:</p>
      ${d(`f''(x)=-\\tfrac13e^{-\\frac{x}{3}}+\\left(1-\\tfrac{x${a === 0 ? "" : plus("", a)}}{3}\\right)\\left(-\\tfrac13\\right)e^{-\\frac{x}{3}}=\\left(-\\tfrac13-\\tfrac13+\\tfrac{x${a === 0 ? "" : plus("", a)}}{9}\\right)e^{-\\frac{x}{3}}`)}
      ${d(`f''(x)=\\left(-\\tfrac13-\\tfrac13+\\tfrac{x${a === 0 ? "" : plus("", a)}}{9}\\right)e^{-\\frac{x}{3}}`)}
      ${d(`f''(x)=\\frac{x${a - 6 === 0 ? "" : plus("", a - 6)}}{9}e^{-\\frac{x}{3}}`)}
      <p class="schritt">Also $f''(x)=0\\Longleftrightarrow x=${xw}$; da der Faktor $x${a - 6 === 0 ? "" : plus("", a - 6)}$ dort das Vorzeichen wechselt, liegt ein Wendepunkt vor:</p>
      ${d(`W\\left(${xw}\\mid f(${xw})\\right)=\\left(${xw}\\mid 6e^{-\\frac{${xw}}{3}}\\right)\\approx(${xw}\\mid ${num(yw)})`)}
      <h4>d) Fläche unter dem Graphen auf $[0;${b}]$</h4>
      <p class="schritt">Stammfunktion durch partielle Integration (mit MMS erlaubt):</p>
      ${d(`\\int (x${a === 0 ? "" : plus("", a)})e^{-\\frac{x}{3}}\\,dx=-3(x${a === 0 ? "" : plus("", a)}+3)e^{-\\frac{x}{3}}+C`)}
      <p class="schritt">Probe durch Ableiten: Die Ableitung von $-3(x${a + 3 === 0 ? "" : plus("", a + 3)})e^{-x/3}$ ergibt $\\left(-3+(x${a + 3 === 0 ? "" : plus("", a + 3)})\\right)e^{-x/3}=(x${a === 0 ? "" : plus("", a)})e^{-x/3}$ ✓</p>
      ${d(`A=\\int_0^{${b}}f(x)\\,dx=\\left[-3(x${a + 3 === 0 ? "" : plus("", a + 3)})e^{-\\frac{x}{3}}\\right]_0^{${b}}`)}
      ${d(`A=${3 * (a + 3)}-${3 * (b + a + 3)}e^{-\\frac{${b}}{3}}\\approx ${num(A)}`)}
      <p class="schritt">Da $f(x)&gt;0$ für $x\\ge0$ ist, ist das Integral der gesuchte Flächeninhalt.</p>`;

    return { aufgabe, loesung };
  }

  /* B2: Spline (zweimal stetig differenzierbarer Übergang) */
  function genB2() {
    const a = pick([-1, 1]);
    const b = ri(-2, 2);
    const c = ri(-3, 3);
    const e0 = ri(-2, 2);
    const s = ri(1, 2);
    const e = s + 2;
    const f2 = [e0, c, b, a];
    const A = 3 * a * s + b;
    const B = c - 3 * a * s * s;
    const C = a * s * s * s + e0;
    const f1 = [C, B, A];
    const slope = 3 * a * e * e + 2 * b * e + c;
    const y0 = pEval(f2, e);
    const t0 = y0 - slope * e;

    const F1 = (x) => C * x + (B * x * x) / 2 + (A * x * x * x) / 3;
    const F2 = (x) => e0 * x + (c * x * x) / 2 + (b * x * x * x) / 3 + (a * Math.pow(x, 4)) / 4;
    const integral = (F1(s) - F1(0)) + (F2(e) - F2(s));

    const aufgabe = `
      <p>Ein Bauteilprofil setzt sich für $x\\le ${s}$ aus einer quadratischen und für $x\\ge ${s}$ aus einer kubischen Funktion zusammen:</p>
      ${d(`f_1(x)=Ax^2+Bx+C\\quad (x\\le ${s}),\\qquad f_2(x)=${polyTex(f2)}\\quad (x\\ge ${s}).`)}
      <ol class="teil">
        ${li(`Bestimmen Sie $A$, $B$ und $C$ so, dass der Übergang bei $x=${s}$ zweimal stetig differenzierbar ist (also $f_1(${s})=f_2(${s})$, $f_1'(${s})=f_2'(${s})$ und $f_1''(${s})=f_2''(${s})$).`, 12)}
        ${li(`Bestimmen Sie die Gleichung der Tangente an den Graphen von $f_2$ an der Stelle $x=${e}$.`, 8)}
        ${li(`Berechnen Sie $\\displaystyle\\int_0^{${e}} f(x)\\,dx$ mit $f(x)=f_1(x)$ für $x\\le ${s}$ und $f(x)=f_2(x)$ für $x\\ge ${s}$.`, 10)}
      </ol>`;

    const loesung = `
      <h4>a) Übergangsbedingungen</h4>
      <p class="schritt">Ableitungen: $f_1'(x)=2Ax+B$, $f_1''(x)=2A$ sowie</p>
      ${d(`f_2'(x)=${polyTex(pDer(f2))},\\qquad f_2''(x)=${polyTex(pDer(pDer(f2)))}`)}
      <p class="schritt">Bedingungen an der Stelle $x=${s}$:</p>
      ${d(`\\begin{aligned}
        \\text{I: }&A\\cdot ${s}^2+B\\cdot ${s}+C=${pEval(f2, s)}\\\\
        \\text{II: }&2A\\cdot ${s}+B=${pEval(pDer(f2), s)}\\\\
        \\text{III: }&2A=${pEval(pDer(pDer(f2)), s)}
      \\end{aligned}`)}
      <p class="schritt">Aus III: $A=${A}$. In II: $B=${pEval(pDer(f2), s)}-${2 * s}\\cdot${par(A)}=${B}$. In I: $C=${pEval(f2, s)}-${A}\\cdot${s * s}-${par(B)}\\cdot${s}=${C}$.</p>
      ${d(`f_1(x)=${polyTex(f1)}`)}
      <h4>b) Tangente an $f_2$ bei $x=${e}$</h4>
      ${d(`f_2(${e})=${y0},\\qquad f_2'(${e})=${slope}`)}
      ${d(`t(x)=f_2'(${e})(x-${e})+f_2(${e})=${slope}(x-${e})${y0 < 0 ? "-" : "+"}${Math.abs(y0)}=${polyTex([t0, slope])}`)}
      <h4>c) Integral über das gesamte Profil</h4>
      <p class="schritt">Stammfunktionen:</p>
      ${d(`F_1(x)=${polyRatTex([0, C, [B, 2], [A, 3]])},\\qquad F_2(x)=${polyRatTex([0, e0, [c, 2], [b, 3], [a, 4]])}`)}
      ${d(`\\int_0^{${e}}f(x)\\,dx=\\left[F_1(x)\\right]_0^{${s}}+\\left[F_2(x)\\right]_{${s}}^{${e}}=\\left(F_1(${s})-F_1(0)\\right)+\\left(F_2(${e})-F_2(${s})\\right)`)}
      ${d(`\\int_0^{${e}}f(x)\\,dx=${num(F1(s) - F1(0))}+${num(F2(e) - F2(s))}=${num(integral)}`)}`;
    return { aufgabe, loesung };
  }

  /* B3: Bestand rekonstruieren, Mittelwert, Bogenlänge */
  function genB3() {
    const p = pick([1, 2]);
    const m = pick([2, 3, 4]);
    const q = 3 * p * m;
    const T = 2 * m;
    const r = [0, q, -3 * p];        // Änderungsrate
    const f = [0, 0, q, -p];         // Bestand (f(0)=0)
    const fT = pEval(f, T);
    const mean = fT / T;
    const L = simpson((t) => Math.sqrt(1 + Math.pow(pEval(r, t), 2)), 0, T, 4000);

    const aufgabe = `
      <p>In einem Becken wird die Zuflussrate (in Litern pro Stunde) für $0\\le t\\le ${T}$ beschrieben durch</p>
      ${d(`r(t)=${polyTex(r, "t")}.`)}
      <p>Zum Zeitpunkt $t=0$ ist das Becken leer: $f(0)=0$, wobei $f(t)$ den Bestand (in Litern) angibt.</p>
      <ol class="teil">
        ${li("Bestimmen Sie den Bestand $f(t)$ aus der Änderungsrate $r(t)$.", 6)}
        ${li(`Berechnen Sie den Bestand nach $t=${T}$ Stunden.`, 4)}
        ${li(`Bestimmen Sie die mittlere Zuflussrate $\\bar r=\\dfrac{1}{${T}}\\displaystyle\\int_0^{${T}} r(t)\\,dt$.`, 6)}
        ${li(`Die Länge des Graphen von $f$ über $[0;${T}]$ lässt sich mit $L=\\displaystyle\\int_0^{${T}}\\sqrt{1+(f'(t))^2}\\,dt$ berechnen. Bestimmen Sie $L$ näherungsweise mit der GeoGebra Suite (CAS oder Grafikrechner).`, 10)}
        ${li("Interpretieren Sie das Ergebnis aus b) und c) im Sachkontext.", 4)}
      </ol>`;

    const loesung = `
      <h4>a) Bestand</h4>
      <p class="schritt">$f$ ist eine Stammfunktion von $r$:</p>
      ${d(`f(t)=\\int r(t)\\,dt=${polyTex([0, 0, q, -p], "t")}+C`)}
      <p class="schritt">Aus $f(0)=0$ folgt $C=0$, also $f(t)=${polyTex(f, "t")}$.</p>
      <p class="schritt">Probe: $f'(t)=${polyTex(pDer(f), "t")}=r(t)$ ✓</p>
      <h4>b) Bestand nach $t=${T}$</h4>
      ${d(`f(${T})=${polyTex(f, "t")}\\Big|_{t=${T}}=${fT}\\ \\text{Liter}`)}
      <h4>c) Mittlere Zuflussrate</h4>
      <p class="schritt">Mittelwert einer Funktion auf $[a;b]$: $\\bar r=\\dfrac{1}{b-a}\\int_a^b r(t)\\,dt$. Mit $\\int_0^{${T}}r(t)\\,dt=f(${T})-f(0)=${fT}$:</p>
      ${d(`\\bar r=\\frac{1}{${T}}\\cdot ${fT}=${mean}\\ \\text{Liter pro Stunde}`)}
      <h4>d) Bogenlänge</h4>
      <p class="schritt">Mit $f'(t)=${polyTex(r, "t")}$:</p>
      ${d(`L=\\int_0^{${T}}\\sqrt{1+\\left(${polyTex(r, "t")}\\right)^2}\\,dt`)}
      <p class="schritt">Numerisch mit der GeoGebra Suite (z. B. CAS: <code>Integral(√(1 + r^2), 0, ${T})</code>):</p>
      ${d(`L\\approx ${num(L)}`)}
      <h4>e) Interpretation</h4>
      <p class="schritt">Nach $t=${T}$ Stunden befinden sich ${fT} Liter im Becken. Im Mittel flossen ${mean} Liter pro Stunde zu. Die Bogenlänge $L\\approx${num(L)}$ ist ein rein geometrisches Maß für die „Länge“ des Bestandsgraphen (Längeneinheit der $(t;f)$-Ebene, nicht Liter).</p>`;

    return { aufgabe, loesung };
  }

  const ANALYSIS_TASKS = [
    { id: "an-a1", teil: "A", nr: "A 1", typ: "Pflichtaufgabe", thema: "Ableitungsregeln", titel: "Ableitung mit Produkt- und Kettenregel", gen: genA1 },
    { id: "an-a2", teil: "A", nr: "A 2", typ: "Pflichtaufgabe", thema: "Extrempunkte", titel: "Extrempunkte bestimmen", gen: genA2 },
    { id: "an-a3", teil: "A", nr: "A 3", typ: "Pflichtaufgabe", thema: "Wendepunkte", titel: "Wendepunkt und Wendetangente", gen: genA3 },
    { id: "an-a4", teil: "A", nr: "A 4", typ: "Pflichtaufgabe", thema: "Integral", titel: "Bestimmtes Integral und Deutung", gen: genA4 },
    { id: "an-a5", teil: "A", nr: "A 5", typ: "Wahlaufgabe", thema: "Steckbriefaufgabe", titel: "Funktionsterm aus Eigenschaften", gen: genA5 },
    { id: "an-a6", teil: "A", nr: "A 6", typ: "Wahlaufgabe", thema: "Rekonstruktion", titel: "Bestand aus Änderungsrate", gen: genA6 },
    { id: "an-a7", teil: "A", nr: "A 7", typ: "Wahlaufgabe", thema: "Tangente", titel: "Tangente an e-Funktion", gen: genA7 },
    { id: "an-a8", teil: "A", nr: "A 8", typ: "Wahlaufgabe", thema: "Fläche zwischen Graphen", titel: "Fläche zwischen zwei Graphen", gen: genA8 },
    { id: "an-b1", teil: "B", nr: "B 1", typ: "Pflichtaufgabe", thema: "e-Funktionen", titel: "Kurvendiskussion einer e-Funktion", gen: genB1 },
    { id: "an-b2", teil: "B", nr: "B 2", typ: "Pflichtaufgabe", thema: "Splines", titel: "Spline: zweimal stetig differenzierbarer Übergang", gen: genB2 },
    { id: "an-b3", teil: "B", nr: "B 3", typ: "Pflichtaufgabe", thema: "Anwendungen des Integrals", titel: "Bestand, Mittelwert und Bogenlänge", gen: genB3 },
  ];

  if (typeof module !== "undefined" && module.exports) module.exports = ANALYSIS_TASKS;
  root.ANALYSIS_TASKS = ANALYSIS_TASKS;
})(typeof window !== "undefined" ? window : global);
