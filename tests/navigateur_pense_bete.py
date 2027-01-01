#!/usr/bin/env python3
# Pense-bête, dans un vrai navigateur : exemples, cocher, changer, ajouter, retirer ; rappel à l'étape 5 et à l'étape 6.
# Usage : python3 tests/navigateur_pense_bete.py [chromium|firefox|webkit] [dossier de captures]
import json, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; NAV = sys.argv[1] if len(sys.argv) > 1 else 'chromium'; cap = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None; PORT = 8133
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
D = {'format': 'lmnp-pas-a-pas', 'version': 1, 'annee': 2026, 'bien': {'nom': 'EXEMPLE Camille'},
     'journal': [{'id': 'a', 'date': '2026-10-02', 'libelle': 'Taxe foncière', 'categorie': 'taxe_fonciere', 'montant': 812}]}
errs = []
store = lambda pg, js: pg.evaluate(f"import('/js/store.js').then(m=>{js})")
try:
    with sync_playwright() as p:
        b = getattr(p, NAV).launch()
        for nom, w, h in (('ordi', 1366, 900), ('tel', 375, 760)):
            c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); pg = c.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)) if 'ResizeObserver loop' not in str(e) else None); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'ResizeObserver' not in m.text and not (cap and m.text.startswith('Refused to apply a stylesheet')) else None)
            def photo(n):
                if cap: cap.mkdir(parents=True, exist_ok=True); pg.wait_for_timeout(150); pg.screenshot(path=str(cap / f'{NAV}-{nom}-{n}.png'), full_page=True)
            pg.add_init_script(f"if(!sessionStorage.t){{sessionStorage.t=1;localStorage.setItem('lmnp-pas-a-pas:brouillon',{json.dumps(json.dumps(D))})}}")
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#vue-accueil'); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            # Depuis la boîte à outils.
            pg.evaluate("document.querySelector('#grille-boite [data-vue=\"pense-bete\"]').click()"); pg.wait_for_timeout(200)
            assert pg.evaluate('location.hash') == '#vue-pense-bete', pg.evaluate('location.hash'); assert 'vide' in pg.inner_text('#principal'); photo('1-vide')
            pg.click('[data-action=pbExemples]'); pg.wait_for_timeout(200)
            n = pg.locator('.pb-point').count(); assert n == 15, n
            assert '1 ligne en 2026' in pg.locator('.pb-point').first.inner_text().replace('\xa0', ' ')
            assert pg.locator('.fil .fil-outil.ici, .fil-outils-tel .fil-tel-nom').first.inner_text().strip().startswith('Pense-bête')
            # Cocher, changer le texte et la catégorie.
            pg.locator('[data-pb-fait]').first.check(); pg.wait_for_timeout(150); assert '1 point coché sur 15' in pg.inner_text('.pb-compte').replace('\xa0', ' ')
            t = pg.locator('.pb-texte').nth(2); t.fill('Box internet et téléphone'); t.press('Tab'); pg.wait_for_timeout(150)
            pg.locator('[data-pb-poste]').nth(2).select_option('energie'); pg.wait_for_timeout(150)
            assert store(pg, "m.store.dossier.penseBete[2].texte+'|'+m.store.dossier.penseBete[2].poste") == 'Box internet et téléphone|energie'
            # Ajouter : le curseur va dans la nouvelle case. Retirer : une vraie fenêtre, Annuler garde le point.
            pg.click('[data-action=pbAjouter]'); pg.wait_for_timeout(200); assert pg.locator('.pb-point').count() == 16 and pg.evaluate('document.activeElement.className') == 'pb-texte'
            pg.keyboard.type('Facture du plombier'); pg.keyboard.press('Tab'); pg.wait_for_timeout(150)
            pg.locator('[data-action=pbSupprimer]').last.click(); pg.wait_for_selector('.dlg-confirmer'); assert 'Facture du plombier' in pg.inner_text('.dlg-confirmer'); photo('2-retirer')
            pg.locator('.dlg-confirmer .bouton', has_text='Annuler').click(); pg.wait_for_timeout(150); assert pg.locator('.pb-point').count() == 16
            pg.locator('[data-action=pbSupprimer]').last.click(); pg.click('.dlg-confirmer .bouton.rouge'); pg.wait_for_timeout(200); assert pg.locator('.pb-point').count() == 15
            photo('3-liste'); sw = pg.evaluate('document.documentElement.scrollWidth'); assert sw <= w, (nom, sw, pg.evaluate("(()=>{const base=document.documentElement.scrollWidth,o=[];for(const x of document.querySelectorAll('body *')){const s=x.style.display;x.style.display='none';const v=document.documentElement.scrollWidth;x.style.display=s;if(v<base)o.push(x.tagName+'.'+x.className+'#'+x.id+':'+v)}return o.slice(-6)})()"))
            # Rappel à l'étape 5 et à l'étape 6.
            pg.evaluate("location.hash='etape-5'"); pg.wait_for_timeout(300); r = pg.inner_text('#pb-etape summary').replace('\xa0', ' '); assert '1 sur 15 coché · 14 à faire' in r, r
            assert pg.locator('#pb-etape[open]').count() == (0 if nom == 'tel' else 1), 'replié au départ sur téléphone'
            if nom == 'tel': pg.click('#pb-etape summary'); pg.wait_for_timeout(150)
            assert pg.locator('#pb-etape [data-pb-fait]').count() == 15; photo('4-etape5')
            # Cocher depuis l'étape 5 ; replié, il le reste après un changement.
            pg.locator('#pb-etape [data-pb-fait]').nth(1).check(); pg.wait_for_timeout(200); assert '2 sur 15 cochés' in pg.inner_text('#pb-etape summary').replace('\xa0', ' ')
            assert store(pg, "m.store.dossier.penseBete[1].fait") is True
            pg.click('#pb-etape summary'); pg.wait_for_timeout(150); pg.locator('#pb-etape summary').evaluate('x=>0'); assert pg.locator('#pb-etape[open]').count() == 0
            pg.evaluate("location.hash='etape-4'"); pg.wait_for_timeout(200); pg.evaluate("location.hash='etape-5'"); pg.wait_for_timeout(300); assert pg.locator('#pb-etape[open]').count() == 0
            pg.click('#pb-etape summary'); pg.wait_for_timeout(150); pg.locator('#pb-etape [data-pb-fait]').nth(1).uncheck(); pg.wait_for_timeout(200)
            assert pg.evaluate('document.documentElement.scrollWidth') <= w
            pg.click('#pb-etape [data-vue=pense-bete]'); pg.wait_for_timeout(200); assert pg.evaluate('location.hash') == '#vue-pense-bete'
            pg.evaluate("location.hash='etape-6'"); pg.wait_for_timeout(300); assert 'Pense-bête' in pg.inner_text('#principal') and '14 points de votre pense-bête' in pg.inner_text('#principal').replace('\xa0', ' ')
            pg.evaluate("location.hash='vue-pense-bete'"); pg.wait_for_timeout(200); pg.click('[data-action=pbDecocher]'); pg.wait_for_timeout(150); assert '0 point coché' in pg.inner_text('.pb-compte')
            c.close()
    assert not errs, errs
    print(f'Pense-bête ({NAV}) : tout est bon.')
finally:
    srv.terminate()
