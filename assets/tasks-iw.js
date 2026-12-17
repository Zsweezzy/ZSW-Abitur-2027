/* Aufgaben-Generatoren: Ingenieurwissenschaften (PbLK Technik, Abitur NRW 2027).
   Jede Aufgabe liefert { aufgabe, loesung } als HTML mit $...$-Formeln. */
(function (root) {
  "use strict";
  const { pick } = root.MLib;

  const d = (latex) => `<div class="formelblock">$$${latex}$$</div>`;
  const f = (x, n) => {
    const p = Math.pow(10, n === undefined ? 2 : n);
    const r = Math.round(x * p) / p;
    return String(Object.is(r, -0) ? 0 : r).replace(".", ",");
  };
  const par = (x) => (x < 0 ? `(${x})` : `${x}`);

  /* Amtliche Aufgabennummerierung: a), b), … in Aufgabe und Lösung → 3.1, 3.2, … */
  function withNumbering(gen, n) {
    const fix = (s) => s.replace(/(^|[>\n])(\s*)([a-f])\)/g, (m, pre, ws, letter) =>
      `${pre}${ws}${n}.${letter.charCodeAt(0) - 96}`);
    return function () {
      const data = gen();
      const out = { aufgabe: fix(data.aufgabe), loesung: fix(data.loesung) };
      if (data.aufgabeSach) out.aufgabeSach = fix(data.aufgabeSach);
      return out;
    };
  }

  /* Sachbezug: ersetzt den einleitenden Absatz durch die reale Anwendungssituation. */
  function mitSachbezug(aufgabe, einleitung) {
    const treffer = aufgabe.match(/^\s*<p>[\s\S]*?<\/p>/);
    if (!treffer) throw new Error("Sachbezug: einleitender Absatz fehlt");
    return aufgabe.replace(treffer[0], `\n      ${einleitung}`);
  }

  /* =========================================================
     12.1 Baustoff Beton: Stoffraumrechnung
     ========================================================= */
  function genStoffraum() {
    const z = pick([280, 300, 320, 340, 360]);
    const w = pick([160, 170, 175, 180, 185, 190]);
    const rhoZ = pick([3.0, 3.1]);
    const rhoG = 2.6;
    const p = 15; // 1,5 Vol.-% Luftporen = 15 dm³/m³
    const wz = w / z;
    const wzOk = wz <= 0.6 + 1e-9;
    const gExact = (1000 - p - z / rhoZ - w / 1.0) * rhoG;

    const aufgabe = `
      <p>Für einen Stahlbeton der Expositionsklasse XC4/XF1 (zulässiger Höchstwert $w/z = 0{,}60$) wird Frischbeton je Kubikmeter hergestellt:</p>
      <ul>
        <li>Zementgehalt $z = ${z}\\ \\mathrm{kg/m^3}$, Dichte des Zements $\\rho_z = ${f(rhoZ, 1)}\\ \\mathrm{kg/dm^3}$,</li>
        <li>Wassergehalt $w = ${w}\\ \\mathrm{kg/m^3}$,</li>
        <li>Gesteinskörnung mit Rohdichte $\\rho_g = 2{,}6\\ \\mathrm{kg/dm^3}$,</li>
        <li>Luftporengehalt $p = 1{,}5\\ \\mathrm{Vol.\\text{-}\\%}$; Zusatzstoffe werden nicht verwendet.</li>
      </ul>
      <p>a) Berechnen Sie den Wasserzementwert und prüfen Sie, ob er zulässig ist.<br>
      b) Ermitteln Sie rechnerisch den Gehalt an Gesteinskörnung $g$ für $1\\ \\mathrm{m^3}$ Frischbeton.<br>
      c) Erläutern Sie den Einfluss eines höheren $w/z$-Wertes auf die Betoneigenschaften.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Bei der <strong>Bunkerrenovierung</strong> eines ehemaligen Hochbunkers wird für die neue Stahlbeton-Bodenplatte der Expositionsklasse XC4/XF1 Frischbeton je Kubikmeter hergestellt. Es gilt der zulässige Höchstwert $w/z = 0{,}60$:</p>`);
    const loesung = `
      <h4>a) Wasserzementwert</h4>
      ${d(`\\frac{w}{z}=\\frac{${w}}{${z}}\\approx ${f(wz, 3)}`)}
      <p class="schritt">Zulässig ist höchstens $0{,}60$. ${wzOk
        ? `Wegen $${f(wz, 3)} \\le 0{,}60$ ist der $w/z$-Wert <strong>zulässig</strong>.`
        : `Wegen $${f(wz, 3)} &gt; 0{,}60$ ist der $w/z$-Wert <strong>nicht zulässig</strong>; es müsste mehr Zement oder weniger Wasser gewählt werden.`}</p>
      <h4>b) Stoffraumrechnung</h4>
      <p class="schritt">Das Frischbetonvolumen von $1\\ \\mathrm{m^3} = 1000\\ \\mathrm{dm^3}$ verteilt sich auf Zement, Wasser, Gesteinskörnung und Poren (alle Dichten in $\\mathrm{kg/dm^3}$, Massen in $\\mathrm{kg/m^3}$):</p>
      ${d(`1000=\\frac{z}{\\rho_z}+\\frac{w}{\\rho_w}+\\frac{g}{\\rho_g}+p`)}
      ${d(`1000=\\frac{${z}}{${f(rhoZ, 1)}}+\\frac{${w}}{1{,}0}+\\frac{g}{2{,}6}+${p}`)}
      <p class="schritt">Nach $g$ umstellen:</p>
      ${d(`g=\\left(1000-${p}-\\frac{${z}}{${f(rhoZ, 1)}}-${w}\\right)\\cdot 2{,}6
        =\\left(1000-${p}-${f(z / rhoZ, 1)}-${w}\\right)\\cdot 2{,}6\\approx ${f(gExact, 1)}\\ \\mathrm{kg/m^3}`)}
      <p class="schritt">Der Gehalt an Gesteinskörnung beträgt rund $${Math.round(gExact)}\\ \\mathrm{kg/m^3}$.</p>
      <h4>c) Einfluss des w/z-Wertes</h4>
      <p class="schritt">Ein höherer $w/z$-Wert bedeutet mehr Überschusswasser. Beim Abbinden und Austrocknen bleiben dadurch mehr Kapillarporen zurück: Die <strong>Druckfestigkeit sinkt</strong>, die <strong>Porosität und Durchlässigkeit steigen</strong>. Damit verschlechtern sich der Frost- und Tausalzwiderstand sowie der Widerstand gegen chemische Angriffe (z. B. Karbonatisierung, Chloride). Ein niedriger $w/z$-Wert liefert einen dichteren und dauerhafteren Beton, lässt sich aber schlechter verarbeiten.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     12.1 Drehstrom: Stern-/Dreieckschaltung und Phasenausfall
     ========================================================= */
  function genDrehstrom() {
    const R = pick([20, 25, 32, 40, 50, 64, 80, 100]);
    const U = 400;
    const Us = U / Math.sqrt(3);
    const Is = Us / R;
    const Ps = 3 * Us * Is; // = U²/R
    const IdStr = U / R;
    const IdL = Math.sqrt(3) * IdStr;
    const Pd = 3 * U * IdStr; // = 3 U²/R
    const Pf = Ps / 2;

    const aufgabe = `
      <p>Ein symmetrischer ohmscher Verbraucher besteht aus drei gleichen Heizwiderständen mit $R = ${R}\\ \\Omega$. Er wird an ein Drehstromnetz mit der Außenleiterspannung $U = 400\\ \\mathrm{V}$ angeschlossen.</p>
      <p>a) Berechnen Sie Strangspannung, Strangstrom, Außenleiterstrom und die aufgenommene Wirkleistung in <strong>Sternschaltung</strong>.<br>
      b) Berechnen Sie dieselben Größen in <strong>Dreieckschaltung</strong>.<br>
      c) Der Außenleiter L3 fällt aus (Leiterunterbrechung). Zeigen Sie für beide Schaltungen, dass die umgesetzte Leistung auf die Hälfte absinkt.<br>
      d) Erläutern Sie, warum bei symmetrischer Last kein Neutralleiter benötigt wird.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Für die Trocknungskammer bei einer <strong>Bunkerrenovierung</strong> wird eine elektrische Widerstandsheizung aus drei gleichen Heizwiderständen mit $R = ${R}\\ \\Omega$ an das Drehstromnetz mit der Außenleiterspannung $U = 400\\ \\mathrm{V}$ angeschlossen. Die drei Widerstände bilden einen symmetrischen ohmschen Verbraucher.</p>`);
    const loesung = `
      <h4>a) Sternschaltung</h4>
      <p class="schritt">In der Sternschaltung sind Strang- und Außenleiterstrom gleich; die Strangspannung ist um $\\sqrt3$ kleiner als die Außenleiterspannung:</p>
      ${d(`U_{\\mathrm{Str}}=\\frac{U}{\\sqrt3}=\\frac{400}{\\sqrt3}\\approx ${f(Us)}\\ \\mathrm{V}
        \\qquad I_{\\mathrm{Str}}=I_{\\mathrm{L}}=\\frac{U_{\\mathrm{Str}}}{R}=\\frac{${f(Us)}}{${R}}\\approx ${f(Is)}\\ \\mathrm{A}`)}
      ${d(`P_{\\mathrm{S}}=3\\cdot U_{\\mathrm{Str}}\\cdot I_{\\mathrm{Str}}=3\\cdot ${f(Us)}\\cdot ${f(Is)}\\approx ${f(Ps)}\\ \\mathrm{W}\\approx ${f(Ps / 1000)}\\ \\mathrm{kW}`)}
      <h4>b) Dreieckschaltung</h4>
      <p class="schritt">In der Dreieckschaltung liegt an jedem Strang die volle Außenleiterspannung; der Außenleiterstrom ist um $\\sqrt3$ größer als der Strangstrom:</p>
      ${d(`U_{\\mathrm{Str}}=U=${U}\\ \\mathrm{V}
        \\qquad I_{\\mathrm{Str}}=\\frac{U}{R}=\\frac{${U}}{${R}}=${f(IdStr)}\\ \\mathrm{A}`)}
      ${d(`I_{\\mathrm{L}}=\\sqrt3\\cdot I_{\\mathrm{Str}}=\\sqrt3\\cdot ${f(IdStr)}\\approx ${f(IdL)}\\ \\mathrm{A}`)}
      ${d(`P_{\\mathrm{D}}=3\\cdot U\\cdot I_{\\mathrm{Str}}=3\\cdot ${U}\\cdot ${f(IdStr)}=${f(Pd)}\\ \\mathrm{W}\\approx ${f(Pd / 1000)}\\ \\mathrm{kW}`)}
      <p class="schritt">Allgemein gilt für symmetrische Last: $P=\\sqrt3\\,U\\,I_{\\mathrm{L}}\\cos\\varphi$; hier ist $\\cos\\varphi=1$. Die Dreieckschaltung nimmt wegen $U_{\\mathrm{Str}}=U$ die dreifache Leistung der Sternschaltung auf.</p>
      <h4>c) Ausfall einer Phase (L3 unterbrochen)</h4>
      <p class="schritt"><strong>Stern:</strong> Die beiden verbleibenden Widerstände liegen in Reihe an der Außenleiterspannung $400\\ \\mathrm{V}$:</p>
      ${d(`P_{\\mathrm{S}}'=\\frac{U^2}{2R}=\\frac{${U}^2}{2\\cdot ${R}}=${f(Pf)}\\ \\mathrm{W}=\\frac{P_{\\mathrm{S}}}{2}`)}
      <p class="schritt"><strong>Dreieck:</strong> Der Widerstand zwischen L1 und L2 liegt parallel zur Reihenschaltung der beiden übrigen Widerstände:</p>
      ${d(`R_{\\mathrm{ers}}=R\\parallel 2R=\\frac{2R}{3}\\qquad
        P_{\\mathrm{D}}'=\\frac{U^2}{R_{\\mathrm{ers}}}=\\frac{3U^2}{2R}=${f(Pd / 2)}\\ \\mathrm{W}=\\frac{P_{\\mathrm{D}}}{2}`)}
      <p class="schritt">In beiden Schaltungen sinkt die Leistung auf die Hälfte der Ausgangsleistung ab.</p>
      <h4>d) Neutralleiter</h4>
      <p class="schritt">Bei symmetrischer Last sind die drei Strangströme gleich groß und um $120^\\circ$ phasenverschoben. Ihre vektorielle Summe ist stets 0, sodass im Neutralleiter kein Strom fließt und auf ihn verzichtet werden kann. Bei unsymmetrischer Last wird er zur Führung des Differenzstroms benötigt.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     12.1 Drehen: Schnittdaten und Leistung
     ========================================================= */
  function genDrehen() {
    const D = pick([60, 70, 80, 90, 100, 110, 120]);
    const ap = pick([1.5, 2, 2.5, 3, 3.5, 4]);
    const d1 = D - 2 * ap;
    const vc = pick([150, 160, 180, 200, 220, 250]);
    const vfFeed = pick([0.2, 0.25, 0.3, 0.35, 0.4]);
    const kc = pick([1600, 1800, 2000, 2200, 2400]);
    const C2 = pick([1.0, 1.15, 1.3]);
    const eta = pick([0.8, 0.81, 0.85]);
    const n = (vc * 1000) / (Math.PI * D);
    const vf = vfFeed * n;
    const A = ap * vfFeed;
    const Fc = A * kc * 1.0 * C2;
    const Pc = (Fc * vc) / 60000;
    const P1 = Pc / eta;

    const aufgabe = `
      <p>Beim Längs-Außendrehen einer Welle aus S235JR mit Durchmesser $D = ${D}\\ \\mathrm{mm}$ auf $d_1 = ${d1}\\ \\mathrm{mm}$ wird eine HM-Wendeschneidplatte eingesetzt. Gewählt sind:</p>
      <ul>
        <li>Schnittgeschwindigkeit $v_c = ${vc}\\ \\mathrm{m/min}$,</li>
        <li>Vorschub $f = ${f(vfFeed, 2)}\\ \\mathrm{mm/U}$,</li>
        <li>spezifische Schnittkraft $k_c = ${kc}\\ \\mathrm{N/mm^2}$,</li>
        <li>Korrekturfaktoren $C_1 = 1{,}0$ und $C_2 = ${f(C2, 2)}$,</li>
        <li>Wirkungsgrad der Drehmaschine $\\eta = ${f(eta, 2)}$.</li>
      </ul>
      <p>Ermitteln Sie:<br>
      a) die Schnitttiefe $a_p$,<br>
      b) die Drehzahl $n$,<br>
      c) die Vorschubgeschwindigkeit $v_f$,<br>
      d) den Spanungsquerschnitt $A$ und die Schnittkraft $F_c$,<br>
      e) die Schnittleistung $P_c$ und die erforderliche Antriebsleistung $P_1$.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>In der Instandhaltung einer <strong>Aufzugsanlage</strong> wird die Welle aus S235JR mit Durchmesser $D = ${D}\\ \\mathrm{mm}$ auf $d_1 = ${d1}\\ \\mathrm{mm}$ längs außen gedreht und dabei mit einer HM-Wendeschneidplatte bearbeitet. Gewählt sind:</p>`);
    const loesung = `
      <h4>a) Schnitttiefe</h4>
      ${d(`a_p=\\frac{D-d_1}{2}=\\frac{${D}-${d1}}{2}=${f(ap, 1)}\\ \\mathrm{mm}`)}
      <h4>b) Drehzahl</h4>
      <p class="schritt">Aus $v_c=\\dfrac{\\pi\\cdot D\\cdot n}{1000}$ (mit $D$ in mm, $n$ in $\\mathrm{min^{-1}}$) folgt:</p>
      ${d(`n=\\frac{v_c\\cdot 1000}{\\pi\\cdot D}=\\frac{${vc}\\cdot 1000}{\\pi\\cdot ${D}}\\approx ${f(n, 1)}\\ \\mathrm{min^{-1}}`)}
      <h4>c) Vorschubgeschwindigkeit</h4>
      ${d(`v_f=f\\cdot n=${f(vfFeed, 2)}\\cdot ${f(n, 1)}\\approx ${f(vf, 0)}\\ \\mathrm{mm/min}`)}
      <h4>d) Spanungsquerschnitt und Schnittkraft</h4>
      ${d(`A=a_p\\cdot f=${f(ap, 1)}\\cdot ${f(vfFeed, 2)}=${f(A, 3)}\\ \\mathrm{mm^2}`)}
      ${d(`F_c=A\\cdot k_c\\cdot C_1\\cdot C_2=${f(A, 3)}\\cdot ${kc}\\cdot 1{,}0\\cdot ${f(C2, 2)}\\approx ${f(Fc, 0)}\\ \\mathrm{N}`)}
      <h4>e) Leistung</h4>
      <p class="schritt">Achtung Einheiten: $F_c$ in N und $v_c$ in m/min liefern durch $60000$ geteilt die Leistung in kW.</p>
      ${d(`P_c=\\frac{F_c\\cdot v_c}{60000}=\\frac{${f(Fc, 0)}\\cdot ${vc}}{60000}\\approx ${f(Pc, 2)}\\ \\mathrm{kW}`)}
      ${d(`P_1=\\frac{P_c}{\\eta}=\\frac{${f(Pc, 2)}}{${f(eta, 2)}}\\approx ${f(P1, 2)}\\ \\mathrm{kW}`)}
      <p class="schritt">Die Maschine muss mindestens eine Antriebsleistung von etwa $${f(P1, 1)}\\ \\mathrm{kW}$ bereitstellen.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     12.2 Drehstromasynchronmotor: Typenschild und Kenndaten
     ========================================================= */
  function genMotor() {
    const Pmech = pick([4, 5.5, 7.5, 11, 15, 18.5, 22]);
    const nN = pick([1440, 1450, 1460, 1470]);
    const eta = pick([0.85, 0.87, 0.88, 0.9]);
    const cosPhi = pick([0.82, 0.84, 0.86, 0.88]);
    const U = 400, fHz = 50, poles = 4;
    const nSyn = (fHz * 60) / (poles / 2); // 1500 min^-1
    const Pel = Pmech / eta;
    const IN = (Pel * 1000) / (Math.sqrt(3) * U * cosPhi);
    const M = (9550 * Pmech) / nN;
    const s = ((nSyn - nN) / nSyn) * 100;

    const aufgabe = `
      <p>Ein Drehstromasynchronmotor ist auf seinem Typenschild wie folgt gekennzeichnet:</p>
      <ul>
        <li>Bemessungsleistung (abgegeben an der Welle) $P_{\\mathrm{mech}} = ${f(Pmech, 1)}\\ \\mathrm{kW}$,</li>
        <li>Bemessungsspannung $U_{\\mathrm{N}} = ${U}\\ \\mathrm{V}$, Frequenz $f = ${fHz}\\ \\mathrm{Hz}$, Polzahl $2p = ${poles}$,</li>
        <li>Bemessungsdrehzahl $n_{\\mathrm{N}} = ${nN}\\ \\mathrm{min^{-1}}$,</li>
        <li>Wirkungsgrad $\\eta = ${f(eta, 2)}$, Leistungsfaktor $\\cos\\varphi = ${f(cosPhi, 2)}$.</li>
      </ul>
      <p>Berechnen Sie:<br>
      a) die elektrisch aufgenommene Leistung $P_{\\mathrm{el}}$,<br>
      b) den Bemessungsstrom $I_{\\mathrm{N}}$,<br>
      c) das Bemessungsdrehmoment $M_{\\mathrm{N}}$,<br>
      d) die synchrone Drehzahl $n_{\\mathrm{s}}$ und den Schlupf $s$,<br>
      e) erläutern Sie, warum der Leistungsfaktor $\\cos\\varphi$ kleiner als 1 ist und welche Folge das für das Netz hat.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Der <strong>Antriebsmotor einer Aufzugsanlage</strong> ist auf seinem Typenschild wie folgt gekennzeichnet:</p>`);
    const loesung = `
      <h4>a) Aufgenommene elektrische Leistung</h4>
      ${d(`P_{\\mathrm{el}}=\\frac{P_{\\mathrm{mech}}}{\\eta}=\\frac{${f(Pmech, 1)}}{${f(eta, 2)}}\\approx ${f(Pel, 2)}\\ \\mathrm{kW}`)}
      <h4>b) Bemessungsstrom</h4>
      ${d(`I_{\\mathrm{N}}=\\frac{P_{\\mathrm{el}}}{\\sqrt3\\cdot U_{\\mathrm{N}}\\cdot\\cos\\varphi}
        =\\frac{${f(Pel, 2)}\\cdot 1000}{\\sqrt3\\cdot ${U}\\cdot ${f(cosPhi, 2)}}\\approx ${f(IN, 1)}\\ \\mathrm{A}`)}
      <h4>c) Bemessungsdrehmoment</h4>
      <p class="schritt">Mit $n$ in $\\mathrm{min^{-1}}$ und $P$ in kW gilt $M=9550\\cdot\\dfrac{P}{n}$:</p>
      ${d(`M_{\\mathrm{N}}=9550\\cdot\\frac{P_{\\mathrm{mech}}}{n_{\\mathrm{N}}}=9550\\cdot\\frac{${f(Pmech, 1)}}{${nN}}\\approx ${f(M, 1)}\\ \\mathrm{Nm}`)}
      <h4>d) Synchrone Drehzahl und Schlupf</h4>
      ${d(`n_{\\mathrm{s}}=\\frac{f\\cdot 60}{p}=\\frac{${fHz}\\cdot 60}{${poles / 2}}=${nSyn}\\ \\mathrm{min^{-1}}`)}
      ${d(`s=\\frac{n_{\\mathrm{s}}-n_{\\mathrm{N}}}{n_{\\mathrm{s}}}\\cdot 100\\,\\%=\\frac{${nSyn}-${nN}}{${nSyn}}\\cdot 100\\,\\%\\approx ${f(s, 2)}\\,\\%`)}
      <p class="schritt">Der Läufer dreht sich also etwas langsamer als das Drehfeld; diese Schlupfdrehzahl ist für die Induktion im Läufer notwendig.</p>
      <h4>e) Leistungsfaktor</h4>
      <p class="schritt">Der Motor benötigt ein Magnetfeld zum Aufbau des Drehfelds. Dieses wird über eine induktive <strong>Blindleistung</strong> aufgebracht, die zwischen Netz und Motor pendelt und nicht in mechanische Arbeit umgesetzt wird. Deshalb ist $\\cos\\varphi&lt;1$; der Netzstrom steigt für dieselbe Wirkleistung an ($S=\\sqrt3\\,U\\,I_{\\mathrm{N}}=P/\\cos\\varphi$). Blindleistungskompensation mit Kondensatoren verringert den Strom und die Leitungsverluste.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     12.2 Stahlbeton: kd-Verfahren
     ========================================================= */
  const KDT = {
    classes: ["C 16/20", "C 20/25", "C 25/30", "C 30/37", "C 35/45", "C 40/50", "C 45/55", "C 50/60"],
    rows: [
      [12.44, 11.13, 9.95, 9.09, 8.41, 7.87, 7.42, 7.04, 2.32],
      [6.84, 6.12, 5.47, 5.0, 4.63, 4.33, 4.08, 3.87, 2.34],
      [5.08, 4.55, 4.07, 3.71, 3.44, 3.22, 3.03, 2.88, 2.36],
      [4.27, 3.82, 3.42, 3.12, 2.89, 2.7, 2.55, 2.42, 2.38],
      [3.8, 3.4, 3.04, 2.77, 2.57, 2.4, 2.26, 2.15, 2.4],
      [3.47, 3.1, 2.78, 2.53, 2.35, 2.2, 2.07, 1.96, 2.42],
      [3.14, 2.81, 2.51, 2.29, 2.12, 1.99, 1.87, 1.78, 2.45],
      [2.9, 2.6, 2.32, 2.12, 1.96, 1.84, 1.73, 1.64, 2.48],
      [2.72, 2.43, 2.18, 1.99, 1.84, 1.72, 1.62, 1.54, 2.51],
      [2.57, 2.3, 2.06, 1.88, 1.74, 1.63, 1.53, 1.46, 2.54],
      [2.47, 2.21, 1.97, 1.8, 1.67, 1.56, 1.47, 1.4, 2.57],
      [2.36, 2.11, 1.89, 1.72, 1.59, 1.49, 1.41, 1.33, 2.6],
      [2.27, 2.03, 1.82, 1.66, 1.54, 1.44, 1.36, 1.29, 2.63],
      [2.2, 1.97, 1.76, 1.61, 1.49, 1.39, 1.31, 1.24, 2.66],
      [2.14, 1.91, 1.71, 1.56, 1.44, 1.35, 1.27, 1.21, 2.69],
    ],
  };

  function genKd() {
    const lens = [4.0, 4.8, 5.0, 5.6, 6.0, 6.4, 7.0, 7.2];
    const gk2s = [12, 15, 18, 20, 22];
    const qs = [3, 3.5, 4, 5, 6, 8];
    let ci, lEff, h, b, gk2, qk, ds, dBu, gk1, ed, MEd, dStat, kd, row;
    do {
      ci = pick([1, 2, 3]);
      lEff = pick(lens);
      h = Math.round(lEff * 10); // h ≈ l/10 in cm
      b = h / 2; // b ≈ h/2 in cm
      gk2 = pick(gk2s);
      qk = pick(qs);
      ds = pick([16, 20, 25]);
      dBu = pick([10, 12]);
      gk1 = 25 * (b / 100) * (h / 100);
      ed = 1.35 * (gk1 + gk2) + 1.5 * qk;
      MEd = (ed * lEff * lEff) / 8;
      dStat = h - 3.5 - dBu / 10 - ds / 20;
      kd = dStat / Math.sqrt(MEd / (b / 100));
      row = null;
      for (const r of KDT.rows) {
        if (r[ci] <= kd + 1e-9) { row = r; break; }
      }
    } while (!row || kd < KDT.rows[KDT.rows.length - 1][ci] - 1e-9);

    const ks = row[8];
    const kdTab = row[ci];
    const AsErf = (ks * MEd) / dStat;
    const A1 = (Math.PI * (ds / 10) * (ds / 10)) / 4;
    const nBar = Math.ceil(AsErf / A1);
    const AsVor = nBar * A1;
    const cls = KDT.classes[ci];

    const aufgabe = `
      <p>Ein Stahlbetonbalken als Einfeldträger (Rechteckquerschnitt, $l_{\\mathrm{eff}} = ${f(lEff, 2)}\\ \\mathrm{m}$, Breite $b = ${f(b, 0)}\\ \\mathrm{cm}$, Höhe $h = ${f(h, 0)}\\ \\mathrm{cm}$) wird aus Beton der Festigkeitsklasse ${cls} hergestellt. Der Beton hat eine Nennbetondeckung $c_{\\mathrm{nom}} = 3{,}5\\ \\mathrm{cm}$; geplant sind Längsstäbe $\\varnothing\\,${ds}\\ \\mathrm{mm}$ und Bügel $\\varnothing\\,${dBu}\\ \\mathrm{mm}$.</p>
      <p>Ständige charakteristische Einwirkungen: Eigengewicht des Stahlbetons ($25\\ \\mathrm{kN/m^3}$) sowie weitere $g_{k2} = ${f(gk2, 1)}\\ \\mathrm{kN/m}$. Veränderliche charakteristische Einwirkung: $q_k = ${f(qk, 1)}\\ \\mathrm{kN/m}$. Teilsicherheitsbeiwerte: $\\gamma_G = 1{,}35$, $\\gamma_Q = 1{,}50$.</p>
      <p>a) Ermitteln Sie das Eigengewicht des Balkens, die Bemessungslast $e_d$ und das maximale Bemessungsmoment $M_{\\mathrm{Ed}}$.<br>
      b) Berechnen Sie die statische Höhe $d$.<br>
      c) Bestimmen Sie den $k_d$-Wert und den erforderlichen Betonstahlquerschnitt $A_{s,\\mathrm{erf}}$ mit dem $k_d$-Verfahren (Betonstahl B 500).<br>
      d) Schlagen Sie eine sinnvolle Bewehrung aus Stäben mit $\\varnothing\\,${ds}\\ \\mathrm{mm}$ vor.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Bei der <strong>Bunkerrenovierung</strong> wird die Decke über dem neuen Eingangsbereich als Stahlbetonbalken (Einfeldträger, Rechteckquerschnitt, $l_{\\mathrm{eff}} = ${f(lEff, 2)}\\ \\mathrm{m}$, Breite $b = ${f(b, 0)}\\ \\mathrm{cm}$, Höhe $h = ${f(h, 0)}\\ \\mathrm{cm}$) aus Beton der Festigkeitsklasse ${cls} hergestellt. Der Beton hat eine Nennbetondeckung $c_{\\mathrm{nom}} = 3{,}5\\ \\mathrm{cm}$; geplant sind Längsstäbe $\\varnothing\\,${ds}\\ \\mathrm{mm}$ und Bügel $\\varnothing\\,${dBu}\\ \\mathrm{mm}$.</p>`);
    const loesung = `
      <h4>a) Lasten und Bemessungsmoment</h4>
      <p class="schritt">Eigengewicht des Stahlbetonbalkens je laufendem Meter:</p>
      ${d(`g_{k1}=25\\ \\mathrm{\\frac{kN}{m^3}}\\cdot ${f(b / 100, 2)}\\ \\mathrm{m}\\cdot ${f(h / 100, 2)}\\ \\mathrm{m}\\cdot 1{,}0\\ \\mathrm{m}
        =${f(gk1, 2)}\\ \\mathrm{\\frac{kN}{m}}`)}
      ${d(`e_d=\\gamma_G\\cdot(g_{k1}+g_{k2})+\\gamma_Q\\cdot q_k
        =1{,}35\\cdot(${f(gk1, 1)}+${f(gk2, 1)})+1{,}50\\cdot ${f(qk, 1)}
        =${f(ed, 2)}\\ \\mathrm{\\frac{kN}{m}}`)}
      <p class="schritt">Maximales Biegemoment des Einfeldträgers in Feldmitte:</p>
      ${d(`M_{\\mathrm{Ed}}=\\frac{e_d\\cdot l_{\\mathrm{eff}}^2}{8}
        =\\frac{${f(ed, 2)}\\cdot ${f(lEff, 2)}^2}{8}\\approx ${f(MEd, 2)}\\ \\mathrm{kNm}`)}
      <h4>b) Statische Höhe</h4>
      <p class="schritt">Abstand vom gedrückten Rand zum Schwerpunkt der Längsbewehrung:</p>
      ${d(`a=c_{\\mathrm{nom}}+\\varnothing_{\\mathrm{B\\ddot u}gel}+\\tfrac12\\varnothing_{\\mathrm{Stab}}
        =3{,}5+${f(dBu / 10, 1)}+\\tfrac12\\cdot ${f(ds / 10, 1)}=${f(h - dStat, 2)}\\ \\mathrm{cm}`)}
      ${d(`d=h-a=${f(h, 0)}-${f(h - dStat, 2)}=${f(dStat, 2)}\\ \\mathrm{cm}`)}
      <h4>c) kd-Wert, ks-Wert und erforderliche Bewehrung</h4>
      <p class="schritt">Mit $d$ in cm, $M_{\\mathrm{Ed}}$ in kNm und $b$ in m:</p>
      ${d(`k_d=\\frac{d}{\\sqrt{M_{\\mathrm{Ed}}/b}}
        =\\frac{${f(dStat, 2)}}{\\sqrt{${f(MEd, 2)}/${f(b / 100, 2)}}}
        \\approx ${f(kd, 2)}`)}
      <p class="schritt">In der $k_d$-Tabelle für ${cls} sucht man den <strong>nächstkleineren</strong> Tabellenwert (er liefert den größeren, also auf der sicheren Seite liegenden $k_s$-Wert): $k_{d,\\mathrm{Tab}} = ${f(kdTab, 2)}$ liefert $k_s = ${f(ks, 2)}$. Damit:</p>
      ${d(`A_{s,\\mathrm{erf}}=k_s\\cdot\\frac{M_{\\mathrm{Ed}}}{d}
        =${f(ks, 2)}\\cdot\\frac{${f(MEd, 2)}}{${f(dStat, 2)}}\\approx ${f(AsErf, 2)}\\ \\mathrm{cm^2}`)}
      <h4>d) Bewehrungsvorschlag</h4>
      <p class="schritt">Querschnitt eines Stabs $\\varnothing\\,${ds}\\ \\mathrm{mm}$: $A_1 = \\pi\\cdot(${f(ds / 10, 1)}\\ \\mathrm{cm})^2/4 \\approx ${f(A1, 2)}\\ \\mathrm{cm^2}$. Erforderliche Anzahl:</p>
      ${d(`n=\\frac{A_{s,\\mathrm{erf}}}{A_1}=\\frac{${f(AsErf, 2)}}{${f(A1, 2)}}\\approx ${f(AsErf / A1, 2)}\\ \\Longrightarrow\\ n=${nBar}\\ \\text{St\\"abe}`)}
      <p class="schritt">Gewählt: $${nBar}\\ \\varnothing\\,${ds}\\ \\mathrm{mm}$ mit $A_{s,\\mathrm{vorh}} = ${f(AsVor, 2)}\\ \\mathrm{cm^2} &gt; A_{s,\\mathrm{erf}} = ${f(AsErf, 2)}\\ \\mathrm{cm^2}$. Die Stäbe müssen in einer Lage mit ausreichendem lichten Abstand (mindestens Stabdurchmesser) und der geforderten Betondeckung angeordnet werden.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     12.2 Geradverzahntes Stirnradgetriebe
     ========================================================= */
  function genGetriebe() {
    const z1 = pick([17, 18, 19, 20, 21, 22]);
    const z2 = pick([34, 36, 38, 40, 42, 45, 48, 50, 55, 60]);
    const m = pick([2, 2.5, 3, 4, 5]);
    const P1 = pick([3, 4, 5.5, 7.5, 11, 15]);
    const n1 = pick([750, 1000, 1450, 1500]);
    const eta = pick([0.95, 0.96, 0.97, 0.98]);
    const alpha = 20;
    const i = z2 / z1;
    const n2 = n1 / i;
    const d1 = m * z1, d2 = m * z2;
    const da1 = d1 + 2 * m;
    const a = (m * (z1 + z2)) / 2;
    const M1 = (9550 * P1) / n1;
    const M2 = M1 * i * eta;
    const Ft = (2000 * M1) / d1;
    const Fr = Ft * Math.tan((alpha * Math.PI) / 180);
    const P2 = P1 * eta;

    const aufgabe = `
      <p>Ein einstufiges geradverzahntes Stirnradgetriebe (Eingriffswinkel $\\alpha = 20^\\circ$, Wirkungsgrad $\\eta = ${f(eta, 2)}$) soll bei einer Antriebsleistung $P_1 = ${f(P1, 1)}\\ \\mathrm{kW}$ und einer Antriebsdrehzahl $n_1 = ${n1}\\ \\mathrm{min^{-1}}$ betrieben werden. Das Ritzel hat $z_1 = ${z1}$ Zähne, das Abtriebsrad $z_2 = ${z2}$ Zähne; der Modul beträgt $m = ${f(m, 1)}\\ \\mathrm{mm}$.</p>
      <p>Berechnen Sie:<br>
      a) das Übersetzungsverhältnis $i$ und die Abtriebsdrehzahl $n_2$,<br>
      b) die Teilkreisdurchmesser $d_1$, $d_2$, den Kopfkreisdurchmesser $d_{a1}$ und den Achsabstand $a$,<br>
      c) das Antriebsdrehmoment $M_1$ und das Abtriebsdrehmoment $M_2$,<br>
      d) die Tangentialkraft $F_t$ und die Radialkraft $F_r$ am Ritzel,<br>
      e) die Abtriebsleistung $P_2$.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Das <strong>Aufzugsgetriebe</strong> eines Personenaufzugs ist ein einstufiges geradverzahntes Stirnradgetriebe (Eingriffswinkel $\\alpha = 20^\\circ$, Wirkungsgrad $\\eta = ${f(eta, 2)}$) und soll bei einer Antriebsleistung $P_1 = ${f(P1, 1)}\\ \\mathrm{kW}$ und einer Antriebsdrehzahl $n_1 = ${n1}\\ \\mathrm{min^{-1}}$ betrieben werden. Das Ritzel hat $z_1 = ${z1}$ Zähne, das Abtriebsrad $z_2 = ${z2}$ Zähne; der Modul beträgt $m = ${f(m, 1)}\\ \\mathrm{mm}$.</p>`);
    const loesung = `
      <h4>a) Übersetzung und Abtriebsdrehzahl</h4>
      ${d(`i=\\frac{n_1}{n_2}=\\frac{z_2}{z_1}=\\frac{${z2}}{${z1}}\\approx ${f(i, 2)}`)}
      ${d(`n_2=\\frac{n_1}{i}=\\frac{${n1}}{${f(i, 3)}}\\approx ${f(n2, 1)}\\ \\mathrm{min^{-1}}`)}
      <h4>b) Zahnradmaße</h4>
      <p class="schritt">Teilkreis: $d=m\\cdot z$; Kopfkreis: $d_a=d+2m=m(z+2)$; Achsabstand: $a=\\dfrac{m(z_1+z_2)}{2}$.</p>
      ${d(`d_1=m\\cdot z_1=${f(m, 1)}\\cdot ${z1}=${f(d1, 1)}\\ \\mathrm{mm}
        \\qquad d_2=m\\cdot z_2=${f(m, 1)}\\cdot ${z2}=${f(d2, 1)}\\ \\mathrm{mm}`)}
      ${d(`d_{a1}=d_1+2m=${f(d1, 1)}+2\\cdot ${f(m, 1)}=${f(da1, 1)}\\ \\mathrm{mm}
        \\qquad a=\\frac{d_1+d_2}{2}=\\frac{${f(d1, 1)}+${f(d2, 1)}}{2}=${f(a, 1)}\\ \\mathrm{mm}`)}
      <h4>c) Drehmomente</h4>
      ${d(`M_1=9550\\cdot\\frac{P_1}{n_1}=9550\\cdot\\frac{${f(P1, 1)}}{${n1}}\\approx ${f(M1, 1)}\\ \\mathrm{Nm}`)}
      ${d(`M_2=M_1\\cdot i\\cdot\\eta=${f(M1, 1)}\\cdot ${f(i, 2)}\\cdot ${f(eta, 2)}\\approx ${f(M2, 1)}\\ \\mathrm{Nm}`)}
      <h4>d) Kräfte am Ritzel</h4>
      <p class="schritt">Die Tangentialkraft greift am Teilkreis an ($d_1$ in m einsetzen):</p>
      ${d(`F_t=\\frac{2\\cdot M_1}{d_1}=\\frac{2\\cdot ${f(M1, 1)}}{${f(d1 / 1000, 3)}\\ \\mathrm{m}}\\approx ${f(Ft, 0)}\\ \\mathrm{N}`)}
      <p class="schritt">Die Radialkraft drückt die Zahnräder auseinander:</p>
      ${d(`F_r=F_t\\cdot\\tan\\alpha=${f(Ft, 0)}\\cdot\\tan 20^\\circ\\approx ${f(Fr, 0)}\\ \\mathrm{N}`)}
      <h4>e) Abtriebsleistung</h4>
      ${d(`P_2=P_1\\cdot\\eta=${f(P1, 1)}\\cdot ${f(eta, 2)}\\approx ${f(P2, 2)}\\ \\mathrm{kW}`)}`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     12.2 Welle: Biegung + Torsion (GEH)
     ========================================================= */
  function genWelle() {
    const mats = [{ name: "E295", R: 295 }, { name: "S235JR", R: 235 }];
    const mat = pick(mats);
    const nu = pick([1.5, 1.8, 2.0]);
    const alphaPick = pick([[0.7, "Biegung wechselnd, Torsion schwellend"], [1.0, "Biegung und Torsion im gleichen Lastfall"]]);
    const alpha = alphaPick[0], alphaText = alphaPick[1];
    const Mb = pick([80, 110, 120, 150, 180, 220, 260, 320]) * 1000;
    const Mt = pick([60, 80, 90, 110, 130, 160, 200]) * 1000;
    const sigZul = mat.R / nu;
    const Mv = Math.sqrt(Mb * Mb + 0.75 * Math.pow(alpha * Mt, 2));
    const dMin = Math.cbrt((32 * Mv) / (Math.PI * sigZul));
    const dNorm = Math.ceil(dMin / 5) * 5;

    const aufgabe = `
      <p>Auf eine Vollwelle aus ${mat.name} (Grenzspannung $\\sigma_{\\mathrm{grenz}} = ${mat.R}\\ \\mathrm{N/mm^2}$) wirkt in einem Querschnitt das maximale Biegemoment $M_b = ${f(Mb / 1000, 0)}\\ \\mathrm{Nm}$ und das Torsionsmoment $M_t = ${f(Mt / 1000, 0)}\\ \\mathrm{Nm}$. Es gilt: ${alphaText} ($\\alpha_0 = ${f(alpha, 1)}$). Die Sicherheitszahl beträgt $\\nu = ${f(nu, 1)}$.</p>
      <p>a) Berechnen Sie die zulässige Biegespannung $\\sigma_{\\mathrm{zul}}$.<br>
      b) Ermitteln Sie das Vergleichsmoment $M_v$ nach der Gestaltänderungsenergiehypothese.<br>
      c) Berechnen Sie den erforderlichen Wellendurchmesser $d$ und wählen Sie einen Normdurchmesser in 5-mm-Stufung.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Die <strong>Antriebswelle eines Aufzugsgetriebes</strong> aus ${mat.name} (Grenzspannung $\\sigma_{\\mathrm{grenz}} = ${mat.R}\\ \\mathrm{N/mm^2}$) wird in einem Querschnitt durch das maximale Biegemoment $M_b = ${f(Mb / 1000, 0)}\\ \\mathrm{Nm}$ und das Torsionsmoment $M_t = ${f(Mt / 1000, 0)}\\ \\mathrm{Nm}$ beansprucht. Es gilt: ${alphaText} ($\\alpha_0 = ${f(alpha, 1)}$). Die Sicherheitszahl beträgt $\\nu = ${f(nu, 1)}$.</p>`);
    const loesung = `
      <h4>a) Zulässige Biegespannung</h4>
      ${d(`\\sigma_{\\mathrm{zul}}=\\frac{\\sigma_{\\mathrm{grenz}}}{\\nu}=\\frac{${mat.R}}{${f(nu, 1)}}=${f(sigZul, 1)}\\ \\mathrm{N/mm^2}`)}
      <h4>b) Vergleichsmoment</h4>
      <p class="schritt">Für die Umrechnung in Nmm gilt $M_b = ${f(Mb, 0)}\\ \\mathrm{Nmm}$ und $M_t = ${f(Mt, 0)}\\ \\mathrm{Nmm}$. Mit dem Anstrengungsverhältnis $\\alpha_0 = ${f(alpha, 1)}$:</p>
      ${d(`M_v=\\sqrt{M_b^2+0{,}75\\cdot(\\alpha_0\\cdot M_t)^2}`)}
      ${d(`M_v=\\sqrt{${f(Mb, 0)}^2+0{,}75\\cdot(${f(alpha, 1)}\\cdot ${f(Mt, 0)})^2}\\approx ${f(Mv, 0)}\\ \\mathrm{Nmm}`)}
      <h4>c) Erforderlicher Durchmesser</h4>
      ${d(`d\\ge\\sqrt[3]{\\frac{32\\cdot M_v}{\\pi\\cdot\\sigma_{\\mathrm{zul}}}}
        =\\sqrt[3]{\\frac{32\\cdot ${f(Mv, 0)}}{\\pi\\cdot ${f(sigZul, 1)}}}\\approx ${f(dMin, 1)}\\ \\mathrm{mm}`)}
      <p class="schritt">Gewählter Normdurchmesser: $d = ${dNorm}\\ \\mathrm{mm}$ (nächstgrößere 5-mm-Stufe).</p>
      <p class="schritt">Hinweis: Die Gestaltänderungsenergiehypothese (GEH) berücksichtigt, dass Biegung und Torsion gleichzeitig im Querschnitt wirken; $\\alpha_0$ passt die wechselnde bzw. statische Beanspruchung an.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     13.1 Wärmeschutz: R, U, Temperaturverlauf
     ========================================================= */
  function genWaermeschutz() {
    const dKS = pick([0.175, 0.2, 0.24]);
    const dD = pick([0.12, 0.14, 0.16]);
    const thetaI = 20;
    const thetaE = pick([-5, -10, 0]);
    const Rsi = 0.13, Rse = 0.04;
    const layers = [
      { name: "Innenputz (Kalk-Zement)", d: 0.015, lam: 0.87 },
      { name: "Kalksandstein", d: dKS, lam: 1.1 },
      { name: "Wärmedämmung (WLG 035)", d: dD, lam: 0.035 },
      { name: "Außenputz (Kalk-Zement)", d: 0.015, lam: 0.87 },
    ];
    layers.forEach((l) => { l.R = l.d / l.lam; });
    const Rsum = layers.reduce((s, l) => s + l.R, 0);
    const RT = Rsi + Rsum + Rse;
    const U = 1 / RT;
    const dTheta = thetaI - thetaE;
    const temps = [thetaI];
    temps.push(thetaI - (dTheta * Rsi) / RT);
    layers.forEach((l) => temps.push(temps[temps.length - 1] - (dTheta * l.R) / RT));
    temps.push(temps[temps.length - 1] - (dTheta * Rse) / RT);

    const rows = layers.map((l) => `<tr><td>${l.name}</td><td class="mid">${f(l.d * 100, 1)}</td><td class="mid">${f(l.lam, 2)}</td></tr>`).join("");

    const aufgabe = `
      <p>Eine Außenwand hat folgenden Schichtenaufbau von innen nach außen:</p>
      <table>
        <thead><tr><th>Schicht</th><th class="mid">Dicke $d$ [cm]</th><th class="mid">$\\lambda$ [W/(m·K)]</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p>Es gelten die Wärmeübergangswiderstände $R_{si} = 0{,}13\\ \\mathrm{\\frac{m^2K}{W}}$ und $R_{se} = 0{,}04\\ \\mathrm{\\frac{m^2K}{W}}$. Die Innenlufttemperatur beträgt $\\vartheta_i = ${thetaI}\\ ^\\circ\\mathrm{C}$, die Außenlufttemperatur $\\vartheta_e = ${thetaE}\\ ^\\circ\\mathrm{C}$.</p>
      <p>a) Berechnen Sie die Wärmedurchlasswiderstände der Schichten und den Wärmedurchgangswiderstand $R_T$.<br>
      b) Ermitteln Sie den Wärmedurchgangskoeffizienten $U$ und prüfen Sie, ob der GEG-Höchstwert $U \\le 0{,}24\\ \\mathrm{W/(m^2K)}$ eingehalten wird.<br>
      c) Berechnen Sie die Temperatur an der inneren Wandoberfläche und an der Grenzfläche zwischen Kalksandstein und Dämmung.<br>
      d) Begründen Sie, warum Feuchtigkeit in der Dämmung den $U$-Wert verschlechtert.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Bei der <strong>Bunkerrenovierung</strong> wird eine Außenwand des ehemaligen Bunkers von innen nach außen wie folgt aufgebaut und soll die Anforderungen des Wärmeschutzes erfüllen:</p>`);
    const loesung = `
      <h4>a) Widerstände</h4>
      <p class="schritt">Für jede Schicht gilt $R=\\dfrac{d}{\\lambda}$ (Dicke $d$ in m):</p>
      ${d(`R_{\\mathrm{Putz,i}}=\\frac{0{,}015}{0{,}87}\\approx ${f(layers[0].R, 3)}
        \\qquad R_{\\mathrm{KS}}=\\frac{${f(dKS, 3)}}{1{,}10}\\approx ${f(layers[1].R, 3)}`)}
      ${d(`R_{\\text{Dämm}}=\\frac{${f(dD, 3)}}{0{,}035}\\approx ${f(layers[2].R, 3)}
        \\qquad R_{\\mathrm{Putz,a}}=\\frac{0{,}015}{0{,}87}\\approx ${f(layers[3].R, 3)}`)}
      ${d(`R_T=R_{si}+\\sum R+R_{se}=0{,}13+${f(Rsum, 3)}+0{,}04=${f(RT, 3)}\\ \\mathrm{\\frac{m^2K}{W}}`)}
      <h4>b) U-Wert und Nachweis</h4>
      ${d(`U=\\frac{1}{R_T}=\\frac{1}{${f(RT, 3)}}\\approx ${f(U, 3)}\\ \\mathrm{\\frac{W}{m^2K}}`)}
      <p class="schritt">${U <= 0.24
        ? `Wegen $U = ${f(U, 3)} \\le 0{,}24$ wird der GEG-Höchstwert <strong>eingehalten</strong>.`
        : `Wegen $U = ${f(U, 3)} &gt; 0{,}24$ wird der GEG-Höchstwert <strong>nicht eingehalten</strong>; die Dämmung müsste verstärkt werden.`}
        Der Wärmedurchlasswiderstand $R=\\sum R=${f(Rsum, 3)}\\ \\mathrm{\\frac{m^2K}{W}}$ liegt zudem weit über dem Mindestwert $1{,}20\\ \\mathrm{\\frac{m^2K}{W}}$ der DIN 4108.</p>
      <h4>c) Temperaturverlauf</h4>
      <p class="schritt">Die Temperaturdifferenz $\\Delta\\vartheta = ${thetaI}-${par(thetaE)}=${f(dTheta, 1)}\\ \\mathrm{K}$ verteilt sich proportional zu den Widerständen:</p>
      ${d(`\\Delta\\vartheta_j=\\Delta\\vartheta\\cdot\\frac{R_j}{R_T}`)}
      <p class="schritt">Innere Wandoberfläche (nach $R_{si}$):</p>
      ${d(`\\vartheta_{si}=${thetaI}-${f(dTheta, 1)}\\cdot\\frac{0{,}13}{${f(RT, 3)}}\\approx ${f(temps[1], 2)}\\ ^\\circ\\mathrm{C}`)}
      <p class="schritt">Grenzfläche Kalksandstein/Dämmung (nach Innenputz und Kalksandstein):</p>
      ${d(`\\vartheta_{\\mathrm{KS/D}}=${thetaI}-${f(dTheta, 1)}\\cdot\\frac{0{,}13+${f(layers[0].R, 3)}+${f(layers[1].R, 3)}}{${f(RT, 3)}}\\approx ${f(temps[3], 2)}\\ ^\\circ\\mathrm{C}`)}
      <p class="schritt">Die Dämmung übernimmt den größten Teil des Temperaturgefälles (rund ${f((dTheta * layers[2].R) / RT, 1)}\\ K); dadurch bleibt die tragende Wand innen warm und trocken.</p>
      <h4>d) Feuchtigkeit</h4>
      <p class="schritt">Wasser hat eine deutlich höhere Wärmeleitfähigkeit als Luft bzw. Dämmstoff (ruhende Luft ca. $0{,}026\\ \\mathrm{W/(mK)}$). Feuchtigkeit in den Poren verdrängt die Luft und erhöht damit die Wärmeleitfähigkeit $\\lambda$, also sinkt der Wärmedurchlasswiderstand $R$ und der $U$-Wert steigt. Der Wärmeverlust nimmt zu, und die kälteren Bauteilschichten erhöhen die Gefahr von Tauwasser und Schimmel.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     13.1 Passfeder: DIN 6885 (Maße), DIN 6892 Methode C
     ========================================================= */
  /* Vollständige Maßtabelle DIN 6885-1 (hohe Form), Maße in mm. */
  const PASSFEDERN = [
    { d: 7, b: 2, h: 2, t1: 1.2, t2: 1.0, range: "6–8", lMin: 6, lMax: 20 },
    { d: 9, b: 3, h: 3, t1: 1.8, t2: 1.4, range: "8–10", lMin: 6, lMax: 36 },
    { d: 11, b: 4, h: 4, t1: 2.5, t2: 1.8, range: "10–12", lMin: 8, lMax: 45 },
    { d: 14, b: 5, h: 5, t1: 3.0, t2: 2.3, range: "12–17", lMin: 10, lMax: 56 },
    { d: 19, b: 6, h: 6, t1: 3.5, t2: 2.8, range: "17–22", lMin: 14, lMax: 70 },
    { d: 26, b: 8, h: 7, t1: 4.0, t2: 3.3, range: "22–30", lMin: 18, lMax: 90 },
    { d: 35, b: 10, h: 8, t1: 5.0, t2: 3.3, range: "30–38", lMin: 20, lMax: 110 },
    { d: 41, b: 12, h: 8, t1: 5.0, t2: 3.3, range: "38–44", lMin: 28, lMax: 140 },
    { d: 47, b: 14, h: 9, t1: 5.5, t2: 3.8, range: "44–50", lMin: 36, lMax: 160 },
    { d: 54, b: 16, h: 10, t1: 6.0, t2: 4.3, range: "50–58", lMin: 45, lMax: 180 },
    { d: 62, b: 18, h: 11, t1: 7.0, t2: 4.4, range: "58–65", lMin: 50, lMax: 200 },
    { d: 70, b: 20, h: 12, t1: 7.5, t2: 4.9, range: "65–75", lMin: 56, lMax: 220 },
    { d: 80, b: 22, h: 14, t1: 9.0, t2: 5.4, range: "75–85", lMin: 63, lMax: 250 },
    { d: 90, b: 25, h: 14, t1: 9.0, t2: 5.4, range: "85–95", lMin: 70, lMax: 280 },
    { d: 105, b: 28, h: 16, t1: 10.0, t2: 6.4, range: "95–110", lMin: 80, lMax: 320 },
    { d: 120, b: 32, h: 18, t1: 11.0, t2: 7.4, range: "110–130", lMin: 90, lMax: 360 },
  ];
  const NENNLAENGEN = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50, 56, 63, 70, 80, 90, 100, 110, 125, 140, 160, 180, 200, 220, 250, 280, 320];
  const PASS_MATERIALS = [
    { werk: "E295", re: 275, rm: 470 },
    { werk: "S235JR", re: 235, rm: 360 },
    { werk: "C45", re: 305, rm: 580 },
    { werk: "EN-GJL-200", re: null, rm: 160 },
  ];

  function passPzul(mat) {
    const werte = [];
    if (mat.re !== null) werte.push(mat.re / 1.5); // S_F = 1,5 (größte Sicherheit für Stahl)
    werte.push(mat.rm / 2.0); // S_B = 2,0 (größte Sicherheit für Gusseisen)
    return Math.min.apply(null, werte);
  }

  function genPassfeder() {
    let pf, shaft, hub, Mt, form, i, phi, pzul, ltrErf, lStd, ltrVor, pVor, okLen;
    do {
      pf = pick(PASSFEDERN);
      shaft = pick(PASS_MATERIALS.filter((m) => m.re !== null));
      do { hub = pick(PASS_MATERIALS); } while (hub.werk === shaft.werk);
      Mt = pick([300, 400, 500, 650, 800, 1000, 1300, 1600, 2200]);
      form = pick(["A", "B"]);
      i = pick([1, 1, 1, 2]);
      phi = i === 1 ? 1 : 0.75;
      pzul = Math.min(passPzul(shaft), passPzul(hub));
      ltrErf = (2 * Mt * 1000) / (pf.d * (pf.h - pf.t1) * i * phi * pzul);
      lStd = NENNLAENGEN.find((l) => l <= pf.lMax && (form === "A" ? l - pf.b : l) >= ltrErf) || 0;
      okLen = lStd > 0;
    } while (!okLen);
    ltrVor = form === "A" ? lStd - pf.b : lStd;
    pVor = (2 * Mt * 1000) / (pf.d * (pf.h - pf.t1) * ltrVor * i * phi);
    const pShaft = passPzul(shaft);
    const pHub = passPzul(hub);
    const weak = pShaft <= pHub ? "Welle" : "Nabe";

    const matRows = PASS_MATERIALS.map((m) => `<tr><td class="mid">${m.werk}</td><td class="mid">${m.re === null ? "–" : f(m.re, 0)}</td><td class="mid">${f(m.rm, 0)}</td><td class="mid">${m.re === null ? "–" : "1,1…1,5"}</td><td class="mid">${m.re === null ? "1,5…2,0" : "–"}</td></tr>`).join("");
    const tableRows = PASSFEDERN.map((p) => `<tr><td class="mid">${p.range}</td><td class="mid">${p.b}</td><td class="mid">${f(p.h, 0)}</td><td class="mid">${f(p.t1, 1)}</td><td class="mid">${f(p.t2, 1)}</td><td class="mid">${p.lMin}–${p.lMax}</td></tr>`).join("");
    const formText = form === "A" ? "Form A (mit Rundstirn, $l_{\\mathrm{tr}} = l - b$)" : "Form B (mit geraden Stirnflächen, $l_{\\mathrm{tr}} = l$)";
    const trFormel = form === "A" ? "l-b" : "l";
    const trZahlen = form === "A" ? `${lStd}-${f(pf.b, 0)}` : `${lStd}`;

    const aufgabe = `
      <p>Das Drehmoment $M_t = ${f(Mt, 0)}\\ \\mathrm{Nm}$ soll an einer Welle aus ${shaft.werk} mit Durchmesser $d = ${f(pf.d, 0)}\\ \\mathrm{mm}$ über eine hohe Passfeder nach DIN 6885 auf eine Nabe aus ${hub.werk} übertragen werden. Die Verbindung wird nach <strong>DIN 6892 Methode C</strong> dimensioniert. Vorgesehen sind ${i === 1 ? "eine Passfeder ($i=1$, $\\varphi=1$)" : "zwei Passfedern ($i=2$, $\\varphi=0{,}75$)"}; die Passfeder hat die ${formText}.</p>
      <p><strong>Anhang 1: Passfedern DIN 6885-1 – hohe Form (Maße in mm):</strong></p>
      <table>
        <thead><tr><th class="mid">Wellen-⌀ $d$ [mm]</th><th class="mid">$b$</th><th class="mid">$h$</th><th class="mid">$t_1$</th><th class="mid">$t_2$</th><th class="mid">Normlänge $l$</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
      <p class="small">Normlängen $l$: 6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50, 56, 63, 70, 80, 90, 100, 110, 125, 140, 160, 180, 200, 220, 250, 280, 320 mm. Form A mit Rundstirn ($l_{\\mathrm{tr}}=l-b$), Form B mit geraden Stirnflächen ($l_{\\mathrm{tr}}=l$); Formen C–F mit Schraubenbefestigung.</p>
      <p><strong>Anhang 2: Werkstoffkennwerte und Sicherheiten nach DIN 6892 Methode C:</strong></p>
      <table>
        <thead><tr><th class="mid">Werkstoff</th><th class="mid">$R_e$ [N/mm²]</th><th class="mid">$R_m$ [N/mm²]</th><th class="mid">$S_F$ (Stahl/GS)</th><th class="mid">$S_B$ (Grauguss)</th></tr></thead>
        <tbody>${matRows}</tbody>
      </table>
      <p>Richtwerte nach DIN 6892: für Stahl/GS $S_F \\approx 1{,}1\\ldots1{,}5$, für Grauguss $S_B \\approx 1{,}5\\ldots2{,}0$ (jeweils größte Sicherheit); bei Stahl ist $p_{\\mathrm{zul}}=\\min(R_e/S_F;\\ R_m/S_B)$, bei Gusseisen $p_{\\mathrm{zul}}=R_m/S_B$. Ausführungsrichtwert $L/d \\approx 1{,}1\\ldots1{,}4$ (Stahl/GS) bzw. $1{,}6\\ldots2{,}1$ (Grauguss).</p>
      <p>a) Ermitteln Sie die zulässige Flächenpressung für Welle und Nabe und bestimmen Sie den maßgebenden Werkstoff.<br>
      b) Ermitteln Sie die Passfedermaße $b$, $h$ und $t_1$ sowie die tragende Höhe $h_{\\mathrm{tr}}$ in der Nabe.<br>
      c) Berechnen Sie die erforderliche tragende Länge $l_{\\mathrm{tr,erf}}$ und wählen Sie eine genormte Passfederlänge $l$.<br>
      d) Prüfen Sie rechnerisch die vorhandene Flächenpressung.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>In der <strong>Aufzugsmaschine</strong> soll das Drehmoment $M_t = ${f(Mt, 0)}\\ \\mathrm{Nm}$ an einer Welle aus ${shaft.werk} mit Durchmesser $d = ${f(pf.d, 0)}\\ \\mathrm{mm}$ über eine hohe Passfeder nach DIN 6885 auf eine Nabe aus ${hub.werk} übertragen werden. Die Verbindung wird nach <strong>DIN 6892 Methode C</strong> dimensioniert. Vorgesehen sind ${i === 1 ? "eine Passfeder ($i=1$, $\\varphi=1$)" : "zwei Passfedern ($i=2$, $\\varphi=0{,}75$)"}; die Passfeder hat die ${formText}.</p>`);
    const loesung = `
      <h4>a) Zulässige Flächenpressung</h4>
      <p class="schritt">Maßgebend ist grundsätzlich der Werkstoff mit der geringsten zulässigen Flächenpressung:</p>
      ${d(`p_{\\mathrm{zul,Welle}}=\\frac{${f(shaft.re, 0)}}{1{,}5}\\approx ${f(pShaft, 1)}\\ \\mathrm{N/mm^2}`)}
      ${hub.re === null
        ? `${d(`p_{\\mathrm{zul,Nabe}}=\\frac{R_m}{S_B}=\\frac{${f(hub.rm, 0)}}{2{,}0}=${f(pHub, 1)}\\ \\mathrm{N/mm^2}`)}`
        : `${d(`p_{\\mathrm{zul,Nabe}}=\\min\\left(\\frac{${f(hub.re, 0)}}{1{,}5};\\ \\frac{${f(hub.rm, 0)}}{2{,}0}\\right)=\\min(${f(hub.re / 1.5, 1)};\\ ${f(hub.rm / 2.0, 1)})=${f(pHub, 1)}\\ \\mathrm{N/mm^2}`)}`}
      <p class="schritt">Es gilt $p_{\\mathrm{zul}}=\\min(${f(pShaft, 1)};\\ ${f(pHub, 1)})=${f(pzul, 1)}\\ \\mathrm{N/mm^2}$. Die Verbindung ist damit für die <strong>${weak}</strong> maßgebend.</p>
      <h4>b) Passfedermaße</h4>
      <p class="schritt">Für $d = ${f(pf.d, 0)}\\ \\mathrm{mm}$ (Bereich ${pf.range}\\ \\mathrm{mm}) liefert die Tabelle:</p>
      ${d(`b=${f(pf.b, 0)}\\ \\mathrm{mm},\\qquad h=${f(pf.h, 0)}\\ \\mathrm{mm},\\qquad t_1=${f(pf.t1, 1)}\\ \\mathrm{mm}`)}
      ${d(`h_{\\mathrm{tr}}=h-t_1=${f(pf.h, 0)}-${f(pf.t1, 1)}=${f(pf.h - pf.t1, 1)}\\ \\mathrm{mm}`)}
      <h4>c) Erforderliche tragende Länge und Normlänge</h4>
      <p class="schritt">Die mittlere Flächenpressung in der Nabe beträgt nach DIN 6892 Methode C:</p>
      ${d(`p=\\frac{2\\cdot M_t}{d\\cdot h_{\\mathrm{tr}}\\cdot l_{\\mathrm{tr}}\\cdot i\\cdot\\varphi}\\le p_{\\mathrm{zul}}`)}
      <p class="schritt">Mit $M_t = ${f(Mt, 0)}\\ \\mathrm{Nm} = ${f(Mt * 1000, 0)}\\ \\mathrm{Nmm}$ folgt durch Umstellen:</p>
      ${d(`l_{\\mathrm{tr,erf}}=\\frac{2\\cdot ${f(Mt, 0)}\\cdot 1000}{${f(pf.d, 0)}\\cdot ${f(pf.h - pf.t1, 1)}\\cdot ${i}\\cdot ${f(phi, 2)}\\cdot ${f(pzul, 1)}}\\approx ${f(ltrErf, 1)}\\ \\mathrm{mm}`)}
      <p class="schritt">Für ${formText} gilt $l_{\\mathrm{tr}}=${trFormel}$. Die kleinste genormte Länge mit ausreichender tragender Länge ist:</p>
      ${d(`l=${lStd}\\ \\mathrm{mm}\\qquad\\Longrightarrow\\qquad l_{\\mathrm{tr,vorh}}=${trZahlen}=${f(ltrVor, 0)}\\ \\mathrm{mm}\\ge ${f(ltrErf, 1)}\\ \\mathrm{mm}`)}
      <h4>d) Nachweis der Flächenpressung</h4>
      ${d(`p=\\frac{2\\cdot ${f(Mt, 0)}\\cdot 1000}{${f(pf.d, 0)}\\cdot ${f(pf.h - pf.t1, 1)}\\cdot ${f(ltrVor, 0)}\\cdot ${i}\\cdot ${f(phi, 2)}}\\approx ${f(pVor, 1)}\\ \\mathrm{N/mm^2}`)}
      <p class="schritt">Wegen $p = ${f(pVor, 1)}\\ \\mathrm{N/mm^2} \\le p_{\\mathrm{zul}} = ${f(pzul, 1)}\\ \\mathrm{N/mm^2}$ ist die gewählte Passfeder <strong>ausreichend</strong>. Die Pressung wird nur für den schwächsten Werkstoff nachgewiesen; die Nabe ist bei einer Passfeder in der Regel kritischer als die Welle, weil ihre tragende Höhe $h-t_1$ kleiner ist als $t_1$.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     13.1 Wälzlager: äquivalente Belastung und Lebensdauer
     ========================================================= */
  /* Rillenkugellager DIN 625-1, Baureihe 62: d, D, B in mm, C und C0 in kN. */
  const LAGER_ALL = [
    { typ: "6200", d: 10, D: 30, B: 9, C: 5.1, C0: 2.4 },
    { typ: "6201", d: 12, D: 32, B: 10, C: 6.8, C0: 3.0 },
    { typ: "6202", d: 15, D: 35, B: 11, C: 7.6, C0: 3.7 },
    { typ: "6203", d: 17, D: 40, B: 12, C: 9.6, C0: 4.8 },
    { typ: "6204", d: 20, D: 47, B: 14, C: 12.8, C0: 6.6 },
    { typ: "6205", d: 25, D: 52, B: 15, C: 14.0, C0: 7.9 },
    { typ: "6206", d: 30, D: 62, B: 16, C: 19.5, C0: 11.3 },
    { typ: "6207", d: 35, D: 72, B: 17, C: 25.7, C0: 15.3 },
    { typ: "6208", d: 40, D: 80, B: 18, C: 29.5, C0: 18.1 },
    { typ: "6209", d: 45, D: 85, B: 19, C: 31.2, C0: 20.3 },
    { typ: "6210", d: 50, D: 90, B: 20, C: 35.0, C0: 23.2 },
    { typ: "6211", d: 55, D: 100, B: 21, C: 43.4, C0: 29.2 },
    { typ: "6212", d: 60, D: 110, B: 22, C: 47.8, C0: 32.9 },
    { typ: "6213", d: 65, D: 120, B: 23, C: 57.2, C0: 40.0 },
    { typ: "6214", d: 70, D: 125, B: 24, C: 60.8, C0: 44.0 },
    { typ: "6215", d: 75, D: 130, B: 25, C: 66.1, C0: 49.3 },
    { typ: "6216", d: 80, D: 140, B: 26, C: 72.7, C0: 53.0 },
    { typ: "6217", d: 85, D: 150, B: 28, C: 83.2, C0: 63.8 },
    { typ: "6218", d: 90, D: 160, B: 30, C: 96.0, C0: 71.5 },
    { typ: "6219", d: 95, D: 170, B: 32, C: 109.0, C0: 82.0 },
    { typ: "6220", d: 100, D: 180, B: 34, C: 122.0, C0: 92.7 },
  ];
  const LAGER = LAGER_ALL.filter((l) => ["6205", "6206", "6207", "6208"].includes(l.typ));

  function genWaelzlager() {
    const lag = pick(LAGER);
    const Fr = pick([1.2, 1.5, 1.8, 2.0, 2.5, 2.8, 3.2, 3.5]);
    const n = pick([20, 50, 100, 250, 500, 750, 1000, 1450, 1500]);
    const P = Fr; // Fa = 0 → X = 1, Y = 0
    const L10 = Math.pow(lag.C / P, 3) * 1e6;
    const L10h = L10 / (60 * n);
    const ok = L10h >= 20000;
    const tableRows = LAGER_ALL.map((l) => `<tr><td class="mid">${l.typ}</td><td class="mid">${l.d}</td><td class="mid">${l.D}</td><td class="mid">${l.B}</td><td class="mid">${f(l.C, 1)}</td><td class="mid">${f(l.C0, 1)}</td></tr>`).join("");

    const aufgabe = `
      <p>Die Welle einer Seilwinde ($n = ${n}\\ \\mathrm{min^{-1}}$) ist in zwei Rillenkugellagern gelagert. Am höher belasteten Lager wirkt eine rein radiale Kraft $F_r = ${f(Fr, 1)}\\ \\mathrm{kN}$; eine Axialkraft tritt nicht auf ($F_a = 0$). Eingebaut werden Rillenkugellager der Baureihe <strong>${lag.typ}</strong> ($d = ${lag.d}\\ \\mathrm{mm}$). Der Hersteller garantiert eine nominelle Lebensdauer von $L_{10h} = 20\\,000\\ \\mathrm{h}$.</p>
      <p><strong>Anhang: Rillenkugellager DIN 625-1, Baureihe 62 (Maße in mm, Tragzahlen in kN):</strong></p>
      <table>
        <thead><tr><th class="mid">Bezeichnung</th><th class="mid">$d$</th><th class="mid">$D$</th><th class="mid">$B$</th><th class="mid">$C$</th><th class="mid">$C_0$</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
      <p class="small">$C$ = dynamische Tragzahl, $C_0$ = statische Tragzahl.</p>
      <p>a) Ermitteln Sie die dynamisch äquivalente Belastung $P$.<br>
      b) Berechnen Sie die Lebensdauer $L_{10}$ in Millionen Umdrehungen.<br>
      c) Berechnen Sie die Lebensdauer $L_{10h}$ in Stunden.<br>
      d) Beurteilen Sie, ob das Lager die Forderung des Herstellers erfüllt.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Die <strong>Treibscheibenwelle einer Aufzugsanlage</strong> ($n = ${n}\\ \\mathrm{min^{-1}}$) ist in zwei Rillenkugellagern gelagert. Am höher belasteten Lager wirkt eine rein radiale Kraft $F_r = ${f(Fr, 1)}\\ \\mathrm{kN}$; eine Axialkraft tritt nicht auf ($F_a = 0$). Eingebaut werden Rillenkugellager der Baureihe <strong>${lag.typ}</strong> ($d = ${lag.d}\\ \\mathrm{mm}$). Der Hersteller garantiert eine nominelle Lebensdauer von $L_{10h} = 20\\,000\\ \\mathrm{h}$.</p>`);
    const loesung = `
      <h4>a) Dynamisch äquivalente Belastung</h4>
      <p class="schritt">Allgemein $P=X\\cdot F_r+Y\\cdot F_a$. Da keine Axialkraft wirkt, gilt $P=F_r$ (Radialfaktor $X=1$, Axialfaktor $Y=0$):</p>
      ${d(`P=F_r=${f(Fr, 1)}\\ \\mathrm{kN}`)}
      <h4>b) Lebensdauer in Umdrehungen</h4>
      <p class="schritt">Für Kugellager ist der Lebensdauerexponent $p=3$; die dynamische Tragzahl $C$ wird der Tabelle entnommen ($C = ${f(lag.C, 1)}\\ \\mathrm{kN}$ für ${lag.typ}):</p>
      ${d(`L_{10}=\\left(\\frac{C}{P}\\right)^p\\cdot 10^6
        =\\left(\\frac{${f(lag.C, 1)}}{${f(P, 1)}}\\right)^3\\cdot 10^6\\approx ${f(L10 / 1e6, 1)}\\cdot 10^6\\ \\text{Umdrehungen}`)}
      <h4>c) Lebensdauer in Stunden</h4>
      ${d(`L_{10h}=\\frac{L_{10}}{60\\cdot n}
        =\\frac{${f(L10 / 1e6, 1)}\\cdot 10^6}{60\\cdot ${n}}\\approx ${f(L10h, 0)}\\ \\mathrm{h}`)}
      <h4>d) Beurteilung</h4>
      <p class="schritt">${ok
        ? `Wegen $L_{10h} \\approx ${f(L10h, 0)}\\ \\mathrm{h} \\ge 20\\,000\\ \\mathrm{h}$ <strong>erfüllt</strong> das Lager die Forderung des Herstellers.`
        : `Wegen $L_{10h} \\approx ${f(L10h, 0)}\\ \\mathrm{h} &lt; 20\\,000\\ \\mathrm{h}$ <strong>erfüllt</strong> das Lager die Forderung des Herstellers <strong>nicht</strong>; es müsste ein Lager mit größerer Tragzahl gewählt werden.`}</p>
      <p class="schritt">Hinweis: $L_{10}$ ist die nominelle Lebensdauer, die von 90 % der Lager erreicht oder überschritten wird.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     12.2 Statik: Einfeldträger, Querkraft, Moment, Biegung
     ========================================================= */
  function genStatik() {
    const l = pick([4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0]);
    const sec = pick([{ b: 20, h: 40 }, { b: 24, h: 40 }, { b: 24, h: 50 }, { b: 30, h: 50 }, { b: 30, h: 60 }, { b: 35, h: 70 }]);
    const g = pick([8, 10, 12, 15, 18, 20]);
    const q = pick([3, 4, 5, 6, 8, 10]);
    const sigZul = pick([140, 160, 180, 200]);
    const ed = 1.35 * g + 1.5 * q;
    const A = (ed * l) / 2;
    const Mmax = (ed * l * l) / 8;
    const Qmax = A;
    const W = (sec.b * sec.h * sec.h) / 6;
    const sigma = (Mmax * 1000) / W; // kNm -> Nmm geteilt durch cm³ -> N/mm²
    const ok = sigma <= sigZul;

    const aufgabe = `
      <p>Ein Einfeldträger auf zwei Stützen (Stützweite $l_{\\mathrm{eff}} = ${f(l, 1)}\\ \\mathrm{m}$, Rechteckquerschnitt $b \\times h = ${sec.b}\\ \\mathrm{cm} \\times ${sec.h}\\ \\mathrm{cm}$) trägt eine ständige Streckenlast $g_k = ${f(g, 0)}\\ \\mathrm{kN/m}$ und eine veränderliche Streckenlast $q_k = ${f(q, 0)}\\ \\mathrm{kN/m}$. Es gelten $\\gamma_G = 1{,}35$ und $\\gamma_Q = 1{,}50$; die zulässige Biegespannung beträgt $\\sigma_{\\mathrm{b,zul}} = ${sigZul}\\ \\mathrm{N/mm^2}$.</p>
      <p>a) Ermitteln Sie die Bemessungsstreckenlast $e_d$.<br>
      b) Berechnen Sie die Auflagerkräfte $A = B$.<br>
      c) Bestimmen Sie das maximale Biegemoment $M_{\\max}$ und die maximale Querkraft $Q_{\\max}$ und beschreiben Sie den Verlauf der Querkraft- und Momentenlinie.<br>
      d) Berechnen Sie das axiale Widerstandsmoment $W$ und die maximale Biegespannung $\\sigma_b$.<br>
      e) Prüfen Sie, ob der Querschnitt ausreichend ist.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Bei der <strong>Bunkerrenovierung</strong> wird ein Einfeldträger als Deckenunterzug auf zwei Stützen (Stützweite $l_{\\mathrm{eff}} = ${f(l, 1)}\\ \\mathrm{m}$, Rechteckquerschnitt $b \\times h = ${sec.b}\\ \\mathrm{cm} \\times ${sec.h}\\ \\mathrm{cm}$) eingebaut. Er trägt eine ständige Streckenlast $g_k = ${f(g, 0)}\\ \\mathrm{kN/m}$ und eine veränderliche Streckenlast $q_k = ${f(q, 0)}\\ \\mathrm{kN/m}$. Es gelten $\\gamma_G = 1{,}35$ und $\\gamma_Q = 1{,}50$; die zulässige Biegespannung beträgt $\\sigma_{\\mathrm{b,zul}} = ${sigZul}\\ \\mathrm{N/mm^2}$.</p>`);
    const loesung = `
      <h4>a) Bemessungslast</h4>
      ${d(`e_d=\\gamma_G\\cdot g_k+\\gamma_Q\\cdot q_k=1{,}35\\cdot ${f(g, 0)}+1{,}50\\cdot ${f(q, 0)}=${f(ed, 2)}\\ \\mathrm{\\frac{kN}{m}}`)}
      <h4>b) Auflagerkräfte</h4>
      <p class="schritt">Aus Symmetrie tragen beide Auflager die Hälfte der Gesamtlast:</p>
      ${d(`A=B=\\frac{e_d\\cdot l}{2}=\\frac{${f(ed, 2)}\\cdot ${f(l, 1)}}{2}\\approx ${f(A, 2)}\\ \\mathrm{kN}`)}
      <h4>c) Schnittgrößen</h4>
      ${d(`M_{\\max}=\\frac{e_d\\cdot l^2}{8}=\\frac{${f(ed, 2)}\\cdot ${f(l, 1)}^2}{8}\\approx ${f(Mmax, 2)}\\ \\mathrm{kNm}
        \\qquad Q_{\\max}=\\frac{e_d\\cdot l}{2}\\approx ${f(Qmax, 2)}\\ \\mathrm{kN}`)}
      <p class="schritt">Die Querkraftlinie verläuft konstant: auf der linken Trägerhälfte $+${f(Qmax, 2)}\\ \\mathrm{kN}$, auf der rechten $-${f(Qmax, 2)}\\ \\mathrm{kN}$ mit Nulldurchgang in Feldmitte. Die Momentenlinie ist eine nach unten geöffnete Parabel, die an den Auflagern 0 ist und in Trägermitte ihren Größtwert $M_{\\max}$ erreicht.</p>
      <h4>d) Widerstandsmoment und Biegespannung</h4>
      ${d(`W=\\frac{b\\cdot h^2}{6}=\\frac{${sec.b}\\cdot ${sec.h}^2}{6}=${f(W, 0)}\\ \\mathrm{cm^3}`)}
      <p class="schritt">Achtung Einheiten: $1\\ \\mathrm{kNm}=10^6\\ \\mathrm{Nmm}$ und $1\\ \\mathrm{cm^3}=10^3\\ \\mathrm{mm^3}$, also $\\sigma_b=\\dfrac{M_{\\max}\\cdot 1000}{W}$ mit $M$ in kNm und $W$ in cm³:</p>
      ${d(`\\sigma_b=\\frac{M_{\\max}\\cdot 1000}{W}=\\frac{${f(Mmax, 2)}\\cdot 1000}{${f(W, 0)}}\\approx ${f(sigma, 2)}\\ \\mathrm{N/mm^2}`)}
      <h4>e) Nachweis</h4>
      <p class="schritt">${ok
        ? `Wegen $\\sigma_b = ${f(sigma, 2)}\\ \\mathrm{N/mm^2} \\le \\sigma_{\\mathrm{b,zul}} = ${sigZul}\\ \\mathrm{N/mm^2}$ ist der Querschnitt <strong>ausreichend</strong> (Ausnutzung ${f((sigma / sigZul) * 100, 0)} %).`
        : `Wegen $\\sigma_b = ${f(sigma, 2)}\\ \\mathrm{N/mm^2} &gt; \\sigma_{\\mathrm{b,zul}} = ${sigZul}\\ \\mathrm{N/mm^2}$ ist der Querschnitt <strong>nicht ausreichend</strong>; er muss vergrößert werden.`}</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     12.1 Beton: Siebversuch und Körnungsziffer
     ========================================================= */
  function genSiebversuch() {
    const sieves = [0.25, 0.5, 1, 2, 4, 8, 16, 31.5, 63];
    const lab = (s) => f(s, s === 31.5 ? 1 : 2);
    let passing, residues, k, dmax;
    do {
      passing = [];
      let p = pick([3, 4, 5, 6, 7, 8]);
      passing.push(p);
      p += pick([4, 5, 6, 7]); passing.push(p);
      p += pick([2, 3, 4, 5]); passing.push(p);
      p += pick([8, 10, 12, 14]); passing.push(p);
      p += pick([10, 12, 14, 16]); passing.push(p);
      p += pick([18, 20, 22, 24]); passing.push(p);
      if (pick([16, 16, 31.5]) === 16) {
        passing.push(100, 100, 100);
        dmax = 16;
      } else {
        p += pick([8, 12, 16, 20]);
        passing.push(p, 100, 100);
        dmax = 31.5;
      }
      residues = passing.map((x) => 100 - x);
      k = residues.reduce((a, b) => a + b, 0) / 100;
    } while (k < 3.3 || k > 4.9);
    const kOk = k >= 3.8 - 1e-9 && k <= 4.6 + 1e-9;
    const dOk = dmax <= 16;
    const ok = kOk && dOk;
    const fein = passing[0];

    const cells = (arr, fmt) => arr.map((x) => `<td class="mid">${fmt(x)}</td>`).join("");
    const table = `
      <div style="overflow-x:auto">
        <table class="small">
          <thead><tr><th>Sieblochweite [mm]</th>${cells(sieves, lab)}</tr></thead>
          <tbody>
            <tr><td>Siebrückstand (kumuliert) [Vol.-%]</td>${cells(residues, (x) => f(x, 0))}</tr>
            <tr><td>Siebdurchgang [Vol.-%]</td>${cells(passing, (x) => f(x, 0))}</tr>
          </tbody>
        </table>
      </div>`;

    const aufgabe = `
      <p>Für die Bodenplatte einer Waschhalle wird eine grob- bis mittelkörnige Gesteinskörnung geliefert. Das Größtkorn darf $16\\ \\mathrm{mm}$ nicht überschreiten. Gefordert ist eine Körnungsziffer im Bereich $3{,}8 \\le k \\le 4{,}6$.</p>
      <p>Das Protokoll des Siebversuchs weist folgende Werte aus (kumulierte Rückstände bzw. Durchgang):</p>
      ${table}
      <p>a) Berechnen Sie die Körnungsziffer $k$ und erläutern Sie, wie sie aus den Siebrückständen ermittelt wird.<br>
      b) Bestimmen Sie das Größtkorn $D_{\\max}$ und prüfen Sie, ob die gelieferte Gesteinskörnung die beiden Forderungen erfüllt.<br>
      c) Ermitteln Sie den Feinkornanteil ($<0{,}25\\ \\mathrm{mm}$) und erläutern Sie die Folgen eines zu hohen Feinkornanteils.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Für die Bodenplatte bei der <strong>Bunkerrenovierung</strong> wird eine grob- bis mittelkörnige Gesteinskörnung geliefert. Das Größtkorn darf $16\\ \\mathrm{mm}$ nicht überschreiten. Gefordert ist eine Körnungsziffer im Bereich $3{,}8 \\le k \\le 4{,}6$.</p>`);
    const loesung = `
      <h4>a) Körnungsziffer</h4>
      <p class="schritt">Die Körnungsziffer ist die Summe aller kumulierten Siebrückstände ab $0{,}25\\ \\mathrm{mm}$, geteilt durch 100:</p>
      ${d(`k=\\frac{\\sum R_i}{100}=\\frac{${residues.map((x) => f(x, 0)).join("+")}}{100}
        =\\frac{${f(residues.reduce((a, b) => a + b, 0), 0)}}{100}=${f(k, 2)}`)}
      <p class="schritt">Die Sieblinie wird mit den Durchgangswerten gegen die Sieblochweite aufgetragen und mit den Regelsieblinien A, B und C verglichen.</p>
      <h4>b) Größtkorn und Beurteilung</h4>
      <p class="schritt">Das Größtkorn ist die kleinste Siebgröße, bei der der Siebdurchgang $100\\,\\%$ beträgt. Hier ist das bei $D_{\\max} = ${dmax === 16 ? "16" : "31,5"}\\ \\mathrm{mm}$ der Fall.</p>
      <p class="schritt">Körnungsziffer: $k = ${f(k, 2)}${kOk ? "\\ \\text{liegt im geforderten Bereich}" : "\\ \\text{liegt außerhalb des geforderten Bereichs}"}$; Größtkorn: $D_{\\max} = ${dmax === 16 ? "16" : "31,5"}\\ \\mathrm{mm}${dOk ? "\\le 16\\ \\mathrm{mm}" : "&gt; 16\\ \\mathrm{mm}"}$. ${ok ? "Die Gesteinskörnung erfüllt damit <strong>beide Forderungen</strong>." : "Die Gesteinskörnung erfüllt damit <strong>nicht beide Forderungen</strong> und ist für die Bodenplatte ungeeignet."}</p>
      <h4>c) Feinkornanteil</h4>
      <p class="schritt">Der Feinkornanteil entspricht dem Siebdurchgang bei $0{,}25\\ \\mathrm{mm}$: $${f(fein, 0)}\\,\\%$. Ein zu hoher Feinkornanteil erhöht den Wasserbedarf und den Zementleimanteil, begünstigt Schwinden und Rissbildung und verschlechtert die Verarbeitbarkeit bzw. den Deckenschluss. Außerdem kann die Oberfläche bei zu viel Feinanteil zum Absanden oder Bluten neigen.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     12.1 Beton: vollständige Rezeptur mit Eigenfeuchte
     ========================================================= */
  function genBetonRezeptur() {
    const classes = [
      { name: "C25/30", fck: 30, exp: "XC4/XF1", wzMax: 0.60, zMin: 280, wzOpt: [0.52, 0.55, 0.58] },
      { name: "C30/37", fck: 37, exp: "XC4/XF1", wzMax: 0.60, zMin: 280, wzOpt: [0.46, 0.48, 0.50, 0.52] },
      { name: "C35/45", fck: 45, exp: "XD3", wzMax: 0.45, zMin: 320, wzOpt: [0.42, 0.44, 0.46, 0.48] },
    ];
    const cls = pick(classes);
    const v = pick([6, 8, 10, 12]);
    const lagerung = pick(["trocken", "feucht"]);
    const factor = lagerung === "trocken" ? 0.92 : 1.0;
    const factorTex = lagerung === "trocken" ? "0{,}92" : "1{,}0";
    const fReq = (cls.fck + v) / factor;
    const fSel = Math.ceil(fReq);
    const fSym = lagerung === "trocken" ? "f_{c,\\mathrm{dry,cube}}" : "f_{c,\\mathrm{feucht,cube}}";
    const wzFest = pick(cls.wzOpt);
    const wz = Math.min(wzFest, cls.wzMax);
    const wzGoverns = wzFest <= cls.wzMax + 1e-9 ? "Festigkeit" : "Expositionsklasse";
    /* Wasseranspruch in kg/m³ nach Regellinie/Größtkorn und Konsistenzklasse. */
    const WASSER = [
      { linie: "A", dmax: 8, k: 3.64, F1: 155, F2: 190, F3: 210 },
      { linie: "B", dmax: 8, k: 2.89, F1: 175, F2: 205, F3: 225 },
      { linie: "C", dmax: 8, k: 2.27, F1: 200, F2: 230, F3: 250 },
      { linie: "U", dmax: 8, k: 3.87, F1: null, F2: null, F3: null },
      { linie: "A", dmax: 16, k: 4.61, F1: 140, F2: 170, F3: 190 },
      { linie: "B", dmax: 16, k: 3.66, F1: 150, F2: 185, F3: 205 },
      { linie: "C", dmax: 16, k: 2.75, F1: 185, F2: 215, F3: 235 },
      { linie: "U", dmax: 16, k: 4.88, F1: null, F2: null, F3: null },
      { linie: "A", dmax: 32, k: 5.48, F1: 130, F2: 155, F3: 175 },
      { linie: "B", dmax: 32, k: 4.20, F1: 140, F2: 175, F3: 195 },
      { linie: "C", dmax: 32, k: 3.30, F1: 165, F2: 200, F3: 220 },
      { linie: "U", dmax: 32, k: 5.65, F1: null, F2: null, F3: null },
      { linie: "A", dmax: 63, k: 6.15, F1: 120, F2: 145, F3: 160 },
      { linie: "B", dmax: 63, k: 4.91, F1: 135, F2: 160, F3: 180 },
      { linie: "C", dmax: 63, k: 3.72, F1: 145, F2: 180, F3: 200 },
      { linie: "U", dmax: 63, k: 6.57, F1: null, F2: null, F3: null },
    ];
    const kRows = WASSER.filter((r) => r.F2 !== null);
    const kr = pick(kRows);
    const kons = pick(["F2", "F3"]);
    const w = kr[kons];
    const zFromWz = w / wz;
    const zMinGoverns = zFromWz < cls.zMin - 1e-9;
    const z = Math.max(zFromWz, cls.zMin);
    const wzActual = w / z;
    const rhoZ = pick([3.0, 3.05, 3.1]);
    const rhoG = pick([2.6, 2.65, 2.7, 2.75]);
    const p = 15; // 1,5 Vol.-% Luftporen = 15 dm³/m³
    const gDry = (1000 - p - z / rhoZ - w / 1.0) * rhoG;
    const e = pick([2.5, 3.0, 3.5, 4.0, 4.5]);
    const waterAgg = (gDry * e) / 100;
    const waterAdd = w - waterAgg;
    const gWet = gDry + waterAgg;
    const V = pick([2.5, 3, 4, 5, 7.5]);
    const fmtK = (x) => f(x, 1);
    const wasserZelle = (x) => (x === null ? "–" : `${x}`);
    const kTableRows = WASSER.map((r) => `<tr><td class="mid">${r.linie}${r.dmax}</td><td class="mid">${fmtK(r.k)}</td><td class="mid">${wasserZelle(r.F1)}</td><td class="mid">${wasserZelle(r.F2)}</td><td class="mid">${wasserZelle(r.F3)}</td></tr>`).join("");

    const aufgabe = `
      <p>Für eine Stahlbeton-Bodenplatte der Festigkeitsklasse <strong>${cls.name}</strong> (maßgebende Expositionsklasse ${cls.exp}) werden $${f(V, 1)}\\ \\mathrm{m^3}$ Beton benötigt. Aus den Vorgaben ergeben sich:</p>
      <ul>
        <li>maximaler $w/z$-Wert der Expositionsklasse: $${f(cls.wzMax, 2)}$; Mindestzementgehalt $${cls.zMin}\\ \\mathrm{kg/m^3}$,</li>
        <li>Vorhaltemaß $v = ${v}\\ \\mathrm{N/mm^2}$; die Probekörper werden ${lagerung === "trocken" ? "trocken gelagert (7 Tage Wasser, 21 Tage trocken); es gilt $f_{c,\\mathrm{cube}} = 0{,}92\\cdot f_{c,\\mathrm{dry,cube}}$" : "feucht gelagert (28 Tage Wasser); der Faktor $0{,}92$ entfällt, es gilt $f_{c,\\mathrm{feucht,cube}} = f_{c,\\mathrm{cube}}$"},</li>
        <li>aus der Walz-Kurve ergibt sich für die erforderliche Festigkeit ein $w/z$-Wert von $${f(wzFest, 2)}$,</li>
        <li>Konsistenzklasse ${kons}, Körnungsziffer $k = ${f(kr.k, 1)}$, Zement CEM II/A-LL 42,5 N mit $\\rho_z = ${f(rhoZ, 2)}\\ \\mathrm{kg/dm^3}$,</li>
        <li>Gesteinskörnung mit $\\rho_g = ${f(rhoG, 2)}\\ \\mathrm{kg/dm^3}$ und Eigenfeuchte $${f(e, 1)}\\,\\%$, Luftporengehalt $1{,}5\\ \\mathrm{Vol.\\text{-}\\%}$, keine Zusatzstoffe.</li>
      </ul>
      <p><strong>Anhang: Wasseranspruch $w$ in $\\mathrm{kg/m^3}$ nach Regellinie, Größtkorn und Konsistenz:</strong></p>
      <table>
        <thead><tr><th class="mid">Regellinie / Größtkorn [mm]</th><th class="mid">$k$</th><th class="mid">F1</th><th class="mid">F2</th><th class="mid">F3</th></tr></thead>
        <tbody>${kTableRows}</tbody>
      </table>
      <p class="small">F1 = weich, F2 = plastisch, F3 = steif; für die Regellinie U sind keine Wasseranspruchswerte tabelliert.</p>
      <p>a) Ermitteln Sie die erforderliche Würfeldruckfestigkeit bei ${lagerung === "trocken" ? "trockener" : "feuchter"} Lagerung und den maßgebenden $w/z$-Wert.<br>
      b) Bestimmen Sie Wasserbedarf und Zementgehalt je $\\mathrm{m^3}$ und prüfen Sie den Mindestzementgehalt.<br>
      c) Berechnen Sie den Gehalt an trockener Gesteinskörnung mit der Stoffraumrechnung.<br>
      d) Ermitteln Sie das Zugabewasser und die feuchte Gesteinsmasse je $\\mathrm{m^3}$ unter Berücksichtigung der Eigenfeuchte.<br>
      e) Berechnen Sie die benötigten Mengen für $${f(V, 1)}\\ \\mathrm{m^3}$ Beton.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Für die neue Stahlbeton-Bodenplatte bei der <strong>Bunkerrenovierung</strong> der Festigkeitsklasse <strong>${cls.name}</strong> (maßgebende Expositionsklasse ${cls.exp}) werden $${f(V, 1)}\\ \\mathrm{m^3}$ Beton benötigt. Aus den Vorgaben ergeben sich:</p>`);
    const loesung = `
      <h4>a) Erforderliche Festigkeit und w/z-Wert</h4>
      <p class="schritt">Mit Vorhaltemaß ${lagerung === "trocken" ? "und dem Umrechnungsfaktor $0{,}92$ für die Trockenlagerung" : "ohne den Faktor $0{,}92$ (feuchte Lagerung)"}:</p>
      ${d(`${fSym}\\ge\\frac{f_{ck,\\mathrm{cube}}+v}{${factorTex}}
        =\\frac{${cls.fck}+${v}}{${factorTex}}\\approx ${f(fReq, 1)}\\ \\mathrm{N/mm^2}`)}
      <p class="schritt">Gewählt: $${fSym} = ${fSel}\\ \\mathrm{N/mm^2}$. Aus der Walz-Kurve folgt $w/z = ${f(wzFest, 2)}$. Die Expositionsklasse ${cls.exp} fordert höchstens $w/z = ${f(cls.wzMax, 2)}$. Maßgebend ist der kleinere Wert:</p>
      ${d(`\\frac{w}{z}=\\min(${f(wzFest, 2)};\\ ${f(cls.wzMax, 2)})=${f(wz, 2)}\\qquad(\\text{maßgebend: }\\text{${wzGoverns}})`)}
      <h4>b) Wasser- und Zementgehalt</h4>
      <p class="schritt">Aus der Tabelle ergeben sich für $k = ${f(kr.k, 1)}$ und ${kons}:</p>
      ${d(`w=${w}\\ \\mathrm{kg/m^3}`)}
      ${d(`z=\\frac{w}{w/z}=\\frac{${w}}{${f(wz, 2)}}\\approx ${f(zFromWz, 1)}\\ \\mathrm{kg/m^3}`)}
      <p class="schritt">${zMinGoverns
        ? `Der rechnerische Wert liegt unter dem Mindestzementgehalt von $${cls.zMin}\\ \\mathrm{kg/m^3}$. Es wird $z = ${cls.zMin}\\ \\mathrm{kg/m^3}$ gewählt; der tatsächliche $w/z$-Wert beträgt dann $${f(wzActual, 3)} &lt; ${f(wz, 2)}$.`
        : `Der Zementgehalt $z = ${f(z, 1)}\\ \\mathrm{kg/m^3}$ liegt über dem Mindestzementgehalt von $${cls.zMin}\\ \\mathrm{kg/m^3}$; die Forderung ist eingehalten.`}</p>
      <h4>c) Gesteinskörnung (trocken)</h4>
      <p class="schritt">Stoffraumgleichung für $1\\ \\mathrm{m^3}$ Frischbeton ($1000\\ \\mathrm{dm^3}$), Poren $p = 15\\ \\mathrm{dm^3}$:</p>
      ${d(`1000=\\frac{z}{\\rho_z}+\\frac{w}{\\rho_w}+\\frac{g}{\\rho_g}+p`)}
      ${d(`g=\\left(1000-15-\\frac{${f(z, 1)}}{${f(rhoZ, 2)}}-${w}\\right)\\cdot ${f(rhoG, 2)}
        \\approx ${f(gDry, 1)}\\ \\mathrm{kg/m^3}`)}
      <h4>d) Eigenfeuchte der Gesteinskörnung</h4>
      <p class="schritt">Die Gesteinskörnung enthält $${f(e, 1)}\\,\\%$ Eigenfeuchte, bezogen auf die trockene Masse. Dieses Wasser ist Teil des Gesamtwassers $w$ und muss vom Zugabewasser abgezogen werden:</p>
      ${d(`w_{\\mathrm{Gestein}}=g\\cdot\\frac{e}{100}=${f(gDry, 1)}\\cdot\\frac{${f(e, 1)}}{100}\\approx ${f(waterAgg, 1)}\\ \\mathrm{kg/m^3}`)}
      ${d(`w_{\\mathrm{Zugabe}}=w-w_{\\mathrm{Gestein}}=${w}-${f(waterAgg, 1)}\\approx ${f(waterAdd, 1)}\\ \\mathrm{kg/m^3}`)}
      ${d(`g_{\\mathrm{feucht}}=g+w_{\\mathrm{Gestein}}=${f(gDry, 1)}+${f(waterAgg, 1)}\\approx ${f(gWet, 1)}\\ \\mathrm{kg/m^3}`)}
      <p class="schritt">Je Kubikmeter werden also rund $${f(waterAdd, 0)}\\ \\mathrm{kg}$ (bzw. l) Wasser zugegeben und $${f(gWet, 0)}\\ \\mathrm{kg}$ feuchte Gesteinskörnung eingesetzt.</p>
      <h4>e) Mengen für ${f(V, 1)} m³</h4>
      ${d(`m_z=${f(z, 1)}\\cdot ${f(V, 1)}\\approx ${f(z * V, 0)}\\ \\mathrm{kg}`)}
      ${d(`m_{w,\\mathrm{Zugabe}}=${f(waterAdd, 1)}\\cdot ${f(V, 1)}\\approx ${f(waterAdd * V, 0)}\\ \\mathrm{kg}
        \\qquad m_{g,\\mathrm{feucht}}=${f(gWet, 1)}\\cdot ${f(V, 1)}\\approx ${f(gWet * V, 0)}\\ \\mathrm{kg}`)}
      <p class="schritt">Für den Mischer sind $${f(z * V, 0)}\\ \\mathrm{kg}$ Zement, $${f(waterAdd * V, 0)}\\ \\mathrm{kg}$ Zugabewasser und $${f(gWet * V, 0)}\\ \\mathrm{kg}$ feuchte Gesteinskörnung vorzusehen.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     13.1 Feuchteschutz: Glaser-Verfahren, Tau- und Verdunstungswasser
     ========================================================= */
  function psatPa(T) {
    if (Math.abs(T - 20) < 1e-9) return 2337;
    if (Math.abs(T + 5) < 1e-9) return 401;
    return Math.round(T >= 0
      ? 611.21 * Math.exp((17.502 * T) / (240.97 + T))
      : 611.15 * Math.exp((22.46 * T) / (272.62 + T)));
  }

  function genGlaser() {
    const dIn = pick([0.015, 0.02]);
    const dIns = pick([0.05, 0.06, 0.07, 0.08]);
    const dCon = pick([0.18, 0.20, 0.22, 0.24]);
    const dOut = pick([0.015, 0.02]);
    const layers = [
      { name: "Gipsputz", d: dIn, lam: 0.70, mu: 10 },
      { name: "PS-Hartschaum (WLG 035)", d: dIns, lam: 0.035, mu: 30 },
      { name: "Betonwand", d: dCon, lam: 2.0, mu: 130 },
      { name: "Kalk-Zement-Außenputz", d: dOut, lam: 1.0, mu: 35 },
    ];
    layers.forEach((l) => { l.R = l.d / l.lam; l.sd = l.mu * l.d; });
    const Rsi = 0.25, Rse = 0.04;
    const Rsum = layers.reduce((s, l) => s + l.R, 0);
    const RT = Rsi + Rsum + Rse;
    const sdT = layers.reduce((s, l) => s + l.sd, 0);
    const dTheta = 25;
    const thetaI = 20, thetaE = -5;
    let T = thetaI - (dTheta * Rsi) / RT;
    const thetaSi = T;
    const bounds = [];
    let sd = 0;
    layers.forEach((l) => {
      T -= (dTheta * l.R) / RT;
      sd += l.sd;
      bounds.push({ name: l.name, theta: T, psat: psatPa(T), sd: sd, Rafter: Rsi + layers.slice(0, bounds.length + 1).reduce((s, x) => s + x.R, 0) });
    });
    const pi = 1168, pe = 321, delta0 = 2e-10, t = 7.776e6;
    const checks = bounds.slice(0, -1).map((b, idx) => {
      const pLine = pi + ((pe - pi) * b.sd) / sdT;
      return { idx: idx, name: b.name, sd: b.sd, theta: b.theta, psat: b.psat, pLine: pLine, diff: pLine - b.psat };
    });
    const positive = checks.filter((c) => c.diff > 0);
    // Bei dieser Schichtenfolge liegt der Taubereich an der Grenzfläche Dämmung/Beton.
    const tau = positive.sort((a, b) => b.diff - a.diff)[0] || checks[1];
    const pc = tau.psat;
    const sdc = tau.sd;
    const sdev = sdT - sdc;
    const gIn = delta0 * ((pi - pc) / sdc);
    const gOut = delta0 * ((pc - pe) / sdev);
    const gNet = gIn - gOut;
    const mT = gNet * t;
    const gEv = delta0 * ((1700 - 1200) / sdc + (1700 - 1200) / sdev);
    const mEv = gEv * t;
    const mOk = mT <= 1.0 + 1e-9;
    const evOk = mEv >= mT - 1e-9;
    const unbedenklich = mOk && evOk;

    const layerRows = layers.map((l) => `<tr><td>${l.name}</td><td class="mid">${f(l.d, 3)}</td><td class="mid">${f(l.lam, 3)}</td><td class="mid">${l.mu}</td></tr>`).join("");
    const satRows = [-20, -15, -10, -5, 0, 5, 10, 15, 20, 25, 30]
      .map((x) => `<tr><td class="mid">${x}</td><td class="mid">${psatPa(x)}</td></tr>`).join("");
    const solRows = bounds.map((b, idx) => `<tr><td>${b.name}</td><td class="mid">${f(layers[idx].R, 3)}</td><td class="mid">${f(dTheta * layers[idx].R / RT, 2)}</td><td class="mid">${f(b.theta, 1)}</td><td class="mid">${b.psat}</td></tr>`).join("");
    const checkRows = checks.map((c) => `<tr><td>${c.name}</td><td class="mid">${f(c.sd, 2)}</td><td class="mid">${f(c.pLine, 0)}</td><td class="mid">${c.psat}</td><td class="mid">${f(c.diff, 0)}</td></tr>`).join("");

    const aufgabe = `
      <p>Eine Außenwand wird von innen nach außen wie folgt aufgebaut (Feuchteschutz nach dem Glaser-Verfahren):</p>
      <table>
        <thead><tr><th>Schicht</th><th class="mid">Dicke $d$ [m]</th><th class="mid">$\\lambda$ [W/(m·K)]</th><th class="mid">$\\mu$</th></tr></thead>
        <tbody>${layerRows}</tbody>
      </table>
      <p>Für den Feuchteschutz gelten $R_{si} = 0{,}25\\ \\mathrm{\\frac{m^2K}{W}}$ und $R_{se} = 0{,}04\\ \\mathrm{\\frac{m^2K}{W}}$. Klima in der Tauperiode: innen $\\vartheta_i = 20\\ ^\\circ\\mathrm{C}$, $\\varphi_i = 50\\,\\%$, $p_i = 1168\\ \\mathrm{Pa}$; außen $\\vartheta_e = -5\\ ^\\circ\\mathrm{C}$, $\\varphi_e = 80\\,\\%$, $p_e = 321\\ \\mathrm{Pa}$. Dauer $t = 7{,}776\\cdot10^6\\ \\mathrm{s}$, $\\delta_0 = 2\\cdot10^{-10}\\ \\mathrm{\\frac{kg}{Pa\\cdot s\\cdot m}}$.</p>
      <p>Für die Verdunstungsperiode gilt $p_i = p_e = 1200\\ \\mathrm{Pa}$; der Sättigungsdruck an der Taufläche wird mit $p_c = 1700\\ \\mathrm{Pa}$ angesetzt.</p>
      <p><strong>Anhang: Wasserdampfsättigungsdruck $p_{\\mathrm{sat}}$ in Pa:</strong></p>
      <table>
        <thead><tr><th class="mid">$\\vartheta$ [$^\\circ\\mathrm{C}$]</th><th class="mid">$p_{\\mathrm{sat}}$ [Pa]</th></tr></thead>
        <tbody>${satRows}</tbody>
      </table>
      <p>a) Berechnen Sie den Wärmedurchgangswiderstand $R_T$ und die Temperaturen an den Schichtgrenzen.<br>
      b) Ermitteln Sie die $s_d$-Werte der Schichten und $s_{d,T}$.<br>
      c) Bestimmen Sie mit dem Glaser-Diagramm die Lage des Taubereichs und die Werte $s_{d,c}$ und $s_{d,T}-s_{d,c}$.<br>
      d) Berechnen Sie die Tauwassermasse $m_c$ in der Tauperiode und die Verdunstungsmasse $m_{ev}$ in der Verdunstungsperiode.<br>
      e) Bewerten Sie das Ergebnis und nennen Sie eine bauliche Maßnahme zur Verbesserung.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Bei der <strong>Bunkerrenovierung</strong> wird eine Außenwand von innen nach außen wie folgt aufgebaut und nach dem Glaser-Verfahren feuchteschutztechnisch geprüft:</p>`);
    const loesung = `
      <h4>a) Wärmedurchgangswiderstand und Temperaturverlauf</h4>
      <p class="schritt">Für jede Schicht gilt $R = d/\\lambda$. Mit $R_{si}=0{,}25$ und $R_{se}=0{,}04$:</p>
      ${d(`R_T=0{,}25+${layers.map((l) => f(l.R, 3)).join("+")}+0{,}04\\approx ${f(RT, 3)}\\ \\mathrm{\\frac{m^2K}{W}}`)}
      <p class="schritt">Die Gesamttemperaturdifferenz $\\Delta\\vartheta=25\\ \\mathrm{K}$ verteilt sich proportional zu den Widerständen: $\\Delta\\vartheta_j = 25\\cdot R_j/R_T$. Die innere Oberflächentemperatur beträgt $\\vartheta_{si}=20-25\\cdot0{,}25/${f(RT, 3)}\\approx ${f(thetaSi, 1)}\\ ^\\circ\\mathrm{C}$.</p>
      <table>
        <thead><tr><th>Abschnitt / Schicht</th><th class="mid">$R$ [$\\mathrm{m^2K/W}$]</th><th class="mid">$\\Delta\\vartheta$ [K]</th><th class="mid">$\\vartheta$ nach Schicht [$^\\circ\\mathrm{C}$]</th><th class="mid">$p_{\\mathrm{sat}}$ [Pa]</th></tr></thead>
        <tbody>${solRows}</tbody>
      </table>
      <h4>b) Äquivalente Luftschichtdicken</h4>
      <p class="schritt">Mit $s_d = \\mu\\cdot d$:</p>
      ${d(`s_{d,1}=10\\cdot${f(dIn, 3)}=${f(layers[0].sd, 2)}\\ \\mathrm{m},\\quad
        s_{d,2}=30\\cdot${f(dIns, 3)}=${f(layers[1].sd, 2)}\\ \\mathrm{m}`)}
      ${d(`s_{d,3}=130\\cdot${f(dCon, 3)}=${f(layers[2].sd, 2)}\\ \\mathrm{m},\\quad
        s_{d,4}=35\\cdot${f(dOut, 3)}=${f(layers[3].sd, 2)}\\ \\mathrm{m}`)}
      ${d(`s_{d,T}=\\sum s_{d,i}\\approx ${f(sdT, 2)}\\ \\mathrm{m}`)}
      <h4>c) Lage des Taubereichs</h4>
      <p class="schritt">Ohne Kondensation würde der Dampfteildruck linear von $p_i$ auf $p_e$ abfallen: $p_{\\mathrm{lin}}(s_d)=1168+(321-1168)\\cdot s_d/s_{d,T}$. An den Schichtgrenzen vergleicht man diesen Wert mit $p_{\\mathrm{sat}}$:</p>
      <table>
        <thead><tr><th>Grenzfläche nach</th><th class="mid">$s_d$ [m]</th><th class="mid">$p_{\\mathrm{lin}}$ [Pa]</th><th class="mid">$p_{\\mathrm{sat}}$ [Pa]</th><th class="mid">$p_{\\mathrm{lin}}-p_{\\mathrm{sat}}$ [Pa]</th></tr></thead>
        <tbody>${checkRows}</tbody>
      </table>
      <p class="schritt">Am stärksten überschreitet $p_{\\mathrm{lin}}$ die Sättigungskurve an der Grenzfläche <strong>${tau.name}</strong> (bzw. in der Dämmung an deren kalter Seite). Dort liegt der Taubereich:</p>
      ${d(`s_{d,c}\\approx ${f(sdc, 2)}\\ \\mathrm{m},\\qquad
        s_{d,T}-s_{d,c}\\approx ${f(sdev, 2)}\\ \\mathrm{m},\\qquad
        p_c\\approx ${pc}\\ \\mathrm{Pa}\\qquad(\\vartheta\\approx ${f(tau.theta, 1)}\\ ^\\circ\\mathrm{C})`)}
      <h4>d) Tau- und Verdunstungswassermasse</h4>
      <p class="schritt">Tauperiode (Winter): Gesamtdiffusionsstrom und Tauwassermasse:</p>
      ${d(`g_c=\\delta_0\\left(\\frac{p_i-p_c}{s_{d,c}}-\\frac{p_c-p_e}{s_{d,T}-s_{d,c}}\\right)`)}
      ${d(`g_c=2\\cdot10^{-10}\\left(\\frac{1168-${pc}}{${f(sdc, 2)}}-\\frac{${pc}-321}{${f(sdev, 2)}}\\right)\\approx ${gNet.toExponential(2).replace(".", ",")}\\ \\mathrm{\\frac{kg}{s\\,m^2}}`)}
      ${d(`m_c=g_c\\cdot t\\approx ${gNet.toExponential(2).replace(".", ",")}\\cdot 7{,}776\\cdot10^6
        \\approx ${f(mT, 3)}\\ \\mathrm{\\frac{kg}{m^2}}`)}
      <p class="schritt">Verdunstungsperiode (Sommer) mit $p_i=p_e=1200\\ \\mathrm{Pa}$ und $p_c=1700\\ \\mathrm{Pa}$:</p>
      ${d(`g_{ev}=\\delta_0\\left(\\frac{p_c-p_i}{s_{d,c}}+\\frac{p_c-p_e}{s_{d,T}-s_{d,c}}\\right)
        =2\\cdot10^{-10}\\left(\\frac{500}{${f(sdc, 2)}}+\\frac{500}{${f(sdev, 2)}}\\right)\\approx ${gEv.toExponential(2).replace(".", ",")}\\ \\mathrm{\\frac{kg}{s\\,m^2}}`)}
      ${d(`m_{ev}=g_{ev}\\cdot t\\approx ${gEv.toExponential(2).replace(".", ",")}\\cdot 7{,}776\\cdot10^6
        \\approx ${f(mEv, 3)}\\ \\mathrm{\\frac{kg}{m^2}}`)}
      <h4>e) Bewertung und Maßnahme</h4>
      <p class="schritt">${unbedenklich
        ? `Die Tauwassermasse $m_c\\approx ${f(mT, 3)}\\ \\mathrm{kg/m^2}$ liegt unter dem Grenzwert von $1{,}0\\ \\mathrm{kg/m^2}$; außerdem ist $m_{ev}\\ge m_c$, sodass das Wasser im Sommer wieder ausdiffundieren kann. Der Aufbau ist feuchteschutztechnisch <strong>unbedenklich</strong>.`
        : `Die Tauwassermasse $m_c\\approx ${f(mT, 3)}\\ \\mathrm{kg/m^2}$ ${mOk ? "liegt zwar unter dem Grenzwert von $1{,}0\\ \\mathrm{kg/m^2}$" : "überschreitet den Grenzwert von $1{,}0\\ \\mathrm{kg/m^2}$"}, aber die Verdunstungsmenge $m_{ev}\\approx ${f(mEv, 3)}\\ \\mathrm{kg/m^2}$ ist ${evOk ? "mindestens so groß wie" : "kleiner als"} die Tauwassermenge. ${evOk ? "Der Aufbau ist damit unbedenklich." : "Das Wasser kann im Sommer nicht vollständig ausdiffundieren; es reichert sich langfristig an. Der Aufbau ist <strong>nicht unbedenklich</strong>."}`}</p>
      <p class="schritt">Maßnahme: Eine <strong>Dampfbremse/Dampfsperre auf der warmen Innenseite</strong> der Dämmung vermindert den Dampfeintritt; noch günstiger ist die Verlagerung der Dämmung auf die <strong>Außenseite</strong> der Betonwand, sodass die Taufläche in den unkritischen Bereich außerhalb der tragenden Wand wandert. Zusätzlich müssen Wärmebrücken vermieden und regelmäßig gelüftet werden.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     12.2 Statik: Einzellast + Streckenlast, Durchbiegung
     ========================================================= */
  function genStatikLastmix() {
    const IPE_ALL = [
      { name: "IPE 80", A: 7.64, I: 80.14, W: 20.03 },
      { name: "IPE 100", A: 10.32, I: 171.0, W: 34.2 },
      { name: "IPE 120", A: 13.21, I: 317.8, W: 52.96 },
      { name: "IPE 140", A: 16.43, I: 541.2, W: 77.32 },
      { name: "IPE 160", A: 20.09, I: 869.3, W: 108.7 },
      { name: "IPE 180", A: 23.95, I: 1317, W: 146.3 },
      { name: "IPE 200", A: 28.48, I: 1943, W: 194.3 },
      { name: "IPE 220", A: 33.37, I: 2772, W: 252.0 },
      { name: "IPE 240", A: 39.12, I: 3892, W: 324.3 },
      { name: "IPE 270", A: 45.95, I: 5790, W: 428.9 },
      { name: "IPE 300", A: 53.81, I: 8356, W: 557.1 },
      { name: "IPE 330", A: 62.61, I: 11770, W: 713.1 },
      { name: "IPE 360", A: 72.73, I: 16270, W: 903.6 },
      { name: "IPE 400", A: 84.46, I: 23130, W: 1156 },
      { name: "IPE 450", A: 98.82, I: 33740, W: 1500 },
      { name: "IPE 500", A: 115.52, I: 48200, W: 1928 },
      { name: "IPE 550", A: 134.42, I: 67120, W: 2441 },
      { name: "IPE 600", A: 155.98, I: 92080, W: 3069 },
    ];
    const profiles = IPE_ALL.filter((p) => ["IPE 240", "IPE 270", "IPE 300", "IPE 330", "IPE 360", "IPE 400"].includes(p.name));
    const prof = pick(profiles);
    const L = pick([4.5, 5.0, 5.5, 6.0, 6.5]);
    const g2 = pick([1.5, 2.0, 2.5, 3.0]);
    const q = pick([3.0, 4.0, 5.0, 6.0, 7.0]);
    const Fk = pick([12, 15, 18, 20, 25, 30, 35]);
    const gamma = 78.5; // Stahl kN/m³
    const g1 = (gamma * prof.A) / 10000; // kN/m
    const ed = 1.35 * (g1 + g2) + 1.5 * q;
    const Fd = 1.5 * Fk;
    const A = (ed * L) / 2 + Fd / 2;
    const Qmax = A;
    const Mmax = (ed * L * L) / 8 + (Fd * L) / 4;
    const Re = 235, nu = pick([1.5, 1.8, 2.0]);
    const sigZul = Re / nu;
    const sig = (Mmax * 1000) / prof.W;
    const sigOk = sig <= sigZul + 1e-9;
    const qChar = g1 + g2 + q; // kN/m = N/mm
    const Lmm = L * 1000, E = 210000, I = prof.I * 10000;
    const fQ = (5 * qChar * Math.pow(Lmm, 4)) / (384 * E * I);
    const fF = ((Fk * 1000) * Math.pow(Lmm, 3)) / (48 * E * I);
    const fGes = fQ + fF;
    const fZul = Lmm / 250;
    const fOk = fGes <= fZul + 1e-9;
    const profRows = IPE_ALL.map((p) => `<tr><td class="mid">${p.name}</td><td class="mid">${f(p.A, 2)}</td><td class="mid">${f(p.I, 2)}</td><td class="mid">${f(p.W, 2)}</td></tr>`).join("");

    const aufgabe = `
      <p>Ein Einfeldträger aus Stahl (Baustahl S235JR, $R_e = 235\\ \\mathrm{N/mm^2}$, $E = 210\\,000\\ \\mathrm{N/mm^2}$) wird als <strong>${prof.name}</strong> ausgeführt. Die Stützweite beträgt $l = ${f(L, 1)}\\ \\mathrm{m}$; die Querschnittswerte sind im Anhang angegeben.</p>
      <p>Einwirkungen:</p>
      <ul>
        <li>Eigengewicht des Profils aus spezifischem Gewicht $\\gamma = 78{,}5\\ \\mathrm{kN/m^3}$ und Querschnittsfläche $A$,</li>
        <li>zusätzliche ständige Streckenlast $g_{k2} = ${f(g2, 1)}\\ \\mathrm{kN/m}$,</li>
        <li>veränderliche Streckenlast $q_k = ${f(q, 1)}\\ \\mathrm{kN/m}$,</li>
        <li>veränderliche Einzellast $F_k = ${f(Fk, 0)}\\ \\mathrm{kN}$ in Feldmitte.</li>
      </ul>
      <p>Es gelten $\\gamma_G = 1{,}35$, $\\gamma_Q = 1{,}50$ und die Sicherheitszahl $\\nu = ${f(nu, 1)}$ gegen Fließen. Für die Durchbiegung ist der Grenzwert $l/250$ einzuhalten.</p>
      <p><strong>Anhang: I-Profile IPE 80 – IPE 600 (Querschnittswerte um die starke Achse $y$):</strong></p>
      <table>
        <thead><tr><th class="mid">Profil</th><th class="mid">$A$ [cm²]</th><th class="mid">$I_y$ [cm⁴]</th><th class="mid">$W_y$ [cm³]</th></tr></thead>
        <tbody>${profRows}</tbody>
      </table>
      <p>a) Rechnen Sie das spezifische Gewicht in eine Streckenlast um und ermitteln Sie die Bemessungsstreckenlast $e_d$ sowie die Bemessungseinzellast $F_d$.<br>
      b) Berechnen Sie die Auflagerkräfte $A=B$, die maximale Querkraft $Q_{\\max}$ und das maximale Biegemoment $M_{\\max}$. Beschreiben Sie den Verlauf von Querkraft- und Momentenlinie.<br>
      c) Ermitteln Sie die zulässige Biegespannung $\\sigma_{\\mathrm{b,zul}}$ und die maximale Biegespannung $\\sigma_b$; prüfen Sie den Querschnitt.<br>
      d) Berechnen Sie die Durchbiegung in Feldmitte unter den charakteristischen Lasten (ohne Teilsicherheiten) und prüfen Sie $f \\le l/250$.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Bei der <strong>Bunkerrenovierung</strong> wird ein Einfeldträger als Deckenunterzug aus Stahl (Baustahl S235JR, $R_e = 235\\ \\mathrm{N/mm^2}$, $E = 210\\,000\\ \\mathrm{N/mm^2}$) als <strong>${prof.name}</strong> ausgeführt. Die Stützweite beträgt $l = ${f(L, 1)}\\ \\mathrm{m}$; die Querschnittswerte sind im Anhang angegeben.</p>`);
    const loesung = `
      <h4>a) Lasten</h4>
      <p class="schritt">Eigengewicht je Laufmeter aus spezifischem Gewicht und Querschnittsfläche ($1\\ \\mathrm{cm^2}=10^{-4}\\ \\mathrm{m^2}$):</p>
      ${d(`g_{k1}=\\gamma\\cdot A=78{,}5\\cdot ${f(prof.A, 1)}\\cdot10^{-4}\\approx ${f(g1, 3)}\\ \\mathrm{kN/m}`)}
      ${d(`e_d=1{,}35\\cdot(g_{k1}+g_{k2})+1{,}50\\cdot q_k
        =1{,}35\\cdot(${f(g1, 3)}+${f(g2, 1)})+1{,}50\\cdot ${f(q, 1)}\\approx ${f(ed, 2)}\\ \\mathrm{kN/m}`)}
      ${d(`F_d=1{,}50\\cdot F_k=1{,}50\\cdot ${f(Fk, 0)}=${f(Fd, 1)}\\ \\mathrm{kN}`)}
      <h4>b) Auflagerkräfte und Schnittgrößen</h4>
      <p class="schritt">Wegen der symmetrischen Belastung (Einzellast in Feldmitte) sind beide Auflagerkräfte gleich groß:</p>
      ${d(`A=B=\\frac{e_d\\cdot l}{2}+\\frac{F_d}{2}
        =\\frac{${f(ed, 2)}\\cdot ${f(L, 1)}}{2}+\\frac{${f(Fd, 1)}}{2}\\approx ${f(A, 2)}\\ \\mathrm{kN}`)}
      <p class="schritt">Maximale Querkraft (am Auflager) und maximales Biegemoment (in Feldmitte) durch Überlagerung von Strecken- und Einzellast:</p>
      ${d(`Q_{\\max}=A=${f(Qmax, 2)}\\ \\mathrm{kN}`)}
      ${d(`M_{\\max}=\\frac{e_d\\cdot l^2}{8}+\\frac{F_d\\cdot l}{4}
        =\\frac{${f(ed, 2)}\\cdot ${f(L, 1)}^2}{8}+\\frac{${f(Fd, 1)}\\cdot ${f(L, 1)}}{4}\\approx ${f(Mmax, 2)}\\ \\mathrm{kNm}`)}
      <p class="schritt">Die Querkraftlinie beginnt links mit $+${f(Qmax, 2)}\\ \\mathrm{kN}$, fällt linear um $e_d\\cdot l/2$ bis auf $+${f(Fd / 2, 2)}\\ \\mathrm{kN}$ vor der Einzellast, springt dort um $F_d$ auf $-${f(Fd / 2, 2)}\\ \\mathrm{kN}$ und verläuft dann linear bis $-${f(Qmax, 2)}\\ \\mathrm{kN}$ am rechten Auflager. Die Momentenlinie ist abschnittsweise eine nach unten geöffnete Parabel mit Knick in Feldmitte; dort liegt der Größtwert $M_{\\max}$.</p>
      <h4>c) Biegespannung</h4>
      ${d(`\\sigma_{\\mathrm{b,zul}}=\\frac{R_e}{\\nu}=\\frac{235}{${f(nu, 1)}}\\approx ${f(sigZul, 1)}\\ \\mathrm{N/mm^2}`)}
      ${d(`\\sigma_b=\\frac{M_{\\max}\\cdot 1000}{W_y}
        =\\frac{${f(Mmax, 2)}\\cdot 1000}{${prof.W}}\\approx ${f(sig, 1)}\\ \\mathrm{N/mm^2}`)}
      <p class="schritt">${sigOk
        ? `Wegen $\\sigma_b = ${f(sig, 1)}\\ \\mathrm{N/mm^2} \\le \\sigma_{\\mathrm{b,zul}} = ${f(sigZul, 1)}\\ \\mathrm{N/mm^2}$ ist der Querschnitt im Biegenachweis <strong>ausreichend</strong>.`
        : `Wegen $\\sigma_b = ${f(sig, 1)}\\ \\mathrm{N/mm^2} &gt; \\sigma_{\\mathrm{b,zul}} = ${f(sigZul, 1)}\\ \\mathrm{N/mm^2}$ ist der Querschnitt im Biegenachweis <strong>nicht ausreichend</strong>; es ist ein größeres Profil zu wählen.`}</p>
      <h4>d) Durchbiegung in Feldmitte</h4>
      <p class="schritt">Für den Gebrauchstauglichkeitsnachweis werden die charakteristischen Lasten ohne Teilsicherheitsbeiwerte angesetzt. Mit $E=210\\,000\\ \\mathrm{N/mm^2}$, $I_y=${prof.I}\\ \\mathrm{cm^4}=${prof.I}\\cdot10^4\\ \\mathrm{mm^4}$, $l=${f(Lmm, 0)}\\ \\mathrm{mm}$ und $q_k^{\\mathrm{char}} = g_{k1}+g_{k2}+q_k = ${f(qChar, 2)}\\ \\mathrm{kN/m} = ${f(qChar, 2)}\\ \\mathrm{N/mm}$:</p>
      ${d(`f_q=\\frac{5\\cdot q_k^{\\mathrm{char}}\\cdot l^4}{384\\cdot E\\cdot I_y}
        =\\frac{5\\cdot ${f(qChar, 2)}\\cdot ${f(Lmm, 0)}^4}{384\\cdot 210000\\cdot ${prof.I}\\cdot10^4}\\approx ${f(fQ, 2)}\\ \\mathrm{mm}`)}
      ${d(`f_F=\\frac{F_k\\cdot l^3}{48\\cdot E\\cdot I_y}
        =\\frac{${f(Fk * 1000, 0)}\\cdot ${f(Lmm, 0)}^3}{48\\cdot 210000\\cdot ${prof.I}\\cdot10^4}\\approx ${f(fF, 2)}\\ \\mathrm{mm}`)}
      ${d(`f=f_q+f_F\\approx ${f(fQ, 2)}+${f(fF, 2)}=${f(fGes, 2)}\\ \\mathrm{mm}
        \\qquad f_{\\mathrm{zul}}=\\frac{l}{250}=\\frac{${f(Lmm, 0)}}{250}=${f(fZul, 1)}\\ \\mathrm{mm}`)}
      <p class="schritt">${fOk
        ? `Wegen $f = ${f(fGes, 2)}\\ \\mathrm{mm} \\le f_{\\mathrm{zul}} = ${f(fZul, 1)}\\ \\mathrm{mm}$ ist auch der Durchbiegungsnachweis <strong>eingehalten</strong>.`
        : `Wegen $f = ${f(fGes, 2)}\\ \\mathrm{mm} &gt; f_{\\mathrm{zul}} = ${f(fZul, 1)}\\ \\mathrm{mm}$ ist der Durchbiegungsnachweis <strong>nicht eingehalten</strong>; das Profil muss größer gewählt oder die Last reduziert werden.`}</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     12.2 Torsion einer Vollwelle
     ========================================================= */
  function genTorsion() {
    const mats = [
      { name: "S235JR", tg: 140 },
      { name: "E295", tg: 180 },
      { name: "C45", tg: 220 },
    ];
    const mat = pick(mats);
    const nu = pick([1.5, 1.8, 2.0]);
    const Mt = pick([80, 100, 120, 150, 180, 220, 260, 300, 350, 400]);
    const dW = pick([25, 30, 35, 40, 45, 50, 55, 60]);
    const tzul = mat.tg / nu;
    const Wp = (Math.PI * Math.pow(dW, 3)) / 16;
    const tau = (Mt * 1000) / Wp;
    const ok = tau <= tzul + 1e-9;
    const dReq = Math.cbrt((16 * Mt * 1000) / (Math.PI * tzul));
    const dNorm = Math.ceil(dReq / 5) * 5;
    const matRows = mats.map((m) => `<tr><td class="mid">${m.name}</td><td class="mid">${m.tg}</td></tr>`).join("");

    const aufgabe = `
      <p>Eine Vollwelle aus ${mat.name} (Grenzspannung $\\tau_{\\mathrm{grenz}} = ${mat.tg}\\ \\mathrm{N/mm^2}$) hat den Durchmesser $d = ${f(dW, 0)}\\ \\mathrm{mm}$ und übertragt das Torsionsmoment $M_t = ${f(Mt, 0)}\\ \\mathrm{Nm}$. Die Sicherheitszahl gegen Fließen beträgt $\\nu = ${f(nu, 1)}$.</p>
      <p><strong>Anhang (Grenzspannungen für Torsion):</strong></p>
      <table><thead><tr><th class="mid">Werkstoff</th><th class="mid">$\\tau_{\\mathrm{grenz}}$ [N/mm²]</th></tr></thead><tbody>${matRows}</tbody></table>
      <p>a) Berechnen Sie die zulässige Torsionsspannung $\\tau_{\\mathrm{zul}}$.<br>
      b) Ermitteln Sie das polare Widerstandsmoment $W_p$ der Vollwelle.<br>
      c) Berechnen Sie die vorhandene Torsionsspannung $\\tau_t$ und prüfen Sie, ob die Welle ausreicht.<br>
      d) Bestimmen Sie den erforderlichen Mindestdurchmesser und wählen Sie einen Normdurchmesser in 5-mm-Stufung.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>Die <strong>Antriebswelle einer Aufzugsanlage</strong> aus ${mat.name} (Grenzspannung $\\tau_{\\mathrm{grenz}} = ${mat.tg}\\ \\mathrm{N/mm^2}$) hat den Durchmesser $d = ${f(dW, 0)}\\ \\mathrm{mm}$ und überträgt das Torsionsmoment $M_t = ${f(Mt, 0)}\\ \\mathrm{Nm}$. Die Sicherheitszahl gegen Fließen beträgt $\\nu = ${f(nu, 1)}$.</p>`);
    const loesung = `
      <h4>a) Zulässige Torsionsspannung</h4>
      ${d(`\\tau_{\\mathrm{zul}}=\\frac{\\tau_{\\mathrm{grenz}}}{\\nu}=\\frac{${mat.tg}}{${f(nu, 1)}}\\approx ${f(tzul, 1)}\\ \\mathrm{N/mm^2}`)}
      <h4>b) Polares Widerstandsmoment</h4>
      <p class="schritt">Für eine Vollwelle mit Kreisquerschnitt gilt:</p>
      ${d(`W_p=\\frac{\\pi\\cdot d^3}{16}=\\frac{\\pi\\cdot ${f(dW, 0)}^3}{16}\\approx ${f(Wp, 0)}\\ \\mathrm{mm^3}`)}
      <h4>c) Torsionsspannung und Nachweis</h4>
      <p class="schritt">Achtung Einheiten: $M_t = ${f(Mt, 0)}\\ \\mathrm{Nm} = ${f(Mt * 1000, 0)}\\ \\mathrm{Nmm}$:</p>
      ${d(`\\tau_t=\\frac{M_t}{W_p}=\\frac{${f(Mt * 1000, 0)}}{${f(Wp, 0)}}\\approx ${f(tau, 1)}\\ \\mathrm{N/mm^2}`)}
      <p class="schritt">${ok
        ? `Wegen $\\tau_t = ${f(tau, 1)}\\ \\mathrm{N/mm^2} \\le \\tau_{\\mathrm{zul}} = ${f(tzul, 1)}\\ \\mathrm{N/mm^2}$ ist die Welle mit $d = ${f(dW, 0)}\\ \\mathrm{mm}$ <strong>ausreichend</strong>.`
        : `Wegen $\\tau_t = ${f(tau, 1)}\\ \\mathrm{N/mm^2} &gt; \\tau_{\\mathrm{zul}} = ${f(tzul, 1)}\\ \\mathrm{N/mm^2}$ ist die Welle mit $d = ${f(dW, 0)}\\ \\mathrm{mm}$ <strong>nicht ausreichend</strong>.`}</p>
      <h4>d) Erforderlicher Durchmesser</h4>
      <p class="schritt">Aus $\\tau_t=M_t/W_p\\le\\tau_{\\mathrm{zul}}$ folgt mit $W_p=\\pi d^3/16$:</p>
      ${d(`d_{\\mathrm{erf}}\\ge\\sqrt[3]{\\frac{16\\cdot M_t}{\\pi\\cdot\\tau_{\\mathrm{zul}}}}
        =\\sqrt[3]{\\frac{16\\cdot ${f(Mt * 1000, 0)}}{\\pi\\cdot ${f(tzul, 1)}}}\\approx ${f(dReq, 1)}\\ \\mathrm{mm}`)}
      <p class="schritt">Nächstgrößerer Normdurchmesser in 5-mm-Stufung: $d = ${f(dNorm, 0)}\\ \\mathrm{mm}$. ${ok && dW >= dNorm ? `Die vorhandene Welle erfüllt den Nachweis bereits.` : `Mit diesem Durchmesser ist der Torsionsnachweis sicher erfüllt.`}</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     13.1 Wälzlager: Los-/Festlager und Baureihenauswahl
     ========================================================= */
  function genLagerauswahl() {
    const faelle = [
      {
        text: "Antriebswelle eines Förderbands: überwiegend radiale Belastung, geringe Drehzahl, kleine Baugröße und kostengünstige Ausführung gefordert; eine nennenswerte Axialkraft tritt nicht auf.",
        reihe: "6", art: "Rillenkugellager",
        grund: "Rillenkugellager nehmen überwiegend Radialkräfte und kleine Axialkräfte auf, sind kostengünstig, laufen leichtgängig und eignen sich für niedrige bis hohe Drehzahlen.",
      },
      {
        text: "Schrägverzahntes Stirnradgetriebe: hohe radiale und axiale Kräfte bei mittlerer Drehzahl; die Lagerung soll steif sein und die Axialkräfte sicher aufnehmen.",
        reihe: "7", art: "Schrägkugellager",
        grund: "Schrägkugellager übertragen aufgrund der schrägen Laufbahn sowohl radiale als auch axiale Kräfte; sie werden häufig paarweise (z. B. in X- oder O-Anordnung) eingebaut.",
      },
      {
        text: "Laufradwelle eines Krans: sehr hohe, stoßartige radiale Belastung; durch Wellendurchbiegung sind Fluchtungsfehler zwischen den Lagerstellen möglich.",
        reihe: "2", art: "Pendelrollenlager",
        grund: "Pendelrollenlager haben eine sehr hohe radiale Tragfähigkeit und sind selbstausrichtend; sie gleichen Fluchtungsfehler und Wellendurchbiegung aus.",
      },
      {
        text: "Vertikale Spindel einer Presse: überwiegend axiale Belastung, nur geringe radiale Führung; die Axialkraft soll direkt in das Gehäuse eingeleitet werden.",
        reihe: "5", art: "Axial-Rillenkugellager",
        grund: "Axial-Rillenkugellager nehmen ausschließlich Axialkräfte auf und eignen sich für Druck- und Spindellagerungen; radiale Kräfte müssen von einer separaten Führung aufgenommen werden.",
      },
    ];
    const fCase = pick(faelle);
    const auswahl = `Für die geschilderte Belastung ist aus den Baureihen 1, 2, 5, 6, 7, 8 und N die <strong>Baureihe ${fCase.reihe} (${fCase.art})</strong> am besten geeignet: ${fCase.grund}`;
    const aufgabe = `
      <p>Eine Welle ist mit zwei Wälzlagern gelagert. Lager A soll die Axialkraft aufnehmen und die Welle axial festlegen; Lager B soll nur Radialkräfte aufnehmen und eine Längenänderung der Welle durch Wärmedehnung ermöglichen.</p>
      <p>Für die Welle gilt folgende Anforderung:</p>
      <p><em>${fCase.text}</em></p>
      <p><strong>Anhang: Baureihen von Wälzlagern (DIN 623):</strong></p>
      <table>
        <thead><tr><th class="mid">Baureihe</th><th>Bauart</th><th>Typische Eignung</th></tr></thead>
        <tbody>
          <tr><td class="mid">1</td><td>Pendelkugellager</td><td>radiale und kleine axiale Belastung, selbstausrichtend</td></tr>
          <tr><td class="mid">2</td><td>Pendelrollenlager</td><td>sehr hohe radiale Belastung, selbstausrichtend</td></tr>
          <tr><td class="mid">5</td><td>Axial-Rillenkugellager</td><td>ausschließlich axiale Belastung</td></tr>
          <tr><td class="mid">6</td><td>Rillenkugellager</td><td>radiale und kleine axiale Belastung, hohe Drehzahlen</td></tr>
          <tr><td class="mid">7</td><td>Schrägkugellager</td><td>radiale und axiale Belastung, oft paarweise</td></tr>
          <tr><td class="mid">8</td><td>Axial-Zylinderrollenlager</td><td>hohe axiale Belastung, steif, nicht radial belastbar</td></tr>
          <tr><td class="mid">N</td><td>Zylinderrollenlager</td><td>sehr hohe radiale Belastung, nicht axial belastbar (Loslager)</td></tr>
        </tbody>
      </table>
      <p>a) Wählen Sie aus den Baureihen 1, 2, 5, 6, 7, 8 und N eine geeignete Bauart aus und begründen Sie Ihre Wahl.<br>
      b) Erläutern Sie die Aufgaben von Loslager und Festlager und ordnen Sie die Lager A und B zu.<br>
      c) Vergleichen Sie Kugel- und Rollenlager hinsichtlich Wälzkörperkontakt, Tragfähigkeit und Drehzahleignung.</p>`;

    const aufgabeSach = mitSachbezug(aufgabe, `<p>In der Konstruktionsabteilung eines <strong>Aufzugs- und Fördertechnikherstellers</strong> ist eine Welle mit zwei Wälzlagern gelagert. Lager A soll die Axialkraft aufnehmen und die Welle axial festlegen; Lager B soll nur Radialkräfte aufnehmen und eine Längenänderung der Welle durch Wärmedehnung ermöglichen.</p>`);
    const loesung = `
      <h4>a) Auswahl der Baureihe</h4>
      <p class="schritt">${auswahl}</p>
      <h4>b) Loslager und Festlager</h4>
      <p class="schritt">Das <strong>Festlager</strong> (Lager A) stützt die Welle radial und axial; es fixiert die Welle in axialer Richtung. Das <strong>Loslager</strong> (Lager B) stützt nur radial und lässt eine axiale Verschiebung zu, damit sich die Welle bei Erwärmung ohne Zwängung ausdehnen kann. Lager A ist also das Festlager, Lager B das Loslager. Typisch für Loslager sind z. B. Zylinderrollenlager Form N oder Rillenkugellager mit axialem Spiel in der Gehäusebohrung.</p>
      <h4>c) Kugel- und Rollenlager</h4>
      <p class="schritt"><strong>Kugellager</strong> haben Punktkontakt zwischen Kugeln und Laufbahnen; daraus ergeben sich geringe Reibung, hohe Drehzahlgrenzen, aber eine begrenztere Tragfähigkeit. <strong>Rollenlager</strong> haben Linienkontakt mit größerer tragender Fläche; sie übertragen höhere radiale (bzw. bei Kegel- und Schrägrollenlagern auch axiale) Lasten, sind aber für sehr hohe Drehzahlen weniger geeignet. Bei stoßartiger Belastung oder Fluchtungsfehlern sind Pendelrollenlager (Baureihe 2) wegen ihrer Selbstausrichtung vorteilhaft.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  /* =========================================================
     13.1 Feuchteschutz: Schadensanalyse
     ========================================================= */
  function genSchadensanalyse() {
    const faelle = [
      {
        text: "In einer im Winter beheizten Wohnung treten an der Innenecke einer außenliegenden Wand Schimmelflecken und feuchte Stellen auf. Die Wand wurde vor wenigen Jahren mit einer Innendämmung versehen; die Innenecke ist nicht gedämmt und die Raumluft wird nur selten gelüftet.",
        ursache: "Wärmebrücke in der ungedämmten Innenecke in Verbindung mit erhöhter Raumluftfeuchte und zu geringem Luftwechsel.",
        prozess: "An der kalten Wandoberfläche sinkt die Oberflächentemperatur unter die Taupunkttemperatur der Raumluft. Wasserdampf kondensiert dort zu Tauwasser; Feuchtigkeit und organische Stäube begünstigen Schimmelwachstum.",
        massnahmen: "Ungedämmte Ecke und Laibungen kraftschlüssig mitdämmen, Wärmebrücke minimieren, ausreichend heizen und regelmäßig stoßlüften; bei Innendämmung zusätzlich eine diffusionsdichte Dampfbremse auf der warmen Seite vorsehen. Schimmel fachgerecht entfernen.",
      },
      {
        text: "Im Erdgeschoss eines alten Hauses sind die unteren Bereiche der Außenwände feucht; der Putz blättert ab, es zeigen sich Salzausblühungen. Eine horizontale Sperrschicht im Mauerwerk ist nicht vorhanden, und der Sockel ist nur wenige Zentimeter über dem Gelände angeordnet.",
        ursache: "Aufsteigende Feuchtigkeit (Kapillarwasser) aus dem Erdreich sowie Spritzwasser/Streetenfeuchte am zu niedrigen Sockel.",
        prozess: "Wasser steigt kapillar im Mauerwerk nach oben, verdunstet an der Wandoberfläche und transportiert Salze mit sich. Die Salze kristallisieren im Putz aus, der Putz wird gesprengt und die Wärmedämmwirkung sinkt.",
        massnahmen: "Nachträgliche Horizontalsperre (z. B. Mauersägeverfahren oder Injektion) einbauen, Sockelbereich abdichten und mit geeignetem Sockelputz versehen, Gelände absenken bzw. Entwässerung/Drainage herstellen.",
      },
      {
        text: "An einer Außenwand mit Innendämmung wurden nach zwei Wintern feuchte Flecken und Schimmel an der Grenzfläche zwischen Dämmung und Wand beobachtet. Der Innenputz ist diffusionsoffen, eine Dampfbremse fehlt.",
        ursache: "Wasserdampfdiffusion von innen in die Innendämmung; an der kalten Grenzfläche zur Außenwand ist die Sättigung überschritten.",
        prozess: "Die warme Raumluft transportiert Wasserdampf durch die Dämmung. Weil die Temperatur zur kalten Außenwand hin stark abfällt, wird die Taupunkttemperatur unterschritten; es bildet sich Tauwasser im Inneren des Bauteils (Glaser-Fall), das im Sommer nicht vollständig verdunsten kann.",
        massnahmen: "Dampfbremse/Dampfsperre auf der warmen Innenseite der Dämmung anordnen und luftdicht verkleben; alternativ die Dämmung auf die Außenseite verlagern. Feuchtegeschädigte Dämmung austauschen und für ausreichende Lüftung sorgen.",
      },
      {
        text: "Rund um eine Fensterlaibung zeigt sich im Winter Feuchtigkeit und Schimmelbildung; besonders betroffen ist der Übergang vom Fensterrahmen zur Laibung. Die Außenwand selbst ist außen gedämmt.",
        ursache: "Geometrische und stoffliche Wärmebrücke am Fensteranschluss; der Anschluss ist nicht ausreichend gedämmt und luftdicht ausgeführt.",
        prozess: "Die Wandinnentemperatur fällt am Übergang stark ab. Warme Innenluft kühlt an der kalten Oberfläche ab, Wasserdampf kondensiert, und erste Schimmelpilze siedeln sich an. Falsche Montage/Dichtheit kann zusätzlich Zugluft und Feuchteeintrag verursachen.",
        massnahmen: "Laibung, Fensterbankanschluss und Rahmenübergang mit Dämmung und sauberer Luftdichtheitsschicht ausbilden; Fenster fachgerecht einbauen und einstellen, regelmäßig lüften und heizen. Befallene Oberflächen reinigen und geeigneten Schimmelputz verwenden.",
      },
    ];
    const fCase = pick(faelle);
    const aufgabe = `
      <p><strong>Schadensfall:</strong> ${fCase.text}</p>
      <p>Analysieren Sie den Schadensfall:\n
      a) Nennen Sie die wahrscheinliche Ursache.<br>
      b) Erläutern Sie den Feuchte- bzw. Schadensmechanismus.<br>
      c) Schlagen Sie zwei geeignete Sanierungsmaßnahmen vor.</p>`;
    const aufgabeSach = mitSachbezug(aufgabe, `<p>Bei der <strong>Bunkerrenovierung</strong> und der angrenzenden Altbausanierung begutachtet ein Sachverständiger folgenden <strong>Schadensfall:</strong> ${fCase.text}</p>`);
    const loesung = `
      <h4>a) Ursache</h4>
      <p class="schritt">${fCase.ursache}</p>
      <h4>b) Schadensmechanismus</h4>
      <p class="schritt">${fCase.prozess}</p>
      <h4>c) Sanierungsmaßnahmen</h4>
      <p class="schritt">${fCase.massnahmen}</p>
      <p class="schritt">Allgemein gilt: Ursache beseitigen (Feuchteeintrag stoppen), Bauteil austrocknen lassen, beschädigte Schichten erneuern und durch eine Verbesserung der Dämmung, Abdichtung und Lüftung dafür sorgen, dass die Oberflächentemperaturen dauerhaft über der Taupunkttemperatur bleiben.</p>`;

    return { aufgabe, aufgabeSach, loesung };
  }

  const IW_TASKS = [
    { id: "iw-1", nr: "Aufgabe 1", teil: "IW", typ: "Projektaufgabe", thema: "Baustoff Beton", titel: "Stoffraumrechnung und Wasserzementwert", punkte: "20 Punkte", gen: withNumbering(genStoffraum, 1) },
    { id: "iw-2", nr: "Aufgabe 2", teil: "IW", typ: "Analyseaufgabe", thema: "Drehstrom", titel: "Stern- und Dreieckschaltung mit Phasenausfall", punkte: "25 Punkte", gen: withNumbering(genDrehstrom, 2) },
    { id: "iw-3", nr: "Aufgabe 3", teil: "IW", typ: "Fertigungsaufgabe", thema: "Drehen", titel: "Schnittdaten und Antriebsleistung beim Drehen", punkte: "25 Punkte", gen: withNumbering(genDrehen, 3) },
    { id: "iw-4", nr: "Aufgabe 4", teil: "IW", typ: "Analyseaufgabe", thema: "Drehstromasynchronmotor", titel: "Kenndaten eines Drehstromasynchronmotors", punkte: "20 Punkte", gen: withNumbering(genMotor, 4) },
    { id: "iw-5", nr: "Aufgabe 5", teil: "IW", typ: "Dimensionierungsaufgabe", thema: "Stahlbeton", titel: "Biegezugbewehrung nach dem kd-Verfahren", punkte: "30 Punkte", gen: withNumbering(genKd, 5) },
    { id: "iw-6", nr: "Aufgabe 6", teil: "IW", typ: "Dimensionierungsaufgabe", thema: "Zahnradgetriebe", titel: "Geradverzahntes Stirnradgetriebe", punkte: "25 Punkte", gen: withNumbering(genGetriebe, 6) },
    { id: "iw-7", nr: "Aufgabe 7", teil: "IW", typ: "Dimensionierungsaufgabe", thema: "Welle", titel: "Wellendurchmesser nach der GEH", punkte: "20 Punkte", gen: withNumbering(genWelle, 7) },
    { id: "iw-8", nr: "Aufgabe 8", teil: "IW", typ: "Analyseaufgabe", thema: "Wärmeschutz", titel: "R-Wert, U-Wert und Temperaturverlauf", punkte: "25 Punkte", gen: withNumbering(genWaermeschutz, 8) },
    { id: "iw-9", nr: "Aufgabe 9", teil: "IW", typ: "Dimensionierungsaufgabe", thema: "Passfeder", titel: "Passfeder nach DIN 6892 Methode C", punkte: "25 Punkte", gen: withNumbering(genPassfeder, 9) },
    { id: "iw-10", nr: "Aufgabe 10", teil: "IW", typ: "Dimensionierungsaufgabe", thema: "Wälzlager", titel: "Lebensdauer eines Rillenkugellagers", punkte: "20 Punkte", gen: withNumbering(genWaelzlager, 10) },
    { id: "iw-11", nr: "Aufgabe 11", teil: "IW", typ: "Analyseaufgabe", thema: "Statik", titel: "Einfeldträger: Querkraft, Moment, Biegung", punkte: "25 Punkte", gen: withNumbering(genStatik, 11) },
    { id: "iw-12", nr: "Aufgabe 12", teil: "IW", typ: "Analyseaufgabe", thema: "Beton", titel: "Siebversuch, Körnungsziffer und Größtkorn", punkte: "15 Punkte", gen: withNumbering(genSiebversuch, 12) },
    { id: "iw-13", nr: "Aufgabe 13", teil: "IW", typ: "Dimensionierungsaufgabe", thema: "Beton", titel: "Betonrezeptur mit Eigenfeuchte und Stoffraumrechnung", punkte: "35 Punkte", gen: withNumbering(genBetonRezeptur, 13) },
    { id: "iw-14", nr: "Aufgabe 14", teil: "IW", typ: "Analyseaufgabe", thema: "Feuchteschutz", titel: "Glaser-Verfahren: Tau- und Verdunstungswasser", punkte: "35 Punkte", gen: withNumbering(genGlaser, 14) },
    { id: "iw-15", nr: "Aufgabe 15", teil: "IW", typ: "Dimensionierungsaufgabe", thema: "Statik", titel: "Einfeldträger mit Strecken- und Einzellast", punkte: "30 Punkte", gen: withNumbering(genStatikLastmix, 15) },
    { id: "iw-16", nr: "Aufgabe 16", teil: "IW", typ: "Dimensionierungsaufgabe", thema: "Torsion", titel: "Vollwelle auf Torsion dimensionieren", punkte: "20 Punkte", gen: withNumbering(genTorsion, 16) },
    { id: "iw-17", nr: "Aufgabe 17", teil: "IW", typ: "Analyseaufgabe", thema: "Wälzlager", titel: "Los-/Festlager und Baureihenauswahl", punkte: "20 Punkte", gen: withNumbering(genLagerauswahl, 17) },
    { id: "iw-18", nr: "Aufgabe 18", teil: "IW", typ: "Analyseaufgabe", thema: "Feuchteschutz", titel: "Schadensanalyse an Außenwänden", punkte: "15 Punkte", gen: withNumbering(genSchadensanalyse, 18) },
  ];

  if (typeof module !== "undefined" && module.exports) module.exports = IW_TASKS;
  root.IW_TASKS = IW_TASKS;
})(typeof window !== "undefined" ? window : global);
