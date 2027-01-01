#!/usr/bin/env python3
# Outils, dans un vrai navigateur : la barre des outils (ordinateur, tablette, téléphone), les récurrences en cartes et leur fenêtre.
# Usage : python3 tests/navigateur_outils.py [dossier de captures]   (Playwright et Chromium)
import json, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; cap = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; PORT = 8127
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs = []; OUTILS = ['quittances', 'recurrences', 'justificatifs', 'annee', 'categories']
D = {'format': 'lmnp-pas-a-pas', 'version': 1, 'annee': 2025, 'bien': {'nom': 'EXEMPLE Camille'}}
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for nom, w, h in (('grand', 1920, 1000), ('ordi', 1366, 850), ('petit', 1100, 800), ('tablette', 820, 1100), ('tel', 375, 740), ('mini', 320, 640)):
            c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); pg = c.new_page(); tel = w <= 760
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if 'Content Security' in m.text else None)
            def photo(n):
                pg.wait_for_timeout(120)
                if cap: cap.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(cap / f'{nom}-{n}.png'))
            pg.add_init_script(f"if(!localStorage.getItem('lmnp-pas-a-pas:brouillon'))localStorage.setItem('lmnp-pas-a-pas:brouillon',{json.dumps(json.dumps(D))})")
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#vue-quittances'); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            for o in OUTILS[1:] + OUTILS[:1]:
                if tel: pg.click('.fil-outils-tel summary'); pg.click(f'.fil-outils-liste [data-vue={o}]')
                else: pg.click(f'.fil-outils [data-vue={o}]')
                assert pg.evaluate('location.hash') == '#vue-' + o and pg.evaluate('document.documentElement.scrollWidth') <= w, (nom, o)
                assert pg.locator('.fil .fil-etape').count() == 0
                hors = pg.evaluate("[...document.querySelectorAll('.fil button,.fil summary')].filter(x=>{const r=x.getBoundingClientRect(),f=x.closest('.fil').getBoundingClientRect();return r.width&&x.checkVisibility()&&(r.left<f.left||r.right>f.right||x.scrollWidth>x.clientWidth+1)}).map(x=>x.textContent)"); assert not hors, (nom, hors)
            if tel: pg.click('.fil-outils-tel summary')
            photo('1-barre'); pg.evaluate("location.hash='vue-reglages'"); pg.wait_for_timeout(150); photo('2-bail'); assert pg.evaluate('location.hash') == '#vue-quittances' and pg.locator('#carte-bail[open]').count() == 1 and pg.locator('[data-reglage^="bien."]').count() == 0
            pg.fill('#rg-gestion-loyerHC', '650'); pg.keyboard.press('Tab'); pg.wait_for_timeout(100); assert pg.locator('#carte-bail[open]').count() == 1, 'la carte reste ouverte pendant la saisie'
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#vue-bail'); pg.wait_for_timeout(200)
            # Récurrences : ajout depuis l'étape 5, lignes proposées, carte, modification.
            pg.evaluate("location.hash='etape-5'"); pg.wait_for_timeout(150); photo('3-etape5'); assert pg.locator('.fil .fil-etape').count() == 7 and pg.locator('#principal [data-action=j-choisir-dossier]').count() == 1
            pg.click('#principal [data-action=recAjouter]'); photo('4-ajout'); f = pg.locator('#dlg-rec')
            assert f.locator('.aide:visible').count() == 0 and f.locator('.bulle-btn').count() >= 6 and not f.locator('#ra-dates').is_visible() and pg.evaluate('document.documentElement.scrollWidth') <= w
            f.locator('[type=submit]').click(); assert 'Il manque le nom, la catégorie et le montant' in f.locator('[role=alert]').inner_text()
            pg.fill('#ra-libelle', 'Assurance du logement'); pg.select_option('#ra-categorie', 'pno'); pg.fill('#ra-montant', 'douze')
            f.locator('[type=submit]').click(); assert 'pas un montant' in f.locator('[role=alert]').inner_text() and pg.input_value('#ra-libelle') == 'Assurance du logement'
            pg.select_option('#ra-variable', 'variable'); assert not f.locator('#ra-montant').is_visible(); pg.select_option('#ra-variable', 'fixe'); pg.fill('#ra-montant', '12,50')
            pg.select_option('#ra-frequence', 'trimestrielle'); f.locator('[type=submit]').click(); assert '4 lignes à créer' in f.inner_text(); photo('5-lignes')
            f.locator('[data-action=recCreer]').click(); assert pg.locator('dialog[open]').count() == 0 and pg.evaluate("import('/js/store.js').then((m) => m.store.dossier.journal.length)") == 4 and pg.locator('table.journal .jt-mois').count() == 4
            pg.evaluate("location.hash='vue-recurrences'"); pg.wait_for_timeout(150); photo('6-cartes'); k = pg.locator('[data-action=recOuvrir]'); assert '12,50' in k.inner_text() and '31/12/2025' in k.inner_text()
            k.click(); photo('7-modifier'); pg.fill('#ra-montant', '14'); pg.once('dialog', lambda x: x.dismiss()); pg.keyboard.press('Escape'); assert f.is_visible(), 'changement non enregistré : l\'appli demande'
            f.locator('[type=submit]').click(); assert '14' in k.inner_text() and '12,50' not in k.inner_text(), k.inner_text(); pg.wait_for_timeout(150); assert pg.evaluate("document.activeElement.id") == 'rec-R1', pg.evaluate("document.activeElement.outerHTML.slice(0,200)")
            k.click(); pg.keyboard.press('Escape'); assert not f.is_visible(), 'rien de changé : elle se ferme'
            k.click(); pg.once('dialog', lambda x: x.accept()); f.locator('[data-action=recSupprimer]').click(); assert k.count() == 0 and not f.is_visible()
            pg.evaluate("location.hash='vue-formulaires'"); pg.wait_for_timeout(150); photo('8-pdf'); assert pg.locator('.fil .fil-etape.ici .fil-etape-n').text_content() == '7'
            c.close()
        # Téléphone : la barre tient sur une ligne ; sa liste s'ouvre, se referme, et mène à l'étape. Tableaux : la première colonne reste en place.
        c = b.new_context(viewport={'width': 360, 'height': 720}, has_touch=True, is_mobile=True, service_workers='block'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-3'); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
        assert pg.locator('.fil').bounding_box()['height'] < 100 and 'Étape 3 sur 7' in pg.locator('.fil summary').inner_text() and pg.get_by_text('À regarder ici').count() == 0
        pg.tap('.fil summary'); assert pg.locator('.fil-etape:visible').count() == 7; pg.touchscreen.tap(330, 700); assert pg.locator('.fil-etape:visible').count() == 0
        pg.tap('.fil summary'); pg.tap('.fil-etape[data-etape="4"]'); assert '#etape-4' in pg.url
        z = pg.locator('.defile').first; pg.wait_for_timeout(200); assert 'suite' in z.get_attribute('class'); z.evaluate('z=>{z.scrollLeft=9999}'); pg.wait_for_timeout(200)
        assert abs(z.locator('tbody tr').first.locator('th, td').first.bounding_box()['x'] - z.bounding_box()['x']) < 2 and 'suite' not in z.get_attribute('class')
        for h in ('etape-2', 'etape-7', 'vue-categories', 'vue-justificatifs'):
            pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(200); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())"); assert pg.evaluate('document.documentElement.scrollWidth') <= 360, h
        c.close()
    assert not errs, errs
    print('Outils : barre, locataire et bail, récurrences, tout est bon.')
finally: srv.terminate()
