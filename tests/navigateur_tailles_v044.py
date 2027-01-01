#!/usr/bin/env python3
# Nouveaux écrans de la v0.44 sur toutes les tailles : rien ne dépasse, aucune erreur.
# Usage : python3 tests/navigateur_tailles_v044.py [chromium|firefox|webkit] [dossier de captures]
import json, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; NAV = sys.argv[1] if len(sys.argv) > 1 else 'chromium'; cap = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None; PORT = 8134
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
J = [{'id': f'j{i}', 'date': f'2026-{m:02d}-05', 'libelle': lib, 'categorie': c, 'montant': v} for i, (m, lib, c, v) in enumerate([(1, 'Loyer de janvier', 'loyers', 650), (2, 'Appel de fonds du syndic de copropriété, premier trimestre', 'copro', 312.4), (3, 'Assurance', 'pno', 148), (10, 'Taxe foncière 2026', 'taxe_fonciere', 812)])]
D = {'format': 'lmnp-pas-a-pas', 'version': 1, 'annee': 2026, 'bien': {'nom': 'EXEMPLE Camille'}, 'journal': J,
     'penseBete': [{'id': 'B1', 'texte': 'Taxe foncière (avis de taxe foncière)', 'poste': 'taxe_fonciere', 'fait': True}, {'id': 'B2', 'texte': 'Charges de copropriété : sans le fonds de travaux, qui ne se déduit pas', 'poste': 'copro', 'fait': False}, {'id': 'B3', 'texte': 'CFE', 'poste': 'cfe', 'fait': False}]}
RELEVE = 'Date;Libellé;Montant\n05/03/2026;PRLV FOURNISSEUR BOX ET ENERGIE AVEC UN NOM TRES LONG;-89,99\n08/03/2026;CB QUINCAILLERIE;-24,50'
TAILLES = [320, 360, 375, 414, 600, 768, 820, 1024, 1280, 1366, 1440, 1920, 2560]
errs, fautes = [], []
PDF = b'%PDF-1.4 essai'
try:
    with sync_playwright() as p:
        b = getattr(p, NAV).launch()
        for w in TAILLES:
            h = 900 if w >= 768 else 760
            c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); pg = c.new_page()
            pg.on('pageerror', lambda e: errs.append(f'{w}: {e}') if 'ResizeObserver loop' not in str(e) else None)
            pg.on('console', lambda m: errs.append(f'{w}: {m.text}') if m.type == 'error' and 'ResizeObserver' not in m.text and not m.text.startswith('Refused to apply a stylesheet') else None)
            pg.add_init_script(f"if(!sessionStorage.t){{sessionStorage.t=1;localStorage.setItem('lmnp-pas-a-pas:brouillon',{json.dumps(json.dumps(D))})}}")
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-5'); pg.wait_for_timeout(500); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            def verifier(nom):
                pg.wait_for_timeout(150)
                sw = pg.evaluate('document.documentElement.scrollWidth')
                if sw > w: fautes.append(f'{w} {nom} : la page fait {sw} px')
                for d in pg.evaluate("[...document.querySelectorAll('dialog[open]')].map(d=>[d.id||d.className,d.scrollWidth,d.clientWidth,Math.round(d.getBoundingClientRect().right)])"):
                    if d[1] > d[2] + 1 or d[3] > w: fautes.append(f'{w} {nom} : fenêtre {d[0]} {d[1]}/{d[2]}, bord droit {d[3]}')
                if cap and w in (320, 768, 1024, 1920): cap.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(cap / f'{NAV}-{w}-{nom}.png'))
            if not pg.locator('#pb-etape[open]').count(): pg.click('#pb-etape summary')
            verifier('etape5')
            if w > 900: pg.click('.th-f[data-col=poste] summary'); verifier('menu-colonne'); pg.keyboard.press('Escape')
            pg.evaluate("location.hash='vue-pense-bete'"); pg.wait_for_timeout(300); verifier('pense-bete')
            pg.evaluate("location.hash='vue-justificatifs'"); pg.wait_for_timeout(300); verifier('justificatifs')
            pg.evaluate("location.hash='etape-5'"); pg.wait_for_timeout(300)
            pg.click('#import-releve'); pg.wait_for_timeout(150)
            if not pg.locator('#rel-coller[open]').count(): pg.click('#rel-coller summary')
            pg.fill('#rel-texte', RELEVE); pg.click('#rel-lire'); pg.wait_for_selector('#rel-recap:not([hidden])'); verifier('releve')
            pg.locator('.rel-op').first.locator('[data-rel=repartir]').click(); pg.wait_for_timeout(200); pg.click('[data-rep=ajouter]'); verifier('repartir')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(200); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
            pg.click('[data-action=at-ouvrir]'); pg.wait_for_timeout(300); verifier('a-traiter')
            with pg.expect_file_chooser() as fc: pg.click('#at-choisir')
            fc.value.set_files([{'name': '2026-10-05 Taxe foncière 812,00.pdf', 'mimeType': 'application/pdf', 'buffer': PDF}, {'name': 'un nom de fichier vraiment très long pour voir si la fenêtre tient le coup 2026.pdf', 'mimeType': 'application/pdf', 'buffer': PDF}])
            pg.wait_for_selector('#at-rattacher', timeout=15000); verifier('a-traiter-propositions')
            c.close()
    print('\n'.join(fautes) or 'rien ne dépasse')
    assert not errs, errs[:5]
    assert not fautes
    print(f'Tailles v0.44 ({NAV}, {len(TAILLES)} largeurs) : tout est bon.')
finally:
    srv.terminate()
