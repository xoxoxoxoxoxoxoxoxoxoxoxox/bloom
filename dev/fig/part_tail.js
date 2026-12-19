  /* Requisiten */
  const bench = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="7" rx="3.5" fill="${C.prop}"/><path d="M${x + 6} ${y + 7}V${G} M${x + w - 6} ${y + 7}V${G}" stroke="${C.propD}" stroke-width="4" stroke-linecap="round"/>`;
  const plateAt = (p, r = 13) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${C.plate}" opacity=".95"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r * .3}" fill="#E3F1E9"/>`;
  const db = (p, ang = 0) => `<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${ang})"><rect x="-8" y="-1.6" width="16" height="3.2" rx="1.6" fill="${C.metal}"/><rect x="-10" y="-4.5" width="4" height="9" rx="1.5" fill="${C.plate}"/><rect x="6" y="-4.5" width="4" height="9" rx="1.5" fill="${C.plate}"/></g>`;
  const kb = p => `<path d="M${(p[0] - 5).toFixed(1)} ${(p[1] + 2).toFixed(1)} a5 6 0 0 1 10 0" stroke="${C.metal}" stroke-width="2.6" fill="none"/><circle cx="${p[0].toFixed(1)}" cy="${(p[1] + 11).toFixed(1)}" r="8.5" fill="${C.plate}"/>`;
  const cable = (a, b) => `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="${C.metal}" stroke-width="1.4" stroke-dasharray="0" opacity=".9"/>`;
  const tower = x => `<rect x="${x - 4}" y="14" width="8" height="${G - 14}" rx="3" fill="${C.prop}"/>`;
  const ground = `<path d="M8 ${G + .5}H192" stroke="${C.ground}" stroke-width="3" stroke-linecap="round"/>`;
  const mat = `<rect x="22" y="${G - 3}" width="156" height="4" rx="2" fill="#E3F1E9"/>`;

  /* Übungen */
  const Y = v => G - v;
  const LIB = {
    hipthrust: {
      view: 'side', seq: [0, 1], hold: [.35, .7],
      f: [
        { P: [84, Y(20)], ST: [52, Y(56)], Hd: -24, LA: [134, Y(3)], kb: -1, HA: [92, Y(28)], eb: 1 },
        { P: [100, Y(57)], ST: [54, Y(59)], Hd: -38, LA: [134, Y(3)], kb: -1, HA: [104, Y(64)], eb: 1 }
      ],
      props: k => bench(24, Y(54), 34) + plateAt([k.P[0] + 2, k.P[1] - 11]) + `<path d="M${(k.P[0] - 16).toFixed(1)} ${(k.P[1] - 11).toFixed(1)}h36" stroke="${C.metal}" stroke-width="3" stroke-linecap="round"/>`
    },
    sumo: {
      view: 'front', seq: [0, 1], hold: [.3, .3],
      f: [{ hy: Y(73), ank: [33, Y(2)], elb: [11, 25], hand: [4, 48], kOut: 1 }, { hy: Y(42), ank: [33, Y(2)], elb: [11, 25], hand: [4, 48], kOut: 1, tShort: .96 }],
      props: f => kb([f.cx, f.arms[0][2][1] + 2])
    },
    split: {
      view: 'side', seq: [0, 1], hold: [.3, .3],
      f: [
        { P: [100, Y(72)], T: 172, LA: [128, Y(3)], kb: -1, LA2: [52, Y(44)], kb2: -1, F: 0, A: [4, 2], A2: [6, 3] },
        { P: [96, Y(44)], T: 165, LA: [128, Y(3)], kb: -1, LA2: [52, Y(44)], kb2: -1, F: 0, A: [8, 5], A2: [10, 6] }
      ],
      props: k => bench(30, Y(40), 34) + db([k.a1[2][0], k.a1[2][1] + 3], 90)
    },
    band: {
      view: 'front', seq: [0, 1, 0, 2], hold: [.15, .15, .15, .15],
      f: [{ hy: Y(66), ank: [20, Y(2)], elb: [19, 24], hand: [21, 45], kOut: 1, cx: 100 }, { hy: Y(66), ank: [33, Y(2)], elb: [19, 24], hand: [21, 45], kOut: 1, cx: 106 }, { hy: Y(66), ank: [33, Y(2)], elb: [19, 24], hand: [21, 45], kOut: 1, cx: 94 }],
      props: f => { const a = f.legs[0][1], b = f.legs[1][1]; return `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${f.cx} ${(a[1] + 3).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="#E9A58A" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
    },
    abductor: {
      view: 'front', seq: [0, 1], hold: [.3, .45],
      f: [{ hy: Y(62), knee: [15, 10], ank: [15, Y(4)], elb: [26, 26], hand: [30, 42] }, { hy: Y(62), knee: [38, 10], ank: [33, Y(4)], elb: [26, 26], hand: [30, 42] }],
      props: f => `<rect x="62" y="${Y(64)}" width="76" height="10" rx="5" fill="${C.prop}"/><rect x="${(f.legs[0][1][0] - 10).toFixed(1)}" y="${(f.legs[0][1][1] - 8).toFixed(1)}" width="7" height="18" rx="3.5" fill="${C.propD}"/><rect x="${(f.legs[1][1][0] + 3).toFixed(1)}" y="${(f.legs[1][1][1] - 8).toFixed(1)}" width="7" height="18" rx="3.5" fill="${C.propD}"/><path d="M100 ${Y(54)}V${G}" stroke="${C.propD}" stroke-width="5"/>`
    },
    kickback: {
      view: 'side', seq: [0, 1], hold: [.2, .5],
      f: [
        { P: [92, Y(70)], T: 145, Hd: 8, HA: [150, Y(86)], eb: 1, HA2: [150, Y(86)], LA2: [96, Y(3)], kb2: -1, L: [10, -20] },
        { P: [92, Y(70)], T: 145, Hd: 8, HA: [150, Y(86)], eb: 1, HA2: [150, Y(86)], LA2: [96, Y(3)], kb2: -1, L: [-48, -38] }
      ],
      props: k => tower(160) + `<rect x="146" y="${Y(90)}" width="18" height="6" rx="3" fill="${C.propD}"/>` + tower(22) + cable([26, Y(10)], k.l1[2])
    },
    cycleR: {
      view: 'side', seq: [0, 1], hold: [.12, .12],
      f: [
        { P: [104, Y(9)], T: -126, Hd: -14, HA: [50, Y(36)], eb: 1, ab: 1, L: [202, 96], L2: [104, 99], F: -30 },
        { P: [104, Y(9)], T: -130, Hd: -14, HA: [49, Y(38)], eb: 1, ab: 1, L: [104, 99], L2: [202, 96], F: -30 }
      ], props: () => mat
    },
    situps: {
      view: 'side', seq: [0, 1], hold: [.2, .2],
      f: [
        { P: [100, Y(9)], T: -93, Hd: -4, HA: [140, Y(3)], eb: 1, LA: [148, Y(3)], kb: -1 },
        { P: [100, Y(9)], T: -168, Hd: -10, HA: [150, Y(52)], eb: 1, LA: [148, Y(3)], kb: -1 }
      ], props: () => mat
    },
    situphold: {
      view: 'side', seq: [0, 1], hold: [.6, .6],
      f: [
        { P: [100, Y(9)], T: -132, Hd: -8, HA: [156, Y(36)], eb: 1, LA: [148, Y(3)], kb: -1 },
        { P: [100, Y(9)], T: -135, Hd: -8, HA: [156, Y(34)], eb: 1, LA: [148, Y(3)], kb: -1 }
      ], props: () => mat
    },
    lowtwist: {
      view: 'front', seq: [0, 1, 0, 2], hold: [.04, .14, .04, .14],
      f: [
        { hy: Y(10), tShort: .86, seat: 1, knee: [23, -21], ank: [12, Y(2)], sx: 0, armsAbs: [[-15, 16, -3, 25], [15, 16, 3, 25]] },
        { hy: Y(10), tShort: .86, seat: 1, knee: [23, -21], ank: [12, Y(2)], sx: -7, armsAbs: [[-24, 24, -31, 44], [-4, 24, -25, 45]] },
        { hy: Y(10), tShort: .86, seat: 1, knee: [23, -21], ank: [12, Y(2)], sx: 7, armsAbs: [[4, 24, 25, 45], [24, 24, 31, 44]] }
      ], props: () => mat
    },
    twist: {
      view: 'front', seq: [0, 1, 0, 2], hold: [.04, .14, .04, .14],
      f: [
        { hy: Y(10), tShort: .84, seat: 1, knee: [23, -23], ank: [12, Y(14)], sx: 0, armsAbs: [[-15, 16, -3, 25], [15, 16, 3, 25]] },
        { hy: Y(10), tShort: .84, seat: 1, knee: [23, -23], ank: [12, Y(14)], sx: -7, armsAbs: [[-24, 22, -32, 34], [-4, 22, -26, 35]] },
        { hy: Y(10), tShort: .84, seat: 1, knee: [23, -23], ank: [12, Y(14)], sx: 7, armsAbs: [[4, 22, 26, 35], [24, 22, 32, 34]] }
      ], props: () => mat
    },
    singleleg: {
      view: 'side', seq: [0, 1, 0, 2], hold: [.1, .25, .1, .25],
      f: [
        { P: [100, Y(9)], T: -90, Hd: 0, A: [80, 86], L: [93, 93], L2: [95, 95], F: -40 },
        { P: [100, Y(9)], T: -90, Hd: 0, A: [80, 86], L: [160, 160], L2: [95, 95], F: -40 },
        { P: [100, Y(9)], T: -90, Hd: 0, A: [80, 86], L: [95, 95], L2: [160, 160], F: -40 }
      ], props: () => mat
    },
    legraises: {
      view: 'side', seq: [0, 1], hold: [.2, .3],
      f: [
        { P: [100, Y(9)], T: -90, Hd: 0, A: [80, 86], L: [96, 96], F: -40 },
        { P: [100, Y(9)], T: -90, Hd: 0, A: [80, 86], L: [172, 172], F: -40 }
      ], props: () => mat
    },
    deadbug: {
      view: 'side', seq: [0, 1, 0, 2], hold: [.15, .3, .15, .3],
      f: [
        { P: [100, Y(9)], T: -90, Hd: 0, A: [180, 180], A2: [180, 180], L: [178, 90], L2: [178, 90], F: -20 },
        { P: [100, Y(9)], T: -90, Hd: 0, A: [262, 262], A2: [180, 180], L: [178, 90], L2: [104, 100], F: -20 },
        { P: [100, Y(9)], T: -90, Hd: 0, A: [180, 180], A2: [262, 262], L: [104, 100], L2: [178, 90], F: -20 }
      ], props: () => mat
    },
    latpull: {
      view: 'side', seq: [0, 1], hold: [.25, .4],
      f: [
        { P: [92, Y(56)], T: 188, Hd: 10, HA: [100, 3], HA2: [98, 3], eb: 1, L: [92, 4], L2: [94, 6] },
        { P: [92, Y(56)], T: 196, Hd: 16, HA: [100, 54], HA2: [98, 54], eb: 1, L: [92, 4], L2: [94, 6] }
      ],
      props: k => `<rect x="66" y="${Y(56)}" width="40" height="8" rx="4" fill="${C.prop}"/><path d="M84 ${Y(48)}V${G}" stroke="${C.propD}" stroke-width="5"/><circle cx="${(k.l1[1][0] + 2).toFixed(1)}" cy="${(k.l1[1][1] - 9).toFixed(1)}" r="5" fill="${C.propD}"/>` +
        `<path d="M${(k.a1[2][0] - 18).toFixed(1)} ${(k.a1[2][1] + 1).toFixed(1)}h36" stroke="${C.metal}" stroke-width="3.2" stroke-linecap="round"/>` + cable([k.a1[2][0], k.a1[2][1]], [100, 2])
    },
    row: {
      view: 'side', seq: [0, 1], hold: [.25, .4],
      f: [
        { P: [74, Y(30)], T: 172, Hd: 6, HA: [136, Y(62)], HA2: [138, Y(62)], eb: 1, LA: [138, Y(28)], kb: -1, F: -10 },
        { P: [74, Y(30)], T: 184, Hd: 4, HA: [96, Y(55)], HA2: [98, Y(55)], eb: 1, LA: [138, Y(28)], kb: -1, F: -10 }
      ],
      props: k => `<rect x="54" y="${Y(30)}" width="38" height="8" rx="4" fill="${C.prop}"/><path d="M72 ${Y(22)}V${G}" stroke="${C.propD}" stroke-width="5"/><rect x="144" y="${Y(48)}" width="6" height="30" rx="3" fill="${C.propD}"/>` + tower(178) + cable(k.a1[2], [176, Y(60)]) + `<rect x="${(k.a1[2][0] - 2).toFixed(1)}" y="${(k.a1[2][1] - 6).toFixed(1)}" width="5" height="12" rx="2.5" fill="${C.metal}"/>`
    },
    facepull: {
      view: 'side', seq: [0, 1], hold: [.25, .45],
      f: [
        { P: [86, Y(70)], T: 184, Hd: 0, HA: [146, Y(118)], HA2: [146, Y(118)], eb: 1, LA: [76, Y(3)], LA2: [98, Y(3)], kb: -1 },
        { P: [84, Y(70)], T: 188, Hd: 0, HA: [104, Y(124)], HA2: [104, Y(124)], eb: 1, LA: [76, Y(3)], LA2: [98, Y(3)], kb: -1 }
      ],
      props: k => tower(178) + cable(k.a1[2], [176, Y(122)])
    },
    butterfly: {
      view: 'front', seq: [0, 1], hold: [.25, .45],
      f: [{ hy: Y(62), knee: [12, 10], ank: [14, Y(3)], elb: [32, 4], hand: [50, 6] }, { hy: Y(62), knee: [12, 10], ank: [14, Y(3)], elb: [17, 8], hand: [5, 12] }],
      props: f => `<rect x="70" y="${Y(64)}" width="60" height="10" rx="5" fill="${C.prop}"/><rect x="86" y="${(f.S[1] - 8).toFixed(1)}" width="28" height="${(f.hy - f.S[1] + 6).toFixed(1)}" rx="6" fill="${C.prop}" opacity=".9"/>` +
        f.arms.map(a => `<rect x="${(a[2][0] - 3.5).toFixed(1)}" y="${(a[2][1] - 11).toFixed(1)}" width="7" height="22" rx="3.5" fill="${C.propD}"/>`).join('')
    }
  };
  LIB.cycleL = { ...LIB.cycleR, f: [LIB.cycleR.f[1], LIB.cycleR.f[0]] };
/*NEWPOSES*/

  /* Gleiche Methode je Gliedmaße in beiden Schlüsselbildern: sonst Vorwärtskinematik in Zielpunkte umrechnen */
  const LIMBS = [['A', 'HA', 'eb', 'a1', 'ua', 'fa'], ['A2', 'HA2', 'eb2', 'a2', 'ua', 'fa'], ['L', 'LA', 'kb', 'l1', 'th', 'sh'], ['L2', 'LA2', 'kb2', 'l2', 'th', 'sh']];
  const usesIK = (po, i) => i === 0 ? !!po.HA : i === 1 ? !!(po.HA2 || (!po.A2 && po.HA)) : i === 2 ? !!po.LA : !!(po.LA2 || (!po.L2 && po.LA));
  function norm(po) {
    const o = { ...po };
    if (!o.A2 && !o.HA2) { if (o.HA) { o.HA2 = o.HA; o.eb2 = o.eb2 ?? o.eb; } else if (o.A) o.A2 = o.A; }
    if (!o.L2 && !o.LA2) { if (o.LA) { o.LA2 = o.LA; o.kb2 = o.kb2 ?? o.kb; } else if (o.L) o.L2 = o.L; }
    if (o.HA && o.eb === undefined) o.eb = 1; if (o.HA2 && o.eb2 === undefined) o.eb2 = o.eb ?? 1;
    if (o.LA && o.kb === undefined) o.kb = -1; if (o.LA2 && o.kb2 === undefined) o.kb2 = o.kb ?? -1;
    return o;
  }
  function toIK(po, i, other) {
    const [fk, ikk, sg, part, l1, l2] = LIMBS[i], ch = side(po)[part], o = { ...po };
    const e1 = ik(ch[0], ch[2], LEN[l1], LEN[l2], 1)[0], e2 = ik(ch[0], ch[2], LEN[l1], LEN[l2], -1)[0];
    const d1 = Math.hypot(e1[0] - ch[1][0], e1[1] - ch[1][1]), d2 = Math.hypot(e2[0] - ch[1][0], e2[1] - ch[1][1]);
    o[ikk] = ch[2]; o[sg] = Math.abs(d1 - d2) < 4 && other[sg] !== undefined ? other[sg] : d1 <= d2 ? 1 : -1;
    delete o[fk]; return o;
  }
  const DEF = { cx: 100, sx: 0, tShort: 1, Hd: 0, F: 0, kOut: 1, eOut: 1 };
  function blendSafe(spec, p, q, t) {
    if (spec.view !== 'front') { p = norm(p); q = norm(q); for (let i = 0; i < 4; i++) { const a = usesIK(p, i), b = usesIK(q, i); if (a !== b) { if (!a) p = toIK(p, i, q); else q = toIK(q, i, p); } } }
    const p2 = { ...p }, q2 = { ...q };
    for (const k in DEF) { if (p2[k] === undefined && q2[k] !== undefined) p2[k] = DEF[k]; if (q2[k] === undefined && p2[k] !== undefined) q2[k] = DEF[k]; }
    return blend(p2, q2, t);
  }
  function frameAt(spec, time) {
    const seq = spec.seq, n = seq.length, seg = spec.seg || 1.05;
    const holds = spec.hold || seq.map(() => .2);
    const total = seq.reduce((s, _, i) => s + seg + holds[i], 0);
    let t = time % total;
    for (let i = 0; i < n; i++) {
      if (t < holds[i]) return spec.f[seq[i]];
      t -= holds[i];
      if (t < seg) return blendSafe(spec, spec.f[seq[i]], spec.f[seq[(i + 1) % n]], eio(t / seg));
      t -= seg;
    }
    return spec.f[seq[0]];
  }
  const tfStr = tf => `translate(${tf.dx || 0} ${tf.dy || 0}) rotate(${tf.rot || 0} ${tf.px || 100} ${tf.py || 150}) translate(100 150) scale(${tf.s || 1}) translate(-100 -150)`;
  function tfPt(tf, p) {
    if (!tf) return p;
    const s = tf.s || 1; let x = 100 + (p[0] - 100) * s, y = 150 + (p[1] - 150) * s;
    const a = (tf.rot || 0) * D, px = tf.px || 100, py = tf.py || 150, c = Math.cos(a), n = Math.sin(a);
    const rx = px + (x - px) * c - (y - py) * n, ry = py + (x - px) * n + (y - py) * c;
    return [rx + (tf.dx || 0), ry + (tf.dy || 0)];
  }
  function svgFor(id, time = 0) {
    const spec = LIB[id]; if (!spec) return '';
    const po = frameAt(spec, time);
    const g = spec.view === 'front' ? front(po) : side(po);
    const body = (spec.props ? spec.props(g) : '') + (spec.view === 'front' ? drawFront(g) : drawSide(g)) + (spec.over ? spec.over(g) : '');
    return ground + (spec.under || '') + (spec.tf ? `<g transform="${tfStr(spec.tf)}">${body}</g>` : body);
  }

  /* Abspieler: eine Schleife für alle sichtbaren Figuren */
  const live = new Set();
  let raf = 0, t0 = performance.now();
  function loop(now) {
    raf = 0;
    const t = (now - t0) / 1000;
    live.forEach(o => { if (!o.el.isConnected) { live.delete(o); return; } if (o.vis) o.el.innerHTML = svgFor(o.id, t * o.speed + o.off); });
    if (live.size) raf = requestAnimationFrame(loop);
  }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { const o = e.target._fig; if (o) o.vis = e.isIntersecting; })) : null;
  function mount(svg, id, opts = {}) {
    svg.setAttribute('viewBox', '0 0 200 160');
    const o = { el: svg, id, off: opts.off || 0, speed: FX.reduced() ? .55 : 1, vis: true };
    svg._fig = o;
    svg.innerHTML = svgFor(id, opts.still ?? 0);
    if (opts.still !== undefined) return;
    live.add(o); if (io) io.observe(svg);
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function cycle(id) { const s = LIB[id]; return s.seq.reduce((a, _, i) => a + (s.seg || 1.05) + (s.hold ? s.hold[i] : .2), 0); }
  function geom(id, time = 0) {
    const spec = LIB[id], po = frameAt(spec, time);
    const T = p => tfPt(spec.tf, p), TL = l => l.map(T);
    if (spec.view === 'front') { const f = front(po); return { view: 'front', tf: !!spec.tf, P: T([f.cx, f.hy]), s: spec.tf ? spec.tf.s || 1 : 1, head: T(f.Hc), S: T(f.S), arms: f.arms.map(TL), legs: f.legs.map(TL) }; }
    const k = side(po); return { view: 'side', tf: !!spec.tf, ab: !!po.ab, s: spec.tf ? spec.tf.s || 1 : 1, head: T(k.Hc), S: T(k.S), P: T(k.P), arms: [k.a1, k.a2].map(TL), legs: [k.l1, k.l2].map(TL) };
  }
  function propsFor(id, time = 0) { const spec = LIB[id], po = frameAt(spec, time), g = spec.view === 'front' ? front(po) : side(po); return (spec.props ? spec.props(g) : '') + (spec.over ? spec.over(g) : ''); }
  return { mount, svgFor, LIB, geom, cycle, propsFor };
})();
