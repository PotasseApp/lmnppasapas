#!/usr/bin/env python3
# Étape 5, dans un vrai navigateur : les relevés PDF de la banque arrivent dans le journal, sans aucune requête extérieure.
# Usage : python3 tests/navigateur_releve.py [dossier de captures] [relevé PDF à montrer]   (Playwright et Chromium)
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; cap = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; PORT = 8126
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs, dehors = [], []; P = lambda n: str(R / f'tests/pdf/{n}.pdf')
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for nom, w, h, tactile in (('ordi', 1300, 850, False), ('tel', 375, 740, True)):
            x = b.new_context(viewport={'width': w, 'height': h}, service_workers='block', has_touch=tactile, is_mobile=tactile); pg = x.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            pg.on('request', lambda r: dehors.append(r.url) if '127.0.0.1' not in r.url and not r.url.startswith('data:') else None)
            def photo(n):
                if cap: cap.mkdir(parents=True, exist_ok=True); pg.wait_for_timeout(150); pg.screenshot(path=str(cap / f'{nom}-{n}.png'))
            tient = lambda: pg.evaluate("(()=>{const d=document.getElementById('dlg-releve');return d.scrollWidth<=d.clientWidth})()")
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-5'); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            ouvrir = lambda: (pg.click('#import-releve'), pg.wait_for_timeout(150))
            ouvrir(); photo('releve-1'); assert tient()
            if len(sys.argv) > 2:
                pg.set_input_files('#rel-fichier', sys.argv[2]); pg.wait_for_selector('#rel-recap:not([hidden])', timeout=20000); photo('vrai-1'); assert tient()
                pg.click('#rel-ignorer'); pg.locator('.rel-ops').evaluate('t=>t.scrollIntoView()'); photo('vrai-2'); pg.click('#rel-retour')
            # Fichiers refusés : le bon fichier est nommé, et la fenêtre reste prête.
            for f, attendu in ((P('scan'), 'scan'), (P('quadrille'), 'CSV ou OFX'), ([P('releve-valeur'), P('scan')], '« scan.pdf »'), ([P('releve-valeur'), str(R / 'README.md')], 'un seul fichier CSV')):
                pg.set_input_files('#rel-fichier', f); pg.locator('#rel-erreur', has_text=attendu).wait_for(timeout=20000); assert pg.locator('#rel-saisie').is_visible()
            photo('releve-2-refus')
            # Solde faux : rien ne peut être ajouté.
            pg.set_input_files('#rel-fichier', P('releve-faux')); pg.wait_for_selector('#rel-recap:not([hidden])', timeout=20000); assert 'pas bon' in pg.inner_text('#rel-contenu') and pg.locator('#rel-valider').is_disabled(); photo('releve-3-faux'); pg.click('#rel-retour')
            # Deux mois d'un coup
            pg.set_input_files('#rel-fichier', [P('releve-mois-suivant'), P('releve-valeur')]); pg.wait_for_selector('#rel-recap:not([hidden])', timeout=20000); t = pg.inner_text('#rel-contenu')
            assert '2 relevés lus en entier' in t and 'ne se suivent pas' not in t, t[:600]; assert tient(); photo('releve-4-lu')
            assert pg.locator('[data-rel-cat]').count() == 7
            assert pg.evaluate("(()=>{const d=document.querySelector('.rel-ops').closest('.defile');return d.scrollWidth<=d.clientWidth})()"), 'montant et catégorie visibles sans glisser'
            pg.locator('.rel-ops').evaluate('t=>t.scrollIntoView()'); photo('releve-4-ops')
            pg.click('#rel-ignorer'); assert not pg.locator('#rel-ignorer').count(); assert pg.locator('[data-rel-cat]').evaluate_all("l=>l.filter(s=>s.value==='ignorer').length") == 3
            if pg.locator('#rel-lu').count(): pg.check('#rel-lu')
            pg.click('#rel-valider'); pg.wait_for_timeout(300); assert not pg.locator('#dlg-releve').evaluate('d=>d.open'), pg.inner_text('#rel-erreur-valider')
            assert '4 lignes ajoutées' in pg.inner_text('body'); photo('releve-5-journal')
            # Une seconde lecture reconnaît ce qui est déjà là.
            ouvrir(); pg.set_input_files('#rel-fichier', P('releve-valeur')); pg.wait_for_selector('#rel-recap:not([hidden])', timeout=20000); assert '2 déjà dans le journal' in pg.inner_text('#rel-contenu'), pg.inner_text('#rel-contenu')[:500]; pg.click('#rel-retour')
            # Copier-coller, toujours possible
            pg.click('#rel-coller summary'); pg.fill('#rel-texte', 'Date;Libellé;Débit;Crédit\n05/03/2026;LOYER;;650,00\n06/03/2026;EDF;40,00;'); pg.click('#rel-lire'); assert pg.locator('#rel-recap').is_visible()
            x.close()
    assert not errs, errs
    assert not dehors, dehors
    print('Relevés : PDF seul, plusieurs mois, refus, copier-coller, tout est bon ; aucune requête extérieure.')
finally: srv.terminate()
