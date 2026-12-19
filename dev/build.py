#!/usr/bin/env python3
"""Baut Bloom Version 2 aus app.html (Live-Stand 1.x) und den Quellen in src/ und fig/.
Ausgabe: dist/artifact.html (claude.ai) und dist/index.html (GitHub Pages mit Manifest und Icons).
Jede Ersetzung wird geprüft: fehlt der alte Text, bricht der Bau ab."""
import os, re, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__))
src = open(f'{H}/app.html', encoding='utf-8').read()

def rep(old, new, count=1):
    global src
    n = src.count(old)
    if n != count:
        sys.exit(f'Ersetzung passt nicht ({n}x statt {count}x): {old[:90]!r}')
    src = src.replace(old, new)

def region(start, end, new):
    global src
    a = src.index(start); b = src.index(end, a)
    src = src[:a] + new + src[b:]

# 1 Figuren
subprocess.run(['bash', f'{H}/fig/build.sh'], check=True)
region('/* Bloom: animierte Übungsfiguren', '/* Bloom: Muskelkarte', open(f'{H}/fig/figure.js', encoding='utf-8').read().replace(
    '/* Bloom: animierte Übungsfiguren mit festen Knochenlängen (FK + 2-Knochen-IK) */', '/* Bloom: animierte Übungsfiguren mit Volumen, geprüft durch fig/check.js und fig/logic.js */') + '\n')

# 2 Daten
rep("  Object.entries(EX).forEach(([id, e]) => e.id = id);", open(f'{H}/src/exercises_new.js', encoding='utf-8').read() + "\n  Object.entries(EX).forEach(([id, e]) => e.id = id);")
rep("midback: 'Mittlerer Rücken', traps: 'Oberer Trapez', reardelt: 'Hintere Schulter', frontdelt: 'Vordere Schulter', chest: 'Brust', biceps: 'Bizeps', calves: 'Waden'",
    "midback: 'Mittlerer Rücken', traps: 'Oberer Trapez', reardelt: 'Hintere Schulter', frontdelt: 'Vordere Schulter', sidedelt: 'Seitliche Schulter', chest: 'Brust', biceps: 'Bizeps', triceps: 'Trizeps', calves: 'Waden'")
rep("  return { EX, ABS, WORKOUTS, MUSCLES,", """  const PRESETS = [
    { name: 'Beine & Po + Abs', variant: 'A', icon: 'flower', color: 'peach', ex: ['hipthrust', 'sumo', 'split', 'band', 'abductor', 'kickback'], abs: true },
    { name: 'Beine & Po + Abs', variant: 'B', icon: 'leaf', color: 'mint', ex: ['sumo', 'split', 'hipthrust', 'band', 'abductor', 'kickback'], abs: true },
    { name: 'Arme & Rücken', icon: 'dumbbell', color: 'lav', ex: ['latpull', 'row', 'facepull', 'butterfly'], abs: false },
    { name: 'Po Fokus Studio', icon: 'crown', color: 'peach', ex: ['hipthrust', 'rdl', 'legpress', 'pullthrough', 'abductor', 'kickback'], abs: false },
    { name: 'Po zuhause', icon: 'sprout', color: 'mint', ex: ['glutebridge', 'squat', 'curtsy', 'donkey', 'clamshell', 'sidelegraise'], abs: false },
    { name: 'Bauch & Core', icon: 'sun', color: 'sky', ex: ['plank', 'crunch', 'revcrunch', 'birddog', 'sideplank', 'flutter'], abs: false },
    { name: 'Ganzkörper', icon: 'star', color: 'lav', ex: ['goblet', 'rdl', 'dbrow', 'shoulderpress', 'kneepushup', 'plank'], abs: false },
    { name: 'Oberkörper zuhause', icon: 'heart', color: 'sky', ex: ['kneepushup', 'benchdip', 'superman', 'shouldertap', 'plank'], abs: false }
  ];
  const PICONS = ['flower', 'leaf', 'sprout', 'sun', 'moon', 'star', 'crown', 'heart', 'flame', 'drop', 'dumbbell', 'kettle', 'muscle', 'sparkle', 'timer', 'garden'];
  return { EX, ABS, WORKOUTS, MUSCLES, CATS, PRESETS, PICONS,""")

# 3 Speicher: Pläne, gültige Einheiten, Empfehlung
rep("decoOn: ['can'], lastSeenG: 0, lastSeenWilt: 0, run: null, pendingWater: null, potSeen: {}\n  });",
    "decoOn: ['can'], lastSeenG: 0, lastSeenWilt: 0, run: null, pendingWater: null, potSeen: {}, plans: null\n  });")
rep("  const flush = () => {", """  function defaultPlans() {
    return ['LA', 'LB', 'AR'].map(id => { const w = DATA.WORKOUTS[id]; return { id, name: w.name, variant: w.variant || '', note: w.note || '', icon: id === 'LA' ? 'flower' : id === 'LB' ? 'leaf' : 'dumbbell', color: w.color, abs: !!w.abs, ex: w.ex.map(x => ({ id: x, sets: DATA.EX[x].sets })) }; });
  }
  function migrate() {
    if (!Array.isArray(S.plans) || !S.plans.length) S.plans = defaultPlans();
    S.plans.forEach(p => { p.ex = (p.ex || []).filter(x => x && DATA.EX[x.id]); });
    if (S.run && !S.run.pname) S.run.pname = (DATA.WORKOUTS[S.run.wid] || {}).name || 'Training';
  }
  migrate();
  const flush = () => {""")
rep("  const sessions = () => S.sessions.slice().sort((a, b) => a.end - b.end);",
    """  const sessions = () => S.sessions.slice().sort((a, b) => a.end - b.end);
  const counts = s => s.water !== false;
  const valid = () => sessions().filter(counts);
  function plan(wid) {
    const p = S.plans.find(x => x.id === wid); if (p) return p;
    const w = DATA.WORKOUTS[wid];
    if (w) return { id: wid, name: w.name, variant: w.variant || '', note: '', icon: 'dumbbell', color: w.color, abs: w.abs, ex: w.ex.map(x => ({ id: x, sets: DATA.EX[x].sets })) };
    return { id: wid, name: 'Training', variant: '', note: '', icon: 'dumbbell', color: 'lav', abs: false, ex: [] };
  }
  const planName = s => s.pname || (plan(s.wid).name + (plan(s.wid).variant ? ' ' + plan(s.wid).variant : ''));
  function savePlan(p) { const i = S.plans.findIndex(x => x.id === p.id); if (i >= 0) S.plans[i] = p; else S.plans.push(p); save(); }
  function deletePlan(id) { S.plans = S.plans.filter(x => x.id !== id); save(); }
  const wateredToday = (now = Date.now()) => valid().some(s => dkey(s.end) === dkey(now));""")
rep("    const list = sessions(), byWeek = {}, fert = new Set();", "    const list = valid(), byWeek = {}, fert = new Set();")
rep("    const l = sessions(); if (l.length) return l[l.length - 1].end;", "    const l = valid(); if (l.length) return l[l.length - 1].end;")
rep("    const grace = S.sessions.length ? 4 : 6;", "    const grace = valid().length ? 4 : 6;")
a = src.index('  function recommend() {'); b = src.index('  /* Übungen */', a)
src = src[:a] + """  function recommend() {
    const wi = weekInfo(), list = valid(), today = dkey(Date.now());
    const pl = S.plans.filter(p => p.ex.length + (p.abs ? 1 : 0) >= 3); const ps = pl.length ? pl : S.plans;
    const lastOf = id => { const s = list.filter(x => x.wid === id).pop(); return s ? s.end : 0; };
    const cand = ps.filter(p => !list.some(s => s.wid === p.id && dkey(s.end) === today));
    const pick = (cand.length ? cand : ps).slice().sort((a, b) => lastOf(a.id) - lastOf(b.id))[0];
    const never = !lastOf(pick.id);
    const base = wi.count >= 4 ? 'Wochenziel und Dünger geschafft. Freiwillig weiter?' : wi.count >= 3 ? 'Wochenziel geschafft. Eine vierte Einheit bringt Dünger.' : never ? 'Diesen Plan hast du noch nicht gemacht.' : 'Am längsten nicht mehr gemacht.';
    return { wid: pick.id, reason: wateredToday() ? 'Heute hast du schon gegossen. Erholung ist auch Training.' : base };
  }

""" + src[b:]
rep("    weekInfo, streaks, recommend, exName,", "    weekInfo, streaks, recommend, plan, planName, savePlan, deletePlan, counts, valid, wateredToday, migrate, exName,")
rep("  function replaceAll(obj) { S = Object.assign(fresh(), obj, { run: null, pendingWater: null }); save(true); }",
    "  function replaceAll(obj) { S = Object.assign(fresh(), obj, { run: null, pendingWater: null }); migrate(); save(true); }")

# 4 Ton: lauter und deutlicher, AudioContext auch nach Unterbrechung fortsetzen
rep("if (ac.state === 'suspended') ac.resume(); return ac;", "if (ac.state !== 'running') ac.resume(); return ac;")
rep("    tick: () => tone(1000, .05, 'square', .03),\n    go: () => tone(1320, .25, 'sine', .09),",
    "    tick: () => tone(1000, .07, 'sine', .09),\n    go: () => { tone(1320, .35, 'sine', .16); tone(1980, .25, 'sine', .05, .02); },\n    switch: () => { tone(1046.5, .45, 'sine', .17); tone(1568, .6, 'sine', .14, .16); tone(2093, .4, 'sine', .04, .17); },")

# 5 Icons und Muskelkarte
rep("const ICON = {", "const ICON = {\n  search: 'M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M15.6 15.6 20.5 20.5',")
rep("pair('calves', BK, 11, 197, 6, 13);", "pair('calves', BK, 11, 197, 6, 13) + pair('triceps', BK, 29.5, 66, 4.8, 10, 6) + pair('sidedelt', BK, 27.5, 42, 4.5, 5);")

# 6 Trainingsseite, Auswahl, Planeditor, Start
region('/* ---------- Training ---------- */', '/* ---------- Spieler ---------- */', open(f'{H}/src/training.js', encoding='utf-8').read().replace("${ic('more', 'sm')}</span><input type=\"search\"", "${ic('search', 'sm')}</span><input type=\"search\""))

# 7 Spieler
rep("""      <div class="pl-prog">${Array.from({ length: n }, (_, i) => `<i class="${i < cur ? 'done' : i === cur ? 'cur' : ''}"></i>`).join('')}</div>`;""",
    """      <div class="pl-prog">${Array.from({ length: n }, (_, i) => `<i class="${i < cur ? 'done' : i === cur ? 'cur' : ''}"></i>`).join('')}</div>${waterLine(r)}`;""")
rep("  function head(title) {", """  function waterCount(r) { return r.ex.filter(e => !e.skipped && e.sets.filter(s => s.done).length >= Math.min(2, e.sets.length)).length + (r.abs.on && r.abs.done >= r.abs.total ? 1 : 0); }
  function waterLine(r) {
    const n = waterCount(r), today = Store.wateredToday();
    if (today) return `<div class="wline">${ic('drop', 'sm')} Heute schon gegossen. Diese Einheit zählt für deinen Verlauf.</div>`;
    return `<div class="wline ${n >= 3 ? 'ok' : ''}">${[0, 1, 2].map(i => `<span class="wd ${i < n ? 'on' : ''}">${ic('drop', 'sm')}</span>`).join('')}<span>${n >= 3 ? 'Genug für Wasser, alles Weitere ist Bonus' : `Noch ${3 - n} ${3 - n === 1 ? 'Übung' : 'Übungen'} bis zum Gießen`}</span></div>`;
  }
  function head(title) {""")
rep("    el.innerHTML = head(DATA.WORKOUTS[r.wid].name + (DATA.WORKOUTS[r.wid].variant ? ' ' + DATA.WORKOUTS[r.wid].variant : '')) + `",
    "    el.innerHTML = head(esc(Store.planName(r))) + `")
rep("    const unit = X.free ? '' : 'kg';", "    const unit = X.free ? '' : 'kg', noW = X.free || X.bw || X.time;")
rep("<div class=\"target\">${X.sets} × ${X.reps}${e.perSide ? ' je Seite' : ''}${X.weight != null && !e.sub ? ' · Plan ' + kg(X.weight) : ''}</div>",
    "<div class=\"target\">${e.sets.length} × ${exLabel(e.id)}${X.weight != null && !e.sub && !noW ? ' · Plan ' + kg(X.weight) : ''}</div>")
rep("<div class=\"sethead\"><span>Satz</span><span>${X.free ? '' : 'Gewicht (kg)'}</span><span>Wiederholungen</span><span></span></div>",
    "<div class=\"sethead\"><span>Satz</span><span>${noW ? (X.time ? 'Timer' : '') : 'Gewicht (kg)'}</span><span>${X.time ? 'Sekunden' : 'Wiederholungen'}</span><span></span></div>")
rep("""            ${X.free ? `<div class="small muted" style="font-weight:700;text-align:center">Band</div>` :""",
    """            ${noW ? (X.time ? `<div style="text-align:center"><button class="btn sm soft" data-hold aria-label="Timer für Satz ${i + 1} starten" ${s.done ? 'disabled' : ''}>${ic('timer', 'sm')} Start</button></div>` : `<div class="small muted" style="font-weight:700;text-align:center">${X.free ? 'Band' : 'Körper'}</div>`) :""")
rep("      row.querySelector('[data-ok]').onclick = (ev) => completeSet(i, ev.currentTarget);",
    """      row.querySelector('[data-ok]').onclick = (ev) => completeSet(i, ev.currentTarget);
      const hb = row.querySelector('[data-hold]'); if (hb) hb.onclick = () => { if (s.done) return; r.hold = { i, idx: r.idx }; r.restKind = 'hold'; r.restTotal = +s.r || X.time; r.restEnd = Date.now() + r.restTotal * 1000; Store.save(); FX.play('go'); hideRest(true); showRest(); };""")
rep("    if (!X.free && !e.sub && (s.w == null || s.w === '')) {", "    if (!X.free && !X.bw && !X.time && !e.sub && (s.w == null || s.w === '')) {")
rep("    const rc = btn.getBoundingClientRect(); FX.sparks(", "    const rc = (btn && btn.isConnected ? btn : el).getBoundingClientRect(); FX.sparks(")
rep("    if (!allDone) { r.restTotal = X.rest; r.restEnd = Date.now() + X.rest * 1000; Store.save(); }",
    "    if (!allDone) { r.restKind = 'rest'; r.restTotal = X.rest; r.restEnd = Date.now() + X.rest * 1000; Store.save(); }")
rep("""<div class="grow"><div style="font-weight:800">Pause</div><div class="small muted" id="restNext">Atme durch, gleich geht es weiter.</div>""",
    """<div class="grow"><div style="font-weight:800" id="restTitle">${r.restKind === 'hold' ? 'Halten' : 'Pause'}</div><div class="small muted" id="restNext">${r.restKind === 'hold' ? 'Ruhig weiteratmen, du schaffst das.' : 'Atme durch, gleich geht es weiter.'}</div>""")
rep("""      if (left <= 0 && !restEl._ended) { const me = restEl; me._ended = true; r.restEnd = 0; Store.save(); FX.play('bell'); FX.buzz([60, 60, 60]); $('#restNext').textContent = 'Los geht es mit dem nächsten Satz.'; setTimeout(() => { if (restEl === me) hideRest(); }, 1200); }""",
    """      if (left <= 0 && !restEl._ended && r.restKind === 'hold' && r.hold) { const h = r.hold; r.hold = null; r.restKind = 'rest'; r.restEnd = 0; Store.save(); FX.play('switch'); FX.buzz([60, 60, 60]); hideRest(true); if (r.phase === 'ex' && r.idx === h.idx) completeSet(h.i, null); return; }
      if (left <= 0 && !restEl._ended) { const me = restEl; me._ended = true; r.restEnd = 0; Store.save(); FX.play('bell'); FX.buzz([60, 60, 60]); $('#restNext').textContent = 'Los geht es mit dem nächsten Satz.'; setTimeout(() => { if (restEl === me) hideRest(); }, 1200); }""")
rep("""      if (a.state === 'count') { a.state = 'run'; a.left = 30; a.endAt += 30000; FX.play('go'); FX.buzz(30); Store.save(); render(); return; }""",
    """      if (a.state === 'count') { a.state = 'run'; a.left = 30; a.endAt += 30000; FX.play('switch'); FX.buzz(30); Store.save(); render(); return; }""")
rep("""      a.left = 30; FX.play('go'); FX.buzz(25); Store.save(); render();""", """      a.left = 30; FX.play('switch'); FX.buzz(25); Store.save(); render();""")
rep("""    $('[data-back]', el).onclick = () => { if (r.abs.on) { r.phase = 'abs'; } else { r.phase = 'ex'; r.idx = r.ex.length - 1; } Store.save(); render(); };""",
    """    $('[data-back]', el).onclick = () => { if (r.abs.on || !r.ex.length) { r.abs.on = true; r.phase = 'abs'; } else { r.phase = 'ex'; r.idx = r.ex.length - 1; } Store.save(); render(); };""")
rep("""      <h1 style="margin:8px 2px 4px">Stark gemacht!</h1><p class="muted" style="margin:0 2px 14px">Noch kurz eintragen, dann gießt du deine Pflanze.</p>""",
    """      <h1 style="margin:8px 2px 4px">Stark gemacht!</h1><p class="muted" style="margin:0 2px 14px">${willWater(r) ? 'Noch kurz eintragen, dann gießt du deine Pflanze.' : Store.wateredToday() ? 'Heute hast du schon gegossen. Die Einheit wird trotzdem gespeichert.' : `Für Wasser fehlen noch ${3 - waterCount(r)} ${3 - waterCount(r) === 1 ? 'Übung' : 'Übungen'} (je mindestens 2 Sätze). Du kannst zurück und weitermachen.`}</p>""")
rep("""<button class="btn grow" data-save>${ic('drop', 'sm')} Pflanze gießen</button></div>`;""",
    """<button class="btn grow" data-save>${willWater(r) ? ic('drop', 'sm') + ' Pflanze gießen' : ic('check', 'sm') + ' Speichern'}</button></div>`;""")
rep("  function computePRs(r) {", "  function willWater(r) { return waterCount(r) >= 3 && !Store.wateredToday(); }\n  function computePRs(r) {")
rep("""      id: 's' + Date.now().toString(36), start: r.start, end: Date.now(), wid: r.wid,""",
    """      id: 's' + Date.now().toString(36), start: r.start, end: Date.now(), wid: r.wid, pname: r.pname, water: willWater(r), done: waterCount(r),""")
rep("""    st.sessions.push(sess);
    if (wilt >= .25) st.revived = (st.revived || 0) + 1;""", """    const watered = sess.water, why = Store.wateredToday() ? 'today' : 'few';
    st.sessions.push(sess);
    if (watered && wilt >= .25) st.revived = (st.revived || 0) + 1;""")
rep("""    st.pendingWater = { fromG, toG: Store.plantStage(pl).g, fromPts, toPts, wilt, weekCount: wi.count, fert: wi.count === 4, goalReached: wi.count === 3 };
    st.run = null;
    Store.save(true);
    close();
    go('garten');""", """    st.pendingWater = watered ? { fromG, toG: Store.plantStage(pl).g, fromPts, toPts, wilt, weekCount: wi.count, fert: wi.count === 4, goalReached: wi.count === 3 } : null;
    st.run = null;
    Store.save(true);
    close();
    go('garten');
    if (!watered) setTimeout(() => UI.dialog('Einheit gespeichert', why === 'today' ? 'Deine Pflanze wurde heute schon gegossen. Einmal am Tag reicht ihr, morgen gibt es wieder Wasser.' : 'Für Wasser braucht deine Pflanze mindestens 3 geschaffte Übungen mit je 2 Sätzen. Die Einheit steht trotzdem in deinem Verlauf.'), 500);""")

# 8 Garten, Verlauf, Bibliothek
rep("rec = Store.recommend(), wk = DATA.WORKOUTS[rec.wid];", "rec = Store.recommend(), wk = Store.plan(rec.wid);")
rep("""<ul class="exl">${wk.ex.slice(0, 4).map(id => `<li><span>${esc(Store.exName(id))}</span><span class="muted num">${DATA.EX[id].sets} × ${DATA.EX[id].reps}</span></li>`).join('')}""",
    """<ul class="exl">${wk.ex.slice(0, 4).map(x => `<li><span>${esc(Store.exName(x.id))}</span><span class="muted num">${x.sets} × ${exLabel(x.id)}</span></li>`).join('')}""")
rep("""<h2 style="margin-top:4px">${wk.name}${wk.variant ? ` <span class="tag">${wk.variant}</span>` : ''}</h2>""",
    """<h2 style="margin-top:4px">${esc(wk.name)}${wk.variant ? ` <span class="tag">${esc(wk.variant)}</span>` : ''}</h2>""")
rep("""<p class="small muted">${DATA.WORKOUTS[st.run.wid].name}, begonnen um""", """<p class="small muted">${esc(Store.planName(st.run))}, begonnen um""")
rep("""<h3 style="margin-top:2px">${DATA.WORKOUTS[last.wid].name}</h3>""", """<h3 style="margin-top:2px">${esc(Store.planName(last))}</h3>""")
rep("  const byDay = {}; list.forEach(s => byDay[Store.dkey(s.end)] = s.wid);", "  const byDay = {}; list.filter(Store.counts).forEach(s => byDay[Store.dkey(s.end)] = 'c-' + (Store.plan(s.wid).color || 'lav'));")
rep("""${DATA.WORKOUTS[s.wid].name}${DATA.WORKOUTS[s.wid].variant ? ' ' + DATA.WORKOUTS[s.wid].variant : ''}""", """${esc(Store.planName(s))}${s.water === false ? ' <span class="tag">ohne Wasser</span>' : ''}""")
rep("""  const w = DATA.WORKOUTS[s.wid];
  UI.sheet(w.name + (w.variant ? ' ' + w.variant : ''), `""", """  UI.sheet(esc(Store.planName(s)), `""")
a = src.index('function libSheet() {'); b = src.index('function exerciseSheet(id) {', a)
src = src[:a] + """function libSheet() {
  UI.sheet('Übungsbibliothek', `<p class="muted small" style="margin-bottom:10px">${Object.keys(S().guides).length} von ${Object.keys(DATA.EX).length} Anleitungen gelesen</p><div id="libS"></div>`, { mount: b => exBrowser($('#libS', b), { mode: 'browse' }) });
}
""" + src[b:]
rep("""${e.time ? `<span class="tag peach">${e.time} s im Zirkel</span>` : `<span class="tag">${e.sets} × ${e.reps}${e.perSide ? ' je Seite' : ''}</span>`}""",
    """${DATA.ABS.includes(id) ? `<span class="tag peach">${e.time} s im Zirkel</span>` : `<span class="tag">${e.sets} × ${exLabel(id)}</span>`}""")
rep("  const weighted = Object.values(DATA.EX).filter(e => !e.time && !e.free);", "  const weighted = Object.values(DATA.EX).filter(e => !e.time && !e.free && !e.bw && Store.exHistory(e.id).length || e.id === progEx);")

# 9 Stil
rep(".heat i.LA{background:var(--peach)}.heat i.LB{background:var(--mint)}.heat i.AR{background:#B9A3D6}",
    ".heat i.LA,.heat i.c-peach{background:var(--peach)}.heat i.LB,.heat i.c-mint{background:var(--mint)}.heat i.AR,.heat i.c-lav{background:#B9A3D6}.heat i.c-sky{background:#9DC4E3}")
rep(".wcard.peach{background:var(--peach-soft)}.wcard.mint{background:var(--mint-soft)}.wcard.lav{background:var(--accent-soft)}",
    """.wcard.peach{background:var(--peach-soft)}.wcard.mint{background:var(--mint-soft)}.wcard.lav{background:var(--accent-soft)}.wcard.sky{background:var(--sky-soft)}
.picon{width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.7);display:grid;place-items:center;flex:none;color:#4F3F86}
.exsearch{display:flex;align-items:center;gap:8px;background:#fff;border-radius:16px;padding:0 12px;box-shadow:0 1px 0 var(--line)}
.exsearch input{border:0;background:transparent;box-shadow:none;padding:12px 0;flex:1;font-size:16px;min-width:0}
.exsearch .exs-ic{color:var(--muted);display:grid}
.extile{position:relative}
.extile.on{box-shadow:inset 0 0 0 2.5px var(--btn)}
.extile .pickmark{position:absolute;top:12px;right:12px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#fff;color:var(--btn);box-shadow:0 1px 3px rgba(66,55,72,.18)}
.extile.on .pickmark{background:var(--btn);color:#fff}
.extile .infob{position:absolute;top:12px;left:12px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.9);color:var(--muted)}
.stickyfoot{position:sticky;bottom:0;padding:12px 0 calc(6px + env(safe-area-inset-bottom));background:linear-gradient(rgba(251,243,236,0),var(--bg) 30%);margin-top:8px;z-index:2}
.iconpick{display:grid;grid-template-columns:repeat(8,1fr);gap:6px}
.iconpick button{aspect-ratio:1;border-radius:12px;background:#fff;display:grid;place-items:center;color:var(--ink);box-shadow:0 1px 0 var(--line)}
.iconpick button.on{background:var(--btn);color:#fff}
.colpick{width:40px;height:40px;border-radius:50%;box-shadow:0 1px 0 var(--line)}
.colpick.on{box-shadow:0 0 0 3px #fff,0 0 0 5px var(--btn)}
.planlist .listrow{gap:8px;padding:8px 6px}
svg.fig.mini{width:58px;height:46px;flex:none;background:#FBF7FA;border-radius:10px}
.step.small{display:flex;align-items:center;gap:2px}.step.small button{width:30px;height:30px}.step.small .num{min-width:16px;text-align:center;font-weight:800}
.planlist .col{display:flex;flex-direction:column}.planlist .col .iconbtn{width:30px;height:24px}.planlist .col [data-up] svg{transform:rotate(90deg)}.planlist .col [data-dn] svg{transform:rotate(90deg)}
.iconbtn.sm{width:34px;height:34px}.iconbtn[disabled]{opacity:.3}
.chips .chip{flex:none}
.wline{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--muted);padding:6px 16px 0}
.wline .wd{color:#C7D9E6;display:grid}.wline .wd.on{color:var(--drop)}.wline.ok{color:#2F6148}""")

out = f'{H}/dist'; os.makedirs(out, exist_ok=True)
open(f'{out}/artifact.html', 'w', encoding='utf-8').write(src)
anchor = '<meta name="apple-mobile-web-app-title" content="Bloom">'
assert src.count(anchor) == 1
open(f'{out}/index.html', 'w', encoding='utf-8').write(src.replace(anchor, anchor + '\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">'))
scripts = re.findall(r'<script(?![^>]*src)[^>]*>(.*?)</script>', src, re.S)
open('/tmp/bloom_all.js', 'w').write('\n;\n'.join(scripts))
r = subprocess.run(['node', '--check', '/tmp/bloom_all.js'], capture_output=True, text=True)
print('Syntax', 'ok' if r.returncode == 0 else r.stderr[:2000])
print('Groesse', len(src.encode()) // 1024, 'KB')
