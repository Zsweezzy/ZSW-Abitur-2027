/* Mathe-Bibliothek für die Übungsgeneratoren.
   Läuft im Browser (window.MLib) und in Node (für tests/check.js). */
(function (root) {
  "use strict";

  /* ---------- Zufall ---------- */

  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function nz(a, b) { let v; do { v = ri(a, b); } while (v === 0); return v; }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ---------- Brüche ---------- */

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; }

  function rat(n, d) {
    if (d === undefined) d = 1;
    if (d === 0) throw new Error("Division durch 0");
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    const r = { n: n / g, d: d / g };
    r.isZero = () => r.n === 0;
    r.add = (o) => rat(r.n * o.d + o.n * r.d, r.d * o.d);
    r.sub = (o) => rat(r.n * o.d - o.n * r.d, r.d * o.d);
    r.mul = (o) => rat(r.n * o.n, r.d * o.d);
    r.div = (o) => rat(r.n * o.d, r.d * o.n);
    r.neg = () => rat(-r.n, r.d);
    r.abs = () => rat(Math.abs(r.n), r.d);
    r.sign = () => Math.sign(r.n);
    r.num = () => r.n / r.d;
    r.tex = () => {
      if (r.d === 1) return String(r.n);
      const sign = r.n < 0 ? "-" : "";
      return String.raw`${sign}\tfrac{${Math.abs(r.n)}}{${r.d}}`;
    };
    return r;
  }
  const R = (n, d) => rat(n, d);

  /* ---------- Matrizen (Zahlen) ---------- */

  const mul = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, x, k) => s + x * B[k][j], 0)));
  const mv = (A, v) => A.map((row) => row.reduce((s, x, k) => s + x * v[k], 0));
  const add = (A, B) => A.map((row, i) => row.map((x, j) => x + B[i][j]));
  const sub = (A, B) => A.map((row, i) => row.map((x, j) => x - B[i][j]));
  const scale = (k, A) => A.map((row) => row.map((x) => k * x));
  const T = (A) => A[0].map((_, j) => A.map((row) => row[j]));
  const det2 = (A) => A[0][0] * A[1][1] - A[0][1] * A[1][0];
  const det3 = (A) =>
    A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) -
    A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) +
    A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
  const inv2 = (A) => {
    const d = det2(A);
    if (d === 0) throw new Error("nicht invertierbar");
    return [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]];
  };
  const eye2 = () => [[1, 0], [0, 1]];
  const eye3 = () => [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

  /* ---------- LaTeX-Bausteine ---------- */

  const num = (x) => {
    if (!isFinite(x)) throw new Error("keine endliche Zahl");
    const r = Math.round(x * 100) / 100;
    return String(Object.is(r, -0) ? 0 : r).replace(".", ",");
  };
  const pm = (A, env) => {
    const e = env || "pmatrix";
    return String.raw`\begin{${e}}` + A.map((row) => row.map(num).join(" & ")).join(String.raw` \\ `) + String.raw`\end{${e}}`;
  };
  const pv = (v, env) => pm(v.map((x) => [x]), env || "pmatrix");
  const pmr = (M) => String.raw`\begin{pmatrix}` + M.map((row) => row.map((x) => (x && x.tex ? x.tex() : String(x))).join(" & ")).join(String.raw` \\ `) + String.raw`\end{pmatrix}`;

  /* ---------- Gauß-Algorithmus mit Brüchen ---------- */

  const ROM = ["I", "II", "III", "IV"];

  function gauss(A, b) {
    const n = A.length;
    let m = A.map((row, i) => row.map((x) => R(x)).concat([R(b[i])]));
    const steps = [];
    let pr = 0;
    for (let col = 0; col < n && pr < n; col++) {
      if (m[pr][col].isZero()) {
        let s = -1;
        for (let i = pr + 1; i < n; i++) if (!m[i][col].isZero()) { s = i; break; }
        if (s < 0) continue;
        [m[pr], m[s]] = [m[s], m[pr]];
        steps.push({ m: snap(m), label: `${ROM[pr]} ${String.raw`\leftrightarrow`} ${ROM[s]}` });
      }
      for (let i = pr + 1; i < n; i++) {
        if (m[i][col].isZero()) continue;
        const t = m[i][col].div(m[pr][col]);
        for (let j = col; j <= n; j++) m[i][j] = m[i][j].sub(t.mul(m[pr][j]));
        m[i][col] = R(0);
        steps.push({
          m: snap(m),
          label: `${ROM[i]} ${t.sign() > 0 ? "-" : "+"} ${t.abs().tex()} ${String.raw`\cdot`} ${ROM[pr]}`,
        });
      }
      pr++;
    }
    // Rückwärtssubstitution
    const x = new Array(n).fill(null);
    let ok = true;
    for (let i = n - 1; i >= 0; i--) {
      let col = -1;
      for (let j = 0; j < n; j++) if (!m[i][j].isZero()) { col = j; break; }
      if (col < 0) { if (!m[i][n].isZero()) ok = false; continue; }
      let rhs = m[i][n];
      for (let j = col + 1; j < n; j++) if (x[j]) rhs = rhs.sub(m[i][j].mul(x[j]));
      x[col] = rhs.div(m[i][col]);
    }
    return { steps, x: ok ? x : null, final: m };
  }

  function snap(m) { return m.map((row) => row.map((x) => x)); }

  /* ---------- Geometrie-Helfer ---------- */

  // Exakte Cosinus-/Sinuswerte für Vielfache von 30° und 45°
  const WINKEL = {
    0: { tex: "0", cos: 1, sin: 0 }, 30: { tex: "30", cos: "\\tfrac{\\sqrt3}{2}", sin: "\\tfrac12", cv: Math.sqrt(3) / 2, sv: 0.5 },
    45: { tex: "45", cos: "\\tfrac{\\sqrt2}{2}", sin: "\\tfrac{\\sqrt2}{2}", cv: Math.SQRT1_2, sv: Math.SQRT1_2 },
    60: { tex: "60", cos: "\\tfrac12", sin: "\\tfrac{\\sqrt3}{2}", cv: 0.5, sv: Math.sqrt(3) / 2 },
    90: { tex: "90", cos: "0", sin: "1", cv: 0, sv: 1 },
    120: { tex: "120", cos: "-\\tfrac12", sin: "\\tfrac{\\sqrt3}{2}", cv: -0.5, sv: Math.sqrt(3) / 2 },
    135: { tex: "135", cos: "-\\tfrac{\\sqrt2}{2}", sin: "\\tfrac{\\sqrt2}{2}", cv: -Math.SQRT1_2, sv: Math.SQRT1_2 },
    180: { tex: "180", cos: "-1", sin: "0", cv: -1, sv: 0 },
    270: { tex: "270", cos: "0", sin: "-1", cv: 0, sv: -1 },
  };
  const dreh = (w) => WINKEL[w];

  root.MLib = {
    ri, pick, nz, shuffle, R, rat, mul, mv, add, sub, scale, T, det2, det3, inv2, eye2, eye3,
    num, pm, pv, pmr, gauss, dreh, WINKEL,
  };
})(typeof window !== "undefined" ? window : global);
