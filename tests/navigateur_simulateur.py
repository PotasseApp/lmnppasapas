#!/usr/bin/env python3
# Simulateur de l'accueil, dans un vrai navigateur : rien ne dépasse, la vidéo, le résultat dans sa fenêtre, « Réessayer », « Créer mon accès ».
# Usage : python3 tests/navigateur_simulateur.py [dossier de captures]   (Playwright et Chromium)
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; cap = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; PORT = 8130
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h, tel in ((320, 560, 1), (384, 625, 1), (412, 780, 1), (768, 900, 1), (1024, 700, 0), (1280, 600, 0), (1366, 650, 0), (1920, 950, 0)):
            pg = b.new_page(viewport={'width': w, 'height': h}, has_touch=bool(tel), is_mobile=bool(tel)); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if 'Content Security' in m.text else None)
            def tient(d): x = pg.evaluate("d=>{const e=document.querySelector(d),r=e.getBoundingClientRect();return [e.scrollWidth<=e.clientWidth,[...e.querySelectorAll('input,select,button,a,label,td,.sim-bulle')].filter(x=>x.offsetParent&&(x.getBoundingClientRect().right>r.right||x.getBoundingClientRect().left<r.left)).map(x=>x.id||x.textContent)]}", d); assert x == [True, []], (w, d, x)
            def photo(n):
                pg.wait_for_timeout(200)
                if cap: cap.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(cap / f'{n}-{w}.png'))
            pg.goto(f'http://127.0.0.1:{PORT}/index.html'); pg.wait_for_timeout(500); simu, res, video = (pg.locator(x) for x in ('#dlg-simu', '#dlg-resultat', '#dlg-video'))
            pg.click('#ouvrir-simu'); pg.wait_for_timeout(200); tient('#dlg-simu'); photo('questions')
            assert pg.evaluate('document.activeElement.id') == ('fermer-simu' if tel else 'sim-recettes')   # au doigt, pas de clavier d'office
            pg.fill('#sim-recettes', '9600')
            for c in ('charges', 'autres'): pg.focus('#sim-' + c); pg.wait_for_timeout(250); tient('#dlg-simu')
            pg.click('.s-simu-video'); assert video.is_visible() and pg.inner_text('#video-simu') == 'Revenir au simulateur'
            pg.click('#video-simu'); assert not video.is_visible() and simu.is_visible() and pg.input_value('#sim-recettes') == '9600'
            # Le micro suffit : le conseil le dit, et l'appli n'est pas proposée.
            pg.click('#form-simu [type=submit]'); pg.wait_for_timeout(200); assert res.is_visible() and not simu.is_visible() and 'micro-BIC semble suffisant' in pg.inner_text('#t-resultat') and not pg.locator('#sim-commencer').is_visible() and 'pas indiqué le prix' in res.inner_text(); tient('#dlg-resultat'); photo('micro')
            # Réessayer : les réponses sont gardées. Le réel convient : « Créer mon accès ».
            pg.click('#sim-modifier'); assert simu.is_visible() and not res.is_visible() and pg.input_value('#sim-recettes') == '9600'
            pg.fill('#sim-charges', '2400'); pg.fill('#sim-prix', '200000'); pg.fill('#sim-meubles', '5000'); pg.fill('#sim-autres', '30000'); pg.click('#form-simu [type=submit]'); pg.wait_for_timeout(200)
            assert 'économiser' in pg.inner_text('#t-resultat') and pg.evaluate("document.querySelector('#dlg-resultat').scrollTop") == 0; tient('#dlg-resultat'); photo('reel')
            assert 'Déjà au micro-BIC' in res.inner_text() and pg.locator('#dlg-resultat a[href="faq.html#option-reel"]').count() == 1 and 'Budget 2027' in res.inner_text()
            # Montants tapés de toutes les façons, illisibles, et questions qui changent la réponse
            def essai(type_='longue', **k):
                pg.click('#sim-modifier'); pg.select_option('#sim-type', type_)
                for c in ('recettes', 'charges', 'interets', 'prix', 'meubles', 'autres'): pg.fill('#sim-' + c, k.get(c, ''))
                pg.click('#form-simu [type=submit]'); pg.wait_for_timeout(60)
                return (pg.inner_text('#t-resultat') + '|' + pg.inner_text('#sim-resultat')).replace('\xa0', ' ').replace('\u202f', ' ') if res.is_visible() else 'ERREUR ' + pg.inner_text('#sim-erreur')
            def corrige(k): pg.fill('#sim-recettes', '9600'); [pg.fill('#sim-' + c, v) for c, v in k.items()]; pg.click('#form-simu [type=submit]'); pg.wait_for_timeout(60); assert res.is_visible()
            for ecrit in ('9 600 €', '9.600', '9600,00', '9\u202f600'): assert '4 800 €' in essai(recettes=ecrit, prix='200.000', autres='30 000'), ecrit
            for faux in ('dix mille', '-500', '9k', '1,2,3'): r = essai(recettes=faux); assert r.startswith('ERREUR') and 'pas lisible' in r, r; corrige({})
            r = essai(recettes='9600', charges='abc'); assert 'les charges' in r, r; corrige({'charges': '0'})
            r = essai(recettes='30000', prix='300000'); assert r.startswith('ERREUR') and 'autres revenus' in r, r; corrige({})
            r = essai(recettes='30000', prix='300000', autres='0'); assert 'loueur professionnel' in r and pg.locator('#dlg-resultat table').count() == 0 and not pg.locator('#sim-commencer').is_visible(), r
            r = essai('nonclasse', recettes='25000', prix='300000', autres='60000'); assert 'cotisations sociales' in r and pg.locator('#dlg-resultat table').count() == 0, r; tient('#dlg-resultat')
            r = essai('nonclasse', recettes='16000', prix='300000', autres='60000'); assert 'plafond du micro-BIC' in r and 'obligatoire si' in r and pg.locator('#sim-commencer').is_visible(), r; tient('#dlg-resultat')
            r = essai(recettes='9600', charges='4900', autres='30000'); assert 'se valent' in r and not pg.locator('#sim-commencer').is_visible(), r
            r = essai(recettes='800', prix='200000', autres='30000'); assert '12 mois' in r, r
            essai(recettes='9600', charges='2400', prix='200000', meubles='5000', autres='30000')
            pg.click('#sim-commencer'); assert pg.locator('#dlg-acces').is_visible() and not res.is_visible() and pg.evaluate('document.activeElement.id') == 's-prenom'; photo('acces')
            pg.click('#fermer-acces'); assert pg.locator('dialog[open]').count() == 0; pg.close()
        b.close()
    assert not errs, errs
    print('Simulateur : huit tailles, vidéo, résultat, réessayer, accès, tout est bon.')
finally: srv.terminate()
