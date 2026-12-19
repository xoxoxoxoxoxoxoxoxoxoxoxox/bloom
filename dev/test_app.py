"""Ende-zu-Ende-Test für Bloom 2 auf Handygröße. Aufruf: python3 test_app.py dist/artifact.html
Prüft: Migration alter Daten, Pläne, Suche, Gießregel (3 Übungen, einmal am Tag), Haltetimer, Zirkelton, Fehlerfreiheit."""
import sys, asyncio, json, time
from playwright.async_api import async_playwright
PATH = sys.argv[1]
OUT = '/home/claude/bloom/v6/shots'
import os; os.makedirs(OUT, exist_ok=True)
fails = []
def ok(c, msg):
    print(('OK   ' if c else 'FEHLT') + ' ' + msg)
    if not c: fails.append(msg)

OLD = {"v": 1, "createdAt": 1764000000000, "onboarded": True, "plants": [{"id": 1, "seed": 4242, "flowerSet": 0, "pot": "terra", "name": "Mila", "startedAt": 1764000000000, "pointsAtStart": 0, "done": False, "finalPts": 0}],
       "active": 0, "sessions": [{"id": "s1", "start": 1764100000000, "end": 1764103000000, "wid": "LA", "ex": [{"id": "hipthrust", "name": "Hip Thrusts", "sub": None, "perSide": False, "skipped": False, "sets": [{"w": 25, "r": 10}]}], "abs": None, "feel": "gut", "note": "", "prs": []},
                                  {"id": "s2", "start": 1764300000000, "end": 1764303000000, "wid": "AR", "ex": [], "abs": None, "feel": None, "note": "", "prs": []}],
       "cur": {}, "names": {}, "ach": {}, "achSeen": {}, "guides": {}, "wissen": {}, "taps": 0, "settings": {"sound": True, "haptics": True, "motion": "auto"}, "decoOn": ["can"], "run": None, "pendingWater": None}

async def closeOverlays(pg):
    for _ in range(8):
        n = await pg.evaluate("(()=>{const b=[...document.querySelectorAll('.dialog button, .achcard button, button')].find(x=>/^(Schön|OK|Verstanden|Später)/.test(x.textContent.trim())&&x.offsetParent);if(b){b.click();return 1}return 0})()")
        await pg.wait_for_timeout(500)
        if not n: break

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e) + ' @ ' + (e.stack or '')[:300]))
        await pg.route('**/fonts.g*/**', lambda r: r.abort())
        await pg.add_init_script(f"try{{ if(!sessionStorage.getItem('seeded')){{ localStorage.setItem('bloom-trainingsgarten-v1', JSON.stringify({json.dumps(OLD)})); sessionStorage.setItem('seeded','1'); }} }}catch(e){{}}")
        await pg.goto('file://' + PATH); await pg.wait_for_timeout(1500)
        await pg.evaluate("document.dispatchEvent(new PointerEvent('pointerdown'))")
        await closeOverlays(pg)
        st = await pg.evaluate("JSON.parse(localStorage.getItem('bloom-trainingsgarten-v1')||'{}')")
        # Migration
        plans = await pg.evaluate("Store.get().plans.map(p=>p.id+':'+p.ex.length+':'+p.abs)")
        ok(plans[:3] == ['LA:6:true', 'LB:6:true', 'AR:4:false'], f'Migration legt Standardpläne an {plans}')
        ok(await pg.evaluate("Store.valid().length") == 2, 'Alte Einheiten zählen weiter')
        ok(await pg.evaluate("Object.keys(DATA.EX).length") == 71, 'Übungen gesamt 71')
        # Trainingsseite
        await pg.evaluate("go('training')"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f'{OUT}/01_training.png')
        await pg.evaluate("window.scrollTo(0, document.body.scrollHeight*0.55)"); await pg.wait_for_timeout(600)
        await pg.screenshot(path=f'{OUT}/02_bibliothek.png')
        # Suche
        await pg.fill('#libHost input', 'plank'); await pg.wait_for_timeout(500)
        n = await pg.evaluate("document.querySelectorAll('#libHost [data-pick]').length")
        ok(n >= 2, f'Suche "plank" findet {n} Übungen')
        await pg.fill('#libHost input', 'po bank'); await pg.wait_for_timeout(500)
        ids = await pg.evaluate("[...document.querySelectorAll('#libHost [data-pick]')].map(x=>x.dataset.pick)")
        ok('hipthrust' in ids, f'Suche "po bank" findet Hip Thrusts {ids[:6]}')
        await pg.fill('#libHost input', ''); await pg.wait_for_timeout(300)
        await pg.click('#libHost [data-home]'); await pg.wait_for_timeout(400)
        ids = await pg.evaluate("[...document.querySelectorAll('#libHost [data-pick]')].map(x=>x.dataset.pick)")
        ok('legpress' not in ids and 'glutebridge' in ids, f'Filter ohne Geräte ({len(ids)} Übungen)')
        await pg.click('#libHost [data-home]'); await pg.wait_for_timeout(300)
        # Neuer Plan aus Vorlage "Bauch & Core"
        await pg.evaluate("window.scrollTo(0,0)"); await pg.click('#newPlan'); await pg.wait_for_timeout(700)
        await pg.screenshot(path=f'{OUT}/03_neuer_plan.png')
        await pg.click('[data-tpl="5"]'); await pg.wait_for_timeout(1100)
        await pg.screenshot(path=f'{OUT}/04_editor.png')
        # Übungen hinzufügen über Auswahl
        await pg.click('[data-add]'); await pg.wait_for_timeout(900)
        await pg.fill('#pickHost input', 'glute'); await pg.wait_for_timeout(500)
        await pg.screenshot(path=f'{OUT}/05_auswahl.png')
        await pg.click('#pickHost [data-pick="glutebridge"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-done]'); await pg.wait_for_timeout(900)
        cnt = await pg.evaluate("document.querySelectorAll('#pe [data-row]').length")
        ok(cnt == 7, f'Auswahl fügt Übung hinzu ({cnt} im Plan)')
        await pg.fill('#pName', 'Core & Po'); await pg.click('#pe [data-icon="moon"]'); await pg.wait_for_timeout(200)
        await pg.click('#pe [data-row="6"] [data-up]'); await pg.wait_for_timeout(200)
        order = await pg.evaluate("[...document.querySelectorAll('#pe [data-row] .t')].map(x=>x.textContent)")
        ok(order[5] == 'Glute Bridge', f'Reihenfolge ändern ({order[5]})')
        await pg.screenshot(path=f'{OUT}/06_editor_bearbeitet.png')
        await pg.click('#pe [data-save]'); await pg.wait_for_timeout(1000)
        p = await pg.evaluate("Store.get().plans.find(p=>p.name==='Core & Po')")
        ok(p and p['icon'] == 'moon' and len(p['ex']) == 7, 'Plan gespeichert mit Name, Symbol und Übungen')
        # Zu kleiner Plan wird abgelehnt
        await pg.evaluate("planEditor(null,{id:'ptest',name:'Mini',icon:'leaf',color:'mint',abs:false,ex:[{id:'squat',sets:2}],isNew:true})"); await pg.wait_for_timeout(800)
        await pg.click('#pe [data-save]'); await pg.wait_for_timeout(400)
        ok(not await pg.evaluate("Store.get().plans.some(p=>p.id==='ptest')"), 'Plan mit weniger als 3 Übungen wird nicht gespeichert')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        # Training: nur 2 Übungen geschafft -> kein Wasser
        await pg.evaluate("FX._log=[]; const p0=FX.play; FX.play=(n,...a)=>{FX._log.push(n); try{p0(n,...a)}catch(e){}}")
        pid = p['id']
        await pg.evaluate(f"startWorkout('{pid}')"); await pg.wait_for_timeout(1000)
        await pg.screenshot(path=f'{OUT}/07_spieler_plank.png')
        # Haltetimer bei Plank (Zeitübung): verkürzt testen
        await pg.click('.setrow[data-i="0"] [data-hold]'); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{OUT}/08_halten.png')
        await pg.evaluate("Store.get().run.restEnd = Date.now()+300"); await pg.wait_for_timeout(1200)
        done0 = await pg.evaluate("Store.get().run.ex[0].sets[0].done")
        ok(done0, 'Haltetimer hakt den Satz nach Ablauf ab')
        ok('switch' in await pg.evaluate("FX._log"), 'Haltetimer spielt Signalton')
        async def finishSets(k):
            await pg.evaluate("Store.get().run.restEnd=0")
            for i in range(k):
                await pg.evaluate(f"(()=>{{const b=document.querySelector('.setrow[data-i=\"{i}\"] [data-ok]'); b && b.click();}})()"); await pg.wait_for_timeout(250)
                await pg.evaluate("(()=>{const b=document.querySelector('.setrow .sides') ? document.querySelector('.setrow.cur [data-ok]') : null; b && b.click();})()"); await pg.wait_for_timeout(200)
                await pg.evaluate("Store.get().run.restEnd=0; const k=document.querySelector('.rest [data-pskip]'); k && k.click()")
        await finishSets(3)
        wl = await pg.evaluate("document.querySelector('.wline').textContent")
        ok('2 Übungen' in wl, f'Wasseranzeige nach 1 Übung: {wl.strip()}')
        await pg.evaluate("document.querySelectorAll('.celebrate').forEach(x=>x.remove()); document.querySelector('[data-next]').click()"); await pg.wait_for_timeout(600)
        await finishSets(3)
        await pg.screenshot(path=f'{OUT}/09_spieler_crunch.png')
        # direkt zum Abschluss
        await pg.evaluate("const r=Store.get().run; r.phase='finish'; Store.save(); Player.close(); Player.open();"); await pg.wait_for_timeout(900)
        await pg.screenshot(path=f'{OUT}/10_abschluss_ohne_wasser.png')
        lbl = await pg.evaluate("document.querySelector('[data-save]').textContent")
        ok('Speichern' in lbl, f'Mit 2 Übungen kein Gießen ({lbl.strip()})')
        # zurück, dritte Übung schaffen
        await pg.evaluate("const r=Store.get().run; r.phase='ex'; r.idx=2; Store.save(); Player.close(); Player.open();"); await pg.wait_for_timeout(800)
        await finishSets(3)
        await pg.evaluate("const r=Store.get().run; r.phase='finish'; Store.save(); Player.close(); Player.open();"); await pg.wait_for_timeout(900)
        lbl = await pg.evaluate("document.querySelector('[data-save]').textContent")
        ok('gießen' in lbl, f'Mit 3 Übungen wird gegossen ({lbl.strip()})')
        await pg.click('[data-save]'); await pg.wait_for_timeout(5500)
        await closeOverlays(pg)
        last = await pg.evaluate("Store.sessions().slice(-1)[0]")
        ok(last['water'] is True and last['done'] == 3, f"Einheit gültig gespeichert (water={last['water']}, done={last['done']})")
        await pg.screenshot(path=f'{OUT}/11_garten_nach_giessen.png')
        # Zweite Einheit am selben Tag: kein zweites Gießen
        await pg.evaluate("startWorkout('AR')"); await pg.wait_for_timeout(900)
        for _ in range(3):
            await finishSets(3); await pg.evaluate("document.querySelectorAll('.celebrate').forEach(x=>x.remove()); document.querySelector('[data-next]').click()"); await pg.wait_for_timeout(500)
        await pg.evaluate("const r=Store.get().run; r.phase='finish'; Store.save(); Player.close(); Player.open();"); await pg.wait_for_timeout(800)
        lbl = await pg.evaluate("document.querySelector('[data-save]').textContent")
        ok('Speichern' in lbl, f'Zweite Einheit am Tag gießt nicht ({lbl.strip()})')
        pts0 = await pg.evaluate("Store.totalPoints()")
        await pg.click('[data-save]'); await pg.wait_for_timeout(1500)
        pts1 = await pg.evaluate("Store.totalPoints()")
        ok(pts0 == pts1, f'Punkte unverändert ({pts0} -> {pts1})')
        await pg.screenshot(path=f'{OUT}/12_dialog_schon_gegossen.png')
        await closeOverlays(pg)
        # Abs Zirkel: Wechselton
        await pg.evaluate("FX._log=[]; startWorkout('LA')"); await pg.wait_for_timeout(800)
        await pg.evaluate("const r=Store.get().run; r.phase='abs'; Store.save(); Player.close(); Player.open();"); await pg.wait_for_timeout(700)
        await pg.click('[data-absgo]'); await pg.wait_for_timeout(300)
        await pg.evaluate("Store.get().run.abs.endAt=Date.now()+50"); await pg.wait_for_timeout(700)
        await pg.evaluate("Store.get().run.abs.endAt=Date.now()+50"); await pg.wait_for_timeout(700)
        await pg.screenshot(path=f'{OUT}/13_zirkel.png')
        log = await pg.evaluate("FX._log")
        ok(log.count('switch') >= 2, f'Zirkel spielt Wechselton bei jedem Wechsel ({log})')
        await pg.evaluate("Player.close(); Store.get().run=null; Store.save()")
        # Übungsanleitung neue Übung
        await pg.evaluate("exerciseSheet('sideplank')"); await pg.wait_for_timeout(900)
        await pg.screenshot(path=f'{OUT}/14_anleitung.png')
        ok(not errs, f'Keine JS-Fehler {errs[:3]}')
        # kleiner Bildschirm
        await pg.set_viewport_size({'width': 375, 'height': 667}); await pg.keyboard.press('Escape'); await pg.evaluate("go('training')"); await pg.wait_for_timeout(900)
        await pg.screenshot(path=f'{OUT}/15_klein.png')
        await b.close()
    print('ERGEBNIS', 'GRÜN' if not fails else f'{len(fails)} Fehler')
asyncio.run(main())
