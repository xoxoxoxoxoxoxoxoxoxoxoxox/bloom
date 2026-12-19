// Prüft alle Übungsfiguren: NaN, Boden, Bildrand, Knochenlängen, Sprünge, umklappende Gelenke.
// Aufruf: node check.js [figure.js] [id,id,...]
const fs = require('fs');
const file = process.argv[2] || __dirname + '/figure.js';
let src = fs.readFileSync(file, 'utf8').replace('const Figure = ', 'globalThis.Figure = ');
globalThis.window = {}; globalThis.FX = { reduced: () => false }; globalThis.performance = { now: () => 0 };
eval(src);
const only = process.argv[3] ? process.argv[3].split(',') : Object.keys(Figure.LIB);
const G = 150; let LEN;
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
const bendDeg = (a, b, c) => { const v1 = [b[0] - a[0], b[1] - a[1]], v2 = [c[0] - b[0], c[1] - b[1]]; const cs = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2) || 1); return Math.acos(Math.max(-1, Math.min(1, cs))) * 180 / Math.PI; };
let bad = 0; const report = {};
for (const id of only) {
  const errs = new Set(); const cyc = Figure.cycle(id), dt = 1 / 60;
  let prev = null; const flipState = {};
  const N = Math.ceil(cyc / dt) + 1;
  for (let i = 0; i <= N; i++) {
    const t = i * dt; const g = Figure.geom(id, t); LEN = { ua: 25 * g.s, fa: 23 * g.s, th: 37 * g.s, sh: 35 * g.s }; const svg = Figure.svgFor(id, t);
    if (/NaN|undefined|Infinity/.test(svg)) errs.add('NaN im Bild');
    const pts = { head: g.head };
    g.arms.forEach((a, j) => { pts['ell' + j] = a[1]; pts['hand' + j] = a[2]; });
    g.legs.forEach((l, j) => { pts['knee' + j] = l[1]; pts['ank' + j] = l[2]; if (l[3]) pts['toe' + j] = l[3]; });
    for (const [k, p] of Object.entries(pts)) {
      const r = k === 'head' ? 9.5 * g.s : 0;
      if (p[1] + r > G + 1.2) errs.add(`${k} unter dem Boden (${(p[1] + r - G).toFixed(1)} px)`);
      if (p[0] < 1 || p[0] > 199 || p[1] - r < -6) errs.add(`${k} außerhalb des Bildes`);
    }
    if (g.view === 'side') {
      g.arms.forEach((a, j) => { if (Math.abs(d(a[0], a[1]) - LEN.ua) > 1.6) errs.add(`Oberarm ${j} gedehnt (${d(a[0], a[1]).toFixed(1)})`); if (Math.abs(d(a[1], a[2]) - LEN.fa) > 1.6) errs.add(`Unterarm ${j} gedehnt (${d(a[1], a[2]).toFixed(1)})`); });
      g.legs.forEach((l, j) => { if (Math.abs(d(l[0], l[1]) - LEN.th) > 1.6) errs.add(`Oberschenkel ${j} gedehnt`); if (Math.abs(d(l[1], l[2]) - LEN.sh) > 1.6) errs.add(`Schienbein ${j} gedehnt`); });
    } else {
      g.arms.forEach((a, j) => { if (d(a[0], a[1]) > LEN.ua * 1.1 || d(a[1], a[2]) > LEN.fa * 1.1) errs.add(`Arm ${j} gestreckt über Länge`); });
      g.legs.forEach((l, j) => { if (d(l[0], l[1]) > LEN.th * 1.1 || d(l[1], l[2]) > LEN.sh * 1.1) errs.add(`Bein ${j} gestreckt über Länge`); });
    }
    // Gelenke klappen um: Vorzeichenwechsel der Beugung bei deutlicher Beugung
    const joints = [...(g.view === 'side' ? g.arms : []).map((a, j) => ['Ellbogen' + j, a[0], a[1], a[2]]), ...g.legs.map((l, j) => ['Knie' + j, l[0], l[1], l[2]])];
    for (const [nm, a, b, c] of joints) {
      const bd = bendDeg(a, b, c), sg = Math.sign(cross(a, b, c));
      if (bd > 25) { if (flipState[nm] && flipState[nm] !== sg) errs.add(`${nm} klappt um`); flipState[nm] = sg; }
    }
    if (prev) {
      for (const k of Object.keys(pts)) { const m = d(pts[k], prev[k]); if (m > 8 * Math.max(1, 1.05 / (Figure.LIB[id].seg || 1.05))) errs.add(`${k} springt (${m.toFixed(1)} px/Bild)`); }
    }
    prev = pts;
  }
  if (errs.size) { bad++; report[id] = [...errs]; }
}
for (const id of only) {
  const sp = Figure.LIB[id]; const errs = report[id] || [];
  sp.seq.forEach((fi, i) => { const a = sp.f[fi], b = sp.f[sp.seq[(i + 1) % sp.seq.length]];
    ['A', 'A2', 'L', 'L2'].forEach(k => { if (a[k] && b[k]) a[k].forEach((v, j) => { if (Math.abs(v - b[k][j]) > 180) errs.push(`Winkel ${k}[${j}] dreht über 180 Grad (${v} zu ${b[k][j]})`); }); });
    ['T', 'Hd'].forEach(k => { if (a[k] !== undefined && b[k] !== undefined && Math.abs(a[k] - b[k]) > 180) errs.push(`Winkel ${k} dreht über 180 Grad`); }); });
  if (errs.length && !report[id]) { report[id] = errs; bad++; }
}
for (const [id, e] of Object.entries(report)) console.log('FEHLER', id, '\n   ' + e.slice(0, 6).join('\n   '));
console.log(`Geprüft: ${only.length} Übungen, fehlerhaft: ${bad}`);
process.exit(bad ? 1 : 0);
