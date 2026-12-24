#!/usr/bin/env python3
# « Joindre un justificatif », dans un vrai navigateur : téléphone (copie dans les téléchargements) et ordinateur (dossier, accord, refus).
# Usage : python3 tests/navigateur_justificatifs.py [dossier de captures]   (Playwright et Chromium)
import json, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; cap = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; PORT = 8129
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs = []
D = {'format': 'lmnp-pas-a-pas', 'version': 1, 'annee': 2025, 'bien': {'nom': 'EXEMPLE Camille'}, 'journal': [
    {'id': 'l1', 'date': '2025-03-04', 'libelle': 'Plombier', 'categorie': 'entretien', 'montant': 120}, {'id': 'l2', 'date': '2025-05-04', 'libelle': 'Assurance', 'categorie': 'pno', 'montant': 90}]}
PDF = {'name': 'scan 12.pdf', 'mimeType': 'application/pdf', 'buffer': b'%PDF-1.4 essai'}
# Faux dossiers : le vrai sélecteur ne s'ouvre pas sans personne. « refus » : comme certains navigateurs, il laisse choisir puis refuse l'écriture.
FAUX = """(()=>{ window.__mode='ok'; window.showDirectoryPicker=async()=>{ const o=await navigator.storage.getDirectory(), h=await o.getDirectoryHandle('Mes pièces',{create:true}); const m=window.__mode; let accord=m!=='refus'&&m!=='demande';
  Object.defineProperty(h,'queryPermission',{value:async()=>accord?'granted':'prompt'}); Object.defineProperty(h,'requestPermission',{value:async()=>{ if(m==='refus') return 'denied'; accord=true; return 'granted'; }});
  window.__poignee={retirer(){accord=false}}; return h; } })()"""
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        def page(**k):
            c = b.new_context(service_workers='block', accept_downloads=True, **k); pg = c.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if 'Content Security' in m.text else None)
            pg.add_init_script(FAUX); pg.add_init_script(f"if(!localStorage.getItem('lmnp-pas-a-pas:brouillon'))localStorage.setItem('lmnp-pas-a-pas:brouillon',{json.dumps(json.dumps(D))})")
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-5'); pg.wait_for_timeout(500); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())"); return pg
        def photo(pg, n):
            pg.wait_for_timeout(300)
            if cap: cap.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(cap / f'{n}.png'))
        ligne = lambda pg, i: next(l for l in json.loads(pg.evaluate("localStorage.getItem('lmnp-pas-a-pas:brouillon')"))['journal'] if l['id'] == i)
        def note(pg, i, attendu):
            pg.wait_for_timeout(700); assert ligne(pg, i).get('justificatif') == attendu, ligne(pg, i)

        # Téléphone Android : un toucher ouvre les fichiers ; la copie part dans les téléchargements ; jamais de dossier.
        pg = page(viewport={'width': 384, 'height': 740}, has_touch=True, is_mobile=True, user_agent='Mozilla/5.0 (Linux; Android 13; Core-M6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36 OPR/90.0')
        assert pg.locator('[data-action=j-choisir-dossier]').count() == 0
        pg.evaluate("document.querySelectorAll('.jl-bloc').forEach(x=>x.open=true)"); pg.tap('[data-jl=l1]'); d = pg.locator('#dlg-jl')
        with pg.expect_file_chooser() as fc: d.locator('[data-action=j-preparer]').tap()
        fc.value.set_files({'name': 'note.txt', 'mimeType': 'text/plain', 'buffer': b'x'}); photo(pg, 'tel-1-refus')
        t = pg.locator('#toast'); assert 'ni un PDF ni une image' in t.inner_text() and d.is_visible()
        z = t.bounding_box(); assert pg.evaluate("([x,y])=>{const t=document.querySelector('#toast');t.style.pointerEvents='auto';const r=t.matches(':popover-open');t.style.pointerEvents='';return r}", [z['x'] + 5, z['y'] + 5]), 'message au-dessus de la fenêtre'
        nom = '2025-03-04 Entretien et réparations - Plombier.pdf'
        with pg.expect_file_chooser() as fc: d.locator('[data-action=j-preparer]').tap()
        with pg.expect_download() as dl: fc.value.set_files(PDF)
        nom = dl.value.suggested_filename; assert nom.startswith('2025-03-04 ') and nom.endswith('Plombier.pdf'), nom
        assert pathlib.Path(dl.value.path()).read_bytes() == PDF['buffer']; note(pg, 'l1', nom); photo(pg, 'tel-2-joint')
        assert d.is_visible() and '#etape-5' in pg.url and nom in d.inner_text() and 'téléchargements' in d.inner_text() and d.locator('[data-action=j-ouvrir]').count() == 0 and 'Remplacer' in d.inner_text()
        pg.keyboard.press('Escape'); pg.evaluate("location.hash='vue-justificatifs'"); pg.wait_for_timeout(300); photo(pg, 'tel-3-outil')
        assert pg.locator('[data-action=j-choisir-dossier],[data-action=j-autoriser]').count() == 0 and pg.evaluate('document.documentElement.scrollWidth') <= 384
        with pg.expect_file_chooser() as fc: pg.locator('#j-sans [data-action=j-preparer]').first.click()
        with pg.expect_download() as dl: fc.value.set_files(PDF)
        note(pg, 'l2', dl.value.suggested_filename); pg.context.close()

        # Ordinateur : pas encore de dossier, la fenêtre le demande ; ensuite, plus aucune question.
        pg = page(viewport={'width': 1366, 'height': 800}); r = pg.locator('#dlg-ranger'); joindre = lambda i: pg.locator(f'table.journal [data-action=j-preparer][data-ligne={i}]')
        def choisir(i):
            with pg.expect_file_chooser() as fc: joindre(i).click()
            fc.value.set_files(PDF); pg.wait_for_timeout(400)
        choisir('l1'); assert r.is_visible() and 'scan 12.pdf' in r.inner_text(); photo(pg, 'ordi-1-ranger'); assert not ligne(pg, 'l1').get('justificatif')
        pg.click('#rg-dossier'); pg.wait_for_timeout(500); assert not r.is_visible(); note(pg, 'l1', '2025/' + nom.split(' - ')[0][11:] + '/' + nom); photo(pg, 'ordi-2-range')
        choisir('l2'); assert not r.is_visible() and ligne(pg, 'l2')['justificatif'].startswith('2025/'); assert joindre('l2').inner_text() == 'Remplacer'
        # L'accord s'est perdu et le choix du fichier a été long : un bouton redonne l'accord.
        pg.evaluate("__poignee.retirer(); Object.defineProperty(navigator,'userActivation',{configurable:true,value:{isActive:false}})"); choisir('l1'); assert r.is_visible() and 'Autoriser « Mes pièces »' in r.inner_text().replace('\xa0', ' '), r.inner_text()
        pg.evaluate("Object.defineProperty(navigator,'userActivation',{configurable:true,value:{isActive:true}})"); pg.click('#rg-dossier'); pg.wait_for_timeout(500); assert not r.is_visible() and ligne(pg, 'l1')['justificatif'].endswith('(2).pdf'), ligne(pg, 'l1')
        pg.context.close()

        # Ordinateur, accès refusé : jamais d'impasse, les téléchargements restent possibles. Fermer ne joint rien.
        pg = page(viewport={'width': 1366, 'height': 800}); r = pg.locator('#dlg-ranger'); pg.evaluate("__mode='refus'"); choisir('l1'); pg.keyboard.press('Escape'); note(pg, 'l1', None) if 'justificatif' not in ligne(pg, 'l1') else note(pg, 'l1', '')
        choisir('l1'); pg.click('#rg-dossier'); pg.wait_for_timeout(500); assert r.is_visible() and 'refuse' in r.inner_text(); photo(pg, 'ordi-3-refus')
        with pg.expect_download() as dl: pg.click('#rg-telecharger')
        note(pg, 'l1', dl.value.suggested_filename); assert not r.is_visible(); b.close()
    assert not errs, errs
    print('Justificatifs : téléphone, dossier, accord perdu, refus, tout est bon.')
finally: srv.terminate()
