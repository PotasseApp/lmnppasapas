#!/usr/bin/env python3
# Recettes et dépenses : menus de colonne (trier, filtrer) sur ordinateur, tri sur téléphone, lignes « À revoir plus tard ».
# Usage : python3 tests/navigateur_filtres.py [chromium|firefox|webkit] [dossier de captures]
import json, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; NAV = sys.argv[1] if len(sys.argv) > 1 else 'chromium'; cap = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None; PORT = 8131
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
J = [('a', '2025-01-05', 'Loyer janvier', 'loyers', 650), ('b', '2025-02-10', 'EDF', 'energie', 48.2), ('c', '2025-03-15', 'Écran plat', 'petit_equipement', 129),
     ('d', '2025-04-02', 'Assurance', 'pno', 112.5), ('e', '2025-05-20', 'Bricolage', 'entretien', 35), ('f', '2025-06-01', 'Loyer juin', 'loyers', 650)]
D = {'format': 'lmnp-pas-a-pas', 'version': 1, 'annee': 2025, 'bien': {'nom': 'EXEMPLE Camille'},
     'journal': [{'id': i, 'date': dt, 'libelle': lb, 'categorie': c, 'montant': m, **({'aRevoir': True} if i == 'c' else {})} for i, dt, lb, c, m in J]}
errs = []
txt = lambda pg, s: pg.locator(s).inner_text().replace('\xa0', ' ')
libs = lambda pg: pg.evaluate("[...document.querySelectorAll('table.journal tbody tr:not(.jt-mois-tr) [data-bind$=\".libelle\"]')].map(x=>x.value)")
try:
    with sync_playwright() as p:
        b = getattr(p, NAV).launch()
        c = b.new_context(viewport={'width': 1366, 'height': 900}, service_workers='block'); pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'ResizeObserver' not in m.text else None)
        def photo(n):
            if cap: cap.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(cap / f'{NAV}-{n}.png'))
        pg.add_init_script(f"if(!localStorage.getItem('lmnp-pas-a-pas:brouillon'))localStorage.setItem('lmnp-pas-a-pas:brouillon',{json.dumps(json.dumps(D))})")
        pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-5'); pg.wait_for_timeout(500); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
        t = pg.locator('table.journal'); assert t.locator('.th-f').count() == 5, t.locator('.th-f').count()
        assert 'À revoir (1)' in txt(pg, '.jl-revoir-info') and t.locator('tr.a-revoir').count() == 0  # mois fermés sauf le dernier
        pg.click('#jl-tout-large'); pg.wait_for_timeout(150); assert t.locator('tr.a-revoir').count() == 1
        # Tri par libellé, de A à Z : liste à plat, sans accents qui gênent.
        pg.click('.th-f[data-col=libelle] summary'); photo('1-menu'); assert pg.locator('.th-f[data-col=libelle] .th-menu').is_visible()
        pg.click('.th-f[data-col=libelle] [data-tri=libelle]'); pg.wait_for_timeout(150)
        assert t.locator('.jt-mois').count() == 0 and libs(pg) == ['Assurance', 'Bricolage', 'Écran plat', 'EDF', 'Loyer janvier', 'Loyer juin'], libs(pg)
        assert 'Trié par libellé' in txt(pg, '.jl-etat-filtre')
        pg.click('.th-f[data-col=montant] summary'); pg.click('[data-tri="-montant"]'); pg.wait_for_timeout(150); assert libs(pg)[:2] == ['Loyer janvier', 'Loyer juin'] and libs(pg)[-1] == 'Bricolage', libs(pg)
        # Recherche dans la colonne : le menu reste ouvert, le curseur reste dans la case.
        pg.click('.th-f[data-col=libelle] summary'); pg.locator('#fc-texte').press_sequentially('loy', delay=40); pg.wait_for_timeout(200)
        assert pg.evaluate('document.activeElement.id') == 'fc-texte' and pg.locator('.th-f[data-col=libelle]').get_attribute('open') is not None
        assert libs(pg) == ['Loyer janvier', 'Loyer juin'] and 'Filtre actif : 2 lignes sur 6' in txt(pg, '.jl-etat-filtre'); photo('2-recherche')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100); assert pg.locator('.th-f[open]').count() == 0 and pg.locator('dialog[open]').count() == 0
        # Catégories : décocher une case garde les autres.
        pg.click('#jl-tout-effacer'); pg.wait_for_timeout(150); assert pg.locator('.jl-etat-filtre').count() == 0
        pg.click('.th-f[data-col=poste] summary'); n = pg.locator('[name=fc-poste]').count(); assert n >= 4, n
        # « Effacer » décoche toutes les cases (aucune ligne), « Tout sélectionner » les recoche ; le menu reste ouvert.
        pg.click('[data-th-cases=aucun]'); pg.wait_for_timeout(150); photo('2c-aucune'); assert pg.locator('[name=fc-poste]:checked').count() == 0 and libs(pg) == [] and pg.locator('.th-f[data-col=poste][open]').count() == 1
        pg.locator('[name=fc-poste]').first.check(); pg.wait_for_timeout(150); assert pg.locator('[name=fc-poste]:checked').count() == 1 and 0 < len(libs(pg)) < 6
        pg.click('[data-th-cases=tout]'); pg.wait_for_timeout(150); assert pg.locator('[name=fc-poste]:checked').count() == n and len(libs(pg)) == 6
        pg.locator('[name=fc-poste]').first.uncheck(); pg.wait_for_timeout(150); assert pg.locator('.th-f[data-col=poste][open]').count() == 1 and pg.locator('.th-f[data-col=poste] summary.actif').count() == 1
        assert len(libs(pg)) < 6; pg.click('[data-th-effacer=poste]'); pg.wait_for_timeout(150)
        pg.click('.th-f[data-col=poste] summary'); pg.check('[name=fc-type][value=recettes]'); pg.wait_for_timeout(150); assert libs(pg) == ['Loyer janvier', 'Loyer juin'], libs(pg); photo('2b-type')
        box = pg.locator('.th-f[data-col=poste] .th-menu').bounding_box(); assert box['y'] + box['height'] <= 900 and pg.locator('[data-th-effacer=poste]').is_visible()
        pg.click('[data-th-effacer=poste]'); pg.wait_for_timeout(150); assert pg.locator('.jl-etat-filtre').count() == 0
        # Le menu passe devant les bandeaux des mois, et la liste ne remonte pas toute seule (essais d'Anne-Laure, 02/01/2027).
        pg.keyboard.press('Escape'); pg.click('#jl-tout-effacer') if pg.locator('#jl-tout-effacer').count() else None; pg.set_viewport_size({'width': 1366, 'height': 520}); pg.wait_for_timeout(150)
        for col in ('date', 'libelle', 'poste', 'montant', 'justif'):
            pg.locator(f'.th-f[data-col={col}] summary').evaluate("x=>x.scrollIntoView({block:'center'})"); pg.click(f'.th-f[data-col={col}] summary'); pg.wait_for_timeout(120)
            r = pg.evaluate("c=>{const m=document.querySelector(`.th-f[data-col=${c}] .th-menu`),q=m.getBoundingClientRect();return [q.top>=0&&q.bottom<=innerHeight&&q.left>=0&&q.right<=innerWidth, [[q.left+4,q.top+4],[q.right-20,q.top+4],[q.left+4,q.bottom-4],[(q.left+q.right)/2,(q.top+q.bottom)/2]].every(([x,y])=>m.contains(document.elementFromPoint(x,y)))]}", col); assert r == [True, True], (col, r)
            if col == 'poste':
                m = pg.locator('.th-f[data-col=poste] .th-menu'); m.evaluate('m=>{m.scrollTop=90}'); pg.wait_for_timeout(200); assert m.evaluate('m=>m.scrollTop') >= 80, m.evaluate('m=>m.scrollTop'); photo('2d-defile')
                pg.locator('[name=fc-poste]').last.uncheck(); pg.wait_for_timeout(200); assert m.evaluate('m=>m.scrollTop') >= 80, 'remonté après une case'; pg.locator('[name=fc-poste]').last.check()
            pg.keyboard.press('Escape'); pg.wait_for_timeout(80); assert not pg.locator(f'.th-f[data-col={col}] .th-menu').is_visible()
        pg.set_viewport_size({'width': 1366, 'height': 900})
        # Montant entre 100 et 200 : l'écran et l'assurance.
        pg.click('.th-f[data-col=montant] summary'); pg.fill('#fc-min', '100'); pg.locator('#fc-min').dispatch_event('change'); pg.fill('#fc-max', '200'); pg.locator('#fc-max').dispatch_event('change'); pg.wait_for_timeout(200)
        assert sorted(libs(pg)) == ['Assurance', 'Écran plat'], libs(pg)
        pg.mouse.click(1300, 880); pg.wait_for_timeout(100); assert pg.locator('.th-f[open]').count() == 0
        pg.click('#jl-tout-effacer'); pg.wait_for_timeout(150)
        # À revoir : voir seulement elles, puis décocher.
        pg.check('#jl-case-revoir'); pg.wait_for_timeout(150); assert libs(pg) == ['Écran plat'] and t.locator('tr.a-revoir').count() == 1; photo('3-revoir')
        t.locator('tr.a-revoir [data-bind$=".aRevoir"]').click(); pg.wait_for_timeout(300)
        assert pg.evaluate("import('/js/store.js').then(m=>m.store.dossier.journal.find(l=>l.id==='c').aRevoir)") is False and 'À revoir (0)' in txt(pg, '.jl-revoir-info')
        pg.click('#jl-tout-effacer'); pg.wait_for_timeout(150); t.locator('[data-bind="journal#e.aRevoir"]').check(); pg.wait_for_timeout(200)
        assert t.locator('tr.a-revoir').count() == 1 and 'À revoir (1)' in txt(pg, '.jl-revoir-info')
        # Rappel à l'étape 6, sans blocage.
        pg.evaluate("location.hash='etape-6'"); pg.wait_for_timeout(300); assert 'marquée « À revoir plus tard »' in txt(pg, '#principal'); photo('4-etape6')
        assert pg.evaluate('document.documentElement.scrollWidth') <= 1366
        c.close()
        # Téléphone : le formulaire de filtres trie aussi ; la ligne à revoir est marquée.
        c = b.new_context(viewport={'width': 375, 'height': 760}, service_workers='block'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script(f"localStorage.setItem('lmnp-pas-a-pas:brouillon',{json.dumps(json.dumps(D))})")
        pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-5'); pg.wait_for_timeout(500); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
        pg.click('#jl-filtrer'); pg.select_option('#f-tri', '-montant'); pg.wait_for_timeout(200)
        noms = pg.evaluate("[...document.querySelectorAll('.jl-plat li')].map(x=>x.textContent)"); assert len(noms) == 6 and 'Loyer' in noms[0] and 'Bricolage' in noms[-1], noms
        assert pg.locator('.jl-plat li.a-revoir .revoir-marque').count() == 1; photo('5-tel')
        pg.locator('.jl-plat li.a-revoir button').first.click(); pg.wait_for_timeout(200); assert pg.locator('dialog[open] [data-bind$=".aRevoir"]').is_checked()
        assert pg.evaluate('document.documentElement.scrollWidth') <= 375
        c.close()
    # Avec des captures, WebKit signale la feuille de style que Playwright ajoute pour photographier : ce n'est pas l'appli.
    errs = [e for e in errs if not (cap and NAV == 'webkit' and e.startswith('Refused to apply a stylesheet'))]
    assert not errs, errs
    print(f'Filtres et lignes à revoir ({NAV}) : tout est bon.')
finally:
    srv.terminate()
