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
        assert d.is_visible() and '#etape-5' in pg.url and nom in d.inner_text() and 'téléchargements' in d.inner_text() and d.locator('[data-action=j-ouvrir]').count() == 0 and '+ Ajouter un fichier' in d.inner_text()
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
        choisir('l2'); assert not r.is_visible() and ligne(pg, 'l2')['justificatif'].startswith('2025/'); assert joindre('l2').inner_text() == '+ Ajouter'
        # « Ouvrir » : aperçu dans une fenêtre, sans nouvel onglet. PDF, photo, PDF protégé.
        ap = pg.locator('#dlg-apercu'); encre = "[...document.querySelectorAll('#ap-pages canvas')].map(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>9&&d[i]+d[i+1]+d[i+2]<600)n++;return n})"
        def apercu(nom, octets, type_):
            # Une ligne garde ses fichiers : on retire d'abord l'ancien, par la fenêtre de la ligne.
            pg.evaluate("import('/js/store.js').then(m=>{const l=m.store.dossier.journal.find(x=>x.id==='l2');l.justificatif='';delete l.autresPieces})"); pg.wait_for_timeout(100)
            with pg.expect_file_chooser() as fc: joindre('l2').click()
            fc.value.set_files({'name': nom, 'mimeType': type_, 'buffer': octets}); pg.wait_for_timeout(500)
            pg.locator('table.journal [data-action=j-ouvrir][data-ligne=l2]').click(); pg.wait_for_timeout(2500); assert ap.is_visible()
        apercu('releve.pdf', (R / 'tests/pdf/releve-valeur.pdf').read_bytes(), 'application/pdf'); T = pg.evaluate(encre); assert T and all(n > 500 for n in T), T; photo(pg, 'ordi-4-apercu-pdf'); assert len(pg.context.pages) == 1
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200); assert not ap.is_visible() and pg.locator('#ap-pages canvas').count() == 0
        # Retirer depuis l'aperçu, puis annuler.
        pg.locator('table.journal [data-action=j-ouvrir][data-ligne=l2]').click(); pg.wait_for_timeout(800); pg.click('#ap-retirer'); pg.wait_for_timeout(300); assert not ligne(pg, 'l2')['justificatif'] and not ap.is_visible()
        pg.get_by_text('Annuler', exact=True).last.click(); pg.wait_for_timeout(300); assert ligne(pg, 'l2')['justificatif'].endswith('.pdf')
        apercu('photo.png', (R / 'icons/icone-512.png').read_bytes(), 'image/png'); assert pg.locator('#ap-pages canvas').count() == 1; photo(pg, 'ordi-5-apercu-photo')
        with pg.context.expect_page() as autre: pg.click('#ap-onglet')
        autre.value.close(); assert not ap.is_visible()
        apercu('protege.pdf', (R / 'tests/pdf/motdepasse.pdf').read_bytes(), 'application/pdf'); assert 'mot de passe' in ap.inner_text() and pg.locator('#ap-pages canvas').count() == 0; pg.keyboard.press('Escape')
        # L'accord s'est perdu et le choix du fichier a été long : un bouton redonne l'accord.
        pg.evaluate("__poignee.retirer(); Object.defineProperty(navigator,'userActivation',{configurable:true,value:{isActive:false}})"); choisir('l1'); assert r.is_visible() and 'Autoriser « Mes pièces »' in r.inner_text().replace('\xa0', ' '), r.inner_text()
        pg.evaluate("Object.defineProperty(navigator,'userActivation',{configurable:true,value:{isActive:true}})"); pg.click('#rg-dossier'); pg.wait_for_timeout(500); assert not r.is_visible() and ligne(pg, 'l1')['autresPieces'][0].endswith('(2).pdf'), ligne(pg, 'l1')
        pg.context.close()

        # Ordinateur, accès refusé : jamais d'impasse, les téléchargements restent possibles. Fermer ne joint rien.
        pg = page(viewport={'width': 1366, 'height': 800}); r = pg.locator('#dlg-ranger'); pg.evaluate("__mode='refus'"); choisir('l1'); pg.keyboard.press('Escape'); note(pg, 'l1', None) if 'justificatif' not in ligne(pg, 'l1') else note(pg, 'l1', '')
        choisir('l1'); pg.click('#rg-dossier'); pg.wait_for_timeout(500); assert r.is_visible() and 'refuse' in r.inner_text(), r.inner_text(); photo(pg, 'ordi-3-refus')
        with pg.expect_download() as dl: pg.click('#rg-telecharger')
        note(pg, 'l1', dl.value.suggested_filename); assert not r.is_visible(); b.close()
    assert not errs, errs
    print('Justificatifs : téléphone, dossier, accord perdu, refus, tout est bon.')
finally: srv.terminate()
