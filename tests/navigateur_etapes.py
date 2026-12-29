#!/usr/bin/env python3
# Fin d'étape, dans un vrai navigateur : l'appli ne valide rien toute seule, la fenêtre dit ce qui manque.
# Usage : python3 tests/navigateur_etapes.py [dossier de captures]   (Playwright et Chromium)
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; cap = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; PORT = 8123
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs = []
def photo(pg, nom):
    if cap: cap.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(cap / f'{nom}.png'))
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for nom, w, h in (('ordi', 1300, 850), ('tel', 375, 740)):
            c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); c.add_init_script("localStorage.setItem('lmnp-pas-a-pas:copie-navigateur', 'oui')"); pg = c.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if 'Content Security' in m.text else None)
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-1'); pg.wait_for_timeout(400)
            pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            faites = lambda: pg.locator('.marches-grandes .marche[aria-label*="(faite"]').count()
            suivant = lambda: pg.locator('[data-suivante]:visible').first.click()
            def remplir(k, v): pg.fill(f'[data-bind="{k}"]', v); pg.keyboard.press('Tab')
            remplir('bien.nom', 'EXEMPLE Camille'); remplir('bien.prenom', 'Camille')
            assert faites() == 0, "le nom ne suffit pas"
            suivant(); t = pg.locator('#dlg-valider').inner_text(); photo(pg, f'{nom}-1-manque')
            assert 'Il manque encore' in t and 'SIRET' in t and 'adresse du logement' in t and pg.locator('[data-validation=oui]').count() == 0, t
            pg.click('[data-validation=non]'); assert '#etape-1' in pg.url
            suivant(); pg.click('[data-validation=passer]'); assert '#etape-2' in pg.url and faites() == 0, 'on peut passer, sans valider'
            assert pg.locator('#dlg-choix-reprise[open]').count() == 1, "étape 2 jamais commencée : la question s'ouvre toute seule"; pg.keyboard.press('Escape')
            pg.go_back(); pg.wait_for_timeout(200)
            remplir('bien.siret', '12345678900011'); pg.locator('[data-adresse$=".adresse"]').first.fill('1 rue de l\'Exemple'); pg.keyboard.press('Tab'); pg.check('[data-bind="bien.courteDuree"][value=non]')
            assert faites() == 0, 'tout est rempli, rien n\'est confirmé'
            pg.wait_for_timeout(300); pg.locator('.validation').scroll_into_view_if_needed(); photo(pg, f'{nom}-2-attend')
            suivant(); pg.wait_for_timeout(100); assert pg.locator('[data-validation=passer]').count() == 1; photo(pg, f'{nom}-3-confirmer'); assert 'Avez-vous tout rempli' in pg.locator('#dlg-valider h2').inner_text()
            d = pg.evaluate("(()=>{const x=document.getElementById('dlg-valider');return [x.scrollWidth<=x.clientWidth,x.getBoundingClientRect().bottom<=innerHeight]})()"); assert all(d), d
            pg.click('[data-validation=non]'); assert '#etape-1' in pg.url and faites() == 0
            suivant(); pg.keyboard.press('Escape'); assert faites() == 0, 'fermer ne valide pas'
            suivant(); pg.click('[data-validation=oui]'); assert '#etape-2' in pg.url and faites() == 1; pg.keyboard.press('Escape')
            (pg.locator('.marche[data-etape="1"]').first.click() if w > 760 else (pg.click('.fil-outils-tel summary'), pg.click('.fil-etape[data-etape="1"]'))); suivant(); assert '#etape-2' in pg.url, 'déjà confirmée : pas de fenêtre'; pg.keyboard.press('Escape')
            pg.go_back(); pg.wait_for_timeout(200); photo(pg, f'{nom}-4-faite'); pg.click('[data-rouvrir]'); assert faites() == 0
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#vue-accueil'); pg.reload(); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            assert 'à confirmer' in pg.locator('.carte-etape').first.inner_text(); photo(pg, f'{nom}-5-tableau')
            assert pg.evaluate('document.documentElement.scrollWidth') <= w
            c.close()
    assert not errs, errs
    print('Fin d\'étape : tout est bon, sur ordinateur et téléphone.')
finally: srv.terminate()
