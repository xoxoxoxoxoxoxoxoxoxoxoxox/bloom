/* ---------- Training ---------- */
const PCOL = { peach: 'var(--peach)', mint: 'var(--mint)', lav: '#B9A3D6', sky: '#9DC4E3' };
function exLabel(id) { const e = DATA.EX[id]; return e.time ? `${e.time} s` : `${e.reps}${e.perSide ? ' je Seite' : ''}`; }
function estMin(wid) {
  const w = Store.plan(wid); let s = 0;
  w.ex.forEach(x => { const e = DATA.EX[x.id]; if (!e) return; const work = e.time ? e.time * (e.perSide ? 2 : 1) + 15 : (e.perSide ? 70 : 40); s += x.sets * (work + (e.rest || 60)); });
  if (w.abs) s += 270 + 60;
  return Math.max(5, Math.round(s / 60 / 5) * 5);
}
function weekStrip() {
  const ws = Store.weekStart(Date.now()), today = Store.dkey(Date.now()), list = Store.sessions().filter(Store.counts);
  return `<div class="row" style="justify-content:space-between">${Array.from({ length: 7 }, (_, i) => {
    const d = new Date(ws); d.setDate(d.getDate() + i); const k = Store.dkey(d);
    const s = list.filter(x => Store.dkey(x.end) === k).pop();
    const col = s ? (PCOL[Store.plan(s.wid).color] || '#B9A3D6') : '#fff';
    return `<div style="text-align:center;flex:1"><div class="small muted" style="font-weight:700">${DOW[d.getDay()]}</div><div style="margin:4px auto 0;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:${col};${k === today ? 'box-shadow:inset 0 0 0 2px var(--ink);' : 'box-shadow:0 1px 0 var(--line);'}font-weight:800;font-size:14px">${s ? ic('drop', 'sm') : d.getDate()}</div></div>`;
  }).join('')}</div>`;
}
function planCard(id, rec) {
  const w = Store.plan(id);
  const n = w.ex.length + (w.abs ? 1 : 0);
  return `<div class="wcard ${w.color || 'lav'}">
    <div class="row" style="gap:10px;align-items:center"><span class="picon">${ic(w.icon || 'dumbbell')}</span><div class="grow">${rec && rec.wid === id ? '<span class="tag peach" style="margin-bottom:4px">Empfohlen</span>' : ''}<h2>${esc(w.name)}${w.variant ? ` <span class="tag">${esc(w.variant)}</span>` : ''}</h2>
    <p class="small muted" style="margin-top:2px">${n} ${n === 1 ? 'Übung' : 'Übungen'} · etwa ${estMin(id)} min${w.note ? ' · ' + esc(w.note) : ''}</p></div>
    <button class="iconbtn" data-edit="${id}" aria-label="${esc(w.name)} bearbeiten">${ic('edit')}</button></div>
    <ul class="exl">${w.ex.map(x => { const e = DATA.EX[x.id]; if (!e) return ''; const cw = Store.curWeight(x.id); return `<li><button class="row" data-ex="${x.id}" style="text-align:left;gap:6px">${esc(Store.exName(x.id))}${e.key ? ' <span class="tag">wichtig</span>' : ''}</button><span class="muted num">${x.sets} × ${exLabel(x.id)}${cw && !e.bw && !e.time ? ' · ' + kg(cw) : ''}</span></li>`; }).join('')}
    ${w.abs ? `<li><button class="row" data-abs style="text-align:left">Abs Zirkel</button><span class="muted">9 × 30 s ohne Pause</span></li>` : ''}</ul>
    ${n < 3 ? `<p class="small" style="margin:-4px 0 10px;color:#8A4A32">Mindestens 3 Übungen, damit deine Pflanze Wasser bekommt.</p>` : ''}
    <button class="btn block" data-start="${id}">${ic('play', 'sm')} Starten</button></div>`;
}
function renderTraining() {
  const el = $('#s-training'), rec = Store.recommend(), wi = Store.weekInfo(), plans = S().plans;
  const order = [rec.wid, ...plans.map(p => p.id).filter(x => x !== rec.wid)].filter(id => plans.some(p => p.id === id));
  el.innerHTML = `<div class="top"><div><h1>Training</h1><div class="sub">${wi.count >= 3 ? 'Wochenziel geschafft' : `Noch ${3 - wi.count} ${3 - wi.count === 1 ? 'Einheit' : 'Einheiten'} bis zum Wochenziel`}</div></div></div>
    <div class="card" style="margin-bottom:12px">${weekStrip()}<p class="small muted" style="margin-top:10px">Drei Einheiten pro Woche, die Tage wählst du frei. Gegossen wird ab 3 geschafften Übungen, einmal pro Tag.</p></div>
    <div class="row between" style="margin:16px 2px 10px"><h3>Deine Pläne</h3><button class="btn sm soft" id="newPlan">${ic('plus', 'sm')} Neuer Plan</button></div>
    <div class="stack">${order.map(id => planCard(id, rec)).join('')}</div>
    <h3 style="margin:22px 2px 10px">Übungsbibliothek</h3>
    <div id="libHost"></div>`;
  $$('[data-start]', el).forEach(b => b.onclick = () => startWorkout(b.dataset.start));
  $$('[data-edit]', el).forEach(b => b.onclick = () => planEditor(b.dataset.edit));
  $$('.wcard [data-ex]', el).forEach(b => b.onclick = () => exerciseSheet(b.dataset.ex));
  $$('[data-abs]', el).forEach(b => b.onclick = () => exerciseSheet('cycleR'));
  $('#newPlan').onclick = () => newPlanSheet();
  exBrowser($('#libHost'), { mode: 'browse' });
}

/* Übungsauswahl: Suche, Kategorien, Raster mit Figur. mode 'browse' öffnet Anleitungen, 'pick' wählt aus */
const norm = s => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9 ]/g, ' ');
function exBrowser(host, opt) {
  const st = { q: '', cat: 'all', home: false, sel: opt.sel || new Set() };
  const pool = Object.values(DATA.EX).filter(e => opt.mode === 'browse' || !DATA.ABS.includes(e.id) || e.id === 'cycleR');
  host.innerHTML = `<div class="exsearch"><span class="exs-ic">${ic('more', 'sm')}</span><input type="search" placeholder="Übung suchen, zum Beispiel Po, Bank, Plank" aria-label="Übung suchen" enterkeyhint="search"></div>
    <div class="chips" style="margin:10px 0 4px"><button class="chip on" data-cat="all">Alle</button>${DATA.CATS.map(([k, t]) => `<button class="chip" data-cat="${k}">${t}</button>`).join('')}${opt.mode === 'browse' ? '' : ''}<button class="chip" data-cat="abs">Abs Zirkel</button><button class="chip" data-home>${ic('home', 'sm')} Ohne Geräte</button></div>
    <div class="exgrid" data-grid></div><p class="small muted" data-empty hidden style="text-align:center;margin:18px 0">Keine Übung gefunden. Probier ein anderes Wort.</p>`;
  const grid = $('[data-grid]', host);
  function match(e) {
    if (st.cat === 'abs') { if (!DATA.ABS.includes(e.id)) return false; }
    else if (st.cat !== 'all' && e.cat !== st.cat) return false;
    if (st.cat !== 'abs' && opt.mode === 'browse' && st.cat === 'all' && false) return false;
    if (st.home && !(e.gear || []).some(g => g === 'none' || g === 'band')) return false;
    if (!st.q) return true;
    const hay = norm([Store.exName(e.id), e.name, e.sub, e.equip, (e.prim || []).map(m => DATA.MUSCLES[m]).join(' '), (DATA.CATS.find(c => c[0] === e.cat) || [])[1]].join(' '));
    return norm(st.q).split(' ').filter(Boolean).every(w => hay.includes(w));
  }
  function draw() {
    const list = (st.cat === 'abs' ? Object.values(DATA.EX).filter(e => DATA.ABS.includes(e.id)) : pool).filter(match);
    grid.innerHTML = list.map(e => {
      const on = st.sel.has(e.id), inAbs = DATA.ABS.includes(e.id);
      return `<button class="extile ${on ? 'on' : ''}" data-pick="${e.id}" aria-pressed="${on}"><svg class="fig" data-fig="${e.id}"></svg>
        ${opt.mode === 'pick' ? `<span class="pickmark" aria-hidden="true">${ic(on ? 'check' : 'plus', 'sm')}</span><span class="infob" data-info="${e.id}" role="button" aria-label="Anleitung ${esc(Store.exName(e.id))}">${ic('info', 'sm')}</span>` : ''}
        <div class="t">${esc(Store.exName(e.id))}</div><div class="s">${inAbs && opt.mode === 'browse' ? '30 s im Zirkel' : `${e.sets} × ${exLabel(e.id)}`}${S().guides[e.id] && opt.mode === 'browse' ? ' · gelesen' : ''}</div></button>`;
    }).join('');
    $('[data-empty]', host).hidden = list.length > 0;
    $$('svg[data-fig]', grid).forEach((s, i) => Figure.mount(s, s.dataset.fig, opt.mode === 'pick' ? { still: Figure.cycle(s.dataset.fig) * .55 } : { off: i * .37 }));
    $$('[data-pick]', grid).forEach(b => b.onclick = ev => {
      const id = b.dataset.pick;
      if (ev.target.closest('[data-info]')) { exerciseSheet(id); return; }
      if (opt.mode === 'browse') { exerciseSheet(id); return; }
      if (DATA.ABS.includes(id)) { UI.toast('Abs Zirkel im Plan einschalten, die Übungen laufen dort automatisch'); return; }
      if (st.sel.has(id)) st.sel.delete(id); else st.sel.add(id);
      b.classList.toggle('on', st.sel.has(id)); b.setAttribute('aria-pressed', st.sel.has(id)); b.querySelector('.pickmark').innerHTML = ic(st.sel.has(id) ? 'check' : 'plus', 'sm');
      FX.play('tap'); opt.onChange && opt.onChange(st.sel);
    });
  }
  const inp = $('input', host); let tq = 0;
  inp.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { st.q = inp.value.trim(); draw(); }, 120); };
  $$('[data-cat]', host).forEach(b => b.onclick = () => { st.cat = b.dataset.cat; $$('[data-cat]', host).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  $('[data-home]', host).onclick = e => { st.home = !st.home; e.currentTarget.classList.toggle('on', st.home); draw(); };
  draw();
  return st;
}
function exercisePicker(selected, onDone) {
  const sel = new Set(selected);
  UI.sheet('Übungen auswählen', `<p class="muted small" style="margin-bottom:10px">Tippe Übungen an, um sie hinzuzufügen oder zu entfernen. Das i zeigt die Anleitung.</p><div id="pickHost"></div>
    <div class="stickyfoot"><button class="btn block" data-done>${ic('check', 'sm')} <span data-cnt>${sel.size} ausgewählt</span> · Übernehmen</button></div>`, {
    mount: (b, close) => {
      exBrowser($('#pickHost', b), { mode: 'pick', sel, onChange: s => { $('[data-cnt]', b).textContent = `${s.size} ausgewählt`; } });
      $('[data-done]', b).onclick = () => { onDone([...sel]); close(); };
    }
  });
}

/* Plan anlegen und bearbeiten */
function newPlanSheet() {
  UI.sheet('Neuer Plan', `<p class="muted small" style="margin-bottom:10px">Starte leer oder mit einer Vorlage. Alles lässt sich danach anpassen.</p>
    <div class="list"><button class="listrow" data-tpl=""><span class="ic-wrap">${ic('plus', 'sm')}</span><span class="grow"><span class="t" style="display:block">Leerer Plan</span><span class="s">Übungen selbst auswählen</span></span></button>
    ${DATA.PRESETS.map((p, i) => `<button class="listrow" data-tpl="${i}"><span class="ic-wrap">${ic(p.icon, 'sm')}</span><span class="grow"><span class="t" style="display:block">${esc(p.name)}${p.variant ? ' ' + p.variant : ''}</span><span class="s">${p.ex.map(id => DATA.EX[id].name).slice(0, 4).join(', ')}${p.ex.length > 4 ? ' …' : ''}${p.abs ? ' + Abs Zirkel' : ''}</span></span></button>`).join('')}</div>`, {
    mount: (b, close) => $$('[data-tpl]', b).forEach(x => x.onclick = () => {
      const p = x.dataset.tpl === '' ? null : DATA.PRESETS[+x.dataset.tpl];
      const draft = { id: 'p' + Date.now().toString(36), name: p ? p.name : '', variant: p ? (p.variant || '') : '', icon: p ? p.icon : 'flower', color: p ? p.color : 'lav', abs: p ? !!p.abs : false, ex: p ? p.ex.map(id => ({ id, sets: DATA.EX[id].sets })) : [], isNew: true };
      close(); setTimeout(() => planEditor(null, draft), 280);
    })
  });
}
function planEditor(id, draft) {
  const orig = id ? Store.plan(id) : null;
  const d = draft || JSON.parse(JSON.stringify({ id: orig.id, name: orig.name, variant: orig.variant || '', note: orig.note || '', icon: orig.icon || 'dumbbell', color: orig.color || 'lav', abs: !!orig.abs, ex: orig.ex }));
  let closeFn = null;
  const html = () => `<label class="small muted" style="font-weight:700">Name</label>
    <input type="text" id="pName" maxlength="28" placeholder="Zum Beispiel Po Tag" value="${esc(d.name)}" aria-label="Name des Plans" style="margin:4px 0 12px">
    <div class="small muted" style="font-weight:700;margin-bottom:6px">Symbol</div>
    <div class="iconpick">${DATA.PICONS.map(n => `<button class="${d.icon === n ? 'on' : ''}" data-icon="${n}" aria-label="Symbol ${n}" aria-pressed="${d.icon === n}">${ic(n)}</button>`).join('')}</div>
    <div class="small muted" style="font-weight:700;margin:12px 0 6px">Farbe</div>
    <div class="row" style="gap:10px">${Object.keys(PCOL).map(c => `<button class="colpick ${d.color === c ? 'on' : ''}" data-col="${c}" style="background:${PCOL[c]}" aria-label="Farbe ${c}" aria-pressed="${d.color === c}"></button>`).join('')}</div>
    <div class="row between" style="margin:18px 0 8px"><h3>Übungen</h3><span class="small muted">${d.ex.length + (d.abs ? 1 : 0)} von mindestens 3</span></div>
    <div class="list planlist">${d.ex.map((x, i) => `<div class="listrow" data-row="${i}"><svg class="fig mini" data-fig="${x.id}"></svg><span class="grow"><span class="t" style="display:block">${esc(Store.exName(x.id))}</span><span class="s">${exLabel(x.id)} pro Satz</span></span>
      <div class="step small"><button data-sets="-1" aria-label="Weniger Sätze">${ic('minus', 'sm')}</button><span class="num">${x.sets}</span><button data-sets="1" aria-label="Mehr Sätze">${ic('plus', 'sm')}</button></div>
      <div class="col"><button class="iconbtn sm" data-up ${i === 0 ? 'disabled' : ''} aria-label="Nach oben">${ic('chevL', 'sm')}</button><button class="iconbtn sm" data-dn ${i === d.ex.length - 1 ? 'disabled' : ''} aria-label="Nach unten">${ic('chevR', 'sm')}</button></div>
      <button class="iconbtn sm" data-rm aria-label="Entfernen">${ic('x', 'sm')}</button></div>`).join('') || '<p class="small muted" style="padding:14px">Noch keine Übungen. Füg unten welche hinzu.</p>'}</div>
    <button class="btn soft block" data-add style="margin-top:10px">${ic('plus', 'sm')} Übungen hinzufügen</button>
    <div class="list" style="margin-top:14px"><button class="listrow" id="pAbs" role="switch" aria-checked="${d.abs}"><span class="ic-wrap">${ic('sun', 'sm')}</span><span class="grow"><span class="t" style="display:block">Abs Zirkel anhängen</span><span class="s">9 × 30 s, gibt Sonnenlicht und zählt als eine Übung</span></span><span class="toggle ${d.abs ? 'on' : ''}" aria-hidden="true"></span></button></div>
    <div class="stickyfoot row" style="gap:10px">${id ? `<button class="btn white" data-del aria-label="Plan löschen">${ic('trash', 'sm')}</button><button class="btn white" data-dup aria-label="Plan kopieren">${ic('copy', 'sm')}</button>` : ''}<button class="btn grow" data-save>${ic('check', 'sm')} Speichern</button></div>`;
  function wire(b) {
    $('#pName', b).oninput = e => { d.name = e.target.value; };
    $$('[data-icon]', b).forEach(x => x.onclick = () => { d.icon = x.dataset.icon; redraw(b); });
    $$('[data-col]', b).forEach(x => x.onclick = () => { d.color = x.dataset.col; redraw(b); });
    $$('[data-row]', b).forEach(r => {
      const i = +r.dataset.row, x = d.ex[i];
      r.querySelectorAll('[data-sets]').forEach(btn => btn.onclick = () => { x.sets = Math.min(6, Math.max(2, x.sets + +btn.dataset.sets)); FX.play('tap'); redraw(b); });
      r.querySelector('[data-up]').onclick = () => { if (i > 0) { [d.ex[i - 1], d.ex[i]] = [d.ex[i], d.ex[i - 1]]; redraw(b); } };
      r.querySelector('[data-dn]').onclick = () => { if (i < d.ex.length - 1) { [d.ex[i + 1], d.ex[i]] = [d.ex[i], d.ex[i + 1]]; redraw(b); } };
      r.querySelector('[data-rm]').onclick = () => { d.ex.splice(i, 1); redraw(b); };
    });
    $$('svg[data-fig]', b).forEach(s => Figure.mount(s, s.dataset.fig, { still: Figure.cycle(s.dataset.fig) * .55 }));
    $('[data-add]', b).onclick = () => exercisePicker(d.ex.map(x => x.id), ids => {
      const keep = d.ex.filter(x => ids.includes(x.id)); ids.forEach(k => { if (!keep.some(x => x.id === k)) keep.push({ id: k, sets: Math.max(2, DATA.EX[k].sets || 3) }); });
      d.ex = keep; redraw(b);
    });
    $('#pAbs', b).onclick = () => { d.abs = !d.abs; FX.play('tap'); redraw(b); };
    $('[data-save]', b).onclick = () => {
      d.name = (d.name || '').trim();
      if (!d.name) { UI.toast('Gib deinem Plan einen Namen'); $('#pName', b).focus(); return; }
      if (d.ex.length + (d.abs ? 1 : 0) < 3) { UI.toast('Mindestens 3 Übungen, sonst bekommt deine Pflanze kein Wasser'); return; }
      Store.savePlan({ id: d.id, name: d.name.slice(0, 28), variant: d.variant || '', note: d.note || '', icon: d.icon, color: d.color, abs: d.abs, ex: d.ex.map(x => ({ id: x.id, sets: x.sets })) });
      FX.play('plip'); UI.toast('Plan gespeichert'); closeFn(); route();
    };
    const del = $('[data-del]', b); if (del) del.onclick = async () => {
      if (S().plans.length <= 1) { UI.toast('Mindestens ein Plan muss bleiben'); return; }
      const ok = await UI.dialog('Plan löschen?', `„${esc(d.name)}“ wird gelöscht. Deine bisherigen Einheiten bleiben im Verlauf.`, [{ l: 'Abbrechen', v: false }, { l: 'Löschen', v: true, danger: true }]);
      if (ok) { Store.deletePlan(d.id); closeFn(); route(); UI.toast('Plan gelöscht'); }
    };
    const dup = $('[data-dup]', b); if (dup) dup.onclick = () => { const c = { ...JSON.parse(JSON.stringify(d)), id: 'p' + Date.now().toString(36), name: (d.name + ' Kopie').slice(0, 28), isNew: true }; closeFn(); setTimeout(() => planEditor(null, c), 280); };
  }
  function redraw(b) { const y = b.parentElement.scrollTop; b.innerHTML = html(); wire(b); b.parentElement.scrollTop = y; }
  closeFn = UI.sheet(id ? 'Plan bearbeiten' : 'Neuer Plan', `<div id="pe"></div>`, { mount: (b, close) => { closeFn = close; const h = $('#pe', b); h.innerHTML = html(); wire(h); } });
}

async function startWorkout(wid) {
  const st = S();
  if (st.run) {
    const v = await UI.dialog('Training läuft noch', `Du hast ${esc(Store.planName(st.run))} noch offen. Fortsetzen oder neu starten?`, [{ l: 'Neu starten', v: 'new', danger: true }, { l: 'Fortsetzen', v: 'resume', primary: true }]);
    if (v === 'resume') return Player.open();
    if (v !== 'new') return;
  }
  const w = Store.plan(wid);
  st.run = {
    wid, pname: w.name + (w.variant ? ' ' + w.variant : ''), start: Date.now(), idx: 0, phase: w.ex.length ? 'ex' : 'abs',
    ex: w.ex.filter(x => DATA.EX[x.id]).map(x => {
      const id = x.id, e = DATA.EX[id], sg = Store.suggestion(id), cw = Store.curWeight(id);
      const last = Store.exHistory(id).slice(-1)[0];
      const w0 = sg ? sg.to : cw, noW = e.free || e.bw || e.time;
      return { id, sub: null, label: id === 'band' ? (st.bandLabel || '') : '', perSide: !!e.perSide, skipped: false, sugg: sg, sets: Array.from({ length: x.sets }, (_, i) => ({ w: noW ? null : (w0 ?? null), r: e.time ? e.time : sg ? 8 : ((last && last.e.sets[i] && last.e.sets[i].r) || e.reps), done: false, side: 0 })) };
    }),
    abs: { on: !!w.abs, i: 0, left: 30, state: 'idle', clean: true, done: 0, total: DATA.ABS.length, endAt: 0 },
    feel: null, note: '', restEnd: 0, restTotal: 0, hold: null
  };
  Store.save();
  Player.open();
}

