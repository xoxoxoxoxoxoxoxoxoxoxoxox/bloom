  /* Körper mit Volumen: Kapseln, Torso-Profil, Kopf mit Gesicht und Zopf */
  const V = (p, q, s = 1) => [p[0] + q[0] * s, p[1] + q[1] * s];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const nrm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const f1 = n => n.toFixed(1);
  const P2 = p => f1(p[0]) + ' ' + f1(p[1]);
  function smooth(pts, closed = true) {
    const n = pts.length; let d = 'M' + P2(pts[0]);
    const at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += 'C' + P2(c1) + ' ' + P2(c2) + ' ' + P2(p2);
    }
    return d + (closed ? 'Z' : '');
  }
  const K = .5523;
  function capsule(a, b, ra, rb, col, bulge = 0, op = 1) {
    const u = nrm(sub(b, a)), n = [-u[1], u[0]];
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], rm = (ra + rb) / 2 + bulge;
    const pa1 = V(a, n, ra), pa2 = V(a, n, -ra), pb1 = V(b, n, rb), pb2 = V(b, n, -rb);
    const tb = V(b, u, rb), ta = V(a, u, -ra);
    return `<path d="M${P2(pa1)}Q${P2(V(m, n, rm * 2 - (ra + rb) / 2))} ${P2(pb1)}` +
      `C${P2(V(pb1, u, rb * K))} ${P2(V(tb, n, rb * K))} ${P2(tb)}` +
      `C${P2(V(tb, n, -rb * K))} ${P2(V(pb2, u, rb * K))} ${P2(pb2)}` +
      `Q${P2(V(m, n, -(rm * 2 - (ra + rb) / 2)))} ${P2(pa2)}` +
      `C${P2(V(pa2, u, -ra * K))} ${P2(V(ta, n, -ra * K))} ${P2(ta)}` +
      `C${P2(V(ta, n, ra * K))} ${P2(V(pa1, u, -ra * K))} ${P2(pa1)}Z" fill="${col}" opacity="${op}"/>`;
  }
  const dot = (p, r, f, op = 1) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${f}" opacity="${op}"/>`;
  const shadow = (x, w) => `<ellipse cx="${f1(x)}" cy="${G + .5}" rx="${w}" ry="3.2" fill="#423748" opacity=".07"/>`;

  function legSide(l, far) {
    const [hip, kn, an, toe] = l, col = far ? C.leg2 : C.leg, sc = far ? C.shoe2 : C.shoe;
    return capsule(hip, kn, 7.2, 4.9, col, .5) + dot(kn, 4.8, col) + capsule(kn, an, 4.7, 2.8, col, 1.1) +
      capsule(V(an, nrm(sub(toe, an)), -1.5), toe, 3.6, 2.4, sc);
  }
  function armSide(a, far) {
    const [sh, el, ha] = a, col = far ? C.skin2 : C.skin;
    return capsule(sh, el, 4.1, 3.0, col, .5) + dot(el, 2.9, col) + capsule(el, ha, 3.0, 2.2, col, .3) + dot(ha, 3, col);
  }
  function headSide(Hc, T, Hd) {
    const uh = dir(T + (Hd || 0)), nh = [-uh[1], uh[0]], r = LEN.head;
    const at = (deg, rr = r) => { const t = deg * D; return [Hc[0] + rr * (nh[0] * Math.cos(t) + uh[0] * Math.sin(t)), Hc[1] + rr * (nh[1] * Math.cos(t) + uh[1] * Math.sin(t))]; };
    const tieP = at(165, r + .6);
    const td = nrm(V(V([0, 0], nh, -.75), [0, 1], .9));
    let tailEnd = V(tieP, td, 11.5);
    if (tailEnd[1] > G - 2.6) { const over = tailEnd[1] - (G - 2.6); tailEnd = [tailEnd[0] + (td[0] >= 0 ? 1 : -1) * over * .9, G - 2.6]; }
    let s = capsule(tieP, tailEnd, 4.2, 1.6, C.hair, 1.2);
    s += dot(Hc, r, C.skin);
    const hairPts = []; for (let a = 52; a <= 262; a += 15) hairPts.push(at(a, r + .9));
    hairPts.push(at(262, r * .55)); hairPts.push(V(Hc, nh, -1.2)); hairPts.push(at(70, r * .62));
    s += `<path d="${smooth(hairPts)}" fill="${C.hair}"/>`;
    s += dot(at(165, r + .7), 2.4, C.tie);
    s += dot(V(Hc, nh, .4), 1.9, C.skin2);
    s += dot(V(V(Hc, nh, 5.2), uh, 1.4), 1.15, C.ink);
    s += dot(V(V(Hc, nh, 4.6), uh, -2.6), 2.1, C.blush, .55);
    s += dot(V(V(Hc, nh, r - .3), uh, -.6), 1.6, C.skin);
    return s;
  }
  function torsoSide(P, T) {
    const u = dir(T), n = [-u[1], u[0]];
    const prof = [[-5, 4.5, 6.8], [1, 7.8, 10.6], [9, 7.6, 9.4], [18, 6.3, 6.2], [26, 7.2, 6.3], [33, 9.4, 6.9], [40, 7.8, 7.6], [46, 5.6, 6.8], [50, 1.5, 3.5]];
    const pt = (s, o) => V(V(P, u, s), n, o);
    const all = prof.map(([s, fr]) => pt(s, fr)).concat(prof.slice().reverse().map(([s, , bk]) => pt(s, -bk)));
    const low = prof.filter(([s]) => s <= 14);
    const lowPts = low.map(([s, fr]) => pt(s, fr)).concat([pt(15, 7.1), pt(15, 0), pt(15, -7.6)], low.slice().reverse().map(([s, , bk]) => pt(s, -bk)));
    return `<path d="${smooth(all)}" fill="${C.top}"/>` + `<path d="${smooth(lowPts)}" fill="${C.leg}"/>` +
      `<path d="M${P2(pt(15.5, 7.3))}L${P2(pt(15.5, -7.7))}" stroke="${C.band}" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  function drawSide(k) {
    const neckA = V(k.S, dir(k.T), -3);
    return armSide(k.a2, true) + legSide(k.l2, true) +
      capsule(neckA, k.Nk, 3.4, 3.1, C.skin2) +
      torsoSide(k.P, k.T) + legSide(k.l1, false) +
      (k.ab ? armSide(k.a1, false) + headSide(k.Hc, k.T, k.Hd) : headSide(k.Hc, k.T, k.Hd) + armSide(k.a1, false));
  }

  function drawFront(f) {
    const cx = f.cx, Sy = f.S[1], hy = f.hy, H = hy - Sy, y = t => Sy + H * t, sx = f.S[0] - cx, X = (x, t) => x + sx * (1 - t);
    let s = '';
    const legs = () => { let s = ''; f.legs.forEach(l => {
      const [hip, kn, an] = l, out = an[0] > cx ? 1 : -1;
      s += capsule(hip, kn, 7, 4.9, C.leg, .6) + dot(kn, 4.8, C.leg) + capsule(kn, an, 4.6, 2.9, C.leg, .8);
      s += capsule([an[0] - out * 1, an[1] - 1], [an[0] + out * 4.5, an[1] + .6], 3.5, 2.8, C.shoe);
    }); return s; };
    if (!f.seat) s += legs();
    const torso = [[X(cx - 6, 0), Sy - 1.5], [X(cx - 13.5, 0), Sy + 1.5], [X(cx - 13, .3), y(.3)], [X(cx - 9.4, .6), y(.6)], [cx - 11.6, hy - 1], [cx - 10, hy + 7], [cx, hy + 8.5], [cx + 10, hy + 7], [cx + 11.6, hy - 1], [X(cx + 9.4, .6), y(.6)], [X(cx + 13, .3), y(.3)], [X(cx + 13.5, 0), Sy + 1.5], [X(cx + 6, 0), Sy - 1.5]];
    s += `<path d="${smooth(torso)}" fill="${C.top}"/>`;
    const low = [[cx - 10.2, y(.68)], [cx - 11.6, hy - 1], [cx - 10, hy + 7], [cx, hy + 8.5], [cx + 10, hy + 7], [cx + 11.6, hy - 1], [cx + 10.2, y(.68)], [cx, y(.69)]];
    s += `<path d="${smooth(low)}" fill="${C.leg}"/>`;
    s += `<path d="M${f1(cx - 10.2)} ${f1(y(.68))}Q${cx} ${f1(y(.7))} ${f1(cx + 10.2)} ${f1(y(.68))}" stroke="${C.band}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    if (f.seat) s += legs();
    f.arms.forEach(a => { s += capsule(a[0], a[1], 4, 3, C.skin, .4) + dot(a[1], 2.9, C.skin) + capsule(a[1], a[2], 3, 2.2, C.skin, .3) + dot(a[2], 3, C.skin); });
    const Hc = f.Hc; { const c0 = cx; }
    const hx = f.S[0];
    s += capsule([hx, Sy + 2], [hx, Sy - LEN.neck], 3.4, 3.1, C.skin2);
    s += dot([hx, Hc[1] - 10.5], 5.2, C.hair) + dot([hx, Hc[1] - 6.8], 2.2, C.tie);
    s += dot(Hc, LEN.head, C.skin);
    s += `<path d="M${f1(hx - 10.2)} ${f1(Hc[1] + 1.5)}C${f1(hx - 11)} ${f1(Hc[1] - 13)} ${f1(hx + 11)} ${f1(Hc[1] - 13)} ${f1(hx + 10.2)} ${f1(Hc[1] + 1.5)}C${f1(hx + 7.5)} ${f1(Hc[1] - 4)} ${f1(hx + 2)} ${f1(Hc[1] - 6.5)} ${hx} ${f1(Hc[1] - 6)}C${f1(hx - 3)} ${f1(Hc[1] - 6.5)} ${f1(hx - 7.5)} ${f1(Hc[1] - 4)} ${f1(hx - 10.2)} ${f1(Hc[1] + 1.5)}Z" fill="${C.hair}"/>`;
    s += dot([hx - 3.4, Hc[1] + .8], 1.1, C.ink) + dot([hx + 3.4, Hc[1] + .8], 1.1, C.ink);
    s += dot([hx - 5.3, Hc[1] + 3.6], 1.9, C.blush, .55) + dot([hx + 5.3, Hc[1] + 3.6], 1.9, C.blush, .55);
    s += `<path d="M${f1(hx - 1.6)} ${f1(Hc[1] + 4.6)}Q${hx} ${f1(Hc[1] + 5.8)} ${f1(hx + 1.6)} ${f1(Hc[1] + 4.6)}" stroke="${C.mouth}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
    return s;
  }
