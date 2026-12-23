#!/usr/bin/env python3
# « Un souci ? », dans un vrai navigateur : la bulle, la page « Nous écrire », l'envoi, et ce qui se passe s'il est impossible.
# Usage : python3 tests/navigateur_contact.py [dossier de captures]   (Playwright et Chromium)
import json, pathlib, subprocess, sys, time, urllib.parse
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; cap = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; PORT = 8126
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs = []; S = f'http://127.0.0.1:{PORT}'
D = {'format': 'lmnp-pas-a-pas', 'version': 1, 'annee': 2026, 'bien': {'nom': 'EXEMPLE Camille', 'prenom': 'Camille', 'siret': '12345678900011'}, 'gestion': {'mailGestion': 'camille@exemple.fr'}}
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for nom, w, h in (('ordi', 1300, 850), ('tel', 375, 740)):
            x = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); pg = x.new_page()
            x.on('page', lambda q: q.on('pageerror', lambda e: errs.append(str(e)))); pg.on('pageerror', lambda e: errs.append(str(e)))
            def photo(q, n):
                if cap: cap.mkdir(parents=True, exist_ok=True); q.screenshot(path=str(cap / f'{nom}-{n}.png'), full_page='page' in n)
            pg.add_init_script(f"if(!localStorage.getItem('lmnp-pas-a-pas:brouillon'))localStorage.setItem('lmnp-pas-a-pas:brouillon',{json.dumps(json.dumps(D))})")
            pg.goto(S + '/app.html#etape-4'); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            pg.click('#contact summary'); pg.wait_for_timeout(100); photo(pg, 'contact-1-bulle'); r = pg.locator('.contact-boite').bounding_box(); assert r['x'] >= 0 and r['x'] + r['width'] <= w and r['y'] >= 0, r
            pg.keyboard.press('Escape'); assert not pg.locator('.contact-boite').is_visible(); pg.click('#contact summary')
            with x.expect_page() as n: pg.click('[data-contact=probleme]')
            q = n.value; q.wait_for_load_state(); q.wait_for_timeout(200)
            assert 'Camille' not in q.url and 'camille' not in q.url, 'ni prénom ni mail dans l\'adresse'
            assert [q.input_value('#k-ou'), q.input_value('#k-prenom'), q.input_value('#k-mail')] == ['etape-4', 'Camille', 'camille@exemple.fr']
            assert pg.evaluate("localStorage.getItem('lmnp-pas-a-pas:contact')") is None, 'effacé aussitôt lu'
            assert 'appli 0.' in q.inner_text('#k-technique') and 'Chrome' in q.inner_text('#k-technique'); photo(q, 'contact-2-page'); assert q.evaluate('document.documentElement.scrollWidth') <= w
            dit = lambda: q.inner_text('#k-reponse')
            q.click('[type=submit]'); assert 'Décrivez' in dit()
            q.fill('#k-message', 'Mon SIRET est 123 456 789 00011'); q.click('[type=submit]'); assert 'SIRET' in dit()
            q.fill('#k-message', 'Le PDF de ma banque ne se lit pas.'); q.click('[type=submit]'); assert 'Rien n\'est parti' in dit() and q.locator('#k-copier').is_visible(); photo(q, 'contact-3-page-essai')
            # Envoi branché : ce qui part, et seulement cela.
            q.evaluate("document.querySelector('meta[name=lmnp-contact]').content='/inscription/contact.php'"); recu = []; code = [502]
            q.route('**/inscription/contact.php', lambda r: (recu.append(urllib.parse.parse_qs(r.request.post_data, keep_blank_values=True)), r.fulfill(status=code[0], content_type='application/json', body='{}')))
            q.click('[type=submit]'); q.locator('#k-reponse', has_text='pas parti').wait_for(); assert q.input_value('#k-message').startswith('Le PDF'), 'message gardé'
            code[0] = 200; q.click('[type=submit]'); q.locator('#k-reponse', has_text='48 h').wait_for(); photo(q, 'contact-4-page-envoye')
            assert sorted(recu[1]) == ['duree', 'infos', 'mail', 'message', 'motif', 'note', 'ou', 'prenom', 'publier', 'site'] and recu[1]['ou'] == ['etape-4'], recu[1]
            q.close(); pg.click('#contact summary')
            with x.expect_page() as n: pg.click('[data-contact=avis]')
            q = n.value; q.wait_for_load_state(); q.wait_for_timeout(200); assert not q.locator('#k-ou').is_visible() and q.locator('#k-publier').is_visible() and not q.locator('#k-publier').is_checked(); photo(q, 'contact-5-page-avis')
            x.close()
    assert not errs, errs
    print('Contact : bulle, page préremplie, envoi et panne, tout est bon.')
finally: srv.terminate()
