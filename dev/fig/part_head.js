/* Bloom: animierte Übungsfiguren mit festen Knochenlängen (FK + 2-Knochen-IK) */
const Figure = (() => {
  const G = 150;                       // Bodenlinie
  const LEN = { torso: 46, neck: 7, head: 9.5, ua: 25, fa: 23, th: 37, sh: 35, foot: 11 };
  const D = Math.PI / 180;
  const dir = a => [Math.sin(a * D), Math.cos(a * D)];
  const add = (p, a, l) => { const d = dir(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };
  const angOf = (p, q) => Math.atan2(q[0] - p[0], q[1] - p[1]) / D;
  const lerp = (a, b, t) => a + (b - a) * t;
  const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function ik(root, tgt, a, b, s) {
    let dx = tgt[0] - root[0], dy = tgt[1] - root[1];
    let d = Math.hypot(dx, dy); const dd = Math.min(Math.max(d, Math.abs(a - b) + .01), a + b - .01);
    const ux = dx / (d || 1), uy = dy / (d || 1);
    const A = Math.acos((a * a + dd * dd - b * b) / (2 * a * dd)) * s;
    const jx = root[0] + a * (ux * Math.cos(A) - uy * Math.sin(A)), jy = root[1] + a * (ux * Math.sin(A) + uy * Math.cos(A));
    const ea = angOf([jx, jy], tgt);
    return [[jx, jy], add([jx, jy], ea, b)];
  }
  const mix = (a, b, t) => {
    if (a === undefined) return b; if (b === undefined) return a;
    if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], t));
    if (typeof a === 'number') return lerp(a, b, t);
    return t < .5 ? a : b;
  };
  function blend(p, q, t) { const o = {}; new Set([...Object.keys(p), ...Object.keys(q)]).forEach(k => o[k] = mix(p[k], q[k], t)); return o; }

  /* Seitenansicht: Pose zu Punkten */
  function side(po) {
    const P = po.P, T = po.ST ? angOf(po.P, po.ST) : po.T;
    const S = add(P, T, LEN.torso);
    const Nk = add(S, T + (po.Hd || 0) * .4, LEN.neck);
    let Hc = add(Nk, T + (po.Hd || 0), LEN.head);
    if (Hc[1] > G - LEN.head - 1.2) Hc = [Hc[0], G - LEN.head - 1.2];
    const arm = (A, HA, eb) => {
      const cl = p => [p[0], Math.min(p[1], G - 3.2)];
      if (HA) {
        let [e, h] = ik(S, cl(HA), LEN.ua, LEN.fa, eb ?? 1);
        if (e[1] > G - 3.2) [e, h] = ik(S, cl(HA), LEN.ua, LEN.fa, -(eb ?? 1));
        return [S, e, h];
      }
      let e = add(S, A[0], LEN.ua), h = add(e, A[1], LEN.fa);
      if (e[1] > G - 3.2 || h[1] > G - 3.2) {
        const s0 = Math.sign((e[0] - S[0]) * (h[1] - e[1]) - (e[1] - S[1]) * (h[0] - e[0])) || 1;
        [e, h] = ik(S, cl(h), LEN.ua, LEN.fa, s0);
        if (e[1] > G - 3.2) [e, h] = ik(S, cl(h), LEN.ua, LEN.fa, -s0);
      }
      return [S, e, h];
    };
    const leg = (L, LA, kb) => {
      let k, a;
      if (LA) [k, a] = ik(P, LA, LEN.th, LEN.sh, kb ?? -1);
      else { k = add(P, L[0], LEN.th); a = add(k, L[1], LEN.sh); }
      const sa = angOf(k, a);
      let toe = add(a, sa + 90 + (po.F || 0), LEN.foot);
      if (toe[1] > G - .8) { const dy = Math.max(0, G - .8 - a[1]), dx = Math.sqrt(Math.max(0, LEN.foot * LEN.foot - dy * dy)); const sg = Math.sign(toe[0] - a[0]) || Math.sign(a[0] - k[0]) || 1; toe = [a[0] + sg * dx, Math.min(G - .8, a[1] + LEN.foot)]; }
      return [P, k, a, toe];
    };
    return {
      P, S, Nk, Hc, T, Hd: po.Hd, ab: po.ab,
      a1: arm(po.A, po.HA, po.eb), a2: po.A2 && !po.HA2 ? arm(po.A2) : arm(po.A2 || po.A, po.HA2 || (po.A && !po.HA ? undefined : po.HA), po.eb2 ?? po.eb),
      l1: leg(po.L, po.LA, po.kb), l2: po.L2 && !po.LA2 ? leg(po.L2) : leg(po.L2 || po.L, po.LA2 || (po.L && !po.LA ? undefined : po.LA), po.kb2 ?? po.kb)
    };
  }
  /* Frontansicht */
  function front(po) {
    const cx = po.cx ?? 100, hy = po.hy, sw = 15, hw = 8;
    const S = [cx, hy - LEN.torso * (po.tShort ?? 1)];
    const Hc = [cx, S[1] - LEN.neck - LEN.head];
    const legs = [-1, 1].map(s => {
      const hip = [cx + s * hw, hy];
      if (po.legsAbs) { const l = po.legsAbs[s < 0 ? 0 : 1]; return [hip, [cx + l[0], hy + l[1]], [cx + l[2], hy + l[3]]]; }
      if (po.knee) { const k = [cx + s * po.knee[0], hy + po.knee[1]]; const an = [cx + s * po.ank[0], po.ank[1]]; return [hip, k, an]; }
      const an = [cx + s * po.ank[0], po.ank[1]];
      const [k, a] = ik(hip, an, LEN.th, LEN.sh, s * (po.kOut ?? 1) * -1);
      return [hip, k, a];
    });
    const sx = po.sx || 0; S[0] += sx;
    const Hc2 = [cx + sx, Hc[1]]; Hc[0] = Hc2[0];
    const arms = [-1, 1].map(s => {
      const sh = [S[0] + s * sw, S[1] + 3];
      if (po.armsAbs) { const a = po.armsAbs[s < 0 ? 0 : 1]; return [sh, [cx + a[0], S[1] + a[1]], [cx + a[2], S[1] + a[3]]]; }
      if (po.elb) { const e = [cx + s * po.elb[0], S[1] + po.elb[1]]; const h = [cx + s * po.hand[0], S[1] + po.hand[1]]; return [sh, e, h]; }
      const [e, h] = ik(sh, [cx + s * po.hand[0], S[1] + po.hand[1]], LEN.ua, LEN.fa, s * (po.eOut ?? 1));
      return [sh, e, h];
    });
    const lim = (a, b, L) => { const dd = Math.hypot(b[0] - a[0], b[1] - a[1]); return dd > L ? [a[0] + (b[0] - a[0]) * L / dd, a[1] + (b[1] - a[1]) * L / dd] : b; };
    const fix = (ch, L1, L2) => { const e = lim(ch[0], ch[1], L1); const d0 = [ch[2][0] - ch[1][0], ch[2][1] - ch[1][1]]; return [ch[0], e, lim(e, [e[0] + d0[0], e[1] + d0[1]], L2)]; };
    const arms2 = arms.map(a => fix(a, LEN.ua, LEN.fa)), legs2 = legs.map(l => fix(l, LEN.th, LEN.sh));
    return { S, Hc, hy, cx, legs: legs2, arms: arms2, hw, sw, seat: po.seat };
  }

  const C = { skin: '#F3CBB5', skin2: '#E2B19A', top: '#B9A3D6', top2: '#A893CA', leg: '#8C78BF', leg2: '#B8AADA', hair: '#5E4A66', shoe: '#F2B8A0', shoe2: '#E9C3B3', sole: '#FFF6F0', tie: '#9CCBB2', ink: '#423748', blush: '#EE9F8A', band: '#A08DCB', mouth: '#B5756A', prop: '#D9CDE2', propD: '#B3A3C2', metal: '#9C8FA8', plate: '#9CCBB2', ground: '#E8DDE6' };
  const pl = pts => pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
  const line = (pts, col, w, op = 1) => `<path d="M${pl(pts)}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
  const circ = (p, r, f, extra = '') => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${f}" ${extra}/>`;

