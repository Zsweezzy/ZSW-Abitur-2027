/* Interaktive Diagramme für Ingenieurwissenschaften (SVG + Regler, offline). */
(function () {
  "use strict";

  const nf = (x, d = 1) => (isFinite(x) ? x.toFixed(d).replace(".", ",") : "–");
  const nfU = (x, d = 1) => nf(x, d).replace("-", "−");
  /* Architekturmaß: Einheit weglassen, Nachkommastelle hochgestellt (1,5 cm -> 1⁵). */
  const supDigits = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const archNum = (v) => {
    const r = Math.round(v * 10) / 10;
    const s = nf(r, Math.abs(r - Math.round(r)) < 0.05 ? 0 : 1);
    const [a, b] = s.split(",");
    return b ? a + b.replace(/\d/g, (d) => supDigits[d]) : a;
  };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  /* Formelzeichen mit Unterstrich (z. B. U_Str, a_p) im SVG als echten Index setzen. */
  const fmtSvg = (s) => {
    const str = String(s);
    const re = /([A-Za-zΩθ])_([A-Za-z0-9]+(?:,[A-Za-z0-9]+)*)/g;
    let out = "", last = 0, m, reset = false;
    while ((m = re.exec(str))) {
      out += esc(str.slice(last, m.index)) + esc(m[1]);
      if (reset) { out += "</tspan>"; reset = false; }
      out += `<tspan dy="3" font-size="8.2">${esc(m[2])}</tspan><tspan dy="-3">`;
      reset = true;
      last = re.lastIndex;
    }
    out += esc(str.slice(last));
    if (reset) out += "</tspan>";
    return out;
  };
  const T = (x, y, s, cls = "dgm-text", anchor = "start", extra = "") =>
    `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}" ${extra}>${fmtSvg(s)}</text>`;
  const L = (x1, y1, x2, y2, cls = "dgm-ink", extra = "") =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" ${extra}/>`;
  const C = (cx, cy, r, cls = "dgm-ink", extra = "") =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" class="${cls}" ${extra}/>`;
  const R = (x, y, w, h, cls = "dgm-ink", extra = "") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}" ${extra}/>`;
  const P = (d, cls = "dgm-accent", extra = "") => `<path d="${d}" class="${cls}" ${extra}/>`;
  const arrow = (x1, y1, x2, y2, cls = "dgm-ink", head = "dgm-head-ink", size = 7) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const hx = x2 - Math.cos(a) * size, hy = y2 - Math.sin(a) * size;
    const px = -Math.sin(a) * size * 0.45, py = Math.cos(a) * size * 0.45;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>` +
      `<polygon points="${x2},${y2} ${hx + px},${hy + py} ${hx - px},${hy - py}" class="${head}"/>`;
  };
  const arcArrow = (cx, cy, rad, a1, a2, sweep, cls = "dgm-accent", head = "dgm-head-accent", size = 9) => {
    const r1 = (a1 * Math.PI) / 180, r2 = (a2 * Math.PI) / 180;
    const x1 = cx + Math.cos(r1) * rad, y1 = cy + Math.sin(r1) * rad;
    const x2 = cx + Math.cos(r2) * rad, y2 = cy + Math.sin(r2) * rad;
    const ta = r2 + (sweep ? Math.PI / 2 : -Math.PI / 2);
    const ux = Math.cos(ta), uy = Math.sin(ta);
    const bx = x2 - ux * size, by = y2 - uy * size;
    const px = -uy * size * 0.5, py = ux * size * 0.5;
    return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${rad.toFixed(1)} ${rad.toFixed(1)} 0 0 ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}" class="${cls}"/>` +
      `<polygon points="${x2.toFixed(1)},${y2.toFixed(1)} ${(bx + px).toFixed(1)},${(by + py).toFixed(1)} ${(bx - px).toFixed(1)},${(by - py).toFixed(1)}" class="${head}"/>`;
  };
  /* Formelzeichen: U_eff als echten Index, Spitze-Tal-Wert als û mit Gegen-Circumflex unten. */
  const USYM = "û\u032D";
  const SSUB = (base, sub, tail = "") =>
    `${esc(base)}<tspan dy="3" font-size="8.2">${esc(sub)}</tspan><tspan dy="-3">${esc(tail)}</tspan>`;
  const TR = (x, y, raw, cls = "dgm-text", anchor = "start", extra = "") =>
    `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}" ${extra}>${raw}</text>`;
  const fmtHtml = (s) => esc(s)
    .replace(/U_SS/g, USYM)
    .replace(/([A-Za-zΩθ])_([A-Za-z0-9]+(?:,[A-Za-z0-9]+)*)/g, "$1<sub>$2</sub>");
  const plainFormel = (s) => String(s).replace(/_/g, " ");
  /* Lastart und Beschriftung aus dem vorzeichenbehafteten Phasenwinkel. */
  const loadInfo = (phiDeg) =>
    phiDeg > 0
      ? { kind: "coil", name: "Spule (induktiv)", hint: "I eilt nach" }
      : phiDeg < 0
        ? { kind: "cap", name: "Kondensator (kapazitiv)", hint: "I eilt vor" }
        : { kind: "res", name: "Widerstand (ohmsch)", hint: "U und I in Phase" };
  const phiText = (p) =>
    p > 0
      ? "Phasenverschiebung φ (I eilt nach, induktiv)"
      : p < 0
        ? "Phasenverschiebung φ (I eilt vor, kapazitiv)"
        : "Phasenverschiebung φ (in Phase, ohmsch)";
  const syncPhiLabel = (fig, phi) => {
    const inp = fig.querySelector('[data-in="phi"]');
    if (!inp) return;
    const lab = inp.closest("label") && inp.closest("label").querySelector(".dgm-ctrl-label");
    const txt = phiText(Math.round(Number(phi) || 0));
    if (lab) lab.textContent = txt;
    inp.setAttribute("aria-label", txt);
  };
  /* Bauteile für das Ersatzschaltbild. */
  const coilV = (x, y1, y2) => {
    const n = 3, h = (y2 - y1) / n;
    let d = `M${x} ${y1}`;
    for (let i = 0; i < n; i++) d += ` a8 ${(h / 2).toFixed(1)} 0 0 1 0 ${h.toFixed(1)}`;
    return P(d, "dgm-load-sym");
  };
  const coilH = (x1, x2, y) => {
    const n = 3, w = (x2 - x1) / n;
    let d = `M${x1} ${y}`;
    for (let i = 0; i < n; i++) d += ` a${(w / 2).toFixed(1)} 8 0 0 1 ${w.toFixed(1)} 0`;
    return P(d, "dgm-load-sym");
  };
  const capH = (x1, x2, y) => {
    const mid = (x1 + x2) / 2, gap = 6;
    return L(x1, y, mid - gap, y, "dgm-load-sym") +
      L(mid - gap, y - 11, mid - gap, y + 11, "dgm-load-sym") +
      L(mid + gap, y - 11, mid + gap, y + 11, "dgm-load-sym") +
      L(mid + gap, y, x2, y, "dgm-load-sym");
  };
  /* Gestapelter Bruch im SVG (z. B. U über √3). */
  const svgFrac = (cx, cy, num, den, cls = "dgm-small") =>
    T(cx, cy - 4, num, cls, "middle") +
    L(cx - 11, cy, cx + 11, cy, "dgm-wire") +
    T(cx, cy + 11, den, cls, "middle");
  /* Analoges Voltmeter: Zeiger folgt der normierten Augenspannung (-1 … +1). */
  const voltmeter = (cx, cy, r, uNorm) => {
    const v = Math.max(-1, Math.min(1, uNorm));
    const px = cx, py = cy + r * 0.34;
    const arcR = r * 0.62;
    const a1 = (-150 * Math.PI) / 180, a2 = (-30 * Math.PI) / 180;
    const ax1 = px + Math.cos(a1) * arcR, ay1 = py + Math.sin(a1) * arcR;
    const ax2 = px + Math.cos(a2) * arcR, ay2 = py + Math.sin(a2) * arcR;
    const na = ((-90 + 58 * v) * Math.PI) / 180;
    const nx = px + Math.cos(na) * arcR * 0.95, ny = py + Math.sin(na) * arcR * 0.95;
    let s = C(cx, cy, r, "dgm-meter");
    s += `<path d="M${ax1.toFixed(1)} ${ay1.toFixed(1)} A${arcR.toFixed(1)} ${arcR.toFixed(1)} 0 0 1 ${ax2.toFixed(1)} ${ay2.toFixed(1)}" class="dgm-meter-scale"/>`;
    [-150, -90, -30].forEach((deg) => {
      const a = (deg * Math.PI) / 180;
      s += L((px + Math.cos(a) * arcR * 0.82).toFixed(1), (py + Math.sin(a) * arcR * 0.82).toFixed(1),
        (px + Math.cos(a) * arcR * 0.98).toFixed(1), (py + Math.sin(a) * arcR * 0.98).toFixed(1), "dgm-meter-tick");
    });
    s += L(px.toFixed(1), py.toFixed(1), nx.toFixed(1), ny.toFixed(1), "dgm-meter-needle");
    s += C(px, py, Math.max(1.6, r * 0.07), "dgm-node");
    s += T(cx, cy + r * 0.74, "V", "dgm-meter-v", "middle");
    return s;
  };
  /* Generator-Symbol: Statorwicklung(en) und rotierender zweipoliger Läufer. */
  const generator = (cx, cy, r, angle, three, showLabels = true) => {
    const deg = (angle * 180) / Math.PI;
    const rr = r - 6;
    let s = C(cx, cy, r, "dgm-gen-ring");
    const coil = (a, span, cls) => {
      const a1 = ((a - span) * Math.PI) / 180, a2 = ((a + span) * Math.PI) / 180;
      const x1 = cx + Math.cos(a1) * rr, y1 = cy + Math.sin(a1) * rr;
      const x2 = cx + Math.cos(a2) * rr, y2 = cy + Math.sin(a2) * rr;
      return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${rr} ${rr} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" class="dgm-gen-coil ${cls}"/>`;
    };
    if (three) {
      s += coil(-90, 25, "dgm-gen-c1") + coil(30, 25, "dgm-gen-c2") + coil(150, 25, "dgm-gen-c3");
      if (showLabels) [[-90, "L1"], [30, "L2"], [150, "L3"]].forEach(([a, lab]) => {
        const rad = (a * Math.PI) / 180;
        s += T(cx + Math.cos(rad) * (r + 12), cy + Math.sin(rad) * (r + 12) + 3, lab, "dgm-tiny", "middle");
      });
    } else {
      s += coil(-90, 32, "dgm-gen-c1") + coil(90, 32, "dgm-gen-c1");
    }
    const rl = r * 0.52, rh = r * 0.19;
    s += `<g class="dgm-gen-rotor" transform="translate(${cx} ${cy}) rotate(${(-deg).toFixed(1)})">` +
      `<path d="M0 ${-rh} H${(-rl * 0.62).toFixed(1)} A${rh.toFixed(1)} ${rh.toFixed(1)} 0 0 0 ${(-rl * 0.62).toFixed(1)} ${rh} H0 Z" class="dgm-gen-s"/>` +
      `<path d="M0 ${-rh} H${(rl * 0.62).toFixed(1)} A${rh.toFixed(1)} ${rh.toFixed(1)} 0 0 1 ${(rl * 0.62).toFixed(1)} ${rh} H0 Z" class="dgm-gen-n"/>` +
      T(-rl * 0.55, 2.5, "S", "dgm-gen-ns", "middle") +
      T(rl * 0.55, 2.5, "N", "dgm-gen-ns", "middle") +
      `</g>`;
    s += C(cx, cy, 2.4, "dgm-node");
    return s;
  };
  /* Architektur-Maßkette: dünne Maßlinie, 45°-Schrägstriche, Zahl darüber. */
  const dimH = (x1, x2, y, label, opt = {}) => {
    if (x1 > x2) [x1, x2] = [x2, x1];
    const cls = opt.cls || "dgm-dim";
    const tick = opt.tick || 4;
    let s = L(x1, y, x2, y, cls);
    [x1, x2].forEach((x) => {
      s += L(x - tick, y + tick, x + tick, y - tick, cls);
      if (opt.ext) s += L(x, y - opt.ext, x, y + 2, cls);
    });
    if (label) s += T((x1 + x2) / 2 + (opt.dx || 0), opt.below ? y + 11 : y - 4, label, "dgm-dim-text", "middle");
    return s;
  };
  const dimChain = (xs, labels, y, opt = {}) => {
    const cls = opt.cls || "dgm-dim";
    const tick = opt.tick || 3.5;
    let s = L(xs[0], y, xs[xs.length - 1], y, cls);
    xs.forEach((x) => {
      s += L(x - tick, y + tick, x + tick, y - tick, cls);
      if (opt.ext) s += L(x, y - opt.ext, x, y + 2, cls);
    });
    labels.forEach((lab, i) => {
      if (!lab) return;
      const mid = (xs[i] + xs[i + 1]) / 2;
      s += T(mid, y - 4, lab, "dgm-dim-text", "middle");
    });
    return s;
  };
  const dimV = (x, y1, y2, label, opt = {}) => {
    if (y1 > y2) [y1, y2] = [y2, y1];
    const cls = opt.cls || "dgm-dim";
    const tick = opt.tick || 4;
    let s = L(x, y1, x, y2, cls);
    [y1, y2].forEach((y) => {
      s += L(x - tick, y + tick, x + tick, y - tick, cls);
      if (opt.ext) s += L(x - opt.ext, y, x + 2, y, cls);
    });
    if (label) {
      const my = (y1 + y2) / 2;
      const side = opt.side === "left" ? -1 : 1;
      const lx = x + side * (opt.offset || 11);
      s += T(lx, my, label, "dgm-dim-text", "middle", `transform="rotate(-90 ${lx} ${my})"`);
    }
    return s;
  };
  const svg = (w, h, body, label) =>
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
  const defs = (id, kind) => {
    if (kind === "hatch") {
      return `<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="dgm-hatch-line"/></pattern></defs>`;
    }
    return `<defs><pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#f3efe6"/><circle cx="2" cy="3" r=".8" class="dgm-dot"/><circle cx="7" cy="8" r=".8" class="dgm-dot"/></pattern></defs>`;
  };
  const psat = (t) => {
    if (Math.abs(t - 20) < 1e-9) return 2337;
    if (Math.abs(t + 5) < 1e-9) return 401;
    return Math.round(t >= 0
      ? 611.21 * Math.exp((17.502 * t) / (240.97 + t))
      : 611.15 * Math.exp((22.46 * t) / (272.62 + t)));
  };

  /* Wandmaterialien, Muster und Wandaufbauten (Wärmeschutz + Glaser) */
  const WALL_MATS = {
    putz: { name: "Kalkputz", short: "Putz", lam: 0.87, mu: 10, pat: "dots" },
    gips: { name: "Gipsputz", short: "Gips", lam: 0.70, mu: 10, pat: "dots" },
    aussenputz: { name: "Außenputz", short: "AP", lam: 1.0, mu: 35, pat: "dots" },
    gipsplatte: { name: "Gipsplatte", short: "Gips", lam: 0.25, mu: 10, pat: "dots" },
    ks: { name: "Kalksandstein", short: "KS", lam: 1.10, mu: 15, pat: "diag" },
    ziegel: { name: "Ziegel", short: "Zi", lam: 0.50, mu: 10, pat: "diag" },
    beton: { name: "Beton", short: "Beton", lam: 2.0, mu: 130, pat: "diag" },
    eps: { name: "EPS (WDVS)", short: "EPS", lam: 0.035, mu: 30, pat: "alt" },
    ps: { name: "PS-Dämmung", short: "PS", lam: 0.035, mu: 30, pat: "alt" },
    mw: { name: "Mineralwolle", short: "MW", lam: 0.040, mu: 1, pat: "alt" },
    holzfaser: { name: "Holzfaser", short: "HF", lam: 0.040, mu: 5, pat: "alt" },
    holz: { name: "Vollholz", short: "Holz", lam: 0.13, mu: 5, pat: "diag" },
  };
  const MAT_OPTIONS = Object.entries(WALL_MATS).map(([k, m]) => [k, m.name]);
  /* Vier Grundmuster: durchgehend diagonal, alternierend diagonal, wilde Punkte, komplett gestrichelt. */
  const WALL_PATTERNS = {
    diag: (id) => `<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#efe8da"/><line x1="0" y1="0" x2="0" y2="7" class="dgm-hatch-line"/></pattern>`,
    alt: (id, w = 13, h = 52, x = 0, y = 0, turn = false) => {
      const f = (n) => Number(n.toFixed(2));
      if (turn) {
        // um 90° gedreht: Bögen links/rechts an den Schichtgrenzen
        const rT = w * 0.15, xR = w - rT, rB = w * 0.154, m = h / 2;
        return `<pattern id="${id}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" patternUnits="userSpaceOnUse"><rect width="${f(w)}" height="${f(h)}" fill="#f0eadc"/><path d="M${f(xR)} 0 A${f(rT)} ${f(m)} 0 0 1 ${f(xR)} ${f(h)} M${f(rB)} ${f(-m)} A${f(rB)} ${f(m)} 0 0 0 ${f(rB)} ${f(m)} M${f(rB)} ${f(m)} A${f(rB)} ${f(m)} 0 0 0 ${f(rB)} ${f(3 * m)} M${f(xR)} 0 L${f(rB)} ${f(m)} M${f(xR)} 0 L${f(rB)} ${f(-m)} M${f(xR)} ${f(h)} L${f(rB)} ${f(m)} M${f(xR)} ${f(h)} L${f(rB)} ${f(3 * m)}" class="dgm-hatch-line" fill="none"/></pattern>`;
      }
      const rT = h * 0.15, rB = h * 0.154, m = w / 2, yB = h - rB;
      return `<pattern id="${id}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" patternUnits="userSpaceOnUse"><rect width="${f(w)}" height="${f(h)}" fill="#f0eadc"/><path d="M0 ${f(rT)} A${f(m)} ${f(rT)} 0 0 1 ${f(w)} ${f(rT)} M${f(-m)} ${f(yB)} A${f(m)} ${f(rB)} 0 0 0 ${f(m)} ${f(yB)} M${f(m)} ${f(yB)} A${f(m)} ${f(rB)} 0 0 0 ${f(w + m)} ${f(yB)} M0 ${f(rT)} L${f(m)} ${f(yB)} M0 ${f(rT)} L${f(-m)} ${f(yB)} M${f(w)} ${f(rT)} L${f(m)} ${f(yB)} M${f(w)} ${f(rT)} L${f(w + m)} ${f(yB)}" class="dgm-hatch-line" fill="none"/></pattern>`;
    },
    dots: (id) => `<pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#efe9de"/><circle cx="2.2" cy="3.1" r=".9" class="dgm-dot"/><circle cx="6.4" cy="1.7" r=".5" class="dgm-dot"/><circle cx="11.2" cy="4.3" r="1" class="dgm-dot"/><circle cx="15.4" cy="2.2" r=".6" class="dgm-dot"/><circle cx="8.3" cy="8.1" r=".75" class="dgm-dot"/><circle cx="3.8" cy="10.4" r="1.05" class="dgm-dot"/><circle cx="13.4" cy="11.2" r=".85" class="dgm-dot"/><circle cx="6.7" cy="14.3" r=".55" class="dgm-dot"/><circle cx="1.4" cy="15.1" r=".5" class="dgm-dot"/><circle cx="11.8" cy="15.6" r=".95" class="dgm-dot"/><circle cx="16.7" cy="9.1" r=".45" class="dgm-dot"/><circle cx="16.2" cy="16.9" r=".55" class="dgm-dot"/></pattern>`,
    dash: (id) => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#ddd5c9"/><line x1="0" y1="0" x2="0" y2="8" class="dgm-hatch-dash"/></pattern>`,
  };
  const wallDefs = (prefix, layers, layout) => {
    const keys = [];
    layers.forEach((l) => {
      if (layout && l.pat === "alt") return;
      const k = l.bremse ? "bremse" : l.key;
      if (k && !keys.includes(k)) keys.push(k);
    });
    let defs = keys.map((k) => {
      const pat = k === "bremse" ? "dash" : (WALL_MATS[k] ? WALL_MATS[k].pat : "diag");
      return WALL_PATTERNS[pat](`${prefix}-${k}`);
    }).join("");
    if (layout) {
      layers.forEach((l, i) => {
        if (l.pat !== "alt") return;
        const lw = layout.widths[i];
        l.fill = `url(#${prefix}-alt-${i})`;
        if (layout.turn) {
          // gedreht: eine Schlaufe über die Schichtbreite, Reihen bis zur Bandhöhe
          const rows = Math.max(1, Math.round(layout.bandH / (lw / 4)));
          defs += WALL_PATTERNS.alt(`${prefix}-alt-${i}`, lw, layout.bandH / rows, layout.xsB[i], layout.bandTop, true);
        } else {
          // ganze Schlaufen über die Schichtbreite, Bögen an Ober- und Unterkante
          const n = Math.max(1, Math.round(lw / (layout.bandH / 4)));
          defs += WALL_PATTERNS.alt(`${prefix}-alt-${i}`, lw / n, layout.bandH, layout.xsB[i], layout.bandTop);
        }
      });
    }
    return "<defs>" + defs + "</defs>";
  };
  const WS_PRESETS = {
    ks_wdvs: { label: "Kalksandstein + WDVS", layers: [["putz", 1.5], ["ks", 20], ["eps", 12], ["putz", 1.5]] },
    beton_wdvs: { label: "Beton + WDVS", layers: [["putz", 1.5], ["beton", 20], ["eps", 16], ["putz", 1.5]] },
    ziegel_mw: { label: "Ziegel + Mineralwolle", layers: [["putz", 1.5], ["ziegel", 24], ["mw", 16], ["putz", 1.5]] },
    holz_mw: { label: "Holzrahmen + Dämmung", layers: [["gipsplatte", 1.5], ["mw", 20], ["holz", 6], ["putz", 1.5]] },
    altbau: { label: "Altbau (Ziegel massiv)", layers: [["putz", 1.5], ["ziegel", 36], ["putz", 2]] },
  };
  const GL_PRESETS = {
    innen_beton: { label: "PS innen vor Beton", layers: [["gips", 1.5], ["ps", 8], ["beton", 20], ["aussenputz", 1.5]] },
    innen_holzfaser: { label: "Holzfaser vor Beton", layers: [["gips", 1.5], ["holzfaser", 8], ["beton", 20], ["aussenputz", 1.5]] },
    aussen_wdvs: { label: "Beton + WDVS außen", layers: [["gips", 1.5], ["beton", 20], ["eps", 12], ["aussenputz", 1.5]] },
    ziegel: { label: "Ziegel + Außenputz", layers: [["gips", 1.5], ["ziegel", 24], ["aussenputz", 1.5]] },
  };
  const MAX_WALL_LAYERS = 8;
  const parseDim = (raw, fallback) => {
    const n = typeof raw === "number" ? raw : Number(String(raw).trim().replace(",", "."));
    // utopische Dicken erlaubt, aber auf endliche positive Werte begrenzt
    return Number.isFinite(n) && n > 0 ? Math.min(1e6, Math.max(0.1, n)) : fallback;
  };
  const wallCount = (presets, vals) => {
    const preset = presets[vals.aufbau] || presets[Object.keys(presets)[0]];
    const n = Math.floor(Number(vals.schichten));
    return Number.isFinite(n) && n >= 1 ? Math.min(MAX_WALL_LAYERS, n) : preset.layers.length;
  };
  const wallLayerControls = (presets, key, max = MAX_WALL_LAYERS) => {
    const preset = presets[key];
    const out = [{
      id: "schichten", label: "Anzahl Schichten", typ: "select", value: preset.layers.length,
      optionen: Array.from({ length: max }, (_, i) => [i + 1, `${i + 1} Schichten`]),
    }];
    for (let i = 0; i < max; i++) {
      const l = preset.layers[i];
      out.push({
        typ: "layer",
        label: `Schicht ${i + 1}`,
        slot: i + 1,
        children: [
          { id: `mat${i + 1}`, label: `Schicht ${i + 1} – Material`, typ: "select", value: l ? l[0] : "putz", optionen: MAT_OPTIONS },
          { id: `d${i + 1}`, label: `Schicht ${i + 1} – Dicke (cm)`, min: 0.5, max: 40, step: 0.5, value: l ? l[1] : 1, text: true },
        ],
      });
    }
    return out;
  };
  const wallLayers = (presets, vals, opt = {}) => {
    const preset = presets[vals.aufbau] || presets[Object.keys(presets)[0]];
    const n = wallCount(presets, vals);
    const layers = [];
    for (let i = 0; i < n; i++) {
      const fallback = preset.layers[i] || ["putz", 1];
      const key = WALL_MATS[vals[`mat${i + 1}`]] ? vals[`mat${i + 1}`] : fallback[0];
      const m = WALL_MATS[key];
      const dcm = parseDim(vals[`d${i + 1}`], fallback[1]);
      const l = { key, name: m.name, short: m.short, d: dcm / 100, lam: m.lam, mu: m.mu, pat: m.pat, fill: `url(#${opt.prefix}-${key})` };
      l.R = l.d / l.lam;
      l.sd = l.mu * l.d;
      layers.push(l);
    }
    if (opt.bremse) layers.splice(1, 0, { key: "bremse", bremse: true, name: "Dampfbremse", short: "DB", d: 0.002, lam: 0.23, mu: 0, sdFixed: 2, R: 0.002 / 0.23, sd: 2, fill: `url(#${opt.prefix}-bremse)` });
    return layers;
  };
  const wallPresetHooks = (presets) => ({
    onInput(target, fig) {
      if (target.getAttribute("data-in") !== "aufbau") return;
      const p = presets[target.value] || presets[Object.keys(presets)[0]];
      const count = fig.querySelector('[data-in="schichten"]');
      if (count) count.value = String(p.layers.length);
      for (let i = 0; i < MAX_WALL_LAYERS; i++) {
        const l = p.layers[i] || ["putz", 1];
        const mat = fig.querySelector(`[data-in="mat${i + 1}"]`);
        const d = fig.querySelector(`[data-in="d${i + 1}"]`);
        const num = fig.querySelector(`[data-in-num="d${i + 1}"]`);
        if (mat) mat.value = l[0];
        if (d) d.value = l[1];
        if (num) num.value = String(l[1]).replace(".", ",");
      }
    },
    onUpdate(vals, fig) {
      const n = wallCount(presets, vals);
      fig.querySelectorAll("[data-slot]").forEach((el) => { el.hidden = Number(el.getAttribute("data-slot")) > n; });
      const sum = fig.querySelector(".dgm-details summary");
      if (sum) sum.textContent = `Schichten anpassen (${n} Schichten)`;
    },
  });

  const DIAGRAMS = {};

  /* ================= 1. Wärmeschutz ================= */
  DIAGRAMS.waermeschutz = {
    titel: "Temperaturverlauf in einer Außenwand",
    beschreibung: "Wandaufbau wählen oder Schichten anpassen – R_T, U-Wert und Oberflächentemperatur reagieren sofort.",
    controls: [
      { id: "aufbau", label: "Wandaufbau", typ: "select", value: "ks_wdvs", optionen: Object.entries(WS_PRESETS).map(([k, p]) => [k, p.label]) },
      { id: "ti", label: "Innentemperatur", min: 16, max: 24, step: 1, value: 20, unit: " °C" },
      { id: "te", label: "Außentemperatur", min: -10, max: 10, step: 1, value: -5, unit: " °C" },
      { typ: "details", label: "Schichten anpassen (4 Schichten)", children: wallLayerControls(WS_PRESETS, "ks_wdvs") },
    ],
    ...wallPresetHooks(WS_PRESETS),
    render(v) {
      const layers = wallLayers(WS_PRESETS, v, { prefix: "ws" });

      const Rsi = 0.13, Rse = 0.04;
      const Rsum = layers.reduce((s, l) => s + l.R, 0);
      const RT = Rsi + Rsum + Rse;
      const U = 1 / RT;
      const dT = v.ti - v.te;
      let th = v.ti - (dT * Rsi) / RT;
      const thSi = th;
      const bounds = [];
      layers.forEach((l) => {
        th -= (dT * l.R) / RT;
        bounds.push({ th, l });
      });
      const thSe = th;

      const x0 = 62, xs = 90, xe = 566, x1 = 596;
      const totalD = layers.reduce((s, l) => s + l.d, 0);
      const minFrac = 0.04;
      let widths = layers.map((l) => Math.max(minFrac, l.d / totalD) * (xe - xs));
      const scaleW = (xe - xs) / widths.reduce((s, w) => s + w, 0);
      widths = widths.map((w) => w * scaleW);
      const xsB = [xs];
      widths.forEach((w) => xsB.push(xsB[xsB.length - 1] + w));

      // Temperaturbereich exakt von außen bis innen: Wandband füllt die ganze Höhe
      const thMin = v.te, thMax = v.ti;
      const yT = 42, yB = 276;
      const bandTop = yT, bandH = yB - bandTop;
      const yOf = (t) => yB - ((t - thMin) / (thMax - thMin)) * (yB - yT);

      // Wandband mit materialeigenem Muster
      let body = wallDefs("ws", layers, { xsB, widths, bandTop, bandH, turn: true });
      layers.forEach((l, i) => {
        const w = widths[i];
        body += R(xsB[i], bandTop, w, bandH, "dgm-layer", `fill="${l.fill}"`);
        body += L(xsB[i], bandTop, xsB[i], yB, "dgm-guide");
        const dcm = nf(l.d * 100, l.d < 0.02 ? 1 : 0);
        if (w >= 64) {
          body += T((xsB[i] + xsB[i + 1]) / 2, bandTop - 7, `${l.name} ${dcm} cm`, "dgm-small", "middle");
        } else {
          const cx = (xsB[i] + xsB[i + 1]) / 2;
          const cy = bandTop + bandH / 2;
          body += T(cx + 3, cy, `${l.short} ${dcm}`, "dgm-tiny", "middle", `transform="rotate(-90 ${cx + 3} ${cy})"`);
        }
      });
      body += L(xsB[xsB.length - 1], bandTop, xsB[xsB.length - 1], yB, "dgm-guide");
      body += R(xs, bandTop, xe - xs, bandH, "dgm-frame");
      body += T(x0 - 8, bandTop + bandH / 2 + 4, "innen", "dgm-label", "end");
      body += T((xe + x1) / 2 + 4, bandTop + bandH / 2 + 4, "außen", "dgm-label", "middle");

      // Temperatur-Achse
      const step = 5;
      const ticks = [];
      for (let t = Math.ceil(thMin / step) * step; t <= thMax; t += step) ticks.push(t);
      if (!ticks.includes(thMin) && ticks[0] - thMin >= 2.5) ticks.unshift(thMin);
      if (!ticks.includes(thMax) && thMax - ticks[ticks.length - 1] >= 2.5) ticks.push(thMax);
      ticks.forEach((t) => {
        const y = yOf(t);
        body += L(x0, y, x1, y, "dgm-grid");
        body += T(x0 - 8, y + 3.5, `${t} °C`, "dgm-small", "end");
      });
      body += L(x0, yT, x0, yB, "dgm-axis");
      body += L(x0, yB, x1, yB, "dgm-axis");

      // Temperaturpolyline: Luft innen -> Oberfläche -> Schichten -> Oberfläche außen -> Luft außen
      const pts = [[x0, yOf(v.ti)], [xs, yOf(thSi)]];
      layers.forEach((l, i) => {
        pts.push([xsB[i], yOf(i === 0 ? thSi : bounds[i - 1].th)]);
        pts.push([xsB[i + 1], yOf(bounds[i].th)]);
      });
      pts.push([xe, yOf(thSe)], [x1, yOf(v.te)]);
      const uniq = [];
      pts.forEach((p) => {
        const last = uniq[uniq.length - 1];
        if (!last || Math.abs(last[0] - p[0]) > 0.1 || Math.abs(last[1] - p[1]) > 0.1) uniq.push(p);
      });
      body += P("M" + uniq.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L"), "dgm-accent");
      body += C(xs, yOf(thSi), 3.4, "dgm-dot-accent");
      body += C(xe, yOf(thSe), 3.4, "dgm-dot-accent");
      body += T(xs + 8, yOf(thSi) - 8, `${nf(thSi, 1)} °C`, "dgm-num");

      // kälteste Schichtgrenze (vor der Außenschicht)
      const idxCold = Math.max(0, layers.length - 2);
      const thCold = bounds[idxCold].th;
      const xCold = xsB[idxCold + 1];
      body += L(xCold, yOf(thCold), xCold, yB, "dgm-guide-warn");
      const coldRight = xCold < 470;
      body += T(xCold + (coldRight ? 6 : -6), yB - 8, `${nf(thCold, 1)} °C`, "dgm-num-warn", coldRight ? "start" : "end");

      // Architektur-Maßkette unten: Schichtdicken und Gesamtdicke
      const yD1 = yB + 28, yD2 = yB + 48;
      xsB.forEach((x, i) => {
        if (i > 0 && i < xsB.length - 1) body += L(x, yB, x, yD1 - 5, "dgm-dim");
      });
      body += L(xsB[0], yB, xsB[0], yD2 - 5, "dgm-dim");
      body += L(xsB[xsB.length - 1], yB, xsB[xsB.length - 1], yD2 - 5, "dgm-dim");
      body += dimChain(xsB, layers.map((l) => archNum(l.d * 100)), yD1, { ext: 4 });
      body += dimH(xs, xe, yD2, archNum(totalD * 100), { ext: 4 });

      const uOk = U <= 0.24;
      const surfaceOk = thSi >= 12.6;
      const fazit = `${uOk ? "GEG-Höchstwert" : "<strong>GEG-Höchstwert nicht erreicht</strong>"}: $U = ${nf(U, 3)}\\ \\mathrm{W/(m^2K)}$ ${uOk ? "$\\le 0{,}24$ – eingehalten." : "$&gt; 0{,}24$ – Dämmung verstärken."} Die innere Oberfläche bleibt mit $\\vartheta_{si} = ${nf(thSi, 1)}\\ ^\\circ\\mathrm{C}$ ${surfaceOk ? "oberhalb der Schimmelgrenze (ca. 12,6 °C bei 20 °C / 50 %)." : "<strong>unter der Schimmelgrenze (ca. 12,6 °C bei 20 °C / 50 %)</strong> – Tauwassergefahr."}`;
      return {
        svg: svg(640, 344, body, "Temperaturverlauf durch eine Außenwand"),
        werte: [
          ["R_T", `${nf(RT, 3)} m²K/W`],
          ["U-Wert", `${nf(U, 3)} W/(m²K)`],
          ["θ_si innen", `${nf(thSi, 1)} °C`],
          ["θ kälteste Grenze", `${nf(thCold, 1)} °C`],
        ],
        fazit,
      };
    },
  };

  /* ================= 2. Glaser ================= */
  DIAGRAMS.glaser = {
    titel: "Glaser-Diagramm: Dampfdruck, Sättigung und Tauwasser",
    beschreibung: "Wandaufbau und Dampfbremse wählen – Tauwassermenge, Verdunstung und Tauwasserzone reagieren sofort.",
    controls: [
      { id: "aufbau", label: "Wandaufbau", typ: "select", value: "innen_beton", optionen: Object.entries(GL_PRESETS).map(([k, p]) => [k, p.label]) },
      { id: "te", label: "Außentemperatur", min: -10, max: 0, step: 1, value: -5, unit: " °C" },
      { id: "bremse", label: "Dampfbremse", typ: "select", value: "0", optionen: [["0", "ohne Dampfbremse"], ["1", "mit Dampfbremse (s_d = 2 m)"]] },
      { typ: "details", label: "Schichten anpassen (4 Schichten)", children: wallLayerControls(GL_PRESETS, "innen_beton") },
    ],
    ...wallPresetHooks(GL_PRESETS),
    render(v) {
      const layers = wallLayers(GL_PRESETS, v, { prefix: "gl", bremse: v.bremse === "1" });
      const Rsi = 0.25, Rse = 0.04;
      const RT = Rsi + layers.reduce((s, l) => s + l.R, 0) + Rse;
      const sdT = layers.reduce((s, l) => s + l.sd, 0);
      const ti = 20, dT = ti - v.te;
      const pi = 1168, pe = Math.round(0.8 * psat(v.te));
      const delta0 = 2e-10, t = 7.776e6;

      let th = ti - (dT * Rsi) / RT;
      const thSi = th;
      const bounds = [];
      let sdCum = 0;
      layers.forEach((l) => {
        th -= (dT * l.R) / RT;
        sdCum += l.sd;
        bounds.push({ th, psat: psat(th), sd: sdCum });
      });
      const thSe = th - (dT * Rse) / RT;
      const totalD = layers.reduce((s, l) => s + l.d, 0);
      let dCum = 0;
      const checks = bounds.slice(0, -1).map((b, idx) => {
        dCum += layers[idx].d;
        const pLine = pi + ((pe - pi) * dCum) / totalD;
        return { idx, th: b.th, psat: b.psat, sd: b.sd, pLine, diff: pLine - b.psat };
      });
      const positive = checks.filter((c) => c.diff > 0).sort((a, b) => b.diff - a.diff);
      const tau = positive[0] || null;
      let sdc = 0, sdev = 0, pc = 0, mc = 0, mev = 0;
      if (tau) {
        sdc = tau.sd;
        sdev = sdT - sdc;
        pc = tau.psat;
        const gc = delta0 * ((pi - pc) / sdc - (pc - pe) / sdev);
        mc = Math.max(0, gc * t);
        const gev = delta0 * (500 / sdc + 500 / sdev);
        mev = gev * t;
      }
      const mOk = mc <= 1.0 + 1e-9;
      const evOk = mev >= mc - 1e-9;
      const unbed = mOk && evOk;

      const x0 = 62, xs = 86, xe = 570, x1 = 596;
      const plotW = xe - xs;
      const rawW = layers.map((l) => l.d);
      const minFrac = 0.04;
      const totalRaw = rawW.reduce((s, x) => s + x, 0);
      let widths = rawW.map((w) => Math.max(minFrac, w / totalRaw) * plotW);
      const scaleW = plotW / widths.reduce((s, w) => s + w, 0);
      widths = widths.map((w) => w * scaleW);
      const xsB = [xs];
      widths.forEach((w) => xsB.push(xsB[xsB.length - 1] + w));

      const yT = 112, yB = 278;
      const pMax = 2600;
      const yP = (p) => yB - (Math.min(p, pMax) / pMax) * (yB - yT);
      const bandTop = 36, bandH = 52;

      const layerAt = (x) => {
        let i = 0;
        while (i < layers.length - 1 && x > xsB[i + 1]) i++;
        return i;
      };
      // p_sat vereinfacht linear zwischen den Schichtgrenzen
      const psatAtX = (x) => {
        const i = layerAt(x);
        const f = Math.max(0, Math.min(1, (x - xsB[i]) / widths[i]));
        const p0 = i === 0 ? psat(thSi) : bounds[i - 1].psat;
        return p0 + (bounds[i].psat - p0) * f;
      };
      // Dampfteildruck ohne Tau: vereinfacht linear über die Wanddicke
      const pAtX = (x) => pi + ((pe - pi) * (x - xs)) / (xe - xs);

      // Tauwasserzonen: Abschnitte, in denen p ohne Tau über p_sat(ϑ) liegt
      const cond = [];
      if (tau) {
        layers.forEach((l, i) => {
          const xA = xsB[i], xB = xsB[i + 1];
          const N = 60;
          const dif = (f) => {
            const x = xA + (xB - xA) * f;
            return pAtX(x) - psatAtX(x);
          };
          let open = null;
          for (let k = 0; k <= N; k++) {
            const f = k / N;
            const dval = dif(f);
            if (dval > 0 && open === null) {
              let f0 = f;
              if (k > 0) {
                const dp = dif((k - 1) / N);
                f0 = dp > 0 ? (k - 1) / N : ((k - 1) / N) + ((k / N) - (k - 1) / N) * (0 - dp) / (dval - dp);
              }
              open = xA + (xB - xA) * f0;
            } else if (dval <= 0 && open !== null) {
              const fp = dif((k - 1) / N);
              const f1 = fp <= 0 ? (k - 1) / N : ((k - 1) / N) + ((k / N) - (k - 1) / N) * (0 - fp) / (dval - fp);
              const xEnd = xA + (xB - xA) * f1;
              if (xEnd > open + 0.5) cond.push([open, xEnd]);
              open = null;
            }
          }
          if (open !== null) cond.push([open, xB]);
        });
      }
      const zones = [];
      cond.forEach((iv) => {
        const last = zones[zones.length - 1];
        if (last && iv[0] <= last[1] + 0.5) last[1] = Math.max(last[1], iv[1]);
        else zones.push([iv[0], iv[1]]);
      });

      let body = wallDefs("gl", layers, { xsB, widths, bandTop, bandH });
      body += `<defs><pattern id="gl-tau" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="dgm-zone-fill"/><line x1="0" y1="0" x2="0" y2="7" class="dgm-hatch-warn"/></pattern></defs>`;
      layers.forEach((l, i) => {
        body += R(xsB[i], bandTop, widths[i], bandH, "dgm-layer", `fill="${l.fill}"`);
        body += L(xsB[i], bandTop, xsB[i], yB, "dgm-guide");
      });
      layers.forEach((l, i) => {
        const w = widths[i];
        if (w >= 62) {
          body += T((xsB[i] + xsB[i + 1]) / 2, bandTop - 7, l.name, "dgm-small", "middle");
        } else {
          const cx = (xsB[i] + xsB[i + 1]) / 2;
          const cy = bandTop + bandH / 2;
          body += T(cx + 3, cy, l.short, "dgm-tiny", "middle", `transform="rotate(-90 ${cx + 3} ${cy})"`);
        }
      });
      body += L(xsB[xsB.length - 1], bandTop, xsB[xsB.length - 1], yB, "dgm-guide");
      body += R(xs, bandTop, xe - xs, bandH, "dgm-frame");
      body += T(xs / 2 + 14, bandTop + bandH / 2 + 4, "innen", "dgm-label", "middle");
      body += T((xe + x1) / 2 + 2, bandTop + bandH / 2 + 4, "außen", "dgm-label", "middle");

      // Achsen
      for (let p = 0; p <= pMax; p += 500) {
        const y = yP(p);
        body += L(x0, y, x1, y, "dgm-grid");
        body += T(x0 - 8, y + 3.5, `${p} Pa`, "dgm-small", "end");
      }
      body += L(x0, yT, x0, yB, "dgm-axis");
      body += L(x0, yB, x1, yB, "dgm-axis");

      // Sättigungskurve p_sat(theta): linear zwischen den Schichtgrenzen
      const satPts = [[xs, yP(psat(thSi))]];
      bounds.forEach((b, i) => satPts.push([xsB[i + 1], yP(b.psat)]));
      body += P("M" + satPts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L"), "dgm-ink");

      // Dampfdruckverlauf: ohne Tau gerade, mit Tau bis zur Tauebene und dann weiter
      const pPts = [[xs, yP(pi)]];
      if (tau) pPts.push([xsB[tau.idx + 1], yP(tau.psat)]);
      pPts.push([xe, yP(pe)]);
      body += P("M" + pPts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L"), "dgm-dashed-accent");

      // Überschussfläche zwischen Dampfdruck und Sättigung schraffieren
      zones.forEach(([xa, xb]) => {
        const N = 36;
        const top = [], bot = [];
        for (let k = 0; k <= N; k++) {
          const x = xa + (xb - xa) * (k / N);
          top.push([x, yP(pAtX(x))]);
          bot.push([x, yP(psatAtX(x))]);
        }
        const poly = top.concat(bot.reverse());
        body += P("M" + poly.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L") + " Z", "dgm-tauarea", `fill="url(#gl-tau)"`);
      });

      if (tau) {
        const xt = xsB[tau.idx + 1];
        body += L(xt, yT, xt, yB, "dgm-guide-warn");
        body += C(xt, yP(tau.psat), 3.6, "dgm-dot-warn");
        const tauRight = xt < 500;
        body += T(xt + (tauRight ? 6 : -6), yP(tau.psat) - 7, "Tauebene", "dgm-tiny", tauRight ? "start" : "end");
      }
      body += T(xs, yP(pi) - 7, `${pi} Pa`, "dgm-num");
      body += T(xe, yP(pe) - 7, `${pe} Pa`, "dgm-num", "end");
      // Legende (freie Fläche oben rechts)
      body += L(462, 140, 490, 140, "dgm-ink");
      body += T(496, 143, "p_sat(ϑ)", "dgm-small");
      body += L(462, 158, 490, 158, "dgm-dashed-accent");
      body += T(496, 161, tau ? "p mit Tau" : "p ohne Tau", "dgm-small");
      if (tau) {
        body += R(462, 172, 28, 10, "dgm-tauarea", `fill="url(#gl-tau)"`);
        body += T(496, 181, "Tauwasserzone", "dgm-small");
      }

      // Architektur-Maßkette unten: Schichtdicken und Gesamtdicke
      const yD1 = yB + 28, yD2 = yB + 48;
      xsB.forEach((x, i) => {
        if (i > 0 && i < xsB.length - 1) body += L(x, yB, x, yD1 - 5, "dgm-dim");
      });
      body += L(xsB[0], yB, xsB[0], yD2 - 5, "dgm-dim");
      body += L(xsB[xsB.length - 1], yB, xsB[xsB.length - 1], yD2 - 5, "dgm-dim");
      body += dimChain(xsB, layers.map((l) => archNum(l.d * 100)), yD1, { ext: 4 });
      body += dimH(xs, xe, yD2, archNum(totalD * 100), { ext: 4 });

      let fazit;
      if (!tau) {
        fazit = "An keiner Schichtgrenze überschreitet der Dampfteildruck die Sättigungskurve – es entsteht <strong>kein Tauwasser</strong>. Der Aufbau ist unbedenklich.";
      } else if (unbed) {
        fazit = `Tauwasser $m_c = ${nf(mc, 3)}\\ \\mathrm{kg/m^2}$ ${mOk ? "$\\le 1{,}0$" : "$&gt; 1{,}0$"}; Verdunstung $m_{ev} = ${nf(mev, 3)}\\ \\mathrm{kg/m^2}$ ${evOk ? "$\\ge m_c$" : "$&lt; m_c$"}. ${unbed ? "Der Aufbau ist <strong>unbedenklich</strong>." : ""}`;
      } else {
        fazit = `Tauwasser $m_c = ${nf(mc, 3)}\\ \\mathrm{kg/m^2}$ ${mOk ? "(unter 1,0)" : "(&gt; 1,0 – Grenzwert überschritten)"}, aber die Verdunstung $m_{ev} = ${nf(mev, 3)}\\ \\mathrm{kg/m^2}$ ist ${evOk ? "ausreichend" : "kleiner als $m_c$"}. ${evOk ? "" : "Das Wasser reichert sich langfristig an – <strong>nicht unbedenklich</strong>."}`;
      }
      return {
        svg: svg(640, 350, body, "Glaser-Diagramm mit Sättigungs- und Dampfdruckkurve"),
        werte: [
          ["R_T", `${nf(RT, 3)} m²K/W`],
          ["s_d,T", `${nf(sdT, 2)} m`],
          ["Taufläche bei", tau ? `${nf(tau.th, 1)} °C` : "keine"],
          ["s_d,c", tau ? `${nf(sdc, 2)} m` : "–"],
          ["m_c / m_ev", tau ? `${nf(mc, 3)} / ${nf(mev, 3)} kg/m²` : "0 / 0 kg/m²"],
        ],
        fazit,
      };
    },
  };

  /* ================= 3. Statik ================= */
  DIAGRAMS.statik = {
    titel: "Einfeldträger mit Strecken- und Einzellast",
    beschreibung: "Lasten, Stützweite und Profil verändern – Querkraft-, Momentenlinie und Durchbiegung passen sich an.",
    controls: [
      { id: "l", label: "Stützweite l", min: 3, max: 10, step: 0.5, value: 6, unit: " m" },
      { id: "q", label: "Streckenlast q_d", min: 0, max: 30, step: 1, value: 8, unit: " kN/m" },
      { id: "F", label: "Einzellast F_d (Feldmitte)", min: 0, max: 120, step: 5, value: 30, unit: " kN" },
      { id: "prof", label: "Profil", typ: "select", value: "5790", optionen: [["3892", "IPE 240"], ["5790", "IPE 270"], ["8356", "IPE 300"], ["16270", "IPE 360"]] },
    ],
    render(v) {
      const l = v.l, q = v.q, F = v.F;
      const A = (q * l) / 2 + F / 2;
      const Qmax = A;
      const Mmax = (q * l * l) / 8 + (F * l) / 4;
      const E = 210000;
      const I = Number(v.prof) * 1e4;
      const Lmm = l * 1000;
      const qk = q / 1.5; // N/mm (Näherung)
      const Fk = (F * 1000) / 1.5;
      const fq = (5 * qk * Math.pow(Lmm, 4)) / (384 * E * I);
      const fF = (Fk * Math.pow(Lmm, 3)) / (48 * E * I);
      const fGes = fq + fF;
      const fZul = Lmm / 250;
      const fOk = fGes <= fZul + 1e-9;
      const profName = { 3892: "IPE 240", 5790: "IPE 270", 8356: "IPE 300", 16270: "IPE 360" }[v.prof];

      const x0 = 66, x1 = 594, mid = (x0 + x1) / 2, W = x1 - x0;
      const xOf = (xm) => x0 + (xm / l) * W;
      const yBeam = 68;
      let body = "";

      // Träger und Auflager
      body += L(x0, yBeam, x1, yBeam, "dgm-beam");
      body += `<polygon points="${x0},${yBeam} ${x0 - 10},${yBeam + 16} ${x0 + 10},${yBeam + 16}" class="dgm-ink-fill"/>`;
      body += `<polygon points="${x1},${yBeam} ${x1 - 10},${yBeam + 16} ${x1 + 10},${yBeam + 16}" class="dgm-ink-fill"/>`;
      body += L(x0 - 14, yBeam + 16, x0 + 14, yBeam + 16, "dgm-ink");
      body += L(x1 - 14, yBeam + 16, x1 + 14, yBeam + 16, "dgm-ink");
      // Streckenlast
      if (q > 0) {
        body += L(x0 + 4, 34, x1 - 4, 34, "dgm-accent");
        for (let i = 0; i <= 12; i++) {
          const x = x0 + 4 + ((W - 8) * i) / 12;
          body += arrow(x, 34, x, yBeam - 4, "dgm-accent", "dgm-head-accent", 6);
        }
        body += T(x0 + 4, 25, `q_d = ${nf(q, 0)} kN/m`, "dgm-num");
      }
      // Einzellast
      if (F > 0) {
        body += arrow(mid, 18, mid, yBeam - 4, "dgm-ink", "dgm-head-ink", 8);
        body += T(mid + 8, 28, `F_d = ${nf(F, 0)} kN`, "dgm-text");
      }
      // Durchbiegung (überhöht)
      const sag = Math.min(14, Math.max(0, (fGes / Math.max(fZul, 1e-9)) * 10));
      if (sag > 0.3) {
        const dPath = `M${x0} ${yBeam} Q${mid} ${yBeam + sag * 1.6} ${x1} ${yBeam}`;
        body += P(dPath, "dgm-dashed-muted");
      }
      body += T(x0 - 8, yBeam + 30, "A", "dgm-label", "end");
      body += T(x1 + 8, yBeam + 30, "B", "dgm-label", "start");

      // Querkraftlinie (Q(x) = A − q·x links, Sprung −F in Feldmitte, rechts gespiegelt)
      const yQ0 = 170, scaleQ = 24 / Math.max(Qmax, 1);
      body += T(x0, 122, "Querkraft Q [kN]", "dgm-label");
      body += L(x0, yQ0, x1, yQ0, "dgm-axis");
      const Q_at_mid_minus = A - q * (l / 2);
      const Q_at_mid_plus = Q_at_mid_minus - F;
      const yQ = (val) => yQ0 - val * scaleQ;
      const polyPts = [[x0, A], [mid, Q_at_mid_minus], [mid, Q_at_mid_plus], [x1, -A]];
      body += `<polygon points="${x0},${yQ0} ${x0},${yQ(A)} ${mid},${yQ(Q_at_mid_minus)} ${mid},${yQ0}" class="dgm-area-accent"/>`;
      body += `<polygon points="${mid},${yQ0} ${mid},${yQ(Q_at_mid_plus)} ${x1},${yQ(-A)} ${x1},${yQ0}" class="dgm-area-accent"/>`;
      body += P("M" + polyPts.map(([x, val]) => `${x.toFixed(1)} ${yQ(val).toFixed(1)}`).join(" L"), "dgm-accent");
      if (Qmax > 1e-9) {
        body += T(x0 + 4, yQ(A) - 5, `+${nf(A, 1)}`, "dgm-num");
        body += T(x1 - 4, yQ(-A) + 13, `−${nf(A, 1)}`, "dgm-num", "end");
      }

      // Momentenlinie
      const yM0 = 314, yMTop = 250;
      const scaleM = (yM0 - yMTop) / Math.max(Mmax * 1.05, 1);
      body += T(x0, 230, "Biegemoment M [kNm]", "dgm-label");
      body += L(x0, yM0, x1, yM0, "dgm-axis");
      const mPts = [];
      for (let i = 0; i <= 60; i++) {
        const xm = (l * i) / 60;
        const M = (q * xm * (l - xm)) / 2 + (xm <= l / 2 ? (F * xm) / 2 : (F * (l - xm)) / 2);
        mPts.push(`${xOf(xm).toFixed(1)},${(yM0 - M * scaleM).toFixed(1)}`);
      }
      body += `<polygon points="${x0},${yM0} ${mPts.join(" ")} ${x1},${yM0}" class="dgm-area-accent"/>`;
      body += P("M" + mPts.map((p) => p.replace(",", " ")).join(" L"), "dgm-accent");
      body += C(mid, yM0 - Mmax * scaleM, 3.2, "dgm-dot-accent");
      if (Mmax > 1e-9) body += T(mid + 8, yM0 - Mmax * scaleM - 4, `M_max = ${nf(Mmax, 1)} kNm`, "dgm-num");
      body += L(x0, yM0, x0, yMTop, "dgm-axis");

      // Architektur-Maß unten: Stützweite l
      const yDim = yM0 + 28;
      body += L(x0, yM0 + 2, x0, yDim + 4, "dgm-dim");
      body += L(x1, yM0 + 2, x1, yDim + 4, "dgm-dim");
      body += dimH(x0, x1, yDim, archNum(l));

      const fazit = `Auflagerkräfte je ${nf(A, 1)} kN, Größtwerte $Q_{\\max} = ${nf(Qmax, 1)}\\ \\mathrm{kN}$ und $M_{\\max} = ${nf(Mmax, 1)}\\ \\mathrm{kNm}$. Durchbiegung (Näherung mit $q_k=q_d/1{,}5$, $F_k=F_d/1{,}5$, Profil ${profName}): $f = ${nf(fGes, 2)}\\ \\mathrm{mm}$ gegenüber $f_{\\mathrm{zul}} = l/250 = ${nf(fZul, 1)}\\ \\mathrm{mm}$ – ${fOk ? "eingehalten." : "<strong>überschritten</strong>: größeres Profil wählen oder Stützweite verringern."}`;
      return {
        svg: svg(640, 362, body, "Einfeldträger mit Querkraft- und Momentenlinie"),
        werte: [
          ["Auflagerkräfte A = B", `${nf(A, 1)} kN`],
          ["Q_max", `${nf(Qmax, 1)} kN`],
          ["M_max", `${nf(Mmax, 1)} kNm`],
          ["f / f_zul", `${nf(fGes, 2)} / ${nf(fZul, 1)} mm`],
        ],
        fazit,
      };
    },
  };

  /* ================= 3b. Einphasenwechselstrom ================= */
  DIAGRAMS.wechselstrom = {
    titel: "Einphasenwechselstrom: Sinuskurven und Zeigerdiagramm",
    beschreibung: "U_eff, Frequenz und Phasenverschiebung (– voreilend bis + nacheilend) verändern, abspielen und Beschriftungen zuschalten – mit Lastsymbol (Spule, Kondensator, Widerstand), Kabel mit Elektronen und Voltmeter im Stromkreis.",
    controls: [
      { id: "Ueff", label: "Effektivwert U_eff", min: 10, max: 400, step: 5, value: 230, unit: " V" },
      { id: "f", label: "Frequenz f", min: 10, max: 100, step: 1, value: 50, unit: " Hz" },
      { id: "phi", label: "Phasenverschiebung φ", min: -180, max: 180, step: 15, value: 45, unit: "°" },
      { id: "play", typ: "button", label: "▶ Abspielen" },
      { id: "labUhat", label: "û anzeigen", typ: "check", value: true },
      { id: "labUeff", label: "U_eff anzeigen", typ: "check", value: true },
      { id: "labUss", label: "Spitze-Tal anzeigen", typ: "check", value: true },
    ],
    anim: true,
    render(v, t = 0) {
      const phiDeg = v.phi;
      const phi = (phiDeg * Math.PI) / 180;
      const Ueff = v.Ueff;
      const f = v.f;
      const Tms = 1000 / f;
      const Ttxt = Tms >= 10 ? nf(Tms, 1) : nf(Tms, 2);
      const Uhat = Math.SQRT2 * Ueff;
      const Uss = 2 * Uhat;
      const dt = (phiDeg / 360) * Tms;
      const dtTxt = nfU(dt, 2);
      const cosPhi = Math.cos(phi);
      const info = loadInfo(phiDeg);
      const wT = (t / 4) * 2 * Math.PI; // Darstellung: zwei Perioden in 4 s
      const th0 = ((wT % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI);
      const x0 = 102, x1 = 384, yc = 150, amp = 58, span = x1 - x0;
      const xOf = (th) => x0 + (th / (4 * Math.PI)) * span;
      let body = "";

      // Sinusdiagramm über zwei Perioden
      body += R(x0 - 6, yc - amp - 8, span + 12, 2 * amp + 16, "dgm-frame");
      body += L(x0, yc, x1, yc, "dgm-axis") + L(x0, yc - amp, x0, yc + amp, "dgm-axis");
      [0, 0.25, 0.5, 0.75, 1].forEach((frac) => {
        const th = frac * 4 * Math.PI;
        body += L(xOf(th), yc - amp, xOf(th), yc + amp, "dgm-grid");
      });
      [["0", 0], ["T/2", Math.PI], ["T", 2 * Math.PI], ["3T/2", 3 * Math.PI], ["2T", 4 * Math.PI]].forEach(([lab, th]) => {
        body += T(xOf(th), yc + amp + 18, lab, "dgm-small", "middle");
      });
      body += T(x0 - 8, yc + 3.5, "0", "dgm-small", "end");
      const curve = (shift) => {
        const pts = [];
        for (let i = 0; i <= 160; i++) {
          const th = (4 * Math.PI * i) / 160;
          pts.push(`${xOf(th).toFixed(1)} ${(yc - amp * Math.sin(th - shift)).toFixed(1)}`);
        }
        return "M" + pts.join(" L");
      };
      // Der Strom ist die Zeitreferenz; die Spannung eilt ihm um φ vor (φ > 0: induktiv)
      body += P(curve(-phi), "dgm-sin-u");
      body += P(curve(0), "dgm-sin-i");
      body += L(x0, 30, x0 + 22, 30, "dgm-sin-u") + T(x0 + 27, 34, "u(t)", "dgm-num-u");
      body += L(x0 + 82, 30, x0 + 104, 30, "dgm-sin-i") + T(x0 + 109, 34, "i(t)", "dgm-num-i");

      // Zuschaltbare Beschriftungen: Scheitelwert, Effektivwert, Spitze-Tal-Wert
      if (v.labUhat) {
        const y = yc - amp;
        body += L(x0, y, x1, y, "dgm-guide");
        body += T(x0 - 8, y + 3.5, `û = ${nf(Uhat, 1)} V`, "dgm-num-u", "end");
      }
      if (v.labUeff) {
        const y = yc - amp / Math.SQRT2;
        body += L(x0, y, x1, y, "dgm-guide");
        body += TR(x0 - 8, y + 3.5, SSUB("U", "eff", ` = ${nf(Ueff, 0)} V`), "dgm-num-u", "end");
      }
      if (v.labUss) {
        const xA = x1 + 16;
        body += L(x1, yc - amp, xA + 4, yc - amp, "dgm-guide");
        body += L(x1, yc + amp, xA + 4, yc + amp, "dgm-guide");
        body += arrow(xA, yc - amp, xA, yc + amp, "dgm-ink", "dgm-head-ink", 5);
        body += arrow(xA, yc + amp, xA, yc - amp, "dgm-ink", "dgm-head-ink", 5);
        body += TR(xA + 16, yc, `${USYM} = ${nf(Uss, 1)} V`, "dgm-num-u", "middle", `transform="rotate(-90 ${xA + 16} ${yc})"`);
      }

      // Zeitmarker auf beiden Kurven
      const xCur = xOf(th0);
      body += L(xCur, yc - amp - 6, xCur, yc + amp + 6, "dgm-guide");
      body += C(xCur, yc - amp * Math.sin(th0 + phi), 4, "dgm-dot-u");
      body += C(xCur, yc - amp * Math.sin(th0), 4, "dgm-dot-i");

      // Zeigerdiagramm
      const pcx = 512, pcy = 152, pr = 62;
      body += T(pcx, 30, "Zeigerdiagramm", "dgm-label", "middle");
      body += C(pcx, pcy, pr, "dgm-ref");
      body += L(pcx - pr - 10, pcy, pcx + pr + 10, pcy, "dgm-axis") + L(pcx, pcy - pr - 10, pcx, pcy + pr + 10, "dgm-axis");
      const aU = wT + phi;
      const aI = wT;
      const ux = pcx + Math.cos(aU) * pr, uy = pcy - Math.sin(aU) * pr;
      const ri = pr * 0.74;
      const ix = pcx + Math.cos(aI) * ri, iy = pcy - Math.sin(aI) * ri;
      if (phiDeg !== 0) {
        const ar = 26, lo = Math.min(aU, aI), hi = Math.max(aU, aI);
        let arc = "";
        for (let i = 0; i <= 14; i++) {
          const ang = lo + ((hi - lo) * i) / 14;
          arc += (i ? " L" : "M") + (pcx + Math.cos(ang) * ar).toFixed(1) + " " + (pcy - Math.sin(ang) * ar).toFixed(1);
        }
        body += P(arc, "dgm-guide-warn");
      }
      body += arrow(pcx, pcy, ux, uy, "dgm-sin-u", "dgm-head-u", 8);
      body += arrow(pcx, pcy, ix, iy, "dgm-sin-i", "dgm-head-i", 8);
      body += T(pcx + Math.cos(aU) * (pr + 14), pcy - Math.sin(aU) * (pr + 14) + 4, "u", "dgm-num-u", Math.cos(aU) >= 0 ? "start" : "end");
      body += T(pcx + Math.cos(aI) * (ri + 13), pcy - Math.sin(aI) * (ri + 13) + 4, "i", "dgm-num-i", Math.cos(aI) >= 0 ? "start" : "end");
      body += C(pcx, pcy, 3.2, "dgm-node");
      const phiRel = phiDeg === 0 ? "in Phase" : phiDeg > 0 ? "I eilt nach" : "I eilt vor";
      body += T(pcx, pcy + pr + 34, `φ = ${nfU(phiDeg, 0)}° (${phiRel})`, "dgm-num", "middle");
      body += T(pcx, 274, `ωt = ${nf((((wT * 180) / Math.PI) % 360 + 360) % 360, 0)}°`, "dgm-small", "middle");
      body += T(x0, 274, `Δt = ${dtTxt} ms bei T = ${Ttxt} ms`, "dgm-small");

      // Ersatzschaltbild: Generator, Kabel mit Elektronen, Last (Spule/Kondensator/Widerstand) und Voltmeter
      const gx = 96, gy = 445, gr = 42;
      const loadTxt = info.kind === "coil"
        ? "Ersatzschaltbild – Spule (induktiv): Magnetfeld drückt Kugeln nach außen"
        : info.kind === "cap"
          ? "Ersatzschaltbild – Kondensator (kapazitiv): Ladung sammelt Kugeln an den Platten"
          : "Ersatzschaltbild – Widerstand (ohmsch): U und I in Phase";
      body += T(20, 350, loadTxt, "dgm-small");
      body += L(gx, 386, 562, 386, "dgm-wire") + L(562, 504, gx, 504, "dgm-wire");
      body += L(gx, 386, gx, gy - gr, "dgm-wire") + L(gx, gy + gr, gx, 504, "dgm-wire");
      body += generator(gx, gy, gr, aU, false);
      // Last in der Mittelachse
      const lx = 452;
      if (info.kind === "coil") {
        body += L(lx, 386, lx, 421, "dgm-wire") + coilV(lx, 421, 469) + L(lx, 469, lx, 504, "dgm-wire");
        // Magnetfeld: Kugeln wandern mit dem Strom nach außen weg
        const curPhase = wT;
        for (let k = 0; k < 2; k++) {
          const ep = (((curPhase / (2 * Math.PI) + k * 0.5) % 1) + 1) % 1;
          const dx = 12 + 24 * ep, rr = (3.1 - 1.7 * ep).toFixed(2);
          const op = (1 - 0.65 * ep).toFixed(2);
          body += C((lx - dx).toFixed(1), 445, rr, "dgm-field-ball", `opacity="${op}"`) +
            C((lx + dx).toFixed(1), 445, rr, "dgm-field-ball", `opacity="${op}"`);
        }
      } else if (info.kind === "cap") {
        const topY = 437, botY = 453;
        body += L(lx, 386, lx, topY, "dgm-wire") + L(lx - 20, topY, lx + 20, topY, "dgm-load-sym") +
          L(lx - 20, botY, lx + 20, botY, "dgm-load-sym") + L(lx, botY, lx, 504, "dgm-wire");
        // Ladung folgt der Spannung: Elektronen sammeln sich auf der negativen Platte
        const q = Math.sin(wT + phi), nCap = Math.round(6 * Math.abs(q));
        const plateY = q > 0 ? botY - 4 : topY + 4;
        for (let j = 0; j < nCap; j++) {
          const bx = lx + (j - (nCap - 1) / 2) * 4.8;
          body += C(bx.toFixed(1), plateY, 2.0, "dgm-charge-ball");
        }
      } else {
        body += L(lx, 386, lx, 425, "dgm-wire") + R(lx - 11, 425, 22, 40, "dgm-res") + L(lx, 465, lx, 504, "dgm-wire");
      }
      body += C(lx, 386, 3, "dgm-node") + C(lx, 504, 3, "dgm-node");
      // Voltmeter parallel zur Last
      body += L(562, 386, 562, gy - 34, "dgm-wire") + L(562, gy + 34, 562, 504, "dgm-wire");
      body += voltmeter(562, gy, 34, Math.sin(wT + phi));
      // Elektronen im Kabel: schwingen mit dem Strom i(t) = î sin(ωt)
      const slosh = 18 * Math.sin(wT);
      [145, 205, 265, 325, 385].forEach((bx) => {
        body += C((bx + slosh).toFixed(1), 386, 3.4, "dgm-electron");
        body += C((bx - slosh).toFixed(1), 504, 3.4, "dgm-electron");
      });
      body += T(274, 430, "Kabel mit Elektronen (bewegen sich mit i(t))", "dgm-small", "middle");
      body += T(274, 452, `u(t) = ${nf(Uhat * Math.sin(wT + phi), 1)} V`, "dgm-num-u", "middle");
      body += T(gx, 540, "Generator", "dgm-small", "middle");
      body += T(562, 540, "Voltmeter", "dgm-small", "middle");

      const fazit = `Bei $U_{\\mathrm{eff}} = ${nf(Ueff, 0)}\\ \\mathrm{V}$ und $f = ${nf(f, 0)}\\ \\mathrm{Hz}$ ($T = ${Ttxt}\\ \\mathrm{ms}$) ist der Scheitelwert $\\hat u = \\sqrt{2}\\,U_{\\mathrm{eff}} = ${nf(Uhat, 1)}\\ \\mathrm{V}$ und der Spitze-Tal-Wert $\\underset{\\vee}{\\hat u} = 2\\hat u = ${nf(Uss, 1)}\\ \\mathrm{V}$. Bei $\\varphi = ${nf(phiDeg, 0)}^\\circ$ ${
        phiDeg === 0
          ? "sind Spannung und Strom in Phase (rein ohmsche Last, Widerstand)."
          : phiDeg > 0
            ? `eilt der Strom der Spannung um $\\Delta t = ${nf(dt, 2)}\\ \\mathrm{ms}$ nach (induktive Last, Spule).`
            : `eilt der Strom der Spannung um $\\Delta t = ${nf(-dt, 2)}\\ \\mathrm{ms}$ vor (kapazitive Last, Kondensator).`
      } Der Leistungsfaktor ist $\\cos\\varphi = ${nf(cosPhi, 2)}$. ${
        phiDeg === 0
          ? "Wirkleistung wird vollständig umgesetzt; der Voltmeterzeiger und die Elektronen schwingen gleichphasig."
          : Math.abs(phiDeg) < 90
            ? "Die Blindleistung pendelt zwischen Generator und Last; Voltmeterzeiger und Elektronenbewegung sind gegeneinander verschoben."
            : "Bei großen Phasenverschiebungen sinkt der Wirkanteil $\\cos\\varphi$ stark; die Blindleistung dominiert."
      }`;
      return {
        svg: svg(640, 560, body, "Sinuskurven von Spannung und Strom mit rotierendem Zeigerdiagramm, Generator, Last, Kabel mit Elektronen und Voltmeter"),
        werte: [
          ["U_eff", `${nf(Ueff, 0)} V`],
          ["û", `${nf(Uhat, 1)} V`],
          ["Spitze-Tal U_SS", `${nf(Uss, 1)} V`],
          ["f / T", `${nf(f, 0)} Hz / ${Ttxt} ms`],
          ["φ", `${nfU(phiDeg, 0)}°`],
          ["Δt", `${dtTxt} ms`],
          ["cos φ", nf(cosPhi, 2)],
          ["Last", info.name],
        ],
        fazit,
      };
    },
    onUpdate(vals, fig) {
      syncPhiLabel(fig, vals.phi);
    },
  };

  /* ================= 4. Drehstrom ================= */
  DIAGRAMS.drehstrom = {
    titel: "Stern- und Dreieckschaltung mit Zeigerbild und Sinuskurven",
    beschreibung: "Schaltung, U_eff, Frequenz, Strangwiderstand R und Phasenverschiebung (– voreilend bis + nacheilend) verändern – mit Lastsymbolen je Strang, Kabel mit Elektronen und Voltmeter im Stromkreis.",
    controls: [
      { id: "schaltung", label: "Schaltung", typ: "select", value: "stern", optionen: [["stern", "Stern (Y)"], ["dreieck", "Dreieck (Δ)"]] },
      { id: "R", label: "Strangwiderstand R", min: 10, max: 100, step: 5, value: 40, unit: " Ω" },
      { id: "Ueff", label: "Außenleiterspannung U_eff", min: 100, max: 600, step: 10, value: 400, unit: " V" },
      { id: "f", label: "Frequenz f", min: 10, max: 100, step: 1, value: 50, unit: " Hz" },
      { id: "phi", label: "Phasenverschiebung φ", min: -180, max: 180, step: 15, value: 0, unit: "°" },
      { id: "play", typ: "button", label: "▶ Abspielen" },
      { id: "labUhat", label: "û anzeigen", typ: "check", value: true },
      { id: "labUeff", label: "U_eff anzeigen", typ: "check", value: true },
      { id: "labUss", label: "Spitze-Tal anzeigen", typ: "check", value: true },
    ],
    anim: true,
    render(v, t = 0) {
      const U = v.Ueff;
      const Rstr = v.R;
      const f = v.f;
      const Tms = 1000 / f;
      const Ttxt = Tms >= 10 ? nf(Tms, 1) : nf(Tms, 2);
      const Uhat = Math.SQRT2 * U;
      const Uss = 2 * Uhat;
      const stern = v.schaltung === "stern";
      const Ustr = stern ? U / Math.sqrt(3) : U;
      const phiDeg = v.phi;
      const phi = (phiDeg * Math.PI) / 180;
      const cosPhi = Math.cos(phi), sinPhi = Math.sin(phi);
      const info = loadInfo(phiDeg);
      const cosLim = Math.max(Math.abs(cosPhi), 0.05);
      const Istr = (Ustr * cosLim) / Rstr;
      const IL = stern ? Istr : Math.sqrt(3) * Istr;
      const Ptot = 3 * Ustr * Istr * cosPhi;
      const Qtot = 3 * Ustr * Istr * sinPhi;
      const Pkw = Ptot / 1000;
      const Qkvar = Qtot / 1000;
      const phiRel = phiDeg === 0 ? "in Phase" : phiDeg > 0 ? "I eilt nach" : "I eilt vor";

      const res = (ax, ay, bx, by, label) => {
        const mx = (ax + bx) / 2, my = (ay + by) / 2;
        const len = Math.hypot(bx - ax, by - ay);
        const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
        const nx = -(by - ay) / len, ny = (bx - ax) / len;
        let lx = mx + nx * 20, ly = my + ny * 20;
        if (lx < 40) lx = 40;
        if (lx > 600) lx = 600;
        return L(ax, ay, bx, by, "dgm-accent") +
          `<g transform="translate(${mx} ${my}) rotate(${ang})"><rect x="-23" y="-9" width="46" height="18" class="dgm-res"/></g>` +
          T(lx, ly + 4, label, "dgm-num", "middle");
      };
      const node = (x, y, label, dx, dy, anchor) =>
        C(x, y, 5, "dgm-node") + T(x + dx, y + dy, label, "dgm-label", anchor);

      let body = "";
      let cir = "";
      if (stern) {
        const A = { x: 96, y: 74 }, B = { x: 188, y: 74 }, Cc = { x: 280, y: 74 }, N = { x: 188, y: 206 };
        cir += arrow(A.x, 42, B.x, 42, "dgm-ink", "dgm-head-ink", 7) + arrow(B.x, 42, A.x, 42, "dgm-ink", "dgm-head-ink", 7);
        cir += T(142, 34, `Außenleiterspannung U = ${nf(U, 0)} V`, "dgm-small", "middle");
        cir += res(A.x, A.y, N.x, N.y, "R");
        cir += res(B.x, B.y, N.x, N.y, "R");
        cir += res(Cc.x, Cc.y, N.x, N.y, "R");
        cir += node(A.x, A.y, "L1", -6, -12, "end") + node(B.x, B.y, "L2", 0, -12, "middle") + node(Cc.x, Cc.y, "L3", 6, -12, "start");
        cir += node(N.x, N.y, "N", 10, 4, "start");
        cir += TR(104, 276, SSUB("U", "Str", " ="), "dgm-small", "end");
        cir += svgFrac(130, 267, "U", "√3");
        cir += T(146, 276, `≈ ${nf(Ustr, 1)} V`, "dgm-small");
      } else {
        const A = { x: 96, y: 74 }, B = { x: 280, y: 74 }, Cc = { x: 188, y: 198 };
        cir += arrow(A.x, 42, B.x, 42, "dgm-ink", "dgm-head-ink", 7) + arrow(B.x, 42, A.x, 42, "dgm-ink", "dgm-head-ink", 7);
        cir += T(188, 34, `Außenleiterspannung U = ${nf(U, 0)} V`, "dgm-small", "middle");
        cir += res(A.x, A.y, B.x, B.y, "R");
        cir += res(B.x, B.y, Cc.x, Cc.y, "R");
        cir += res(Cc.x, Cc.y, A.x, A.y, "R");
        cir += node(A.x, A.y, "L1", -8, -10, "end") + node(B.x, B.y, "L2", 8, -10, "start") + node(Cc.x, Cc.y, "L3", 0, 20, "middle");
        cir += TR(188, 272, SSUB("U", "Str", ` = U = ${nf(Ustr, 0)} V`), "dgm-small", "middle");
      }
      body += `<g transform="translate(140 0)">${cir}</g>`;
      const beta = (((t / 4) * 2 * Math.PI) % (4 * Math.PI) + 4 * Math.PI) % (4 * Math.PI);

      // Sinuskurven links (wie beim Einphasen-Diagramm)
      const cx0 = 100, cx1 = 396, cyc = 452, camp = 56, cspan = cx1 - cx0;
      const xOf = (th) => cx0 + (th / (4 * Math.PI)) * cspan;
      body += T(cx0, 322, "Sinuskurven der Außenleiterspannungen", "dgm-label");
      const phases = [
        { shift: 0, cls: "dgm-sin-p1", dot: "dgm-dot-p1", num: "dgm-num-u", label: "u12(t)" },
        { shift: (2 * Math.PI) / 3, cls: "dgm-sin-p2", dot: "dgm-dot-p2", num: "dgm-num-i", label: "u23(t)" },
        { shift: (4 * Math.PI) / 3, cls: "dgm-sin-p3", dot: "dgm-dot-p3", num: "dgm-num-p3", label: "u31(t)" },
      ];
      phases.forEach((ph, i) => {
        const lx = cx0 + i * 104;
        body += L(lx, 344, lx + 22, 344, ph.cls) + T(lx + 27, 348, ph.label, ph.num);
      });
      body += R(cx0 - 6, cyc - camp - 8, cspan + 12, 2 * camp + 16, "dgm-frame");
      body += L(cx0, cyc, cx1, cyc, "dgm-axis") + L(cx0, cyc - camp, cx0, cyc + camp, "dgm-axis");
      [0, 0.25, 0.5, 0.75, 1].forEach((frac) => {
        const x = xOf(frac * 4 * Math.PI);
        body += L(x, cyc - camp, x, cyc + camp, "dgm-grid");
      });
      [["0", 0], ["T/2", Math.PI], ["T", 2 * Math.PI], ["3T/2", 3 * Math.PI], ["2T", 4 * Math.PI]].forEach(([lab, th]) => {
        body += T(xOf(th), cyc + camp + 18, lab, "dgm-small", "middle");
      });
      body += T(cx0 - 8, cyc + 3.5, "0", "dgm-small", "end");
      const curve = (shift) => {
        const pts = [];
        for (let i = 0; i <= 200; i++) {
          const th = (4 * Math.PI * i) / 200;
          pts.push(`${xOf(th).toFixed(1)} ${(cyc - camp * Math.sin(th - shift)).toFixed(1)}`);
        }
        return "M" + pts.join(" L");
      };
      // Strom ist die Zeitreferenz; die Spannungen eilen ihm um φ vor (φ > 0: induktiv)
      phases.forEach((ph) => { body += P(curve(ph.shift - phi), ph.cls); });

      if (v.labUhat) {
        const y = cyc - camp;
        body += L(cx0, y, cx1, y, "dgm-guide");
        body += T(cx0 - 8, y + 3.5, `û = ${nf(Uhat, 1)} V`, "dgm-num-u", "end");
      }
      if (v.labUeff) {
        const y = cyc - camp / Math.SQRT2;
        body += L(cx0, y, cx1, y, "dgm-guide");
        body += TR(cx0 - 8, y + 3.5, SSUB("U", "eff", ` = ${nf(U, 0)} V`), "dgm-num-u", "end");
      }
      if (v.labUss) {
        const xA = cx1 + 14;
        body += L(cx1, cyc - camp, xA + 4, cyc - camp, "dgm-guide");
        body += L(cx1, cyc + camp, xA + 4, cyc + camp, "dgm-guide");
        body += arrow(xA, cyc - camp, xA, cyc + camp, "dgm-ink", "dgm-head-ink", 5);
        body += arrow(xA, cyc + camp, xA, cyc - camp, "dgm-ink", "dgm-head-ink", 5);
        body += TR(xA + 16, cyc, `${USYM} = ${nf(Uss, 1)} V`, "dgm-num-u", "middle", `transform="rotate(-90 ${xA + 16} ${cyc})"`);
      }
      const xCur = xOf(beta);
      body += L(xCur, cyc - camp - 6, xCur, cyc + camp + 6, "dgm-guide");
      phases.forEach((ph) => {
        body += C(xCur.toFixed(1), (cyc - camp * Math.sin(beta + phi - ph.shift)).toFixed(1), 3.6, ph.dot);
      });
      body += T(cx0, 556, `120° ≙ T/3 = ${nf(Tms / 3, 2)} ms bei f = ${nf(f, 0)} Hz`, "dgm-small");

      // Zeigerbild rechts, synchron mit den Kurven rotierend (wie beim Einphasen-Diagramm)
      const pcx = 520, pcy = 452, pr = 66;
      body += T(pcx, 322, "Zeigerbild: Strangströme", "dgm-label", "middle");
      body += C(pcx, pcy, pr, "dgm-ref");
      const aU1 = beta + phi;
      const uDx = Math.cos(aU1), uDy = -Math.sin(aU1);
      const uTipR = pr * 0.86;
      body += arrow(pcx, pcy, pcx + uDx * uTipR, pcy + uDy * uTipR, "dgm-phasor-u", "dgm-head-ink", 7);
      // U₁-Beschriftung seitlich am Pfeil: rotiert ruhig mit, ohne Anker-Sprung
      const uLabR = uTipR + 8, uLabOff = 10;
      body += T((pcx + uDx * uLabR + uDy * uLabOff).toFixed(1), (pcy + uDy * uLabR - uDx * uLabOff + 3).toFixed(1), "U₁", "dgm-num", "middle");
      const labels = ["I₁", "I₂", "I₃"];
      const strokeCls = ["dgm-phasor-i1", "dgm-phasor-i2", "dgm-phasor-i3"];
      const headCls = ["dgm-head-p1", "dgm-head-p2", "dgm-head-p3"];
      const numCls = ["dgm-num-u", "dgm-num-i", "dgm-num-p3"];
      const shifted = [0, (-2 * Math.PI) / 3, (-4 * Math.PI) / 3].map((off) => beta + off);
      shifted.forEach((a, i) => {
        const tx = pcx + Math.cos(a) * pr, ty = pcy - Math.sin(a) * pr;
        body += arrow(pcx, pcy, tx.toFixed(1), ty.toFixed(1), strokeCls[i], headCls[i], 7);
        const lx = pcx + Math.cos(a) * (pr + 16);
        const ly = pcy - Math.sin(a) * (pr + 16) + 3.5;
        body += T(lx.toFixed(1), ly.toFixed(1), labels[i], numCls[i], "middle");
      });
      if (phiDeg !== 0) {
        const lo = Math.min(aU1, shifted[0]), hi = Math.max(aU1, shifted[0]), arP = 34;
        let arc = "";
        for (let k = 0; k <= 16; k++) {
          const ang = lo + ((hi - lo) * k) / 16;
          arc += (k ? " L" : "M") + (pcx + Math.cos(ang) * arP).toFixed(1) + " " + (pcy - Math.sin(ang) * arP).toFixed(1);
        }
        body += P(arc, "dgm-guide-warn");
        const mid = (lo + hi) / 2;
        body += T((pcx + Math.cos(mid) * (arP + 10)).toFixed(1), (pcy - Math.sin(mid) * (arP + 10) + 3).toFixed(1), "φ", "dgm-tiny", "middle");
      }
      {
        const a1 = shifted[0], a2 = shifted[1], ar = 22;
        let arc = "";
        for (let k = 0; k <= 12; k++) {
          const ang = a1 + ((a2 - a1) * k) / 12;
          arc += (k ? " L" : "M") + (pcx + Math.cos(ang) * ar).toFixed(1) + " " + (pcy - Math.sin(ang) * ar).toFixed(1);
        }
        body += P(arc, "dgm-guide-warn");
        const am = a1 + (a2 - a1) / 2;
        body += T((pcx + Math.cos(am) * (ar + 13)).toFixed(1), (pcy - Math.sin(am) * (ar + 13) + 4).toFixed(1), "120°", "dgm-tiny", "middle");
      }
      body += C(pcx, pcy, 3.2, "dgm-node");
      body += TR(pcx, 552, SSUB("I", "Str", ` = ${nf(Istr, 2)} A`), "dgm-num", "middle");
      body += T(pcx, 570, `φ = ${nfU(phiDeg, 0)}° (${phiRel})`, "dgm-small", "middle");

      // Generator, Kabel mit Elektronen, Last je Strang und Voltmeter
      const gx2 = 100, gy2 = 695, gr2 = 42, wireX0 = 307, wireX1 = 353, wireEnd = 420;
      const wy = [661, 695, 729];
      const shifts = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
      const wireCls = ["dgm-wire-c1", "dgm-wire-c2", "dgm-wire-c3"];
      const phaseLbl = ["L1", "L2", "L3"];
      body += T(100, 600, `Generator, Kabel mit Elektronen, Last (${info.name}) und Voltmeter`, "dgm-small");
      body += generator(gx2, gy2, gr2, aU1, true, false);
      wy.forEach((y, i) => {
        const dy = y - gy2;
        const sx = gx2 + Math.sqrt(gr2 * gr2 - dy * dy) + 2;
        const mid = (wireX0 + wireX1) / 2;
        body += L(sx.toFixed(1), y, wireX0, y, `dgm-wire ${wireCls[i]}`);
        body += L(wireX1, y, wireEnd, y, `dgm-wire ${wireCls[i]}`);
        if (info.kind === "coil") {
          body += coilH(wireX0, wireX1, y);
          // Feldkugeln wandern mit dem Strangstrom von der Spule weg
          const curPhase = beta - shifts[i];
          for (let k = 0; k < 2; k++) {
            const ep = (((curPhase / (2 * Math.PI) + k * 0.5) % 1) + 1) % 1;
            const bx = mid + (k ? 9 : -9);
            body += C(bx.toFixed(1), (y - 8 - 5 - 13 * ep).toFixed(1), (2.9 - 1.7 * ep).toFixed(2), "dgm-field-ball", `opacity="${(1 - 0.6 * ep).toFixed(2)}"`);
          }
        } else if (info.kind === "cap") {
          body += capH(wireX0, wireX1, y);
          // Ladung folgt der Strangspannung: Elektronen sammeln sich auf der negativen Platte
          const q = Math.sin(beta + phi - shifts[i]);
          const nCap = Math.round(3 * Math.abs(q));
          const px = mid + (q > 0 ? 2.5 : -2.5);
          for (let j = 0; j < nCap; j++) {
            body += C(px.toFixed(1), (y + (j - (nCap - 1) / 2) * 5.5).toFixed(1), 1.7, "dgm-charge-ball");
          }
        } else {
          body += L(wireX0, y, wireX0 + 7, y, "dgm-load-sym") + R(wireX0 + 7, y - 8, 32, 16, "dgm-res") + L(wireX0 + 39, y, wireX1, y, "dgm-load-sym");
        }
        const sl = 12 * Math.sin(beta - shifts[i]);
        [180, 214, 248, 282].forEach((bx) => {
          body += C((bx + sl).toFixed(1), y, 3.4, "dgm-electron");
        });
        body += C(wireEnd, y, 3.5, "dgm-node");
        body += T(154, y - 8, phaseLbl[i], "dgm-tiny");
      });
      // Voltmeter zwischen L1 und L2 (misst u12 ~ sin(β))
      const mx = 548, my = 678;
      const mxLead = mx - Math.sqrt(30 * 30 - (wy[0] - my) * (wy[0] - my));
      body += L(wireEnd, wy[0], mxLead.toFixed(1), wy[0], "dgm-wire") + L(wireEnd, wy[1], mxLead.toFixed(1), wy[1], "dgm-wire");
      body += voltmeter(mx, my, 30, Math.sin(beta + phi));
      body += T(gx2, 760, "Drehstrom-Generator", "dgm-small", "middle");
      body += T((wireX0 + wireX1) / 2, 760, `Last: ${info.name}`, "dgm-small", "middle");
      body += T(mx, 760, "Voltmeter", "dgm-small", "middle");

      const lagTxt = phiDeg > 0
        ? `eilen den Strangspannungen um $${nf(phiDeg, 0)}^\\circ$ nach (induktive Last, Spule)`
        : phiDeg < 0
          ? `eilen den Strangspannungen um $${nf(-phiDeg, 0)}^\\circ$ vor (kapazitive Last, Kondensator)`
          : "sind mit den Strangspannungen in Phase (rein ohmsche Last)";
      const fazit = `In ${stern ? "Sternschaltung" : "Dreieckschaltung"} gilt bei $U_{\\mathrm{eff}} = ${nf(U, 0)}\\ \\mathrm{V}$, $f = ${nf(f, 0)}\\ \\mathrm{Hz}$ und $\\varphi = ${nf(phiDeg, 0)}^\\circ$ ($\\cos\\varphi = ${nf(cosPhi, 2)}$, ${info.name}): $U_{\\mathrm{Str}} = ${stern ? "\\frac{U}{\\sqrt{3}}" : "U"} = ${nf(Ustr, 1)}\\ \\mathrm{V}$, $I_{\\mathrm{Str}} = ${nf(Istr, 2)}\\ \\mathrm{A}$, $I_L = ${nf(IL, 2)}\\ \\mathrm{A}$, $P = 3\\,U_{\\mathrm{Str}}I_{\\mathrm{Str}}\\cos\\varphi = ${nf(Pkw, 2)}\\ \\mathrm{kW}$ und $Q = 3\\,U_{\\mathrm{Str}}I_{\\mathrm{Str}}\\sin\\varphi = ${nf(Qkvar, 2)}\\ \\mathrm{kvar}$. Die drei Strangströme ${lagTxt}; die Außenleiterspannungen sind um $120^\\circ$ versetzt ($\\Delta t = T/3 = ${nf(Tms / 3, 2)}\\ \\mathrm{ms}$), mit $\\hat u = \\sqrt{2}\\,U_{\\mathrm{eff}} = ${nf(Uhat, 1)}\\ \\mathrm{V}$ und Spitze-Tal-Wert $\\underset{\\vee}{\\hat u} = 2\\hat u = ${nf(Uss, 1)}\\ \\mathrm{V}$. ${Math.abs(phiDeg) > 90 ? "Bei $|\\varphi| > 90^\\circ$ ist $\\cos\\varphi < 0$; die Wirkleistung wird zurückgespeist. " : ""}Bei gleichem $R$ nimmt die Dreieckschaltung die dreifache Leistung auf; ein für 230/400 V gewickelter Motor darf deshalb in Dreieck nur an 230 V Strangspannung (Stern-Dreieck-Anlauf: kurzzeitig) betrieben werden.`;
      return {
        svg: svg(640, 780, body, stern ? "Sternschaltung mit Generator, rotierendem Zeigerbild, drei Sinuskurven, Kabel mit Elektronen, Last und Voltmeter" : "Dreieckschaltung mit Generator, rotierendem Zeigerbild, drei Sinuskurven, Kabel mit Elektronen, Last und Voltmeter"),
        werte: [
          ["U_eff", `${nf(U, 0)} V`],
          ["û", `${nf(Uhat, 1)} V`],
          ["Spitze-Tal U_SS", `${nf(Uss, 1)} V`],
          ["f / T", `${nf(f, 0)} Hz / ${Ttxt} ms`],
          ["U_Str", `${nf(Ustr, 1)} V`],
          ["I_Str", `${nf(Istr, 2)} A`],
          ["I_L", `${nf(IL, 2)} A`],
          ["P", `${nf(Pkw, 2)} kW`],
          ["Q", `${nfU(Qkvar, 2)} kvar`],
          ["φ / cos φ", `${nfU(phiDeg, 0)}° / ${nf(cosPhi, 2)}`],
          ["Last", info.name],
        ],
        fazit,
      };
    },
    onUpdate(vals, fig) {
      syncPhiLabel(fig, vals.phi);
    },
  };

  /* ================= 5. Drehen ================= */
  DIAGRAMS.drehen = {
    titel: "Längsrunddrehen: Schnitttiefe, Vorschub und Schnittgeschwindigkeit",
    beschreibung: "Werkstückdurchmesser, Drehzahl, Vorschub und Zustellung verändern – Skizze und Kennwerte aktualisieren sich.",
    controls: [
      { id: "D", label: "Rohteil-Ø D", min: 40, max: 120, step: 5, value: 80, unit: " mm" },
      { id: "ap", label: "Zustellung a_p", min: 0.5, max: 5, step: 0.5, value: 2, unit: " mm" },
      { id: "n", label: "Drehzahl n", min: 200, max: 2000, step: 50, value: 800, unit: " min⁻¹" },
      { id: "f", label: "Vorschub f", min: 0.05, max: 0.5, step: 0.05, value: 0.2, unit: " mm/U" },
    ],
    render(v) {
      const D = v.D, d1 = D - 2 * v.ap;
      const vc = (Math.PI * D * v.n) / 1000;
      const vf = v.f * v.n;
      const A = v.ap * v.f;
      // Skizze schematisch: Zustellung mindestens 11 px sichtbar, Maße stehen als Zahlen daneben
      const cy = 150, rD = Math.max(30, D * 0.6), r1 = rD - Math.max(11, (D - d1) * 0.75);
      const xRawEnd = 330, xEnd = 552;
      let body = "";
      // Rohteil (links) und fertige Fläche (rechts)
      body += R(80, cy - rD, xRawEnd - 80, 2 * rD, "dgm-piece");
      body += R(xRawEnd, cy - r1, xEnd - xRawEnd, 2 * r1, "dgm-piece");
      body += L(88, cy, 590, cy, "dgm-centerline");
      // Schnitttiefe ap
      body += arrow(xRawEnd - 16, cy - rD, xRawEnd - 16, cy - r1, "dgm-warn", "dgm-head-warn", 6);
      body += arrow(xRawEnd - 16, cy - r1, xRawEnd - 16, cy - rD, "dgm-warn", "dgm-head-warn", 6);
      body += T(xRawEnd - 24, cy - rD - 8, `a_p = ${nf(v.ap, 1)} mm`, "dgm-num-warn", "end");
      // Werkzeug
      body += `<polygon points="${xRawEnd},${cy - r1} ${xRawEnd + 14},${cy - r1 - 30} ${xRawEnd + 44},${cy - r1 - 22} ${xRawEnd + 28},${cy - r1}" class="dgm-tool"/>`;
      body += T(xRawEnd + 50, cy - r1 - 26, "Drehmeißel", "dgm-small");
      // Vorschub f
      body += arrow(xRawEnd + 60, cy - r1 - 8, xRawEnd + 28, cy - r1 - 8, "dgm-accent", "dgm-head-accent", 7);
      body += T(xRawEnd + 64, cy - r1 - 4, `f = ${nf(v.f, 2)} mm/U`, "dgm-num");
      // Drehrichtung / vc
      const arcY = cy - rD - 12;
      body += P(`M150 ${arcY} A34 16 0 0 1 214 ${arcY}`, "dgm-accent");
      body += arrow(204, arcY + 6, 216, arcY + 1, "dgm-accent", "dgm-head-accent", 7);
      body += T(120, arcY + 4, `n = ${nf(v.n, 0)} min⁻¹`, "dgm-num", "end");
      body += T(576, 44, `v_c = ${nf(vc, 0)} m/min`, "dgm-num", "end");
      body += T(576, 60, `v_f = ${nf(vf, 0)} mm/min`, "dgm-num", "end");
      body += T(80, 36, "Spanungsquerschnitt A = a_p · f", "dgm-small");
      body += T(80, 52, `A = ${nf(A, 3)} mm²`, "dgm-num");
      const fazit = `Schnittgeschwindigkeit $v_c = \\pi D n / 1000 = ${nf(vc, 1)}\\ \\mathrm{m/min}$, Vorschubgeschwindigkeit $v_f = f n = ${nf(vf, 0)}\\ \\mathrm{mm/min}$. Die Zustellung $a_p$ halbiert den Durchmesserabtrag: $d_1 = D - 2a_p = ${nf(d1, 1)}\\ \\mathrm{mm}$.`;
      return {
        svg: svg(640, 292, body, "Drehen: Werkstück, Werkzeug und Schnittgrößen"),
        werte: [
          ["v_c", `${nf(vc, 1)} m/min`],
          ["v_f", `${nf(vf, 0)} mm/min`],
          ["A = a_p · f", `${nf(A, 3)} mm²`],
          ["Fertig-Ø d₁", `${nf(d1, 1)} mm`],
        ],
        fazit,
      };
    },
  };

  /* ================= 6. Sieblinie ================= */
  DIAGRAMS.sieblinie = {
    titel: "Sieblinie und Körnungsziffer",
    beschreibung: "Feinanteil zwischen grober Linie C und feiner Linie A verschieben – Durchgang, k und D_max ablesen.",
    controls: [
      { id: "fein", label: "Feinanteil (0 = grob C, 100 = fein A)", min: 0, max: 100, step: 5, value: 50, unit: " %" },
    ],
    render(v) {
      const sieves = [0.25, 0.5, 1, 2, 4, 8, 16, 31.5, 63];
      const passA = [6, 12, 24, 42, 68, 88, 100, 100, 100];
      const passC = [1.5, 4, 9, 22, 44, 72, 100, 100, 100];
      const t = v.fein / 100;
      const pass = passC.map((c, i) => c + (passA[i] - c) * t);
      const k = pass.reduce((s, p) => s + (100 - p), 0) / 100;
      const dmax = 16;
      const kOk = k >= 3.8 - 1e-9 && k <= 4.6 + 1e-9;
      const ok = kOk && dmax <= 16;

      const x0 = 64, x1 = 594, yTop = 54, yBot = 262;
      const xOf = (s) => x0 + (Math.log(s / 0.25) / Math.log(63 / 0.25)) * (x1 - x0);
      const yOf = (p) => yBot - (p / 100) * (yBot - yTop);
      let body = "";
      for (let p = 0; p <= 100; p += 25) {
        body += L(x0, yOf(p), x1, yOf(p), "dgm-grid");
        body += T(x0 - 8, yOf(p) + 3.5, `${p} %`, "dgm-small", "end");
      }
      sieves.forEach((s, i) => {
        const x = xOf(s);
        body += L(x, yTop, x, yBot, "dgm-grid");
        const lbl = s === 0.25 ? "0,25" : s === 31.5 ? "31,5" : String(s).replace(".", ",");
        body += T(x, yBot + 16, lbl, "dgm-small", "middle");
      });
      body += T(x0, yBot + 32, "Sieblochweite [mm]", "dgm-small");
      body += T(x0, 30, "Siebdurchgang", "dgm-label");
      body += L(x0, yTop, x0, yBot, "dgm-axis");
      body += L(x0, yBot, x1, yBot, "dgm-axis");

      const refPath = (arr) => "M" + arr.map((p, i) => `${xOf(sieves[i]).toFixed(1)} ${yOf(p).toFixed(1)}`).join(" L");
      body += P(refPath(passA), "dgm-ref");
      body += P(refPath(passC), "dgm-ref");
      body += T(xOf(0.5) - 4, yOf(passA[1]) - 8, "A", "dgm-small");
      body += T(xOf(0.5) + 4, yOf(passC[1]) + 12, "C", "dgm-small");
      const active = "M" + pass.map((p, i) => `${xOf(sieves[i]).toFixed(1)} ${yOf(p).toFixed(1)}`).join(" L");
      body += P(active, "dgm-accent");
      pass.forEach((p, i) => { body += C(xOf(sieves[i]), yOf(p), 3.2, "dgm-dot-accent"); });
      body += L(xOf(16), yTop, xOf(16), yBot, "dgm-guide-warn");
      body += T(xOf(16) + 6, yTop + 14, "D_max = 16 mm", "dgm-num-warn");

      const fazit = `Körnungsziffer $k = ${nf(k, 2)}$ (Forderung 3,8–4,6: ${kOk ? "erfüllt" : "<strong>nicht erfüllt</strong>"}), Größtkorn $D_{\\max} = 16\\ \\mathrm{mm}$. ${ok ? "Die Gesteinskörnung ist für die Bodenplatte <strong>geeignet</strong>." : "Die Gesteinskörnung erfüllt <strong>nicht beide Forderungen</strong>."}`;
      return {
        svg: svg(640, 302, body, "Sieblinie mit Regelsieblinien A und C"),
        werte: [
          ["Körnungsziffer k", `${nf(k, 2)}`],
          ["Größtkorn D_max", `${dmax} mm`],
          ["Bewertung", ok ? "geeignet" : "nicht geeignet"],
        ],
        fazit,
      };
    },
  };

  /* ================= 7. Passfeder ================= */
  const PASS_ROWS = [
    { d: 35, b: 10, h: 8, t1: 5.0 },
    { d: 41, b: 12, h: 8, t1: 5.0 },
    { d: 47, b: 14, h: 9, t1: 5.5 },
    { d: 54, b: 16, h: 10, t1: 6.0 },
    { d: 62, b: 18, h: 11, t1: 7.0 },
    { d: 70, b: 20, h: 12, t1: 7.5 },
  ];
  const PASS_MATS = {
    E295: { re: 275, rm: 470 },
    S235JR: { re: 235, rm: 360 },
    C45: { re: 305, rm: 580 },
    "EN-GJL-200": { re: null, rm: 160 },
  };
  function passPzul(werk) {
    const m = PASS_MATS[werk];
    const vals = [m.rm / 2.0];
    if (m.re !== null) vals.push(m.re / 1.5);
    return Math.min.apply(null, vals);
  }
  DIAGRAMS.passfeder = {
    titel: "Passfeder nach DIN 6885 / DIN 6892 Methode C",
    beschreibung: "Größe, Drehmoment, Länge und Werkstoffe ändern – Querschnitt, Flächenpressung und erforderliche Länge im Blick.",
    controls: [
      { id: "dRow", label: "Wellendurchmesser", typ: "select", value: "41", optionen: PASS_ROWS.map((r) => [String(r.d), `d = ${r.d} mm (b ${r.b} × h ${r.h}, t₁ ${nf(r.t1, 1)})`]) },
      { id: "Mt", label: "Drehmoment M_t", min: 200, max: 2400, step: 100, value: 1600, unit: " Nm" },
      { id: "l", label: "Passfederlänge l (Form B)", min: 40, max: 160, step: 5, value: 80, unit: " mm" },
      { id: "welle", label: "Werkstoff Welle", typ: "select", value: "E295", optionen: Object.keys(PASS_MATS).map((n) => [n, n]) },
      { id: "nabe", label: "Werkstoff Nabe", typ: "select", value: "S235JR", optionen: Object.keys(PASS_MATS).map((n) => [n, n]) },
    ],
    render(v) {
      const row = PASS_ROWS.find((r) => r.d === Number(v.dRow)) || PASS_ROWS[1];
      const htr = row.h - row.t1;
      const p = (2 * v.Mt * 1000) / (row.d * htr * v.l);
      const pw = passPzul(v.welle), pn = passPzul(v.nabe);
      const pzul = Math.min(pw, pn);
      const gov = pw <= pn ? `Welle (${v.welle})` : `Nabe (${v.nabe})`;
      const lreq = (2 * v.Mt * 1000) / (row.d * htr * pzul);
      const ok = p <= pzul + 1e-9;

      const cx = 155, cy = 158, rHub = 96, rShaft = 64;
      const shaftTop = cy - rShaft;
      const fusW = 26, fx = cx - fusW / 2;
      const ft1 = 13, fh = 28;
      const fusBottom = shaftTop + ft1;
      const fusTop = fusBottom - fh;
      let body = "";
      // Nabe und Welle
      body += C(cx, cy, rHub, "dgm-hub");
      body += C(cx, cy, rShaft, "dgm-shaft");
      body += L(cx - rHub - 12, cy, cx + rHub + 12, cy, "dgm-centerline");
      // Passfeder
      body += R(fx, fusTop, fusW, fh, "dgm-key");
      // Beschriftung
      body += T(cx, 46, "Nabe", "dgm-label", "middle");
      body += T(cx, cy + 4, "Welle", "dgm-label", "middle");
      body += T(cx, fusTop - 7, `b = ${row.b} mm`, "dgm-num", "middle");
      body += L(fx + fusW + 2, fusTop + 4, 258, 86, "dgm-guide");
      body += T(262, 89, `h = ${nf(row.h, 0)} mm`, "dgm-num");
      body += L(fx + fusW + 2, fusBottom - 4, 258, 110, "dgm-guide");
      body += T(262, 113, `t₁ = ${nf(row.t1, 1)} mm`, "dgm-num");
      body += T(cx, 272, `h_tr = h − t₁ = ${nf(htr, 1)} mm`, "dgm-small", "middle");

      // Balken rechts
      const bx = 350, bw = 220;
      const pMaxBar = Math.max(p, pzul) * 1.2;
      const pW = Math.max(2, (p / pMaxBar) * bw);
      const pzW = Math.max(2, (pzul / pMaxBar) * bw);
      body += T(bx, 94, "Flächenpressung [N/mm²]", "dgm-label");
      body += T(bx, 120, "vorhanden p", "dgm-small");
      body += T(bx + bw, 120, nf(p, 1), `dgm-num${ok ? "" : "-warn"}`, "end");
      body += R(bx, 126, bw, 18, "dgm-barbg");
      body += R(bx, 126, pW, 18, ok ? "dgm-bar-accent" : "dgm-bar-warn");
      body += T(bx, 172, `zulässig p_zul (${gov})`, "dgm-small");
      body += T(bx + bw, 172, nf(pzul, 1), "dgm-num", "end");
      body += R(bx, 178, bw, 18, "dgm-barbg");
      body += R(bx, 178, pzW, 18, "dgm-bar-muted");
      body += L(bx, 214, bx + bw, 214, "dgm-rule");
      body += T(bx, 236, `l_tr,erf = ${nf(lreq, 1)} mm`, "dgm-text");
      body += T(bx, 254, `gewählt (Form B): l = ${nf(v.l, 0)} mm`, "dgm-text");
      body += T(bx, 274, ok ? "Nachweis erfüllt" : "Nachweis nicht erfüllt", `dgm-num${ok ? "" : "-warn"}`);

      const fazit = `Maßgebend ist der schwächere Werkstoff: $p_{\\mathrm{zul}} = ${nf(pzul, 1)}\\ \\mathrm{N/mm^2}$ (${gov}). Die vorhandene Pressung beträgt $p = ${nf(p, 1)}\\ \\mathrm{N/mm^2}$ und liegt ${ok ? "unter" : "<strong>über</strong>"} $p_{\\mathrm{zul}}$; erforderliche tragende Länge $l_{\\mathrm{tr,erf}} = ${nf(lreq, 1)}\\ \\mathrm{mm}$ (Form B: $l_{\\mathrm{tr}} = l$). ${ok ? "Die Passfeder hält." : "Passfeder länger wählen, zwei Passfedern ($\\varphi=0{,}75$) oder größeren Querschnitt vorsehen."}`;
      return {
        svg: svg(640, 292, body, "Passfeder im Querschnitt mit Pressungsvergleich"),
        werte: [
          ["Passfeder b × h", `${row.b} × ${nf(row.h, 0)} mm`],
          ["p / p_zul", `${nf(p, 1)} / ${nf(pzul, 1)} N/mm²`],
          ["l_tr,erf", `${nf(lreq, 1)} mm`],
          ["vorhanden l_tr", `${nf(v.l, 0)} mm`],
        ],
        fazit,
      };
    },
  };

  /* ================= 8. Wälzlager ================= */
  DIAGRAMS.waelzlager = {
    titel: "Los-/Festlager und nominelle Lebensdauer",
    beschreibung: "Tragzahl, Belastung, Drehzahl und Lagerart verändern – Lebensdauer L₁₀ und L₁₀h sofort ablesen.",
    controls: [
      { id: "art", label: "Lagerart", typ: "select", value: "3", optionen: [["3", "Kugellager (p = 3)"], ["3.3333333333333335", "Rollenlager (p = 10/3)"]] },
      { id: "C", label: "Tragzahl C", min: 20, max: 80, step: 5, value: 45, unit: " kN" },
      { id: "P", label: "Belastung P", min: 2, max: 25, step: 1, value: 8, unit: " kN" },
      { id: "n", label: "Drehzahl n", min: 100, max: 3000, step: 50, value: 1450, unit: " min⁻¹" },
    ],
    render(v) {
      const p = Number(v.art);
      const ratio = v.C / v.P;
      const L10 = Math.pow(ratio, p); // in Mio. Umdrehungen
      const L10h = (L10 * 1e6) / (60 * v.n);
      const isRoll = p > 3;
      const y = 108;
      let body = "";
      // Welle
      body += L(54, y, 590, y, "dgm-beam");
      // Festlager
      const fx = 190, lx = 460;
      const bearing = (x) => {
        let b = "";
        b += R(x - 16, y - 30, 32, 10, "dgm-ink-fill");
        b += R(x - 16, y + 20, 32, 10, "dgm-ink-fill");
        b += C(x, y - 15, 5, "dgm-dot-accent") + C(x, y + 15, 5, "dgm-dot-accent");
        b += L(x - 16, y - 30, x - 16, y + 30, "dgm-axis");
        b += L(x + 16, y - 30, x + 16, y + 30, "dgm-axis");
        return b;
      };
      body += bearing(fx);
      body += bearing(lx);
      // Festlager: Axialanschläge
      body += R(fx - 26, y - 13, 7, 26, "dgm-bar-accent");
      body += R(fx + 19, y - 13, 7, 26, "dgm-bar-accent");
      body += T(fx, y + 58, "Festlager", "dgm-label", "middle");
      body += T(fx, y + 73, "fixiert axial, nimmt F_a auf", "dgm-small", "middle");
      body += T(lx, y + 58, "Loslager", "dgm-label", "middle");
      body += T(lx, y + 73, "stützt radial, verschiebbar", "dgm-small", "middle");
      // Loslager: Verschiebepfeile neben der Welle
      body += arrow(lx + 28, y + 32, lx + 64, y + 32, "dgm-accent", "dgm-head-accent", 7);
      body += arrow(lx + 64, y + 44, lx + 28, y + 44, "dgm-accent", "dgm-head-accent", 7);
      body += T(lx + 68, y + 42, "Wärmedehnung", "dgm-small");
      // Kräfte
      body += arrow(325, 36, 325, y - 22, "dgm-ink", "dgm-head-ink", 10);
      body += T(335, 46, "F_r", "dgm-label");
      body += arrow(112, y, 50, y, "dgm-ink", "dgm-head-ink", 10);
      body += T(74, y - 10, "F_a", "dgm-label", "middle");

      // Lebensdauer-Skala (log10 von 100 h bis 1 Mio. h)
      const gx0 = 150, gx1 = 566, gy = 246;
      const lmin = 2, lmax = 6;
      const lg = Math.log10(Math.max(100, Math.min(1e6, L10h)));
      const xg = gx0 + ((lg - lmin) / (lmax - lmin)) * (gx1 - gx0);
      body += T(64, 238, "L₁₀h (log)", "dgm-label");
      body += L(gx0, gy, gx1, gy, "dgm-axis");
      [2, 3, 4, 5, 6].forEach((dec) => {
        const x = gx0 + ((dec - lmin) / (lmax - lmin)) * (gx1 - gx0);
        body += L(x, gy - 5, x, gy + 5, "dgm-axis");
        const lbl = dec === 6 ? "1 Mio." : dec === 5 ? "100 000" : dec === 4 ? "10 000" : dec === 3 ? "1 000" : "100";
        body += T(x, gy + 19, lbl, "dgm-small", "middle");
      });
      body += C(xg, gy, 5, "dgm-dot-accent");
      body += T(Math.min(600, Math.max(110, xg)), gy - 12, `${L10h >= 10000 ? nf(L10h, 0) : nf(L10h, 1)} h`, "dgm-num", "middle");

      const fazit = `$L_{10} = (C/P)^p = (${nf(v.C, 0)}/${nf(v.P, 0)})^{${isRoll ? "10/3" : "3"}} \\approx ${nf(L10, 1)}$ Mio. Umdrehungen. Bei $n = ${nf(v.n, 0)}\\ \\mathrm{min^{-1}}$ ergibt sich $L_{10h} = ${nf(L10h, 0)}\\ \\mathrm{h}$ – 90 % der Lager erreichen mindestens diese Lebensdauer.`;
      return {
        svg: svg(640, 292, body, "Wellenlagerung mit Fest- und Loslager sowie Lebensdauerskala"),
        werte: [
          ["C / P", `${nf(ratio, 2)}`],
          ["p", isRoll ? "10/3" : "3"],
          ["L₁₀", `${nf(L10, 2)} Mio. U`],
          ["L₁₀h", `${nf(L10h, 0)} h`],
        ],
        fazit,
      };
    },
  };

  /* ================= 9. Getriebe ================= */
  DIAGRAMS.getriebe = {
    titel: "Geradverzahntes Stirnradgetriebe",
    beschreibung: "Zähnezahlen, Modul, Drehzahl und Leistung verändern – Übersetzung, Abmessungen und Zahnkräfte folgen.",
    controls: [
      { id: "z1", label: "Zähnezahl Ritzel z₁", min: 12, max: 30, step: 1, value: 18, unit: "" },
      { id: "z2", label: "Zähnezahl Rad z₂", min: 30, max: 80, step: 1, value: 54, unit: "" },
      { id: "m", label: "Modul m", typ: "select", value: "3", optionen: [["2", "2 mm"], ["3", "3 mm"], ["4", "4 mm"]] },
      { id: "n1", label: "Drehzahl n₁", min: 300, max: 3000, step: 50, value: 1450, unit: " min⁻¹" },
      { id: "P1", label: "Leistung P₁", min: 1, max: 30, step: 0.5, value: 7.5, unit: " kW" },
    ],
    render(v) {
      const m = Number(v.m), z1 = v.z1, z2 = v.z2;
      const d1 = m * z1, d2 = m * z2, a = (d1 + d2) / 2;
      const i = z2 / z1;
      const n2 = v.n1 / i;
      const M1 = (9550 * v.P1) / v.n1;
      const M2 = M1 * i * 0.97;
      const Ft = (2 * M1 * 1000) / d1;
      const Fr = Ft * Math.tan((20 * Math.PI) / 180);

      const add = m;
      const s = Math.min(320 / (a + 2 * add), 98 / (d2 / 2 + add), 80 / (d1 / 2 + add));
      const r1 = (d1 / 2) * s, r2 = (d2 / 2) * s, dPx = a * s, modPx = m * s;
      const cy = 150;
      const totalW = dPx + r1 + r2 + 2 * modPx;
      const start = 330 - totalW / 2;
      const c1 = start + r1 + modPx, c2 = c1 + dPx;
      let body = "";
      // Zahnkränze: Zahnfuß breiter als Zahnkopf, Rad 2 mit Lücke auf der Wirkungslinie
      const gearPath = (cx, r, z, phase) => {
        const ra = r + modPx, rf = Math.max(3, r - 1.25 * modPx);
        const pitch = (2 * Math.PI) / z;
        const pt = (ang, rad) => `${(cx + Math.cos(ang) * rad).toFixed(1)} ${(cy + Math.sin(ang) * rad).toFixed(1)}`;
        const pts = [];
        for (let k = 0; k < z; k++) {
          const a0 = phase + k * pitch;
          pts.push(pt(a0 - 0.30 * pitch, rf));
          pts.push(pt(a0 - 0.15 * pitch, ra));
          pts.push(pt(a0 + 0.15 * pitch, ra));
          pts.push(pt(a0 + 0.30 * pitch, rf));
          pts.push(pt(a0 + 0.5 * pitch, rf));
        }
        return "M" + pts.join(" L") + " Z";
      };
      body += P(gearPath(c1, r1, z1, 0), "dgm-gear");
      body += P(gearPath(c2, r2, z2, Math.PI + Math.PI / z2), "dgm-gear2");
      body += C(c1, cy, r1, "dgm-ref") + C(c2, cy, r2, "dgm-ref");
      body += L(c1, cy, c2, cy, "dgm-centerline");
      body += C(c1, cy, 4, "dgm-node") + C(c2, cy, 4, "dgm-node");
      body += T(c1 - r1 - 10, cy - 5, `z₁ = ${z1}`, "dgm-label", "end");
      body += T(c1 - r1 - 10, cy + 12, `d₁ = ${nf(d1, 0)} mm`, "dgm-small", "end");
      body += T(c2, cy - 10, `z₂ = ${z2}`, "dgm-label", "middle");
      body += T(c2, cy + 20, `d₂ = ${nf(d2, 0)} mm`, "dgm-small", "middle");
      // Drehrichtungspfeile: Ritzel im Uhrzeigersinn, Rad gegenläufig
      body += arcArrow(c1, cy, r1 + modPx + 12, -120, -60, 1, "dgm-accent", "dgm-head-accent", 11);
      body += arcArrow(c2, cy, r2 + modPx + 12, -60, -120, 0, "dgm-accent", "dgm-head-accent", 11);
      // Kräfte im Eingriffspunkt: kräftige Pfeile, Beschriftung außerhalb der Zähne
      const px = c1 + r1;
      body += C(px, cy, 3.8, "dgm-dot-warn");
      const ftTop = cy - 52, frRight = px + 60;
      body += arrow(px, cy - 5, px, ftTop, "dgm-warn dgm-force", "dgm-head-warn", 11);
      body += T(px, ftTop - 7, "F_t", "dgm-num-warn", "middle");
      body += arrow(px + 4, cy, frRight, cy, "dgm-ink dgm-force", "dgm-head-ink", 11);
      body += L(px + 44, cy - 2, px + 44, cy - 5, "dgm-guide");
      body += T(px + 44, cy - 11, "F_r", "dgm-num", "middle");
      // Achsabstand
      const yA = 272;
      body += L(c1, cy + r1 + modPx + 8, c1, yA + 5, "dgm-guide");
      body += L(c2, cy + r2 + modPx + 8, c2, yA + 5, "dgm-guide");
      body += arrow(c1, yA, c2, yA, "dgm-ink", "dgm-head-ink", 5) + arrow(c2, yA, c1, yA, "dgm-ink", "dgm-head-ink", 5);
      body += T((c1 + c2) / 2, yA - 7, `a = ${nf(a, 1)} mm`, "dgm-num", "middle");

      const eta = 0.97;
      const fazit = `Übersetzung $i = z_2/z_1 = ${nf(i, 2)}$, Abtriebsdrehzahl $n_2 = ${nf(n2, 0)}\\ \\mathrm{min^{-1}}$, Achsabstand $a = ${nf(a, 1)}\\ \\mathrm{mm}$. Bei $P_1 = ${nf(v.P1, 1)}\\ \\mathrm{kW}$ gilt $M_1 = ${nf(M1, 1)}\\ \\mathrm{Nm}$, $M_2 = M_1\\,i\\,\\eta \\approx ${nf(M2, 1)}\\ \\mathrm{Nm}$ (mit $\\eta=${nf(eta, 2)}$), $F_t = ${nf(Ft, 0)}\\ \\mathrm{N}$ und $F_r = F_t\\tan 20^\\circ \\approx ${nf(Fr, 0)}\\ \\mathrm{N}$.`;
      return {
        svg: svg(640, 302, body, "Stirnradgetriebe mit zwei kämmenden Zahnrädern"),
        werte: [
          ["Übersetzung i", nf(i, 2)],
          ["n₂", `${nf(n2, 0)} min⁻¹`],
          ["Achsabstand a", `${nf(a, 1)} mm`],
          ["F_t / F_r", `${nf(Ft, 0)} / ${nf(Fr, 0)} N`],
        ],
        fazit,
      };
    },
  };

  /* ================= 9b. Getriebe-Nahansicht ================= */
  let gearNahAngle = 0;
  DIAGRAMS.getriebe_nah = {
    titel: "Zahneingriff im Detail",
    beschreibung: "Nahansicht zweier kämmender Zähne – mit Maus oder Finger ein Rad drehen, das andere läuft gegenläufig mit; der Wälzpunkt ist fest markiert, der Kontaktpunkt wandert auf der Eingriffslinie.",
    controls: [],
    interactive: true,
    render() {
      const z1 = 12, z2 = 16, r1 = 96, r2 = 128, mod = 16, gearCy = 180, c1x = 150, c2x = 374;
      const th1 = gearNahAngle;
      const th1r = (th1 * Math.PI) / 180;
      const th2r = -th1r * (z1 / z2);
      // Eingriffslinie (20° zur Teilkreistangente) und aktueller Kontaktpunkt
      const alpha = (20 * Math.PI) / 180;
      const rb1 = r1 * Math.cos(alpha), rb2 = r2 * Math.cos(alpha);
      const g1 = Math.sqrt((r1 + mod) * (r1 + mod) - rb1 * rb1) - r1 * Math.sin(alpha);
      const g2 = Math.sqrt((r2 + mod) * (r2 + mod) - rb2 * rb2) - r2 * Math.sin(alpha);
      const ux = Math.sin(alpha), uy = Math.cos(alpha);
      const pitch1 = (2 * Math.PI) / z1;
      const thFlank0 = -0.22 * pitch1;
      const thetaStart = thFlank0 - g2 / rb1;
      const phiC = ((((th1 * Math.PI) / 180) - thetaStart) % pitch1 + pitch1) % pitch1;
      const fallbackS = -g2 + (g1 + g2) * (phiC / pitch1);
      const gearPath = (r, z, phase) => {
        const ra = r + mod, rf = r - 1.25 * mod;
        const pitch = (2 * Math.PI) / z;
        const pt = (ang, rad) => `${(Math.cos(ang) * rad).toFixed(1)} ${(Math.sin(ang) * rad).toFixed(1)}`;
        const pts = [];
        for (let k = 0; k < z; k++) {
          const a0 = phase + k * pitch;
          pts.push(pt(a0 - 0.30 * pitch, rf));
          pts.push(pt(a0 - 0.22 * pitch, r));
          pts.push(pt(a0 - 0.15 * pitch, ra));
          pts.push(pt(a0 + 0.15 * pitch, ra));
          pts.push(pt(a0 + 0.22 * pitch, r));
          pts.push(pt(a0 + 0.30 * pitch, rf));
          pts.push(pt(a0 + 0.5 * pitch, rf));
        }
        return "M" + pts.join(" L") + " Z";
      };
      let body = "";
      body += `<g transform="translate(${c1x} ${gearCy}) rotate(${th1.toFixed(2)})">${P(gearPath(r1, z1, 0), "dgm-gear")}</g>`;
      body += `<g transform="translate(${c2x} ${gearCy}) rotate(${((th2r * 180) / Math.PI).toFixed(2)})">${P(gearPath(r2, z2, Math.PI + Math.PI / z2), "dgm-gear2")}</g>`;
      body += C(c1x, gearCy, r1, "dgm-ref") + C(c2x, gearCy, r2, "dgm-ref");
      body += C(c1x, gearCy, 16, "dgm-shaft") + C(c2x, gearCy, 16, "dgm-shaft");
      body += C(c1x, gearCy, 4, "dgm-node") + C(c2x, gearCy, 4, "dgm-node");
      body += T(c1x, gearCy + 4, "1", "dgm-label", "middle");
      body += T(c2x, gearCy + 4, "2", "dgm-label", "middle");

      // Fester Wälzpunkt: Berührpunkt der beiden Teilkreise
      const px0 = c1x + r1, py0 = gearCy;
      // Kontaktpunkt: Schnitt der aktuell treibenden Ritzelflanke mit der Eingriffslinie
      const c1r = Math.cos(th1r), s1r = Math.sin(th1r);
      const pinionPt = (ang, rad) => {
        const lx = Math.cos(ang) * rad, ly = Math.sin(ang) * rad;
        return [c1x + lx * c1r - ly * s1r, gearCy + lx * s1r + ly * c1r];
      };
      const flankOnAction = (a, b) => {
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const det = ux * dy - uy * dx;
        if (Math.abs(det) < 1e-9) return null;
        const qx = a[0] - px0, qy = a[1] - py0;
        const t = (qx * uy - ux * qy) / det;
        const s = (qx * dy - dx * qy) / det;
        return t >= -1e-6 && t <= 1 + 1e-6 ? s : null;
      };
      const ra1 = r1 + mod, rf1 = r1 - 1.25 * mod, flankHits = [];
      for (let k = 0; k < z1; k++) {
        const a0 = k * pitch1;
        const pPitch = pinionPt(a0 + 0.22 * pitch1, r1);
        const pTip = pinionPt(a0 + 0.15 * pitch1, ra1);
        const pRoot = pinionPt(a0 + 0.30 * pitch1, rf1);
        [pTip, pRoot].forEach((pEnd) => {
          const s = flankOnAction(pPitch, pEnd);
          if (s !== null && s >= -g2 - 8 && s <= g1 + 8) flankHits.push(s);
        });
      }
      const contactS = flankHits.length ? Math.max(...flankHits) : fallbackS;
      const ax1 = px0 - ux * (g2 + 10), ay1 = py0 - uy * (g2 + 10);
      const ax2 = px0 + ux * (g1 + 10), ay2 = py0 + uy * (g1 + 10);
      body += L(ax1.toFixed(1), ay1.toFixed(1), ax2.toFixed(1), ay2.toFixed(1), "dgm-action-line");
      body += L(px0, 62, px0, py0 - 9, "dgm-leader");
      body += C(px0, py0, 4.6, "dgm-node");
      body += T(px0, 54, "Wälzpunkt (fest)", "dgm-small", "middle");
      // Bewegter Kontaktpunkt (immer genau einer)
      body += C((px0 + ux * contactS).toFixed(1), (py0 + uy * contactS).toFixed(1), 4.3, "dgm-contact-pt");
      body += T(12, 20, "Ritzel z₁ = 12", "dgm-label");
      body += T(628, 20, "Rad z₂ = 16", "dgm-label", "end");
      body += T(320, 346, "Ziehen zum Drehen (Maus oder Finger)", "dgm-small", "middle");
      body += C(182, 366, 4.2, "dgm-contact-pt") + T(190, 370, "Kontaktpunkt (bewegt)", "dgm-small");
      body += L(352, 366, 372, 366, "dgm-action-line") + T(378, 370, "Eingriffslinie", "dgm-small");

      const fazit = `Die Teilkreise berühren sich im festen Wälzpunkt, unabhängig von der Drehung. Genau ein markierter Kontaktpunkt sitzt auf der jeweils treibenden Zahnflanke des Ritzels und wandert dort entlang der Eingriffslinie (unter $\\alpha=20^\\circ$ zur Teilkreistangente), bis er zum nächsten Zahnpaar springt. Das Ritzel ($z_1=12$) und das Rad ($z_2=16$) drehen gegenläufig; die Übersetzung ist $i=z_2/z_1=${nf(z2 / z1, 2)}$.`;
      return {
        svg: svg(640, 384, body, "Nahansicht zweier kämmender Zahnräder mit fest markiertem Wälzpunkt, beweglichem Kontaktpunkt und Eingriffslinie"),
        werte: [
          ["Zähnezahl z₁ / z₂", `${z1} / ${z2}`],
          ["Übersetzung i", nf(z2 / z1, 2)],
          ["Eingriffswinkel α", "20°"],
        ],
        fazit,
      };
    },
    setup(fig, svgBox, api) {
      const W = 640, H = 384;
      const toSvg = (clientX, clientY) => {
        const s = svgBox.querySelector("svg");
        if (!s) return null;
        const r = s.getBoundingClientRect();
        return { x: ((clientX - r.left) / r.width) * W, y: ((clientY - r.top) / r.height) * H };
      };
      let drag = null;
      svgBox.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        const p = toSvg(e.clientX, e.clientY);
        if (!p) return;
        e.preventDefault();
        try { svgBox.setPointerCapture(e.pointerId); } catch (err) { /* Safari-Fallback */ }
        const pinion = p.x < 262;
        const cx = pinion ? 150 : 374;
        drag = { id: e.pointerId, pinion, cx, ang: Math.atan2(p.y - 180, p.x - cx) };
        svgBox.classList.add("is-dragging");
      });
      svgBox.addEventListener("pointermove", (e) => {
        if (!drag || drag.id !== e.pointerId) return;
        const p = toSvg(e.clientX, e.clientY);
        if (!p) return;
        e.preventDefault();
        const ang = Math.atan2(p.y - 180, p.x - drag.cx);
        let d = ((ang - drag.ang) * 180) / Math.PI;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        drag.ang = ang;
        gearNahAngle += drag.pinion ? d : -d * (16 / 12);
        gearNahAngle = ((gearNahAngle % 4320) + 4320) % 4320;
        api.redrawSvg();
      });
      const end = (e) => {
        if (!drag || drag.id !== e.pointerId) return;
        drag = null;
        svgBox.classList.remove("is-dragging");
      };
      svgBox.addEventListener("pointerup", end);
      svgBox.addEventListener("pointercancel", end);
      svgBox.addEventListener("mousedown", (e) => { if (e.button === 0) e.preventDefault(); });
      svgBox.addEventListener("selectstart", (e) => e.preventDefault());
      svgBox.addEventListener("dragstart", (e) => e.preventDefault());
    },
  };

  /* ================= 10. Bewehrung ================= */
  DIAGRAMS.bewehrung = {
    titel: "Bewehrungsquerschnitt eines Stahlbetonbalkens",
    beschreibung: "Querschnitt, Stabanzahl und Durchmesser verändern – Bewehrungsfläche, Hebelarm und lichte Weite prüfen.",
    controls: [
      { id: "b", label: "Breite b", min: 20, max: 40, step: 1, value: 30, unit: " cm" },
      { id: "h", label: "Höhe h", min: 30, max: 70, step: 1, value: 50, unit: " cm" },
      { id: "nBars", label: "Anzahl Längsstäbe", min: 2, max: 6, step: 1, value: 3, unit: "" },
      { id: "dia", label: "Stabdurchmesser", typ: "select", value: "16", optionen: [["10", "⌀ 10 mm"], ["12", "⌀ 12 mm"], ["14", "⌀ 14 mm"], ["16", "⌀ 16 mm"], ["20", "⌀ 20 mm"]] },
    ],
    render(v) {
      const b = v.b, h = v.h, n = v.nBars, dia = Number(v.dia);
      const cNom = 3.5, dB = 0.8;
      const barD = dia / 10; // cm
      const barR = barD / 2;
      const As = n * Math.PI * barD * barD / 4;
      const dEff = h - cNom - dB - barR;
      const edge = cNom + dB + barR;
      const centerDist = n > 1 ? (b - 2 * edge) / (n - 1) : 0;
      const clear = centerDist - barD;
      const minClear = Math.max(barD, 2.0);
      const fits = clear >= minClear - 1e-9;

      const cx = 175, cy = 148;
      const scale = Math.min(215 / b, 180 / h);
      const w = b * scale, hh = h * scale;
      const xL = cx - w / 2, yT = cy - hh / 2, xR = xL + w, yB = yT + hh;
      let body = defs("bew-dots", "dots");
      body += R(xL, yT, w, hh, "dgm-concrete", `fill="url(#bew-dots)"`);
      // Bügel
      const off = (cNom + dB / 2) * scale;
      body += `<rect x="${xL + off}" y="${yT + off}" width="${w - 2 * off}" height="${hh - 2 * off}" rx="5" class="dgm-stirrup"/>`;
      // Längsstäbe
      const yBarCm = h - (cNom + dB + barR);
      const yBar = yT + yBarCm * scale;
      const rPx = Math.max(3, barR * scale);
      for (let k = 0; k < n; k++) {
        const xCm = outerX(k);
        const xPx = xL + xCm * scale;
        body += C(xPx, yBar, rPx, "dgm-rebar");
      }
      function outerX(k) {
        if (n === 1) return b / 2;
        const xStart = edge;
        return xStart + (k * (b - 2 * edge)) / (n - 1);
      }
      // Bemaßung b
      body += L(xL, yB + 8, xL, yB + 30, "dgm-guide");
      body += L(xR, yB + 8, xR, yB + 30, "dgm-guide");
      body += arrow(xL, yB + 22, xR, yB + 22, "dgm-ink", "dgm-head-ink", 5) + arrow(xR, yB + 22, xL, yB + 22, "dgm-ink", "dgm-head-ink", 5);
      body += T(cx, yB + 40, `b = ${nf(b, 0)} cm`, "dgm-num", "middle");
      // Bemaßung h
      body += L(xR + 8, yT, xR + 28, yT, "dgm-guide");
      body += L(xR + 8, yB, xR + 28, yB, "dgm-guide");
      body += arrow(xR + 20, yT, xR + 20, yB, "dgm-ink", "dgm-head-ink", 5) + arrow(xR + 20, yB, xR + 20, yT, "dgm-ink", "dgm-head-ink", 5);
      body += T(xR + 8, yT - 8, `h = ${nf(h, 0)} cm`, "dgm-num");
      // Wirksame Höhe d
      body += L(xL - 8, yT, xL - 26, yT, "dgm-guide");
      body += L(xL - 8, yBar, xL - 26, yBar, "dgm-guide");
      body += arrow(xL - 18, yT, xL - 18, yBar, "dgm-accent", "dgm-head-accent", 5) + arrow(xL - 18, yBar, xL - 18, yT, "dgm-accent", "dgm-head-accent", 5);
      body += T(xL - 26, (yT + yBar) / 2, `d = ${nf(dEff, 1)} cm`, "dgm-num", "middle",
        `transform="rotate(-90 ${xL - 26} ${(yT + yBar) / 2})"`);
      // Beschriftung rechts
      body += T(372, 86, "As,vorh", "dgm-label");
      body += T(372, 112, `${nf(As, 2)} cm²`, "dgm-big");
      body += T(372, 146, `Gewählt: ${n} × ⌀ ${dia} mm`, "dgm-text");
      body += T(372, 166, `wirksame Höhe d = ${nf(dEff, 1)} cm`, "dgm-text");
      body += T(372, 186, `lichte Weite e = ${nf(clear, 2)} cm`, "dgm-text");
      body += T(372, 206, `erforderlich e ≥ ${nf(minClear, 1)} cm`, "dgm-small");
      body += T(372, 232, fits ? "Anordnung passt in eine Lage" : "zu eng – mehr Lage / größerer Querschnitt", `dgm-num${fits ? "" : "-warn"}`);

      const fazit = `Vorhandene Bewehrung $A_{s,\\mathrm{vorh}} = ${nf(As, 2)}\\ \\mathrm{cm^2}$ (${n} × ⌀ ${dia} mm), wirksame Höhe $d = h - c_{\\mathrm{nom}} - \\varnothing_{\\mathrm{B\\ddot u}gel} - \\frac12\\varnothing_{\\mathrm{Stab}} = ${nf(dEff, 1)}\\ \\mathrm{cm}$. ${fits ? "Die Stäbe finden mit ausreichender lichter Weite in einer Lage Platz." : "Die Stäbe sind zu eng angeordnet ($e &lt; \\max(\\varnothing;\\ 2\\ \\mathrm{cm})$): größeren Querschnitt, kleinere Durchmesser oder zwei Lagen vorsehen."}`;
      return {
        svg: svg(640, 292, body, "Bewehrungsquerschnitt mit Längsstäben, Bügel und Maßen"),
        werte: [
          ["A_s,vorh", `${nf(As, 2)} cm²`],
          ["wirksame Höhe d", `${nf(dEff, 1)} cm`],
          ["lichte Weite e", `${nf(clear, 2)} cm`],
          ["Anordnung", fits ? "passt" : "zu eng"],
        ],
        fazit,
      };
    },
  };

  /* ================= Initialisierung ================= */
  function controlHtml(c) {
    if (c.typ === "details") {
      return `<details class="dgm-details"><summary>${fmtHtml(c.label)}</summary><div class="dgm-details-body">${c.children.map(controlHtml).join("")}</div></details>`;
    }
    if (c.typ === "layer") {
      const slot = c.slot ? ` data-slot="${c.slot}"` : "";
      return `<div class="dgm-layer-row"${slot}><span class="dgm-layer-name">${fmtHtml(c.label)}</span>${c.children.map(controlHtml).join("")}</div>`;
    }
    const slot = c.slot ? ` data-slot="${c.slot}"` : "";
    if (c.typ === "button") {
      return `<button type="button" class="dgm-btn" data-act="${esc(c.id)}">${fmtHtml(c.label)}</button>`;
    }
    if (c.typ === "check") {
      return `<label class="dgm-ctrl dgm-ctrl-check"${slot}><input type="checkbox" data-in="${esc(c.id)}"${c.value ? " checked" : ""}><span class="dgm-ctrl-label">${fmtHtml(c.label)}</span></label>`;
    }
    if (c.typ === "select") {
      const opts = c.optionen.map(([val, txt]) => `<option value="${esc(val)}"${String(val) === String(c.value) ? " selected" : ""}>${fmtHtml(txt)}</option>`).join("");
      return `<label class="dgm-ctrl"${slot}><span class="dgm-ctrl-label">${fmtHtml(c.label)}</span><select data-in="${c.id}" aria-label="${esc(plainFormel(c.label))}">${opts}</select></label>`;
    }
    const num = c.text
      ? `<input type="text" inputmode="decimal" class="dgm-num-in" data-in-num="${c.id}" value="${String(c.value).replace(".", ",")}" aria-label="${esc(plainFormel(c.label))}">`
      : `<output data-out="${c.id}"></output>`;
    return `<label class="dgm-ctrl"${slot}><span class="dgm-ctrl-label">${fmtHtml(c.label)}</span><span class="dgm-ctrl-row"><input type="range" data-in="${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}" aria-label="${esc(plainFormel(c.label))}" title="Doppelklick setzt den Standardwert">${num}</span></label>`;
  }

  function flatControls(list) {
    return list.flatMap((c) => (c.typ === "details" || c.typ === "layer" ? flatControls(c.children) : [c]));
  }

  /* Vergrößerungs-Overlay: ein Dialog für alle Diagramme, Zoomstand je Grafik getrennt. */
  let zoomUi = null;
  const ZOOM_STORE = "zsw-iw-zoom";
  const zoomByDiagram = (() => {
    try {
      const raw = localStorage.getItem(ZOOM_STORE);
      const o = raw ? JSON.parse(raw) : {};
      return o && typeof o === "object" ? o : {};
    } catch (e) { return {}; }
  })();
  const clampZoom = (z) => Math.min(3.5, Math.max(1, Number.isFinite(Number(z)) ? Number(z) : 1));
  const saveZoom = (key, val) => {
    if (!key) return;
    zoomByDiagram[key] = val;
    try { localStorage.setItem(ZOOM_STORE, JSON.stringify(zoomByDiagram)); } catch (e) { /* privater Modus */ }
  };
  function ensureZoom() {
    if (zoomUi) return zoomUi;
    const wrap = document.createElement("div");
    wrap.className = "diagramm-zoom";
    wrap.hidden = true;
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", "Diagramm vergrößert");
    wrap.innerHTML =
      `<div class="diagramm-zoom-panel">` +
        `<div class="diagramm-zoom-bar">` +
          `<span class="diagramm-zoom-title"></span>` +
          `<span class="diagramm-zoom-pct" aria-live="polite">100 %</span>` +
          `<div class="diagramm-zoom-tools">` +
            `<button type="button" data-zoom="out" aria-label="Verkleinern">−</button>` +
            `<button type="button" data-zoom="reset" aria-label="Originalgröße">1:1</button>` +
            `<button type="button" data-zoom="in" aria-label="Vergrößern">+</button>` +
            `<button type="button" data-zoom="close" aria-label="Schließen">×</button>` +
          `</div>` +
        `</div>` +
        `<div class="diagramm-zoom-viewport" tabindex="0"><div class="diagramm-zoom-stage"></div></div>` +
      `</div>`;
    document.body.appendChild(wrap);
    zoomUi = {
      wrap,
      title: wrap.querySelector(".diagramm-zoom-title"),
      pct: wrap.querySelector(".diagramm-zoom-pct"),
      viewport: wrap.querySelector(".diagramm-zoom-viewport"),
      stage: wrap.querySelector(".diagramm-zoom-stage"),
      zoom: 1,
      key: null,
      baseW: 640,
      svg: null,
      trigger: null,
    };
    const applyZoom = (keepCenter, anchor) => {
      const vp = zoomUi.viewport;
      const rect = vp.getBoundingClientRect();
      const relX = anchor ? anchor.x - rect.left : vp.clientWidth / 2;
      const relY = anchor ? anchor.y - rect.top : vp.clientHeight / 2;
      const fx = vp.scrollWidth ? (vp.scrollLeft + relX) / vp.scrollWidth : 0.5;
      const fy = vp.scrollHeight ? (vp.scrollTop + relY) / vp.scrollHeight : 0.5;
      zoomUi.pct.textContent = `${Math.round(zoomUi.zoom * 100)} %`;
      if (zoomUi.svg) zoomUi.svg.style.width = `${Math.round(zoomUi.baseW * zoomUi.zoom)}px`;
      if (keepCenter) {
        vp.scrollLeft = fx * vp.scrollWidth - relX;
        vp.scrollTop = fy * vp.scrollHeight - relY;
      }
      wrap.querySelector('[data-zoom="out"]').disabled = zoomUi.zoom <= 1;
      wrap.querySelector('[data-zoom="in"]').disabled = zoomUi.zoom >= 3.5;
    };
    zoomUi.applyZoom = applyZoom;
    const setZoom = (next, anchor) => {
      const z = clampZoom(next);
      if (Math.abs(z - zoomUi.zoom) < 0.001) return;
      zoomUi.zoom = z;
      saveZoom(zoomUi.key, z);
      applyZoom(true, anchor);
    };
    zoomUi.setZoom = setZoom;
    const vp = zoomUi.viewport;
    // Mausrad zoomt stufenlos um den Mauszeiger
    vp.addEventListener("wheel", (e) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      const factor = Math.exp(-e.deltaY * unit * 0.002);
      setZoom(zoomUi.zoom * factor, { x: e.clientX, y: e.clientY });
    }, { passive: false });
    // Maus-Drag und Ein-Finger-Wischen verschieben die Ansicht, zwei Finger zoomen (Pinch)
    const pointers = new Map();
    let pinch = null, pan = null;
    const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const midpoint = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    vp.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      try { vp.setPointerCapture(e.pointerId); } catch (err) { /* Safari-Fallback */ }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      vp.classList.add("is-panning");
      if (pointers.size === 1) {
        pinch = null;
        pan = { x: e.clientX, y: e.clientY, left: vp.scrollLeft, top: vp.scrollTop };
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pan = null;
        pinch = { dist: Math.max(1, distance(a, b)), zoom: zoomUi.zoom };
      }
    });
    vp.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      e.preventDefault();
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2 && pinch) {
        const [a, b] = [...pointers.values()];
        setZoom(pinch.zoom * (Math.max(1, distance(a, b)) / pinch.dist), midpoint(a, b));
      } else if (pointers.size === 1 && pan) {
        vp.scrollLeft = pan.left - (e.clientX - pan.x);
        vp.scrollTop = pan.top - (e.clientY - pan.y);
      }
    });
    const endTouch = (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      pinch = null;
      if (pointers.size === 1) {
        const [p] = [...pointers.values()];
        pan = { x: p.x, y: p.y, left: vp.scrollLeft, top: vp.scrollTop };
      } else {
        pan = null;
      }
      if (!pointers.size) vp.classList.remove("is-panning");
    };
    vp.addEventListener("pointerup", endTouch);
    vp.addEventListener("pointercancel", endTouch);
    // Textauswahl beim Ziehen in jedem Browser verhindern
    vp.addEventListener("mousedown", (e) => { if (e.button === 0) e.preventDefault(); });
    vp.addEventListener("selectstart", (e) => e.preventDefault());
    vp.addEventListener("dragstart", (e) => e.preventDefault());
    zoomUi.resetPan = () => { pointers.clear(); pinch = null; pan = null; vp.classList.remove("is-panning"); };
    const close = () => {
      if (wrap.hidden) return;
      wrap.hidden = true;
      document.body.classList.remove("zoom-offen");
      if (zoomUi.resetPan) zoomUi.resetPan();
      zoomUi.stage.replaceChildren();
      zoomUi.svg = null;
      const t = zoomUi.trigger;
      zoomUi.trigger = null;
      if (t && t.focus) t.focus();
    };
    zoomUi.close = close;
    wrap.addEventListener("click", (e) => { if (e.target === wrap) close(); });
    wrap.querySelector('[data-zoom="close"]').addEventListener("click", close);
    wrap.querySelector('[data-zoom="out"]').addEventListener("click", () => {
      setZoom(zoomUi.zoom - 0.5);
    });
    wrap.querySelector('[data-zoom="in"]').addEventListener("click", () => {
      setZoom(zoomUi.zoom + 0.5);
    });
    wrap.querySelector('[data-zoom="reset"]').addEventListener("click", () => {
      setZoom(1);
    });
    document.addEventListener("keydown", (e) => {
      if (!zoomUi || wrap.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab") return;
      const items = [...wrap.querySelectorAll("button:not([disabled])")];
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    return zoomUi;
  }

  function openZoom(srcSvg, title, trigger, key, defaultZoom) {
    if (!srcSvg) return;
    const ui = ensureZoom();
    ui.key = key || null;
    const clone = srcSvg.cloneNode(true);
    const ids = new Map();
    clone.querySelectorAll("[id]").forEach((el) => {
      const old = el.id;
      const neu = `zoom-${old}`;
      ids.set(old, neu);
      el.id = neu;
    });
    clone.querySelectorAll("*").forEach((el) => {
      for (const attr of el.attributes) {
        if (!attr.value.includes("url(#") && !attr.value.startsWith("#")) continue;
        let val = attr.value.replace(/url\(#([^)]+)\)/g, (m, id) => (ids.has(id) ? `url(#${ids.get(id)})` : m));
        if (val.startsWith("#") && ids.has(val.slice(1))) val = `#${ids.get(val.slice(1))}`;
        if (val !== attr.value) el.setAttribute(attr.name, val);
      }
    });
    clone.removeAttribute("style");
    ui.title.textContent = title || "";
    ui.stage.replaceChildren(clone);
    ui.svg = clone;
    ui.trigger = trigger || null;
    ui.wrap.hidden = false;
    document.body.classList.add("zoom-offen");
    ui.baseW = Math.max(280, ui.viewport.clientWidth - 32);
    ui.zoom = clampZoom(zoomByDiagram[ui.key] !== undefined ? zoomByDiagram[ui.key] : defaultZoom);
    ui.applyZoom(false);
    const vp = ui.viewport;
    vp.scrollLeft = Math.max(0, (vp.scrollWidth - vp.clientWidth) / 2);
    vp.scrollTop = Math.max(0, (vp.scrollHeight - vp.clientHeight) / 2);
    ui.wrap.querySelector('[data-zoom="close"]').focus();
  }

  function init() {
    document.querySelectorAll("[data-diagramm]").forEach((fig) => {
      const key = fig.getAttribute("data-diagramm");
      const d = DIAGRAMS[key];
      if (!d) return;
      fig.classList.add("diagramm");
      if (d.interactive) fig.classList.add("diagramm-interaktiv");
      const playCtrl = flatControls(d.controls).find((c) => c.id === "play" && c.typ === "button");
      fig.innerHTML =
        `<figcaption><span class="diagramm-titel">${fmtHtml(d.titel)}</span><span class="diagramm-hinweis">${fmtHtml(d.beschreibung)}</span></figcaption>` +
        `<div class="diagramm-steuerung">${d.controls.filter((c) => c.id !== "play").map(controlHtml).join("")}</div>` +
        `<div class="diagramm-buehne">` +
          (playCtrl ? `<button type="button" class="dgm-btn diagramm-play no-print" data-act="play" aria-pressed="false" aria-label="Abspielen" title="Abspielen"></button>` : "") +
          `<div class="diagramm-svg"></div>` +
        `</div>` +
        `<div class="diagramm-werte"></div>` +
        `<p class="diagramm-fazit"></p>` +
        `<button type="button" class="diagramm-zoom-btn no-print" aria-label="${esc(plainFormel(d.titel))} vergrößern">Vergrößern</button>`;
      const svgBox = fig.querySelector(".diagramm-svg");
      const werteBox = fig.querySelector(".diagramm-werte");
      const fazitBox = fig.querySelector(".diagramm-fazit");
      const ctrls = flatControls(d.controls);
      const readVals = () => {
        const vals = {};
        ctrls.forEach((c) => {
          const inp = fig.querySelector(`[data-in="${c.id}"]`);
          if (!inp) return;
          if (c.typ === "check") {
            vals[c.id] = inp.checked;
          } else if (c.typ === "select") {
            vals[c.id] = inp.value;
          } else if (c.text) {
            const num = fig.querySelector(`[data-in-num="${c.id}"]`);
            vals[c.id] = Number(String(num ? num.value : inp.value).trim().replace(",", "."));
          } else {
            vals[c.id] = Number(inp.value);
            const out = fig.querySelector(`[data-out="${c.id}"]`);
            if (out) out.textContent = String(inp.value).replace(".", ",").replace("-", "−") + (c.unit || "");
          }
        });
        return vals;
      };
      const syncInputs = (t) => {
        const id = t.getAttribute("data-in");
        const numId = t.getAttribute("data-in-num");
        if (id) {
          const num = fig.querySelector(`[data-in-num="${id}"]`);
          if (num) num.value = String(t.value).replace(".", ",");
        }
        if (numId) {
          const rng = fig.querySelector(`[data-in="${numId}"]`);
          const parsed = Number(String(t.value).trim().replace(",", "."));
          if (rng && Number.isFinite(parsed)) rng.value = parsed;
        }
      };
      let animT = 0;
      const update = (ev) => {
        if (ev) syncInputs(ev.target);
        if (ev && d.onInput) d.onInput(ev.target, fig);
        const vals = readVals();
        const res = d.render(vals, animT);
        svgBox.innerHTML = res.svg;
        werteBox.innerHTML = res.werte.map(([k, val]) => `<div><span>${fmtHtml(k)}</span><strong>${esc(val)}</strong></div>`).join("");
        fazitBox.innerHTML = res.fazit || "";
        if (window.renderMathInElement) {
          window.renderMathInElement(fazitBox, {
            delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
            throwOnError: false,
          });
        }
        if (d.onUpdate) d.onUpdate(vals, fig);
      };
      fig.querySelector(".diagramm-zoom-btn").addEventListener("click", (e) => {
        openZoom(svgBox.querySelector("svg"), d.titel, e.currentTarget, key, d.zoom);
      });
      fig.addEventListener("input", update);
      // Doppelklick auf einen Schieberegler setzt ihn auf seinen Standardwert zurück
      fig.addEventListener("dblclick", (e) => {
        const t = e.target;
        const rng = t && t.closest ? t.closest('input[type="range"][data-in]') : null;
        if (!rng) return;
        const c = ctrls.find((x) => x.id === rng.getAttribute("data-in"));
        if (!c || c.value === undefined) return;
        rng.value = String(c.value);
        rng.dispatchEvent(new Event("input", { bubbles: true }));
      });
      update();
      if (d.anim) {
        const playBtn = fig.querySelector('[data-act="play"]');
        let running = false, raf = null, last = 0;
        const playIcon = `<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M4.5 2.5v11l9-5.5z" fill="currentColor"/></svg>`;
        const pauseIcon = `<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor"/></svg>`;
        const setLabel = () => {
          if (!playBtn) return;
          playBtn.innerHTML = running ? pauseIcon : playIcon;
          playBtn.setAttribute("aria-label", running ? "Pause" : "Abspielen");
          playBtn.setAttribute("title", running ? "Pause" : "Abspielen");
          playBtn.setAttribute("aria-pressed", running ? "true" : "false");
        };
        const step = (now) => {
          if (!running) return;
          if (!last) last = now;
          animT += Math.min(0.05, (now - last) / 1000);
          last = now;
          svgBox.innerHTML = d.render(readVals(), animT).svg;
          raf = requestAnimationFrame(step);
        };
        if (playBtn) {
          playBtn.addEventListener("click", () => {
            running = !running;
            last = 0;
            if (running) raf = requestAnimationFrame(step);
            else cancelAnimationFrame(raf);
            setLabel();
          });
        }
        setLabel();
      }
      if (d.setup) {
        d.setup(fig, svgBox, {
          redrawSvg: () => { svgBox.innerHTML = d.render(readVals(), animT).svg; },
        });
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
