// Logikprüfung der Übungsbilder (ergänzt check.js):
// 1 Gelenke knicken anatomisch richtig (Ellbogen nach vorne beugen, Knie nach hinten)
// 2 Keine schwebenden Geräte: jedes Teil steht am Boden, hängt an einem stehenden Teil oder wird vom Körper gehalten
// 3 Seile laufen nicht durch den Körper
// 4 Arme gehen nicht durch den Kopf
// 5 Hände, Füße, Knie und Kopf stecken nicht in Bänken, Boxen oder Sitzen
// Aufruf: node logic.js [figure.js] [ids]
const fs = require('fs');
const file = process.argv[2] || __dirname + '/figure.js';
let src = fs.readFileSync(file, 'utf8').replace('const Figure = ', 'globalThis.Figure = ');
globalThis.window = {}; globalThis.FX = { reduced: () => false }; globalThis.performance = { now: () => 0 };
eval(src);
const only = process.argv[3] ? process.argv[3].split(',') : Object.keys(Figure.LIB);
const G = 150;
const ALLOW = { // bewusst erlaubte Ausnahmen mit Begründung
  cycleR: ['ellbogen'], cycleL: ['ellbogen'], crunch: ['ellbogen'], // Hände hinter dem Kopf: Schulter gedreht
  pullthrough: ['seil'], // das Seil läuft bei der Übung wirklich zwischen den Beinen hindurch
  deadbug: ['kopf'], hollowhold: ['kopf'], vups: ['kopf'], superman: ['kopf'], ohext: ['kopf'], birddog: ['kopf'] // Arme über Kopf laufen in der Tiefe neben dem Kopf
};
const num = s => (s.match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number);
function elements(svg) {
  const out = []; let tr = null;
  const re = /<g transform="translate\(([-\d.]+) ([-\d.]+)\)(?: rotate\(([-\d.]+)\))?">|<\/g>|<(rect|circle|path|ellipse)\b([^>]*)\/?>/g; let m;
  const at = (a, n) => { const r = new RegExp(n + '="([^"]*)"').exec(a); return r ? r[1] : null; };
  while ((m = re.exec(svg))) {
    if (m[1] !== undefined) { tr = [+m[1], +m[2], +(m[3] || 0)]; continue; }
    if (m[0] === '</g>') { tr = null; continue; }
    const tag = m[4], a = m[5]; let pts = [], sw = +(at(a, 'stroke-width') || 0);
    if (tag === 'rect') { const x = +at(a, 'x'), y = +at(a, 'y'), w = +at(a, 'width'), h = +at(a, 'height'); pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]; }
    else if (tag === 'circle' || tag === 'ellipse') { const cx = +at(a, 'cx'), cy = +at(a, 'cy'), r = +(at(a, 'r') || at(a, 'rx')), ry = +(at(a, 'r') || at(a, 'ry')); pts = [[cx - r, cy - ry], [cx + r, cy + ry]]; }
    else {
      const d = at(a, 'd'); let cur = [0, 0]; const cmds = d.match(/[MLHVQCAZmlhvqcaz][^MLHVQCAZmlhvqcaz]*/g) || [];
      for (const c of cmds) { const k = c[0], v = num(c.slice(1));
        if (k === 'M' || k === 'L') for (let i = 0; i < v.length; i += 2) { cur = [v[i], v[i + 1]]; pts.push(cur); }
        else if (k === 'H') { cur = [v[0], cur[1]]; pts.push(cur); } else if (k === 'V') { cur = [cur[0], v[0]]; pts.push(cur); }
        else if (k === 'h') { cur = [cur[0] + v[0], cur[1]]; pts.push(cur); } else if (k === 'v') { cur = [cur[0], cur[1] + v[0]]; pts.push(cur); }
        else if (k === 'Q' || k === 'C') { for (let i = 0; i < v.length; i += 2) pts.push([v[i], v[i + 1]]); cur = pts[pts.length - 1]; }
        else if (k === 'a') { cur = [cur[0] + v[5], cur[1] + v[6]]; pts.push(cur); } }
    }
    if (tr) { const c = Math.cos(tr[2] * Math.PI / 180), s = Math.sin(tr[2] * Math.PI / 180); pts = pts.map(([x, y]) => [tr[0] + x * c - y * s, tr[1] + x * s + y * c]); }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), h = sw / 2;
    const isCable = tag === 'path' && sw > 0 && sw <= 1.6 && pts.length === 2;
    out.push({ tag, cable: isCable, seg: isCable ? pts : null, box: [Math.min(...xs) - h, Math.min(...ys) - h, Math.max(...xs) + h, Math.max(...ys) + h] });
  }
  return out;
}
const boxDist = (b, p) => Math.hypot(Math.max(b[0] - p[0], 0, p[0] - b[2]), Math.max(b[1] - p[1], 0, p[1] - b[3]));
const overlap = (a, b, m = 1.5) => a[0] - m <= b[2] && b[0] - m <= a[2] && a[1] - m <= b[3] && b[1] - m <= a[3];
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const segX = (p1, p2, q1, q2) => cross(p1, p2, q1) * cross(p1, p2, q2) < 0 && cross(q1, q2, p1) * cross(q1, q2, p2) < 0;
function segCircle(a, b, c, r) { const dx = b[0] - a[0], dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + dx * t - c[0], a[1] + dy * t - c[1]) < r; }
let bad = 0;
for (const id of only) {
  const errs = new Set(), allow = ALLOW[id] || [], cyc = Figure.cycle(id), spec = Figure.LIB[id];
  for (let i = 0; i <= 24; i++) {
    const t = cyc * i / 24 + .001, g = Figure.geom(id, t);
    // Körpersegmente mit Dicke
    const segs = [['Rumpf', g.P, g.S, 9 * g.s]];
    g.arms.forEach(a => { segs.push(['Oberarm', a[0], a[1], 3.5 * g.s], ['Unterarm', a[1], a[2], 2.8 * g.s]); });
    g.legs.forEach(l => { segs.push(['Oberschenkel', l[0], l[1], 6 * g.s], ['Schienbein', l[1], l[2], 4 * g.s]); });
    // 1 Gelenke: nur Seitenansicht ohne Drehung
    if (g.view === 'side') {
      g.arms.forEach((a, j) => { const z = cross(a[0], a[1], a[2]), bend = Math.abs(z) / (Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1]) * Math.hypot(a[2][0] - a[1][0], a[2][1] - a[1][1])); if (bend > .25 && z > 0 && !(g.ab || allow.includes('ellbogen'))) errs.add(`Ellbogen ${j ? 'hinten' : 'vorne'} knickt falsch herum`); });
      g.legs.forEach((l, j) => { const z = cross(l[0], l[1], l[2]), bend = Math.abs(z) / (Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]) * Math.hypot(l[2][0] - l[1][0], l[2][1] - l[1][1])); if (bend > .25 && z < 0) errs.add(`Knie ${j ? 'hinten' : 'vorne'} knickt falsch herum`); });
    }
    // Teile der Requisiten
    if (spec.tf && spec.tf.rot) continue; // gedrehte Seitenlage: nur Matte, eigene Koordinaten
    const els = elements(Figure.propsFor(id, t)); if (!els.length) continue;
    const S = g.s, tfp = p => spec.tf ? [100 + (p[0] - 100) / S, 150 + (p[1] - 150) / S] : p; // Requisiten liegen im ungezoomten Raum
    const bodyPts = [];
    segs.forEach(([, a, b, r]) => { for (let k = 0; k <= 6; k++) bodyPts.push([tfp([a[0] + (b[0] - a[0]) * k / 6, a[1] + (b[1] - a[1]) * k / 6]), r / S + 3]); });
    bodyPts.push([tfp(g.head), 12]);
    const grounded = els.map(e => e.box[3] >= G - 3);
    const held = els.map(e => bodyPts.some(([p, r]) => boxDist(e.box, p) <= r));
    // Zusammenhang: über Überlappung verbunden
    const ok = els.map((_, k) => grounded[k] || held[k]);
    for (let pass = 0; pass < els.length; pass++) els.forEach((e, k) => { if (!ok[k] && els.some((f, j) => ok[j] && j !== k && overlap(e.box, f.box))) ok[k] = true; });
    els.forEach((e, k) => { if (!ok[k]) errs.add(`${e.tag} schwebt frei (${e.box.map(v => v.toFixed(0)).join(',')})`); });
    // 3 Seile
    if (!allow.includes('seil')) els.filter(e => e.cable).forEach(e => {
      const [a, b] = e.seg;
      segs.forEach(([nm, p, q]) => { const P1 = tfp(p), Q1 = tfp(q); const nearEnd = [a, b].some(c => Math.hypot(c[0] - Q1[0], c[1] - Q1[1]) < 7 || Math.hypot(c[0] - P1[0], c[1] - P1[1]) < 7); if (!nearEnd && segX(a, b, P1, Q1)) errs.add(`Seil geht durch ${nm}`); });
      if (segCircle(a, b, tfp(g.head), 9.5)) errs.add('Seil geht durch den Kopf');
    });
    // 5 Körperpunkte in Bänken und Boxen
    const solid = els.filter(e => e.tag === 'rect' && e.box[2] - e.box[0] > 14 && e.box[3] - e.box[1] > 6);
    const pts = [['Hand', ...g.arms.map(a => a[2])], ['Fuß', ...g.legs.map(l => l[2])], ['Knie', ...g.legs.map(l => l[1])], ['Kopf', g.head]];
    if (g.view === 'side') pts.forEach(([nm, ...ps]) => ps.forEach(p => { const q = tfp(p); solid.forEach(e => { const b = e.box; if (q[0] > b[0] + 3 && q[0] < b[2] - 3 && q[1] > b[1] + 3 && q[1] < b[3] - 3) errs.add(`${nm} steckt in einem Gerät`); }); }));
  }
  // 4 Arm durch Kopf (über den ganzen Ablauf)
  for (let i = 0; i <= 24; i++) { const g = Figure.geom(id, cyc * i / 24 + .001); g.arms.forEach(a => { if (!g.ab && !(ALLOW[id] || []).includes('kopf') && (segCircle(a[1], a[2], g.head, 7 * g.s) || segCircle(a[0], a[1], g.head, 6 * g.s))) errs.add('Arm geht durch den Kopf'); }); }
  if (errs.size) { bad++; console.log('LOGIK', id, '\n   ' + [...errs].slice(0, 6).join('\n   ')); }
}
console.log(`Logikprüfung: ${only.length} Übungen, auffällig: ${bad}`);
process.exit(bad ? 1 : 0);
