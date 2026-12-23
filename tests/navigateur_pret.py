#!/usr/bin/env python3
# Étape 4, dans un vrai navigateur : le PDF ou le CSV de la banque remplit les 12 mois, sans aucune requête extérieure.
# Usage : python3 tests/navigateur_pret.py [dossier de captures]   (Playwright et Chromium)
import base64, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; cap = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; PORT = 8125
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs, dehors = [], []
CSV = 'Date;Capital;Intérêts;Assurance;Échéance;Capital restant dû\r\n'
c = 10000.0
for a in (2026, 2027):
    for m in range(1, 13): c -= 100; CSV += f'05/{m:02d}/{a};100,00;20,00;5,00;125,00;{c:.2f}\r\n'.replace('.', ',')
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for nom, w, h in (('ordi', 1300, 850), ('tel', 375, 740)):
            x = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); pg = x.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            pg.on('request', lambda r: dehors.append(r.url) if '127.0.0.1' not in r.url and not r.url.startswith('data:') else None)
            pdfs = []; pg.on('request', lambda r: pdfs.append(r.url) if 'pdfjs' in r.url else None)
            def photo(n):
                if cap: cap.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(cap / f'{nom}-{n}.png'))
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-4'); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            valeur = lambda k: pg.locator(f'[data-bind="{k}"]').input_value().replace('\u202f', '').replace('\xa0', '').replace(' ', '')
            pg.click('#coller-emprunt'); pg.wait_for_timeout(150); photo('pret-1'); assert not pdfs, 'le lecteur PDF ne se charge que si on en a besoin'
            assert pg.evaluate("(()=>{const d=document.getElementById('dlg-emprunt');return d.scrollWidth<=d.clientWidth})()")
            # Fichiers qu'on ne sait pas lire : une phrase claire, et la fenêtre reste prête.
            for f, attendu in ((dict(name='pret.xlsx', mimeType='', buffer=b'PK\x03\x04abc'), 'Excel'), (dict(name='photo.jpg', mimeType='image/jpeg', buffer=b'\xff\xd8'), 'photo'), (dict(name='notes.txt', mimeType='text/plain', buffer=b'Bonjour'), 'Aucun tableau')):
                pg.set_input_files('#emp-fichier', f); pg.locator('#emp-erreur', has_text=attendu).wait_for(timeout=20000); assert attendu in pg.inner_text('#emp-erreur'), pg.inner_text('#emp-erreur')
            pg.set_input_files('#emp-fichier', str(R / 'tests/pdf/scan.pdf')); pg.locator('#emp-erreur', has_text='scan').wait_for(timeout=20000); photo('pret-2-scan')
            # Le PDF de la banque
            pg.set_input_files('#emp-fichier', str(R / 'tests/pdf/quadrille.pdf')); pg.wait_for_selector('#emp-recap:not([hidden])', timeout=20000); pg.wait_for_timeout(150); photo('pret-3-lu')
            if pg.locator('#emp-lu').count(): pg.check('#emp-lu')
            pg.click('#emp-valider'); pg.wait_for_timeout(200)
            assert [valeur('emprunt.mois.0.capital'), valeur('emprunt.mois.0.interets'), valeur('emprunt.mois.11.assurance'), valeur('emprunt.crdBanque'), valeur('foyer.rembN1')] == ['389,41', '288,19', '18,5', '103328,89', '4896,07'], [valeur('emprunt.mois.0.capital'), valeur('emprunt.mois.11.assurance'), valeur('emprunt.crdBanque')]
            photo('pret-4-rempli')
            # Le CSV, déposé à la souris, remplace le premier
            pg.click('#coller-emprunt'); pg.evaluate("""(t)=>{const d=new DataTransfer();d.items.add(new File([Uint8Array.from(atob(t),c=>c.charCodeAt(0))],'pret.csv',{type:'text/csv'}));for(const n of ['dragover','drop'])document.getElementById('emp-depot').dispatchEvent(new DragEvent(n,{dataTransfer:d,bubbles:true,cancelable:true}))}""", base64.b64encode(CSV.encode('cp1252')).decode())
            pg.wait_for_selector('#emp-recap:not([hidden])'); pg.locator('#emp-lu').check() if pg.locator('#emp-lu').count() else None; pg.click('#emp-valider'); pg.wait_for_timeout(200)
            assert valeur('emprunt.mois.5.capital') == '100' and valeur('emprunt.crdBanque') == '8800', valeur('emprunt.crdBanque')
            # Copier-coller, toujours possible
            pg.click('#coller-emprunt'); pg.click('#emp-coller summary'); pg.fill('#emp-texte', CSV); pg.click('#emp-lire'); assert pg.locator('#emp-recap').is_visible()
            pg.click('#emp-retour'); assert pg.locator('#emp-texte').is_visible()
            x.close()
    assert not errs, errs
    assert not dehors, dehors
    print('Tableau du prêt : PDF, CSV, glisser et coller, tout est bon ; aucune requête extérieure.')
finally: srv.terminate()
